/**
 * 小三數學競技場 — ntfy 傳輸（純 HTTPS，學校網絡都用到）。
 * 每場一個 ntfy 主題 'p6-arena-<room>'；邏輯主題（p6arena/<room>/host、
 * p6arena/<room>/player/<id>）放喺訊息 JSON 入面（{ to, msg }）。
 * 訂閱：EventSource（/sse）為主；開唔到就改用輪詢（/json?poll=1，每 2 秒）。
 * 介面同 MQTT bus 一樣：{ publish, subscribe, onMessage, end }。
 * 基礎 URL：Live.NTFY_BASE（預設 https://ntfy.sh），測試可以改去本地假伺服器。
 * 依賴：fetch（發佈＋輪詢）、EventSource（有就用，冇就輪詢）。
 */
(function (global) {
  'use strict';

  var DEFAULT_BASE = 'https://ntfy.sh';
  var POLL_INTERVAL_MS = 2000;
  var SSE_OPEN_TIMEOUT_MS = 4000;
  var CONNECT_WATCHDOG_MS = 10000;
  var MAX_SEEN = 500;

  function ntfyBase() {
    if (global.Live && typeof global.Live.NTFY_BASE === 'string' && global.Live.NTFY_BASE) {
      return global.Live.NTFY_BASE.replace(/\/+$/, '');
    }
    return DEFAULT_BASE;
  }

  function topicMatches(sub, topic) {
    var sp = sub.split('/'), tp = topic.split('/');
    if (sp.length !== tp.length) return false;
    for (var i = 0; i < sp.length; i++) if (sp[i] !== '+' && sp[i] !== tp[i]) return false;
    return true;
  }

  function createNtfyBus(room, opts) {
    opts = opts || {};
    var base = ntfyBase();
    var ntfyTopic = 'p3-arena-' + room;
    var createdAt = Math.floor(Date.now() / 1000);
    // 扣 2 秒：避開同一秒／客戶端時鐘偏差，唔會漏咗 welcome；唔係 since=all。
    var startSince = createdAt - 2;
    var subs = [];
    var handler = null;
    var seen = {};
    var seenCount = 0;
    var ended = false;
    var connected = false;
    var polling = false;
    var es = null;
    var esOpened = false;
    var pollTimer = null;
    var lastSince = String(startSince);
    var watchdogTimer = null;
    var sseTimer = null;

    function markConnected() {
      if (connected || ended) return;
      connected = true;
      if (opts.onConnect) { try { opts.onConnect('ntfy:' + ntfyTopic); } catch (e) {} }
    }

    function deliver(ntfyMsg) {
      if (!ntfyMsg || typeof ntfyMsg !== 'object') return;
      var id = ntfyMsg.id;
      if (id != null) {
        if (seen[id]) return; // 同一訊息唔好派兩次
        seen[id] = true;
        seenCount++;
        if (seenCount > MAX_SEEN) { seen = {}; seenCount = 0; }
      }
      var raw = ntfyMsg.message;
      if (typeof raw !== 'string') return;
      var parsed;
      try { parsed = JSON.parse(raw); } catch (e) { return; }
      if (!parsed || typeof parsed.to !== 'string') return;
      if (!handler) return;
      for (var i = 0; i < subs.length; i++) {
        if (topicMatches(subs[i], parsed.to)) { handler(parsed.to, parsed.msg); return; }
      }
    }

    function startPolling() {
      if (ended || polling || typeof fetch === 'undefined') return;
      polling = true;
      function pollOnce() {
        if (ended) return;
        var url = base + '/' + encodeURIComponent(ntfyTopic) + '/json?since=' + encodeURIComponent(lastSince) + '&poll=1';
        fetch(url).then(function (resp) {
          if (!resp.ok) throw new Error('poll HTTP ' + resp.status);
          return resp.json();
        }).then(function (arr) {
          if (ended) return;
          markConnected();
          if (arr && arr.length) {
            for (var i = 0; i < arr.length; i++) {
              if (arr[i] && arr[i].id != null) lastSince = String(arr[i].id);
              deliver(arr[i]);
            }
          }
          pollTimer = setTimeout(pollOnce, POLL_INTERVAL_MS);
        }).catch(function () {
          if (ended) return;
          pollTimer = setTimeout(pollOnce, POLL_INTERVAL_MS);
        });
      }
      pollOnce();
    }

    function stopSse() {
      if (sseTimer) { clearTimeout(sseTimer); sseTimer = null; }
      if (es) { try { es.close(); } catch (e) {} es = null; }
    }

    function startSse() {
      if (ended || typeof EventSource === 'undefined') { startPolling(); return; }
      var url = base + '/' + encodeURIComponent(ntfyTopic) + '/sse?since=' + encodeURIComponent(startSince);
      try { es = new EventSource(url); } catch (e) { startPolling(); return; }
      es.onopen = function () {
        esOpened = true;
        if (sseTimer) { clearTimeout(sseTimer); sseTimer = null; }
        markConnected();
      };
      es.onmessage = function (ev) {
        var data = ev && ev.data;
        if (typeof data !== 'string') return;
        var m;
        try { m = JSON.parse(data); } catch (e) { return; }
        if (m && m.id != null) lastSince = String(m.id);
        deliver(m);
      };
      es.onerror = function () {
        if (!esOpened && !ended) {
          // 未開過就出錯：SSE 行唔通，轉輪詢
          stopSse();
          startPolling();
        }
        // 開過之後出錯：EventSource 會自己重連，唔使理
      };
      sseTimer = setTimeout(function () {
        sseTimer = null;
        if (!esOpened && !ended) {
          stopSse();
          startPolling();
        }
      }, SSE_OPEN_TIMEOUT_MS);
    }

    // 10 秒內乜都連唔到，先至報錯
    watchdogTimer = setTimeout(function () {
      watchdogTimer = null;
      if (!connected && !ended && opts.onError) {
        try { opts.onError(new Error('連接不到 ntfy，請檢查網絡再試')); } catch (e) {}
      }
    }, CONNECT_WATCHDOG_MS);

    startSse();

    return {
      publish: function (topic, obj) {
        if (ended || typeof fetch === 'undefined') return;
        try {
          fetch(base + '/' + encodeURIComponent(ntfyTopic), {
            method: 'POST',
            body: JSON.stringify({ to: topic, msg: obj })
          }).catch(function () {});
        } catch (e) {}
      },
      subscribe: function (topic) { subs.push(topic); },
      onMessage: function (fn) { handler = fn; },
      end: function () {
        ended = true;
        stopSse();
        if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
        if (watchdogTimer) { clearTimeout(watchdogTimer); watchdogTimer = null; }
      }
    };
  }

  global.createNtfyBus = createNtfyBus;
})(typeof window !== 'undefined' ? window : globalThis);

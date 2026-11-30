/**
 * 小三數學競技場 — Cloudflare 中轉傳輸（純 HTTPS 短輪詢）。
 * 每場一個中轉 topic 'p6-arena-<room>'；邏輯主題（p6arena/<room>/host、
 * p6arena/<room>/player/<id>）放喺訊息 JSON 入面（{ to, msg }）。
 * 訂閱：每 2 秒 GET /v1/poll?topic=...&since=...（短輪詢；唔用 EventSource、
 * 唔用 WebSocket、唔用長輪詢）。
 * 介面同 ntfy bus / MQTT bus 一樣：{ publish, subscribe, onMessage, end }。
 * 基礎 URL：Live.CF_BASE（預設見下面 DEFAULT_BASE——部署後要換成真嘅
 * workers.dev 網址），測試可以改去本地假中轉伺服器。
 * 依賴：只用 fetch。
 */
(function (global) {
  'use strict';

  // ★★★ 部署之後換成真網址，例如 'https://arena-relay-xxxx.workers.dev' ★★★
  var DEFAULT_BASE = 'https://arena-relay.junesham.workers.dev';
  var POLL_INTERVAL_MS = 2000;
  var CONNECT_WATCHDOG_MS = 10000;
  var MAX_SEEN = 500;
  // 小六版：將呢行改成 'p6-arena-'（其他程式碼一模一樣）。
  var TOPIC_PREFIX = 'p3-arena-';

  function cfBase() {
    if (global.Live && typeof global.Live.CF_BASE === 'string' && global.Live.CF_BASE) {
      return global.Live.CF_BASE.replace(/\/+$/, '');
    }
    return DEFAULT_BASE;
  }

  function topicMatches(sub, topic) {
    var sp = sub.split('/'), tp = topic.split('/');
    if (sp.length !== tp.length) return false;
    for (var i = 0; i < sp.length; i++) if (sp[i] !== '+' && sp[i] !== tp[i]) return false;
    return true;
  }

  function createCfBus(room, opts) {
    opts = opts || {};
    var base = cfBase();
    var relayTopic = TOPIC_PREFIX + room;
    var createdAt = Math.floor(Date.now() / 1000);
    // 扣 2 秒：避開同一秒／客戶端時鐘偏差，唔會漏咗 welcome；唔係 since=all。
    var startSince = createdAt - 2;
    var subs = [];
    var handler = null;
    var seen = {};
    var seenCount = 0;
    var ended = false;
    var connected = false;
    var pollTimer = null;
    var lastSince = String(startSince);
    var watchdogTimer = null;

    function markConnected() {
      if (connected || ended) return;
      connected = true;
      if (opts.onConnect) { try { opts.onConnect('cf:' + relayTopic); } catch (e) {} }
    }

    function deliver(relayMsg) {
      if (!relayMsg || typeof relayMsg !== 'object') return;
      var id = relayMsg.id;
      if (id != null) {
        if (seen[id]) return; // 同一訊息唔好派兩次
        seen[id] = true;
        seenCount++;
        if (seenCount > MAX_SEEN) { seen = {}; seenCount = 0; }
      }
      var to = relayMsg.to;
      if (typeof to !== 'string') return;
      if (!handler) return;
      for (var i = 0; i < subs.length; i++) {
        if (topicMatches(subs[i], to)) { handler(to, relayMsg.msg); return; }
      }
    }

    function pollOnce() {
      if (ended) return;
      var url = base + '/v1/poll?topic=' + encodeURIComponent(relayTopic) + '&since=' + encodeURIComponent(lastSince);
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

    // 10 秒內乜都連唔到，先至報錯
    watchdogTimer = setTimeout(function () {
      watchdogTimer = null;
      if (!connected && !ended && opts.onError) {
        try { opts.onError(new Error('連唔到中轉伺服器，請檢查網絡再試')); } catch (e) {}
      }
    }, CONNECT_WATCHDOG_MS);

    pollOnce();

    return {
      publish: function (topic, obj) {
        if (ended || typeof fetch === 'undefined') return;
        try {
          fetch(base + '/v1/publish', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ topic: relayTopic, to: topic, msg: obj })
          }).catch(function () {});
        } catch (e) {}
      },
      subscribe: function (topic) { subs.push(topic); },
      onMessage: function (fn) { handler = fn; },
      end: function () {
        ended = true;
        if (pollTimer) { clearTimeout(pollTimer); pollTimer = null; }
        if (watchdogTimer) { clearTimeout(watchdogTimer); watchdogTimer = null; }
      }
    };
  }

  global.createCfBus = createCfBus;
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * 搶答模式 (Kahoot 式連線搶答)
 * - 教師開場：開房 → QR + 房號 → 學生掃碼入場 → 開始 → 逐題搶答 → 龍虎榜
 * - 技術：預設用 Cloudflare 中轉（純 HTTPS 短輪詢；js/cf-bus.js）；網址加
 *   ?bus=ntfy 先至用 ntfy（js/ntfy-bus.js），?bus=mqtt 先至用免費公開
 *   MQTT (broker.emqx.io，後備 hivemq / mosquitto)。
 *   每房一個 topic；唔經伺服器、唔使登入、唔使帳戶；只傳房號、名、答案同分數。
 * - 計分：答啱按速度計分（最快 1000 分，限時前答啱 500 分），答錯 0 分。
 * - 單人／雙人模式完全唔郁。
 */
(function (global) {
  'use strict';

  var BROKERS = [
    'wss://broker.emqx.io:8084/mqtt',
    'wss://broker.hivemq.com:8884/mqtt',
    'wss://test.mosquitto.org:8081/mqtt'
  ];
  var QUESTION_LIMIT_MS = 30000; // 每題 30 秒
  var REVEAL_AUTO_MS = 0; // 0 = 老師手動撳「下一題」先繼續
  var ROOM_CHARS = 'ABCDEFGHJKMNPQRSTUVWXYZ23456789'; // 唔用易混淆嘅 I / O / 0 / 1

  function makeRoomCode() {
    var s = '';
    for (var i = 0; i < 6; i++) s += ROOM_CHARS[Math.floor(Math.random() * ROOM_CHARS.length)];
    return s;
  }

  function makePlayerId() {
    return 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
  }

  // Kahoot 式計分：答啱最快 1000 分，限時前答啱 500 分；答錯 0 分
  function scoreFor(correct, elapsedMs, limitMs) {
    if (!correct) return 0;
    var t = Math.max(0, Math.min(1, elapsedMs / limitMs));
    return Math.round(1000 - 500 * t);
  }

  function baseTopic(room) { return 'p3arena/' + room; }

  // ---------- 記憶體假 broker（只供 Node 測試用） ----------
  function createHub() {
    var subs = [];
    function match(pattern, topic) {
      var pp = pattern.split('/'), tp = topic.split('/');
      if (pp.length !== tp.length) return false;
      for (var i = 0; i < pp.length; i++) {
        if (pp[i] !== '+' && pp[i] !== tp[i]) return false;
      }
      return true;
    }
    return {
      subscribe: function (pattern, fn) { subs.push({ pattern: pattern, fn: fn }); },
      publish: function (topic, msg) {
        subs.forEach(function (s) {
          if (match(s.pattern, topic)) setTimeout(function () { s.fn(topic, msg); }, 0);
        });
      }
    };
  }

  // link 介面：connect(urls, onMessage) -> Promise；subscribe(topic)；
  // publish(topic, obj, opts)；disconnect()
  function createHubLink(hub) {
    var onMessage = null;
    return {
      connect: function (urls, onMsg) { onMessage = onMsg; return Promise.resolve(); },
      subscribe: function (topic) {
        hub.subscribe(topic, function (t, msg) { if (onMessage) onMessage(t, msg); });
      },
      publish: function (topic, obj) { hub.publish(topic, obj); },
      disconnect: function () {}
    };
  }

  // 真實 MQTT link（用全域 mqtt，即 js/mqtt.min.js）
  function createMqttLink() {
    var client = null;
    var onMessage = null;
    return {
      connect: function (urls, onMsg) {
        onMessage = onMsg;
        if (typeof global.mqtt === 'undefined') {
          return Promise.reject(new Error('mqtt.min.js 未載入'));
        }
        return new Promise(function (resolve, reject) {
          var tried = 0;
          function tryNext() {
            if (tried >= urls.length) return reject(new Error('所有連線伺服器都連接不到'));
            var url = urls[tried++];
            var c;
            try {
              c = global.mqtt.connect(url, { connectTimeout: 5000, reconnectPeriod: 0, clean: true });
            } catch (e) { tryNext(); return; }
            var done = false;
            var to = setTimeout(function () {
              if (done) return; done = true;
              try { c.end(true); } catch (e) {}
              tryNext();
            }, 6000);
            c.once('connect', function () {
              if (done) return; done = true; clearTimeout(to); client = c;
              c.on('message', function (topic, payload) {
                try { onMessage(topic, JSON.parse(payload.toString())); } catch (e) {}
              });
              resolve();
            });
            c.once('error', function () {
              if (done) return; done = true; clearTimeout(to);
              try { c.end(true); } catch (e) {}
              tryNext();
            });
          }
          tryNext();
        });
      },
      subscribe: function (topic) { if (client) client.subscribe(topic); },
      publish: function (topic, obj, opts) {
        if (client) client.publish(topic, JSON.stringify(obj), { qos: 0, retain: !!(opts && opts.retain) });
      },
      disconnect: function () { if (client) { try { client.end(true); } catch (e) {} client = null; } }
    };
  }

  // 預設傳輸：Cloudflare 中轉（純 HTTPS 短輪詢）；網址加 ?bus=ntfy 先至
  // 用 ntfy，?bus=mqtt 先至用 MQTT
  function useMqttTransport() {
    try {
      if (!global.location || !global.location.search) return false;
      return /(?:^|[?&])bus=mqtt(?:&|$)/.test(global.location.search);
    } catch (e) { return false; }
  }

  function useNtfyTransport() {
    try {
      if (!global.location || !global.location.search) return false;
      return /(?:^|[?&])bus=ntfy(?:&|$)/.test(global.location.search);
    } catch (e) { return false; }
  }

  // ntfy link（純 HTTPS）：將 ntfy bus 包成 link 介面
  function createNtfyLink(room) {
    var bus = null;
    return {
      connect: function (urls, onMsg) {
        if (typeof global.createNtfyBus !== 'function') {
          return Promise.reject(new Error('ntfy-bus.js 未載入'));
        }
        return new Promise(function (resolve, reject) {
          bus = global.createNtfyBus(room, {
            onConnect: function () { resolve(); },
            onError: function (e) { reject(e || new Error('連接不到 ntfy')); }
          });
          bus.onMessage(onMsg);
        });
      },
      subscribe: function (topic) { if (bus) bus.subscribe(topic); },
      publish: function (topic, obj) { if (bus) bus.publish(topic, obj); },
      disconnect: function () { if (bus) { try { bus.end(); } catch (e) {} bus = null; } }
    };
  }

  // Cloudflare 中轉 link（純 HTTPS 短輪詢）：將 CF bus 包成 link 介面
  function createCfLink(room) {
    var bus = null;
    return {
      connect: function (urls, onMsg) {
        if (typeof global.createCfBus !== 'function') {
          return Promise.reject(new Error('cf-bus.js 未載入'));
        }
        return new Promise(function (resolve, reject) {
          bus = global.createCfBus(room, {
            onConnect: function () { resolve(); },
            onError: function (e) { reject(e || new Error('連接不到中轉伺服器')); }
          });
          bus.onMessage(onMsg);
        });
      },
      subscribe: function (topic) { if (bus) bus.subscribe(topic); },
      publish: function (topic, obj) { if (bus) bus.publish(topic, obj); },
      disconnect: function () { if (bus) { try { bus.end(); } catch (e) {} bus = null; } }
    };
  }

  function createDefaultLink(room) {
    if (useMqttTransport()) return createMqttLink();
    if (useNtfyTransport()) {
      if (typeof global.createNtfyBus === 'function') return createNtfyLink(room);
      return createMqttLink();
    }
    if (typeof global.createCfBus === 'function') return createCfLink(room);
    if (typeof global.createNtfyBus === 'function') return createNtfyLink(room);
    return createMqttLink();
  }

  // ---------- 主持（老師） ----------
  function createHost(opts) {
    var onUpdate = opts.onUpdate || function () {};
    var state = {
      room: makeRoomCode(),
      topicId: opts.topicId,
      diff: opts.diff,
      count: opts.count || 10,
      phase: 'lobby',
      index: -1,
      players: [], // {id, name, score, correct}
      questions: [],
      answers: {}, // playerId -> {value, correct, points, elapsedMs}
      leaderboard: [],
      lastReveal: null,
      error: null
    };
    var link = opts.link || createDefaultLink(state.room);
    var byId = {};
    var timer = null;

    function emit() { onUpdate(state); }
    function topic() { return baseTopic(state.room); }
    function sortedBoard() {
      return state.players.slice().sort(function (a, b) {
        if (b.score !== a.score) return b.score - a.score;
        return a.name < b.name ? -1 : 1;
      }).map(function (p, i) {
        return { rank: i + 1, id: p.id, name: p.name, score: p.score, correct: p.correct };
      });
    }

    function sendQuestion() {
      var q = state.questions[state.index];
      state.phase = 'question';
      state.answers = {};
      state.startedAt = Date.now();
      link.publish(topic() + '/host', {
        type: 'question',
        index: state.index,
        total: state.questions.length,
        promptHtml: q.promptHtml,
        choices: q.choices || null,
        answerType: q.type,
        limitMs: QUESTION_LIMIT_MS,
        startedAt: state.startedAt
      }, { retain: true });
      clearTimeout(timer);
      timer = setTimeout(function () { reveal(); }, QUESTION_LIMIT_MS);
      emit();
    }

    function reveal() {
      if (state.phase !== 'question') return;
      clearTimeout(timer);
      var q = state.questions[state.index];
      state.phase = 'reveal';
      var results = state.players.map(function (p) {
        var a = state.answers[p.id];
        return {
          id: p.id, name: p.name,
          answered: !!a,
          correct: a ? a.correct : false,
          points: a ? a.points : 0,
          elapsedMs: a ? a.elapsedMs : null
        };
      });
      state.leaderboard = sortedBoard();
      state.lastReveal = {
        index: state.index,
        correctValue: q.answer,
        correctLabel: q.answerHtml || String(q.answer),
        results: results,
        leaderboard: state.leaderboard
      };
      link.publish(topic() + '/host', {
        type: 'reveal',
        index: state.index,
        correctValue: q.answer,
        correctLabel: q.answerHtml || String(q.answer),
        results: results,
        leaderboard: state.leaderboard
      }, { retain: true });
      emit();
    }

    function onMessage(_t, msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'join') {
        if (!msg.playerId || !msg.name) return;
        if (!byId[msg.playerId]) {
          var p = { id: msg.playerId, name: String(msg.name).slice(0, 12), score: 0, correct: 0 };
          byId[msg.playerId] = p;
          state.players.push(p);
        }
        link.publish(topic() + '/host', {
          type: 'lobby',
          room: state.room,
          topic: state.topicId,
          diff: state.diff,
          count: state.questions.length,
          players: state.players.map(function (x) { return { id: x.id, name: x.name }; })
        }, { retain: true });
        emit();
      } else if (msg.type === 'answer') {
        if (state.phase !== 'question') return;
        if (msg.index !== state.index) return;
        var player = byId[msg.playerId];
        if (!player) return;
        if (state.answers[msg.playerId]) return; // 每人每題只計第一次
        var q = state.questions[state.index];
        var correct = false;
        try { correct = !!q.accept(msg.value); } catch (e) { correct = false; }
        var elapsed = typeof msg.elapsedMs === 'number' ? msg.elapsedMs : QUESTION_LIMIT_MS;
        var points = scoreFor(correct, elapsed, QUESTION_LIMIT_MS);
        state.answers[msg.playerId] = { value: msg.value, correct: correct, points: points, elapsedMs: elapsed };
        player.score += points;
        if (correct) player.correct++;
        emit();
        if (Object.keys(state.answers).length >= state.players.length) reveal();
      } else if (msg.type === 'leave') {
        if (byId[msg.playerId]) {
          state.players = state.players.filter(function (x) { return x.id !== msg.playerId; });
          delete byId[msg.playerId];
          emit();
        }
      }
    }

    return {
      state: state,
      start: function () {
        return link.connect(BROKERS, onMessage).then(function () {
          link.subscribe(topic() + '/player/+');
          state.questions = global.Topics.generateLiveRound(state.topicId, state.count, state.diff);
          if (!state.questions.length) throw new Error('這個課題暫時無法產生搶答題');
          link.publish(topic() + '/host', {
            type: 'lobby',
            room: state.room,
            topic: state.topicId,
            diff: state.diff,
            count: state.questions.length,
            players: []
          }, { retain: true });
          emit();
          return state;
        });
      },
      begin: function () {
        if (state.phase !== 'lobby') return;
        state.index = 0;
        sendQuestion();
      },
      reveal: reveal,
      next: function () {
        if (state.phase !== 'reveal') return;
        state.index++;
        if (state.index >= state.questions.length) this.end();
        else sendQuestion();
      },
      end: function () {
        clearTimeout(timer);
        state.phase = 'end';
        state.leaderboard = sortedBoard();
        link.publish(topic() + '/host', {
          type: 'end',
          leaderboard: state.leaderboard,
          total: state.questions.length
        }, { retain: true });
        emit();
      },
      close: function () {
        clearTimeout(timer);
        try { link.publish(topic() + '/host', { type: 'closed' }); } catch (e) {}
        link.disconnect();
      }
    };
  }

  // ---------- 參加者（學生） ----------
  function createPlayer(opts) {
    var onUpdate = opts.onUpdate || function () {};
    var state = {
      room: String(opts.room || '').toUpperCase().replace(/[^A-Z0-9]/g, ''),
      playerId: makePlayerId(),
      name: String(opts.name || '').slice(0, 12),
      phase: 'join', // join | lobby | question | reveal | end | closed
      index: -1,
      total: 0,
      question: null, // {promptHtml, choices, answerType, limitMs, startedAt}
      answered: false,
      myAnswer: null,
      myPoints: 0,
      myScore: 0,
      myRank: null,
      myCorrect: 0,
      correctValue: null,
      correctLabel: null,
      leaderboard: [],
      playerCount: 0,
      error: null
    };
    var link = opts.link || createDefaultLink(state.room);
    var timer = null;

    function emit() { onUpdate(state); }
    function topic() { return baseTopic(state.room); }

    function onMessage(_t, msg) {
      if (!msg || typeof msg !== 'object') return;
      if (msg.type === 'lobby') {
        if (state.phase === 'join' || state.phase === 'lobby') {
          state.phase = 'lobby';
          state.total = msg.count || 0;
          state.playerCount = (msg.players || []).length;
        }
        emit();
      } else if (msg.type === 'question') {
        if (msg.index === state.index && state.phase === 'question') return;
        state.index = msg.index;
        state.total = msg.total;
        state.phase = 'question';
        state.answered = false;
        state.myAnswer = null;
        state.myPoints = 0;
        state.correctValue = null;
        state.correctLabel = null;
        state.question = {
          promptHtml: msg.promptHtml,
          choices: msg.choices,
          answerType: msg.answerType,
          limitMs: msg.limitMs || QUESTION_LIMIT_MS,
          startedAt: msg.startedAt || Date.now(),
          // 用學生裝置收到題目嗰刻起計（唔用老師部機嘅鐘，避免兩邊時鐘唔同步）
          receivedAt: Date.now()
        };
        clearTimeout(timer);
        timer = setTimeout(function () { emit(); }, state.question.limitMs + 500);
        emit();
      } else if (msg.type === 'reveal') {
        if (msg.index !== state.index) return;
        clearTimeout(timer);
        state.phase = 'reveal';
        state.correctValue = msg.correctValue;
        state.correctLabel = msg.correctLabel;
        state.leaderboard = msg.leaderboard || [];
        var me = null;
        (msg.results || []).forEach(function (r) { if (r.id === state.playerId) me = r; });
        if (me) {
          state.myPoints = me.points || 0;
          state.myCorrect = state.myCorrect + (me.correct ? 1 : 0);
        }
        state.leaderboard.forEach(function (row) {
          if (row.id === state.playerId) {
            state.myScore = row.score;
            state.myRank = row.rank;
          }
        });
        emit();
      } else if (msg.type === 'end') {
        clearTimeout(timer);
        state.phase = 'end';
        state.leaderboard = msg.leaderboard || [];
        state.total = msg.total || state.total;
        state.leaderboard.forEach(function (row) {
          if (row.id === state.playerId) {
            state.myScore = row.score;
            state.myRank = row.rank;
            state.myCorrect = row.correct;
          }
        });
        emit();
      } else if (msg.type === 'closed') {
        clearTimeout(timer);
        state.phase = 'closed';
        emit();
      }
    }

    return {
      state: state,
      join: function () {
        if (!state.room) return Promise.reject(new Error('請輸入房間編號'));
        if (!state.name) return Promise.reject(new Error('請輸入你的名字'));
        return link.connect(BROKERS, onMessage).then(function () {
          link.subscribe(topic() + '/host');
          link.publish(topic() + '/player/' + state.playerId, {
            type: 'join', playerId: state.playerId, name: state.name
          });
          state.phase = 'lobby';
          emit();
          return state;
        });
      },
      answer: function (value) {
        if (state.phase !== 'question' || state.answered || !state.question) return false;
        var elapsed = Date.now() - (state.question.receivedAt || state.question.startedAt);
        elapsed = Math.max(0, Math.min(state.question.limitMs, elapsed));
        state.answered = true;
        state.myAnswer = value;
        link.publish(topic() + '/player/' + state.playerId, {
          type: 'answer',
          playerId: state.playerId,
          name: state.name,
          index: state.index,
          value: value,
          elapsedMs: elapsed
        });
        emit();
        return true;
      },
      leave: function () {
        try { link.publish(topic() + '/player/' + state.playerId, { type: 'leave', playerId: state.playerId }); } catch (e) {}
        clearTimeout(timer);
        link.disconnect();
      }
    };
  }

  // ---------- 畫面（老師開場／學生參加） ----------
  var CHOICE_COLORS = ['#e21b3c', '#1368ce', '#d89e00', '#26890c'];
  var CHOICE_SHAPES = ['▲', '●', '◆', '■'];

  function esc(str) {
    if (global.Frac && global.Frac.escape) return global.Frac.escape(String(str));
    return String(str).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function showLiveScreen(id) {
    Array.prototype.forEach.call(document.querySelectorAll('.screen'), function (el) {
      el.classList.toggle('active', el.id === id);
    });
    window.scrollTo(0, 0);
  }

  function showPhase(rootId, phase) {
    var root = document.getElementById(rootId);
    if (!root) return;
    Array.prototype.forEach.call(root.querySelectorAll('.live-phase'), function (el) {
      el.hidden = el.getAttribute('data-phase') !== phase;
    });
  }

  function joinUrl(room) {
    var base;
    if (typeof location !== 'undefined' && location.protocol && location.protocol.indexOf('http') === 0) {
      base = location.origin + location.pathname;
    } else {
      base = 'https://p3-math-game-467675064275.asia-east1.run.app/';
    }
    return base + '?room=' + room;
  }

  function renderQR(el, text) {
    if (!el) return;
    el.innerHTML = '';
    if (typeof global.qrcode === 'undefined') {
      el.textContent = 'QR 碼元件未載入，請用房間編號加入';
      return;
    }
    try {
      var qr = global.qrcode(0, 'M');
      qr.addData(text);
      qr.make();
      el.innerHTML = qr.createImgTag(5, 8);
      var img = el.querySelector('img');
      if (img) img.style.width = '100%';
    } catch (e) {
      el.textContent = 'QR 碼產生失敗，請用房間編號加入';
    }
  }

  function leaderboardHtml(board, highlightId) {
    if (!board || !board.length) return '<p class="live-empty">暫時還沒有人作答</p>';
    var medal = ['🥇', '🥈', '🥉'];
    var html = '<ol class="live-board-list">';
    board.forEach(function (row) {
      var cls = highlightId && row.id === highlightId ? ' class="live-me"' : '';
      html += '<li' + cls + '><span class="live-rank">' + (medal[row.rank - 1] || row.rank) +
        '</span><span class="live-name">' + esc(row.name) + '</span>' +
        '<span class="live-score">' + row.score + ' 分</span></li>';
    });
    return html + '</ol>';
  }

  function choiceChipHtml(choice, i) {
    var color = CHOICE_COLORS[i % 4];
    var shape = CHOICE_SHAPES[i % 4];
    return '<span class="live-choice-chip" style="background:' + color + '">' +
      '<span class="live-choice-shape">' + shape + '</span>' +
      '<span class="live-choice-label">' + esc(choice.label) + '</span></span>';
  }

  // ---- 老師開場 ----
  var currentHost = null;

  function renderHost(state) {
    var topicName = (global.Topics.TOPICS[state.topicId] || {}).name || state.topicId;
    var diffName = { easy: '簡易', normal: '普通', hard: '挑戰', expert: '專家' }[state.diff] || state.diff;
    if (state.phase === 'lobby') {
      showPhase('screen-live-host', 'lobby');
      document.getElementById('live-room-code').textContent = state.room;
      document.getElementById('live-meta').textContent =
        topicName + ' · ' + diffName + ' · ' + state.questions.length + ' 題';
      document.getElementById('live-join-url').textContent = joinUrl(state.room);
      document.getElementById('live-player-count').textContent = state.players.length;
      document.getElementById('live-players').innerHTML = state.players.length
        ? state.players.map(function (p) { return '<span class="live-player-chip">' + esc(p.name) + '</span>'; }).join('')
        : '<p class="live-empty">等學生掃 QR 碼加入…</p>';
      var startBtn = document.getElementById('btn-live-start');
      startBtn.disabled = state.players.length === 0;
      document.getElementById('live-status').textContent =
        state.error ? ('連線失敗：' + state.error) : (state.players.length ? '可以開始了！' : '已建立房間，等學生加入…');
    } else if (state.phase === 'question') {
      showPhase('screen-live-host', 'question');
      var q = state.questions[state.index];
      document.getElementById('live-q-progress').textContent =
        '第 ' + (state.index + 1) + ' / ' + state.questions.length + ' 題';
      document.getElementById('live-host-q').innerHTML = q.promptHtml;
      document.getElementById('live-host-choices').innerHTML =
        (q.choices || []).map(choiceChipHtml).join('');
      var answered = Object.keys(state.answers).length;
      document.getElementById('live-answer-count').textContent =
        '已有 ' + answered + ' / ' + state.players.length + ' 人作答';
    } else if (state.phase === 'reveal') {
      showPhase('screen-live-host', 'reveal');
      var r = state.lastReveal;
      var html = '<p class="live-correct">正確答案：<strong>' + esc(r.correctLabel) + '</strong></p>';
      html += '<ul class="live-results">';
      r.results.forEach(function (res) {
        html += '<li><span class="live-name">' + esc(res.name) + '</span>' +
          '<span>' + (res.answered ? (res.correct ? '✓ 答對' : '✗ 答錯') : '未作答') + '</span>' +
          '<span class="live-score">+' + res.points + ' 分</span></li>';
      });
      html += '</ul>';
      document.getElementById('live-reveal').innerHTML = html;
      document.getElementById('live-board').innerHTML = leaderboardHtml(r.leaderboard);
      document.getElementById('btn-live-next').textContent =
        state.index + 1 >= state.questions.length ? '看總成績' : '下一題';
    } else if (state.phase === 'end') {
      showPhase('screen-live-host', 'end');
      document.getElementById('live-final-board').innerHTML = leaderboardHtml(state.leaderboard);
    }
  }

  function startHost(topicId, diff, count) {
    if (currentHost) { try { currentHost.close(); } catch (e) {} currentHost = null; }
    showLiveScreen('screen-live-host');
    showPhase('screen-live-host', 'lobby');
    document.getElementById('live-room-code').textContent = '正在建立房間…';
    document.getElementById('live-players').innerHTML = '';
    document.getElementById('live-status').textContent = '正在連線…';
    var host = createHost({
      topicId: topicId,
      diff: diff,
      count: count || 10,
      onUpdate: function (state) { renderHost(state); }
    });
    currentHost = host;
    host.start().then(function (state) {
      renderQR(document.getElementById('live-qr'), joinUrl(state.room));
      renderHost(state);
    }).catch(function (e) {
      host.state.error = e && e.message ? e.message : String(e);
      renderHost(host.state);
    });
    return host;
  }

  // ---- 學生參加 ----
  var currentPlayer = null;
  var playerTimerId = null;

  function renderPlayer(state) {
    if (state.phase === 'join') {
      showPhase('screen-live-player', 'join');
    } else if (state.phase === 'lobby') {
      showPhase('screen-live-player', 'lobby');
      document.getElementById('live-wait-room').textContent = '房間編號：' + state.room;
      document.getElementById('live-wait-name').textContent = '你是：' + state.name;
    } else if (state.phase === 'question') {
      showPhase('screen-live-player', 'question');
      var q = state.question;
      document.getElementById('live-p-progress').textContent =
        '第 ' + (state.index + 1) + ' / ' + state.total + ' 題';
      document.getElementById('live-p-q').innerHTML = q.promptHtml;
      var box = document.getElementById('live-p-choices');
      box.innerHTML = '';
      (q.choices || []).forEach(function (choice, i) {
        var btn = document.createElement('button');
        btn.type = 'button';
        btn.className = 'live-answer-btn';
        btn.style.background = CHOICE_COLORS[i % 4];
        btn.innerHTML = '<span class="live-choice-shape">' + CHOICE_SHAPES[i % 4] + '</span>' +
          '<span class="live-choice-label">' + esc(choice.label) + '</span>';
        btn.disabled = state.answered;
        btn.addEventListener('click', function () {
          if (currentPlayer && currentPlayer.answer(choice.value)) {
            box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
            btn.classList.add('live-picked');
            document.getElementById('live-p-answered').hidden = false;
          }
        });
        box.appendChild(btn);
      });
      document.getElementById('live-p-answered').hidden = !state.answered;
      // 倒數
      clearInterval(playerTimerId);
      var cdEl = document.getElementById('live-p-countdown');
      var tick = function () {
        var left = Math.max(0, Math.ceil(((q.receivedAt || q.startedAt) + q.limitMs - Date.now()) / 1000));
        cdEl.textContent = '還剩 ' + left + ' 秒';
        if (left <= 0) {
          clearInterval(playerTimerId);
          box.querySelectorAll('button').forEach(function (b) { b.disabled = true; });
        }
      };
      tick();
      playerTimerId = setInterval(tick, 500);
    } else if (state.phase === 'reveal') {
      clearInterval(playerTimerId);
      showPhase('screen-live-player', 'reveal');
      var correct = state.myAnswer !== null && state.myAnswer !== undefined &&
        String(state.myAnswer) === String(state.correctValue);
      var html = correct
        ? '<p class="live-result-good">答對了！＋' + state.myPoints + ' 分</p>'
        : '<p class="live-result-bad">不正確，正確答案是 <strong>' + esc(state.correctLabel) + '</strong></p>';
      html += '<p class="live-my-score">你現在第 ' + (state.myRank || '—') + ' 名 · ' + state.myScore + ' 分</p>';
      html += leaderboardHtml(state.leaderboard, state.playerId);
      document.getElementById('live-p-reveal').innerHTML = html;
    } else if (state.phase === 'end') {
      clearInterval(playerTimerId);
      showPhase('screen-live-player', 'end');
      var endHtml = '<p class="live-my-score">你第 ' + (state.myRank || '—') + ' 名 · ' + state.myScore + ' 分 · 答對 ' +
        state.myCorrect + ' / ' + state.total + ' 題</p>';
      endHtml += leaderboardHtml(state.leaderboard, state.playerId);
      document.getElementById('live-p-final').innerHTML = endHtml;
    } else if (state.phase === 'closed') {
      clearInterval(playerTimerId);
      showPhase('screen-live-player', 'end');
      document.getElementById('live-p-final').innerHTML = '<p class="live-empty">老師已經結束這場搶答。</p>';
    }
  }

  function showJoin(prefillRoom) {
    showLiveScreen('screen-live-player');
    showPhase('screen-live-player', 'join');
    var roomInput = document.getElementById('live-join-room');
    if (prefillRoom) roomInput.value = prefillRoom.toUpperCase();
    var nameInput = document.getElementById('live-join-name');
    if (prefillRoom) nameInput.focus(); else roomInput.focus();
  }

  function startPlayer(room, name) {
    if (currentPlayer) { try { currentPlayer.leave(); } catch (e) {} currentPlayer = null; }
    var player = createPlayer({
      room: room,
      name: name,
      onUpdate: function (state) { renderPlayer(state); }
    });
    currentPlayer = player;
    renderPlayer(player.state);
    return player.join().then(function () {
      renderPlayer(player.state);
      return player;
    }).catch(function (e) {
      player.state.error = e && e.message ? e.message : String(e);
      alert('加入失敗：' + player.state.error + '，請檢查房間編號再試。');
      showJoin(room);
      throw e;
    });
  }

  function leaveLive() {
    if (currentPlayer) { try { currentPlayer.leave(); } catch (e) {} currentPlayer = null; }
    if (currentHost) { try { currentHost.close(); } catch (e) {} currentHost = null; }
    clearInterval(playerTimerId);
  }

  global.Live = {
    BROKERS: BROKERS,
    NTFY_BASE: 'https://ntfy.sh',
    createNtfyBus: (typeof global.createNtfyBus === 'function' ? global.createNtfyBus : null),
    CF_BASE: 'https://arena-relay.mysham.workers.dev',
    createCfBus: (typeof global.createCfBus === 'function' ? global.createCfBus : null),
    createCfLink: createCfLink,
    createDefaultLink: createDefaultLink,
    QUESTION_LIMIT_MS: QUESTION_LIMIT_MS,
    makeRoomCode: makeRoomCode,
    scoreFor: scoreFor,
    createHub: createHub,
    createHubLink: createHubLink,
    createMqttLink: createMqttLink,
    createHost: createHost,
    createPlayer: createPlayer,
    joinUrl: joinUrl,
    renderQR: renderQR,
    startHost: startHost,
    showJoin: showJoin,
    startPlayer: startPlayer,
    leaveLive: leaveLive,
    getCurrentHost: function () { return currentHost; },
    getCurrentPlayer: function () { return currentPlayer; }
  };
})(typeof window !== 'undefined' ? window : global);

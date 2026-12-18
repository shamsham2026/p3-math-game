/**
 * Battle3D — 小三數學競技場 3D 對戰
 * - 3D 角色選擇（純 CSS/SVG 渲染，零外部素材，iPad 友善）
 * - 單人對戰 AI（沿用雙人對賽同一條 Game.submitVersus 計分路徑）
 * - 對戰排行榜（本機 localStorage，分課題）
 * 注意：出題一律沿用 Topics.generateRound 隨機生成，呢度唔掂題庫。
 */
(function (global) {
  'use strict';

  var PREF_KEY = 'p3-battle-prefs-v1';
  var BOARD_KEY = 'p3-battle-board-v1';
  var BOARD_MAX = 100;

  /* 6 個 3D 角色：小芽係小三競技場吉祥物，排第一 */
  var CHARACTERS = [
    { id: 'sprout', name: '小芽', title: '闖關小芽 · 必殺：光合連擊', body: '#65a30d', light: '#a3e635', dark: '#3f6212', shape: 'sprout', hp: '綠' },
    { id: 'lion', name: '黃金獅', title: '草原之王 · 必殺：黃金吼', body: '#f59e0b', light: '#fde68a', dark: '#b45309', shape: 'lion', hp: '金' },
    { id: 'dragon', name: '火焰龍', title: '火焰之龍 · 必殺：烈焰噴射', body: '#ea580c', light: '#fdba74', dark: '#9a3412', shape: 'dragon', hp: '火' },
    { id: 'rabbit', name: '閃電兔', title: '快如閃電 · 必殺：雷霆跳', body: '#facc15', light: '#fef08a', dark: '#a16207', shape: 'rabbit', hp: '電' },
    { id: 'robot', name: '阿金機械人', title: '鋼鐵學霸 · 必殺：精準計算', body: '#d97706', light: '#fcd34d', dark: '#78350f', shape: 'robot', hp: '鋼' },
    { id: 'bear', name: '陽光熊', title: '陽光大力士 · 必殺：熊抱衝擊', body: '#b45309', light: '#fdba74', dark: '#451a03', shape: 'bear', hp: '陽' }
  ];

  function byId(id) {
    for (var i = 0; i < CHARACTERS.length; i++) {
      if (CHARACTERS[i].id === id) return CHARACTERS[i];
    }
    return CHARACTERS[0];
  }

  function charName(id) { return byId(id).name; }

  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  /* ---- 角色 SVG：同一骨架 + 每角造型配件，漸變陰影營造 3D 立體感 ---- */
  function figureSvg(ch, size) {
    size = size || 120;
    var g = 'g-' + ch.id;
    var extras = '';
    if (ch.shape === 'sprout') {
      extras =
        '<path d="M60 26 C60 12 74 6 86 10 C82 22 70 28 60 26 Z" fill="#4ade80" stroke="#16a34a" stroke-width="2"/>' +
        '<path d="M60 26 C60 12 46 6 34 10 C38 22 50 28 60 26 Z" fill="#86efac" stroke="#16a34a" stroke-width="2"/>' +
        '<line x1="60" y1="34" x2="60" y2="26" stroke="#16a34a" stroke-width="3" stroke-linecap="round"/>';
    } else if (ch.shape === 'lion') {
      extras =
        '<g fill="' + ch.dark + '">' +
        '<circle cx="30" cy="42" r="9"/><circle cx="90" cy="42" r="9"/><circle cx="22" cy="62" r="9"/>' +
        '<circle cx="98" cy="62" r="9"/><circle cx="34" cy="24" r="9"/><circle cx="86" cy="24" r="9"/>' +
        '<circle cx="60" cy="16" r="9"/></g>' +
        '<circle cx="30" cy="42" r="5" fill="' + ch.light + '"/><circle cx="90" cy="42" r="5" fill="' + ch.light + '"/>';
    } else if (ch.shape === 'dragon') {
      extras =
        '<path d="M44 30 L38 10 L54 24 Z" fill="' + ch.light + '" stroke="' + ch.dark + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M76 30 L82 10 L66 24 Z" fill="' + ch.light + '" stroke="' + ch.dark + '" stroke-width="2" stroke-linejoin="round"/>' +
        '<path d="M60 8 C66 16 70 20 70 26 C70 32 64 34 60 30 C56 34 50 32 50 26 C50 20 54 16 60 8 Z" fill="#f97316" stroke="#c2410c" stroke-width="1.5"/>';
    } else if (ch.shape === 'rabbit') {
      extras =
        '<ellipse cx="46" cy="16" rx="8" ry="16" fill="' + ch.body + '" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<ellipse cx="74" cy="16" rx="8" ry="16" fill="' + ch.body + '" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<ellipse cx="46" cy="18" rx="4" ry="10" fill="#fbcfe8"/>' +
        '<ellipse cx="74" cy="18" rx="4" ry="10" fill="#fbcfe8"/>' +
        '<path d="M60 84 L66 72 L60 76 L54 70 L57 82 Z" fill="#facc15" stroke="#a16207" stroke-width="1.5" stroke-linejoin="round"/>';
    } else if (ch.shape === 'robot') {
      extras =
        '<line x1="60" y1="30" x2="60" y2="14" stroke="' + ch.dark + '" stroke-width="3" stroke-linecap="round"/>' +
        '<circle cx="60" cy="11" r="6" fill="#fbbf24" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<rect x="44" y="74" width="32" height="14" rx="4" fill="' + ch.light + '" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<circle cx="52" cy="81" r="3" fill="#16a34a"/><circle cx="60" cy="81" r="3" fill="#dc2626"/><circle cx="68" cy="81" r="3" fill="#f59e0b"/>';
    } else if (ch.shape === 'bear') {
      extras =
        '<circle cx="34" cy="34" r="11" fill="' + ch.body + '" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<circle cx="86" cy="34" r="11" fill="' + ch.body + '" stroke="' + ch.dark + '" stroke-width="2"/>' +
        '<circle cx="34" cy="34" r="5" fill="' + ch.light + '"/><circle cx="86" cy="34" r="5" fill="' + ch.light + '"/>';
    }
    return (
      '<svg class="b3d-fig-svg" viewBox="0 0 120 120" width="' + size + '" height="' + size + '" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">' +
      '<defs><radialGradient id="' + g + '" cx="38%" cy="30%" r="80%">' +
      '<stop offset="0%" stop-color="' + ch.light + '"/>' +
      '<stop offset="55%" stop-color="' + ch.body + '"/>' +
      '<stop offset="100%" stop-color="' + ch.dark + '"/>' +
      '</radialGradient></defs>' +
      extras +
      '<ellipse cx="60" cy="106" rx="30" ry="7" fill="rgba(0,0,0,0.18)"/>' +
      '<ellipse cx="60" cy="66" rx="30" ry="34" fill="url(#' + g + ')" stroke="' + ch.dark + '" stroke-width="2.5"/>' +
      '<ellipse cx="60" cy="82" rx="16" ry="12" fill="' + ch.light + '" opacity="0.85"/>' +
      '<circle cx="48" cy="58" r="6.5" fill="#1f2937"/><circle cx="72" cy="58" r="6.5" fill="#1f2937"/>' +
      '<circle cx="50" cy="56" r="2.2" fill="#fff"/><circle cx="74" cy="56" r="2.2" fill="#fff"/>' +
      '<circle cx="38" cy="70" r="5" fill="#fda4af" opacity="0.7"/><circle cx="82" cy="70" r="5" fill="#fda4af" opacity="0.7"/>' +
      '<path d="M52 72 Q60 79 68 72" fill="none" stroke="#1f2937" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>'
    );
  }

  function figureHtml(ch, size) {
    return '<span class="b3d-fig" data-char="' + ch.id + '">' + figureSvg(ch, size) + '</span>';
  }

  /* ---- 角色選擇器 ---- */
  function pickerHtml(side, selectedId) {
    return CHARACTERS.map(function (ch) {
      var sel = ch.id === selectedId ? ' selected' : '';
      return '<button type="button" class="b3d-char-btn' + sel + '" data-side="' + side + '" data-char="' + ch.id + '" aria-pressed="' + (ch.id === selectedId) + '">' +
        figureHtml(ch, 84) +
        '<span class="b3d-char-name">' + esc(ch.name) + '</span>' +
        '<span class="b3d-char-title">' + esc(ch.title) + '</span></button>';
    }).join('');
  }

  /* ---- 偏好設定（角色 + 對戰時間） ---- */
  function loadPrefs() {
    var d = { charA: 'sprout', charB: 'lion', battleSeconds: 120 };
    try {
      var raw = localStorage.getItem(PREF_KEY);
      if (raw) {
        var p = JSON.parse(raw);
        if (p.charA) d.charA = p.charA;
        if (p.charB) d.charB = p.charB;
        if (p.battleSeconds) d.battleSeconds = p.battleSeconds;
      }
    } catch (e) {}
    return d;
  }

  function savePrefs(p) {
    try { localStorage.setItem(PREF_KEY, JSON.stringify(p)); } catch (e) {}
  }

  /* ---- AI：按難度決定速度同準確率；答案一律由題目本身計出 ---- */
  var AI_SPEED = { easy: 0.8, normal: 0.55, hard: 0.4, expert: 0.3 };
  var AI_ACC = { easy: 0.45, normal: 0.65, hard: 0.8, expert: 0.9 };

  function correctValue(q) {
    var a = q.answer;
    if (q.inputMode === 'fraction' && a && a.n != null) {
      return { whole: a.whole != null ? a.whole : 0, n: a.n, d: a.d };
    }
    if (q.inputMode === 'remainder' && a && a.q != null) return { q: a.q, r: a.r };
    if (q.inputMode === 'time' && a && a.h != null) return { h: a.h, m: a.m };
    if (q.type === 'tf') return !!a;
    return a;
  }

  function wrongValue(q) {
    var a = q.answer;
    if (q.inputMode === 'fraction' && a && a.n != null) {
      return { whole: a.whole != null ? a.whole : 0, n: Number(a.n) + 1, d: a.d };
    }
    if (q.inputMode === 'remainder' && a && a.q != null) return { q: a.q, r: Number(a.r) + 1 };
    if (q.inputMode === 'time' && a && a.h != null) {
      var m = Number(a.m) + 1, h = Number(a.h);
      if (m >= 60) { m = 0; h = (h + 1) % 24; }
      return { h: h, m: m };
    }
    if (q.type === 'tf') return !a;
    if (q.choices && q.choices.length) {
      if (q.type === 'multi' && Array.isArray(a)) {
        var others = q.choices.filter(function (c) { return a.indexOf(c.value) < 0; });
        if (a.length > 1) return a.slice(0, a.length - 1);
        if (others.length) return [others[0].value];
        return [];
      }
      var wrongs = q.choices.filter(function (c) { return String(c.value) !== String(a); });
      if (wrongs.length) return wrongs[Math.floor(Math.random() * wrongs.length)].value;
    }
    if (typeof a === 'number') {
      var d = (Math.random() < 0.5 ? -1 : 1) * (1 + Math.floor(Math.random() * 2));
      return a + d;
    }
    if (Array.isArray(a)) return a.slice(1);
    return String(a) + '錯';
  }

  function planAiAnswer(q, difficulty) {
    var target = 10;
    try {
      if (global.Game && global.Game.targetSeconds) target = global.Game.targetSeconds(q.topic, difficulty);
    } catch (e) {}
    var speed = AI_SPEED[difficulty] || AI_SPEED.normal;
    var acc = AI_ACC[difficulty] == null ? AI_ACC.normal : AI_ACC[difficulty];
    var delayMs = target * speed * 1000 * (0.8 + Math.random() * 0.5);
    delayMs = Math.max(1200, Math.min(30000, Math.round(delayMs)));
    var ok = Math.random() < acc;
    return { value: ok ? correctValue(q) : wrongValue(q), delayMs: delayMs, willBeCorrect: ok };
  }

  /* ---- 3D 對戰舞台：mount 一次，之後只更新數字/狀態，唔會每秒重畫 ---- */
  function stageHtml(d) {
    var a = d.a, b = d.b;
    var pctA = Math.min(100, Math.round((a.correct / Math.max(d.totalQ, 1)) * 100));
    var pctB = Math.min(100, Math.round((b.correct / Math.max(d.totalQ, 1)) * 100));
    var chA = byId(d.charA), chB = byId(d.charB);
    return (
      '<div class="b3d-arena">' +
      '<div class="b3d-top"><span class="b3d-name b3d-name-a">' + esc(a.name) + '</span>' +
      '<span class="b3d-vs">VS</span>' +
      '<span class="b3d-name b3d-name-b">' + esc(b.name) + '</span></div>' +
      '<div class="b3d-stage">' +
      '<div class="b3d-floor"></div>' +
      '<div class="b3d-fighter b3d-fighter-a" data-side="0">' + figureHtml(chA, 110) +
      '<div class="b3d-bar"><i class="b3d-fill-a" style="width:' + pctA + '%"></i></div>' +
      '<div class="b3d-score"><b class="b3d-score-a">' + a.score + '</b> 分 · ' + a.correct + '✓' +
      (a.streak >= 2 ? ' · <span class="b3d-streak">🔥連擊 ' + a.streak + '</span>' : '') + '</div></div>' +
      '<div class="b3d-fighter b3d-fighter-b" data-side="1">' + figureHtml(chB, 110) +
      '<div class="b3d-bar"><i class="b3d-fill-b" style="width:' + pctB + '%"></i></div>' +
      '<div class="b3d-score"><b class="b3d-score-b">' + b.score + '</b> 分 · ' + b.correct + '✓' +
      (b.streak >= 2 ? ' · <span class="b3d-streak">🔥連擊 ' + b.streak + '</span>' : '') + '</div></div>' +
      '</div>' +
      '<div class="b3d-status"></div>' +
      '</div>'
    );
  }

  function renderInto(root, d) {
    if (!root) return;
    var key = String(d.qid) + '|' + d.charA + '|' + d.charB;
    if (root.getAttribute('data-b3d-key') !== key) {
      root.innerHTML = stageHtml(d);
      root.setAttribute('data-b3d-key', key);
    }
    updateStage(root, d);
  }

  function updateStage(root, d) {
    if (!root) return;
    var arena = root.querySelector('.b3d-arena');
    if (!arena) return;
    var a = d.a, b = d.b;
    function setText(sel, txt) { var el = arena.querySelector(sel); if (el) el.textContent = txt; }
    function setWidth(sel, pct) { var el = arena.querySelector(sel); if (el) el.style.width = pct + '%'; }
    setText('.b3d-score-a', String(a.score));
    setText('.b3d-score-b', String(b.score));
    setWidth('.b3d-fill-a', Math.min(100, Math.round((a.correct / Math.max(d.totalQ, 1)) * 100)));
    setWidth('.b3d-fill-b', Math.min(100, Math.round((b.correct / Math.max(d.totalQ, 1)) * 100)));
    var fa = arena.querySelector('.b3d-fighter-a');
    var fb = arena.querySelector('.b3d-fighter-b');
    [fa, fb].forEach(function (f) {
      if (f) f.classList.remove('fx-attack', 'fx-hit', 'fx-cheer');
    });
    var fresh = d.fx && (Date.now() - (d.fx.at || 0) < 900);
    if (d.pose === 'cheer' || (d.finished && d.winner != null)) {
      if (fa) fa.classList.add('fx-cheer');
      if (fb) fb.classList.add('fx-cheer');
    } else if (fresh && d.fx) {
      var target = d.fx.side === 0 ? fa : fb;
      var other = d.fx.side === 0 ? fb : fa;
      if (d.fx.kind === 'attack' && target) target.classList.add('fx-attack');
      if (d.fx.kind === 'hit' && target) target.classList.add('fx-hit');
      if (d.fx.kind === 'attack' && other) other.classList.add('fx-hit');
    }
    var status = arena.querySelector('.b3d-status');
    if (status) {
      if (d.finished) {
        status.textContent = d.winner == null ? '平手！' : (d.winner === 0 ? d.a.name + ' 勝出！' : d.b.name + ' 勝出！');
      } else if (d.aiThinking) {
        status.textContent = 'AI 正在想…';
        status.classList.add('thinking');
      } else {
        status.textContent = '答對就出招！連擊越多，分越高。';
        status.classList.remove('thinking');
      }
    }
    var sa = arena.querySelector('.b3d-fighter-a .b3d-score');
    var sb = arena.querySelector('.b3d-fighter-b .b3d-score');
    if (sa) sa.innerHTML = '<b class="b3d-score-a">' + a.score + '</b> 分 · ' + a.correct + '✓' +
      (a.streak >= 2 ? ' · <span class="b3d-streak">🔥連擊 ' + a.streak + '</span>' : '');
    if (sb) sb.innerHTML = '<b class="b3d-score-b">' + b.score + '</b> 分 · ' + b.correct + '✓' +
      (b.streak >= 2 ? ' · <span class="b3d-streak">🔥連擊 ' + b.streak + '</span>' : '');
  }

  function clearStage(root) {
    if (!root) return;
    root.innerHTML = '';
    root.removeAttribute('data-b3d-key');
  }

  /* ---- 對戰排行榜（本機，分課題） ---- */
  function loadBoard() {
    try {
      var raw = localStorage.getItem(BOARD_KEY);
      var arr = raw ? JSON.parse(raw) : [];
      return Array.isArray(arr) ? arr : [];
    } catch (e) { return []; }
  }

  function recordBattle(entry) {
    var arr = loadBoard();
    entry.at = entry.at || Date.now();
    arr.unshift(entry);
    if (arr.length > BOARD_MAX) arr.length = BOARD_MAX;
    try { localStorage.setItem(BOARD_KEY, JSON.stringify(arr)); } catch (e) {}
    return arr;
  }

  function topForTopic(topic, n) {
    var arr = loadBoard().filter(function (e) { return !topic || e.topic === topic; });
    arr.sort(function (x, y) {
      if (y.winnerScore !== x.winnerScore) return y.winnerScore - x.winnerScore;
      return (y.at || 0) - (x.at || 0);
    });
    return arr.slice(0, n || 8);
  }

  function winKing() {
    var tally = {};
    loadBoard().forEach(function (e) {
      if (e.winnerChar) tally[e.winnerChar] = (tally[e.winnerChar] || 0) + 1;
    });
    var best = null, wins = 0;
    Object.keys(tally).forEach(function (id) {
      if (tally[id] > wins) { wins = tally[id]; best = id; }
    });
    return best ? { char: byId(best), wins: wins } : null;
  }

  function clearBoard() {
    try { localStorage.removeItem(BOARD_KEY); } catch (e) {}
  }

  global.Battle3D = {
    CHARACTERS: CHARACTERS,
    byId: byId,
    charName: charName,
    figureHtml: figureHtml,
    pickerHtml: pickerHtml,
    loadPrefs: loadPrefs,
    savePrefs: savePrefs,
    planAiAnswer: planAiAnswer,
    renderInto: renderInto,
    updateStage: updateStage,
    clearStage: clearStage,
    recordBattle: recordBattle,
    topForTopic: topForTopic,
    winKing: winKing,
    clearBoard: clearBoard,
    BOARD_KEY: BOARD_KEY
  };
})(typeof window !== 'undefined' ? window : globalThis);

/**
 * Smoke test for js/battle3d.js — 小三數學競技場 3D 對戰
 * Run: node test-battle3d.js
 * Covers: prefs round-trip, character set, AI correct/wrong answers per
 * question shape (checked against real-style accept functions),
 * leaderboard sort + win king, stage HTML + fake-DOM render/update.
 * No browser needed; localStorage + a tiny fake DOM are stubbed.
 */
'use strict';

var failures = 0;
function check(name, ok, extra) {
  if (ok) { console.log('PASS ' + name); }
  else { failures++; console.log('FAIL ' + name + (extra ? ' :: ' + extra : '')); }
}

/* ---- stubs ---- */
var memStore = {};
global.localStorage = {
  getItem: function (k) { return Object.prototype.hasOwnProperty.call(memStore, k) ? memStore[k] : null; },
  setItem: function (k, v) { memStore[k] = String(v); },
  removeItem: function (k) { delete memStore[k]; }
};
global.Game = { targetSeconds: function () { return 8; } };

require('./js/battle3d.js');
var B = global.Battle3D;
check('Battle3D loaded', !!B);

/* ---- prefs ---- */
var prefs = B.loadPrefs();
check('prefs defaults', prefs.charA === 'sprout' && prefs.charB === 'lion' && prefs.battleSeconds === 120,
  JSON.stringify(prefs));
B.savePrefs({ charA: 'dragon', charB: 'bear', battleSeconds: 60 });
var prefs2 = B.loadPrefs();
check('prefs round-trip', prefs2.charA === 'dragon' && prefs2.charB === 'bear' && prefs2.battleSeconds === 60,
  JSON.stringify(prefs2));
B.savePrefs({ charA: 'sprout', charB: 'lion', battleSeconds: 120 });

/* ---- characters ---- */
check('6 characters', B.CHARACTERS.length === 6);
check('小芽 first', B.CHARACTERS[0].id === 'sprout' && B.CHARACTERS[0].name === '小芽');
check('all have 必殺技 label', B.CHARACTERS.every(function (c) { return c.title.indexOf('必殺') >= 0; }));
check('charName fallback', B.charName('nope') === '小芽' && B.charName('rabbit') === '閃電兔');
var pick = B.pickerHtml('a', 'sprout');
check('pickerHtml has all names + selected',
  B.CHARACTERS.every(function (c) { return pick.indexOf(c.name) >= 0; }) &&
  pick.indexOf('data-char="sprout"') >= 0 && pick.indexOf('selected') >= 0);
var fig = B.figureHtml(B.byId('sprout'), 84);
check('figureHtml is svg in span',
  fig.indexOf('<span class="b3d-fig"') === 0 && fig.indexOf('<svg') > 0 && fig.indexOf('</svg>') > 0);

/* ---- AI answers vs real-style accept functions ---- */
function sameSet(a, b) {
  if (!Array.isArray(a) || !Array.isArray(b) || a.length !== b.length) return false;
  return a.every(function (v) { return b.indexOf(v) >= 0; });
}
var QUESTIONS = [
  { name: 'number fill', q: { topic: 'mul', type: 'fill', answer: 42 },
    accept: function (v) { return Number(v) === 42; } },
  { name: 'remainder', q: { topic: 'div', type: 'fill', inputMode: 'remainder', answer: { q: 7, r: 2 } },
    accept: function (v) { return v && Number(v.q) === 7 && Number(v.r) === 2; } },
  { name: 'time', q: { topic: 'time24', type: 'fill', inputMode: 'time', answer: { h: 15, m: 30 } },
    accept: function (v) { return v && Number(v.h) === 15 && Number(v.m) === 30; } },
  { name: 'tf true', q: { topic: 'parallel', type: 'tf', answer: true },
    accept: function (v) { return !!v === true; } },
  { name: 'tf false', q: { topic: 'parallel', type: 'tf', answer: false },
    accept: function (v) { return !!v === false; } },
  { name: 'mc', q: { topic: 'triangle', type: 'mc', answer: '直角三角形',
      choices: [{ value: '等邊三角形', label: '等邊' }, { value: '直角三角形', label: '直角' }, { value: '等腰三角形', label: '等腰' }] },
    accept: function (v) { return String(v) === '直角三角形'; } },
  { name: 'compare', q: { topic: 'weight', type: 'compare', answer: '>',
      choices: [{ value: '>', label: '>' }, { value: '<', label: '<' }, { value: '=', label: '=' }] },
    accept: function (v) { return String(v) === '>'; } },
  { name: 'multi', q: { topic: 'solids', type: 'multi', answer: ['a', 'c'],
      choices: [{ value: 'a', label: 'A' }, { value: 'b', label: 'B' }, { value: 'c', label: 'C' }] },
    accept: function (v) { return sameSet(v, ['a', 'c']); } },
  { name: 'text', q: { topic: 'time24', type: 'fill', inputMode: 'text', answer: '下午3時' },
    accept: function (v) { return String(v) === '下午3時'; } },
  { name: 'decimal fill', q: { topic: 'muladd', type: 'fill', inputMode: 'decimal', answer: 12.5 },
    accept: function (v) { return Number(v) === 12.5; } }
];
QUESTIONS.forEach(function (t) {
  ['easy', 'normal', 'hard', 'expert'].forEach(function (diff) {
    var sawCorrect = false, sawWrong = false, bad = null, badDelay = false;
    for (var i = 0; i < 200; i++) {
      var plan = B.planAiAnswer(t.q, diff);
      if (plan.delayMs < 1200 || plan.delayMs > 30000) badDelay = true;
      var ok = false;
      try { ok = t.accept(plan.value); } catch (e) { ok = false; }
      if (ok !== plan.willBeCorrect) { bad = JSON.stringify(plan.value); break; }
      if (plan.willBeCorrect) sawCorrect = true; else sawWrong = true;
    }
    check('AI ' + t.name + ' / ' + diff + ' matches accept', !bad && !badDelay, bad || 'delay out of range');
    check('AI ' + t.name + ' / ' + diff + ' sees both outcomes', sawCorrect && sawWrong);
  });
});

/* ---- leaderboard ---- */
B.clearBoard();
B.recordBattle({ topic: 'mul', difficulty: 'normal', mode: 'ai', winnerChar: 'sprout', winnerName: '小芽', winnerScore: 320, at: 1000 });
B.recordBattle({ topic: 'mul', difficulty: 'hard', mode: 'pvp', winnerChar: 'lion', winnerName: '黃金獅', winnerScore: 540, at: 2000 });
B.recordBattle({ topic: 'div', difficulty: 'normal', mode: 'ai', winnerChar: 'sprout', winnerName: '小芽', winnerScore: 410, at: 3000 });
B.recordBattle({ topic: 'mul', difficulty: 'easy', mode: 'ai', winnerChar: 'sprout', winnerName: '小芽', winnerScore: 540, at: 4000 });
var topMul = B.topForTopic('mul', 5);
check('topForTopic filters + sorts desc',
  topMul.length === 3 && topMul[0].winnerScore === 540 && topMul[1].winnerScore === 540 &&
  topMul[0].at === 4000 && topMul[2].winnerScore === 320,
  JSON.stringify(topMul.map(function (e) { return e.winnerScore; })));
check('topForTopic all topics', B.topForTopic(null, 5).length === 4);
var king = B.winKing();
check('winKing is 小芽 x3', king && king.char.id === 'sprout' && king.wins === 3,
  king ? king.char.name + ' ' + king.wins : 'null');
B.clearBoard();
check('clearBoard empties', B.topForTopic(null, 5).length === 0 && B.winKing() === null);

/* ---- stage render with a tiny fake DOM ---- */
function makeEl() {
  var el = {
    textContent: '', innerHTML: '', style: {}, _cls: {},
    classList: {
      add: function (c) { el._cls[c] = true; },
      remove: function (c) { delete el._cls[c]; },
      contains: function (c) { return !!el._cls[c]; }
    },
    _kids: {},
    querySelector: function (sel) {
      if (!el._kids[sel]) el._kids[sel] = makeEl();
      return el._kids[sel];
    }
  };
  return el;
}
var arena = makeEl();
var root = {
  innerHTML: '', _attrs: {},
  getAttribute: function (k) { return this._attrs[k] || null; },
  setAttribute: function (k, v) { this._attrs[k] = v; },
  removeAttribute: function (k) { delete this._attrs[k]; },
  querySelector: function (sel) { return sel === '.b3d-arena' ? arena : null; }
};
var d = {
  qid: 'q1', a: { name: '小芽', score: 260, correct: 3, streak: 3 },
  b: { name: 'AI · 黃金獅', score: 180, correct: 2, streak: 0 },
  totalQ: 10, fx: { side: 0, kind: 'attack', at: Date.now() },
  pose: null, finished: false, winner: null, aiThinking: true,
  charA: 'sprout', charB: 'lion'
};
B.renderInto(root, d);
check('stage mounts once with names + VS + streak',
  root.innerHTML.indexOf('小芽') >= 0 && root.innerHTML.indexOf('AI · 黃金獅') >= 0 &&
  root.innerHTML.indexOf('VS') >= 0 && root.innerHTML.indexOf('連擊 3') >= 0);
var firstHtml = root.innerHTML;
B.renderInto(root, d);
check('stage not re-mounted on same qid', root.innerHTML === firstHtml);
check('attack fx applied', arena._kids['.b3d-fighter-a'].classList.contains('fx-attack'));
check('aiThinking status', arena._kids['.b3d-status'].textContent === 'AI 諗緊…');
var d2 = Object.assign({}, d, { qid: 'q2', fx: null, aiThinking: false, finished: true, winner: 0 });
B.renderInto(root, d2);
check('finished cheer + winner status',
  arena._kids['.b3d-fighter-a'].classList.contains('fx-cheer') &&
  arena._kids['.b3d-status'].textContent === '小芽 勝出！');
B.clearStage(root);
check('clearStage empties', root.innerHTML === '' && root.getAttribute('data-b3d-key') === null);

console.log(failures === 0 ? '\nALL PASS' : '\n' + failures + ' FAILURE(S)');
process.exit(failures === 0 ? 0 : 1);

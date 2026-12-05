(function (global) {
  'use strict';

  var TOPICS = {
    mul: { id: 'mul', name: '乘法', icon: '×', gen: function (d) { return global.GenMul.generate(d); } },
    div: { id: 'div', name: '除法', icon: '÷', gen: function (d) { return global.GenDiv.generate(d); } },
    brackets: { id: 'brackets', name: '圓括號', icon: '()', gen: function (d) { return global.GenBrackets.generate(d); } },
    muladd: { id: 'muladd', name: '乘加／乘減', icon: '×+', gen: function (d) { return global.GenMulAdd.generate(d); } },
    weight: { id: 'weight', name: '重量', icon: '⚖️', gen: function (d) { return global.GenWeight.generate(d); } },
    time24: { id: 'time24', name: '24小時報時制', icon: '24', gen: function (d) { return global.GenTime.generate(d); } },
    parallel: { id: 'parallel', name: '平行線', icon: '∥', gen: function (d) { return global.GenParallel.generate(d); } },
    para: { id: 'para', name: '平行四邊形', icon: '▱', gen: function (d) { return global.GenPara.generate(d); } },
    triangle: { id: 'triangle', name: '三角形', icon: '△', gen: function (d) { return global.GenTriangle.generate(d); } },
    solids: { id: 'solids', name: '立體圖形', icon: '⬢', gen: function (d) { return global.GenSolids.generate(d); } },
    cross: { id: 'cross', name: '混合題', icon: '✦', gen: function (d) { return global.GenCross.generate(d); } }
  };

  var TOPIC_ORDER = [
    'mul', 'div', 'brackets',
    'muladd', 'weight', 'time24',
    'parallel', 'para', 'triangle',
    'solids', 'cross'
  ];

  function generateOne(topicId, diff) {
    var t = TOPICS[topicId];
    if (!t || !t.gen) throw new Error('Unknown topic: ' + topicId);
    return t.gen(diff);
  }

  // Same question = same type + same prompt + same answer (choice order
  // does not matter). Used so a round never repeats a question.
  function questionKey(q) {
    var a = q && q.answer;
    try { a = JSON.stringify(a); } catch (e) { a = String(a); }
    return (q ? q.type : '') + '|' + (q ? q.promptHtml : '') + '|' + a;
  }

  function generateRound(topicId, count, diff) {
    var list = [];
    var seen = {};
    var guard = 0;
    while (list.length < count && guard < count * 8) {
      guard++;
      try {
        var q = generateOne(topicId, diff);
        var k = questionKey(q);
        if (seen[k]) continue;
        seen[k] = true;
        list.push(q);
      } catch (e) {
        console.warn(e);
      }
    }
    // Safety net: if a generator's unique pool is smaller than the round,
    // top up with repeats so the round is never short.
    guard = 0;
    while (list.length < count && guard < count * 8) {
      guard++;
      try {
        list.push(generateOne(topicId, diff));
      } catch (e) {
        console.warn(e);
      }
    }
    return list;
  }

  // ---- 搶答模式（Kahoot 式）：只出選擇／判斷題；數字填充題轉做四選一 ----
  function numericDistractors(ans) {
    var U = global.U;
    var step = ans < 50 ? 1 : (ans < 200 ? 2 : (ans < 1000 ? 5 : 10));
    var deltas = [step, step * 2, step * 5, step * 10, 1, 2, 3, 5, 10, 20, 50];
    var out = [];
    var seen = {};
    seen[ans] = true;
    var list = U.shuffle(deltas.slice());
    for (var i = 0; i < list.length && out.length < 3; i++) {
      var d = list[i];
      var cands = [ans + d, ans - d];
      for (var j = 0; j < cands.length && out.length < 3; j++) {
        var v = cands[j];
        if (v <= 0 || v > 99999 || seen[v]) continue;
        seen[v] = true;
        out.push(v);
      }
    }
    return out;
  }

  // 將一題轉做搶答可用嘅選擇題；唔適合搶答嘅題型（多選、餘數、時間、分數）回傳 null
  function toLiveMC(q) {
    if (!q) return null;
    if (q.type === 'mc') return q;
    if (q.type === 'tf') {
      // 是非題本身冇 choices（單人模式由遊戲畫 ✓/✗ 掣）；搶答要補返兩個選項。
      // 注意：value 一定要用布林 true/false（唔可以用 'true'/'false' 字串，
      // 因為 tf 嘅 accept 用 !!v 判斷，'false' 字串係 truthy，會判錯）。
      return Object.assign({}, q, {
        choices: [
          { value: true, label: '✓ 啱' },
          { value: false, label: '✗ 錯' }
        ]
      });
    }
    if (q.type === 'fill' && typeof q.answer === 'number' && isFinite(q.answer)) {
      var opts = numericDistractors(q.answer);
      if (opts.length < 3) return null;
      var choices = [{ value: String(q.answer), label: String(q.answer) }].concat(opts.map(function (v) {
        return { value: String(v), label: String(v) };
      }));
      return Object.assign({}, q, {
        type: 'mc',
        choices: global.U.shuffle(choices),
        liveFromFill: true
      });
    }
    return null;
  }

  function generateLiveRound(topicId, count, diff) {
    var list = [];
    var seen = {};
    var guard = 0;
    while (list.length < count && guard < count * 40) {
      guard++;
      try {
        var q = generateOne(topicId, diff);
        var live = toLiveMC(q);
        if (!live) continue;
        var k = questionKey(live);
        if (seen[k]) continue;
        seen[k] = true;
        list.push(live);
      } catch (e) {
        console.warn(e);
      }
    }
    return list;
  }

  global.Topics = {
    TOPICS: TOPICS,
    TOPIC_ORDER: TOPIC_ORDER,
    generateOne: generateOne,
    generateRound: generateRound,
    generateLiveRound: generateLiveRound,
    toLiveMC: toLiveMC
  };
})(typeof window !== 'undefined' ? window : globalThis);

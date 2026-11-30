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
    solids: { id: 'solids', name: '立體圖形', icon: '⬢', gen: function (d) { return global.GenSolids.generate(d); } }
  };

  var TOPIC_ORDER = [
    'mul', 'div', 'brackets',
    'muladd', 'weight', 'time24',
    'parallel', 'para', 'triangle',
    'solids'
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

  global.Topics = {
    TOPICS: TOPICS,
    TOPIC_ORDER: TOPIC_ORDER,
    generateOne: generateOne,
    generateRound: generateRound
  };
})(typeof window !== 'undefined' ? window : globalThis);

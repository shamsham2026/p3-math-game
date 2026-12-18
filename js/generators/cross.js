/**
 * 混合題 (跨課題)
 * 一題結合兩個或以上小三課題：圓括號＋除法、乘法＋除法、括號＋乘加、
 * 乘法＋重量、除法＋重量、三角形＋周界、乘法＋比較應用題、時間＋乘法、
 * 平行線＋平行四邊形、括號＋乘法。答案全部可以驗算，圖形／度量題附圖。
 * 混合題主要出現喺「挑戰」以上難度同埋呢個專用課題，唔會沖淡單一課題練習。
 */
(function (global) {
  'use strict';
  var U = global.U;
  var GH = global.GH;
  var D = global.Diagrams;

  function divisorsOf(n) {
    var out = [];
    for (var d = 2; d <= 9; d++) if (n % d === 0) out.push(d);
    return out;
  }

  // 1. 圓括號＋除法：(a + b) ÷ c
  function genBracketDiv(diff) {
    var c = U.randInt(2, diff === 'expert' ? 9 : 6);
    var q = U.randInt(2, diff === 'expert' ? 18 : 12);
    var sum = c * q;
    var a = U.randInt(10, sum - 10);
    var b = sum - a;
    var prompt = GH.lead('計算（圓括號＋除法）：') +
      GH.expr('(' + a + ' + ' + b + ') ÷ ' + c + ' ＝ ？') +
      GH.hint('有括號先計算括號裏面，再做除法。');
    return GH.fillQ('cross', prompt, q, {
      placeholder: '輸入商',
      meta: { unit: 'X', kind: 'bracket-div', pair: '圓括號＋除法' }
    });
  }

  // 2. 乘法＋除法：a × b ÷ c（由左至右，整除）
  function genMulDiv(diff) {
    var a = U.randInt(2, diff === 'expert' ? 9 : 7);
    var b = U.randInt(2, diff === 'expert' ? 9 : 7);
    var p = a * b;
    var divs = divisorsOf(p);
    if (!divs.length) { a = 6; b = 4; p = 24; divs = [2, 3, 4, 6, 8]; }
    var c = U.pick(divs);
    var ans = p / c;
    var prompt = GH.lead('由左至右計算（乘法＋除法）：') +
      GH.expr(a + ' × ' + b + ' ÷ ' + c + ' ＝ ？') +
      GH.hint('先計算乘法，再計算除法。');
    return GH.fillQ('cross', prompt, ans, {
      placeholder: '輸入答案',
      meta: { unit: 'X', kind: 'mul-div', pair: '乘法＋除法' }
    });
  }

  // 3. 括號＋乘法：a × (b + c) 或 (a + b) × c
  function genBracketMul(diff) {
    var a = U.randInt(2, diff === 'expert' ? 8 : 6);
    var b = U.randInt(2, 9);
    var c = U.randInt(2, 9);
    var sum = b + c;
    var ans = a * sum;
    var exprText = U.randInt(0, 1) === 0
      ? a + ' × (' + b + ' + ' + c + ')'
      : '(' + b + ' + ' + c + ') × ' + a;
    var bar = D.barModel(
      [{ label: String(b), value: b }, { label: String(c), value: c }],
      { title: '括號裏面先相加', totalLabel: '括號裏面一共多少？' });
    var prompt = GH.lead('計算（括號＋乘法）：') + GH.expr(exprText + ' ＝ ？') + bar +
      GH.hint('有括號先計算括號裏面，再計算乘法。');
    return GH.fillQ('cross', prompt, ans, {
      placeholder: '輸入積',
      meta: { unit: 'X', kind: 'bracket-mul', pair: '圓括號＋乘法' }
    });
  }

  // 4. 乘法＋重量：n 包，每包 g 克，一共幾克
  function genMulWeight(diff) {
    var n = U.randInt(2, diff === 'expert' ? 9 : 6);
    var g = U.pick(diff === 'expert' ? [125, 250, 350, 450, 750] : [100, 200, 250, 500]);
    var total = n * g;
    var who = GH.name();
    var prompt = GH.word(who + '買了 ' + n + ' 包糖，每包重 ' + g + ' 克。一共重多少克？') +
      D.barModel(
        Array.from({ length: n }, function () { return { label: g + ' 克', value: g }; }),
        { title: '每包 ' + g + ' 克，一共有 ' + n + ' 包', totalLabel: '一共重多少克？' });
    return GH.fillQ('cross', prompt, total, {
      unitText: '克', placeholder: '輸入克數',
      meta: { unit: 'X', kind: 'mul-weight', pair: '乘法＋重量' }
    });
  }

  // 5. 除法＋重量：總重 ÷ 包數，每包幾克
  function genDivWeight(diff) {
    var n = U.randInt(2, diff === 'expert' ? 9 : 6);
    var per = U.pick(diff === 'expert' ? [125, 250, 350, 450] : [100, 200, 250, 500]);
    var total = n * per;
    var prompt = GH.word('一袋米重 ' + total + ' 克，平均分裝成 ' + n + ' 小包。每小包重多少克？') +
      D.barGroups(total, n, '一共 ' + total + ' 克') +
      D.balance(total + ' 克', n + ' 包', 'ask');
    return GH.fillQ('cross', prompt, per, {
      unitText: '克', placeholder: '輸入克數',
      meta: { unit: 'X', kind: 'div-weight', pair: '除法＋重量' }
    });
  }

  // 6. 三角形＋周界：周界／未知邊（附自訂邊長圖）
  function genTriPerimeter(diff) {
    var a = U.randInt(4, 15), b = U.randInt(4, 15), c = U.randInt(4, 15);
    var per = a + b + c;
    if (diff === 'expert' && U.randInt(0, 1) === 1) {
      var hide = U.randInt(0, 2);
      var sides = [a, b, c];
      var ans = sides[hide];
      return GH.fillQ('cross',
        GH.lead('三角形的周界是 ' + per + ' cm，其中兩條邊分別長 ' +
          sides.filter(function (v, i) { return i !== hide; }).join(' cm、') + ' cm。第三條邊長多少厘米？') +
        D.labelledTriangle(a, b, c, { hide: hide }) +
        GH.hint('第三條邊 = 周界 − 已知兩條邊。'),
        ans, {
          unitText: '厘米', placeholder: '輸入長度',
          meta: { unit: 'X', kind: 'tri-perimeter', pair: '三角形＋周界' }
        });
    }
    return GH.fillQ('cross',
      GH.lead('下面三角形的三條邊分別長 ' + a + ' cm、' + b + ' cm、' + c + ' cm。它的周界是多少厘米？') +
      D.labelledTriangle(a, b, c) +
      GH.hint('周界 = 三條邊的長度相加。'),
      per, {
        unitText: '厘米', placeholder: '輸入周界',
        meta: { unit: 'X', kind: 'tri-perimeter', pair: '三角形＋周界' }
      });
  }

  // 7. 乘法＋比較應用題：兩個人買嘢，相差幾多
  function genMulCompareWord(diff) {
    var price = U.randInt(5, diff === 'expert' ? 36 : 15);
    var q1 = U.randInt(2, 8);
    var q2 = U.randInt(2, 8);
    if (q1 === q2) q2 = q2 === 8 ? 7 : q2 + 1;
    var t1 = price * q1, t2 = price * q2;
    var diffAmt = Math.abs(t1 - t2);
    var n1 = GH.name(), n2 = GH.name();
    var prompt = GH.word(n1 + '買了 ' + q1 + ' 盒每盒 ' + price + ' 元的顏色筆，' +
      n2 + '買了 ' + q2 + ' 盒同樣的顏色筆。' + n1 + '比' + n2 + '多付多少元？') +
      D.barModel(
        [{ label: n1 + '：' + t1 + ' 元', value: Math.max(t1, t2) }, { label: n2 + '：' + t2 + ' 元', value: Math.min(t1, t2) }],
        { title: '先計算兩人各付多少，再比較', totalLabel: '相差多少元？' });
    return GH.fillQ('cross', prompt, diffAmt, {
      unitText: '元', placeholder: '輸入元數',
      meta: { unit: 'X', kind: 'mul-compare', pair: '乘法＋比較' }
    });
  }

  // 8. 時間＋乘法：每節幾分鐘，幾節一共幾分鐘
  function genTimeMul(diff) {
    var per = U.pick(diff === 'expert' ? [35, 40, 45, 50] : [30, 40, 45]);
    var n = U.randInt(2, diff === 'expert' ? 9 : 6);
    var total = per * n;
    var prompt = GH.word('每節課 ' + per + ' 分鐘，今天有 ' + n + ' 節課。一共上課多少分鐘？') +
      D.barModel(
        Array.from({ length: n }, function () { return { label: per + ' 分', value: per }; }),
        { title: '每節 ' + per + ' 分鐘，一共有 ' + n + ' 節', totalLabel: '一共多少分鐘？' });
    return GH.fillQ('cross', prompt, total, {
      unitText: '分鐘', placeholder: '輸入分鐘',
      meta: { unit: 'X', kind: 'time-mul', pair: '時間＋乘法' }
    });
  }

  // 9. 平行線＋平行四邊形：兩個圖形加埋有幾組平行對邊
  function genParaParallel(diff) {
    var k1 = U.pick(['rect', 'para', 'trap']);
    var k2 = U.pick(['square', 'para', 'trap', 'tri']);
    var total = D.parallelPairCount(k1) + D.parallelPairCount(k2);
    var prompt = GH.lead('下面兩個圖形合起來，一共有多少組互相平行的對邊？') +
      '<div class="pic-pair"><div><p class="q-hint">圖甲</p>' + D.shapeSvg(k1, { arrows: true }) + '</div>' +
      '<div><p class="q-hint">圖乙</p>' + D.shapeSvg(k2, { arrows: true }) + '</div></div>' +
      GH.hint('一個圖形一組一組地數，再相加。');
    return GH.fillQ('cross', prompt, total, {
      placeholder: '輸入組數',
      meta: { unit: 'X', kind: 'para-parallel', pair: '平行線＋平行四邊形' }
    });
  }

  // 10. 括號＋乘減：(a − b) × c（小數目，唔出負數）
  function genBracketMulSub(diff) {
    var b = U.randInt(2, 9);
    var c = U.randInt(2, diff === 'expert' ? 9 : 6);
    var a = b + U.randInt(2, 9);
    var ans = (a - b) * c;
    var prompt = GH.lead('計算（括號＋乘法）：') +
      GH.expr('(' + a + ' − ' + b + ') × ' + c + ' ＝ ？') +
      GH.hint('有括號先計算括號裏面，再計算乘法。');
    return GH.fillQ('cross', prompt, ans, {
      placeholder: '輸入積',
      meta: { unit: 'X', kind: 'bracket-mulsub', pair: '圓括號＋乘法' }
    });
  }

  function generate(diff) {
    diff = diff || 'normal';
    var pool;
    if (diff === 'easy') {
      pool = [genBracketDiv, genBracketMul, genMulWeight, genDivWeight, genTriPerimeter, genTimeMul];
    } else if (diff === 'hard') {
      pool = [genMulDiv, genBracketMul, genBracketMulSub, genMulWeight, genDivWeight, genTriPerimeter, genMulCompareWord, genTimeMul, genParaParallel];
    } else if (diff === 'expert') {
      pool = [genMulDiv, genBracketDiv, genBracketMul, genBracketMulSub, genMulWeight, genDivWeight, genTriPerimeter, genMulCompareWord, genTimeMul, genParaParallel];
    } else {
      pool = [genBracketDiv, genMulDiv, genBracketMul, genBracketMulSub, genMulWeight, genDivWeight, genTriPerimeter, genMulCompareWord, genTimeMul, genParaParallel];
    }
    return U.pick(pool)(diff);
  }

  global.GenCross = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);

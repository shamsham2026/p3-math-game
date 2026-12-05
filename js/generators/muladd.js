/**
 * 乘加／乘減 (3N4 四則運算一)
 * 符合香港教育局小三數學課程規範：
 * - 只限乘加與乘減混合算式，每題不超過兩步運算
 * - 不涉及除加／除減（屬小四課程）
 * - 先乘後加減，減法不出現負數
 */
(function (global) {
  'use strict';

  function makeGuideMul(a, b, prod, outerTemplate, finalAns, explainText) {
    return {
      stepPromptHtml: '算式同時有 <strong>×</strong> 和 <strong>＋／－</strong>，要<strong>先乘後加減</strong>！<br>請先算出乘法部分 <strong>' + a + ' × ' + b + '</strong> 是多少？',
      stepType: 'fill',
      stepAnswer: prod,
      afterHintHtml: '答對了！把 <strong>' + a + ' × ' + b + '</strong> 換成 <strong>' + prod + '</strong>，現在算式變成 <strong>' + global.GH.esc(outerTemplate.replace('{x}', prod)) + '</strong>，最後答案是多少？',
      explainHtml: global.GH.esc(explainText) + '，所以答案是 <strong>' + finalAns + '</strong>。'
    };
  }

  // ---- 應用題：先做「情境」，再按題型出題（計數／列式／計乜） ----
  // 情境 = { setup, ask, what, whatWrong, expr, ans, unit,
  //          a, b, c, prod, outerTpl, explain }
  // a × b 係乘法部分，c 係另一部分

  // 簡易：一位數乘法應用題
  function wordScenarioEasy() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 2);
    var name = GH.name();
    var price, qty, extra, paid, prod, ans, expr, outerTpl, explain, setup, ask, what, whatWrong;

    if (t === 1) {
      // price × qty + extra：買顏色筆再買畫簿
      price = U.randInt(5, 12);
      qty = U.randInt(2, 6);
      extra = U.randInt(8, 30);
      prod = price * qty;
      ans = prod + extra;
      expr = price + ' × ' + qty + ' + ' + extra;
      outerTpl = '{x} + ' + extra;
      explain = '可列式為 ' + expr + '，先算 ' + qty + ' 盒顏色筆共 ' + prod + ' 元，再加畫簿 ' + extra + ' 元，共 ' + ans + ' 元';
      setup = name + '買咗 ' + qty + ' 盒每盒 ' + price + ' 元嘅顏色筆，再買咗一本 ' + extra + ' 元嘅畫簿';
      ask = '共需付幾多蚊？';
      what = '共需付幾多蚊';
      whatWrong = ['買咗幾多盒顏色筆', '每盒顏色筆幾多蚊', '畫簿幾多蚊'];
      return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: extra, prod: prod, outerTpl: outerTpl, explain: explain };
    }
    // paid - price × qty：有錢買顏色筆
    price = U.randInt(4, 9);
    qty = U.randInt(2, 5);
    prod = price * qty;
    paid = prod + U.randInt(10, 40);
    ans = paid - prod;
    expr = paid + ' − ' + price + ' × ' + qty;
    outerTpl = paid + ' − {x}';
    explain = '可列式為 ' + expr + '，先算 ' + qty + ' 盒顏色筆共 ' + prod + ' 元，再算 ' + paid + ' − ' + prod + ' = ' + ans + ' 元';
    setup = name + '有 ' + paid + ' 元，買咗 ' + qty + ' 盒每盒 ' + price + ' 元嘅顏色筆';
    ask = '仲有幾多蚊？';
    what = '仲有幾多蚊';
    whatWrong = ['原來有幾多蚊', '買咗幾多盒顏色筆', '每盒顏色筆幾多蚊'];
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: paid, prod: prod, outerTpl: outerTpl, explain: explain };
  }

  // 普通：乘法喺後面（最容易錯由左至右）
  function wordScenarioNormal() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 2);
    var name = GH.name();
    var price, qty, c, prod, ans, expr, outerTpl, explain, setup, ask, what, whatWrong;

    if (t === 1) {
      // c - price × qty：買糖
      price = U.randInt(5, 12);
      qty = U.randInt(3, 7);
      prod = price * qty;
      c = prod + U.randInt(15, 60);
      ans = c - prod;
      expr = c + ' − ' + price + ' × ' + qty;
      outerTpl = c + ' − {x}';
      explain = '可列式為 ' + expr + '，先算 ' + qty + ' 包糖共 ' + prod + ' 元，再算 ' + c + ' − ' + prod + ' = ' + ans + ' 元';
      setup = name + '有 ' + c + ' 元，買咗 ' + qty + ' 包每包 ' + price + ' 元嘅糖';
      ask = '仲有幾多蚊？';
      what = '仲有幾多蚊';
      whatWrong = ['原來有幾多蚊', '買咗幾多包糖', '每包糖幾多蚊'];
      return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: c, prod: prod, outerTpl: outerTpl, explain: explain };
    }
    // price × qty + c：買餅加水
    price = U.randInt(6, 15);
    qty = U.randInt(3, 6);
    c = U.randInt(8, 30);
    prod = price * qty;
    ans = prod + c;
    expr = price + ' × ' + qty + ' + ' + c;
    outerTpl = '{x} + ' + c;
    explain = '可列式為 ' + expr + '，先算 ' + qty + ' 包餅共 ' + prod + ' 元，再加水 ' + c + ' 元，共 ' + ans + ' 元';
    setup = name + '買咗 ' + qty + ' 包每包 ' + price + ' 元嘅餅，仲買咗一支 ' + c + ' 元嘅水';
    ask = '共用咗幾多蚊？';
    what = '共用咗幾多蚊';
    whatWrong = ['買咗幾多包餅', '每包餅幾多蚊', '支水幾多蚊'];
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: c, prod: prod, outerTpl: outerTpl, explain: explain };
  }

  // 挑戰：兩位數 × 一位數應用題
  function wordScenarioHard() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var price, qty, c, prod, ans, expr, outerTpl, explain, setup, ask, what, whatWrong;

    if (t === 1) {
      // price × qty + c：買積木加運費
      price = U.randInt(12, 36);
      qty = U.randInt(2, 6);
      c = U.randInt(15, 80);
      prod = price * qty;
      ans = prod + c;
      expr = price + ' × ' + qty + ' + ' + c;
      outerTpl = '{x} + ' + c;
      explain = '可列式為 ' + expr + '，先算 ' + qty + ' 盒積木共 ' + prod + ' 元，再加運費 ' + c + ' 元，共 ' + ans + ' 元';
      setup = name + '買咗 ' + qty + ' 盒每盒 ' + price + ' 元嘅積木，運費係 ' + c + ' 元';
      ask = '連運費共需付幾多蚊？';
      what = '連運費共需付幾多蚊';
      whatWrong = ['買咗幾多盒積木', '每盒積木幾多蚊', '運費幾多蚊'];
      return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: c, prod: prod, outerTpl: outerTpl, explain: explain };
    }
    if (t === 2) {
      // paid - price × qty：有錢買積木
      price = U.randInt(12, 36);
      qty = U.randInt(2, 6);
      prod = price * qty;
      var paid = prod + U.randInt(20, 90);
      ans = paid - prod;
      expr = paid + ' − ' + price + ' × ' + qty;
      outerTpl = paid + ' − {x}';
      explain = '可列式為 ' + expr + '，先算 ' + qty + ' 盒積木共 ' + prod + ' 元，再算 ' + paid + ' − ' + prod + ' = ' + ans + ' 元';
      setup = name + '有 ' + paid + ' 元，買咗 ' + qty + ' 盒每盒 ' + price + ' 元嘅積木';
      ask = '仲有幾多蚊？';
      what = '仲有幾多蚊';
      whatWrong = ['原來有幾多蚊', '買咗幾多盒積木', '每盒積木幾多蚊'];
      return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: paid, prod: prod, outerTpl: outerTpl, explain: explain };
    }
    // 顏色筆加畫簿（原有挑戰應用題）
    price = U.randInt(12, 28);
    qty = U.randInt(3, 6);
    c = U.randInt(15, 45);
    prod = price * qty;
    ans = prod + c;
    expr = price + ' × ' + qty + ' + ' + c;
    outerTpl = '{x} + ' + c;
    explain = '可列式為 ' + expr + '，先算 ' + qty + ' 盒顏色筆共 ' + prod + ' 元，再加畫簿 ' + c + ' 元，共 ' + ans + ' 元';
    setup = name + '買了 ' + qty + ' 盒每盒 ' + price + ' 元的顏色筆，再買了一本 ' + c + ' 元的畫簿';
    ask = '共需付多少元？';
    what = '共需付多少元';
    whatWrong = ['買了多少盒顏色筆', '每盒顏色筆多少元', '畫簿多少元'];
    return { setup: setup, ask: ask, what: what, whatWrong: whatWrong, expr: expr, ans: ans, unit: '元', a: price, b: qty, c: c, prod: prod, outerTpl: outerTpl, explain: explain };
  }

  // 應用題三種問法：計數（原有）、列式、計乜
  function wordCalc(s) {
    var D = global.Diagrams;
    var bar = D.barModel(
      [{ label: s.a + ' × ' + s.b, value: s.prod }, { label: String(s.c), value: Math.abs(s.c) }],
      { title: '乘法部分同另一部分', totalLabel: '一共多少？' });
    return global.GH.fillQ(
      'muladd',
      global.GH.word(s.setup + '，' + s.ask) + bar,
      s.ans,
      {
        unitText: s.unit,
        guide: makeGuideMul(s.a, s.b, s.prod, s.outerTpl, s.ans, s.explain)
      }
    );
  }

  function wordExpr(s) {
    var GH = global.GH;
    var wrongs = GH.wrongExprs(s.expr, muladdCandidates(s.a, s.b, s.c), s.ans, 3);
    var choices = [{ value: s.expr, label: s.expr }].concat(wrongs.map(function (w) {
      return { value: w, label: w };
    }));
    return GH.choiceQ(
      'muladd',
      GH.word(s.setup + '，' + s.ask) + GH.lead('應該點列式？'),
      s.expr,
      choices,
      {
        guide: {
          stepPromptHtml: '想列式，先諗吓邊部分要先計。乘加乘減要先計邊度？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先計乘法' },
            { value: 'lr', label: '由左至右計' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對！要先計乘法部分，所以列式係 <strong>' + GH.esc(s.expr) + '</strong>。',
          explainHtml: GH.esc(s.explain) + '，所以列式係 <strong>' + GH.esc(s.expr) + '</strong>。'
        }
      }
    );
  }

  function wordWhat(s) {
    var GH = global.GH;
    var choices = [{ value: s.what, label: s.what }].concat(s.whatWrong.map(function (w) {
      return { value: w, label: w };
    }));
    return GH.choiceQ(
      'muladd',
      GH.word(s.setup + '。') + GH.lead('呢題要計乜？'),
      s.what,
      choices,
      {
        guide: {
          stepPromptHtml: '睇吓題目：邊樣嘢係題目畀你嘅數，邊樣嘢係未知、要計出嚟嘅？',
          stepType: 'mc',
          stepChoices: [{ value: s.what, label: s.what }].concat(s.whatWrong.slice(0, 2).map(function (w) {
            return { value: w, label: w };
          })),
          stepAnswer: s.what,
          afterHintHtml: '對！呢題要計嘅係「' + GH.esc(s.what) + '」。',
          explainHtml: GH.esc(s.explain)
        }
      }
    );
  }

  // 乘加乘減列式嘅候選錯誤列式（同一組數字，不同運算／括號位置）
  function muladdCandidates(a, b, c) {
    return [
      a + ' × ' + b + ' + ' + c,
      a + ' × ' + b + ' − ' + c,
      a + ' + ' + b + ' × ' + c,
      a + ' − ' + b + ' × ' + c,
      c + ' + ' + a + ' × ' + b,
      c + ' − ' + a + ' × ' + b,
      '(' + a + ' + ' + b + ') × ' + c,
      '(' + a + ' − ' + b + ') × ' + c,
      a + ' × (' + b + ' + ' + c + ')',
      a + ' × (' + b + ' − ' + c + ')',
      a + ' + ' + b + ' + ' + c,
      a + ' + ' + b + ' − ' + c,
      a + ' − ' + b + ' + ' + c,
      a + ' − ' + b + ' − ' + c
    ];
  }

  // ---- 「計邊度先」分辨題 ----

  function orderFirstMuladd(diff) {
    var U = global.U;
    var GH = global.GH;
    var form = U.randInt(1, 4);
    var a, b, c, prod, exprText, correct, d1, d2;
    if (diff === 'easy') {
      a = U.randInt(2, 9); b = U.randInt(2, 9); prod = a * b;
      if (form <= 2) { c = form === 1 ? U.randInt(5, 30) : U.randInt(2, Math.max(3, prod - 2)); }
      else { c = form === 3 ? U.randInt(5, 30) : prod + U.randInt(8, 30); }
    } else if (diff === 'normal') {
      a = U.randInt(3, 9); b = U.randInt(3, 9); prod = a * b;
      if (form <= 2) { c = form === 1 ? U.randInt(12, 65) : prod + U.randInt(8, 45); }
      else { c = form === 3 ? U.randInt(12, 65) : prod + U.randInt(8, 45); }
    } else {
      a = U.randInt(12, 36); b = U.randInt(2, 6); prod = a * b;
      if (form <= 2) { c = form === 1 ? U.randInt(15, 80) : prod + U.randInt(15, 80); }
      else { c = form === 3 ? U.randInt(15, 80) : prod + U.randInt(15, 80); }
    }
    if (c === b) c += 1;
    correct = a + ' × ' + b;
    if (form === 1) {
      exprText = a + ' × ' + b + ' + ' + c;
      d1 = b + ' + ' + c;
      d2 = a + ' × ' + c;
    } else if (form === 2) {
      exprText = a + ' × ' + b + ' − ' + c;
      d1 = b + ' − ' + c;
      d2 = a + ' × ' + c;
    } else if (form === 3) {
      exprText = c + ' + ' + a + ' × ' + b;
      d1 = c + ' + ' + a;
      d2 = c + ' × ' + a;
    } else {
      exprText = c + ' − ' + a + ' × ' + b;
      d1 = c + ' − ' + a;
      d2 = a + ' + ' + b;
    }
    return GH.choiceQ(
      'muladd',
      GH.lead('計算 <strong>' + exprText + '</strong> 時，應該先計邊一部分？'),
      correct,
      [
        { value: correct, label: correct },
        { value: d1, label: d1 },
        { value: d2, label: d2 },
        { value: 'any', label: '由左至右隨便計' }
      ],
      {
        guide: {
          stepPromptHtml: '呢條式同時有 <strong>×</strong> 同 <strong>＋／－</strong>，規則係「先乘後加減」定係「由左至右」？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先計乘法部分' },
            { value: 'lr', label: '一律由左至右計算' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對了！要先計乘法 <strong>' + GH.esc(correct) + '</strong>。',
          explainHtml: '乘加乘減要「先乘後加減」，所以先計 ' + GH.esc(correct) + '。'
        }
      }
    );
  }

  function orderTFMuladd() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 4);
    if (t === 1) {
      return GH.tfQ('muladd', GH.lead('算式 6 + 2 × 3 要先計 6 + 2。'), false);
    }
    if (t === 2) {
      return GH.tfQ('muladd', GH.lead('算式 6 + 2 × 3 要先計 2 × 3。'), true);
    }
    if (t === 3) {
      var a = U.randInt(3, 9), b = U.randInt(2, 9);
      var c = a * b + U.randInt(8, 40);
      return GH.tfQ('muladd', GH.lead('算式 ' + c + ' − ' + a + ' × ' + b + ' 如果由左至右計，答案會一樣。'), false);
    }
    return GH.tfQ('muladd', GH.lead('乘加乘減嘅算式，要先計乘法，再計加減。'), true);
  }

  function orderPickMuladd(diff) {
    var U = global.U;
    var GH = global.GH;
    var form = U.randInt(1, 3);
    var a, b, c, exprText;
    if (diff === 'easy') {
      a = U.randInt(20, 60); b = U.randInt(8, 30); c = U.randInt(6, 25);
    } else if (diff === 'normal') {
      a = U.randInt(60, 200); b = U.randInt(25, 90); c = U.randInt(20, 80);
    } else {
      a = U.randInt(200, 800); b = U.randInt(90, 350); c = U.randInt(80, 300);
    }
    if (c === b) c += 1;
    if (form === 1) exprText = a + ' − (' + b + ' + ' + c + ')';
    else if (form === 2) exprText = '(' + a + ' + ' + b + ') − ' + c;
    else exprText = a + ' + (' + b + ' − ' + c + ')';
    var distract = [
      a + ' − ' + b + ' + ' + c,
      a + ' × ' + b + ' + ' + c,
      a + ' + ' + b + ' × ' + c
    ];
    return GH.choiceQ(
      'muladd',
      GH.lead('以下邊條式要先計括號入面？'),
      exprText,
      [
        { value: exprText, label: exprText },
        { value: distract[0], label: distract[0] },
        { value: distract[1], label: distract[1] },
        { value: distract[2], label: distract[2] }
      ],
      {
        guide: {
          stepPromptHtml: '四條式入面，邊條有圓括號 <strong>( )</strong>？',
          stepType: 'mc',
          stepChoices: [
            { value: 'br', label: '有括號嗰條' },
            { value: 'no', label: '冇括號嗰啲' }
          ],
          stepAnswer: 'br',
          afterHintHtml: '對！得 <strong>' + GH.esc(exprText) + '</strong> 有括號，要先計括號入面。',
          explainHtml: '只有 ' + GH.esc(exprText) + ' 有圓括號，所以要先計括號入面；其餘三條冇括號，按運算次序計。'
        }
      }
    );
  }

  function orderRuleMuladd() {
    var GH = global.GH;
    return GH.choiceQ(
      'muladd',
      GH.lead('以下邊個講法啱？'),
      'mul',
      [
        { value: 'mul', label: '乘法要先計，再計加減' },
        { value: 'add', label: '加減要先計，再計乘法' },
        { value: 'lr', label: '一律由左至右計' },
        { value: 'last', label: '乘法永遠最後計' }
      ],
      {
        guide: {
          stepPromptHtml: '乘加乘減嘅運算次序係咩？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先乘後加減' },
            { value: 'lr', label: '由左至右計' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對！乘加乘減要「先乘後加減」。',
          explainHtml: '運算次序：有括號先計括號入面；冇括號先乘除、後加減；同級就由左至右。'
        }
      }
    );
  }

  function genEasy() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 6);
    if (kind === 2) return orderFirstMuladd('easy');
    if (kind === 3) return orderTFMuladd();
    if (kind === 4) return wordCalc(wordScenarioEasy());
    if (kind === 5) return wordExpr(wordScenarioEasy());
    if (kind === 6) return wordWhat(wordScenarioEasy());
    var a = U.randInt(2, 9);
    var b = U.randInt(2, 9);
    var prod = a * b;
    var isAdd = U.randInt(0, 1) === 1;
    var c, ans, exprText, outerTpl, explain;

    if (isAdd) {
      c = U.randInt(5, 30);
      ans = prod + c;
      exprText = a + ' × ' + b + ' + ' + c;
      outerTpl = '{x} + ' + c;
      explain = '先算乘法 ' + a + ' × ' + b + ' = ' + prod + '，再算 ' + prod + ' + ' + c + ' = ' + ans;
    } else {
      c = U.randInt(2, Math.max(3, prod - 2));
      ans = prod - c;
      exprText = a + ' × ' + b + ' − ' + c;
      outerTpl = '{x} − ' + c;
      explain = '先算乘法 ' + a + ' × ' + b + ' = ' + prod + '，再算 ' + prod + ' − ' + c + ' = ' + ans;
    }

    return GH.fillQ(
      'muladd',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      { guide: makeGuideMul(a, b, prod, outerTpl, ans, explain) }
    );
  }

  function genNormal() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 6);
    if (kind === 2) return orderFirstMuladd('normal');
    if (kind === 3) return orderPickMuladd('normal');
    if (kind === 4) return wordCalc(wordScenarioNormal());
    if (kind === 5) return wordExpr(wordScenarioNormal());
    if (kind === 6) return wordWhat(wordScenarioNormal());
    var a = U.randInt(3, 9);
    var b = U.randInt(3, 9);
    var prod = a * b;
    var isSub = U.randInt(0, 1) === 1;
    var c, ans, exprText, outerTpl, explain;

    if (isSub) {
      // 乘法在後方：c - a × b（最容易錯由左至右）
      c = prod + U.randInt(8, 45);
      ans = c - prod;
      exprText = c + ' − ' + a + ' × ' + b;
      outerTpl = c + ' − {x}';
      explain = '先乘後減：先算 ' + a + ' × ' + b + ' = ' + prod + '，再算 ' + c + ' − ' + prod + ' = ' + ans;
    } else {
      // 乘法在後方：c + a × b
      c = U.randInt(12, 65);
      ans = c + prod;
      exprText = c + ' + ' + a + ' × ' + b;
      outerTpl = c + ' + {x}';
      explain = '先乘後加：先算 ' + a + ' × ' + b + ' = ' + prod + '，再算 ' + c + ' + ' + prod + ' = ' + ans;
    }

    return GH.fillQ(
      'muladd',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      { guide: makeGuideMul(a, b, prod, outerTpl, ans, explain) }
    );
  }

  function genHard() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 6);
    if (kind === 2) return orderFirstMuladd('hard');
    if (kind === 3) return orderRuleMuladd();
    if (kind === 4) return wordCalc(wordScenarioHard());
    if (kind === 5) return wordExpr(wordScenarioHard());
    if (kind === 6) return wordWhat(wordScenarioHard());

    // kind 1: 小三範圍：兩位數 × 一位數（乘法喺後方）
    var a = U.randInt(12, 36);
    var b = U.randInt(2, 6);
    var prod = a * b;
    var c = prod + U.randInt(15, 80);
    var ans = c - prod;
    var exprText = c + ' − ' + a + ' × ' + b;
    return GH.fillQ(
      'muladd',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      {
        guide: makeGuideMul(
          a, b, prod, c + ' − {x}', ans,
          '先乘後減：先算 ' + a + ' × ' + b + ' = ' + prod + '，再算 ' + c + ' − ' + prod + ' = ' + ans
        )
      }
    );
  }


  function genExpert() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 3);
    if (kind === 1) {
      // 兩個乘法部分：a × b + c × d（兩步乘法，專家）
      var a = U.randInt(12, 28), b = U.randInt(2, 6);
      var c = U.randInt(3, 9), d = U.randInt(2, 6);
      var p1 = a * b, p2 = c * d;
      var ans = p1 + p2;
      var exprText = a + ' × ' + b + ' + ' + c + ' × ' + d;
      var bar = global.Diagrams.barModel(
        [{ label: a + ' × ' + b, value: p1 }, { label: c + ' × ' + d, value: p2 }],
        { title: '兩部分都要先計乘法', totalLabel: '一共多少？' });
      return GH.fillQ('muladd',
        GH.lead('計算下列算式（專家）：') + GH.expr(exprText + ' = ?') + bar +
        GH.hint('先計兩個乘法，再加埋。'),
        ans, {
          guide: {
            stepPromptHtml: '有兩個乘法部分，先算 <strong>' + a + ' × ' + b + '</strong> 是多少？',
            stepType: 'fill',
            stepAnswer: p1,
            afterHintHtml: '答對了！<strong>' + a + ' × ' + b + ' = ' + p1 + '</strong>，再算 <strong>' + c + ' × ' + d + ' = ' + p2 + '</strong>，最後 ' + p1 + ' + ' + p2 + ' = <strong>' + ans + '</strong>。',
            explainHtml: '先算 ' + a + ' × ' + b + ' = ' + p1 + '，再算 ' + c + ' × ' + d + ' = ' + p2 + '，最後 ' + p1 + ' + ' + p2 + ' = ' + ans + '。'
          }
        });
    }
    if (kind === 2) {
      // 兩個乘法部分相減：a × b − c × d（答案唔可以係負數）
      var a2 = U.randInt(12, 36), b2 = U.randInt(3, 6);
      var c2 = U.randInt(2, 9), d2 = U.randInt(2, 5);
      var p12 = a2 * b2, p22 = c2 * d2;
      var guard = 0;
      while (p22 >= p12 && guard < 20) {
        a2 = U.randInt(20, 36); p12 = a2 * b2; guard++;
      }
      if (p22 >= p12) { c2 = 2; d2 = 2; p22 = 4; }
      var ans2 = p12 - p22;
      var expr2 = a2 + ' × ' + b2 + ' − ' + c2 + ' × ' + d2;
      return GH.fillQ('muladd',
        GH.lead('計算下列算式（專家）：') + GH.expr(expr2 + ' = ?') +
        GH.hint('先計兩個乘法，再相減。'),
        ans2, { placeholder: '輸入答案' });
    }
    // 應用題：兩位數 × 一位數乘減，乘法喺後方，數字較大
    var sc = wordScenarioHard();
    return wordCalc(sc);
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    if (diff === 'expert') return genExpert();
    return genNormal();
  }

  global.GenMulAdd = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);

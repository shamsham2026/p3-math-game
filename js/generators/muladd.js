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
      setup = name + '買了 ' + qty + ' 盒每盒 ' + price + ' 元的顏色筆，再買了一本 ' + extra + ' 元的畫簿';
      ask = '共需付多少元？';
      what = '共需付多少元';
      whatWrong = ['買了多少盒顏色筆', '每盒顏色筆多少元', '畫簿多少元'];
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
    setup = name + '有 ' + paid + ' 元，買了 ' + qty + ' 盒每盒 ' + price + ' 元的顏色筆';
    ask = '還有多少元？';
    what = '還有多少元';
    whatWrong = ['原來有多少元', '買了多少盒顏色筆', '每盒顏色筆多少元'];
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
      setup = name + '有 ' + c + ' 元，買了 ' + qty + ' 包每包 ' + price + ' 元的糖';
      ask = '還有多少元？';
      what = '還有多少元';
      whatWrong = ['原來有多少元', '買了多少包糖', '每包糖多少元'];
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
    setup = name + '買了 ' + qty + ' 包每包 ' + price + ' 元的餅，還買了一支 ' + c + ' 元的水';
    ask = '共用了多少元？';
    what = '共用了多少元';
    whatWrong = ['買了多少包餅', '每包餅多少元', '一支水多少元'];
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
      setup = name + '買了 ' + qty + ' 盒每盒 ' + price + ' 元的積木，運費是 ' + c + ' 元';
      ask = '連運費共需付多少元？';
      what = '連運費共需付多少元';
      whatWrong = ['買了多少盒積木', '每盒積木多少元', '運費多少元'];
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
      setup = name + '有 ' + paid + ' 元，買了 ' + qty + ' 盒每盒 ' + price + ' 元的積木';
      ask = '還有多少元？';
      what = '還有多少元';
      whatWrong = ['原來有多少元', '買了多少盒積木', '每盒積木多少元'];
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
      { title: '乘法部分和另一部分', totalLabel: '一共多少？' });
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
      GH.word(s.setup + '，' + s.ask) + GH.lead('應該怎樣列式？'),
      s.expr,
      choices,
      {
        guide: {
          stepPromptHtml: '想列式，先想一想哪一部分要先計算。乘加乘減要先計算哪一部分？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先計算乘法' },
            { value: 'lr', label: '由左至右計算' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對！要先計算乘法部分，所以列式是 <strong>' + GH.esc(s.expr) + '</strong>。',
          explainHtml: GH.esc(s.explain) + '，所以列式是 <strong>' + GH.esc(s.expr) + '</strong>。'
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
      GH.word(s.setup + '。') + GH.lead('這道題要計算甚麼？'),
      s.what,
      choices,
      {
        guide: {
          stepPromptHtml: '看一看題目：哪一項是題目給出的數，哪一項是未知、要計算出來的？',
          stepType: 'mc',
          stepChoices: [{ value: s.what, label: s.what }].concat(s.whatWrong.slice(0, 2).map(function (w) {
            return { value: w, label: w };
          })),
          stepAnswer: s.what,
          afterHintHtml: '對！這道題要計算的是「' + GH.esc(s.what) + '」。',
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
      GH.lead('計算 <strong>' + exprText + '</strong> 時，應該先計算哪一部分？'),
      correct,
      [
        { value: correct, label: correct },
        { value: d1, label: d1 },
        { value: d2, label: d2 },
        { value: 'any', label: '由左至右隨意計算' }
      ],
      {
        guide: {
          stepPromptHtml: '這道算式同時有 <strong>×</strong> 和 <strong>＋／－</strong>，規則是「先乘後加減」，還是「由左至右」？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先計算乘法部分' },
            { value: 'lr', label: '一律由左至右計算' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對了！要先計算乘法 <strong>' + GH.esc(correct) + '</strong>。',
          explainHtml: '乘加乘減要「先乘後加減」，所以先計算 ' + GH.esc(correct) + '。'
        }
      }
    );
  }

  function orderTFMuladd() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 4);
    if (t === 1) {
      return GH.tfQ('muladd', GH.lead('算式 6 + 2 × 3 要先計算 6 + 2。'), false);
    }
    if (t === 2) {
      return GH.tfQ('muladd', GH.lead('算式 6 + 2 × 3 要先計算 2 × 3。'), true);
    }
    if (t === 3) {
      var a = U.randInt(3, 9), b = U.randInt(2, 9);
      var c = a * b + U.randInt(8, 40);
      return GH.tfQ('muladd', GH.lead('算式 ' + c + ' − ' + a + ' × ' + b + ' 如果由左至右計算，答案會一樣。'), false);
    }
    return GH.tfQ('muladd', GH.lead('乘加乘減的算式，要先計算乘法，再計算加減。'), true);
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
      GH.lead('以下哪一道算式要先計算括號裏面？'),
      exprText,
      [
        { value: exprText, label: exprText },
        { value: distract[0], label: distract[0] },
        { value: distract[1], label: distract[1] },
        { value: distract[2], label: distract[2] }
      ],
      {
        guide: {
          stepPromptHtml: '四道算式中，哪一道有圓括號 <strong>( )</strong>？',
          stepType: 'mc',
          stepChoices: [
            { value: 'br', label: '有括號的那一道' },
            { value: 'no', label: '沒有括號的那些' }
          ],
          stepAnswer: 'br',
          afterHintHtml: '對！只有 <strong>' + GH.esc(exprText) + '</strong> 有括號，要先計算括號裏面。',
          explainHtml: '只有 ' + GH.esc(exprText) + ' 有圓括號，所以要先計算括號裏面；其餘三道沒有括號，按運算次序計算。'
        }
      }
    );
  }

  function orderRuleMuladd() {
    var GH = global.GH;
    return GH.choiceQ(
      'muladd',
      GH.lead('以下哪一個說法正確？'),
      'mul',
      [
        { value: 'mul', label: '乘法要先計算，再計算加減' },
        { value: 'add', label: '加減要先計算，再計算乘法' },
        { value: 'lr', label: '一律由左至右計算' },
        { value: 'last', label: '乘法永遠最後計算' }
      ],
      {
        guide: {
          stepPromptHtml: '乘加乘減的運算次序是甚麼？',
          stepType: 'mc',
          stepChoices: [
            { value: 'mul', label: '先乘後加減' },
            { value: 'lr', label: '由左至右計算' }
          ],
          stepAnswer: 'mul',
          afterHintHtml: '對！乘加乘減要「先乘後加減」。',
          explainHtml: '運算次序：有括號先計算括號裏面；沒有括號先乘除、後加減；同級就由左至右。'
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
        { title: '兩部分都要先計算乘法', totalLabel: '一共多少？' });
      return GH.fillQ('muladd',
        GH.lead('計算下列算式（專家）：') + GH.expr(exprText + ' = ?') + bar +
        GH.hint('先計算兩個乘法，再相加。'),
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
        GH.hint('先計算兩個乘法，再相減。'),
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

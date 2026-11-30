/**
 * 圓括號 (3N4 四則運算一)
 * 符合香港教育局小三數學課程規範：
 * - 不超過三個數的加減混合計算
 * - 只限一對圓括號（無多重括號）
 * - 數值不多於四位數，運算過程及結果不出現負數
 * - 應用題：隨機生成，數字、人物、物品每次都不同
 */
(function (global) {
  'use strict';

  function makeGuideCalc(exprText, innerText, innerVal, outerTemplate, finalAns, explainText) {
    return {
      stepPromptHtml: '題目有圓括號 <strong>( )</strong>，要先算括號裡面的部分！<br>請先算出 <strong>' + global.GH.esc(innerText) + '</strong> 是多少？',
      stepType: 'fill',
      stepAnswer: innerVal,
      afterHintHtml: '答對了！括號內是 <strong>' + innerVal + '</strong>，現在算式變成 <strong>' + global.GH.esc(outerTemplate.replace('{x}', innerVal)) + '</strong>，再算一次最後答案吧！',
      explainHtml: global.GH.esc(explainText) + '，所以答案是 <strong>' + finalAns + '</strong>。'
    };
  }


  // 應用題用的物品（每次隨機揀一樣）
  var WORD_ITEMS = [
    { thing: '糖', unit: '粒' },
    { thing: '波子', unit: '粒' },
    { thing: '提子', unit: '粒' },
    { thing: '蘋果', unit: '個' },
    { thing: '橙', unit: '個' },
    { thing: '貼紙', unit: '張' },
    { thing: '鉛筆', unit: '支' }
  ];

  var WORD_GOODS = ['水壺', '雨傘', '文具盒', '畫簿', '書包', '筆袋'];

  function wordQ(prompt, ans, unitText, exprText, innerText, innerVal, outerTpl, explain) {
    return global.GH.fillQ(
      'brackets',
      global.GH.word(prompt),
      ans,
      {
        unitText: unitText,
        guide: makeGuideCalc(exprText, innerText, innerVal, outerTpl, ans, explain)
      }
    );
  }

  // 簡易：兩位數應用題
  function wordEasy() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var item = U.pick(WORD_ITEMS);
    var a, b, c, inner, ans, expr, innerText, outerTpl, explain;

    if (t === 1) {
      // (a + b) - c：共有，再送走一部分
      a = U.randInt(12, 35);
      b = U.randInt(11, 35);
      inner = a + b;
      c = U.randInt(10, inner - 8);
      ans = inner - c;
      expr = '(' + a + ' + ' + b + ') − ' + c;
      innerText = a + ' + ' + b;
      outerTpl = '{x} − ' + c;
      explain = '可列式為 (' + a + ' + ' + b + ') − ' + c + '，先算圓括號內 ' + a + ' + ' + b + ' = ' + inner + '，再算 ' + inner + ' − ' + c + ' = ' + ans;
      return wordQ(name + '有 ' + a + ' ' + item.unit + item.thing + '，又買咗 ' + b + ' ' + item.unit + '，送咗 ' + c + ' ' + item.unit + '畀朋友，仲有幾多' + item.unit + item.thing + '？', ans, item.unit, expr, innerText, inner, outerTpl, explain);
    }

    if (t === 2) {
      // a + (b + c)：儲錢
      a = U.randInt(15, 45);
      b = U.randInt(12, 35);
      c = U.randInt(11, 30);
      inner = b + c;
      ans = a + inner;
      expr = a + ' + (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' + {x}';
      explain = '可列式為 ' + a + ' + (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
      return wordQ(name + '原有 ' + a + ' 元，今日儲咗 ' + b + ' 元，聽日再儲 ' + c + ' 元，兩日後佢有幾多蚊？', ans, '元', expr, innerText, inner, outerTpl, explain);
    }

    // a - (b - c)：送走再收返（送出的不可多過原有的）
    a = U.randInt(30, 70);
    b = U.randInt(18, a - 12);
    c = U.randInt(10, b - 8);
    inner = b - c;
    ans = a - inner;
    expr = a + ' − (' + b + ' − ' + c + ')';
    innerText = b + ' − ' + c;
    outerTpl = a + ' − {x}';
    explain = '可列式為 ' + a + ' − (' + b + ' − ' + c + ')，先算圓括號內 ' + b + ' − ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
    return wordQ(name + '有 ' + a + ' ' + item.unit + item.thing + '，送咗 ' + b + ' ' + item.unit + '畀朋友，媽媽又畀咗 ' + c + ' ' + item.unit + '佢，仲有幾多' + item.unit + item.thing + '？', ans, item.unit, expr, innerText, inner, outerTpl, explain);
  }

  // 普通：三位數應用題
  function wordNormal() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 3);
    var name = GH.name();
    var b, c, inner, a, ans, expr, innerText, outerTpl, explain;

    if (t === 1) {
      // a - (b + c)：圖書館借書
      b = U.randInt(45, 180);
      c = U.randInt(35, 160);
      inner = b + c;
      a = inner + U.randInt(40, 250);
      ans = a - inner;
      expr = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '可列式為 ' + a + ' − (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
      return wordQ('圖書館原有 ' + a + ' 本書，今日借出咗 ' + b + ' 本，又借出咗 ' + c + ' 本，仲有幾多本書？', ans, '本', expr, innerText, inner, outerTpl, explain);
    }

    if (t === 2) {
      // a + (b - c)：用錢再收錢（用的不可多過原有的）
      a = U.randInt(180, 380);
      b = U.randInt(60, a - 20);
      c = U.randInt(25, b - 25);
      inner = b - c;
      ans = a + inner;
      expr = a + ' + (' + b + ' − ' + c + ')';
      innerText = b + ' − ' + c;
      outerTpl = a + ' + {x}';
      explain = '可列式為 ' + a + ' + (' + b + ' − ' + c + ')，先算圓括號內 ' + b + ' − ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
      return wordQ(name + '有 ' + a + ' 元，買嘢用咗 ' + b + ' 元，之後媽媽畀返 ' + c + ' 元佢，佢依家有幾多蚊？', ans, '元', expr, innerText, inner, outerTpl, explain);
    }

    // a - (b + c)：購物找贖
    var g1 = U.pick(WORD_GOODS);
    var g2 = U.pick(WORD_GOODS);
    if (g2 === g1) g2 = '故事書';
    var item1 = U.randInt(45, 135);
    var item2 = U.randInt(38, 115);
    var totalCost = item1 + item2;
    var paid = (Math.floor(totalCost / 100) + 1) * 100;
    if (paid < totalCost + 20) paid += 100;
    var change = paid - totalCost;
    return wordQ(name + '買咗一個售價 ' + item1 + ' 元嘅' + g1 + '同一個售價 ' + item2 + ' 元嘅' + g2 + '，付咗 ' + paid + ' 元，應找回幾多蚊？', change, '元', paid + ' − (' + item1 + ' + ' + item2 + ')', item1 + ' + ' + item2, totalCost, paid + ' − {x}', '可列式為 ' + paid + ' − (' + item1 + ' + ' + item2 + ')，先算共需 ' + totalCost + ' 元，再算找回 ' + paid + ' − ' + totalCost + ' = ' + change + ' 元');
  }

  // 挑戰：較大數字應用題
  function wordHard() {
    var U = global.U;
    var GH = global.GH;
    var t = U.randInt(1, 2);
    var b, c, inner, a, ans, expr, innerText, outerTpl, explain;

    if (t === 1) {
      // a - (b + c)：學校學生外遊
      b = U.randInt(125, 420);
      c = U.randInt(115, 380);
      inner = b + c;
      a = inner + U.randInt(150, 650);
      if (a > 2500) a = inner + 320;
      ans = a - inner;
      expr = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '可列式為 ' + a + ' − (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' − ' + inner + ' = ' + ans;
      return wordQ('學校有 ' + a + ' 名學生，' + b + ' 名去咗旅行，' + c + ' 名去咗比賽，仲有幾多名學生留喺學校？', ans, '名', expr, innerText, inner, outerTpl, explain);
    }

    // a + (b + c)：工廠生產
    a = U.randInt(120, 420);
    b = U.randInt(110, 380);
    c = U.randInt(100, 350);
    inner = b + c;
    ans = a + inner;
    expr = a + ' + (' + b + ' + ' + c + ')';
    innerText = b + ' + ' + c;
    outerTpl = a + ' + {x}';
    explain = '可列式為 ' + a + ' + (' + b + ' + ' + c + ')，先算圓括號內 ' + b + ' + ' + c + ' = ' + inner + '，再算 ' + a + ' + ' + inner + ' = ' + ans;
    return wordQ('工廠第一日生產咗 ' + a + ' 件玩具，第二日生產咗 ' + b + ' 件，第三日生產咗 ' + c + ' 件，三日共生產咗幾多件玩具？', ans, '件', expr, innerText, inner, outerTpl, explain);
  }

  function genEasy() {
    var U = global.U;
    var GH = global.GH;
    var pattern = U.randInt(1, 4);
    var a, b, c, ans, exprText, innerText, innerVal, outerTpl, explain;

    if (pattern === 1) {
      // a - (b + c)
      b = U.randInt(12, 35);
      c = U.randInt(11, 35);
      innerVal = b + c;
      a = innerVal + U.randInt(10, 40);
      ans = a - innerVal;
      exprText = a + ' − (' + b + ' + ' + c + ')';
      innerText = b + ' + ' + c;
      outerTpl = a + ' − {x}';
      explain = '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
    } else if (pattern === 2) {
      // (a + b) - c
      a = U.randInt(18, 55);
      b = U.randInt(15, 45);
      innerVal = a + b;
      c = U.randInt(10, innerVal - 8);
      ans = innerVal - c;
      exprText = '(' + a + ' + ' + b + ') − ' + c;
      innerText = a + ' + ' + b;
      outerTpl = '{x} − ' + c;
      explain = '先算圓括號內 ' + a + ' + ' + b + ' = ' + innerVal + '，再算 ' + innerVal + ' − ' + c + ' = ' + ans;
    } else {
      // a - (b - c)
      c = U.randInt(10, 28);
      b = c + U.randInt(12, 35);
      innerVal = b - c;
      a = innerVal + U.randInt(12, 45);
      ans = a - innerVal;
      exprText = a + ' − (' + b + ' − ' + c + ')';
      innerText = b + ' − ' + c;
      outerTpl = a + ' − {x}';
      explain = '先算圓括號內 ' + b + ' − ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans;
    }

    if (pattern === 4) return wordEasy();

    return GH.fillQ(
      'brackets',
      GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
      ans,
      {
        guide: makeGuideCalc(exprText, innerText, innerVal, outerTpl, ans, explain)
      }
    );
  }

  function genNormal() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 4);

    if (kind === 1) {
      // 三位數 a - (b + c)
      var b = U.randInt(45, 180);
      var c = U.randInt(35, 160);
      var innerVal = b + c;
      var a = innerVal + U.randInt(40, 250);
      var ans = a - innerVal;
      var exprText = a + ' − (' + b + ' + ' + c + ')';
      return GH.fillQ(
        'brackets',
        GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
        ans,
        {
          guide: makeGuideCalc(
            exprText,
            b + ' + ' + c,
            innerVal,
            a + ' − {x}',
            ans,
            '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans
          )
        }
      );
    }

    if (kind === 2) {
      // 三位數 a + (b - c)
      var c2 = U.randInt(45, 160);
      var b2 = c2 + U.randInt(35, 220);
      var innerVal2 = b2 - c2;
      var a2 = U.randInt(110, 380);
      var ans2 = a2 + innerVal2;
      var exprText2 = a2 + ' + (' + b2 + ' − ' + c2 + ')';
      return GH.fillQ(
        'brackets',
        GH.lead('計算下列算式：') + GH.expr(exprText2 + ' = ?'),
        ans2,
        {
          guide: makeGuideCalc(
            exprText2,
            b2 + ' − ' + c2,
            innerVal2,
            a2 + ' + {x}',
            ans2,
            '先算圓括號內 ' + b2 + ' − ' + c2 + ' = ' + innerVal2 + '，再算 ' + a2 + ' + ' + innerVal2 + ' = ' + ans2
          )
        }
      );
    }

    if (kind === 4) return wordNormal();

    // 運算次序判斷（比較題）
    var x = U.randInt(60, 120);
    var y = U.randInt(15, 35);
    var z = U.randInt(10, 25);
    var leftVal = x - (y + z);
    var rightVal = (x - y) + z;
    var askSame = U.randInt(0, 1) === 1;
    if (askSame) {
      return GH.tfQ(
        'brackets',
        GH.lead('判斷下列兩條算式的結果是否相等：') +
        GH.expr(x + ' − (' + y + ' + ' + z + ')  和  ' + x + ' − ' + y + ' + ' + z),
        false,
        {
          guide: {
            stepPromptHtml: '左邊有圓括號，要先算 <strong>' + y + ' + ' + z + '</strong>。請問左邊 <strong>' + x + ' − (' + y + ' + ' + z + ')</strong> 的結果是多少？',
            stepType: 'fill',
            stepAnswer: leftVal,
            afterHintHtml: '左邊是 <strong>' + leftVal + '</strong>，而右邊沒有括號要由左至右算：' + x + ' − ' + y + ' + ' + z + ' = ' + rightVal + '，兩邊相等嗎？',
            explainHtml: '左邊 = ' + leftVal + '，右邊 = ' + rightVal + '，所以兩者不相等（選「錯」）。'
          }
        }
      );
    }

    return GH.choiceQ(
      'brackets',
      GH.lead('計算 <strong>' + x + ' − (' + y + ' + ' + z + ')</strong> 時，應該先算哪一個部分？'),
      'inner',
      [
        { value: 'inner', label: y + ' + ' + z },
        { value: 'left', label: x + ' − ' + y },
        { value: 'outer', label: x + ' + ' + z },
        { value: 'any', label: '由左至右隨便先算' }
      ],
      {
        guide: {
          stepPromptHtml: '看到算式中有圓括號 <strong>( )</strong> 時，規則是「先算括號內」還是「由左至右」？',
          stepType: 'mc',
          stepChoices: [
            { value: 'in', label: '先算圓括號內的部分' },
            { value: 'lr', label: '一律由左至右計算' }
          ],
          stepAnswer: 'in',
          afterHintHtml: '對了！要先算圓括號裡面，現在再選一次括號裡面的算式吧！',
          explainHtml: '有圓括號時必須先算括號內的 ' + y + ' + ' + z + '。'
        }
      }
    );
  }

  function genHard() {
    var U = global.U;
    var GH = global.GH;
    var kind = U.randInt(1, 3);

    if (kind === 1) {
      // 四位數以內三數括號運算
      var b = U.randInt(125, 420);
      var c = U.randInt(115, 380);
      var innerVal = b + c;
      var a = innerVal + U.randInt(150, 650);
      if (a > 2500) a = innerVal + 320;
      var ans = a - innerVal;
      var exprText = a + ' − (' + b + ' + ' + c + ')';
      return GH.fillQ(
        'brackets',
        GH.lead('計算下列算式：') + GH.expr(exprText + ' = ?'),
        ans,
        {
          guide: makeGuideCalc(
            exprText,
            b + ' + ' + c,
            innerVal,
            a + ' − {x}',
            ans,
            '先算圓括號內 ' + b + ' + ' + c + ' = ' + innerVal + '，再算 ' + a + ' − ' + innerVal + ' = ' + ans
          )
        }
      );
    }

    if (kind === 3) return wordHard();

    // 兩步應用題：購物找贖（總額減去兩件貨品之和）
    var name = GH.name();
    var item1 = U.randInt(45, 135);
    var item2 = U.randInt(38, 115);
    var totalCost = item1 + item2;
    var paid = (Math.floor(totalCost / 100) + 1) * 100;
    if (paid < totalCost + 20) paid += 100;
    var change = paid - totalCost;

    return GH.fillQ(
      'brackets',
      GH.word(name + '買了一本售價 ' + item1 + ' 元的故事書和一個售價 ' + item2 + ' 元的筆袋，付了 ' + paid + ' 元，應找回多少元？'),
      change,
      {
        unitText: '元',
        guide: makeGuideCalc(
          paid + ' − (' + item1 + ' + ' + item2 + ')',
          item1 + ' + ' + item2,
          totalCost,
          paid + ' − {x}',
          change,
          '可列式為 ' + paid + ' − (' + item1 + ' + ' + item2 + ')，先算共需 ' + totalCost + ' 元，再算找回 ' + paid + ' − ' + totalCost + ' = ' + change + ' 元'
        )
      }
    );
  }

  function generate(diff) {
    if (diff === 'easy') return genEasy();
    if (diff === 'hard') return genHard();
    return genNormal();
  }

  global.GenBrackets = { generate: generate };
})(typeof window !== 'undefined' ? window : globalThis);

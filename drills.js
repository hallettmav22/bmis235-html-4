/* =====================================================================
   drills.js  ·  ACCT 261 DECISION DRILLS
   Author: Maverick Hallett (mhallett) · BMIS 235 HTML-4
   AI piece (made with Claude). What it does:
   - Makes a new practice problem with new numbers every time, for each
     decision type on the ACCT 261 final study guide (Ch. 7 and Ch. 11).
   - Checks my answers right away, then shows the full worked solution
     and points out the trap in that problem (sunk costs, depreciation,
     common fixed costs, joint costs, idle capacity).
   - Keeps my record for each type in this browser so I can see which
     ones I still miss.
   ===================================================================== */
(function () {
  'use strict';

  function $(id) { return document.getElementById(id); }
  function r(min, max, step) {
    step = step || 1;
    var n = Math.floor((max - min) / step) + 1;
    return min + Math.floor(Math.random() * n) * step;
  }
  function pick(list) { return list[Math.floor(Math.random() * list.length)]; }
  function money(n) {
    var neg = n < 0;
    var s = Math.abs(Math.round(n)).toLocaleString('en-US');
    return (neg ? '−$' : '$') + s;
  }
  function cents(n) {
    var neg = n < 0;
    return (neg ? '−$' : '$') + Math.abs(n).toFixed(2);
  }
  function round2(n) { return Math.round(n * 100) / 100; }

  /* =================================================================
     PROBLEM MAKERS
     Each returns { title, story (html), table (rows), asks: [...],
     choice: {q, options, answer} | null, solution (html), trap (html) }
     ================================================================= */
  var MAKERS = {};

  /* ---------- Chapter 7: segmented income statement ---------- */
  MAKERS.segment = function () {
    var names = pick([['East', 'West'], ['Retail', 'Online'], ['Bikes', 'Scooters'], ['Coffee', 'Bakery']]);
    function seg() {
      var sales = r(300, 800, 10) * 1000;
      var ve = Math.round(sales * r(40, 65) / 100 / 1000) * 1000;
      var tf = r(60, 260, 10) * 1000;
      return { sales: sales, ve: ve, cm: sales - ve, tf: tf, sm: sales - ve - tf };
    }
    var A = seg(), B = seg();
    var common = r(80, 220, 10) * 1000;
    var noi = A.sm + B.sm - common;
    var which = pick([0, 1]);
    var W = which ? B : A, wName = names[which];
    return {
      title: 'Segmented income statement',
      story: 'A company has two segments, <b>' + names[0] + '</b> and <b>' + names[1] + '</b>. Build the segmented income statement in your head (or on paper).',
      table: [
        ['', names[0], names[1]],
        ['Sales', money(A.sales), money(B.sales)],
        ['Variable expenses', money(A.ve), money(B.ve)],
        ['Traceable fixed expenses', money(A.tf), money(B.tf)],
        ['Common fixed expenses (whole company)', money(common), '']
      ],
      asks: [
        { label: 'Segment margin for ' + wName, answer: W.sm, tol: 1 },
        { label: 'Company net operating income', answer: noi, tol: 1 }
      ],
      choice: null,
      solution:
        '<b>' + names[0] + ':</b> ' + money(A.sales) + ' − ' + money(A.ve) + ' = ' + money(A.cm) + ' CM; − ' + money(A.tf) + ' traceable = <b>' + money(A.sm) + ' segment margin</b><br>' +
        '<b>' + names[1] + ':</b> ' + money(B.sales) + ' − ' + money(B.ve) + ' = ' + money(B.cm) + ' CM; − ' + money(B.tf) + ' traceable = <b>' + money(B.sm) + ' segment margin</b><br>' +
        '<b>Company:</b> ' + money(A.sm) + ' + ' + money(B.sm) + ' − ' + money(common) + ' common = <b>' + money(noi) + ' net operating income</b>',
      trap: 'Common fixed costs are <b>not</b> split between the segments. They\'re subtracted once, after adding up the segment margins. Segment margin = segment CM − <b>traceable</b> fixed costs only.'
    };
  };

  /* ---------- Chapter 11: keep or drop ---------- */
  MAKERS.keepdrop = function () {
    var name = pick(['the Outdoor product line', 'the Spokane store', 'the Kids division', 'the Catering segment']);
    var sales, ve, cm, salary, adv, dep, common, avoid, change;
    var dropIt = Math.random() < 0.45;   // about half the problems should come out "drop"
    do {
      sales = r(300, 800, 10) * 1000;
      ve = Math.round(sales * r(55, 75) / 100 / 1000) * 1000;
      cm = sales - ve;
      avoid = cm + (dropIt ? 1 : -1) * r(5, 60, 5) * 1000;
      adv = Math.round(avoid * r(15, 35) / 100 / 1000) * 1000;
      salary = avoid - adv;
      dep = r(20, 80, 5) * 1000;
      common = r(40, 140, 10) * 1000;
      change = avoid - cm;
    } while (salary <= 0 || adv <= 0 || change === 0);
    var shownNOI = cm - salary - adv - dep - common;
    return {
      title: 'Keep or drop',
      story: 'Management wants to drop <b>' + name + '</b> because its income statement shows ' +
        (shownNOI < 0 ? 'a loss of ' + money(-shownNOI) : 'only ' + money(shownNOI) + ' of profit') +
        '. If it\'s dropped, the manager\'s salary and the advertising go away. The equipment has no resale value, and the allocated costs are company costs that stay either way.',
      table: [
        ['Sales', money(sales)],
        ['Variable expenses', money(ve)],
        ['Manager\'s salary (avoidable)', money(salary)],
        ['Advertising (avoidable)', money(adv)],
        ['Depreciation on equipment', money(dep)],
        ['Allocated common costs', money(common)]
      ],
      asks: [
        { label: 'Change in company net operating income if it\'s dropped (use − for a decrease)', answer: change, tol: 1 }
      ],
      choice: { q: 'Keep it or drop it?', options: ['Keep', 'Drop'], answer: change > 0 ? 'Drop' : 'Keep' },
      solution:
        'Contribution margin lost: ' + money(sales) + ' − ' + money(ve) + ' = <b>' + money(-cm) + '</b><br>' +
        'Fixed costs avoided: ' + money(salary) + ' + ' + money(adv) + ' = <b>+' + money(avoid) + '</b><br>' +
        'Change in NOI = ' + money(avoid) + ' − ' + money(cm) + ' = <b>' + money(change) + '</b>, so <b>' + (change > 0 ? 'drop it' : 'keep it') + '</b>.',
      trap: 'Ignore the depreciation (a sunk cost on equipment with no resale value) and the allocated common costs (they stay either way). Only the CM you lose and the fixed costs you actually avoid matter.'
    };
  };

  /* ---------- Chapter 11: make or buy ---------- */
  MAKERS.makebuy = function () {
    var part = pick(['a gear', 'a circuit board', 'a zipper', 'a valve', 'a handlebar grip']);
    var n, dm, dl, vo, fixedPer, sup, price, rent, make, buy, adv;
    do {
      n = r(10, 50) * 1000;
      dm = r(3, 12); dl = r(2, 10); vo = r(1, 5);
      fixedPer = r(3, 8);
      sup = Math.min(r(20, 80, 5) * 1000, fixedPer * n);
      rent = pick([0, 0, r(10, 40, 5) * 1000]);
      price = dm + dl + vo + r(-2, 4) + (sup + rent) / n;
      price = Math.round(price * 4) / 4;
      make = n * (dm + dl + vo) + sup + rent;
      buy = n * price;
      adv = make - buy;
    } while (Math.abs(adv) < 2000);
    var table = [
      ['Units needed each year', n.toLocaleString('en-US')],
      ['Direct materials per unit', cents(dm)],
      ['Direct labor per unit', cents(dl)],
      ['Variable overhead per unit', cents(vo)],
      ['Fixed overhead per unit (allocated)', cents(fixedPer)],
      ['Outside supplier\'s price per unit', cents(price)]
    ];
    var story = 'The company makes ' + part + ' itself. A supplier offers to sell it ' + n.toLocaleString('en-US') +
      ' units a year. Of the fixed overhead, only a <b>' + money(sup) + '</b> supervisor\'s salary would go away if they buy. The rest is depreciation and allocated costs that stay.';
    if (rent) story += ' If they buy, the freed-up space can be rented out for <b>' + money(rent) + '</b> a year.';
    return {
      title: 'Make or buy',
      story: story,
      table: table,
      asks: [
        { label: 'Total cost to make (include any opportunity cost)', answer: make, tol: 1 },
        { label: 'Total cost to buy', answer: buy, tol: 1 }
      ],
      choice: { q: 'Make it or buy it?', options: ['Make', 'Buy'], answer: adv > 0 ? 'Buy' : 'Make' },
      solution:
        '<b>Cost to make:</b> ' + n.toLocaleString('en-US') + ' × (' + cents(dm) + ' + ' + cents(dl) + ' + ' + cents(vo) + ') = ' + money(n * (dm + dl + vo)) +
        ' + ' + money(sup) + ' avoidable supervisor' + (rent ? ' + ' + money(rent) + ' rent given up' : '') + ' = <b>' + money(make) + '</b><br>' +
        '<b>Cost to buy:</b> ' + n.toLocaleString('en-US') + ' × ' + cents(price) + ' = <b>' + money(buy) + '</b><br>' +
        (adv > 0 ? 'Buying saves <b>' + money(adv) + '</b>, so <b>buy</b>.' : 'Making saves <b>' + money(-adv) + '</b>, so <b>make</b>.'),
      trap: 'Don\'t use the ' + cents(fixedPer) + ' allocated fixed overhead per unit. Only the supervisor\'s salary is avoidable; the depreciation and allocated costs stay either way.' +
        (rent ? ' The rent you\'d give up by making it is an opportunity cost, so it goes in the cost to make.' : '')
    };
  };

  /* ---------- Chapter 11: special order ---------- */
  MAKERS.special = function () {
    var full = Math.random() < 0.4;
    var q, price, dm, dl, vo, fo, vsell, normal, extra, displaced, normalCM, impact;
    do {
      q = r(1, 8) * 500;
      dm = r(5, 15); dl = r(4, 10); vo = r(1, 4); fo = r(3, 9); vsell = r(1, 3);
      normal = dm + dl + vo + fo + vsell + r(8, 20);
      price = dm + dl + vo + r(-1, 8);
      extra = pick([0, r(2, 8) * 1000]);
      displaced = full ? Math.round(q * r(3, 10) / 10 / 50) * 50 : 0;
      normalCM = normal - (dm + dl + vo + vsell);
      impact = q * (price - dm - dl - vo) - extra - displaced * normalCM;
    } while (Math.abs(impact) < 500);
    var story = 'A customer offers to buy <b>' + q.toLocaleString('en-US') + ' units</b> at <b>' + cents(price) + '</b> each, a one-time order. ' +
      'Normal variable selling costs would <b>not</b> be incurred on this order, and fixed overhead won\'t change.';
    if (extra) story += ' The order needs a special stamping tool that costs <b>' + money(extra) + '</b>.';
    story += full
      ? ' The plant is at <b>full capacity</b>: accepting means giving up <b>' + displaced.toLocaleString('en-US') + ' units</b> of regular sales at the normal price.'
      : ' The company has enough <b>idle capacity</b> to fill the order.';
    return {
      title: 'Special order',
      story: story,
      table: [
        ['Normal selling price per unit', cents(normal)],
        ['Direct materials per unit', cents(dm)],
        ['Direct labor per unit', cents(dl)],
        ['Variable overhead per unit', cents(vo)],
        ['Fixed overhead per unit', cents(fo)],
        ['Variable selling cost per unit', cents(vsell)]
      ],
      asks: [{ label: 'Effect on net operating income of accepting (use − for a decrease)', answer: impact, tol: 1 }],
      choice: { q: 'Accept or reject?', options: ['Accept', 'Reject'], answer: impact > 0 ? 'Accept' : 'Reject' },
      solution:
        'Incremental revenue − variable cost: ' + q.toLocaleString('en-US') + ' × (' + cents(price) + ' − ' + cents(dm + dl + vo) + ') = ' + money(q * (price - dm - dl - vo)) + '<br>' +
        (extra ? 'Special tool: − ' + money(extra) + '<br>' : '') +
        (full ? 'Lost regular sales (opportunity cost): ' + displaced.toLocaleString('en-US') + ' × ' + cents(normalCM) + ' normal CM = − ' + money(displaced * normalCM) + '<br>' : '') +
        'Effect = <b>' + money(impact) + '</b>, so <b>' + (impact > 0 ? 'accept' : 'reject') + '</b>.',
      trap: 'Leave out fixed overhead (it doesn\'t change) and the variable selling cost (it isn\'t incurred on this order).' +
        (full ? ' At full capacity, the CM on the regular sales you give up is a real cost of the order. Normal CM = ' + cents(normal) + ' − ' + cents(dm + dl + vo + vsell) + ' all variable costs = ' + cents(normalCM) + '.' : ' With idle capacity, there\'s no opportunity cost.')
    };
  };

  /* ---------- Chapter 11: sell or process further ---------- */
  MAKERS.process = function () {
    var prod = pick(['superfine wool', 'cocoa butter', 'premium cider', 'polished lumber']);
    var n, s, a, f, joint, inc;
    do {
      n = r(2, 20) * 1000;
      s = r(4, 30);
      a = s + r(1, 12);
      f = Math.round(n * (a - s) * r(60, 140) / 100 / 1000) * 1000;
      joint = r(50, 300, 10) * 1000;
      inc = n * (a - s) - f;
    } while (Math.abs(inc) < 1000);
    return {
      title: 'Sell or process further',
      story: 'A joint process makes several products. One of them, <b>' + prod + '</b>, can be sold at the split-off point or processed further.',
      table: [
        ['Joint costs (whole process)', money(joint)],
        ['Units of ' + prod, n.toLocaleString('en-US')],
        ['Selling price at split-off', cents(s)],
        ['Selling price after further processing', cents(a)],
        ['Total cost to process further', money(f)]
      ],
      asks: [{ label: 'Profit (or loss) from processing further (use − for a loss)', answer: inc, tol: 1 }],
      choice: { q: 'Sell at split-off or process further?', options: ['Sell at split-off', 'Process further'], answer: inc > 0 ? 'Process further' : 'Sell at split-off' },
      solution:
        'Incremental revenue: ' + n.toLocaleString('en-US') + ' × (' + cents(a) + ' − ' + cents(s) + ') = ' + money(n * (a - s)) + '<br>' +
        'Incremental cost: − ' + money(f) + '<br>' +
        'Result = <b>' + money(inc) + '</b>, so <b>' + (inc > 0 ? 'process further' : 'sell at split-off') + '</b>.',
      trap: 'Ignore the ' + money(joint) + ' joint costs. They\'re sunk once you reach the split-off point, and you pay them either way.'
    };
  };

  /* ---------- Chapter 11: constrained resource ---------- */
  MAKERS.constrained = function () {
    var names = ['Product A', 'Product B', 'Product C'];
    var P, total, ranked;
    do {
      P = names.map(function (nm) {
        var price = r(30, 120);
        var vc = Math.round(price * r(35, 75) / 100);
        var min = r(2, 12);
        var demand = r(4, 20) * 100;
        return { name: nm, price: price, vc: vc, cm: price - vc, min: min, demand: demand, rate: round2((price - vc) / min) };
      });
      var need = P.reduce(function (t, p) { return t + p.min * p.demand; }, 0);
      total = Math.round(need * r(45, 75) / 100 / 100) * 100;
      ranked = P.slice().sort(function (x, y) { return y.rate - x.rate; });
    } while (ranked[0].rate === ranked[1].rate || ranked[1].rate === ranked[2].rate ||
             ranked[0].name === P.slice().sort(function (x, y) { return y.cm - x.cm; })[0].name && Math.random() < 0.6);
    // best plan: highest CM per minute first, up to demand
    var left = total, totalCM = 0, plan = [];
    ranked.forEach(function (p) {
      var units = Math.min(p.demand, Math.floor(left / p.min));
      left -= units * p.min;
      totalCM += units * p.cm;
      plan.push(p.name + ': ' + units.toLocaleString('en-US') + ' units × ' + cents(p.cm) + ' = ' + money(units * p.cm) +
        ' (' + (units * p.min).toLocaleString('en-US') + ' min)');
    });
    var ask = pick(P);
    var table = [['', 'Price', 'Variable cost', 'Machine minutes per unit', 'Monthly demand']];
    P.forEach(function (p) { table.push([p.name, cents(p.price), cents(p.vc), String(p.min), p.demand.toLocaleString('en-US')]); });
    return {
      title: 'Constrained resource',
      story: 'The machine is the bottleneck: there are only <b>' + total.toLocaleString('en-US') + ' machine minutes</b> a month, not enough to meet all demand.',
      table: table,
      asks: [
        { label: 'CM per machine minute for ' + ask.name + ' (2 decimals)', answer: ask.rate, tol: 0.011 },
        { label: 'Total contribution margin with the best production plan', answer: totalCM, tol: 1 }
      ],
      choice: { q: 'Which product should get machine time first?', options: names, answer: ranked[0].name },
      solution:
        P.map(function (p) { return p.name + ': (' + cents(p.price) + ' − ' + cents(p.vc) + ') ÷ ' + p.min + ' min = <b>' + cents(p.rate) + ' per minute</b>'; }).join('<br>') +
        '<br><br><b>Best plan</b> (highest CM per minute first, up to demand):<br>' + plan.join('<br>') +
        '<br>Total CM = <b>' + money(totalCM) + '</b>',
      trap: 'Rank by CM <b>per minute</b> of the bottleneck, not by CM per unit or by price. Fill the top product up to its demand before moving on.'
    };
  };

  var TYPES = [
    { id: 'segment', name: 'Segment margin', ch: 'Ch. 7' },
    { id: 'keepdrop', name: 'Keep or drop', ch: 'Ch. 11' },
    { id: 'makebuy', name: 'Make or buy', ch: 'Ch. 11' },
    { id: 'special', name: 'Special order', ch: 'Ch. 11' },
    { id: 'process', name: 'Sell or process further', ch: 'Ch. 11' },
    { id: 'constrained', name: 'Constrained resource', ch: 'Ch. 11' },
    { id: 'mixed', name: 'Mixed (exam mode)', ch: 'All' }
  ];

  /* =================================================================
     RECORD (saved in this browser)
     ================================================================= */
  var KEY = 'acctDrills-v1';
  var rec = {};
  try { rec = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { rec = {}; }
  function saveRec() { try { localStorage.setItem(KEY, JSON.stringify(rec)); } catch (e) {} }

  function drawRecord() {
    var html = '';
    TYPES.forEach(function (t) {
      if (t.id === 'mixed') return;
      var x = rec[t.id] || { tries: 0, right: 0, streak: 0 };
      var pct = x.tries ? Math.round(x.right / x.tries * 100) : null;
      html += '<tr><td>' + t.name + '</td><td>' + x.right + ' / ' + x.tries + '</td><td>' +
        (pct === null ? '—' : pct + '%') + '</td><td>' + (x.streak >= 3 ? '✓ 3 in a row' : x.streak + ' in a row') + '</td></tr>';
    });
    $('dr-record').innerHTML = html;
  }

  /* =================================================================
     DRAWING A PROBLEM
     ================================================================= */
  var current = null, currentType = 'segment', checked = false;

  function parseNum(s) {
    s = String(s).trim().replace(/[$,\s]/g, '').replace(/[−–—]/g, '-');
    if (/^\(.*\)$/.test(s)) s = '-' + s.slice(1, -1);
    if (s === '' || s === '-') return NaN;
    return Number(s);
  }

  function newProblem(type) {
    currentType = type;
    var real = type === 'mixed' ? pick(TYPES.slice(0, 6)).id : type;
    current = MAKERS[real]();
    current.type = real;
    checked = false;
    document.querySelectorAll('.dr-tab').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-type') === type);
      b.setAttribute('aria-selected', b.getAttribute('data-type') === type ? 'true' : 'false');
    });
    try { history.replaceState(null, '', '#' + type); } catch (e) {}

    var P = current;
    var html = '<div class="dr-head"><span class="dr-kind">' + P.title + '</span></div>' +
      '<p class="dr-story">' + P.story + '</p><table class="dr-table">';
    P.table.forEach(function (row, i) {
      var tag = i === 0 && row[0] === '' ? 'th' : 'td';
      html += '<tr' + (tag === 'th' ? ' class="hdr"' : '') + '>' + row.map(function (c, j) { return '<' + (j === 0 && tag === 'td' ? 'th scope="row"' : tag) + '>' + c + '</' + (j === 0 && tag === 'td' ? 'th' : tag) + '>'; }).join('') + '</tr>';
    });
    html += '</table><form id="dr-form" class="dr-form" autocomplete="off">';
    P.asks.forEach(function (a, i) {
      html += '<label for="dr-a' + i + '">' + a.label + '</label><input id="dr-a' + i + '" inputmode="decimal" placeholder="e.g. 12,500 or −4,000"><span class="dr-mark" id="dr-m' + i + '"></span>';
    });
    if (P.choice) {
      html += '<fieldset class="dr-choice"><legend>' + P.choice.q + '</legend>';
      P.choice.options.forEach(function (o, i) {
        html += '<label><input type="radio" name="dr-c" value="' + o + '"> ' + o + '</label>';
      });
      html += '<span class="dr-mark" id="dr-mc"></span></fieldset>';
    }
    html += '<div class="dr-buttons"><button type="submit" class="tool-btn">Check my answers</button>' +
      '<button type="button" class="tool-btn tool-ghost" id="dr-show">Show the solution</button>' +
      '<button type="button" class="tool-btn tool-ghost" id="dr-new">New problem</button></div></form>' +
      '<div id="dr-result" aria-live="polite"></div>';
    $('dr-problem').innerHTML = html;
    $('dr-form').addEventListener('submit', function (e) { e.preventDefault(); check(false); });
    $('dr-show').addEventListener('click', function () { check(true); });
    $('dr-new').addEventListener('click', function () { newProblem(currentType); });
    $('dr-a0').focus();
  }

  function check(giveUp) {
    var P = current, allRight = true;
    P.asks.forEach(function (a, i) {
      var v = parseNum($('dr-a' + i).value);
      var ok = !isNaN(v) && Math.abs(v - a.answer) <= a.tol;
      if (!ok) allRight = false;
      var m = $('dr-m' + i);
      m.textContent = giveUp && isNaN(v) ? '' : ok ? '✓' : '✗';
      m.className = 'dr-mark ' + (ok ? 'ok' : 'bad');
    });
    if (P.choice) {
      var sel = document.querySelector('input[name="dr-c"]:checked');
      var okc = sel && sel.value === P.choice.answer;
      if (!okc) allRight = false;
      var mc = $('dr-mc');
      mc.textContent = !sel ? (giveUp ? '' : 'pick one') : okc ? '✓' : '✗';
      mc.className = 'dr-mark ' + (okc ? 'ok' : 'bad');
    }
    if (!giveUp && !allRight && !checked) {
      // first miss: one more try before the answer is shown
      checked = true;
      $('dr-result').innerHTML = '<div class="dr-msg miss"><b>Not yet.</b> Fix the ✗ ones and check again, or show the solution.' +
        '<div class="dr-trap"><b>Watch out:</b> ' + P.trap + '</div></div>';
      record(false);
      return;
    }
    if (!checked) record(allRight && !giveUp);
    else if (giveUp) { /* already counted as a miss */ }
    checked = true;
    $('dr-result').innerHTML = '<div class="dr-msg ' + (allRight && !giveUp ? 'win' : 'miss') + '">' +
      (allRight && !giveUp ? '<b>All correct.</b>' : '<b>Here\'s how it works:</b>') +
      '<div class="dr-sol">' + P.solution + '</div><div class="dr-trap"><b>The trap:</b> ' + P.trap + '</div>' +
      '<button type="button" class="tool-btn" id="dr-next">Next problem →</button></div>';
    $('dr-next').addEventListener('click', function () { newProblem(currentType); });
    $('dr-next').focus();
  }

  function record(right) {
    var t = current.type;
    var x = rec[t] || { tries: 0, right: 0, streak: 0 };
    x.tries++;
    if (right) { x.right++; x.streak++; } else x.streak = 0;
    rec[t] = x;
    saveRec();
    drawRecord();
  }

  /* ---------- tabs ---------- */
  var tabs = '';
  TYPES.forEach(function (t) {
    tabs += '<button type="button" class="dr-tab" role="tab" data-type="' + t.id + '">' + t.name + '<small>' + t.ch + '</small></button>';
  });
  $('dr-tabs').innerHTML = tabs;
  document.querySelectorAll('.dr-tab').forEach(function (b) {
    b.addEventListener('click', function () { newProblem(b.getAttribute('data-type')); });
  });
  $('dr-reset').addEventListener('click', function () {
    if (this.getAttribute('data-sure') !== 'yes') {
      this.setAttribute('data-sure', 'yes');
      this.textContent = 'Click again to clear my record';
      return;
    }
    rec = {}; saveRec(); drawRecord();
    this.removeAttribute('data-sure');
    this.textContent = 'Clear my record';
  });

  var start = (location.hash || '').replace('#', '');
  var valid = TYPES.some(function (t) { return t.id === start; });
  drawRecord();
  newProblem(valid ? start : 'segment');

  // for testing: lets a checker read the current problem's answers
  window.__drill = function () { return current; };
  window.__makers = MAKERS;
})();

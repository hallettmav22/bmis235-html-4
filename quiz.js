/* =====================================================================
   quiz.js  ·  ACCT 261 CONCEPT QUIZ
   Author: Maverick Hallett (mhallett) · BMIS 235 HTML-4
   AI piece (made with Claude). What it does:
   - Asks the "know it / recognize it" questions from the final study
     guide one at a time: relevant vs. irrelevant costs, depreciation,
     traceable vs. common costs, and the ESG concepts.
   - Tells me right away if I'm right and why, then lets me redo only
     the ones I missed. Questions and answers come from the study guide.
   ===================================================================== */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }

  var Q = [
    /* ---------- relevant costs (Ch. 7 + 11) ---------- */
    { t: 'relevant', q: 'A cost that would disappear if a segment were eliminated is a…',
      o: ['Common fixed cost', 'Traceable fixed cost', 'Sunk cost', 'Joint cost'], a: 1,
      w: 'A traceable fixed cost exists because of the segment. Eliminate the segment and the cost goes away.' },
    { t: 'relevant', q: 'A company eliminates a segment. What happens to a true common fixed cost?',
      o: ['It goes away', 'It drops by that segment\'s share', 'Nothing changes', 'It becomes a sunk cost'], a: 2,
      w: 'A common fixed cost supports more than one segment, so eliminating one segment doesn\'t change it at all.' },
    { t: 'relevant', q: 'What\'s the best gauge of a segment\'s long-run profitability?',
      o: ['Sales', 'Contribution margin', 'Segment margin', 'Net operating income after allocated common costs'], a: 2,
      w: 'Segment margin (segment CM − traceable fixed costs) includes only costs the segment causes.' },
    { t: 'relevant', q: 'Segment margin equals…',
      o: ['Sales − variable expenses', 'Segment CM − traceable fixed expenses', 'Segment CM − traceable and common fixed expenses', 'Sales − all fixed expenses'], a: 1,
      w: 'Segment margin = segment contribution margin − traceable fixed expenses. Common fixed costs are never subtracted at the segment level.' },
    { t: 'relevant', q: 'A cost that can be eliminated by choosing one alternative over another is called…',
      o: ['A sunk cost', 'An avoidable cost', 'A common cost', 'A joint cost'], a: 1,
      w: 'Avoidable costs differ between the alternatives, so they\'re always relevant.' },
    { t: 'relevant', q: 'Sunk costs should be…',
      o: ['Included in every decision', 'Ignored, because they can\'t be avoided', 'Included only in make-or-buy decisions', 'Split between the alternatives'], a: 1,
      w: 'A sunk cost has already been spent. No choice you make now can change it.' },
    { t: 'relevant', q: 'Are variable costs always relevant?',
      o: ['Yes, always', 'Never', 'It depends on whether they differ between the alternatives', 'Only for special orders'], a: 2,
      w: 'Variable costs can be relevant or not. Example: variable marketing costs that won\'t be incurred on a special order aren\'t relevant to that decision.' },
    { t: 'relevant', q: 'In a keep-or-drop decision, depreciation on equipment that has no salvage value is…',
      o: ['Relevant: it\'s avoided if you drop', 'Not relevant: it\'s the allocation of a sunk cost', 'Relevant only if the segment shows a loss', 'Added to the CM lost'], a: 1,
      w: 'Depreciation allocates a cost that\'s already been paid. With no salvage value there\'s no real, economic depreciation, so ignore it.' },
    { t: 'relevant', q: 'When IS depreciation relevant to a decision?',
      o: ['Always', 'Never', 'When it\'s real, economic depreciation, like putting extra miles on your car', 'Only in sell-or-process-further decisions'], a: 2,
      w: 'If using the asset makes it worth less (driving instead of flying), that loss in value is a real cost of the choice.' },
    { t: 'relevant', q: 'A problem says a machine "doesn\'t wear out through use." That means…',
      o: ['There\'s no real, economic depreciation, so ignore it', 'Depreciation is doubled', 'The machine is a common cost', 'You must include depreciation in the cost to buy only'], a: 0,
      w: 'If it doesn\'t wear out, it isn\'t worth less after you use it, so there\'s no cost of using it.' },
    { t: 'relevant', q: 'Keep-or-drop without a segmented statement: you compare…',
      o: ['Sales lost vs. total fixed costs', 'CM lost vs. fixed costs avoided', 'Segment margin vs. common fixed costs', 'Net income vs. depreciation'], a: 1,
      w: 'Lost CM hurts profit; avoided fixed costs help it. Ignore common and sunk costs.' },
    { t: 'relevant', q: 'In sell-or-process-further, joint costs incurred before the split-off point are…',
      o: ['Relevant', 'Not relevant: they\'re sunk at split-off', 'Relevant only if the product is sold at split-off', 'Added to incremental cost'], a: 1,
      w: 'Once you\'re at split-off, the joint costs are spent either way. Compare only incremental revenue and incremental cost.' },
    { t: 'relevant', q: 'Process a joint product further when…',
      o: ['Incremental revenue > incremental cost', 'Final sales value > joint costs', 'Final sales value > split-off value', 'Joint costs are low'], a: 0,
      w: 'Further processing pays off only if the extra revenue beats the extra cost.' },
    { t: 'relevant', q: 'With a constrained resource, which product should a company make first?',
      o: ['Highest selling price', 'Highest CM per unit', 'Highest CM per unit of the constrained resource', 'Lowest variable cost'], a: 2,
      w: 'Divide each product\'s CM per unit by the amount of the constrained resource it uses, and fill demand from the highest ratio down.' },
    { t: 'relevant', q: 'Why is fixed manufacturing overhead usually ignored for a special order?',
      o: ['It\'s a sunk cost', 'It usually isn\'t affected by the order', 'Special orders have no overhead', 'It\'s always a common cost'], a: 1,
      w: 'If the fixed costs are the same whether you accept or not, they don\'t make a difference.' },
    { t: 'relevant', q: 'A company at full capacity accepts a special order. What extra cost must it count?',
      o: ['None', 'The opportunity cost of the regular sales it gives up', 'All fixed overhead', 'Depreciation'], a: 1,
      w: 'Without idle capacity, filling the order means giving up regular sales at normal prices, and that lost CM is a cost of the order.' },
    { t: 'relevant', q: 'In a make-or-buy decision, choose the option with…',
      o: ['The lowest total cost', 'The highest CM', 'The lowest variable cost per unit', 'The highest fixed cost avoided'], a: 0,
      w: 'Compare total cost to make with total cost to buy. Fixed costs that don\'t differ can be left out of both.' },

    /* ---------- ESG ---------- */
    { t: 'esg', q: 'ESG stands for…',
      o: ['Economic, social, governance', 'Environmental, social, governance', 'Environmental, sustainability, growth', 'Ethics, safety, governance'], a: 1,
      w: 'Environmental, social and governance, sometimes called "sustainability" issues.' },
    { t: 'esg', q: 'Data protection and privacy is which kind of ESG issue?',
      o: ['Environmental', 'Social', 'Governance'], a: 1,
      w: 'Social issues are about caring for people: product safety, data privacy, inclusion, workplace safety, fair wages.' },
    { t: 'esg', q: 'Executive compensation is which kind of ESG issue?',
      o: ['Environmental', 'Social', 'Governance'], a: 2,
      w: 'Governance is the standards for running a company: board diversity, bribery, executive pay, lobbying, political contributions, whistleblower protection.' },
    { t: 'esg', q: 'Waste management is which kind of ESG issue?',
      o: ['Environmental', 'Social', 'Governance'], a: 0,
      w: 'Environmental is caring for the planet: emissions, pollution, biodiversity, deforestation, waste.' },
    { t: 'esg', q: 'Whistleblower protection is which kind of ESG issue?',
      o: ['Environmental', 'Social', 'Governance'], a: 2,
      w: 'It\'s a standard for how the company is run, so it\'s governance.' },
    { t: 'esg', q: 'Fair wages for employees is which kind of ESG issue?',
      o: ['Environmental', 'Social', 'Governance'], a: 1,
      w: 'It\'s about caring for people, so it\'s social.' },
    { t: 'esg', q: 'Which is true about shareholders and stakeholders?',
      o: ['All stakeholders are shareholders', 'All shareholders are stakeholders, but not all stakeholders are shareholders', 'They mean the same thing', 'Employees can\'t be stakeholders'], a: 1,
      w: 'A shareholder owns stock, so they\'re impacted by the company. Employees, suppliers, customers and creditors are stakeholders without being owners.' },
    { t: 'esg', q: 'Financial materiality means…',
      o: ['The company\'s impact on the outside world ("inside-out")', 'ESG issues that have a financial impact on the company ("outside-in")', 'Any cost over $1 million', 'The cost of an ESG report'], a: 1,
      w: 'Outside issues (like water supply) affecting the company\'s finances.' },
    { t: 'esg', q: 'Impact materiality means…',
      o: ['The company\'s activities impacting stakeholders ("inside-out")', 'Outside issues impacting the company financially', 'How much an issue costs to fix', 'Only environmental issues'], a: 0,
      w: 'Example: a beverage company using up a community\'s water impacts the people who live there.' },
    { t: 'esg', q: 'For a bank, is water usage financially material?',
      o: ['Yes: every company needs water', 'No: water isn\'t a "make or break" financial issue for a bank', 'Only if the bank is large', 'Yes, but only impact material'], a: 1,
      w: 'Banks use water for restrooms and plants. For a beverage company, though, water is financially material.' },
    { t: 'esg', q: 'A beverage company uses most of a town\'s water. For the townspeople this is…',
      o: ['A positive externality', 'A negative externality', 'Not an externality', 'A governance issue'], a: 1,
      w: 'It\'s a harmful side effect on a third party not directly involved with the company.' },
    { t: 'esg', q: 'The company pays its bank loan on time. Is that an externality?',
      o: ['Yes, a positive one', 'Yes, a negative one', 'No: the bank is directly involved with the company', 'Only if the loan is large'], a: 2,
      w: 'Externalities affect third parties. The lender is directly involved, so it isn\'t one.' },
    { t: 'esg', q: 'Coca-Cola restores watersheds so there\'s more water after it builds a plant. That\'s…',
      o: ['A positive externality', 'A negative externality', 'Financial materiality only', 'A governance action'], a: 0,
      w: 'It\'s a side effect of its operations that helps community members, a third party.' },
    { t: 'esg', q: 'On a materiality assessment, the X axis shows importance to ___ and the Y axis shows importance to ___.',
      o: ['stakeholders; the company', 'the company; stakeholders', 'investors; the government', 'employees; customers'], a: 1,
      w: 'X = importance to the company (financial materiality). Y = importance to stakeholders (impact materiality).' },
    { t: 'esg', q: 'Which issues on a materiality assessment are the highest priority?',
      o: ['Bottom left', 'Top left', 'Bottom right', 'Top right'], a: 3,
      w: 'Top right = important to both the company and stakeholders.' },
    { t: 'esg', q: 'Chipotle puts solar panels on every restaurant roof. Which is the best description?',
      o: ['A governance issue', 'An action that benefits society and the environment by cutting emissions', 'A negative externality', 'Financial materiality only'], a: 1,
      w: 'It reduces the electricity it buys, which reduces greenhouse gas emissions.' }
  ];

  var SETS = {
    all: { name: 'Everything', filter: function () { return true; } },
    relevant: { name: 'Relevant costs (Ch. 7 + 11)', filter: function (q) { return q.t === 'relevant'; } },
    esg: { name: 'ESG', filter: function (q) { return q.t === 'esg'; } }
  };

  var KEY = 'acctQuiz-v1';
  var best = {};
  try { best = JSON.parse(localStorage.getItem(KEY)) || {}; } catch (e) { best = {}; }

  var setId = 'all', order = [], idx = 0, score = 0, missed = [];

  function shuffle(a) {
    for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; }
    return a;
  }

  function start(id, list) {
    setId = id;
    order = list || shuffle(Q.map(function (q, i) { return i; }).filter(function (i) { return SETS[id].filter(Q[i]); }));
    idx = 0; score = 0; missed = [];
    document.querySelectorAll('.qz-set').forEach(function (b) {
      b.classList.toggle('active', b.getAttribute('data-set') === id);
    });
    try { history.replaceState(null, '', '#' + id); } catch (e) {}
    draw();
  }

  function draw() {
    var box = $('qz-box');
    if (idx >= order.length) {
      var pct = Math.round(score / order.length * 100);
      if (!best[setId] || pct > best[setId]) { best[setId] = pct; try { localStorage.setItem(KEY, JSON.stringify(best)); } catch (e) {} }
      var h = '<p class="quiz-q"><b>You got ' + score + ' of ' + order.length + ' (' + pct + '%).</b></p>' +
        '<p class="tool-small">Your best on this set: ' + best[setId] + '%</p>';
      if (missed.length) h += '<button type="button" class="tool-btn" id="qz-retry">Redo the ' + missed.length + ' I missed</button>';
      h += '<button type="button" class="tool-btn tool-ghost" id="qz-again">Start this set over</button>';
      box.innerHTML = h;
      if ($('qz-retry')) $('qz-retry').addEventListener('click', function () { start(setId, shuffle(missed.slice())); });
      $('qz-again').addEventListener('click', function () { start(setId); });
      return;
    }
    var q = Q[order[idx]];
    var html = '<div class="quiz-count">' + SETS[setId].name + ' · question ' + (idx + 1) + ' of ' + order.length + '</div>' +
      '<div class="quiz-q">' + q.q + '</div>';
    q.o.forEach(function (o, i) { html += '<button type="button" class="quiz-opt" data-i="' + i + '">' + o + '</button>'; });
    box.innerHTML = html;
    box.querySelectorAll('.quiz-opt').forEach(function (b) {
      b.addEventListener('click', function () { answer(Number(b.getAttribute('data-i'))); });
    });
  }

  function answer(pickI) {
    var qi = order[idx], q = Q[qi], box = $('qz-box');
    box.querySelectorAll('.quiz-opt').forEach(function (b, i) {
      b.disabled = true;
      if (i === q.a) b.classList.add('right');
      if (i === pickI && pickI !== q.a) b.classList.add('wrong');
    });
    if (pickI === q.a) score++; else missed.push(qi);
    var why = document.createElement('div');
    why.className = 'quiz-why';
    why.innerHTML = '<b>' + (pickI === q.a ? 'Right.' : 'Not quite.') + '</b> ' + q.w;
    box.appendChild(why);
    var next = document.createElement('button');
    next.type = 'button'; next.className = 'tool-btn';
    next.textContent = idx + 1 < order.length ? 'Next question →' : 'See my score';
    next.addEventListener('click', function () { idx++; draw(); });
    box.appendChild(next);
    next.focus();
  }

  document.querySelectorAll('.qz-set').forEach(function (b) {
    b.addEventListener('click', function () { start(b.getAttribute('data-set')); });
  });
  var h = (location.hash || '').replace('#', '');
  start(SETS[h] ? h : 'all');
})();

/* =====================================================================
   plan.js  ·  ACCT 261 FINAL STUDY PLAN
   Author: Maverick Hallett (mhallett) · BMIS 235 HTML-4
   AI piece (made with Claude). What it does:
   - I enter the exam date and how long I can study each day.
   - It starts 7 days before the exam by default (I can change that) (my plan: start a week out instead
     of the two nights before) and spreads the study guide's 8 topics,
     one new topic at a time, and brings each topic back two days later
     for a quick review (spaced practice), so nothing gets crammed.
   - A short concept quiz every day, because conceptual questions are
     what I missed most. The last days are mixed, exam-style practice,
     and the last day is at least 3 hours.
   - Each task links straight to the drill or quiz it needs, and I can
     check tasks off. Everything saves in this browser only.
   ===================================================================== */
(function () {
  'use strict';
  function $(id) { return document.getElementById(id); }

  var TOPICS = [
    { id: 'segment', name: 'Segmented income statements (Ch. 7)', read: 'Ch. 7 and Lecture Notes #1', drill: 'drills.html#segment',
      listen: 'how to build a segmented income statement, traceable vs. common fixed costs, and why segment margin is the best gauge of a segment\'s long-run profitability' },
    { id: 'relevant', name: 'Relevant costs, sunk costs and depreciation', read: '"Differential Analysis" in Ch. 11', drill: 'quiz.html#relevant',
      listen: 'differential (relevant) costs, avoidable vs. sunk costs, and when depreciation is or isn\'t relevant to a business decision' },
    { id: 'keepdrop', name: 'Keep or drop', read: '"Keep or Drop Decisions" and Lecture Notes #1', drill: 'drills.html#keepdrop',
      listen: 'keep-or-drop decisions: comparing the contribution margin lost with the fixed costs avoided, and ignoring common and sunk costs' },
    { id: 'makebuy', name: 'Make or buy', read: '"Make or Buy" and Lecture Notes #2', drill: 'drills.html#makebuy',
      listen: 'make-or-buy decisions: total cost to make vs. total cost to buy, avoidable fixed costs, and opportunity costs' },
    { id: 'special', name: 'Special orders', read: '"Special Orders" and Lecture Notes #4', drill: 'drills.html#special',
      listen: 'special-order decisions: incremental revenue vs. incremental cost, idle capacity, and opportunity cost at full capacity' },
    { id: 'process', name: 'Sell or process further', read: '"Sell or Process Further" and Lecture Notes #4', drill: 'drills.html#process',
      listen: 'sell-or-process-further decisions: why joint costs are sunk at the split-off point and how to compare incremental revenue and cost' },
    { id: 'constrained', name: 'Constrained resources', read: '"Utilization of a Constrained Resource" and Lecture Notes #3', drill: 'drills.html#constrained',
      listen: 'using a constrained resource: ranking products by contribution margin per unit of the constrained resource' },
    { id: 'esg', name: 'ESG concepts', read: 'the ESG section (1–6)', drill: 'quiz.html#esg',
      listen: 'ESG: environmental, social and governance issues, stakeholders vs. shareholders, financial vs. impact materiality, externalities and materiality assessments' }
  ];
  function topic(id) { return TOPICS.filter(function (t) { return t.id === id; })[0]; }

  var KEY = 'acctPlan-v2';
  var S = { exam: '', mins: 90, done: {} };
  // how many days before the exam to start (7 by default; Zach suggested letting students change it)
  if (!S.lead) S.lead = 7;
  var LAST_DAY_MIN = 180; // the last day gets at least 3 hours
  try { var saved = JSON.parse(localStorage.getItem(KEY)); if (saved) S = saved; } catch (e) {}
  function save() { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch (e) {} }

  function dkey(d) { return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0'); }
  function parse(k) { var p = k.split('-'); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function addDays(d, n) { var x = new Date(d); x.setDate(x.getDate() + n); return x; }
  function today() { var n = new Date(); return new Date(n.getFullYear(), n.getMonth(), n.getDate()); }
  var DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];
  function pretty(d) { return DAYS[d.getDay()] + ' ' + (d.getMonth() + 1) + '/' + d.getDate(); }

  /* ---------- build the plan ---------- */
  function build() {
    var exam = parse(S.exam);
    if (Math.round((exam - today()) / 86400000) < 1) return { error: 'Pick an exam date after today.' };
    var t0 = addDays(exam, -S.lead);
    if (t0 < today()) t0 = today();
    var n = Math.round((exam - t0) / 86400000);   // study days before exam day

    var learnDays = n >= 10 ? 8 : Math.max(1, n - 2 >= 4 ? n - 2 : Math.ceil(n / 2));
    var perDay = Math.ceil(TOPICS.length / learnDays);
    var days = [];
    var learned = [];
    for (var i = 0; i < n; i++) {
      var date = addDays(t0, i);
      var tasks = [];
      var newTopics = TOPICS.slice(i * perDay, (i + 1) * perDay);
      if (i < learnDays && newTopics.length) {
        newTopics.forEach(function (t) {
          tasks.push({ kind: 'Learn', text: 'Read ' + t.read + ' on the study guide', topic: t.id });
          tasks.push({ kind: 'Practice', text: (t.drill.indexOf('quiz') === 0 ? 'Quiz: ' : 'Drill: ') + t.name +
            (t.drill.indexOf('quiz') === 0 ? ' until you score 90%+' : ' until you get 3 in a row right'), link: t.drill, topic: t.id });
          learned.push({ id: t.id, day: i });
        });
        if (newTopics.some(function (t) { return t.id !== 'relevant' && t.id !== 'esg'; })) {
          tasks.push({ kind: 'Concepts', text: 'Concept quiz: 8 questions, then read the reason on every miss', link: 'quiz.html#all' });
        }
        // spaced review: a topic learned 2 days ago comes back
        learned.filter(function (l) { return l.day === i - 2; }).forEach(function (l) {
          var t = topic(l.id);
          tasks.push({ kind: 'Review', text: 'One ' + t.name + ' problem, no notes', link: t.drill, topic: t.id });
        });
      } else {
        var left = n - i;
        if (left === 1) {
          tasks.push({ kind: 'Exam prep', text: 'Concept quiz: everything. Then redo the ones you missed until you get them all', link: 'quiz.html#all' });
          tasks.push({ kind: 'Exam prep', text: 'Reread the whole study guide, especially the parts behind the questions you missed', topic: 'all' });
          tasks.push({ kind: 'Exam prep', text: 'Mixed drills: 8 problems, exam style (no notes)', link: 'drills.html#mixed' });
          tasks.push({ kind: 'Exam prep', text: 'Redo 2 of your weakest drill type from "My record", then stop and sleep', link: 'drills.html' });
        } else {
          tasks.push({ kind: 'Mixed', text: 'Mixed drills: 6 problems, exam style (no notes)', link: 'drills.html#mixed' });
          tasks.push({ kind: 'Mixed', text: 'Check "My record" on the drills page and do 2 of your weakest type', link: 'drills.html' });
          tasks.push({ kind: 'Concepts', text: 'Concept quiz: everything, then redo the ones you missed', link: 'quiz.html#all' });
        }
      }
      days.push({ date: date, key: dkey(date), tasks: tasks });
    }
    return { days: days, exam: exam, n: n, crammed: perDay > 1 };
  }

  /* ---------- draw ---------- */
  function render() {
    $('pl-exam').value = S.exam;
    $('pl-mins').value = S.mins;
    $('pl-lead').value = S.lead;
    var out = $('pl-out');
    if (!S.exam) { out.innerHTML = '<p class="tool-empty">Enter your final exam date to build your plan.</p>'; $('pl-progress').textContent = ''; return; }
    var P = build();
    if (P.error) { out.innerHTML = '<p class="tool-warn">' + P.error + '</p>'; $('pl-progress').textContent = ''; return; }
    var total = 0, doneCount = 0, html = '';
    if (P.n < S.lead) html += '<p class="tool-warn">Only ' + P.n + ' day' + (P.n === 1 ? '' : 's') + ' left instead of ' + S.lead + ', so some days cover more than one topic. Start with today\'s list.</p>';
    else if (P.days[0].key !== dkey(today())) html += '<p class="tool-empty">Your plan starts ' + pretty(P.days[0].date) + ', ' + S.lead + ' days before the final.</p>';
    var tkey = dkey(today());
    P.days.forEach(function (d, di) {
      var last = di === P.days.length - 1;
      var dayMin = last ? Math.max(LAST_DAY_MIN, S.mins) : S.mins;
      var mins = Math.max(15, Math.round(dayMin / Math.max(1, d.tasks.length) / 5) * 5);
      html += '<div class="pl-day' + (d.key === tkey ? ' is-today' : '') + (last ? ' is-last' : '') + '"><h3>' + pretty(d.date) + (d.key === tkey ? ' · Today' : '') +
        ' <span class="tool-small">· ' + (dayMin / 60).toFixed(1).replace('.0', '') + ' hours' + (last ? ' (last day: go longer)' : '') + '</span></h3><ul>';
      d.tasks.forEach(function (t, i) {
        var id = S.exam + '|' + d.key + '|' + i;
        var done = !!S.done[id];
        total++; if (done) doneCount++;
        html += '<li class="' + (done ? 'done' : '') + '"><label><input type="checkbox" data-id="' + id + '"' + (done ? ' checked' : '') + '>' +
          '<span class="pl-kind k-' + t.kind.toLowerCase().replace(' ', '') + '">' + t.kind + '</span> ' + t.text +
          ' <span class="tool-small">~' + mins + ' min</span></label>' +
          (t.link ? ' <a href="' + t.link + '">Go →</a>' : '') + '</li>';
      });
      html += '</ul></div>';
    });
    html += '<div class="pl-day pl-exam"><h3>' + pretty(P.exam) + ' · Final exam</h3><p>Goal: 85% or higher.</p></div>';
    out.innerHTML = html;
    $('pl-progress').textContent = doneCount + ' of ' + total + ' tasks done';
    out.querySelectorAll('input[type=checkbox]').forEach(function (c) {
      c.addEventListener('change', function () {
        if (c.checked) S.done[c.getAttribute('data-id')] = true; else delete S.done[c.getAttribute('data-id')];
        save(); render();
      });
    });
  }

  $('pl-form').addEventListener('submit', function (e) {
    e.preventDefault();
    S.exam = $('pl-exam').value;
    S.mins = Math.max(15, Number($('pl-mins').value) || 90);
    S.lead = Math.min(21, Math.max(2, Math.round(Number($('pl-lead').value)) || 7));
    save(); render();
  });

  /* ---------- listen: NotebookLM prompt ---------- */
  var sel = $('ls-topic');
  sel.innerHTML = TOPICS.map(function (t) { return '<option value="' + t.id + '">' + t.name + '</option>'; }).join('');
  function prompt() {
    var t = topic(sel.value);
    $('ls-out').value = 'Upload my ACCT 261 final exam study guide as the source. Then make a short audio overview (about 6 minutes) ' +
      'for a college student studying for a managerial accounting final. Topic: ' + t.listen + '. Use only the rules in the study guide. ' +
      'Walk through one worked example with simple numbers, point out the most common trap students fall into, and end with ' +
      'three quick spoken practice questions and their answers.';
  }
  sel.addEventListener('change', prompt);
  $('ls-copy').addEventListener('click', function () {
    var box = $('ls-out');
    box.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) {}
    $('ls-msg').textContent = ok ? 'Copied. Paste it into NotebookLM.' : 'Select the text and copy it yourself.';
    if (navigator.clipboard) navigator.clipboard.writeText(box.value).then(function () { $('ls-msg').textContent = 'Copied. Paste it into NotebookLM.'; }, function () {});
  });
  prompt();
  render();
})();

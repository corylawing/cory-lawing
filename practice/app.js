import {
  ICONS,
  features,
  sections,
  extraTools,
  catalog,
  noPMS,
  sheet,
  isName,
  routeTitles,
  mailTitles,
  matches,
  routes,
} from './catalog.js';
import { pathways, specialties, teams, goals, recommend, exampleFor } from './workflows.js';
import { money, empty, fragment, decode, budget, range, timeframe, scenario, toolNames } from './model.js';
const $ = (q) => document.querySelector(q);
const icon = (k) =>
  '<svg class="i" viewBox="0 0 24 24" aria-hidden="true"><path d="' + ICONS[k] + '"/></svg>';
const esc = (s) =>
  String(s).replace(
    /[&<>"']/g,
    (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c],
  );
const booking = $('header a.call').href;
const book = (label = 'Book a free practice review') =>
  `<a class="primary" href="${booking}" target="_blank" rel="noopener noreferrer">${label} ${icon('arrow-right')}</a>`;
const goButton = (page, label, kind = 'link') =>
  `<button class="${kind}" data-go="${page}">${label}</button>`;
const profile = () =>
  `<div class="profile"><img src="../assets/img/cory.jpg" width="56" height="56" alt="Cory Lawing"><div><b>Cory Lawing</b><p>12+ years in sales, customer success and operations. I design and build the software, then train your team.</p></div></div>`;
const feature = (id) => features.find((f) => f.id === id);
const office = () => s.offices + (s.offices === 1 ? ' office' : ' offices');
const context = () =>
  [specialties[s.type], office(), s.team === 'Unsure' ? '' : s.team + ' people'].filter(Boolean).join(' · ');
const url = () => location.origin + location.pathname + fragment(s);
let s = empty(),
  page = 'start',
  demoStep = 0,
  role = 0,
  notice,
  amounts = {},
  search = '',
  group = '',
  mine = false,
  returnPage = 'start',
  sending = false;
const toggle = (array, item) => (array.includes(item) ? array.filter((i) => i !== item) : [...array, item]);
const say = (message) => {
  clearTimeout(notice);
  $('#status').textContent = message;
  notice = setTimeout(() => ($('#status').textContent = ''), 4500);
};
function track(event) {
  // No identifiers, form values or practice information. Optional first-party analytics hook.
  window.dispatchEvent(new CustomEvent('practice:step', { detail: { event } }));
}
function actionRow(data, title, detail, ic = 'arrow-right', mark = '') {
  return `<button class="choice" ${data}><span class="icon">${icon(ic)}</span><span>${title}${detail ? `<small>${detail}</small>` : ''}</span>${mark || icon('arrow-right')}</button>`;
}
function top(back, label, step = 0) {
  return `<div class="between trail">${goButton(back, icon('arrow-left') + ' ' + label)}${step ? `<small>Step ${step} of 4 <progress value="${step}" max="4"></progress></small>` : goButton('start', 'Start over')}</div>`;
}
function start() {
  return `<div class="hero"><div>
 <p class="eyebrow">Dental & orthodontic practices</p>
 <h1 tabindex="-1">Where does your practice <em>lose time?</em></h1>
 <p class="lead">See how I’d connect your software, automate follow-up and use AI to flag what needs attention.</p>
 <div class="startChoices"><div class="between"><b>What kind of practice do you run?</b><small>1 of 4</small></div>
 ${Object.entries(specialties)
   .map(([k, label], i) => actionRow('data-type="' + k + '"', label, '', ['target', 'heart', 'layers'][i]))
   .join('')}</div>
 <p class="fine trust">${icon('check-circle')} Get a sample workflow and a pilot budget. No email needed.</p><button class="link mobileLibrary" data-go="library">Explore workflows ${icon('arrow-right')}</button>
 </div>
 <div class="preview"><div class="exampleLabel"><span class="tiny">Try a practice workflow</span><span>Sample data</span></div><div id="demo">${demo()}</div><a class="openHub" target="_blank" rel="noopener noreferrer" href="hub/">Open Practice Hub ${icon('external')}</a></div></div>
 <div class="proof">${profile()}<div><p class="tiny">From my work in sales operations</p><b>8,667 hours saved annually across 120 sales reps</b><a href="../#demos" class="link">Explore my projects ${icon('arrow-right')}</a></div></div>
 <div class="invite"><div><h2>Have a workflow in mind?</h2><p>Bring one recurring problem to a free 30-minute call. We’ll check what your existing software can do first.</p></div>${book()}</div>`;
}
function demo() {
  const f = page === 'start' ? pathways.growth : exampleFor(s);
  const roles = ['Owner', 'Doctor', f.role];
  const status = ['Needs review', 'Ready to assign', 'Assigned', 'Completed'][demoStep];
  const handoff = demoStep === 2 && role !== 2;
  const action = handoff
    ? 'Open ' + f.person + '’s worklist'
    : [f.ask, 'Assign to ' + f.person, 'Complete as ' + f.person, 'Reset example'][demoStep];
  const compare = (label, num) =>
    `<div class="measure"><span>${label}</span><div><i style="width:${(100 * num) / Math.max(f.a, f.b)}%"></i></div><b>${num}</b></div>`;
  const sourceCheck = f.labels
    ? 'Check that both referral sources use the same time window and definition of a start.'
    : page === 'start' || s.goal === 'growth'
      ? 'Check the consult dates and make sure each patient is counted once.'
      : page === 'result' && s.goal === 'data'
        ? 'Compare the import log to the dates in the source system before drawing conclusions.'
        : 'Compare the latest queue with the source record before assigning work.';
  const series =
    f.labels || (page !== 'start' && s.goal === 'data' ? ['Last week', 'This week'] : ['Previous', 'Latest']);
  return `<section class="demo" aria-label="Interactive sample workflow">
 <div class="demoTop between"><b>${icon('layers')} Practice Hub</b><small>West office</small></div>
 <div class="roles" role="group" aria-label="View as">${roles.map((name, i) => `<button data-role="${i}" aria-pressed="${role === i}">${name}</button>`).join('')}</div>
 <div class="example" aria-live="polite">
 ${role !== 2 ? `<div class="kpi"><div class="between"><b>${f.metric}</b><span>${f.period}</span></div>${compare(series[0], f.a)}${compare(series[1], f.b)}</div>` : ''}
 ${role === 1 ? `<p class="answer"><b>For the doctor</b>${f.doctor}</p>` : ''}
 ${role === 2 ? `<p class="answer"><b>${f.person}’s worklist</b>${demoStep < 2 ? 'No assignment yet. The owner can review the numbers and send a task here.' : demoStep === 2 ? 'One assignment from the owner. Confirm the outcome to close the loop.' : 'No open items left in this example.'}</p>` : ''}
 ${
   demoStep === 1 || (demoStep === 2 && role === 0)
     ? `<div class="answer"><b>${icon('spark')} Sample AI answer</b>${f.answer}<small>${icon('database')} ${f.source}</small>
 <details><summary>How can I verify this?</summary><p>${sourceCheck} The assistant only sees approved summaries. Patient records stay in your practice software.</p></details></div>`
     : ''
 }
 <div class="work"><span class="icon">${icon(demoStep === 3 ? 'check-circle' : f.icon)}</span><div><b>${f.task}</b><small>${demoStep >= 2 ? f.person + ' · ' : ''}${status}</small></div></div>
 ${demoStep === 3 ? `<p class="success">${f.done}</p>` : ''}
 </div><button class="run" data-run>${icon(demoStep === 0 ? 'spark' : demoStep === 3 ? 'undo' : 'check')} ${action} ${icon('arrow-right')}</button>
 </section>`;
}
function sizePage() {
  return (
    top('start', 'Practice type', 2) +
    `<div class="split"><div><p class="eyebrow">${specialties[s.type]}</p><h1 tabindex="-1">Who needs to <em>work together?</em></h1><p class="lead">I’ll start with one office. If you have more, we’ll plan the rollout together.</p></div>
 <form id="size" class="panel"><div class="between"><label for="locations">How many offices?</label><div class="stepper"><button type="button" aria-label="Remove one office" data-shift="-1">−</button><input id="locations" type="number" min="1" max="99" inputmode="numeric" value="${s.offices}" required><button type="button" aria-label="Add one office" data-shift="1">+</button></div></div>
 <fieldset><legend>People across all offices</legend><div class="chips">${teams.map((n) => `<label><input type="radio" name="team" value="${n}" ${n === s.team ? 'checked' : ''}><span>${n}</span></label>`).join('')}</div></fieldset>
 <button class="primary">Choose a priority ${icon('arrow-right')}</button></form></div>`
  );
}
function focusPage() {
  return (
    top('size', 'Practice size', 3) +
    `<div class="split"><div><p class="eyebrow">${context()}</p><h1 tabindex="-1">What would you <em>improve first?</em></h1><p class="lead">Choose the outcome that would make the biggest difference to your team.</p></div><div class="choices">${goals(
      s.type,
    )
      .map((k) => actionRow('data-goal="' + k + '"', pathways[k].label, '', pathways[k].icon))
      .join('')}${goButton('library', 'I want to explore other workflows')}</div></div>`
  );
}
function issuePage() {
  const f = pathways[s.goal];
  return (
    top('focus', 'Your priority', 4) +
    `<div class="split"><div><p class="eyebrow">${f.label}</p><h1 tabindex="-1">${f.question.replace(/(\S+\s+\S+)$/, '<em>$1</em>')}</h1><p class="lead">Pick the closest match. We can check the cause together.</p></div><div class="choices">${f.issues.map(([label], i) => actionRow('data-issue="' + i + '"', label, '', f.icon)).join('')}</div></div>`
  );
}
function hubSection() {
  if (s.goal === 'growth' || s.goal === 'treatment') return '#consults';
  if (s.goal === 'team') return ['#schedule', '#chat', '#payroll', '#tasks'][s.issue] || '';
  return s.goal === 'data' ? '#production' : '';
}
function result() {
  const f = exampleFor(s),
    issue = f.issues[s.issue];
  const optional = s.picks.includes(f.next);
  const nextRequired = optional && recommend(s).includes(f.next);
  return (
    top('issue', 'Edit answers') +
    `<div class="hero"><div><p class="eyebrow">${context()}</p><h1 tabindex="-1">${f.title.replace(/(\S+\s+\S+)$/, '<em>$1</em>')}</h1>
 <p class="lead">${issue[2]}</p>
 <div class="callout"><p class="tiny">What I’d measure</p><p>${f.measure}</p></div>
 <div class="actions">${goButton('plan', 'See my pilot plan ' + icon('arrow-right'), 'primary')}${goButton('tools', 'Include my software')}</div>
 </div><div class="preview"><div class="exampleLabel"><span class="tiny">Try a related workflow</span><span>Sample data</span></div><div id="demo">${demo()}</div></div></div>
 <div class="discovery"><div><p class="eyebrow">One step further</p><h2>${f.surprise}</h2></div><div class="choices">
 ${nextRequired ? '<p class="trust">' + icon('check-circle') + ' Included in your recommendation</p>' : actionRow('data-pick="' + f.next + '"', feature(f.next).title, optional ? 'Included in your pilot' : 'Add to your pilot', feature(f.next).icon, icon(optional ? 'check' : 'plus'))}
 ${goButton('library', 'Browse all workflows ' + icon('arrow-right'))}</div></div>
 <div class="invite"><div><h2>See the whole practice at work</h2><p>Switch roles, fill a shift and check how each office is doing in Practice Hub.</p></div><a class="secondary" target="_blank" rel="noopener noreferrer" href="hub/${hubSection()}">Explore Practice Hub ${icon('external')}</a></div>
 ${review()}`
  );
}
function review() {
  return `<section class="review">${profile()}<h2>Bring one real workflow to our call.</h2><p>In 30 minutes, we’ll check what your software already handles, what’s worth changing and whether a custom build makes sense.</p>${book()}</section>`;
}
function plan() {
  const f = exampleFor(s),
    b = budget(s),
    selected = s.picks.map(feature);
  const direct = s.systems.map((x) => esc(x.name) + ' · ' + routeTitles[x.route]);
  const tools = [...direct, ...s.mail.map((k) => mailTitles[k]), ...toolNames(s)];
  const intended = f && recommend(s).every((id) => s.picks.includes(id));
  return (
    top(f ? 'result' : 'library', f ? 'Recommendation' : 'Workflows') +
    `
 <div class="brief"><div><p class="eyebrow">${context()}</p><h1 tabindex="-1">Your <em>pilot plan.</em></h1>
 <p class="lead">${intended ? f.issues[s.issue][2] : 'Walk through ' + esc(selected[0].title.toLowerCase()) + ' with the people who use it, then test the smallest useful change.'}</p>
 <div class="panel quote"><p class="tiny">One-office pilot · Estimated cost in USD</p>
 <div class="between"><strong>${range(b)}</strong><b>${timeframe(b)}</b></div>
 <p>${b ? 'You own the code, documentation and administrator access after final payment.' : 'I’ll check the requirements and agree on a smaller first scope before estimating.'}</p>
 ${s.offices > 1 ? `<p>Start in one of your ${s.offices} offices. We’ll price the remaining rollout separately after the pilot.</p>` : ''}
 <p>Three months of support included. Hosting, software, AI usage, vendor fees and later support are separate.</p>
 ${b ? `<details><summary>How I estimated this</summary><p>The range reflects the workflows below, shared setup, testing and training. ${b.additional ? b.additional + ' extra ' + (b.additional === 1 ? 'month' : 'months') + ' included for integration work. ' : ''}${b.uncertain ? 'Access is unconfirmed. I allowed up to an extra month for setup, assuming reports are available.' : 'There’s a half-month allowance for revisions.'} Vendor approval time is excluded. We’ll confirm access and a fixed fee before kickoff.</p></details>` : ''}
 </div>
 <div class="actions planActions"><button class="secondary" data-contact>${icon('send')} Send Cory my plan</button><button class="link" data-share>${icon('copy')} Copy plan link</button><button class="link" data-print>Print / PDF</button></div>
 <p class="fine shareNote">Links include your selections and tools. Only the PDF includes your completed financial scenario.</p><input hidden id="fallback" readonly aria-label="Plan link">
 </div>${review()}</div>
 <div class="details">
 <details open><summary>First phase · ${selected.length} ${selected.length === 1 ? 'workflow' : 'workflows'}</summary>
 ${selected.map((m) => `<article><b>${icon(m.icon)} ${m.title}</b><p>${m.action}</p></article>`).join('')}
 ${goButton('library', 'Edit workflows')}</details>
 ${b ? businessCase(b) : ''}
 <details><summary>Implementation & handover</summary>
 <article><b>01 · Check the current process</b><p>Walk through a recent example with the team. Test the simplest fix in your existing tools first. If that works, stop there.</p></article>
 <article><b>02 · Build and test together</b><p>Validate the source reports, agree on access by role and test a small pilot with the people doing the work. ${intended ? f.measure : ''}</p></article>
 <article><b>03 · Train and hand over</b><p>Practice the workflow, document exceptions and transfer access. I’ll support the team for three months after handover. ${s.offices > 1 ? 'Review the pilot before agreeing on each rollout group.' : ''}</p></article></details>
 <details><summary>Your software & data access</summary><p>${tools.join(' · ') || 'We’ll confirm your systems and available reports together.'}</p>
 <p>I’ll review vendor permissions and data handling before connecting anything. For AI, I propose read-only summaries with role limits, source checks and small-group suppression. Patient details stay in the practice system. Any write-back requires separate approval and testing.</p>
 ${goButton('tools', 'Edit software')}</details>
 </div><div class="invite"><div><h2>Is this worth building?</h2><p>Let’s check the assumptions together.</p></div>${book()}</div>`
  );
}
function field(key, label, opts = '') {
  return `<label>${label}<input type="number" step="0.01" min="0" max="10000000" inputmode="decimal" name="${key}" value="${amounts[key] ?? ''}" ${opts}></label>`;
}
function businessCase(b) {
  const growth = s.picks.some((id) => ['consult', 'pipeline', 'calls', 'referrals'].includes(id));
  return `<details id="economics" class="economics"><summary>What would justify the investment?</summary>
 <p>For a 12-month target after launch, this pilot needs <b>${money(Math.ceil(b.low / 12))}–${money(Math.ceil(b.high / 12))} per month</b> after running costs. Use this target to decide whether to test a smaller first step.</p>
 <form id="figures">
 <p>Use monthly figures for the pilot office only. Average the first 12 months of running costs, including any support after month three. Leave unknown benefits blank and count each saving once.</p>
 <div class="fields">
 ${field('fees', 'Average running costs incl. support ($/mo)', 'required')}
 ${field('other', 'Confirmed bills you can eliminate ($/mo)')}
 ${field('hours', 'Team hours freed per month')}
 ${field('paid', 'Of those, paid hours eliminated')}
 ${field('wage', 'Actual cost per paid hour ($)')}
 </div>
 ${
   growth
     ? `<fieldset><legend>Optional · additional starts</legend>
 <p>Test an assumption using your own figures. Use contribution after variable costs. Exclude costs already counted above.</p><div class="fields">
 ${field('consults', 'Monthly consults')}${field('baseline', 'Current acceptance (%)')}${field('points', 'Increase (percentage points)')}${field('margin', 'Contribution per extra start ($)')}${field('capacity', 'Extra starts you can handle per month')}</div>
 <p>Extra starts = consults × percentage point increase ÷ 100, capped at available capacity. Fractional starts represent a monthly average.</p></fieldset>`
     : ''
 }
 <div class="actions"><button class="primary">Check my scenario</button><button class="link" type="reset">Clear numbers</button></div>
 </form><div id="result" aria-live="polite"></div>
 <p class="fine">Monthly net = avoided bills + eliminated payroll + additional contribution − running costs. Remaining hours stay separate. This assumes steady volume from launch and excludes financing, taxes and transition costs. Refresh to clear these inputs.</p></details>`;
}
function showCase() {
  const b = budget(s),
    r = scenario(b, amounts);
  const capacityMessage =
    amounts.points && r.starts < (amounts.consults * amounts.points) / 100
      ? 'Available capacity limits the additional starts. '
      : '';
  const verdict =
    r.error ||
    (r.net >= r.high
      ? 'This scenario covers the full range in 12 months.'
      : r.net >= r.low
        ? 'This covers the low end. Verify the final scope first.'
        : 'Consider a smaller pilot or an existing tool first.');
  $('#result').innerHTML = r.error
    ? esc(r.error)
    : `<div class="callout"><b>${money(r.net)} net per month · ${+r.freed.toFixed(2)} hours available</b>
 <p>${capacityMessage}${r.starts ? +r.starts.toFixed(2) + (r.starts === 1 ? ' additional start' : ' additional starts') + ' per month assumed. ' : ''}${verdict} ${r.gap ? money(Math.ceil(r.gap)) + ' more per month would cover the high end.' : ''}</p></div>`;
}
function library() {
  return (
    top(returnPage === 'plan' && !s.picks.length ? 'start' : returnPage, 'Back') +
    `<p class="eyebrow">Workflow library</p><h1 tabindex="-1">What could you <em>simplify?</em></h1>
 <p class="lead">Explore ideas or select the work you’d like to discuss. ${goButton('start', 'Guide me instead')}</p>
 <div class="filters"><input type="search" id="search" aria-label="Search workflows" placeholder="Search workflows" value="${esc(search)}">
 <select aria-label="Filter by area" id="area"><option value="">All areas</option>${sections.map(([label], i) => `<option value="${i}" ${group === String(i) ? 'selected' : ''}>${label}</option>`).join('')}</select><button class="secondary" data-mine aria-pressed="${mine}">My picks</button></div>
 <div id="catalog">${results()}</div><div class="dock"><div class="wrap between"><span id="count" aria-live="polite">${s.picks.length} selected</span><button class="primary" data-go="plan" ${s.picks.length ? '' : 'disabled'}>See my pilot plan ${icon('arrow-right')}</button></div></div>`
  );
}
function results() {
  const found = features.filter(
    (m) =>
      (group === '' || String(m.group) === group) && (!mine || s.picks.includes(m.id)) && matches(m, search),
  );
  if (!found.length)
    return `<p>No matching workflows. <button data-clear class="link">Show everything</button></p>`;
  return (
    `<p class="fine" role="status">${found.length} ${found.length === 1 ? 'workflow' : 'workflows'}</p>` +
    sections
      .map(([title, ic], i) => {
        const rows = found.filter((f) => f.group === i);
        if (!rows.length) return '';
        return `<details class="category" ${group || search || mine ? 'open' : ''}><summary>${icon(ic)} ${title} (${rows.length})</summary>${rows.map((m) => `<article class="feature"><div><b>${m.title}</b><p>${m.value}</p><details><summary>See an example</summary><p>${m.before} ${m.after}</p></details></div><button class="square" data-pick="${m.id}" aria-label="Select ${esc(m.title)}" aria-pressed="${s.picks.includes(m.id)}">${icon(s.picks.includes(m.id) ? 'check' : 'plus')}</button></article>`).join('')}</details>`;
      })
      .join('')
  );
}
function choices(items, key, active) {
  return `<div class="chips">${Object.entries(items)
    .map(
      ([id, label]) =>
        `<button data-${key}="${esc(id)}" aria-pressed="${active.includes(id)}">${esc(label)}</button>`,
    )
    .join('')}</div>`;
}
function tools() {
  const systems = s.systems.map((x) => x.name);
  const all = [...new Set([...catalog, ...systems])];
  const ids = (names) => Object.fromEntries(names.map((x) => [x, x]));
  return (
    top(returnPage === 'plan' && !s.picks.length ? 'start' : returnPage, 'Back') +
    `<p class="eyebrow">Optional · Your tools</p><h1 tabindex="-1">What’s already <em>in place?</em></h1>
 <p class="lead">Keep the tools that work. Choose any systems you use and I’ll check what we can connect.</p><div class="details">
 <fieldset><legend>Appointments and records</legend>
 ${choices(ids([...new Set([...all.slice(0, 6), ...systems])]), 'system', systems)}
 <details id="more"><summary>Other systems</summary>${choices(ids(all.slice(6).filter((n) => !systems.includes(n))), 'system', systems)}
 <form id="addTool"><label>Software name only<input name="name" maxlength="41" required></label><button class="secondary">Add system</button></form></details>
 ${s.systems
   .map((x, i) =>
     x.name === noPMS
       ? ''
       : `<label class="source">${esc(x.name)} · How do you get reports?<select data-route="${i}">${Object.entries(
           routeTitles,
         )
           .map(([k, label]) => `<option value="${k}" ${x.route === k ? 'selected' : ''}>${label}</option>`)
           .join('')}</select><small>${routes[x.route][1]}</small></label>`,
   )
   .join('')}</fieldset>
 <details><summary>Team email and sign-in</summary>${choices(mailTitles, 'mail', s.mail)}</details>
 <details><summary>Other tools you use</summary>${extraTools.map(([label, names], i) => `<fieldset><legend>${label}</legend>${choices(Object.fromEntries(names.map((n, j) => [i + '-' + j, n])), 'extra', s.extras)}</fieldset>`).join('')}</details>
 </div><div class="dock"><div class="wrap between">${goButton('library', 'Edit scope')}${goButton('plan', 'See my pilot plan', 'primary')}</div></div>`
  );
}
const views = { start, size: sizePage, focus: focusPage, issue: issuePage, result, plan, library, tools };
function render() {
  $('#main').innerHTML = views[page]();
  document.title = $('h1').textContent + ' | Cory Lawing';
  document.body.dataset.page = page;
  $('nav button').hidden = page === 'library';
  if (page === 'plan' && Object.keys(amounts).length && $('#figures')) {
    $('#economics').open = true;
    showCase();
  }
}
function remember(replace = true) {
  const hash = page === 'plan' ? fragment(s) : page === 'start' ? '' : '#' + page;
  history[replace ? 'replaceState' : 'pushState']({ s, page, returnPage }, '', location.pathname + hash);
}
function go(next, replace = false) {
  if (next === 'plan' && !s.picks.length) {
    say('Select a workflow to build a plan.');
    return;
  }

  if (next === 'result' && !s.picks.length) {
    s.picks = recommend(s);
    say('Restored the suggested workflows.');
  }
  if (['library', 'tools'].includes(next) && page !== next) {
    if (!['library', 'tools'].includes(page)) returnPage = page;
    search = '';
    group = '';
    mine = false;
  }
  if (next === 'start') {
    s = empty();
    amounts = {};
    $('#inquiry').reset();
  }
  page = next;
  role = demoStep = 0;
  remember(replace);
  render();
  window.scrollTo(0, 0);
  $('h1').focus({ preventScroll: true });
  track(page);
}
function restore() {
  document.querySelectorAll('dialog[open]').forEach((d) => d.close());
  const planState = decode(location.hash),
    saved = history.state;
  if (planState) {
    s = planState;
    page = 'plan';
  } else if (saved?.s && Object.hasOwn(views, saved.page) && saved.page !== 'plan') {
    s = saved.s;
    page = saved.page;
    returnPage = saved.returnPage;
  } else {
    s = empty();
    page = ['#features', '#library'].includes(location.hash) ? 'library' : 'start';
    if (location.hash.startsWith('#plan')) say('This plan link is incomplete. Start a new review.');
  }
  amounts = {};
  role = demoStep = 0;
  search = group = '';
  mine = false;
  render();
}
function updatePicks(id) {
  if (id === 'writeback' && s.systems.some((x) => x.name === noPMS)) {
    say('Select compatible practice software first.');
    return;
  }
  if (s.picks.length === 1 && s.picks.includes(id) && page === 'result') {
    say('Choose another workflow in the library first.');
    return;
  }
  amounts = {};
  s.picks = toggle(s.picks, id);
  remember();
  if (page === 'library') {
    const button = $('[data-pick="' + id + '"]');
    if (returnPage === 'plan')
      $('.trail .link').dataset.go = s.picks.length ? 'plan' : exampleFor(s) ? 'result' : 'start';
    if (mine) {
      $('#catalog').innerHTML = results();
      $('[data-mine]').focus({ preventScroll: true });
    } else {
      button.setAttribute('aria-pressed', s.picks.includes(id));
      button.innerHTML = icon(s.picks.includes(id) ? 'check' : 'plus');
    }
    $('#count').textContent = s.picks.length + ' selected';
    $('.dock .primary').disabled = !s.picks.length;
  } else {
    render();
    ($('[data-pick="' + id + '"]') || $('.discovery button')).focus({ preventScroll: true });
  }
}
function setSystem(name) {
  const found = s.systems.some((x) => x.name === name);
  if (found) s.systems = s.systems.filter((x) => x.name !== name);
  else {
    if (name === noPMS && s.picks.includes('writeback')) {
      if (s.picks.length === 1) {
        say('Choose a different workflow before removing the connection.');
        return;
      }
      s.picks = s.picks.filter((k) => k !== 'writeback');
      say('Removed the two-way update because it requires practice software.');
    }
    s.systems = name === noPMS ? [] : s.systems.filter((x) => x.name !== noPMS);
    s.systems.push({ name, route: name === noPMS ? 'manual' : name === sheet ? 'file' : 'unknown' });
  }
  amounts = {};
  remember();
  render();
  const target = [...document.querySelectorAll('[data-system]')].find((x) => x.dataset.system === name);
  (target?.getClientRects().length ? target : $('#more summary')).focus({ preventScroll: true });
}
document.addEventListener('click', async (e) => {
  const b = e.target.closest('button');
  if (e.target.closest('a')?.href === booking) track('booking-open');
  if (!b || b.disabled) return;
  const d = b.dataset;
  if (d.go) {
    if (d.go !== page) go(d.go);
    return;
  }
  if (d.type) {
    if (s.type !== d.type) {
      s = { ...empty(), type: d.type };
      amounts = {};
    }
    go('size');
    return;
  }
  if (d.goal) {
    if (s.goal !== d.goal) {
      s.goal = d.goal;
      s.issue = null;
      s.picks = [];
      amounts = {};
    }
    go('issue');
    return;
  }
  if ('issue' in d) {
    if (s.issue !== +d.issue || !s.picks.length) {
      s.issue = +d.issue;
      s.picks = recommend(s);
      amounts = {};
    }
    go('result');
    return;
  }
  if (d.shift) {
    const el = $('#locations');
    el.value = Math.min(99, Math.max(1, Number(el.value) + Number(d.shift)));
    return;
  }
  if ('role' in d || 'run' in d) {
    if ('role' in d) role = +d.role;
    else if (demoStep === 2 && role !== 2) role = 2;
    else {
      demoStep = (demoStep + 1) % 4;
      role = demoStep === 2 ? 2 : 0;
      track('demo-' + demoStep);
    }
    $('#demo').innerHTML = demo();
    $('#demo ' + ('role' in d ? '[aria-pressed="true"]' : '[data-run]')).focus({ preventScroll: true });
    return;
  }
  if (d.pick) {
    updatePicks(d.pick);
    return;
  }
  if ('mine' in d || 'clear' in d) {
    mine = 'clear' in d ? false : !mine;
    search = group = '';
    render();
    $('[data-mine]').focus();
    return;
  }
  if (d.system) {
    setSystem(d.system);
    return;
  }
  if (d.mail || d.extra) {
    const key = d.mail ? 'mail' : 'extras',
      item = d.mail || d.extra;
    s[key] =
      item === 'none' && !s.mail.includes(item) ? ['none'] : toggle(s[key], item).filter((k) => k !== 'none');
    for (const btn of document.querySelectorAll(d.mail ? '[data-mail]' : '[data-extra]'))
      btn.setAttribute('aria-pressed', s[key].includes(btn.dataset.mail || btn.dataset.extra));
    amounts = {};
    remember();
    return;
  }
  if ('share' in d) {
    try {
      await navigator.clipboard.writeText(url());
      say('Plan link copied. Financial inputs excluded.');
    } catch {
      const input = $('#fallback');
      input.hidden = false;
      input.value = url();
      input.select();
    }
  }
  if ('print' in d) window.print();
  if ('contact' in d) {
    $('#summary').textContent = context() + ' · ' + range(budget(s));
    $('#sent').textContent = '';
    $('#contact').showModal();
    track('inquiry-open');
  }
  if ('privacy' in d) $('#privacy').showModal();
  if ('close' in d) b.closest('dialog').close();
});
document.addEventListener('input', (e) => {
  if (e.target.id === 'search') {
    search = e.target.value;
    $('#catalog').innerHTML = results();
  }
  if (e.target.closest('#figures')) {
    $('#result').textContent = '';
    amounts = {};
  }
});
document.addEventListener('change', (e) => {
  if (e.target.id === 'area') {
    group = e.target.value;
    $('#catalog').innerHTML = results();
  }
  if (e.target.dataset.route !== undefined) {
    const route = e.target.value;
    s.systems[+e.target.dataset.route].route = route;
    e.target.nextElementSibling.textContent = routes[route][1];
    amounts = {};
    remember();
  }
});
document.addEventListener('reset', (e) => {
  if (e.target.id === 'figures') {
    e.preventDefault();
    amounts = {};
    e.target.querySelectorAll('input').forEach((x) => (x.value = ''));
    $('#result').textContent = '';
  }
});
function message() {
  const b = budget(s),
    flow = exampleFor(s);
  return [
    context(),
    flow && flow.label,
    flow?.issues[s.issue]?.[0],
    s.picks.map((id) => feature(id).title).join(', '),
    ...s.systems.map((x) => x.name + ' · ' + routeTitles[x.route]),
    ...s.mail.map((k) => mailTitles[k]),
    ...toolNames(s),
    'Indicative pilot · ' + range(b) + ' · ' + timeframe(b),
    url(),
  ]
    .filter(Boolean)
    .join('\n');
}
$('#contact').addEventListener('cancel', (e) => {
  if (sending) e.preventDefault();
});
document.addEventListener('submit', async (e) => {
  e.preventDefault();
  const form = e.target,
    data = new FormData(form);
  if (form.id === 'size') {
    const team = data.get('team'),
      offices = Number($('#locations').value);
    if (s.team !== team || s.offices !== offices) {
      amounts = {};
      s.issue = null;
      s.picks = [];
    }
    s.team = team;
    s.offices = offices;
    go('focus');
    return;
  }
  if (form.id === 'figures') {
    amounts = Object.fromEntries([...data].filter(([, v]) => v !== '').map(([k, v]) => [k, Number(v)]));
    showCase();
    $('#result').scrollIntoView({ block: 'nearest' });
    return;
  }
  if (form.id === 'addTool') {
    const name = data.get('name').trim();
    if (!isName(name)) {
      say('Use a software name of up to 41 characters.');
      return;
    }
    if (s.systems.some((x) => x.name.toLowerCase() === name.toLowerCase())) {
      say('Already selected');
      return;
    }
    setSystem(catalog.find((x) => x.toLowerCase() === name.toLowerCase()) || name);
    return;
  }
  if (form.id !== 'inquiry' || sending || data.get('botcheck')) return;
  const msg = $('#sent'),
    name = data.get('name').trim();
  if (!name) {
    msg.textContent = 'Please enter your name.';
    return;
  }
  const controller = new AbortController(),
    timer = setTimeout(() => controller.abort(), 15000);
  sending = true;
  form.querySelectorAll('button').forEach((x) => (x.disabled = true));
  msg.textContent = 'Sending…';
  try {
    const result = await fetch('https://api.web3forms.com/submit', {
      signal: controller.signal,
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
      body: JSON.stringify({
        access_key: '59ba68c1-4fa5-42d8-bdcb-5ec79796e2cb',
        name,
        email: data.get('email'),
        subject: 'Practice workflow review from Cory Lawing’s website',
        message: [data.get('practice'), message(), data.get('note')].join('\n'),
      }),
    });
    if (!result.ok || !(await result.json()).success) throw Error();
    form.reset();
    $('#contact').close();
    say('Plan sent to Cory.');
    track('inquiry-sent');
  } catch {
    msg.innerHTML =
      'Delivery unconfirmed. Try again or <a href="mailto:corylawing@gmail.com">email Cory</a>.';
  } finally {
    clearTimeout(timer);
    sending = false;
    form.querySelectorAll('button').forEach((x) => (x.disabled = false));
  }
});
let printState = [];
window.addEventListener('beforeprint', () => {
  printState = [...document.querySelectorAll('main details:not([open])')];
  if (page === 'plan') printState.forEach((x) => (x.open = true));
});
window.addEventListener('afterprint', () => printState.forEach((x) => (x.open = false)));
window.addEventListener('popstate', restore);
restore();

import { ICONS } from '../catalog.js';
import { roles, seed, visible, pending, open, issues, totals, act, messages } from './data.js';
const $ = (q) => document.querySelector(q);
const icon = (k) => '<svg aria-hidden="true" viewBox="0 0 24 24"><path d="' + ICONS[k] + '"/></svg>';
const esc = (s) =>
  s.replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
const usd = (n) => '$' + n.toLocaleString('en-US');
const count = (n, label) => n + ' ' + label + (n === 1 ? '' : 's');
const logo = '<span class="logo">' + icon('layers') + 'Practice Hub</span>';
const pages = {
  home: ['Command Center', 'home'],
  consults: ['Consults', 'phone'],
  tasks: ['Tasks', 'check-circle'],
  schedule: ['Schedule', 'calendar'],
  production: ['Production', 'chart'],
  payroll: ['Payroll', 'receipt'],
  chat: ['Team chat', 'message'],
  more: ['More', 'grid'],
};
const extra = [
  ['documents', 'Documents'],
  ['team', 'Team directory'],
  ['marketing', 'Marketing'],
  ['monthly', 'Monthly report'],
  ['insights', 'OrthoFi insights'],
  ['academy', 'Academy'],
  ['admin', 'Administration'],
];
let offices = seed(),
  role = 'owner',
  filter = '',
  timer;
const person = () => roles[role];
const allowed = () => visible(offices, role);
const selected = () => allowed().filter((o) => !filter || o.id === filter);
const current = () => (person().areas.includes(location.hash.slice(1)) ? location.hash.slice(1) : 'home');
const sheet = $('#sheet');
const link = (id, label, cls = '') => `<a class="${cls}" href="#${id}">${label}</a>`;
const button = (data, label, cls = 'soft') => `<button class="${cls}" ${data}>${label}</button>`;
const op = (o, action, label, i = 0, cls = 'soft') =>
  button(`data-action="${action}" data-office="${o.id}" data-index="${i}"`, label, cls);
const pill = (text, mood = '') => `<span class="pill ${mood}">${text}</span>`;
const row = (ic, title, note, cta = '', tone = '') =>
  `<div class="row"><span class="symbol ${tone}">${icon(ic)}</span><div class="copy"><b>${title}</b><small>${note}</small></div>${cta}</div>`;
const card = (title, body, aside = '') =>
  `<section class="card"><div class="head"><h2>${title}</h2>${aside}</div>${body}</section>`;
function nav(id, compact = false) {
  const [label, ic] = pages[id];
  return `<a href="#${id}" ${current() === id ? 'aria-current="page"' : ''}>${icon(ic)}${compact && id === 'home' ? 'Today' : label}</a>`;
}
function chrome() {
  $('#rail').innerHTML =
    logo +
    '<nav aria-label="Practice Hub">' +
    person()
      .areas.map((k) => nav(k))
      .join('') +
    '</nav><div class="railEnd">' +
    button('data-reset', icon('refresh') + 'Reset demo', 'plain') +
    '<a href="../">' +
    icon('arrow-left') +
    'Practice review</a></div>';
  $('#dock').innerHTML = ['home', 'consults', 'tasks', 'schedule', 'more'].map((k) => nav(k, true)).join('');
  $('#top').innerHTML =
    `<div class="identity">${logo}<span class="sample">Interactive demo</span><span class="hint">Sample data</span></div><div class="tools">${allowed().length > 1 ? button('data-filter', icon('pin') + (filter ? selected()[0].name : 'All offices') + icon('chevron-down'), 'picker') : ''}${button('data-roles', icon('user') + person().title + icon('chevron-down'), 'picker')}</div>`;
}
const stat = (key, title, value, subtitle, tone = '') =>
  link(
    key,
    `<div class="cap">${icon(pages[key][1])}${title}</div><strong>${value}</strong><small>${subtitle}</small>`,
    'stat ' + tone,
  );
function summary(list) {
  const v = totals(list);
  return `<div class="stats">
 ${stat('consults', 'Callbacks', v.calls, 'Due today', v.calls ? 'attention' : '')}
 ${stat('tasks', 'Open tasks', v.tasks, 'Across your team')}
 ${stat('schedule', 'Shift gaps', v.shifts, v.shifts ? 'Coverage needed' : 'All covered', v.shifts ? 'urgent' : '')}
 ${person().areas.includes('production') ? stat('production', 'Production', usd(v.production), 'of ' + usd(v.target) + ' this month') : stat('consults', 'Starts', v.starts, 'From ' + v.consults + ' consults')}
 </div>`;
}
function shift(o) {
  return row(
    'calendar',
    'Room 3 needs coverage',
    o.name + ' · Chairside assistant · 8 am – 4 pm',
    op(o, 'review', 'Find cover'),
    'urgent',
  );
}
function call(o) {
  return row(
    'phone',
    count(pending(o), 'patient') + ' to call',
    o.name + ' · ' + (o.assigned ? 'Assigned to ' + o.coordinator : 'After a consult'),
    o.assigned
      ? button('data-open="consults" data-office="' + o.id + '"', 'View list')
      : op(o, 'assign', role === 'coordinator' ? 'Assign to me' : 'Assign to ' + o.coordinator),
    'attention',
  );
}
function payroll(o) {
  return row(
    'clock',
    o.corrections.length ? count(o.corrections.length, 'missing clock-out') : 'Time sheet ready',
    o.name + ' · ' + o.lead,
    button('data-open="payroll" data-office="' + o.id + '"', 'Review'),
  );
}
function home(list) {
  const items = [
    ...list.filter((o) => !o.assistant).map(shift),
    ...list.filter(pending).map(call),
    ...list.filter((o) => person().areas.includes('payroll') && !o.approved).map(payroll),
  ];
  const needs =
    items.join('') ||
    row(
      'check-circle',
      'Coverage and callbacks are clear',
      list.some(open) ? 'Check your remaining team tasks.' : 'No remaining tasks.',
    );
  const officeCards = [...list]
    .sort((a, b) => issues(b, role) - issues(a, role))
    .map((o) => {
      const tone = !o.assistant ? 'urgent' : issues(o, role) ? 'attention' : 'good';
      return `<button class="office ${tone}" data-details="${o.id}"><span class="head"><b>${o.name}</b>${pill(!o.assistant ? 'Shift gap' : issues(o, role) ? 'Review' : 'On track', tone)}</span>
 <small>${o.doctor} · ${o.lead}, office lead</small>
 <span class="pair">Calls due <b>${pending(o)}</b></span><span class="pair">Open tasks <b>${open(o)}</b></span><span class="pair">Treatment starts <b>${o.starts}</b></span>
 <span class="head more">Open office ${icon('arrow-right')}</span></button>`;
    })
    .join('');
  const today = new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' });
  const titles = {
    owner: 'Command Center',
    doctor: 'Clinical overview',
    manager: 'Office overview',
    coordinator: 'My worklist',
  };
  return `<section class="banner"><div><small>${today}</small><h1 tabindex="-1">${titles[role]}</h1>
 <p>${person().name} · ${list.length === 1 ? list[0].name : count(list.length, 'office')} · ${items.length ? count(items.length, 'item') + ' to review' : 'Morning review complete'}</p></div>
 ${button('data-ask', icon('spark') + 'Ask Practice Hub', 'light')}</section>
 ${summary(list)}
 <div class="dual">${card('Needs you today', needs, pill(items.length + ' to review'))}
 ${card('Team tasks', taskRows(list, true), link('tasks', 'View all ' + icon('chevron'), 'more'))}</div>
 <div class="head sectionTitle"><h2>${list.length === 1 ? 'Your office' : 'Across offices'}</h2>${filter && allowed().length > 1 ? button('data-scope=""', 'Show all', 'plain') : ''}</div><div class="locations">${officeCards}</div>`;
}
function taskRows(list, short = false) {
  let rows = list.flatMap((o) => o.tasks.map((t, i) => ({ t, o, i }))).filter(({ t }) => !short || !t.done);
  if (short) rows = rows.slice(0, 3);
  return (
    rows
      .map(
        ({ t, o, i }) =>
          `<button class="task ${t.done ? 'done' : ''}" data-office="${o.id}" data-action="check" data-index="${i}" aria-pressed="${t.done}"><span>${t.done ? icon('check') : ''}</span><span><b>${esc(t.title)}</b><small>${o.name} · ${t.owner}</small></span></button>`,
      )
      .join('') || '<p class="empty">No open tasks in this view.</p>'
  );
}
function officeView(o, id) {
  const c = pending(o);
  if (id === 'consults')
    return card(
      o.name,
      `<p class="sub">${o.consults} consults · ${o.starts} starts this month · ${o.previous} by this date last month</p>` +
        (c && !o.assigned ? call(o) : '') +
        (o.calls
          .map((x, i) =>
            row(
              'phone',
              x.label,
              o.assigned ? o.coordinator : 'Consult follow-up',
              x.status === 'Due today'
                ? `<div class="buttons">${op(o, 'book', 'Booked', i)}${op(o, 'later', 'Call tomorrow', i)}</div>`
                : pill(x.status, 'good'),
            ),
          )
          .join('') || '<p>No callbacks due.</p>'),
      pill(c + ' due', c ? 'attention' : 'good'),
    );
  if (id === 'schedule')
    return card(
      o.name,
      row(
        'user',
        o.doctor,
        'Doctor · ' + (o.id === 'west' ? '8 am – noon' : o.id === 'lake' ? '1 pm – 5 pm' : '8 am – 5 pm'),
      ) +
        row('phone', o.coordinator, 'Treatment coordinator · 8 am – 4 pm') +
        (o.assistant
          ? row(
              'check-circle',
              o.assistant,
              'Room 3 · Chairside assistant · 8 am – 4 pm',
              pill('Covered', 'good'),
            )
          : shift(o)),
    );
  if (id === 'production') {
    const n = o.production;
    return card(
      o.name,
      `<div class="head numbers"><strong>${usd(n)}</strong><small>Goal ${usd(o.target)}</small></div><progress aria-label="${o.name} production against goal" max="${o.target}" value="${Math.min(n, o.target)}"></progress>` +
        row(
          'trend',
          n === o.target
            ? 'Goal reached'
            : n > o.target
              ? usd(n - o.target) + ' over goal'
              : usd(o.target - n) + ' to goal',
          o.starts + ' starts from ' + o.consults + ' consults',
          role === 'owner' || role === 'manager' ? op(o, 'entry', 'Add production') : '',
        ),
      pill('This month'),
    );
  }
  if (id === 'payroll')
    return card(
      o.name,
      row(
        'clock',
        o.corrections.length ? count(o.corrections.length, 'missing clock-out') : 'All hours checked',
        o.lead + ' · Office lead',
        o.approved
          ? pill('Approved', 'good')
          : o.corrections.length
            ? ''
            : op(o, 'approve', 'Approve time sheet'),
      ) +
        o.corrections
          .map((detail, i) =>
            row('user', detail, 'Proposed clock-out from staff', op(o, 'correct', 'Confirm time', i)),
          )
          .join(''),
    );
  if (id === 'chat')
    return card(
      o.name,
      (messages(o, role)
        .map((x) =>
          row(
            'message',
            x.author,
            esc(x.text),
            !x.request
              ? ''
              : x.task
                ? link('tasks', x.task.done ? 'Completed' : 'Assigned to ' + x.task.owner, 'soft')
                : op(o, 'task', 'Create task', o.chat.indexOf(x)),
          ),
        )
        .join('') || '<p>No updates yet.</p>') +
        `<form data-compose="${o.id}"><label>Sample message<input name="text" required maxlength="160" placeholder="Leave out patient information"></label><button class="solid">Post in demo</button></form>`,
    );
}
function more() {
  return (
    card(
      'Practice tools',
      `<div class="tiles">${person()
        .areas.filter((k) => k !== 'more')
        .map((k) => nav(k))
        .join('')}${button('data-reset', icon('refresh') + 'Reset demo', 'plain')}</div>`,
    ) +
    card(
      'Explore the full demo',
      `<p class="sub">These tools open in a separate sample practice. Changes made here stay in this tab.</p><div class="tiles"><a href="https://corylawing.github.io/practice-hub-mockup/" target="_blank" rel="noreferrer">Full Practice Hub ${icon('external')}</a>${extra
        .filter(([k]) => role === 'owner' || ['documents', 'team', 'academy'].includes(k))
        .map(
          ([k, label]) =>
            `<a href="https://corylawing.github.io/practice-hub-mockup/demo/${k}.html" target="_blank" rel="noreferrer">${label} ${icon('external')}</a>`,
        )
        .join('')}</div>`,
    )
  );
}
function render(navigate = false) {
  const id = current(),
    list = selected();
  if (location.hash && location.hash !== '#' + id) history.replaceState(null, '', '#' + id);
  chrome();
  document.title = pages[id][0] + ' · Practice Hub demo';
  const content =
    id === 'home'
      ? ''
      : id === 'tasks'
        ? card('Team worklist', taskRows(list), button('data-create', icon('plus') + 'New task'))
        : id === 'more'
          ? more()
          : list.map((o) => officeView(o, id)).join('');
  $('#page').innerHTML =
    id === 'home'
      ? home(list)
      : `<section class="banner"><div><small>${list.length === 1 ? list[0].name : 'All offices'} · Sample data</small><h1 tabindex="-1">${pages[id][0]}</h1></div>${link('home', icon('arrow-left') + 'Overview', 'light')}</section><div class="stack">${content}</div>`;
  if (navigate) {
    window.scrollTo(0, 0);
    $('h1').focus({ preventScroll: true });
    $('#notice').textContent = '';
  }
}
function modal(title, body) {
  sheet.innerHTML = `<div class="head"><h2 id="heading">${title}</h2><button class="plain" data-close aria-label="Close">${icon('x')}</button></div>${body}`;
  if (!sheet.open) sheet.showModal();
}
function inform(text) {
  clearTimeout(timer);
  $('#notice').textContent = text;
  timer = setTimeout(() => ($('#notice').textContent = ''), 2500);
}
function choose(field, choices, chosen) {
  return choices
    .map(([k, label]) =>
      button('data-' + field + '="' + k + '"', label + icon(chosen === k ? 'check' : 'chevron'), 'option'),
    )
    .join('');
}
function ask(question) {
  const list = selected();
  const prompts = ['Where should I send help?', 'Where are starts down?', 'Can I see patient records?'];
  let answer = '';
  if (question === 0) {
    const changes = list
      .filter((o) => !o.assistant)
      .map((o) => o.name + ' needs coverage for Room 3. ' + o.backup + ' is available.');
    const most = [...list].sort((a, b) => pending(b) - pending(a))[0];
    answer =
      (changes.join(' ') || 'All shifts are covered.') +
      ' ' +
      (pending(most)
        ? 'Review ' + count(pending(most), 'callback') + ' at ' + most.name + ' next.'
        : 'All due calls have an outcome.') +
      '<small>Schedule and consult tracker · Today</small>';
  }
  if (question === 1) {
    const falling = list.filter((o) => o.starts < o.previous);
    answer =
      (falling
        .map(
          (o) =>
            o.name +
            ' fell from ' +
            o.previous +
            ' starts to ' +
            o.starts +
            '. ' +
            (pending(o)
              ? 'Check ' + count(pending(o), 'outstanding callback') + ' before drawing conclusions.'
              : 'Today’s calls are up to date.'),
        )
        .join(' ') || 'No office in this view had a decline.') +
      '<small>Consult tracker · Same period last month</small>';
  }
  if (question === 2) answer = 'No. This demo uses made-up counts and has no access to patient records.';
  if (sheet.open) {
    $('#answer').innerHTML = answer;
    return;
  }
  modal(
    'Ask Practice Hub',
    '<p class="sub">Sample answers based on the offices in view.</p>' +
      prompts.map((q, i) => button('data-question="' + i + '"', q + icon('chevron'), 'option')).join('') +
      '<div id="answer" class="response" role="status"></div>',
  );
}
function taskForm() {
  modal(
    'New task',
    `<form id="task"><label>Task<input name="text" placeholder="Use sample details only" required maxlength="90"></label>
 <fieldset><legend>Assign to an office lead</legend>${selected()
   .map(
     (o, i) =>
       `<label class="radio"><input type="radio" name="office" value="${o.id}" ${i ? '' : 'checked'}>${o.name} · ${o.lead}</label>`,
   )
   .join('')}</fieldset>
 <button class="solid">Add task</button></form>`,
  );
}
function navigate(id) {
  sheet.close();
  if (current() === id) render(true);
  else location.hash = id;
}
document.addEventListener('click', (e) => {
  const b = e.target.closest('button');
  if (!b) return;
  const d = b.dataset;
  if ('close' in d) return sheet.close();
  if ('roles' in d)
    return modal(
      'View as',
      choose(
        'role',
        Object.entries(roles).map(([k, p]) => [k, p.title + ' · ' + p.name]),
        role,
      ),
    );
  if (d.role) {
    role = d.role;
    filter = '';
    navigate('home');
    return;
  }
  if ('filter' in d)
    return modal(
      'Choose an office',
      choose('scope', [['', 'All offices'], ...allowed().map((o) => [o.id, o.name])], filter),
    );
  if ('scope' in d) {
    filter = d.scope;
    return navigate(current());
  }
  if (d.details) {
    const o = selected().find((x) => x.id === d.details);
    return modal(
      o.name,
      '<p class="sub">' +
        o.lead +
        ' · Office lead</p>' +
        person()
          .areas.filter((k) => !['home', 'more'].includes(k))
          .map((k) =>
            button(
              'data-open="' + k + '" data-office="' + o.id + '"',
              pages[k][0] + icon('chevron'),
              'option',
            ),
          )
          .join(''),
    );
  }
  if (d.open) {
    filter = d.office;
    return navigate(d.open);
  }
  if ('ask' in d) return ask();
  if ('question' in d) return ask(+d.question);
  if ('create' in d) return taskForm();
  if ('reset' in d)
    return modal(
      'Reset the sample practice?',
      '<p>Clear changes in this demo and return to the owner’s dashboard.</p>' +
        button('data-confirm', 'Reset now', 'solid'),
    );
  if ('confirm' in d) {
    offices = seed();
    role = 'owner';
    filter = '';
    return navigate('home');
  }
  if (!d.action) return;
  const o = selected().find((x) => x.id === d.office);
  if (!o) return;
  if (d.action === 'review')
    return modal(
      'Find cover at ' + o.name,
      row('user', o.backup, 'Available · Trained for Room 3') +
        row('user', o.coordinator, 'Already assigned to consults') +
        op(o, 'cover', 'Confirm ' + o.backup, 0, 'solid'),
    );
  if (d.action === 'entry')
    return modal(
      o.name + ' production',
      `<form data-entry="${o.id}"><label>Additional production (USD)<input type="number" name="amount" min="1" max="1000000" required inputmode="numeric"></label><button class="solid">Record in demo</button></form>`,
    );
  const status = act(o, d.action, +d.index);
  sheet.close();
  render();
  if (status) inform(status);
});
document.addEventListener('submit', (e) => {
  e.preventDefault();
  const form = e.target,
    data = new FormData(form),
    text = data.get('text')?.trim();
  const o = selected().find(
    (x) => x.id === (data.get('office') || form.dataset.entry || form.dataset.compose),
  );
  if (!o) return;
  if (form.dataset.entry) o.production += Number(data.get('amount'));
  else if (!text) return;
  else if (form.id === 'task') o.tasks.push({ title: text, owner: o.lead, done: false });
  else o.chat.push({ author: person().name, text, request: true });
  sheet.close();
  render();
  inform('Saved in this demo');
});
window.addEventListener('hashchange', () => {
  sheet.close();
  render(true);
});
render();

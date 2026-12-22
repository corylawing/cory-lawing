import { features, extraTools, mailTitles, routeTitles, isName, noPMS } from './catalog.js';
import { teams, specialties, goals, pathways } from './workflows.js';
export const money = (n) =>
  new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD', maximumFractionDigits: 0 }).format(n);
export const empty = () => ({
  type: '',
  offices: 1,
  team: 'Unsure',
  goal: '',
  issue: null,
  picks: [],
  mail: [],
  systems: [],
  extras: [],
});
export const toolCodes = extraTools.flatMap(([, list], i) => list.map((name, j) => [i + '-' + j, name]));
export const toolNames = (s) => toolCodes.filter(([code]) => s.extras.includes(code)).map(([, name]) => name);
const list = (str) => (str ? str.split(',') : []);
export function fragment(s) {
  const q = new URLSearchParams({
    v: '3',
    type: s.type,
    offices: s.offices,
    team: s.team,
    goal: s.issue === null ? '' : s.goal,
    issue: s.issue ?? '',
    features: s.picks.join(','),
    tools: s.mail.join(','),
    toolsUsed: s.extras.join(','),
  });
  for (const x of s.systems) {
    q.append('pms', x.name);
    q.append('data', x.route);
  }
  return '#plan?' + q;
}
// Existing links retain scope and systems. New ranges replace old estimates.
export function decode(hash) {
  if (!hash.startsWith('#plan?')) return null;
  const q = new URLSearchParams(hash.slice(6)),
    v = q.get('v');
  const s = empty();
  if (!['1', '2', '3'].includes(v)) return null;
  s.offices = Number(q.get('offices'));
  if (!Number.isInteger(s.offices) || s.offices < 1 || s.offices > 99) return null;
  if (v === '3') {
    s.type = q.get('type') || '';
    s.team = q.get('team');
    s.goal = q.get('goal') || '';
    if ((s.type && !Object.hasOwn(specialties, s.type)) || !teams.includes(s.team)) return null;
    if (s.goal) {
      if (!s.type || !goals(s.type).includes(s.goal) || !/^\d+$/.test(q.get('issue'))) return null;
      s.issue = Number(q.get('issue'));
      if (!pathways[s.goal].issues[s.issue]) return null;
    }
  }
  s.picks = list(q.get('features'));
  s.mail = list(q.get('tools'));
  s.extras = list(q.get('toolsUsed'));
  if (v === '1' && s.mail[0] === 'both') s.mail = ['ms', 'google'];
  if (v === '1' && s.mail[0] === 'unsure') s.mail = [];
  const names = q.getAll('pms'),
    routes = q.getAll('data');
  if (!s.picks.length || names.length !== routes.length || !Array.isArray(s.mail)) return null;
  if (
    [s.picks, s.mail, s.extras, names.map((n) => n.toLowerCase())].some((a) => new Set(a).size !== a.length)
  )
    return null;
  if (
    !s.picks.every((id) => features.some((f) => f.id === id)) ||
    !s.mail.every((k) => Object.hasOwn(mailTitles, k)) ||
    !s.extras.every((k) => toolCodes.some(([code]) => code === k))
  )
    return null;
  if (s.mail.includes('none') && s.mail.length > 1) return null;
  if (names.includes(noPMS) && (names.length > 1 || routes[0] !== 'manual' || s.picks.includes('writeback')))
    return null;
  if (names.some((n, i) => !isName(n) || !Object.hasOwn(routeTitles, routes[i]))) return null;
  s.systems = names.map((name, i) => ({ name, route: routes[i] }));
  return s;
}
const FOCUSED_RATE = 4500,
  PLATFORM_RATE = 9750,
  RATE_STEP = 250;
const advanced = new Set(
  'rules pay bonus docpay clock media voice reconcile pipeline history capacity visits existing insights excel budget profit guest campaignscores slots insurance recall treatment'.split(
    ' ',
  ),
);
// Preserve existing workload weights and rates for the first office only.
function monthlyBuild(s, workflows, scope) {
  const areas = new Set(workflows.map((m) => m.group));
  const hub = s.picks.includes('central');
  if (hub) areas.add(6);
  const weight = scope + Number(hub);
  const needsSetup = s.picks.some((k) =>
    [
      'schedule',
      'doctors',
      'score',
      'report',
      'central',
      'writeback',
      'pay',
      'docpay',
      'chat',
      'existing',
      'insights',
    ].includes(k),
  );
  // Focused workflows share setup. Scheduling and reporting start at $5,500.
  const focused =
    FOCUSED_RATE + 500 * Math.min(2, Math.max(0, weight - 1)) + RATE_STEP * Math.max(0, weight - 4);
  let fee = Math.max(needsSetup ? 5500 : FOCUSED_RATE, focused);
  if (areas.size === 2) {
    // Two coordinated areas, e.g. scheduling plus a reporting hub.
    fee = 6000 + 500 * Math.min(3, weight - 2) + RATE_STEP * Math.ceil(Math.max(0, weight - 5) / 2);
  } else if (areas.size >= 3) {
    fee = 7000 + RATE_STEP * (Math.ceil(weight / 2) + areas.size - 1);
  }
  return Math.min(PLATFORM_RATE, fee);
}
export function budget(s) {
  const items = features.filter((f) => s.picks.includes(f.id));
  const areas = new Set(items.map((f) => f.group));
  const workflows = items.filter((m) => !['ai', 'central', 'custom', 'writeback'].includes(m.id));
  const effort = workflows.reduce((n, f) => n + (advanced.has(f.id) ? 2 : 1), 0);
  const sources = s.systems.filter((x) => x.route !== 'manual');
  const manual = s.systems.some((x) => x.route === 'manual');
  const depends = s.picks.some((k) =>
    [
      'score',
      'report',
      'central',
      'ai',
      'consult',
      'calls',
      'insurance',
      'recall',
      'treatment',
      'capacity',
      'pipeline',
      'referrals',
      'writeback',
      'excel',
      'sync',
      'history',
      'insights',
    ].includes(k),
  );
  if (
    !items.length ||
    s.picks.includes('custom') ||
    areas.size > 3 ||
    effort > 13 ||
    sources.length > 2 ||
    (s.picks.includes('writeback') && manual)
  )
    return null;
  const rate = monthlyBuild(s, workflows, effort);
  const core = effort <= 3 ? 2 : effort <= 7 ? 2.5 : 3;
  const uncertain =
    depends && (!s.systems.length || sources.some((x) => ['unknown', 'request'].includes(x.route)));
  const additional =
    sources.filter((x) => x.route === 'browser').length +
    Math.max(0, sources.filter((x) => ['api', 'request'].includes(x.route)).length - 1) +
    Number(s.picks.includes('writeback')) +
    Number(sources.length > 1 && s.picks.includes('history'));
  const min = core + additional,
    max = min + (uncertain ? 1 : 0.5);
  return {
    low: Math.floor((rate * min) / 1000) * 1000,
    high: Math.ceil((rate * max) / 1000) * 1000,
    min,
    max,
    uncertain,
    additional,
  };
}
export function range(b) {
  return b ? money(b.low) + '–' + money(b.high) : 'Scope review needed';
}
export function timeframe(b) {
  return b ? b.min + '–' + b.max + ' months' : 'After scope review';
}

// All sums refer to the pilot office, starting at launch. No inferred savings.
export function scenario(b, inputs) {
  if (!b) return null;
  const {
    fees,
    other = 0,
    hours = 0,
    paid = 0,
    wage = 0,
    consults = 0,
    points = 0,
    margin = 0,
    capacity = 0,
    baseline = 0,
  } = inputs;
  if (
    ![fees, other, hours, paid, wage, consults, points, margin, capacity, baseline].every(
      (x) => Number.isFinite(x) && x >= 0,
    )
  )
    return { error: 'Enter non-negative values and include monthly running costs.' };
  if (paid > hours) return { error: 'Paid hours eliminated cannot exceed hours freed.' };
  if (paid && !wage) return { error: 'Enter a cost per paid hour.' };
  if (baseline + points > 100) return { error: 'Current acceptance plus the increase cannot exceed 100%.' };
  if ((consults || margin || capacity || baseline) && inputs.points === undefined)
    return { error: 'Enter an increase in percentage points or clear the optional growth fields.' };
  if (points && (!consults || !margin || inputs.baseline === undefined || inputs.capacity === undefined))
    return { error: 'Complete all five growth fields or clear the increase.' };
  const starts = Math.min((consults * points) / 100, capacity);
  const net = starts * margin + other + paid * wage - fees;
  return {
    net,
    starts,
    freed: hours - paid,
    low: b.low / 12,
    high: b.high / 12,
    gap: Math.max(0, b.high / 12 - net),
  };
}

import test from 'node:test';
import assert from 'node:assert/strict';
import { budget, scenario, fragment, decode, empty } from '../practice/model.js';
import { specialties, teams, goals, pathways, recommend, exampleFor } from '../practice/workflows.js';
import { features, matches, noPMS, sections, ICONS } from '../practice/catalog.js';

const base = { ...empty(), picks: ['consult', 'calls'] };
const b = budget(base);
test('each workflow is unique and discoverable in a named area', () => {
  assert.equal(new Set(features.map((x) => x.id)).size, features.length);
  for (const f of features) {
    assert.ok(sections[f.group]);
    assert.ok(ICONS[f.icon]);
    assert.ok(f.action && f.value && f.before && f.after);
  }
  for (const query of ['hygiene', 'recall', 'insurance', 'no shows', 'unscheduled', 'AI']) {
    const found = features.filter((m) => matches(m, query));
    assert.ok(found.length > 0 && found.length < 6, query);
  }
});
test('all guided paths have relevant demonstrations, scope, ranges and restorable links', () => {
  let count = 0;
  for (const type of Object.keys(specialties))
    for (const team of teams)
      for (const offices of [1, 4, 9, 21, 99])
        for (const goal of goals(type)) {
          for (const issue of pathways[goal].issues.keys()) {
            const s = { ...empty(), type, team, offices, goal, issue };
            s.picks = recommend(s);
            const flow = exampleFor(s);
            assert.ok(flow.ask && flow.source && flow.done && flow.person);
            assert.ok(features.some((m) => m.id === flow.next));
            assert.deepEqual(decode(fragment(s)), s);
            const quote = budget(s);
            assert.ok(quote && quote.low > 0 && quote.high > quote.low && quote.min < quote.max, fragment(s));
            count++;
          }
        }
  assert.equal(count, 1440);
});
test('old plan links preserve work and software, financial figures stay private', () => {
  const old = decode(
    '#plan?v=2&offices=4&tools=ms&features=central,ai&pms=Cloud+9&data=unknown&answers=source,answers,callback',
  );
  assert.equal(old.offices, 4);
  assert.deepEqual(old.picks, ['central', 'ai']);
  assert.equal(old.systems[0].name, 'Cloud 9');
  assert.deepEqual(decode('#plan?v=1&offices=2&tools=both&features=score').mail, ['ms', 'google']);
  assert.equal(fragment({ ...base, fees: 6789, other: 1423 }), fragment(base));
  assert.deepEqual(decode(fragment({ ...base, goal: 'team', issue: null })), base);
  for (const hash of [
    '#plan?v=2&offices=0&features=report',
    '#plan?v=2&offices=5&features=report,report',
    '#plan?v=2&offices=3&features=missing',
    fragment(base) + '&pms=Cloud+9&data=missing',
  ])
    assert.equal(decode(hash), null);
});
test('pilot pricing is stable across office thresholds and vendor uncertainty is visible', () => {
  assert.deepEqual(budget({ ...base, offices: 99 }), b);
  const via = (route) => budget({ ...base, systems: [{ name: 'Cloud 9', route }] });
  assert.ok(via('request').max > via('api').max);
  assert.equal(via('browser').min, via('api').min + 1);
  assert.equal(budget({ ...base, picks: ['custom'] }), null);
  assert.equal(budget({ ...base, picks: ['writeback'], systems: [{ name: noPMS, route: 'manual' }] }), null);
  assert.equal(budget({ ...base, picks: features.map((m) => m.id) }), null);
});
test('available hours are never assumed to cut payroll, purchases do not imply cancellations', () => {
  assert.equal(scenario(b, { fees: 100, hours: 10, wage: 35 }).net, -100);
  assert.equal(scenario(budget({ ...base, extras: ['0-1', '3-0'] }), { fees: 0 }).net, 0);
  const value = scenario(b, { fees: 100, hours: 10, paid: 2, wage: 35, other: 150 });
  assert.equal(value.net, 120);
  assert.equal(value.freed, 8);
  assert.equal(value.high, b.high / 12);
  assert.equal(value.gap, b.high / 12 - 120);
});
test('growth is explicit, capped and incremental', () => {
  const fields = {
    fees: 250,
    hours: 20,
    paid: 2,
    wage: 30,
    consults: 100,
    points: 2,
    margin: 2000,
    capacity: 1,
    baseline: 60,
  };
  const value = scenario(b, fields);
  assert.equal(value.starts, 1);
  assert.equal(value.net, 1810);
  assert.equal(value.freed, 18);
  assert.equal(scenario(b, { ...fields, capacity: 0 }).starts, 0);
  assert.equal(scenario(b, { ...fields, points: 0.25 }).starts, 0.25);
  for (const bad of [
    { points: 41 },
    { fees: -1 },
    { hours: 0 },
    { wage: 0 },
    { margin: 0 },
    { capacity: undefined },
    { points: undefined },
    { baseline: undefined },
  ])
    assert.ok(scenario(b, { ...fields, ...bad }).error);
  assert.ok(scenario(b, {}).error);
});

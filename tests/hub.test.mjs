import test from 'node:test';
import assert from 'node:assert/strict';
import { seed, roles, visible, pending, open, issues, totals, act, messages } from '../practice/hub/data.js';

test('dashboard totals and office scope follow the selected role', () => {
  const offices = seed();
  assert.deepEqual(totals(visible(offices, 'owner')), {
    calls: 7,
    tasks: 2,
    starts: 142,
    consults: 270,
    production: 445000,
    target: 490000,
    shifts: 1,
  });
  assert.deepEqual(
    visible(offices, 'doctor').map((o) => o.id),
    ['west', 'lake'],
  );
  for (const role of ['manager', 'coordinator'])
    assert.deepEqual(
      visible(offices, role).map((o) => o.id),
      ['west'],
    );
  assert.equal(roles.coordinator.areas.includes('production'), false);
  assert.equal(issues(offices[0], 'owner') - issues(offices[0], 'doctor'), 1);
  offices[0].production += 350;
  assert.equal(totals(offices).production, 445350);
  assert.equal(totals(seed()).production, 445000);
});

test('one coverage decision resolves the gap and posts one update', () => {
  const offices = seed(),
    west = offices[0],
    before = west.chat.length;
  act(west, 'cover');
  act(west, 'cover');
  assert.equal(west.assistant, west.backup);
  assert.equal(west.chat.length, before + 1);
  assert.equal(totals(offices).shifts, 0);
  assert.equal(totals(seed()).shifts, 1);
});

test('booking and deferring callbacks never increase starts or close other offices', () => {
  const offices = seed(),
    west = offices[0],
    before = west.chat.length;
  act(west, 'assign');
  act(west, 'assign');
  assert.equal(west.chat.length, before + 1);
  act(west, 'book', 0);
  act(west, 'later', 0);
  act(west, 'later', 1);
  assert.equal(west.calls[0].status, 'Visit booked');
  assert.equal(pending(west), 3);
  west.calls.forEach((_, i) => act(west, 'book', i));
  assert.equal(west.chat.length, before + 2);
  assert.equal(totals(offices).calls, 2);
  assert.equal(totals(offices).starts, 142);
});

test('a chat request and the worklist share one task, including on reopen', () => {
  const offices = seed(),
    lake = offices[1];
  act(lake, 'task');
  act(lake, 'task');
  assert.equal(open(lake), 2);
  assert.equal(lake.chat[0].task.owner, lake.lead);
  act(lake, 'check', 1);
  assert.ok(lake.chat[0].task.done);
  assert.equal(totals(offices).tasks, 2);
  act(lake, 'check', 1);
  assert.equal(lake.chat[0].task.done, false);
});

test('payroll requires all corrections and updates only the appropriate chat views', () => {
  const [west] = seed();
  act(west, 'correct', 1);
  act(west, 'approve');
  assert.equal(west.approved, false);
  act(west, 'correct');
  act(west, 'approve');
  act(west, 'approve');
  assert.equal(west.approved, true);
  for (const role of Object.keys(roles)) {
    assert.equal(
      messages(west, role).filter((m) => m.area === 'payroll').length,
      Number(['manager', 'owner'].includes(role)),
    );
  }
});

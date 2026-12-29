// Run with "npm test". Uses the test runner built into Node, so nothing to install.
process.env.TZ = 'America/Chicago';

import assert from 'node:assert/strict';
import test from 'node:test';
import { mealForHour, shiftDate, toIsoDate, toNumber } from './helpers.ts';

test('late in the evening it is still the same day', () => {
  assert.equal(toIsoDate(new Date(2026, 11, 29, 19, 30)), '2026-12-29');
  assert.equal(toIsoDate(new Date(2026, 11, 29, 23, 59)), '2026-12-29');
  assert.equal(toIsoDate(new Date(2026, 0, 5, 0, 1)), '2026-01-05');
});

test('the day arrows cross months and years', () => {
  assert.equal(shiftDate('2026-12-31', 1), '2027-01-01');
  assert.equal(shiftDate('2026-03-01', -1), '2026-02-28');
});

test('the suggested meal follows the clock', () => {
  assert.deepEqual([8, 12, 14, 15].map(mealForHour), ['breakfast', 'lunch', 'lunch', 'dinner']);
});

test('typed numbers', () => {
  assert.equal(toNumber('1.5'), 1.5);
  assert.equal(toNumber('1,5'), 1.5);
  assert.ok(Number.isNaN(toNumber('')));
  assert.ok(Number.isNaN(toNumber('abc')));
});

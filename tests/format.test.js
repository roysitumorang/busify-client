import assert from 'node:assert/strict';
import { test } from 'node:test';
import * as format from '../js/format.js';

test('money', () => {
  assert.equal(format.rupiah(1_250_000), 'Rp1.250.000');
  assert.equal(format.rupiah(-45_000), '−Rp45.000');
});

test('times are in the zone of the company, wherever the computer is', () => {
  // 23.30 in UTC is already the next day in Jakarta
  assert.equal(format.toLocal('2027-06-03T23:30:00Z'), '2027-06-04T06:30');
  assert.equal(format.toInstant('2027-06-04T06:30'), '2027-06-03T23:30:00.000Z');
  assert.equal(format.time('2027-06-03T23:30:00Z'), '06.30');
  assert.equal(format.longDay('2027-06-03T23:30:00Z'), 'Jumat, 4 Juni 2027');
  assert.equal(format.toLocal('2027-06-03T17:00:00Z'), '2027-06-04T00:00');
});

test('a date stays the date it is', () => {
  assert.equal(format.date('2027-06-04'), '4 Jun 2027');
  assert.equal(format.month('2027-06-01'), 'Juni 2027');
});

test('durations and the days of a roster', () => {
  assert.equal(format.minutes(45), '45 menit');
  assert.equal(format.minutes(120), '2 jam');
  assert.equal(format.minutes(150), '2 jam 30 menit');
  assert.deepEqual(format.datesBetween('2027-02-27', '2027-03-02'), ['2027-02-27', '2027-02-28', '2027-03-01', '2027-03-02']);
});

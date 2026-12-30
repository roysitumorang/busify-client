import assert from 'node:assert/strict';
import { test } from 'node:test';
import { seatRows } from '../js/seat-plan.js';

test('seats are numbered like the API does, with the example of its specification', () => {
  const rows = seatRows({ row_count: 3, left_seats: 2, right_seats: 2, back_row_seats: 5, removed_seats: ['3D'] });
  assert.deepEqual(rows, [
    { left: ['1A', '1B'], right: ['1C', '1D'] },
    { left: ['2A', '2B'], right: ['2C', '2D'] },
    { left: ['3A', '3B'], right: ['3C', null] },
    { back: ['4A', '4B', '4C', '4D', '4E'] },
  ]);
});

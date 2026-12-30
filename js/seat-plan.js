// Numbers the seats of a bus type like the API does (docs/specs/02-master-data.md of busify): rows count from the front,
// letters from the left.

import { html } from './html.js';

const LETTERS = 'ABCDEFGHIJ';

/**
 * The rows of a bus: [{ left: ['1A', '1B'], right: ['1C', '1D'] }, …, { back: ['9A', …] }].
 * A place without a seat is null.
 */
export function seatRows(plan) {
  const removed = new Set(plan.removed_seats);
  const seats = (row, first, count) => Array.from({ length: count }, (_, index) => {
    const seat = `${row}${LETTERS[first + index]}`;
    return removed.has(seat) ? null : seat;
  });
  const rows = Array.from({ length: plan.row_count }, (_, index) => ({
    left: seats(index + 1, 0, plan.left_seats),
    right: seats(index + 1, plan.left_seats, plan.right_seats),
  }));
  if (plan.back_row_seats > 0) rows.push({ back: seats(plan.row_count + 1, 0, plan.back_row_seats) });
  return rows;
}

/** The bus from above. free: the seats that can be chosen; without it the plan is only looked at. */
export function seatMap(plan, free) {
  const seat = (number) => (number === null
    ? html`<span class="seat missing"></span>`
    : html`<label class="seat"><input type="checkbox" name="seat" value="${number}" aria-label="Kursi ${number}"
        ${!free?.has(number) && html`disabled`}><span>${number}</span></label>`);
  return html`
    <div class="bus">
      <div class="front"><span>Pintu</span><span>Sopir</span></div>
      ${seatRows(plan).map((row) => (row.back
        ? html`<div class="row">${row.back.map(seat)}</div>`
        : html`<div class="row"><div class="side">${row.left.map(seat)}</div><div class="side">${row.right.map(seat)}</div></div>`))}
    </div>`;
}

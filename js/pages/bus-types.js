import { count } from '../format.js';
import { html, render } from '../html.js';
import { choices, labels } from '../labels.js';
import { seatMap } from '../seat-plan.js';
import { simpleListPage } from '../simple-list.js';
import { onAction, openDialog } from '../ui.js';

export default (view, { query }) => simpleListPage(view, query, {
  title: 'Tipe bus', noun: 'tipe bus', path: '/v1/bus_types',
  filters: [{ name: 'q', label: 'Nama' }],
  columns: [
    { label: 'Nama', cell: (type) => type.name },
    { label: 'Kursi', end: true, cell: (type) => count(type.capacity) },
    { label: 'Fasilitas', cell: (type) => type.facilities.map((facility) => labels.facility[facility]).join(', ') },
  ],
  more: (type) => html`<button class="text-button" data-action="plan" data-id="${type.id}">Denah</button>`,
  actions: {
    plan: (type) => openDialog((dialog, close) => {
      render(dialog, html`<h2>${type.name}</h2>${seatMap(type.seat_plan)}
        <div class="dialog-buttons"><button class="button" data-action="close">Tutup</button></div>`);
      onAction(dialog, { close: () => close() });
    }),
  },
  fields: [
    { name: 'name', label: 'Nama', maxlength: 100, wide: true, placeholder: 'Eksekutif 2-2' },
    { name: 'row_count', label: 'Jumlah baris', type: 'number', min: 1, max: 20 },
    { name: 'left_seats', label: 'Kursi di kiri', type: 'number', min: 1, max: 3, value: 2 },
    { name: 'right_seats', label: 'Kursi di kanan', type: 'number', min: 1, max: 3, value: 2 },
    { name: 'back_row_seats', label: 'Kursi baris belakang', type: 'number', min: 0, max: 7, value: 0, hint: '0 kalau tidak ada baris penuh di belakang.' },
    { name: 'removed_seats', label: 'Kursi yang tidak ada', optional: true, wide: true, placeholder: '8C, 8D', hint: 'Tempat pintu atau toilet, dipisah koma.' },
    { name: 'facilities', label: 'Fasilitas', type: 'checks', options: choices('facility') },
  ],
  toInput: (input) => ({ ...input, removed_seats: (input.removed_seats ?? '').split(/[\s,]+/).filter(Boolean) }),
  toValues: (type) => ({ ...type, ...type.seat_plan, removed_seats: type.seat_plan.removed_seats.join(', ') }),
});

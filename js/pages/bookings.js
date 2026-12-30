import { dateTime, rupiah } from '../format.js';
import { html } from '../html.js';
import { choices, status } from '../labels.js';
import { listPage } from '../list.js';

export default (view, { query }) => listPage(view, query, {
  title: 'Booking',
  buttons: html`<a class="button primary" href="#/sell">Jual tiket</a>`,
  path: '/v1/bookings',
  filters: [
    { name: 'code', label: 'Kode booking', maxlength: 6 },
    { name: 'q', label: 'Nama pemesan', placeholder: 'Paling sedikit 3 huruf' },
    { name: 'status', label: 'Status', type: 'select', options: choices('bookingStatus') },
  ],
  empty: 'Tidak ada booking yang cocok.',
  columns: [
    { label: 'Kode', cell: (booking) => html`<a class="strong" href="#/bookings/${booking.id}">${booking.code}</a>` },
    { label: 'Pemesan', cell: (booking) => html`${booking.contact_name}<small>${booking.contact_phone}</small>` },
    { label: 'Dibuat', cell: (booking) => dateTime(booking.created_at) },
    { label: 'Status', cell: (booking) => status('bookingStatus', booking.status) },
    { label: 'Total', end: true, cell: (booking) => rupiah(booking.total_amount) },
  ],
});

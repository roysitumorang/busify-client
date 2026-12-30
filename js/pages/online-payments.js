import { api } from '../api.js';
import { dateTime, rupiah } from '../format.js';
import { html } from '../html.js';
import { choices, labels, status } from '../labels.js';
import { listPage } from '../list.js';
import { toast } from '../ui.js';
import { recordRefund } from './booking.js';

export default async function onlinePaymentsPage(view, { query }) {
  const list = await listPage(view, query, {
    title: 'Pembayaran online',
    intro: 'Yang harus dikembalikan: uangnya masuk, tetapi booking-nya tidak bisa dibayar lagi.',
    path: '/v1/payment_requests',
    filters: [{ name: 'status', label: 'Status', type: 'select', options: choices('paymentRequestStatus') }],
    empty: 'Tidak ada pembayaran online yang cocok.',
    columns: [
      { label: 'Booking', cell: (request) => html`<a class="strong" href="#/bookings/${request.booking_id}">${request.booking_code}</a>` },
      { label: 'Cara', cell: (request) => request.bank ?? request.payment_method ?? 'Halaman Kasera' },
      { label: 'Dibuat', cell: (request) => dateTime(request.created_at) },
      { label: 'Status', cell: (request) => html`${status('paymentRequestStatus', request.status)}${request.note && html`<small>${request.note}</small>`}` },
      { label: 'Jumlah', end: true, cell: (request) => rupiah(request.amount) },
      { label: '', cell: (request) => html`<div class="row-actions">
        ${request.status === 'pending' && html`<button class="text-button" data-action="check" data-id="${request.id}">Tanya Kasera</button>`}
        ${request.status === 'refund_needed' && html`<button class="text-button" data-action="refunded" data-id="${request.id}">Catat pengembalian</button>`}</div>` },
    ],
    actions: {
      check: async (request) => {
        const answer = await api.post(`/v1/payment_requests/${request.id}/check`);
        toast(`Menurut Kasera: ${labels.paymentRequestStatus[answer.status].toLowerCase()}.`);
        await list.reload();
      },
      refunded: async (request) => {
        if (await recordRefund(request.id)) await list.reload();
      },
    },
  });
}

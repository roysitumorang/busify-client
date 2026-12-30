// One booking: the ticket, paying it at the counter or online, cancelling, and sending the ticket by email.

import { api } from '../api.js';
import { dateTime, longDay, rupiah, time } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { choices, labels, status } from '../labels.js';
import { drawQr } from '../qr.js';
import { routeLine } from '../route-line.js';
import { onAction, pageHead, showError, table, toast } from '../ui.js';

const LOOK_AGAIN = 4_000; // milliseconds, while an online payment waits

export default async function bookingPage(view, { params }) {
  const path = `/v1/bookings/${params.id}`;
  const [features, setting, first] = await Promise.all([api.get('/v1/features'), api.get('/v1/setting'), api.get(path)]);
  const [{ trip, stops }, methods] = await Promise.all([
    api.get(`/v1/trips/${first.booking.trip_id}`),
    first.booking.status === 'held' && features.online_payments
      ? api.get('/v1/payment_methods').catch(() => []) : [],
  ]);
  let detail = first;
  let shownRequest = null; // the online payment on the screen

  function draw() {
    const { booking, tickets, payments, payment_requests: requests, emails } = detail;
    const isHeld = booking.status === 'held';
    render(view, html`
      ${pageHead({
        title: `Booking ${booking.code}`, back: '/bookings', backLabel: 'Semua booking',
        buttons: html`
          ${booking.status === 'paid' && html`<button class="button" data-action="print">Cetak tiket</button>`}
          ${booking.status === 'paid' && features.emails && html`<button class="button" data-action="email">Kirim lewat email</button>`}
          ${(isHeld || booking.status === 'paid') && html`<button class="button danger" data-action="cancel">Batalkan booking</button>`}`,
      })}
      <article class="ticket ${booking.status}">
        <div class="stub"><span class="code">${booking.code}</span>
          <span>${setting.company_name}</span>${status('bookingStatus', booking.status)}</div>
        <div class="journey">
          <div><h2>${trip.route_name}</h2><p>${longDay(trip.departure_at)}, ${trip.bus_type_name}, bus ${trip.registration_number}</p></div>
          ${routeLine(stops, { from: booking.from_stop, to: booking.to_stop, departureAt: trip.departure_at })}
          <ul class="seats">${tickets.map((ticket) => html`<li><b>${ticket.seat_number}</b>
            <span>${ticket.passenger_name}${ticket.boarded_at && ` (naik ${time(ticket.boarded_at)})`}</span><span>${rupiah(ticket.price)}</span></li>`)}</ul>
          <p>Pemesan ${booking.contact_name}, ${booking.contact_phone}${booking.contact_email && `, ${booking.contact_email}`}.
            Total <b>${rupiah(booking.total_amount)}</b>.</p>
          ${booking.cancellation_reason && html`<p>Dibatalkan: ${booking.cancellation_reason}. Uang kembali ${rupiah(booking.refund_amount)}.</p>`}
        </div>
      </article>
      ${isHeld && paySection(booking)}
      ${requests.filter((request) => request.status === 'refund_needed').map((request) => html`
        <section class="pay no-print"><h2>Kembalikan ${rupiah(request.amount)}</h2>
          <p>Pembayaran online ini masuk setelah booking tidak bisa dibayar lagi. Kirim uangnya kembali ke pelanggan, lalu catat.</p>
          <div><button class="button primary" data-action="refunded" data-id="${request.id}">Catat pengembalian</button></div></section>`)}
      ${payments.length > 0 && html`<section class="section no-print"><h2>Uang</h2>${table({
        rows: payments,
        columns: [
          { label: 'Jenis', cell: (payment) => labels.paymentKind[payment.kind] },
          { label: 'Cara', cell: (payment) => html`${labels.paymentMethod[payment.method]}${payment.reference && html`<small>${payment.reference}</small>`}` },
          { label: 'Waktu', cell: (payment) => dateTime(payment.created_at) },
          { label: 'Jumlah', end: true, cell: (payment) => rupiah(payment.kind === 'refund' ? -payment.amount : payment.amount) },
        ],
      })}</section>`}
      ${requests.length > 0 && html`<section class="section no-print"><h2>Pembayaran online</h2>${table({
        rows: requests,
        columns: [
          { label: 'Cara', cell: (request) => methodName(request) },
          { label: 'Dibuat', cell: (request) => dateTime(request.created_at) },
          { label: 'Status', cell: (request) => html`${status('paymentRequestStatus', request.status)}${request.note && html`<small>${request.note}</small>`}` },
          { label: '', end: true, cell: (request) => request.status === 'pending' && html`<button class="text-button" data-action="check" data-id="${request.id}">Tanya Kasera</button>` },
        ],
      })}</section>`}
      ${emails.length > 0 && html`<section class="section no-print"><h2>Email</h2>${table({
        rows: emails,
        columns: [
          { label: 'Isi', cell: (email) => labels.emailKind[email.kind] },
          { label: 'Ke', cell: (email) => email.recipient },
          { label: 'Status', cell: (email) => status('emailStatus', email.status) },
        ],
      })}</section>`}`);
    const canvas = view.querySelector('canvas');
    if (canvas) drawQr(canvas, shownRequest.payment_code ?? shownRequest.checkout_url);
  }

  const methodName = (request) => methods.find((method) => method.code === request.payment_method)?.display_name
    ?? request.payment_method ?? 'Halaman Kasera';

  const paySection = (booking) => html`
    <section class="pay no-print">
      <div><h2>Terima pembayaran</h2><p>Kursi disimpan sampai pukul ${time(booking.hold_expires_at)}.</p></div>
      <span class="amount">${rupiah(booking.total_amount)}</span>
      <div class="buttons">
        <button class="button primary" data-action="cash">Terima tunai</button>
        <button class="button" data-action="transfer">Catat transfer bank</button>
        ${features.online_payments && html`<button class="button" data-action="online">Bayar online</button>`}
      </div>
      ${shownRequest?.status === 'pending' && html`<div class="online">
        ${shownRequest.payment_type !== 'payment_code' && html`<canvas class="qr" role="img" aria-label="Kode QR pembayaran"></canvas>`}
        <div class="section">
          <h3>${methodName(shownRequest)}</h3>
          ${shownRequest.payment_type === 'payment_code' && html`<p>${shownRequest.bank}</p><p class="account-number">${shownRequest.payment_code}</p>`}
          ${shownRequest.payment_type === 'qr' && html`<p>Pelanggan memindai kode ini dengan aplikasi bank atau dompetnya.</p>`}
          ${shownRequest.payment_type === 'redirect' && html`<p>Pelanggan memindai kode ini untuk membuka halaman pembayaran.</p>`}
          <p>Berlaku sampai pukul ${time(shownRequest.expires_at)}. Halaman ini berubah sendiri begitu uangnya masuk.</p>
          ${shownRequest.checkout_url?.startsWith('http') && html`<p><a href="${shownRequest.checkout_url}" target="_blank" rel="noopener">Buka halaman pembayaran</a></p>`}
        </div></div>`}
    </section>`;

  async function refresh() {
    const before = detail.booking.status;
    detail = await api.get(path);
    if (shownRequest) shownRequest = detail.payment_requests.find((request) => request.id === shownRequest.id);
    draw();
    if (before === 'held' && detail.booking.status === 'paid') toast(`Booking ${detail.booking.code} lunas.`);
  }

  /** Looks now and then while a payment or an email is on its way, until the person opens another page. */
  function watch() {
    setTimeout(async () => {
      if (!view.isConnected) return;
      const waits = (detail.booking.status === 'held' && detail.payment_requests.some((request) => request.status === 'pending'))
        || detail.emails.some((email) => email.status === 'queued');
      if (waits && !document.hidden && !document.querySelector('dialog')) await refresh().catch(() => {});
      watch();
    }, LOOK_AGAIN);
  }

  const pay = async (input) => {
    await api.post(`${path}/pay`, { amount: detail.booking.total_amount, ...input });
    await refresh();
  };

  onAction(view, {
    print: () => window.print(),
    cash: () => formDialog({
      title: `Terima ${rupiah(detail.booking.total_amount)} tunai?`,
      intro: 'Tekan setelah uangnya Anda terima. Booking langsung lunas.',
      fields: [], submitLabel: 'Uang sudah diterima', submit: () => pay({ method: 'cash' }),
    }),
    transfer: () => formDialog({
      title: `Transfer ${rupiah(detail.booking.total_amount)}`,
      fields: [{ name: 'reference', label: 'Nomor referensi transfer', maxlength: 100 }],
      submitLabel: 'Catat transfer', submit: (input) => pay({ method: 'bank_transfer', ...input }),
    }),
    online: async () => {
      const request = await formDialog({
        title: 'Bayar online',
        fields: [
          { name: 'payment_method', label: 'Cara bayar', type: 'select', optional: true, wide: true, placeholder: 'Pelanggan memilih sendiri di halaman Kasera',
            value: methods.some((method) => method.code === 'qris') ? 'qris' : null,
            options: methods.filter((method) => detail.booking.total_amount >= (method.minimum_amount ?? 0)
              && detail.booking.total_amount <= (method.maximum_amount ?? Infinity))
              .map((method) => ({ value: method.code, label: method.display_name })) },
          ...(features.emails && detail.booking.contact_email
            ? [{ name: 'send', label: 'Kirim juga lewat email', type: 'checks', options: [{ value: 'email', label: detail.booking.contact_email }] }] : []),
        ],
        submitLabel: 'Buat pembayaran',
        submit: ({ payment_method: method, send }) => api.post(`${path}/payment_requests`, {
          payment_method: method, send_email: Boolean(send?.length),
        }),
      });
      if (!request) return;
      shownRequest = request;
      await refresh();
    },
    check: async (button) => {
      const request = await api.post(`/v1/payment_requests/${button.dataset.id}/check`);
      toast(`Menurut Kasera: ${labels.paymentRequestStatus[request.status].toLowerCase()}.`);
      await refresh();
    },
    refunded: async (button) => {
      const done = await recordRefund(button.dataset.id);
      if (done) await refresh();
    },
    email: () => formDialog({
      title: 'Kirim tiket lewat email',
      fields: [{ name: 'email', label: 'Alamat email', type: 'email', wide: true, maxlength: 254 }],
      values: { email: detail.booking.contact_email }, submitLabel: 'Kirim tiket',
      submit: async (input) => {
        await api.post(`${path}/email`, input);
        toast('Tiket dikirim.');
        await refresh();
      },
    }),
    cancel: () => {
      const isPaid = detail.booking.status === 'paid';
      return formDialog({
        title: `Batalkan booking ${detail.booking.code}?`,
        intro: isPaid ? `Uang kembali penuh sampai ${setting.free_cancellation_hours} jam sebelum berangkat, dipotong ${setting.cancellation_fee_percent}% sampai ${setting.no_refund_hours} jam sebelumnya, dan tidak kembali setelah itu.` : 'Kursinya langsung bisa dijual lagi.',
        fields: [
          { name: 'reason', label: 'Alasan', type: 'textarea', maxlength: 500 },
          ...(isPaid ? [{ name: 'refund_method', label: 'Uang dikembalikan dengan', type: 'select', options: choices('counterMethod') }] : []),
        ],
        submitLabel: 'Batalkan booking', danger: true,
        submit: async (input) => {
          await api.post(`${path}/cancel`, { refund_method: 'cash', ...input });
          await refresh();
          const refund = detail.booking.refund_amount;
          toast(refund > 0 ? `Booking dibatalkan. Kembalikan ${rupiah(refund)} ke pelanggan.` : 'Booking dibatalkan, tanpa pengembalian uang.');
        },
      });
    },
  });
  draw();
  watch();
}

/** Writes down how the money of a late or double online payment went back. */
export const recordRefund = (id) => formDialog({
  title: 'Catat pengembalian uang',
  fields: [{ name: 'note', label: 'Bagaimana uangnya dikembalikan?', type: 'textarea', maxlength: 500, hint: 'Misalnya: transfer BCA 1234567890, 4 Juni' }],
  submitLabel: 'Uang sudah dikembalikan',
  submit: (input) => api.post(`/v1/payment_requests/${id}/refunded`, input),
});

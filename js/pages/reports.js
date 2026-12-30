// Sales, occupancy and costs of the buses, for a period.

import { api, onlyLatest } from '../api.js';
import { count, date, rupiah, thisMonth } from '../format.js';
import { formFields, readForm } from '../forms.js';
import { html, render } from '../html.js';
import { replaceQuery } from '../router.js';
import { hasRole } from '../session.js';
import { pageHead, showError, table } from '../ui.js';

const FIELDS = [
  { name: 'from', label: 'Dari', type: 'date' },
  { name: 'until', label: 'Sampai', type: 'date' },
];

const sum = (rows, field) => rows.reduce((total, row) => total + (row[field] ?? 0), 0);

export default async function reportsPage(view, { query }) {
  render(view, html`
    ${pageHead({ title: 'Laporan' })}
    <form class="filters">${formFields(FIELDS, { ...thisMonth(), ...query })}</form>
    <div class="page-reports section" aria-live="polite"></div>`);
  const form = view.querySelector('form');
  const reports = view.querySelector('.page-reports');
  const ask = onlyLatest();

  async function load() {
    const period = readForm(form, FIELDS);
    if (!period.from || !period.until) return;
    replaceQuery(period);
    const answers = await ask(Promise.all([
      hasRole('ticketing') ? api.get('/v1/reports/sales', period) : null,
      hasRole('ticketing') ? api.get('/v1/reports/occupancy', period) : null,
      hasRole('mechanic') ? api.get('/v1/reports/bus_costs', period) : null,
    ]));
    if (!answers) return;
    const [sales, occupancy, costs] = answers;
    render(reports, html`${sales && salesReport(sales)}${occupancy && occupancyReport(occupancy)}${costs && costReport(costs)}`);
  }

  form.addEventListener('submit', (event) => event.preventDefault());
  form.addEventListener('change', () => load().catch(showError));
  await load();
}

const salesReport = (rows) => html`
  <section class="section"><h2>Penjualan</h2>
    <p>Bersih <b>${rupiah(sum(rows, 'net_amount'))}</b> dari ${count(sum(rows, 'tickets_sold'))} tiket.
      Dikembalikan ${rupiah(sum(rows, 'refund_amount'))} untuk ${count(sum(rows, 'tickets_refunded'))} tiket.</p>
    ${table({
      rows, empty: 'Tidak ada penjualan pada masa ini.',
      columns: [
        { label: 'Tanggal', cell: (row) => date(row.date) },
        { label: 'Rute', cell: (row) => row.route_name },
        { label: 'Tiket', end: true, cell: (row) => count(row.tickets_sold) },
        { label: 'Penjualan', end: true, cell: (row) => rupiah(row.sales_amount) },
        { label: 'Dikembalikan', end: true, cell: (row) => rupiah(row.refund_amount) },
        { label: 'Bersih', end: true, cell: (row) => html`<b>${rupiah(row.net_amount)}</b>` },
      ],
    })}</section>`;

const occupancyReport = (rows) => html`
  <section class="section"><h2>Keterisian kursi</h2>
    <p class="intro">Hanya perjalanan yang sudah tiba. Kursi yang terjual untuk separuh rute dihitung separuh.</p>
    ${table({
      rows, empty: 'Belum ada perjalanan yang tiba pada masa ini.',
      columns: [
        { label: 'Rute', cell: (row) => row.route_name },
        { label: 'Perjalanan', end: true, cell: (row) => count(row.trip_count) },
        { label: 'Terisi', cell: (row) => html`${count(row.occupancy_percent)}% <progress class="bar" max="100" value="${row.occupancy_percent}"></progress>` },
      ],
    })}</section>`;

const costReport = (rows) => html`
  <section class="section"><h2>Biaya bus</h2>
    <p>Total <b>${rupiah(sum(rows, 'total_cost'))}</b>, dihitung per bulan penuh.</p>
    ${table({
      rows, empty: 'Belum ada perintah kerja yang selesai pada masa ini.',
      columns: [
        { label: 'Bus', cell: (row) => row.registration_number },
        { label: 'Suku cadang', end: true, cell: (row) => rupiah(row.parts_cost) },
        { label: 'Ongkos kerja', end: true, cell: (row) => rupiah(row.labor_cost) },
        { label: 'Total', end: true, cell: (row) => html`<b>${rupiah(row.total_cost)}</b>` },
        { label: 'Per km', end: true, cell: (row) => (row.cost_per_km === null ? 'Belum jalan' : rupiah(Math.round(row.cost_per_km))) },
      ],
    })}</section>`;

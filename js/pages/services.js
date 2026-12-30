import { count } from '../format.js';
import { html } from '../html.js';
import { status } from '../labels.js';
import { listPage } from '../list.js';
import { toQuery } from '../api.js';
import { nextService } from './bus.js';

export const serviceFields = [
  { name: 'name', label: 'Servis', maxlength: 100, wide: true, placeholder: 'Oli mesin' },
  { name: 'interval_km', label: 'Setiap (km)', type: 'number', min: 1, optional: true },
  { name: 'interval_days', label: 'Setiap (hari)', type: 'number', min: 1, optional: true, hint: 'Isi km, hari, atau keduanya.' },
  { name: 'last_service_km', label: 'Km servis terakhir', type: 'number', min: 0 },
  { name: 'last_service_on', label: 'Tanggal servis terakhir', type: 'date' },
];

export default (view, { query }) => listPage(view, query, {
  title: 'Servis berkala yang jatuh tempo',
  path: '/v1/service_schedules/due',
  empty: 'Semua bus sudah diservis tepat waktu.',
  columns: [
    { label: 'Bus', cell: ({ schedule }) => html`<a class="strong" href="#/buses/${schedule.bus_id}">${schedule.registration_number}</a>` },
    { label: 'Servis', cell: ({ schedule }) => schedule.name },
    { label: 'Berikutnya', cell: ({ schedule }) => html`${nextService(schedule)}<small>sekarang ${count(schedule.odometer_km)} km</small>` },
    { label: 'Status', cell: ({ due }) => status('due', due) },
    { label: '', end: true, cell: ({ schedule }) => html`<a href="#/work-orders${toQuery({ bus_id: schedule.bus_id, service: schedule.id })}">Buat perintah kerja</a>` },
  ],
});

import { api } from '../api.js';
import { dateTime, rupiah } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { choices, labels, status } from '../labels.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export default async function workOrdersPage(view, { query }) {
  const buses = (await api.all('/v1/buses')).map((bus) => ({ value: bus.id, label: bus.registration_number }));

  /** service: the regular service it is for, when it comes from the page of those */
  async function create(busId, service) {
    const mechanics = await api.get('/v1/employees/options', { job_type: 'mechanic' });
    const order = await formDialog({
      title: 'Buat perintah kerja',
      intro: service && 'Setelah selesai, servis berkalanya dihitung dari awal lagi.',
      fields: [
        { name: 'bus_id', label: 'Bus', type: 'select', options: service ? buses.filter((bus) => bus.value === busId) : buses },
        ...(service ? [] : [{ name: 'work_type', label: 'Jenis', type: 'select', options: choices('workType') }]),
        { name: 'mechanic_id', label: 'Mekanik', type: 'select', optional: true, options: mechanics.map((mechanic) => ({ value: mechanic.id, label: mechanic.full_name })) },
        { name: 'description', label: 'Pekerjaan', type: 'textarea', maxlength: 1000 },
        ...timeFields,
      ],
      values: { bus_id: busId, description: service?.name },
      submitLabel: 'Buat perintah kerja',
      submit: (input) => api.post('/v1/work_orders', { work_type: 'service', ...input, service_schedule_id: service?.id ?? null }),
    });
    if (order) goTo(`/work-orders/${order.id ?? order.work_order.id}`);
  }

  await listPage(view, query, {
    title: 'Perintah kerja',
    buttons: html`<button class="button primary" data-action="create">Buat perintah kerja</button>`,
    path: '/v1/work_orders',
    filters: [
      { name: 'bus_id', label: 'Bus', type: 'select', options: buses },
      { name: 'status', label: 'Status', type: 'select', options: choices('workOrderStatus') },
    ],
    empty: 'Tidak ada perintah kerja yang cocok.',
    columns: [
      { label: 'Pekerjaan', cell: (order) => html`<a class="strong" href="#/work-orders/${order.id}">${order.description}</a><small>Nomor ${order.number}, ${labels.workType[order.work_type].toLowerCase()}</small>` },
      { label: 'Bus', cell: (order) => order.registration_number },
      { label: 'Rencana', cell: (order) => html`${dateTime(order.planned_start_at)}<small>sampai ${dateTime(order.planned_end_at)}</small>` },
      { label: 'Status', cell: (order) => status('workOrderStatus', order.status) },
      { label: 'Biaya', end: true, cell: (order) => rupiah(order.total_cost) },
    ],
    actions: { create: () => create(query.bus_id) },
  });
  if (query.service) {
    const due = await api.get(`/v1/buses/${query.bus_id}/service_schedules`);
    const found = due.find(({ schedule }) => schedule.id === query.service);
    if (found) create(query.bus_id, found.schedule);
  }
}

export const timeFields = [
  { name: 'planned_start_at', label: 'Rencana mulai', type: 'datetime' },
  { name: 'planned_end_at', label: 'Rencana selesai', type: 'datetime' },
];

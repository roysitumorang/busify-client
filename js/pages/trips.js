import { api } from '../api.js';
import { dateTime, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { choices, status } from '../labels.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export default async function tripsPage(view, { query }) {
  const routes = (await api.all('/v1/routes')).map((route) => ({ value: route.id, label: route.name }));
  await listPage(view, query, {
    title: 'Perjalanan',
    buttons: html`<button class="button primary" data-action="create">Rencanakan perjalanan</button>`,
    path: '/v1/trips',
    filters: [
      { name: 'date', label: 'Tanggal', type: 'date' },
      { name: 'route_id', label: 'Rute', type: 'select', options: routes },
      { name: 'status', label: 'Status', type: 'select', options: choices('tripStatus') },
    ],
    empty: 'Tidak ada perjalanan yang cocok.',
    columns: [
      { label: 'Berangkat', cell: (trip) => html`<a class="strong" href="#/trips/${trip.id}">${dateTime(trip.departure_at)}</a>` },
      { label: 'Rute', cell: (trip) => html`${trip.route_name}<small>${trip.route_code}</small>` },
      { label: 'Bus', cell: (trip) => html`${trip.registration_number}<small>${trip.bus_type_name}, ${trip.capacity} kursi</small>` },
      { label: 'Status', cell: (trip) => status('tripStatus', trip.status) },
    ],
    actions: {
      create: async () => {
        const created = await formDialog({
          title: 'Rencanakan perjalanan',
          fields: [
            { name: 'route_id', label: 'Rute', type: 'select', options: routes },
            { name: 'departure_at', label: 'Berangkat', type: 'datetime', value: `${today(1)}T01:00:00Z` },
            ...(await assignmentFields()),
          ],
          submitLabel: 'Rencanakan perjalanan',
          submit: ({ route_id, departure_at, ...assignment }) => api.post('/v1/trips', { route_id, departure_at, ...toAssignment(assignment) }),
        });
        if (created) goTo(`/trips/${created.trip.id}`);
      },
    },
  });
}

/** The bus and the crew: two drivers and two conductors are enough for a form; the API takes up to six people. */
export async function assignmentFields() {
  const [buses, drivers, conductors] = await Promise.all([
    api.all('/v1/buses', { status: 'active' }),
    api.get('/v1/employees/options', { job_type: 'driver' }),
    api.get('/v1/employees/options', { job_type: 'conductor' }),
  ]);
  const people = (employees) => employees.map((employee) => ({ value: employee.id, label: employee.full_name }));
  return [
    { name: 'bus_id', label: 'Bus', type: 'select', wide: true,
      options: buses.map((bus) => ({ value: bus.id, label: `${bus.registration_number} (${bus.bus_type_name})` })) },
    { name: 'driver1', label: 'Sopir', type: 'select', options: people(drivers) },
    { name: 'driver2', label: 'Sopir kedua', type: 'select', optional: true, options: people(drivers) },
    { name: 'conductor1', label: 'Kondektur', type: 'select', optional: true, options: people(conductors) },
    { name: 'conductor2', label: 'Kondektur kedua', type: 'select', optional: true, options: people(conductors) },
  ];
}

export function toAssignment({ bus_id, driver1, driver2, conductor1, conductor2 }) {
  const crew = [[driver1, 'driver'], [driver2, 'driver'], [conductor1, 'conductor'], [conductor2, 'conductor']];
  return { bus_id, crew: crew.filter(([id]) => id).map(([employee_id, duty]) => ({ employee_id, duty })) };
}

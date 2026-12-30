import { api } from '../api.js';
import { count } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { choices, status } from '../labels.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';
import { hasRole } from '../session.js';

export default async function busesPage(view, { query }) {
  const types = await busTypeChoices();
  await listPage(view, query, {
    title: 'Bus',
    buttons: hasRole('mechanic') && html`<button class="button primary" data-action="create">Tambah bus</button>`,
    path: '/v1/buses',
    filters: [
      { name: 'q', label: 'Nomor polisi' },
      { name: 'bus_type_id', label: 'Tipe', type: 'select', options: types },
      { name: 'status', label: 'Status', type: 'select', options: choices('busStatus') },
    ],
    empty: 'Tidak ada bus yang cocok.',
    columns: [
      { label: 'Nomor polisi', cell: (bus) => html`<a class="strong" href="#/buses/${bus.id}">${bus.registration_number}</a>` },
      { label: 'Nomor lambung', cell: (bus) => bus.fleet_number },
      { label: 'Tipe', cell: (bus) => html`${bus.bus_type_name}<small>${bus.brand}, ${bus.manufacture_year}</small>` },
      { label: 'Status', cell: (bus) => status('busStatus', bus.status) },
      { label: 'Odometer', end: true, cell: (bus) => `${count(bus.odometer_km)} km` },
    ],
    actions: {
      create: async () => {
        const bus = await formDialog({
          title: 'Tambah bus',
          fields: [...busFields(types), { name: 'odometer_km', label: 'Odometer (km)', type: 'number', min: 0 }],
          submitLabel: 'Tambah bus', submit: (input) => api.post('/v1/buses', input),
        });
        if (bus) goTo(`/buses/${bus.id}`);
      },
    },
  });
}

export const busTypeChoices = async () => (await api.all('/v1/bus_types')).map((type) => ({ value: type.id, label: type.name }));

export const busFields = (types) => [
  { name: 'registration_number', label: 'Nomor polisi', maxlength: 15 },
  { name: 'fleet_number', label: 'Nomor lambung', maxlength: 20 },
  { name: 'bus_type_id', label: 'Tipe bus', type: 'select', options: types },
  { name: 'brand', label: 'Merek', maxlength: 50 },
  { name: 'chassis_number', label: 'Nomor rangka', maxlength: 50 },
  { name: 'engine_number', label: 'Nomor mesin', maxlength: 50 },
  { name: 'manufacture_year', label: 'Tahun pembuatan', type: 'number', min: 1950, max: 2100 },
  { name: 'purchased_on', label: 'Tanggal beli', type: 'date', optional: true },
  { name: 'purchase_price', label: 'Harga beli (Rp)', type: 'money', optional: true },
];

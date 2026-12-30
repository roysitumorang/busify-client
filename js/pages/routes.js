import { api } from '../api.js';
import { count, minutes } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';
import { hasRole } from '../session.js';
import { stopFields, toStops } from '../stops-form.js';

export default (view, { query }) => listPage(view, query, {
  title: 'Rute dan tarif',
  buttons: hasRole() && html`<button class="button primary" data-action="create">Tambah rute</button>`,
  path: '/v1/routes',
  filters: [{ name: 'q', label: 'Nama' }],
  empty: 'Belum ada rute.',
  columns: [
    { label: 'Rute', cell: (route) => html`<a class="strong" href="#/routes/${route.id}">${route.name}</a><small>${route.code}</small>` },
    { label: 'Perhentian', cell: (route) => route.stops.map((stop) => stop.city_name).join(', ') },
    { label: 'Jarak', end: true, cell: (route) => `${count(route.stops.at(-1).distance_km)} km` },
    { label: 'Lama', end: true, cell: (route) => minutes(route.stops.at(-1).minutes_from_start) },
  ],
  actions: {
    create: async () => {
      const size = await formDialog({
        title: 'Tambah rute', fields: [{ name: 'count', label: 'Berapa perhentian, termasuk awal dan akhir?', type: 'number', min: 2, max: 50, value: 2, wide: true }],
        submitLabel: 'Lanjut', submit: (input) => input,
      });
      if (!size) return;
      const route = await formDialog({
        title: 'Tambah rute',
        intro: 'Jarak dan lama perjalanan dihitung dari perhentian pertama. Setelah ada tarif atau perjalanan, perhentian tidak bisa diubah lagi.',
        fields: [{ name: 'name', label: 'Nama', placeholder: 'Medan – Parapat', maxlength: 100 }, { name: 'code', label: 'Kode', placeholder: 'MDN-PRP', maxlength: 20 }, ...await stopFields(size.count)],
        submitLabel: 'Tambah rute',
        submit: ({ name, code, ...stops }) => api.post('/v1/routes', { name, code, stops: toStops(stops, size.count) }),
      });
      if (route) goTo(`/routes/${route.id}`);
    },
  },
});

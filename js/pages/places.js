// Provinces, cities and terminals: three lists on one page, chosen in the address.

import { api, toQuery } from '../api.js';
import { html } from '../html.js';
import { simpleListPage } from '../simple-list.js';

const choicesOf = async (path) => (await api.all(path)).map((row) => ({ value: row.id, label: row.name }));

const KINDS = {
  terminals: {
    title: 'Terminal', noun: 'terminal', path: '/v1/terminals', intro: 'Semua tempat bus berhenti: terminal, pool, atau kantor agen.',
    columns: [{ label: 'Nama', cell: (row) => row.name }, { label: 'Kota', cell: (row) => row.city_name }, { label: 'Alamat', cell: (row) => row.address }],
    fields: async () => [
      { name: 'name', label: 'Nama', maxlength: 100 },
      { name: 'city_id', label: 'Kota', type: 'select', options: await choicesOf('/v1/cities') },
      { name: 'address', label: 'Alamat', type: 'textarea', optional: true, maxlength: 500 },
    ],
  },
  cities: {
    title: 'Kota', noun: 'kota', path: '/v1/cities',
    columns: [{ label: 'Nama', cell: (row) => row.name }, { label: 'Provinsi', cell: (row) => row.province_name }],
    fields: async () => [
      { name: 'name', label: 'Nama', maxlength: 100 },
      { name: 'province_id', label: 'Provinsi', type: 'select', options: await choicesOf('/v1/provinces') },
    ],
  },
  provinces: {
    title: 'Provinsi', noun: 'provinsi', path: '/v1/provinces',
    columns: [{ label: 'Nama', cell: (row) => row.name }],
    fields: [{ name: 'name', label: 'Nama', maxlength: 100, wide: true }],
  },
};

export default async function placesPage(view, { query }) {
  const kind = KINDS[query.kind] ? query.kind : 'terminals';
  await simpleListPage(view, query, { ...KINDS[kind], filters: [{ name: 'q', label: 'Nama' }], keep: { kind } });
  view.querySelector('.page-head').insertAdjacentHTML('afterend', String(html`
    <nav class="buttons" aria-label="Jenis tempat">${Object.entries(KINDS).map(([name, { title }]) => html`
      <a class="button ${name === kind ? 'primary' : ''}" href="#/places${toQuery({ kind: name })}">${title}</a>`)}</nav>`));
}

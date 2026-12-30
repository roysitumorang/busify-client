// One route: its stops and its fares.

import { api } from '../api.js';
import { count, date, minutes, rupiah, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { routeLine, stopName } from '../route-line.js';
import { goTo } from '../router.js';
import { hasRole } from '../session.js';
import { fromStops, stopFields, toStops } from '../stops-form.js';
import { confirmDialog, onAction, pageHead, table } from '../ui.js';
import { busTypeChoices } from './buses.js';

export default async function routePage(view, { params }) {
  const path = `/v1/routes/${params.id}`;
  const isOwner = hasRole();
  let route;

  async function load() {
    let fares;
    [route, fares] = await Promise.all([api.get(path), api.get(`${path}/fares`)]);
    const last = route.stops.at(-1);
    render(view, html`
      ${pageHead({
        title: route.name, back: '/routes', backLabel: 'Semua rute',
        buttons: isOwner && html`<button class="button" data-action="edit">Ubah</button><button class="button danger" data-action="remove">Hapus</button>`,
      })}
      <p>Kode ${route.code}, ${count(last.distance_km)} km, ${minutes(last.minutes_from_start)}.</p>
      ${routeLine(route.stops)}
      <section class="section">
        <div class="section-head"><h2>Tarif</h2>${isOwner && html`<button class="button primary" data-action="addFare">Tambah tarif</button>`}</div>
        <p class="intro">Setiap pasangan perhentian punya tarif sendiri per tipe bus. Tanpa tarif, perjalanannya tidak bisa dijual.</p>
        ${table({
          rows: fares, empty: 'Belum ada tarif.',
          columns: [
            { label: 'Perjalanan', cell: (fare) => `${stopName(route.stops, fare.from_stop)} ke ${stopName(route.stops, fare.to_stop)}` },
            { label: 'Tipe bus', cell: (fare) => fare.bus_type_name },
            { label: 'Berlaku', cell: (fare) => html`Sejak ${date(fare.valid_from)}${fare.valid_until && html`<small>sampai ${date(fare.valid_until)}</small>`}` },
            { label: 'Harga', end: true, cell: (fare) => html`<b>${rupiah(fare.price)}</b>` },
            { label: '', cell: (fare) => isOwner && html`<div class="row-actions">
              ${!fare.valid_until && html`<button class="text-button" data-action="endFare" data-id="${fare.id}">Akhiri</button>`}
              <button class="text-button danger" data-action="removeFare" data-id="${fare.id}">Hapus</button></div>` },
          ],
        })}
      </section>`);
  }

  const ask = async (form) => { if (await formDialog(form)) await load(); };
  const stops = () => route.stops.map((stop) => ({ value: stop.stop_order, label: stop.city_name }));
  onAction(view, {
    edit: async () => ask({
      title: `Ubah ${route.name}`,
      fields: [{ name: 'name', label: 'Nama', maxlength: 100 }, { name: 'code', label: 'Kode', maxlength: 20 }, ...await stopFields(route.stops.length)],
      values: { ...route, ...fromStops(route.stops) }, submitLabel: 'Simpan',
      submit: ({ name, code, ...input }) => api.put(path, { name, code, stops: toStops(input, route.stops.length) }),
    }),
    remove: async () => {
      if (!await confirmDialog({ title: `Hapus ${route.name}?`, text: 'Perjalanan lama tetap menampilkannya.', confirm: 'Hapus', danger: true })) return;
      await api.delete(path);
      goTo('/routes');
    },
    addFare: async () => ask({
      title: 'Tambah tarif', intro: 'Mengubah harga: akhiri tarif lama, lalu tambah yang baru mulai hari berikutnya.',
      fields: [
        { name: 'from_stop', label: 'Naik di', type: 'select', options: stops().slice(0, -1), value: 1 },
        { name: 'to_stop', label: 'Turun di', type: 'select', options: stops().slice(1), value: route.stops.length },
        { name: 'bus_type_id', label: 'Tipe bus', type: 'select', options: await busTypeChoices() },
        { name: 'price', label: 'Harga (Rp)', type: 'money', min: 1 },
        { name: 'valid_from', label: 'Berlaku mulai', type: 'date', value: today() },
        { name: 'valid_until', label: 'Sampai', type: 'date', optional: true },
      ],
      submitLabel: 'Tambah tarif',
      submit: (input) => api.post(`${path}/fares`, { ...input, from_stop: Number(input.from_stop), to_stop: Number(input.to_stop) }),
    }),
    endFare: (button) => ask({
      title: 'Akhiri tarif', fields: [{ name: 'valid_until', label: 'Keberangkatan terakhir dengan tarif ini', type: 'date', value: today() }],
      submitLabel: 'Akhiri tarif', submit: (input) => api.put(`/v1/fares/${button.dataset.id}/end`, input),
    }),
    removeFare: async (button) => {
      if (!await confirmDialog({ title: 'Hapus tarif ini?', text: 'Untuk tarif yang salah ketik. Tiket yang sudah terjual tetap pada harganya.', confirm: 'Hapus', danger: true })) return;
      await api.delete(`/v1/fares/${button.dataset.id}`);
      await load();
    },
  });
  await load();
}

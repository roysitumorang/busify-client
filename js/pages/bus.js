// One bus: its papers, its regular services and its odometer.

import { api } from '../api.js';
import { count, date, dateTime, rupiah, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { choices, labels, status } from '../labels.js';
import { goTo } from '../router.js';
import { hasRole } from '../session.js';
import { confirmDialog, facts, onAction, pageHead, table } from '../ui.js';
import { busFields, busTypeChoices } from './buses.js';
import { documentFields } from './documents.js';
import { serviceFields } from './services.js';

export default async function busPage(view, { params }) {
  const path = `/v1/buses/${params.id}`;
  const isMechanic = hasRole('mechanic');
  let bus;
  let documents;
  let services = [];

  async function load() {
    let readings;
    [bus, documents, services, readings] = await Promise.all([
      api.get(path),
      api.get(`${path}/documents`),
      isMechanic ? api.get(`${path}/service_schedules`) : [],
      isMechanic ? api.get(`${path}/odometer_readings`, { limit: 5 }) : { rows: [] },
    ]);
    render(view, html`
      ${pageHead({
        title: bus.registration_number, status: status('busStatus', bus.status), back: '/buses', backLabel: 'Semua bus',
        buttons: isMechanic && html`
          <a class="button" href="#/work-orders?bus_id=${bus.id}">Perintah kerja</a>
          <button class="button" data-action="edit">Ubah</button>
          <button class="button danger" data-action="remove">Hapus</button>`,
      })}
      ${facts([
        ['Nomor lambung', bus.fleet_number], ['Tipe', bus.bus_type_name], ['Merek', `${bus.brand}, ${bus.manufacture_year}`],
        ['Odometer', `${count(bus.odometer_km)} km`], ['Nomor rangka', bus.chassis_number], ['Nomor mesin', bus.engine_number],
        ['Dibeli', date(bus.purchased_on)], ['Harga beli', bus.purchase_price && rupiah(bus.purchase_price)],
      ])}
      <section class="section">
        <div class="section-head"><h2>Dokumen</h2>${isMechanic && html`<button class="button" data-action="addDocument">Tambah dokumen</button>`}</div>
        <p class="intro">Bus hanya boleh berangkat dengan STNK, KIR, dan asuransi yang berlaku sampai tiba. Perpanjangan dicatat sebagai dokumen baru.</p>
        ${table({
          rows: documents, empty: 'Belum ada dokumen, jadi bus ini belum bisa dipakai untuk perjalanan.',
          columns: [
            { label: 'Dokumen', cell: (document) => labels.busDocument[document.document_type] },
            { label: 'Nomor', cell: (document) => document.document_number },
            { label: 'Berlaku sampai', cell: (document) => html`${date(document.expires_on)} ${document.expires_on < today() && html`<span class="status alert">Habis</span>`}` },
            { label: '', cell: (document) => isMechanic && html`<div class="row-actions"><button class="text-button" data-action="editDocument" data-id="${document.id}">Ubah</button>
              <button class="text-button danger" data-action="removeDocument" data-id="${document.id}">Hapus</button></div>` },
          ],
        })}
      </section>
      ${isMechanic && html`
      <section class="section">
        <div class="section-head"><h2>Servis berkala</h2><button class="button" data-action="addService">Tambah servis</button></div>
        ${table({
          rows: services, empty: 'Belum ada servis berkala untuk bus ini.',
          columns: [
            { label: 'Servis', cell: ({ schedule }) => schedule.name },
            { label: 'Berikutnya', cell: ({ schedule }) => nextService(schedule) },
            { label: 'Status', cell: ({ due }) => status('due', due) },
            { label: '', cell: ({ schedule }) => html`<div class="row-actions"><button class="text-button" data-action="editService" data-id="${schedule.id}">Ubah</button>
              <button class="text-button danger" data-action="removeService" data-id="${schedule.id}">Hapus</button></div>` },
          ],
        })}
      </section>
      <section class="section">
        <div class="section-head"><h2>Odometer</h2><button class="button" data-action="addReading">Catat odometer</button></div>
        ${table({
          rows: readings.rows, empty: 'Belum ada catatan. Perjalanan dan servis menambahnya sendiri.',
          columns: [
            { label: 'Waktu', cell: (reading) => dateTime(reading.created_at ?? reading.recorded_at) },
            { label: 'Dari', cell: (reading) => labels.odometerSource[reading.source] },
            { label: 'Km', end: true, cell: (reading) => count(reading.reading_km) },
          ],
        })}
      </section>`}`);
  }

  /** Opens a form, and shows the page again when it was sent. */
  const ask = async (form) => { if (await formDialog(form)) await load(); };
  const remove = async (title, text, route) => {
    if (await confirmDialog({ title, text, confirm: 'Hapus', danger: true })) {
      await api.delete(route);
      await load();
    }
  };
  const findDocument = (button) => documents.find((document) => document.id === button.dataset.id);
  const findService = (button) => services.find(({ schedule }) => schedule.id === button.dataset.id).schedule;

  onAction(view, {
    edit: async () => ask({
      title: `Ubah ${bus.registration_number}`,
      fields: [...busFields(await busTypeChoices()), { name: 'status', label: 'Status', type: 'select', options: choices('busStatus') }],
      values: bus, submitLabel: 'Simpan', submit: (input) => api.put(path, input),
    }),
    remove: async () => {
      if (!await confirmDialog({ title: `Hapus ${bus.registration_number}?`, text: 'Untuk bus yang salah ketik. Bus yang dijual cukup diubah menjadi "Tidak dipakai".', confirm: 'Hapus', danger: true })) return;
      await api.delete(path);
      goTo('/buses');
    },
    addDocument: () => ask({ title: 'Tambah dokumen', fields: documentFields, submitLabel: 'Tambah dokumen', submit: (input) => api.post(`${path}/documents`, input) }),
    editDocument: (button) => ask({ title: 'Ubah dokumen', fields: documentFields, values: findDocument(button), submitLabel: 'Simpan', submit: (input) => api.put(`/v1/bus_documents/${button.dataset.id}`, input) }),
    removeDocument: (button) => remove('Hapus dokumen ini?', 'Untuk dokumen yang salah ketik. Dokumen lama tidak perlu dihapus.', `/v1/bus_documents/${button.dataset.id}`),
    addService: () => ask({
      title: 'Tambah servis berkala', fields: serviceFields, values: { last_service_km: bus.odometer_km, last_service_on: today() },
      submitLabel: 'Tambah servis', submit: (input) => api.post(`${path}/service_schedules`, input),
    }),
    editService: (button) => ask({ title: 'Ubah servis berkala', fields: serviceFields, values: findService(button), submitLabel: 'Simpan', submit: (input) => api.put(`/v1/service_schedules/${button.dataset.id}`, input) }),
    removeService: (button) => remove('Hapus servis berkala ini?', 'Tidak akan diingatkan lagi.', `/v1/service_schedules/${button.dataset.id}`),
    addReading: () => ask({
      title: 'Catat odometer', fields: [{ name: 'reading_km', label: 'Angka odometer (km)', type: 'number', min: bus.odometer_km }],
      submitLabel: 'Catat odometer', submit: (input) => api.post(`${path}/odometer_readings`, input),
    }),
  });
  await load();
}

/** "pada 120.000 km atau 4 Jun 2027" */
export const nextService = (schedule) => [
  schedule.next_service_km !== null && `${count(schedule.next_service_km)} km`,
  schedule.next_service_on !== null && date(schedule.next_service_on),
].filter(Boolean).join(' atau ');

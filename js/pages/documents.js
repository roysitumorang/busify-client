import { date, today } from '../format.js';
import { html } from '../html.js';
import { choices, labels } from '../labels.js';
import { listPage } from '../list.js';

export const documentFields = [
  { name: 'document_type', label: 'Dokumen', type: 'select', options: choices('busDocument') },
  { name: 'document_number', label: 'Nomor', maxlength: 50 },
  { name: 'issued_on', label: 'Tanggal terbit', type: 'date' },
  { name: 'expires_on', label: 'Berlaku sampai', type: 'date' },
];

export default (view, { query }) => listPage(view, { expires_until: today(60), ...query }, {
  title: 'Dokumen yang akan habis',
  intro: 'Perpanjangan dicatat di halaman bus sebagai dokumen baru.',
  path: '/v1/bus_documents',
  filters: [{ name: 'expires_until', label: 'Habis paling lambat', type: 'date' }],
  empty: 'Tidak ada dokumen yang habis sampai tanggal itu.',
  columns: [
    { label: 'Bus', cell: (document) => html`<a class="strong" href="#/buses/${document.bus_id}">${document.registration_number}</a>` },
    { label: 'Dokumen', cell: (document) => labels.busDocument[document.document_type] },
    { label: 'Nomor', cell: (document) => document.document_number },
    { label: 'Berlaku sampai', cell: (document) => html`${date(document.expires_on)} ${document.expires_on < today() && html`<span class="status alert">Habis</span>`}` },
  ],
});

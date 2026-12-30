import { api } from '../api.js';
import { count, rupiah } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export const partFields = [
  { name: 'name', label: 'Nama', maxlength: 100, wide: true },
  { name: 'sku', label: 'Kode barang', maxlength: 50 },
  { name: 'unit', label: 'Satuan', maxlength: 20, placeholder: 'pcs, liter, set' },
  { name: 'minimum_quantity', label: 'Stok minimum', type: 'number', min: 0, hint: 'Mekanik diberi tahu kalau stok kurang dari ini.' },
];

export default (view, { query }) => listPage(view, query, {
  title: 'Suku cadang',
  buttons: html`<button class="button primary" data-action="create">Tambah suku cadang</button>`,
  path: '/v1/spare_parts',
  filters: [
    { name: 'q', label: 'Nama' },
    { name: 'low', label: 'Stok', type: 'select', options: [{ value: 'true', label: 'Hanya yang menipis' }] },
  ],
  empty: 'Tidak ada suku cadang yang cocok.',
  columns: [
    { label: 'Nama', cell: (part) => html`<a class="strong" href="#/parts/${part.id}">${part.name}</a><small>${part.sku}</small>` },
    { label: 'Stok', end: true, cell: (part) => html`${count(part.stock_quantity)} ${part.unit} ${part.stock_quantity < part.minimum_quantity && html`<span class="status waiting">Menipis</span>`}` },
    { label: 'Minimum', end: true, cell: (part) => count(part.minimum_quantity) },
    { label: 'Harga rata-rata', end: true, cell: (part) => rupiah(part.average_cost) },
  ],
  actions: {
    create: async () => {
      const part = await formDialog({ title: 'Tambah suku cadang', fields: partFields, submitLabel: 'Tambah suku cadang', submit: (input) => api.post('/v1/spare_parts', input) });
      if (part) goTo(`/parts/${part.id}`);
    },
  },
});

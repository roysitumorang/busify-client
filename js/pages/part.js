import { api } from '../api.js';
import { count, dateTime, rupiah } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { labels } from '../labels.js';
import { goTo } from '../router.js';
import { confirmDialog, facts, onAction, pageHead, table } from '../ui.js';
import { partFields } from './parts.js';

export default async function partPage(view, { params }) {
  const path = `/v1/spare_parts/${params.id}`;
  let part;

  async function load() {
    let movements;
    [part, movements] = await Promise.all([api.get(path), api.get(`${path}/movements`, { limit: 50 })]);
    render(view, html`
      ${pageHead({
        title: part.name, back: '/parts', backLabel: 'Semua suku cadang',
        status: part.stock_quantity < part.minimum_quantity && html`<span class="status waiting">Menipis</span>`,
        buttons: html`
          <button class="button primary" data-action="purchase">Catat pembelian</button>
          <button class="button" data-action="adjust">Sesuaikan stok</button>
          <button class="button" data-action="edit">Ubah</button>
          <button class="button danger" data-action="remove">Hapus</button>`,
      })}
      ${facts([['Stok', `${count(part.stock_quantity)} ${part.unit}`], ['Stok minimum', count(part.minimum_quantity)], ['Harga rata-rata', rupiah(part.average_cost)], ['Kode barang', part.sku]])}
      <section class="section"><h2>Keluar masuk</h2>${table({
        rows: movements.rows, empty: 'Belum ada. Catat pembelian pertama untuk mengisi stok.',
        columns: [
          { label: 'Waktu', cell: (movement) => dateTime(movement.created_at) },
          { label: 'Jenis', cell: (movement) => html`${labels.movement[movement.movement_type]}${movement.note && html`<small>${movement.note}</small>`}
            ${movement.work_order_id && html` <a href="#/work-orders/${movement.work_order_id}">perintah kerja</a>`}` },
          { label: 'Jumlah', end: true, cell: (movement) => count(movement.quantity) },
          { label: 'Harga satuan', end: true, cell: (movement) => rupiah(movement.unit_cost) },
        ],
      })}</section>`);
  }

  const ask = async (form) => { if (await formDialog(form)) await load(); };
  const move = (type) => (input) => api.post(`${path}/movements`, { movement_type: type, ...input });
  onAction(view, {
    purchase: () => ask({
      title: 'Catat pembelian',
      fields: [
        { name: 'quantity', label: `Jumlah (${part.unit})`, type: 'number', min: 1 },
        { name: 'unit_cost', label: 'Harga satuan (Rp)', type: 'money' },
        { name: 'note', label: 'Catatan', type: 'textarea', optional: true, maxlength: 500 },
      ],
      submitLabel: 'Catat pembelian', submit: move('purchase'),
    }),
    adjust: () => ask({
      title: 'Sesuaikan stok', intro: `Setelah menghitung rak. Stok sekarang ${count(part.stock_quantity)} ${part.unit}.`,
      fields: [
        { name: 'counted', label: `Jumlah yang ada di rak (${part.unit})`, type: 'number', min: 0 },
        { name: 'note', label: 'Kenapa berbeda?', type: 'textarea', maxlength: 500 },
      ],
      submitLabel: 'Sesuaikan stok',
      submit: ({ counted, note }) => move('adjustment')({ quantity: counted - part.stock_quantity, note }),
    }),
    edit: () => ask({ title: 'Ubah suku cadang', fields: partFields, values: part, submitLabel: 'Simpan', submit: (input) => api.put(path, input) }),
    remove: async () => {
      if (!await confirmDialog({ title: `Hapus ${part.name}?`, text: 'Hanya bisa kalau stoknya 0.', confirm: 'Hapus', danger: true })) return;
      await api.delete(path);
      goTo('/parts');
    },
  });
  await load();
}

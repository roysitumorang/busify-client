import { api } from '../api.js';
import { count, dateTime, rupiah } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { labels, status } from '../labels.js';
import { facts, onAction, pageHead, table } from '../ui.js';
import { timeFields } from './work-orders.js';

export default async function workOrderPage(view, { params }) {
  const path = `/v1/work_orders/${params.id}`;
  const mechanics = await api.get('/v1/employees/options', { job_type: 'mechanic' });
  let order;

  async function load() {
    const detail = await api.get(path);
    order = detail.work_order;
    const isPlanned = order.status === 'planned';
    const isGoing = order.status === 'in_progress';
    render(view, html`
      ${pageHead({
        title: order.description, status: status('workOrderStatus', order.status), back: '/work-orders', backLabel: 'Semua perintah kerja',
        buttons: html`
          ${isPlanned && html`<button class="button primary" data-action="start">Mulai kerjakan</button>`}
          ${isGoing && html`<button class="button primary" data-action="complete">Selesai</button>`}
          ${(isPlanned || isGoing) && html`<button class="button" data-action="reschedule">Ubah jadwal</button>
            <button class="button danger" data-action="cancel">Batalkan</button>`}`,
      })}
      ${facts([
        ['Nomor', order.number], ['Bus', html`<a href="#/buses/${order.bus_id}">${order.registration_number}</a>`], ['Jenis', labels.workType[order.work_type]],
        ['Mekanik', order.mechanic_id && (mechanics.find((mechanic) => mechanic.id === order.mechanic_id)?.full_name ?? 'Sudah tidak bekerja')],
        ['Rencana', `${dateTime(order.planned_start_at)} sampai ${dateTime(order.planned_end_at)}`],
        ['Mulai', dateTime(order.started_at)], ['Selesai', dateTime(order.completed_at)],
        ['Odometer', order.odometer_km && `${count(order.odometer_km)} km`],
        ['Suku cadang', rupiah(order.parts_cost)], ['Ongkos kerja', rupiah(order.labor_cost)], ['Total', rupiah(order.total_cost)],
        ['Catatan', order.notes],
      ])}
      <section class="section">
        <div class="section-head"><h2>Suku cadang yang dipakai</h2>${isGoing && html`<button class="button" data-action="usePart">Pakai suku cadang</button>`}</div>
        ${table({
          rows: detail.parts, empty: isPlanned ? 'Suku cadang bisa dicatat setelah pekerjaan dimulai.' : 'Tidak ada.',
          columns: [
            { label: 'Suku cadang', cell: (part) => part.spare_part_name },
            { label: 'Jumlah', end: true, cell: (part) => count(Math.abs(part.quantity)) },
            { label: 'Harga satuan', end: true, cell: (part) => rupiah(part.unit_cost) },
          ],
        })}
      </section>`);
  }

  const ask = async (form) => { if (await formDialog(form)) await load(); };
  onAction(view, {
    start: async () => {
      await api.post(`${path}/start`);
      await load();
    },
    reschedule: () => ask({ title: 'Ubah jadwal', fields: timeFields, values: order, submitLabel: 'Simpan', submit: (input) => api.put(`${path}/planned_time`, input) }),
    usePart: async () => {
      const parts = await api.all('/v1/spare_parts');
      return ask({
        title: 'Pakai suku cadang',
        fields: [
          { name: 'spare_part_id', label: 'Suku cadang', type: 'select', wide: true, options: parts.filter((part) => part.stock_quantity > 0)
            .map((part) => ({ value: part.id, label: `${part.name} (sisa ${count(part.stock_quantity)} ${part.unit})` })) },
          { name: 'quantity', label: 'Jumlah', type: 'number', min: 1, value: 1 },
        ],
        submitLabel: 'Pakai', submit: (input) => api.post(`${path}/parts`, input),
      });
    },
    complete: async () => {
      const bus = await api.get(`/v1/buses/${order.bus_id}`);
      return ask({
        title: 'Selesaikan pekerjaan',
        fields: [
          { name: 'odometer_km', label: 'Odometer sekarang (km)', type: 'number', min: bus.odometer_km, value: bus.odometer_km },
          { name: 'labor_cost', label: 'Ongkos kerja (Rp)', type: 'money' },
          { name: 'notes', label: 'Catatan', type: 'textarea', optional: true, maxlength: 1000 },
        ],
        submitLabel: 'Selesai', submit: (input) => api.post(`${path}/complete`, input),
      });
    },
    cancel: () => ask({
      title: 'Batalkan perintah kerja ini?', intro: 'Suku cadang yang sudah dipakai kembali ke stok.',
      fields: [{ name: 'reason', label: 'Alasan', type: 'textarea', maxlength: 500 }],
      submitLabel: 'Batalkan', danger: true, submit: (input) => api.post(`${path}/cancel`, input),
    }),
  });
  await load();
}

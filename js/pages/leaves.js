import { api } from '../api.js';
import { count, date } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { choices, labels, status } from '../labels.js';
import { listPage } from '../list.js';
import { toast } from '../ui.js';

export const leaveFields = [
  { name: 'leave_type', label: 'Jenis cuti', type: 'select', wide: true, options: choices('leave') },
  { name: 'starts_on', label: 'Dari', type: 'date' },
  { name: 'ends_on', label: 'Sampai', type: 'date' },
  { name: 'reason', label: 'Alasan', type: 'textarea', maxlength: 500 },
];

export const leaveColumns = [
  { label: 'Tanggal', cell: (leave) => html`${date(leave.starts_on)} sampai ${date(leave.ends_on)}<small>${count(leave.day_count)} hari</small>` },
  { label: 'Jenis', cell: (leave) => labels.leave[leave.leave_type] },
  { label: 'Alasan', cell: (leave) => leave.reason },
  { label: 'Status', cell: (leave) => status('leaveStatus', leave.status) },
];

export default async function leavesPage(view, { query }) {
  const people = (await api.all('/v1/employees')).map((employee) => ({ value: employee.id, label: employee.full_name }));
  const decide = (word, done) => async (leave) => {
    await api.post(`/v1/leaves/${leave.id}/${word}`);
    toast(`${done}: ${leave.employee_name}.`);
    await list.reload();
  };
  const list = await listPage(view, query, {
    title: 'Cuti',
    buttons: html`<button class="button primary" data-action="create">Catat cuti</button>`,
    path: '/v1/leaves',
    filters: [
      { name: 'employee_id', label: 'Karyawan', type: 'select', options: people },
      { name: 'status', label: 'Status', type: 'select', options: choices('leaveStatus') },
    ],
    empty: 'Tidak ada cuti yang cocok.',
    columns: [
      { label: 'Karyawan', cell: (leave) => html`<a class="strong" href="#/employees/${leave.employee_id}">${leave.employee_name}</a>` },
      ...leaveColumns,
      { label: '', cell: (leave) => html`<div class="row-actions">
        ${leave.status === 'pending' && html`<button class="text-button" data-action="approve" data-id="${leave.id}">Setujui</button>
          <button class="text-button danger" data-action="reject" data-id="${leave.id}">Tolak</button>`}
        ${leave.status === 'approved' && html`<button class="text-button danger" data-action="cancel" data-id="${leave.id}">Batalkan</button>`}</div>` },
    ],
    actions: {
      approve: decide('approve', 'Cuti disetujui'),
      reject: decide('reject', 'Cuti ditolak'),
      cancel: decide('cancel', 'Cuti dibatalkan'),
      create: async () => {
        const created = await formDialog({
          title: 'Catat cuti', intro: 'Untuk karyawan yang tidak mengajukannya sendiri. Setelah dicatat, cutinya masih harus disetujui.',
          fields: [{ name: 'employee_id', label: 'Karyawan', type: 'select', wide: true, options: people }, ...leaveFields],
          submitLabel: 'Catat cuti', submit: ({ employee_id, ...leave }) => api.post(`/v1/employees/${employee_id}/leaves`, leave),
        });
        if (created) await list.reload();
      },
    },
  });
}

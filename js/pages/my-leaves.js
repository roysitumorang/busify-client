import { api } from '../api.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { listPage } from '../list.js';
import { confirmDialog, toast } from '../ui.js';
import { leaveColumns, leaveFields } from './leaves.js';

export default async function myLeavesPage(view, { query }) {
  const setting = await api.get('/v1/setting');
  const list = await listPage(view, query, {
    title: 'Cuti saya',
    intro: `Cuti tahunan paling banyak ${setting.annual_leave_days} hari setahun. HRD yang menyetujui.`,
    buttons: html`<button class="button primary" data-action="create">Ajukan cuti</button>`,
    path: '/v1/leaves/mine',
    empty: 'Anda belum pernah mengajukan cuti.',
    columns: [...leaveColumns, { label: '', end: true, cell: (leave) => leave.status === 'pending' && html`<button class="text-button danger" data-action="cancel" data-id="${leave.id}">Batalkan</button>` }],
    actions: {
      create: async () => {
        if (!await formDialog({ title: 'Ajukan cuti', fields: leaveFields, submitLabel: 'Ajukan cuti', submit: (input) => api.post('/v1/leaves/mine', input) })) return;
        toast('Cuti diajukan. Anda diberi tahu setelah HRD memutuskan.');
        await list.reload();
      },
      cancel: async (leave) => {
        if (!await confirmDialog({ title: 'Batalkan pengajuan ini?', text: leave.reason, confirm: 'Batalkan pengajuan', danger: true })) return;
        await api.post(`/v1/leaves/${leave.id}/cancel`);
        await list.reload();
      },
    },
  });
}

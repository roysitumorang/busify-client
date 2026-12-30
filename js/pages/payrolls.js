import { api } from '../api.js';
import { count, month, rupiah, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { status } from '../labels.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export default (view, { query }) => listPage(view, query, {
  title: 'Penggajian',
  intro: 'Dihitung dari kontrak, absensi, perjalanan, dan cuti. HRD menyiapkan, pemilik menyetujui.',
  buttons: html`<button class="button primary" data-action="create">Hitung gaji sebulan</button>`,
  path: '/v1/payrolls',
  empty: 'Belum ada penggajian.',
  columns: [
    { label: 'Bulan', cell: (payroll) => html`<a class="strong" href="#/payrolls/${payroll.id}">${month(payroll.period)}</a>` },
    { label: 'Status', cell: (payroll) => status('payrollStatus', payroll.status) },
    { label: 'Karyawan', end: true, cell: (payroll) => count(payroll.employee_count) },
    { label: 'Total bersih', end: true, cell: (payroll) => rupiah(payroll.total_net_pay) },
  ],
  actions: {
    create: async () => {
      const payroll = await formDialog({
        title: 'Hitung gaji sebulan', fields: [{ name: 'month', label: 'Bulan', type: 'month', value: today().slice(0, 7), max: today().slice(0, 7), placeholder: '2027-06' }],
        submitLabel: 'Hitung gaji',
        submit: ({ month: chosen }) => {
          const [year, monthNumber] = chosen.split('-').map(Number);
          return api.post('/v1/payrolls', { year, month: monthNumber });
        },
      });
      if (payroll) goTo(`/payrolls/${payroll.id}`);
    },
  },
});

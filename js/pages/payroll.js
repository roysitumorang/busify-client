import { api } from '../api.js';
import { count, month, rupiah } from '../format.js';
import { html, render } from '../html.js';
import { status } from '../labels.js';
import { payslipLines } from '../payslip.js';
import { goTo } from '../router.js';
import { hasRole } from '../session.js';
import { confirmDialog, facts, onAction, openDialog, pageHead, table, toast } from '../ui.js';

export default async function payrollPage(view, { params }) {
  const path = `/v1/payrolls/${params.id}`;
  let payroll;
  let payslips;

  async function load() {
    [payroll, payslips] = await Promise.all([api.get(path), api.all(`${path}/payslips`)]);
    const isDraft = payroll.status === 'draft';
    render(view, html`
      ${pageHead({
        title: `Gaji ${month(payroll.period)}`, status: status('payrollStatus', payroll.status), back: '/payrolls', backLabel: 'Semua penggajian',
        buttons: html`
          ${isDraft && hasRole() && html`<button class="button primary" data-action="approve">Setujui</button>`}
          ${isDraft && html`<button class="button" data-action="recalculate">Hitung ulang</button>
            <button class="button danger" data-action="remove">Hapus draf</button>`}
          ${payroll.status === 'approved' && html`<button class="button primary" data-action="pay">Tandai sudah dibayar</button>`}`,
      })}
      ${facts([['Karyawan', count(payroll.employee_count)], ['Total bersih', rupiah(payroll.total_net_pay)]])}
      ${isDraft && !hasRole() && html`<p>Menunggu persetujuan pemilik.</p>`}
      ${table({
        rows: payslips, empty: 'Tidak ada karyawan dengan kontrak pada bulan ini.',
        columns: [
          { label: 'Karyawan', cell: (payslip) => payslip.employee_name },
          { label: 'Hadir', end: true, cell: (payslip) => `${count(payslip.attended_days)} hari` },
          { label: 'Perjalanan', end: true, cell: (payslip) => count(payslip.trip_count) },
          { label: 'Kotor', end: true, cell: (payslip) => rupiah(payslip.gross_pay) },
          { label: 'Potongan', end: true, cell: (payslip) => rupiah(payslip.total_deductions) },
          { label: 'Bersih', end: true, cell: (payslip) => html`<b>${rupiah(payslip.net_pay)}</b>` },
          { label: '', end: true, cell: (payslip) => html`<button class="text-button" data-action="show" data-id="${payslip.id}">Rincian</button>` },
        ],
      })}`);
  }

  const change = async (word, message) => {
    await api.post(`${path}/${word}`);
    toast(message);
    await load();
  };
  onAction(view, {
    show: (button) => openDialog((dialog, close) => {
      const payslip = payslips.find((one) => one.id === button.dataset.id);
      render(dialog, html`<h2>${payslip.employee_name}, ${month(payslip.period)}</h2>${payslipLines(payslip)}
        <div class="dialog-buttons"><button class="button" data-action="close">Tutup</button></div>`);
      onAction(dialog, { close: () => close() });
    }),
    recalculate: () => change('recalculate', 'Gaji dihitung ulang.'),
    approve: async () => {
      if (await confirmDialog({ title: `Setujui gaji ${month(payroll.period)}?`, text: `Total ${rupiah(payroll.total_net_pay)}. Setelah ini angkanya tidak bisa diubah, dan karyawan melihat slip gajinya.`, confirm: 'Setujui' })) {
        await change('approve', 'Gaji disetujui.');
      }
    },
    pay: async () => {
      if (await confirmDialog({ title: 'Tandai sudah dibayar?', text: `Tekan setelah ${rupiah(payroll.total_net_pay)} ditransfer ke semua karyawan.`, confirm: 'Sudah dibayar' })) {
        await change('pay', 'Gaji ditandai sudah dibayar.');
      }
    },
    remove: async () => {
      if (!await confirmDialog({ title: 'Hapus draf ini?', text: 'Bisa dihitung lagi kapan saja.', confirm: 'Hapus draf', danger: true })) return;
      await api.delete(path);
      goTo('/payrolls');
    },
  });
  await load();
}

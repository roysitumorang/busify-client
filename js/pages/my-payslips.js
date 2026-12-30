import { api } from '../api.js';
import { month } from '../format.js';
import { html, render } from '../html.js';
import { payslipLines } from '../payslip.js';
import { pageHead } from '../ui.js';

export default async function myPayslipsPage(view) {
  const payslips = await api.get('/v1/payslips/mine');
  render(view, html`
    ${pageHead({ title: 'Slip gaji' })}
    ${payslips.length === 0 && html`<p class="empty">Belum ada slip gaji. Slip muncul di sini setelah pemilik menyetujui penggajian.</p>`}
    ${payslips.map((payslip) => html`<section class="section"><h2>${month(payslip.period)}</h2>${payslipLines(payslip)}</section>`)}`);
}

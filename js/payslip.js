// The lines of a payslip. The API names two of them itself, in English.

import { count, rupiah } from './format.js';
import { html } from './html.js';
import { table } from './ui.js';

const NAMES = { 'Base salary': 'Gaji pokok', 'Unpaid leave': 'Cuti tanpa gaji' };

export const payslipLines = (payslip) => html`${table({
  rows: payslip.lines,
  columns: [
    { label: 'Komponen', cell: (line) => NAMES[line.name] ?? line.name },
    { label: 'Banyaknya', end: true, cell: (line) => count(line.quantity) },
    { label: 'Tarif', end: true, cell: (line) => rupiah(line.rate) },
    { label: 'Jumlah', end: true, cell: (line) => rupiah(line.kind === 'deduction' ? -line.amount : line.amount) },
  ],
})}<div class="total"><span>Diterima</span><span class="price">${rupiah(payslip.net_pay)}</span></div>`;

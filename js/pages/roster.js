// Who works which shift on which day, and when they clocked in and out.

import { api } from '../api.js';
import { clock, date, datesBetween, minutes, time, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { listPage } from '../list.js';
import { confirmDialog } from '../ui.js';

const LONGEST = 31; // days in one roster

/** The clock times of a day; the page of the employee's own attendance shows them the same way. */
export const attendanceColumns = [
  { label: 'Tanggal', cell: (day) => date(day.work_date) },
  { label: 'Shift', cell: (day) => html`${day.shift_name}<small>${clock(day.starts_at)} sampai ${clock(day.ends_at)}</small>` },
  { label: 'Masuk', cell: (day) => html`${time(day.clock_in_at)}${day.late_minutes > 0 && html`<small>terlambat ${minutes(day.late_minutes)}</small>`}` },
  { label: 'Pulang', cell: (day) => html`${time(day.clock_out_at)}${day.worked_minutes > 0 && html`<small>bekerja ${minutes(day.worked_minutes)}</small>`}` },
];

export default async function rosterPage(view, { query }) {
  const [employees, shifts] = await Promise.all([api.all('/v1/employees'), api.get('/v1/shifts')]);
  const people = employees.map((employee) => ({ value: employee.id, label: employee.full_name }));
  const list = await listPage(view, query.from || query.employee_id ? query : { from: today(), until: today(), ...query }, {
    title: 'Jadwal dan absensi',
    buttons: html`<button class="button primary" data-action="plan">Buat jadwal</button>`,
    path: '/v1/attendances',
    filters: [
      { name: 'employee_id', label: 'Karyawan', type: 'select', options: people },
      { name: 'from', label: 'Dari', type: 'date' },
      { name: 'until', label: 'Sampai', type: 'date' },
    ],
    empty: 'Belum ada jadwal pada tanggal ini.',
    columns: [
      { label: 'Karyawan', cell: (day) => html`<a class="strong" href="#/employees/${day.employee_id}">${day.employee_name}</a>` },
      ...attendanceColumns,
      { label: '', cell: (day) => html`<div class="row-actions"><button class="text-button" data-action="correct" data-id="${day.id}">Koreksi jam</button>
        ${!day.clock_in_at && html`<button class="text-button danger" data-action="remove" data-id="${day.id}">Hapus</button>`}</div>` },
    ],
    actions: {
      plan: async () => {
        const planned = await formDialog({
          title: 'Buat jadwal', intro: `Satu shift untuk semua tanggal, paling lama ${LONGEST} hari sekaligus.`,
          fields: [
            { name: 'employee_id', label: 'Karyawan', type: 'select', options: people },
            { name: 'shift_id', label: 'Shift', type: 'select', options: shifts.map((shift) => ({ value: shift.id, label: `${shift.name} (${clock(shift.starts_at)} sampai ${clock(shift.ends_at)})` })) },
            { name: 'from', label: 'Dari', type: 'date', value: today() },
            { name: 'until', label: 'Sampai', type: 'date', value: today(6) },
            { name: 'days', label: 'Hari kerja', type: 'checks', options: WEEKDAYS, value: ['1', '2', '3', '4', '5', '6'] },
          ],
          submitLabel: 'Buat jadwal',
          submit: ({ employee_id, shift_id, from, until, days }) => api.post('/v1/attendances', {
            employee_id, shift_id, work_dates: datesBetween(from, until).filter((day) => days.includes(String(new Date(day).getUTCDay()))),
          }),
        });
        if (planned) await list.reload();
      },
      correct: async (day) => {
        const corrected = await formDialog({
          title: `Koreksi ${day.employee_name}, ${date(day.work_date)}`,
          fields: [
            { name: 'clock_in_at', label: 'Masuk', type: 'datetime' },
            { name: 'clock_out_at', label: 'Pulang', type: 'datetime', optional: true },
          ],
          values: day, submitLabel: 'Simpan', submit: (input) => api.put(`/v1/attendances/${day.id}`, input),
        });
        if (corrected) await list.reload();
      },
      remove: async (day) => {
        if (!await confirmDialog({ title: 'Hapus jadwal hari ini?', text: `${day.employee_name}, ${date(day.work_date)}, ${day.shift_name}.`, confirm: 'Hapus', danger: true })) return;
        await api.delete(`/v1/attendances/${day.id}`);
        await list.reload();
      },
    },
  });
}

const WEEKDAYS = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'].map((label, value) => ({ value: String(value), label }));

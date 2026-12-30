import { api } from '../api.js';
import { clock, minutes, time, today } from '../format.js';
import { html, render } from '../html.js';
import { onAction, pageHead, table, toast } from '../ui.js';
import { attendanceColumns } from './roster.js';

export default async function myAttendancePage(view) {
  const { rows } = await api.get('/v1/attendances/mine', { from: today(-30), until: today(14), limit: 60 });
  render(view, html`
    ${pageHead({ title: 'Absensi saya' })}
    ${clockSection(rows)}
    <section class="section"><h2>Sebulan terakhir dan dua minggu ke depan</h2>
      ${table({ columns: attendanceColumns, rows, empty: 'Belum ada jadwal kerja untuk Anda.' })}</section>`);
  onAction(view, clockActions(async (message) => {
    toast(message);
    await myAttendancePage(view);
  }));
}

/** Today's shift with the button to clock in or out. days: from yesterday on, because a night shift ends today. */
export function clockSection(days) {
  const open = days.find((day) => day.clock_in_at && !day.clock_out_at);
  const shift = open ?? days.find((day) => day.work_date === today());
  if (!shift) return html`<p>Anda tidak punya shift hari ini.</p>`;
  const hours = `${shift.shift_name}, ${clock(shift.starts_at)} sampai ${clock(shift.ends_at)}`;
  if (open) {
    return html`<section class="pay"><h2>Anda sedang bekerja</h2><p>${hours}. Masuk pukul ${time(open.clock_in_at)}${open.late_minutes > 0 && `, terlambat ${minutes(open.late_minutes)}`}.</p>
      <div><button class="button primary" data-action="clockOut">Absen pulang</button></div></section>`;
  }
  if (shift.clock_out_at) {
    return html`<p>Shift Anda hari ini sudah selesai: ${time(shift.clock_in_at)} sampai ${time(shift.clock_out_at)}, ${minutes(shift.worked_minutes)}.</p>`;
  }
  return html`<section class="pay"><h2>Shift Anda hari ini</h2><p>${hours}</p>
    <div><button class="button primary" data-action="clockIn">Absen masuk</button></div></section>`;
}

export const clockActions = (done) => ({
  clockIn: async () => {
    const day = await api.post('/v1/attendances/clock_in');
    await done(day.late_minutes > 0 ? `Absen masuk tercatat, terlambat ${minutes(day.late_minutes)}.` : 'Absen masuk tercatat.');
  },
  clockOut: async () => {
    await api.post('/v1/attendances/clock_out');
    await done('Absen pulang tercatat.');
  },
});

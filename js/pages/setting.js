import { api } from '../api.js';
import { formFields, onSubmit } from '../forms.js';
import { html, render } from '../html.js';
import { pageHead, toast } from '../ui.js';

const SECTIONS = [
  { title: 'Perusahaan', fields: [
    { name: 'company_name', label: 'Nama perusahaan', maxlength: 100, hint: 'Tertulis di tiket dan email.' },
    { name: 'phone', label: 'Nomor telepon', type: 'tel', optional: true, maxlength: 30 },
    { name: 'address', label: 'Alamat', type: 'textarea', optional: true, maxlength: 500 },
  ] },
  { title: 'Booking dan pembatalan', fields: [
    { name: 'seat_hold_minutes', label: 'Kursi disimpan (menit)', type: 'number', min: 1, hint: 'Untuk booking yang belum dibayar.' },
    { name: 'free_cancellation_hours', label: 'Uang kembali penuh sampai (jam sebelum berangkat)', type: 'number', min: 0 },
    { name: 'no_refund_hours', label: 'Tidak ada uang kembali mulai (jam sebelum berangkat)', type: 'number', min: 0 },
    { name: 'cancellation_fee_percent', label: 'Potongan di antara keduanya (%)', type: 'number', min: 0, max: 100 },
  ] },
  { title: 'Armada dan karyawan', fields: [
    { name: 'bus_turnaround_minutes', label: 'Jeda bus antar perjalanan (menit)', type: 'number', min: 0 },
    { name: 'annual_leave_days', label: 'Cuti tahunan (hari)', type: 'number', min: 0 },
    { name: 'reminder_days', label: 'Ingatkan sebelum habis (hari)', type: 'number', min: 1, hint: 'Dokumen bus, SIM, dan servis berkala.' },
    { name: 'reminder_km', label: 'Ingatkan sebelum servis (km)', type: 'number', min: 0 },
  ] },
];

export default async function settingPage(view) {
  const setting = await api.get('/v1/setting');
  const fields = SECTIONS.flatMap((section) => section.fields);
  render(view, html`
    ${pageHead({ title: 'Pengaturan' })}
    <form class="section">
      ${SECTIONS.map((section) => html`<section class="section"><h2>${section.title}</h2>${formFields(section.fields, setting)}</section>`)}
      <p class="problem" role="alert"></p>
      <div><button type="submit" class="button primary">Simpan pengaturan</button></div>
    </form>`);
  onSubmit(view.querySelector('form'), fields, async (input) => {
    await api.put('/v1/setting', { ...setting, ...input });
    toast('Pengaturan disimpan.');
  });
}

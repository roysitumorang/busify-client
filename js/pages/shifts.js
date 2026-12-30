import { clock } from '../format.js';
import { simpleListPage } from '../simple-list.js';

export default (view, { query }) => simpleListPage(view, query, {
  title: 'Shift', noun: 'shift', path: '/v1/shifts',
  columns: [
    { label: 'Nama', cell: (shift) => shift.name },
    { label: 'Jam kerja', cell: (shift) => `${clock(shift.starts_at)} sampai ${clock(shift.ends_at)}` },
    { label: 'Toleransi terlambat', cell: (shift) => `${shift.late_tolerance_minutes} menit` },
  ],
  fields: [
    { name: 'name', label: 'Nama', maxlength: 50, wide: true },
    { name: 'starts_at', label: 'Jam mulai', type: 'time' },
    { name: 'ends_at', label: 'Jam selesai', type: 'time', hint: 'Lebih awal dari jam mulai berarti selesai besoknya.' },
    { name: 'late_tolerance_minutes', label: 'Toleransi terlambat (menit)', type: 'number', min: 0, max: 240, value: 15 },
  ],
});

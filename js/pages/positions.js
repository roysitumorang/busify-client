import { choices, labels } from '../labels.js';
import { simpleListPage } from '../simple-list.js';

export default (view, { query }) => simpleListPage(view, query, {
  title: 'Jabatan', noun: 'jabatan', path: '/v1/positions',
  intro: 'Jenis pekerjaan menentukan tugas yang bisa diberikan: hanya sopir yang bisa menyetir, hanya mekanik yang mengerjakan perintah kerja.',
  filters: [{ name: 'q', label: 'Nama' }],
  columns: [
    { label: 'Nama', cell: (position) => position.name },
    { label: 'Jenis pekerjaan', cell: (position) => labels.jobType[position.job_type] },
  ],
  fields: [
    { name: 'name', label: 'Nama', maxlength: 100 },
    { name: 'job_type', label: 'Jenis pekerjaan', type: 'select', options: choices('jobType') },
  ],
});

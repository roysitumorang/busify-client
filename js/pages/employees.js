import { api } from '../api.js';
import { date } from '../format.js';
import { formDialog } from '../forms.js';
import { html } from '../html.js';
import { labels } from '../labels.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export const employeeFields = async () => [
  { name: 'full_name', label: 'Nama lengkap', maxlength: 100, wide: true },
  { name: 'employee_number', label: 'Nomor karyawan', maxlength: 30 },
  { name: 'position_id', label: 'Jabatan', type: 'select', options: await positionChoices() },
  { name: 'national_id_number', label: 'NIK', maxlength: 16, hint: '16 angka' },
  { name: 'birth_date', label: 'Tanggal lahir', type: 'date' },
  { name: 'phone', label: 'Nomor telepon', type: 'tel', maxlength: 30 },
  { name: 'joined_on', label: 'Tanggal masuk', type: 'date' },
  { name: 'address', label: 'Alamat', type: 'textarea', optional: true, maxlength: 500 },
];

const positionChoices = async () => (await api.all('/v1/positions')).map((position) => ({ value: position.id, label: position.name }));

export default async function employeesPage(view, { query }) {
  await listPage(view, query, {
    title: 'Karyawan',
    buttons: html`<button class="button primary" data-action="create">Tambah karyawan</button>`,
    path: '/v1/employees',
    filters: [
      { name: 'q', label: 'Nama' },
      { name: 'position_id', label: 'Jabatan', type: 'select', options: await positionChoices() },
    ],
    empty: 'Tidak ada karyawan yang cocok.',
    columns: [
      { label: 'Nama', cell: (employee) => html`<a class="strong" href="#/employees/${employee.id}">${employee.full_name}</a><small>${employee.employee_number}</small>` },
      { label: 'Jabatan', cell: (employee) => html`${employee.position_name}<small>${labels.jobType[employee.job_type]}</small>` },
      { label: 'Telepon', cell: (employee) => employee.phone },
      { label: 'Masuk', cell: (employee) => html`${date(employee.joined_on)}${employee.left_on && html`<small>sampai ${date(employee.left_on)}</small>`}` },
    ],
    actions: {
      create: async () => {
        const employee = await formDialog({ title: 'Tambah karyawan', fields: await employeeFields(), submitLabel: 'Tambah karyawan', submit: (input) => api.post('/v1/employees', input) });
        if (employee) goTo(`/employees/${employee.id}`);
      },
    },
  });
}

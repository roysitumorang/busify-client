import { api } from '../api.js';
import { dateTime } from '../format.js';
import { formDialog, toBase64 } from '../forms.js';
import { html } from '../html.js';
import { choices, labels } from '../labels.js';
import { simpleListPage } from '../simple-list.js';
import { toast } from '../ui.js';

const PASSWORD = { name: 'password', label: 'Kata sandi', type: 'password', autocomplete: 'new-password', hint: 'Paling sedikit 8 huruf atau angka.' };

const fields = async (user) => [
  { name: 'full_name', label: 'Nama lengkap', maxlength: 100, wide: true },
  { name: 'username', label: 'Nama pengguna', maxlength: 50 },
  { name: 'role', label: 'Peran', type: 'select', options: choices('role'), hint: '"Kru & staf" untuk yang hanya perlu tugas, absensi, dan slip gajinya sendiri.' },
  { name: 'employee_id', label: 'Karyawan', type: 'select', optional: true, wide: true, hint: 'Supaya absensi, cuti, dan slip gajinya muncul di akun ini.',
    options: (await api.all('/v1/employees')).map((employee) => ({ value: employee.id, label: `${employee.full_name} (${employee.employee_number})` })) },
  // changed with its own button
  ...(user ? [] : [PASSWORD]),
];

export default (view, { query }) => simpleListPage(view, query, {
  title: 'Akun', noun: 'akun', path: '/v1/users', nameOf: (user) => `akun ${user.username}`,
  filters: [{ name: 'q', label: 'Nama' }, { name: 'role', label: 'Peran', type: 'select', options: choices('role') }],
  columns: [
    { label: 'Nama', cell: (user) => html`${user.full_name}<small>${user.username}</small>` },
    { label: 'Peran', cell: (user) => labels.role[user.role] },
    { label: 'Dikunci', cell: (user) => user.locked_until && new Date(user.locked_until) > new Date() && `sampai ${dateTime(user.locked_until)}` },
  ],
  more: (user) => html`<button class="text-button" data-action="password" data-id="${user.id}">Kata sandi baru</button>`,
  actions: {
    password: async (user) => {
      const changed = await formDialog({
        title: `Kata sandi baru untuk ${user.username}`, intro: 'Akun ini harus masuk lagi di semua perangkatnya.', fields: [PASSWORD],
        submitLabel: 'Ganti kata sandi', submit: ({ password }) => api.put(`/v1/users/${user.id}/password`, { new_password: toBase64(password) }),
      });
      if (changed) toast('Kata sandi diganti.');
    },
  },
  fields,
  toInput: ({ password, ...input }) => (password ? { ...input, password: toBase64(password) } : input),
});

// One employee: contracts, driving licences and what is added to or taken from the salary.

import { api } from '../api.js';
import { date, rupiah, today } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { choices, labels } from '../labels.js';
import { goTo } from '../router.js';
import { confirmDialog, facts, onAction, pageHead, table } from '../ui.js';
import { employeeFields } from './employees.js';

export default async function employeePage(view, { params }) {
  const path = `/v1/employees/${params.id}`;
  let employee;

  async function load() {
    let contracts, licences, components;
    [employee, contracts, licences, components] = await Promise.all([
      api.get(path), api.get(`${path}/contracts`), api.get(`${path}/driving_licences`), api.get(`${path}/salary_components`),
    ]);
    render(view, html`
      ${pageHead({
        title: employee.full_name, back: '/employees', backLabel: 'Semua karyawan',
        buttons: html`
          <a class="button" href="#/roster?employee_id=${employee.id}">Absensi</a>
          <button class="button" data-action="edit">Ubah</button>
          <button class="button danger" data-action="remove">Hapus</button>`,
      })}
      ${facts([
        ['Nomor karyawan', employee.employee_number], ['Jabatan', employee.position_name], ['Telepon', employee.phone],
        ['NIK', employee.national_id_number], ['Tanggal lahir', date(employee.birth_date)], ['Masuk', date(employee.joined_on)],
        ['Hari kerja terakhir', date(employee.left_on)], ['Alamat', employee.address],
      ])}
      <section class="section">
        <div class="section-head"><h2>Kontrak</h2><button class="button" data-action="addContract">Tambah kontrak</button></div>
        ${table({
          rows: contracts, empty: 'Belum ada kontrak, jadi belum ikut penggajian.',
          columns: [
            { label: 'Jenis', cell: (contract) => labels.contract[contract.contract_type] },
            { label: 'Masa', cell: (contract) => (contract.ends_on ? `${date(contract.starts_on)} sampai ${date(contract.ends_on)}` : `Sejak ${date(contract.starts_on)}`) },
            { label: 'Gaji pokok', end: true, cell: (contract) => rupiah(contract.base_salary) },
            { label: '', end: true, cell: (contract) => (!contract.ends_on || contract.ends_on >= today()) && html`<button class="text-button" data-action="endContract" data-id="${contract.id}">Akhiri</button>` },
          ],
        })}
      </section>
      ${(employee.job_type === 'driver' || licences.length > 0) && html`<section class="section">
        <div class="section-head"><h2>SIM</h2><button class="button" data-action="addLicence">Tambah SIM</button></div>
        <p class="intro">Menyetir bus memerlukan SIM B1 Umum atau B2 Umum yang berlaku sampai bus tiba.</p>
        ${table({
          rows: licences, empty: 'Belum ada SIM, jadi belum bisa ditugaskan menyetir.',
          columns: [
            { label: 'Golongan', cell: (licence) => labels.licence[licence.licence_class] },
            { label: 'Nomor', cell: (licence) => licence.licence_number },
            { label: 'Berlaku sampai', cell: (licence) => html`${date(licence.expires_on)} ${licence.expires_on < today() && html`<span class="status alert">Habis</span>`}` },
            { label: '', end: true, cell: (licence) => html`<button class="text-button danger" data-action="removeLicence" data-id="${licence.id}">Hapus</button>` },
          ],
        })}
      </section>`}
      <section class="section">
        <div class="section-head"><h2>Tunjangan dan potongan</h2><button class="button" data-action="addComponent">Tambah komponen</button></div>
        ${table({
          rows: components, empty: 'Belum ada. Pajak (PPh 21) dan BPJS juga dicatat di sini sebagai potongan.',
          columns: [
            { label: 'Nama', cell: (component) => component.name },
            { label: 'Jenis', cell: (component) => labels.component[component.kind] },
            { label: 'Dihitung', cell: (component) => labels.calculation[component.calculation] },
            { label: 'Jumlah', end: true, cell: (component) => rupiah(component.amount) },
            { label: '', end: true, cell: (component) => html`<button class="text-button danger" data-action="removeComponent" data-id="${component.id}">Hapus</button>` },
          ],
        })}
      </section>`);
  }

  const ask = async (form) => { if (await formDialog(form)) await load(); };
  const remove = async (title, text, route) => {
    if (await confirmDialog({ title, text, confirm: 'Hapus', danger: true })) {
      await api.delete(route);
      await load();
    }
  };
  onAction(view, {
    edit: async () => ask({
      title: `Ubah ${employee.full_name}`,
      fields: [...await employeeFields(), { name: 'left_on', label: 'Hari kerja terakhir', type: 'date', optional: true, hint: 'Kontrak dan gaji berhenti pada hari ini.' }],
      values: employee, submitLabel: 'Simpan', submit: (input) => api.put(path, input),
    }),
    remove: async () => {
      if (!await confirmDialog({ title: `Hapus ${employee.full_name}?`, text: 'Untuk karyawan yang salah ketik. Karyawan yang berhenti: isi hari kerja terakhirnya lewat Ubah.', confirm: 'Hapus', danger: true })) return;
      await api.delete(path);
      goTo('/employees');
    },
    addContract: () => ask({
      title: 'Tambah kontrak',
      fields: [
        { name: 'contract_type', label: 'Jenis', type: 'select', options: choices('contract') },
        { name: 'base_salary', label: 'Gaji pokok per bulan (Rp)', type: 'money' },
        { name: 'starts_on', label: 'Mulai', type: 'date' },
        { name: 'ends_on', label: 'Sampai', type: 'date', optional: true, hint: 'Hanya untuk karyawan kontrak.' },
      ],
      submitLabel: 'Tambah kontrak', submit: (input) => api.post(`${path}/contracts`, input),
    }),
    endContract: (button) => ask({
      title: 'Akhiri kontrak', fields: [{ name: 'ends_on', label: 'Hari terakhir', type: 'date', value: today() }],
      submitLabel: 'Akhiri kontrak', danger: true, submit: (input) => api.put(`/v1/contracts/${button.dataset.id}/end`, input),
    }),
    addLicence: () => ask({
      title: 'Tambah SIM',
      fields: [
        { name: 'licence_class', label: 'Golongan', type: 'select', options: choices('licence') },
        { name: 'licence_number', label: 'Nomor', maxlength: 30 },
        { name: 'expires_on', label: 'Berlaku sampai', type: 'date' },
      ],
      submitLabel: 'Tambah SIM', submit: (input) => api.post(`${path}/driving_licences`, input),
    }),
    removeLicence: (button) => remove('Hapus SIM ini?', 'Untuk SIM yang salah ketik. Perpanjangan dicatat sebagai SIM baru.', `/v1/driving_licences/${button.dataset.id}`),
    addComponent: () => ask({
      title: 'Tambah tunjangan atau potongan',
      fields: [
        { name: 'name', label: 'Nama', maxlength: 100, wide: true, placeholder: 'Uang makan' },
        { name: 'kind', label: 'Jenis', type: 'select', options: choices('component') },
        { name: 'calculation', label: 'Dihitung', type: 'select', options: choices('calculation') },
        { name: 'amount', label: 'Jumlah (Rp)', type: 'money', min: 1 },
      ],
      submitLabel: 'Tambah komponen', submit: (input) => api.post(`${path}/salary_components`, input),
    }),
    removeComponent: (button) => remove('Hapus komponen ini?', 'Berlaku mulai perhitungan gaji berikutnya.', `/v1/salary_components/${button.dataset.id}`),
  });
  await load();
}

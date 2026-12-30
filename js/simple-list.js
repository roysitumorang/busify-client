// A list whose records are added, changed and removed in a dialog: positions, shifts, cities, accounts …

import { api } from './api.js';
import { formDialog } from './forms.js';
import { html } from './html.js';
import { listPage } from './list.js';
import { confirmDialog } from './ui.js';

/**
 * @param options as listPage in list.js, and:
 *   noun: what one record is called ("jabatan")
 *   fields: the fields of its form, or a function that makes them
 *   toInput: changes what was typed into what the API wants; toValues: the other way
 *   nameOf: the name of a record, for the question before removing it
 *   more: other buttons of a row
 */
export async function simpleListPage(view, query, options) {
  const { path, noun, fields, toInput = (input) => input, toValues = (row) => row, nameOf = (row) => row.name, more, actions } = options;
  const formOf = async (row) => (typeof fields === 'function' ? fields(row) : fields);
  const list = await listPage(view, query, {
    ...options,
    buttons: html`<button class="button primary" data-action="create">Tambah ${noun}</button>`,
    columns: [...options.columns, { label: '', cell: (row) => html`<div class="row-actions">${more?.(row)}
      <button class="text-button" data-action="edit" data-id="${row.id}">Ubah</button>
      <button class="text-button danger" data-action="remove" data-id="${row.id}">Hapus</button></div>` }],
    actions: {
      ...actions,
      create: async () => {
        if (await formDialog({ title: `Tambah ${noun}`, fields: await formOf(), submitLabel: `Tambah ${noun}`, submit: (input) => api.post(path, toInput(input)) })) await list.reload();
      },
      edit: async (row) => {
        if (await formDialog({ title: `Ubah ${nameOf(row)}`, fields: await formOf(row), values: toValues(row), submitLabel: 'Simpan', submit: (input) => api.put(`${path}/${row.id}`, toInput(input, row)) })) await list.reload();
      },
      remove: async (row) => {
        if (!await confirmDialog({ title: `Hapus ${nameOf(row)}?`, text: 'Data lama yang memakainya tetap ada.', confirm: 'Hapus', danger: true })) return;
        await api.delete(`${path}/${row.id}`);
        await list.reload();
      },
    },
  });
  return list;
}

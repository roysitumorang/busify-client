// Forms described by a list of fields:
//   { name: 'price', label: 'Harga', type: 'money' }
// type: text (when left out), textarea, email, tel, password, number, money, date, time, datetime, month, select, checks
// optional: may be empty. hint: a line under the field. options: [{value, label}] for select and checks.

import { toInstant, toLocal } from './format.js';
import { html, render } from './html.js';
import { onAction, openDialog } from './ui.js';

const INPUT_TYPES = { datetime: 'datetime-local', money: 'number' };

// the filters of a list are still on the page while its dialog is open, often with a field of the same name
const idOf = (field) => `${field.isFilter ? 'filter' : 'field'}-${field.name}`;

function control(field, value) {
  const id = idOf(field);
  if (field.type === 'select') {
    return html`<select id="${id}" name="${field.name}" ${!field.optional && 'required'}>
      <option value="">${field.placeholder ?? (field.optional ? 'Tidak ada' : 'Pilih')}</option>
      ${field.options.map((option) => (String(option.value) === String(value ?? '')
        ? html`<option value="${option.value}" selected>${option.label}</option>`
        : html`<option value="${option.value}">${option.label}</option>`))}
    </select>`;
  }
  if (field.type === 'textarea') {
    return html`<textarea id="${id}" name="${field.name}" rows="3" ${required(field)}>${value ?? ''}</textarea>`;
  }
  const type = INPUT_TYPES[field.type] ?? field.type ?? 'text';
  const shown = field.type === 'datetime' && value ? toLocal(value) : field.type === 'time' && value ? value.slice(0, 5) : value;
  return html`<input id="${id}" name="${field.name}" type="${type}" value="${shown ?? ''}" ${required(field)}
    ${attribute('min', field.min ?? (field.type === 'money' ? 0 : undefined))} ${attribute('max', field.max)}
    ${attribute('maxlength', field.maxlength)} ${attribute('autocomplete', field.autocomplete ?? 'off')}
    ${attribute('inputmode', field.type === 'money' ? 'numeric' : undefined)} ${attribute('placeholder', field.placeholder)}
    ${attribute('step', type === 'number' ? field.step ?? 1 : undefined)}>`;
}

const required = (field) => !field.optional && html`required`;
const attribute = (name, value) => value !== undefined && html`${name}="${value}"`;

/** The fields of a form as html. values: what is filled in at first, by name. */
export function formFields(fields, values = {}) {
  return html`<div class="fields">${fields.map((field) => {
    const value = values[field.name] ?? field.value;
    if (field.type === 'checks') {
      return html`<fieldset class="field wide"><legend>${field.label}</legend><div class="checks">
        ${field.options.map((option) => html`<label><input type="checkbox" name="${field.name}" value="${option.value}"
          ${(value ?? []).includes(option.value) && html`checked`}> ${option.label}</label>`)}</div></fieldset>`;
    }
    return html`<div class="field ${field.type === 'textarea' || field.wide ? 'wide' : ''}">
      <label for="${idOf(field)}">${field.label}${field.optional && !field.isFilter && html` <span class="optional">boleh kosong</span>`}</label>
      ${control(field, value)}
      ${field.hint && html`<p class="hint">${field.hint}</p>`}</div>`;
  })}</div>`;
}

/** What was typed, as the API wants it: numbers as numbers, times as instants, empty as null. */
export function readForm(form, fields) {
  const data = new FormData(form);
  return Object.fromEntries(fields.map((field) => {
    if (field.type === 'checks') return [field.name, data.getAll(field.name)];
    const text = field.type === 'password' ? data.get(field.name) : (data.get(field.name) ?? '').trim();
    if (text === '') return [field.name, null];
    if (field.type === 'number' || field.type === 'money') return [field.name, Number(text)];
    if (field.type === 'datetime') return [field.name, toInstant(text)];
    return [field.name, text];
  }));
}

/** Runs `submit(values)` when the form is sent. What the API refuses is shown above the buttons, with everything still filled in. */
export function onSubmit(form, fields, submit) {
  form.addEventListener('submit', async (event) => {
    event.preventDefault();
    const button = form.querySelector('[type=submit]');
    const problem = form.querySelector('.problem');
    if (button.disabled) return;
    button.disabled = true;
    problem.textContent = '';
    try {
      await submit(readForm(form, fields));
    } catch (error) {
      if (error.status === undefined) console.error(error);
      problem.textContent = error.status === undefined ? 'Ada kesalahan di halaman ini. Muat ulang, lalu coba lagi.' : error.message;
    } finally {
      button.disabled = false;
    }
  });
}

/**
 * Asks for the fields in a dialog. It closes once submit(values) worked, and answers what submit answered;
 * undefined when the person closed it.
 */
export function formDialog({ title, intro, fields, values, submitLabel, danger = false, submit }) {
  return openDialog((dialog, close) => {
    render(dialog, html`
      <form>
        <h2>${title}</h2>
        ${intro && html`<p>${intro}</p>`}
        ${formFields(fields, values)}
        <p class="problem" role="alert"></p>
        <div class="dialog-buttons">
          <button type="button" class="button" data-action="close">Kembali</button>
          <button type="submit" class="button ${danger ? 'danger' : 'primary'}">${submitLabel}</button>
        </div>
      </form>`);
    onAction(dialog, { close: () => close() });
    onSubmit(dialog.querySelector('form'), fields, async (input) => close((await submit(input)) ?? true));
  });
}

/** base64, the way the API wants passwords */
export const toBase64 = (text) => btoa(String.fromCharCode(...new TextEncoder().encode(text)));

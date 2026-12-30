// Small pieces every page uses: messages, dialogs, tables, buttons.

import { html, render } from './html.js';

/** Shows a message at the bottom for a few seconds. kind: 'done' or 'error' */
export function toast(message, kind = 'done', link) {
  const element = document.createElement('div');
  element.className = `toast ${kind}`;
  render(element, link ? html`<a href="#${link}">${message}</a>` : html`${message}`);
  document.getElementById('toasts').append(element);
  setTimeout(() => element.remove(), kind === 'error' ? 8000 : 5000);
}

/**
 * Runs a function for a click on any button with data-action inside the element, also one that is put there later:
 *   onAction(view, { pay: (button) => … })     <button data-action="pay">
 * The button can't be clicked again until the function is done. What goes wrong is shown.
 */
export function onAction(element, actions) {
  element.addEventListener('click', async (event) => {
    const button = event.target.closest('[data-action]');
    if (!button || !element.contains(button) || !(button.dataset.action in actions)) return;
    event.preventDefault();
    await whileBusy(button, () => actions[button.dataset.action](button));
  });
}

export async function whileBusy(button, run) {
  if (button.disabled) return;
  button.disabled = true;
  try {
    await run();
  } catch (error) {
    showError(error);
  } finally {
    button.disabled = false;
  }
}

export function showError(error) {
  if (error.name !== 'ApiError' && error.status === undefined) console.error(error);
  toast(error.status === undefined ? 'Ada kesalahan di halaman ini. Muat ulang, lalu coba lagi.' : error.message, 'error');
}

/** A dialog over the page. fill(dialog, close) writes it; the promise gets what close(…) was given. */
export function openDialog(fill) {
  return new Promise((resolve) => {
    const dialog = document.createElement('dialog');
    let answer;
    const close = (value) => {
      answer = value;
      dialog.close();
    };
    dialog.addEventListener('close', () => {
      dialog.remove();
      resolve(answer);
    });
    // another page: the question isn't about it
    window.addEventListener('hashchange', () => close(), { once: true });
    document.body.append(dialog);
    fill(dialog, close);
    dialog.showModal();
  });
}

/** Asks before something that can't be undone. Answers true or false. */
export async function confirmDialog({ title, text, confirm, danger = false }) {
  return Boolean(await openDialog((dialog, close) => {
    render(dialog, html`
      <h2>${title}</h2>
      <p>${text}</p>
      <div class="dialog-buttons">
        <button class="button" data-action="no">Kembali</button>
        <button class="button ${danger ? 'danger' : 'primary'}" data-action="yes" autofocus>${confirm}</button>
      </div>`);
    onAction(dialog, { no: () => close(false), yes: () => close(true) });
  }));
}

/**
 * A table; on a phone every row becomes a block with the column names in it.
 * columns: [{ label, cell: (row) => text or html`…`, end: true for numbers }]
 */
export function table({ columns, rows, empty = 'Belum ada data.' }) {
  if (rows.length === 0) return html`<p class="empty">${empty}</p>`;
  return html`
    <table class="table">
      <thead><tr>${columns.map((column) => html`<th scope="col" class="${column.end ? 'end' : ''}">${column.label}</th>`)}</tr></thead>
      <tbody>${rows.map((row) => html`
        <tr>${columns.map((column) => html`<td class="${column.end ? 'end' : ''}" data-label="${column.label}"><div>${column.cell(row)}</div></td>`)}</tr>`)}
      </tbody>
    </table>`;
}

/** Names and values: facts([['Nomor polisi', 'BK 7001 AA'], …]). Empty values are left out. */
export function facts(pairs) {
  return html`<dl class="facts">${pairs
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([name, value]) => html`<div><dt>${name}</dt><dd>${value}</dd></div>`)}</dl>`;
}

/** The top of a page: where to go back to, the title, and its buttons. */
export function pageHead({ title, back, backLabel, buttons, status }) {
  return html`
    <header class="page-head">
      ${back && html`<a class="back" href="#${back}">${backLabel}</a>`}
      <div class="page-title"><h1>${title}</h1>${status}</div>
      ${buttons && html`<div class="buttons">${buttons}</div>`}
    </header>`;
}

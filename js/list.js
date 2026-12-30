// A page with a list: filters, a table and pages. The filters are kept in the address, so "back" finds them again.

import { api, onlyLatest } from './api.js';
import { count } from './format.js';
import { formFields, readForm } from './forms.js';
import { html, render } from './html.js';
import { replaceQuery } from './router.js';
import { onAction, pageHead, showError, table } from './ui.js';

/**
 * @param view the element of the page
 * @param query the filters in the address
 * @param options
 *   title, intro, buttons: the top of the page
 *   path: the route of the API; params: what is always asked; keep: what else stays in the address
 *   filters: fields such as forms.js has, each with the name of a query parameter
 *   columns, empty: see table() in ui.js
 *   actions: { name: (row, button) => … }, for <button data-action="name" data-id="…"> in a row, and for buttons on top
 * @returns { reload } to call after a change
 */
export async function listPage(view, query, options) {
  const { path, params, keep, filters = [], columns, empty, actions = {} } = options;
  let page = Number(query.page) || 1;
  let rows = [];
  const ask = onlyLatest();
  render(view, html`
    ${pageHead(options)}
    ${options.intro && html`<p class="intro">${options.intro}</p>`}
    ${filters.length > 0 && html`<form class="filters" role="search">${formFields(filters.map((filter) => ({ optional: true, isFilter: true, placeholder: filter.type === 'select' ? 'Semua' : undefined, ...filter })), query)}</form>`}
    <div class="list" aria-live="polite"></div>`);
  const form = view.querySelector('.filters');
  const list = view.querySelector('.list');
  const fields = filters.map((filter) => ({ ...filter, optional: true }));

  async function reload() {
    const chosen = form ? readForm(form, fields) : {};
    replaceQuery({ ...keep, ...chosen, page: page > 1 ? page : null });
    const answer = await ask(api.get(path, { ...params, ...chosen, page, limit: 20 }));
    if (!answer) return;
    // some routes answer a plain list, without pages
    rows = Array.isArray(answer) ? answer : answer.rows;
    render(list, html`${table({ columns, rows, empty })}${answer.pages > 1 && pager(answer)}`);
  }

  form?.addEventListener('submit', (event) => event.preventDefault());
  let waiting;
  form?.addEventListener('input', (event) => {
    page = 1;
    clearTimeout(waiting);
    // not at every letter
    waiting = setTimeout(() => reload().catch(showError), event.target.tagName === 'SELECT' ? 0 : 350);
  });
  onAction(view, {
    page: async (button) => {
      page = Number(button.dataset.page);
      await reload();
      view.scrollIntoView();
    },
    ...Object.fromEntries(Object.entries(actions).map(([name, action]) => [
      name, (button) => action(rows.find((row) => row.id === button.dataset.id), button),
    ])),
  });
  await reload();
  return { reload };
}

function pager({ page, pages, total }) {
  return html`
    <nav class="pager" aria-label="Halaman">
      <button class="button" data-action="page" data-page="${page - 1}" ${page <= 1 && html`disabled`}>Sebelumnya</button>
      <span>Halaman ${page} dari ${pages}, ${count(total)} data</span>
      <button class="button" data-action="page" data-page="${page + 1}" ${page >= pages && html`disabled`}>Berikutnya</button>
    </nav>`;
}

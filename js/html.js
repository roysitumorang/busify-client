// A template that escapes everything put into it:
//   html`<td>${booking.contact_name}</td>`
// A name such as "<script>" is shown, never run. Only another html`…` is put in as it is.

class Html {
  constructor(text) { this.text = text; }
  toString() { return this.text; }
}

const ENTITIES = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };

function toText(value) {
  if (value === null || value === undefined || value === false || value === true) return '';
  if (value instanceof Html) return value.text;
  if (Array.isArray(value)) return value.map(toText).join('');
  return String(value).replace(/[&<>"']/g, (character) => ENTITIES[character]);
}

/** null, undefined, true and false show nothing, so `${isPaid && html`…`}` works. A list shows all its items. */
export function html(strings, ...values) {
  return new Html(strings.reduce((text, string, index) => text + toText(values[index - 1]) + string));
}

/** Puts a template on the page. */
export function render(element, template) {
  if (!(template instanceof Html)) throw new TypeError('render needs an html`…` template');
  element.innerHTML = template.text;
}

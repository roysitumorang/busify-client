import assert from 'node:assert/strict';
import { test } from 'node:test';
import { html } from '../js/html.js';

test('text that someone typed is shown, never run', () => {
  const name = '<img src=x onerror="alert(1)">\'&';
  assert.equal(String(html`<p title="${name}">${name}</p>`),
    '<p title="&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&#39;&amp;">&lt;img src=x onerror=&quot;alert(1)&quot;&gt;&#39;&amp;</p>');
});

test('templates fit in each other, and lists show all their items', () => {
  assert.equal(String(html`<ul>${['a', '<b>'].map((item) => html`<li>${item}</li>`)}</ul>`), '<ul><li>a</li><li>&lt;b&gt;</li></ul>');
});

test('nothing is shown for null, undefined and booleans, but 0 is', () => {
  assert.equal(String(html`${null}${undefined}${false}${true}${0}`), '0');
});

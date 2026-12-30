import assert from 'node:assert/strict';
import { test } from 'node:test';
import { onlyLatest, toQuery } from '../js/api.js';

test('a slow older answer never replaces a newer one', async () => {
  const ask = onlyLatest();
  const slow = Promise.withResolvers();
  const older = ask(slow.promise);
  assert.equal(await ask(Promise.resolve('new')), 'new');
  slow.resolve('old');
  assert.equal(await older, null);
});

test('an error of an older question is forgotten too, the last one is told', async () => {
  const ask = onlyLatest();
  const older = ask(Promise.reject(new Error('old')));
  const newer = ask(Promise.reject(new Error('new')));
  assert.equal(await older, null);
  await assert.rejects(newer, /new/);
});

test('empty filters are left out of the address', () => {
  assert.equal(toQuery({ q: 'a b', page: 2, status: '', date: null }), '?q=a%20b&page=2');
  assert.equal(toQuery({}), '');
});

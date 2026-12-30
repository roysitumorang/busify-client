import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { test } from 'node:test';
import { translate } from '../js/messages.js';

test('what the API can say is translated', () => {
  // examples of the messages of busify, one per line; add a new one here first
  const messages = readFileSync(new URL('api-messages.txt', import.meta.url), 'utf8').trim().split('\n');
  assert.deepEqual(messages.filter((message) => translate(message) === message), []);
});

test('arguments and several problems at once', () => {
  assert.equal(translate('not enough stock of Oli: 3 liter left'), 'Stok Oli tidak cukup: sisa 3 liter.');
  assert.equal(translate('national_id_number: must be 16 digits; joined_on: is required'), 'NIK harus 16 angka. Tanggal masuk wajib diisi.');
  assert.equal(translate('stops[1].distance_km: is required'), 'Jarak wajib diisi.');
});

test('an unknown message is shown as it came', () => {
  assert.equal(translate('something new; name: is required'), 'something new; name: is required');
});

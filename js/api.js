// Calls the busify API. Every function answers the `data` of the envelope, or throws an ApiError.

import { config } from './settings.js';
import { translate } from './messages.js';
import { endSession, isSignedIn, token } from './session.js';

export class ApiError extends Error {
  /** @param status the HTTP status; 0 when there was no answer */
  constructor(status, message, requestId) {
    super(message);
    this.status = status;
    this.requestId = requestId;
  }
}

async function call(method, path, body) {
  const headers = {};
  if (token()) headers.Authorization = `Bearer ${token()}`;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  let response;
  try {
    response = await fetch(config.apiUrl + path, {
      method, headers, body: body === undefined ? undefined : JSON.stringify(body),
    });
  } catch {
    throw new ApiError(0, 'Server tidak bisa dihubungi. Periksa koneksi internet, lalu coba lagi.');
  }
  if (response.status === 204) return null;
  const envelope = await response.json().catch(() => null);
  if (response.ok && envelope) return envelope.data;
  const error = new ApiError(response.status, messageOf(response, envelope), envelope?.request_id);
  if (response.status === 401 && isSignedIn()) {
    endSession();
    window.dispatchEvent(new CustomEvent('busify:signed-out', { detail: error.message }));
  }
  throw error;
}

function messageOf(response, envelope) {
  if (response.status >= 500 && response.status !== 502) {
    return `Ada kesalahan di server. Laporkan nomor ini: ${envelope?.request_id ?? response.status}`;
  }
  return translate(envelope?.message ?? `HTTP ${response.status}`);
}

/** {q: 'a b', page: 2, status: ''} becomes "?q=a%20b&page=2": empty values are left out. */
export function toQuery(params = {}) {
  const parts = Object.entries(params)
    .filter(([, value]) => value !== null && value !== undefined && value !== '')
    .map(([name, value]) => `${encodeURIComponent(name)}=${encodeURIComponent(value)}`);
  return parts.length ? `?${parts.join('&')}` : '';
}

/**
 * For filters: when someone changes them quickly, an older question can be answered last. Only the last one counts.
 *   const ask = onlyLatest();
 *   const answer = await ask(api.get(…));   // null when something newer was asked meanwhile
 */
export function onlyLatest() {
  let latest = 0;
  return async (question) => {
    const turn = ++latest;
    try {
      const answer = await question;
      return turn === latest ? answer : null;
    } catch (error) {
      if (turn === latest) throw error;
      return null;
    }
  };
}

export const api = {
  get: (path, params) => call('GET', path + toQuery(params)),
  post: (path, body = {}) => call('POST', path, body),
  put: (path, body = {}) => call('PUT', path, body),
  delete: (path) => call('DELETE', path),

  /** Every row of a list, for a choice in a form. The API gives at most 100 at a time. */
  async all(path, params = {}) {
    const rows = [];
    for (let page = 1; ; page++) {
      const answer = await call('GET', path + toQuery({ ...params, page, limit: 100 }));
      rows.push(...answer.rows);
      if (page >= answer.pages) return rows;
    }
  },
};

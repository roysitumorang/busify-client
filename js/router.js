// Which page belongs to the address: index.html#/buses/123?tab=documents

import { toQuery } from './api.js';

/** "#/trips?date=2027-06-04" → { path: '/trips', query: { date: '2027-06-04' } } */
export function parseHash(hash) {
  const [path, search = ''] = hash.replace(/^#/, '').split('?');
  return { path: path || '/', query: Object.fromEntries(new URLSearchParams(search)) };
}

/** Finds the route of a path; a part such as ":id" fits anything and comes back in params. */
export function findRoute(routes, path) {
  const parts = path.split('/');
  for (const route of routes) {
    const pattern = route.path.split('/');
    if (pattern.length !== parts.length) continue;
    const params = {};
    const fits = pattern.every((part, index) => {
      if (!part.startsWith(':')) return part === parts[index];
      params[part.slice(1)] = decodeURIComponent(parts[index]);
      return parts[index] !== '';
    });
    if (fits) return { route, params };
  }
  return null;
}

export const goTo = (path) => { window.location.hash = path; };

/** Changes the filters in the address without loading the page again. */
export function replaceQuery(query) {
  const { path } = parseHash(window.location.hash);
  history.replaceState(null, '', `#${path}${toQuery(query)}`);
}

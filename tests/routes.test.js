import assert from 'node:assert/strict';
import { test } from 'node:test';
import '../js/notification-links.js';
import { findRoute, parseHash } from '../js/router.js';
import { routes } from '../js/routes.js';

test('the address says which page and which filters', () => {
  assert.deepEqual(parseHash('#/bookings?status=paid&q=Siti%20A'), { path: '/bookings', query: { status: 'paid', q: 'Siti A' } });
  assert.deepEqual(parseHash(''), { path: '/', query: {} });
});

test('an id in the path becomes a parameter', () => {
  const { route, params } = findRoute(routes, '/buses/123');
  assert.equal(route.path, '/buses/:id');
  assert.deepEqual(params, { id: '123' });
  assert.equal(findRoute(routes, '/buses/123/x'), null);
  assert.equal(findRoute(routes, '/buses/'), null);
});

test('every page has its file', async () => {
  for (const route of routes) assert.equal(typeof await route.load(), 'function', route.path);
});

test('every notification leads to a page that exists', () => {
  const kinds = ['bus_document_expiring', 'driving_licence_expiring', 'service_due', 'spare_part_low', 'online_payment_received',
    'refund_needed', 'trip_assigned', 'trip_cancelled', 'leave_requested', 'leave_decided', 'something_new'];
  for (const kind of kinds) {
    assert.ok(findRoute(routes, parseHash(`#${pageOfNotification({ kind, record_id: '1' })}`).path), kind);
  }
});

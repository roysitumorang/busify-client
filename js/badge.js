// The number of unread notifications, in the menu and at the top.

import { api } from './api.js';
import { isSignedIn } from './session.js';

/** Shows how many notifications nobody has read yet. Pages call it after marking one as read. */
export async function countNotifications() {
  if (!isSignedIn()) return;
  const { total } = await api.get('/v1/notifications', { unread: true, limit: 1 }).catch(() => ({ total: 0 }));
  for (const badge of document.querySelectorAll('.badge')) {
    badge.hidden = total === 0;
    badge.textContent = total > 99 ? '99+' : total;
  }
}

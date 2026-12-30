import '../notification-links.js';
import { api } from '../api.js';
import { countNotifications } from '../badge.js';
import { dateTime } from '../format.js';
import { html } from '../html.js';
import { listPage } from '../list.js';
import { goTo } from '../router.js';

export default async function notificationsPage(view, { query }) {
  const markRead = async (notification) => {
    if (notification.read_at) return;
    await api.post(`/v1/notifications/${notification.id}/read`);
    countNotifications();
  };
  const list = await listPage(view, query, {
    title: 'Notifikasi', path: '/v1/notifications',
    intro: 'Notifikasi untuk satu bagian dibaca bersama: kalau satu orang menandainya, yang lain juga melihatnya sudah dibaca.',
    filters: [{ name: 'unread', label: 'Tampilkan', type: 'select', options: [{ value: 'true', label: 'Belum dibaca' }] }],
    empty: 'Tidak ada notifikasi.',
    columns: [
      { label: 'Isi', cell: (notification) => html`${notification.read_at ? notification.title : html`<b>${notification.title}</b>`}<small>${notification.body}</small>` },
      { label: 'Waktu', cell: (notification) => dateTime(notification.created_at) },
      { label: '', cell: (notification) => html`<div class="row-actions"><button class="text-button" data-action="open" data-id="${notification.id}">Buka</button>
        ${!notification.read_at && html`<button class="text-button" data-action="read" data-id="${notification.id}">Tandai dibaca</button>`}</div>` },
    ],
    actions: {
      open: async (notification) => {
        await markRead(notification);
        goTo(pageOfNotification(notification));
      },
      read: async (notification) => {
        await markRead(notification);
        await list.reload();
      },
    },
  });
}

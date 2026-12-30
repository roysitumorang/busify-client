// Shows push notifications while the app is closed or in the background. Firebase's settings come from the address
// that js/push.js registers this file with.

importScripts('js/notification-links.js');

// Tapping a notification opens its page, in a window of the app if there is one. Written before Firebase is loaded,
// because Firebase's own handler would only open the first page.
self.addEventListener('notificationclick', (event) => {
  const data = event.notification?.data?.FCM_MSG?.data;
  if (!data) return;
  event.stopImmediatePropagation();
  event.notification.close();
  const url = new URL(`./#${pageOfNotification(data)}`, self.registration.scope).href;
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window', includeUncontrolled: true });
    const open = windows.find((window) => window.url.startsWith(self.registration.scope));
    if (!open) return clients.openWindow(url);
    await open.focus();
    return open.navigate(url);
  })());
});

importScripts('vendor/firebase/firebase-app-compat.js', 'vendor/firebase/firebase-messaging-compat.js');

firebase.initializeApp(Object.fromEntries(new URL(self.location.href).searchParams));
firebase.messaging();

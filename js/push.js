// Push notifications on this phone or computer, through Firebase Cloud Messaging.
// Firebase gives each browser an installation id (fid); the API sends to the fids of the people a notification is for.

import { api } from './api.js';
import { config } from './settings.js';
import { isSignedIn } from './session.js';

const isConfigured = Boolean(config.firebase && config.vapidKey);

let firebase; // the loaded library and this app's objects in it

async function loadFirebase() {
  if (firebase) return firebase;
  const [app, installations, messaging] = await Promise.all([
    import('../vendor/firebase/firebase-app.js'),
    import('../vendor/firebase/firebase-installations.js'),
    import('../vendor/firebase/firebase-messaging.js'),
  ]);
  if (!(await messaging.isSupported())) return null;
  const instance = app.initializeApp(config.firebase);
  firebase = { installations, messaging, instance, inbox: messaging.getMessaging(instance) };
  messaging.onRegistered(firebase.inbox, saveTarget);
  // while the app is open the browser shows nothing by itself
  messaging.onMessage(firebase.inbox, ({ notification, data }) => {
    window.dispatchEvent(new CustomEvent('busify:notification', { detail: { ...notification, ...data } }));
  });
  return firebase;
}

function saveTarget(fid) {
  if (fid && isSignedIn()) api.post('/v1/push_targets', { fid }).catch(() => {});
}

/** 'unavailable' (not set up, or this browser can't), 'default' (not asked yet), 'granted' or 'denied' */
export function pushState() {
  if (!isConfigured || !('Notification' in window) || !('serviceWorker' in navigator)) return 'unavailable';
  return Notification.permission;
}

/** Asks for permission. Browsers only allow the question after a click. */
export async function turnOnPush() {
  if (pushState() === 'default') await Notification.requestPermission();
  await startPush();
}

/** Registers this browser again after signing in, or after opening the app, if it was allowed before. */
export async function startPush() {
  if (pushState() !== 'granted' || !isSignedIn()) return;
  try {
    const loaded = await loadFirebase();
    if (!loaded) return;
    saveTarget(await loaded.installations.getId(loaded.installations.getInstallations(loaded.instance)));
    await navigator.serviceWorker.register(`firebase-messaging-sw.js?${new URLSearchParams(config.firebase)}`);
    const serviceWorkerRegistration = await navigator.serviceWorker.ready;
    await loaded.messaging.register(loaded.inbox, { vapidKey: config.vapidKey, serviceWorkerRegistration });
  } catch (error) {
    console.warn('Push notifications are unavailable:', error);
  }
}

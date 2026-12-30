// Starts the app: signs in, draws the menu, and opens the page of the address.

import './notification-links.js';
import { api } from './api.js';
import { countNotifications } from './badge.js';
import { html, render } from './html.js';
import { labels } from './labels.js';
import { signInPage } from './pages/sign-in.js';
import { startPush } from './push.js';
import { findRoute, goTo, parseHash } from './router.js';
import { routes } from './routes.js';
import { currentUser, endSession, hasRole, isEmployee, isSignedIn } from './session.js';
import { onAction, toast } from './ui.js';

const app = document.getElementById('app');
let features = {};
let opening = 0;

const mayOpen = (route) => hasRole(...route.roles)
  && (!route.employee || isEmployee()) && (!route.feature || features[route.feature]);

function menu() {
  const pages = routes.filter((route) => route.nav && mayOpen(route));
  return [...new Set(pages.map((route) => route.group))].map((group) => html`
    <section>
      ${group && html`<h2>${group}</h2>`}
      ${pages.filter((route) => route.group === group).map((route) => html`<a href="#${route.path}">${route.nav}</a>`)}
    </section>`);
}

function drawShell() {
  render(app, html`
    <a class="skip" href="#main" data-action="skip">Langsung ke isi</a>
    <header class="top">
      <button class="menu-button" data-action="menu" aria-expanded="false" aria-controls="menu">Menu</button>
      <a class="brand" href="#/">Busify</a>
      <a class="bell" href="#/notifications">Notifikasi <span class="badge" hidden></span></a>
    </header>
    <nav class="menu" id="menu" aria-label="Menu utama">
      <a class="brand" href="#/">Busify</a>
      ${menu()}
      <section class="me">
        <a href="#/notifications">Notifikasi <span class="badge" hidden></span></a>
        <a href="#/account">${currentUser().full_name}<small>${labels.role[currentUser().role]}</small></a>
        <button data-action="signOut">Keluar</button>
      </section>
    </nav>
    <main id="main" tabindex="-1"></main>`);
}

// the element stays, so one listener is enough for every shell
onAction(app, {
  menu: () => setMenuOpen(!app.classList.contains('menu-open')),
  skip: () => document.getElementById('main').focus(),
  signOut: async () => {
    // the API also stops sending push notifications to this browser
    await api.delete('/v1/users/sign_out').catch(() => {});
    endSession();
    goTo('/');
    start();
  },
});

function setMenuOpen(isOpen) {
  app.classList.toggle('menu-open', isOpen);
  app.querySelector('.menu-button')?.setAttribute('aria-expanded', String(isOpen));
}

async function openPage() {
  if (!isSignedIn()) return;
  const turn = ++opening;
  setMenuOpen(false);
  const { path, query } = parseHash(window.location.hash);
  const found = findRoute(routes, path);
  const main = document.getElementById('main');
  for (const link of app.querySelectorAll('.menu a')) {
    const target = link.getAttribute('href').slice(1);
    const isCurrent = target === path || (target !== '/' && path.startsWith(`${target}/`));
    if (isCurrent) link.setAttribute('aria-current', 'page');
    else link.removeAttribute('aria-current');
  }
  // every page gets its own element: what an earlier page still does can't reach this one
  const view = document.createElement('div');
  view.className = 'page';
  render(view, html`<p class="loading">Memuat…</p>`);
  main.replaceChildren(view);
  window.scrollTo(0, 0);
  try {
    if (!found || !mayOpen(found.route)) {
      render(view, html`<h1>Halaman tidak ada</h1><p>Halaman ini tidak ada, atau bukan untuk peran akun Anda.</p>
        <p><a href="#/">Ke halaman Hari ini</a></p>`);
      return;
    }
    const show = await found.route.load();
    if (turn !== opening) return;
    await show(view, { params: found.params, query });
    document.title = `${view.querySelector('h1')?.textContent ?? 'Busify'} - Busify`;
  } catch (error) {
    if (error.status === undefined) console.error(error);
    render(view, html`<h1>Halaman tidak bisa dibuka</h1>
      <p>${error.status === undefined ? 'Ada kesalahan di halaman ini.' : error.message}</p>
      <p><button class="button" data-action="again">Coba lagi</button></p>`);
    onAction(view, { again: openPage });
  }
}

async function start(message) {
  if (!isSignedIn()) {
    document.title = 'Masuk - Busify';
    signInPage(app, { message, onSignedIn: () => start() });
    return;
  }
  features = await api.get('/v1/features').catch(() => ({}));
  if (!isSignedIn()) return;
  drawShell();
  openPage();
  countNotifications();
  startPush();
}

window.addEventListener('hashchange', openPage);
window.addEventListener('busify:signed-out', ({ detail }) => start(detail));
window.addEventListener('busify:notification', ({ detail }) => {
  toast([detail.title, detail.body].filter(Boolean).join(': '), 'done', pageOfNotification(detail));
  countNotifications();
});
// without push: look again now and then, and when the person comes back to the app
setInterval(() => { if (!document.hidden) countNotifications(); }, 60_000);
document.addEventListener('visibilitychange', () => { if (!document.hidden) countNotifications(); });

start();

import { api } from '../api.js';
import { formDialog, toBase64 } from '../forms.js';
import { html, render } from '../html.js';
import { labels } from '../labels.js';
import { pushState, turnOnPush } from '../push.js';
import { currentUser } from '../session.js';
import { facts, onAction, pageHead } from '../ui.js';

const PUSH = {
  unavailable: 'Belum tersedia di browser ini. Notifikasi tetap bisa dibaca di aplikasi.',
  default: 'Terima notifikasi di perangkat ini, juga saat aplikasi ditutup.',
  granted: 'Menyala di perangkat ini. Matikan lewat pengaturan situs di browser.',
  denied: 'Diblokir di browser ini. Izinkan notifikasi lewat pengaturan situs di browser, lalu muat ulang.',
};

export default async function accountPage(view) {
  const user = currentUser();
  const draw = () => render(view, html`
    ${pageHead({ title: user.full_name })}
    ${facts([['Nama pengguna', user.username], ['Peran', labels.role[user.role]]])}
    <section class="section"><h2>Notifikasi di perangkat</h2><p>${PUSH[pushState()]}</p>
      ${pushState() === 'default' && html`<div><button class="button primary" data-action="push">Nyalakan notifikasi</button></div>`}</section>
    <section class="section"><h2>Kata sandi</h2><p>Setelah diganti, Anda harus masuk lagi di semua perangkat.</p>
      <div><button class="button" data-action="password">Ganti kata sandi</button></div></section>`);
  onAction(view, {
    push: async () => {
      await turnOnPush();
      draw();
    },
    password: async () => {
      const changed = await formDialog({
        title: 'Ganti kata sandi',
        fields: [
          { name: 'current', label: 'Kata sandi sekarang', type: 'password', autocomplete: 'current-password', wide: true },
          { name: 'next', label: 'Kata sandi baru', type: 'password', autocomplete: 'new-password', wide: true, hint: 'Paling sedikit 8 huruf atau angka.' },
        ],
        submitLabel: 'Ganti kata sandi',
        submit: ({ current, next }) => api.put('/v1/users/me/password', { current_password: toBase64(current ?? ''), new_password: toBase64(next ?? '') }),
      });
      // USR-04: this sign-in has ended too, so the next request shows the sign-in page
      if (changed) await api.get('/v1/users/me');
    },
  });
  draw();
}

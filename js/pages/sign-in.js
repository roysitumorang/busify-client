import { api } from '../api.js';
import { formFields, onSubmit, toBase64 } from '../forms.js';
import { html, render } from '../html.js';
import { startSession } from '../session.js';

const FIELDS = [
  { name: 'username', label: 'Nama pengguna', autocomplete: 'username' },
  { name: 'password', label: 'Kata sandi', type: 'password', autocomplete: 'current-password' },
];

/** @param message why the person has to sign in again, if they do */
export function signInPage(app, { message, onSignedIn }) {
  render(app, html`
    <div class="sign-in">
      <div class="board"><h1>Busify</h1><p>Tiket, armada, dan karyawan perusahaan bus</p></div>
      <form>
        <h2>Masuk</h2>
        ${message && html`<p>${message}</p>`}
        ${formFields(FIELDS)}
        <p class="problem" role="alert"></p>
        <button type="submit" class="button primary">Masuk</button>
      </form>
    </div>`);
  onSubmit(app.querySelector('form'), FIELDS, async ({ username, password }) => {
    startSession(await api.post('/v1/users/sign_in', { username, password: toBase64(password ?? '') }));
    onSignedIn();
  });
  document.getElementById('field-username').focus();
}

import { api } from '../api.js';
import { longDay, today } from '../format.js';
import { html, render } from '../html.js';
import { pageHead } from '../ui.js';
import { departureList } from './today.js';

export default async function myTripsPage(view) {
  const { rows } = await api.get('/v1/trips/mine', { limit: 50 });
  const days = [...Map.groupBy(rows, (trip) => trip.departure_date).entries()].sort(([a], [b]) => a.localeCompare(b));
  // what comes next first, then the past, the last day first
  const ordered = [...days.filter(([day]) => day >= today()), ...days.filter(([day]) => day < today()).reverse()];
  render(view, html`
    ${pageHead({ title: 'Perjalanan saya' })}
    ${rows.length === 0 && html`<p class="empty">Anda belum ditugaskan ke perjalanan mana pun.</p>`}
    ${ordered.map(([, trips]) => html`
      <section class="section"><h2>${longDay(trips[0].departure_at)}</h2>
        ${departureList(trips.sort((a, b) => a.departure_at.localeCompare(b.departure_at)))}</section>`)}`);
}

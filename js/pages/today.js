// The first page: what this person has to know or do today.

import { api } from '../api.js';
import { count, date, longDay, time, today } from '../format.js';
import { html, render } from '../html.js';
import { labels, status, tone } from '../labels.js';
import { hasRole, isEmployee } from '../session.js';
import { onAction, pageHead, toast } from '../ui.js';
import { clockActions, clockSection } from './my-attendance.js';

export default async function todayPage(view) {
  const [trips, myDays, myTrips, services, documents, leaves] = await Promise.all([
    hasRole('ticketing') ? api.all('/v1/trips', { date: today() }) : null,
    isEmployee() ? api.get('/v1/attendances/mine', { from: today(-1), until: today() }) : null,
    isEmployee() ? api.get('/v1/trips/mine', { date: today() }) : null,
    hasRole('mechanic') ? api.get('/v1/service_schedules/due') : null,
    hasRole('mechanic') ? api.get('/v1/bus_documents', { expires_until: today(30) }) : null,
    hasRole('hr') ? api.get('/v1/leaves', { status: 'pending' }) : null,
  ]);
  const departures = trips?.sort((a, b) => a.departure_at.localeCompare(b.departure_at));
  render(view, html`
    ${pageHead({ title: longDay(new Date()), buttons: hasRole('ticketing') && html`<a class="button primary" href="#/sell">Jual tiket</a>` })}
    ${myDays && clockSection(myDays.rows)}
    ${myTrips?.rows.length > 0 && html`<section class="section"><h2>Tugas Anda</h2>${departureList(myTrips.rows)}</section>`}
    ${departures && html`<section class="section"><h2>Keberangkatan</h2>
      ${departures.length ? departureList(departures) : html`<p class="empty">Tidak ada bus yang berangkat hari ini. <a href="#/trips">Rencanakan perjalanan</a></p>`}</section>`}
    <div class="columns">
      ${services && todo('Servis yang jatuh tempo', '/services', services, ({ schedule, due }) => html`<b>${schedule.registration_number}</b> ${schedule.name} ${status('due', due)}`)}
      ${documents && todo('Dokumen yang akan habis', '/documents', documents, (document) => html`<b>${document.registration_number}</b> ${labels.busDocument[document.document_type]}, ${date(document.expires_on)}`)}
      ${leaves && todo('Permintaan cuti', '/leaves?status=pending', leaves.rows, (leave) => html`<b>${leave.employee_name}</b> ${date(leave.starts_on)}, ${count(leave.day_count)} hari`)}
    </div>`);
  onAction(view, clockActions(async (message) => {
    toast(message);
    await todayPage(view);
  }));
}

const todo = (title, link, items, line) => html`
  <section class="section">
    <h2>${title}</h2>
    ${items.length === 0 ? html`<p>Tidak ada.</p>` : html`<ul class="tasks">${items.slice(0, 5).map((item) => html`<li>${line(item)}</li>`)}</ul>
      <p><a href="#${link}">${items.length > 5 ? `Lihat semua (${items.length})` : 'Buka halamannya'}</a></p>`}
  </section>`;

/** Trips as a departure board. Also used for "my trips". */
export const departureList = (trips) => html`<ul class="departures">${trips.map((trip) => html`
  <li class="departure ${tone(trip.status)}">
    <span class="hour">${time(trip.departure_at)}</span>
    <div class="body"><div class="where"><a href="#/trips/${trip.id}">${trip.route_name}</a></div>
      <p>${trip.registration_number}, ${trip.bus_type_name}, tiba ${time(trip.arrival_at)}</p></div>
    <div class="aside">${status('tripStatus', trip.status)}</div>
  </li>`)}</ul>`;

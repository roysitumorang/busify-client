// Selling a ticket: first the journey, then the seats and passengers. Paying is on the page of the booking.

import { api, onlyLatest, toQuery } from '../api.js';
import { count, longDay, minutes, rupiah, time, today } from '../format.js';
import { formFields, onSubmit, readForm } from '../forms.js';
import { html, render } from '../html.js';
import { labels } from '../labels.js';
import { routeLine } from '../route-line.js';
import { goTo, replaceQuery } from '../router.js';
import { seatMap } from '../seat-plan.js';
import { pageHead, showError } from '../ui.js';

const MAXIMUM_SEATS = 10;

export async function searchPage(view, { query }) {
  const cities = (await api.all('/v1/cities')).map((city) => ({ value: city.id, label: city.name }));
  const fields = [
    { name: 'from_city_id', label: 'Dari', type: 'select', options: cities, placeholder: 'Pilih kota' },
    { name: 'to_city_id', label: 'Ke', type: 'select', options: cities, placeholder: 'Pilih kota' },
    { name: 'date', label: 'Tanggal berangkat', type: 'date', min: today(), value: today() },
  ];
  render(view, html`
    ${pageHead({ title: 'Jual tiket' })}
    <form class="filters">${formFields(fields, query)}</form>
    <div class="section" aria-live="polite"></div>`);
  const form = view.querySelector('form');
  const results = view.querySelector('.section');
  const ask = onlyLatest();

  async function search() {
    const input = readForm(form, fields);
    replaceQuery(input);
    if (!input.from_city_id || !input.to_city_id || !input.date) {
      render(results, html`<p class="empty">Pilih kota asal dan tujuan untuk melihat keberangkatan.</p>`);
      return;
    }
    render(results, html`<p class="loading">Mencari…</p>`);
    const journeys = await ask(api.get('/v1/trips/search', input));
    if (!journeys) return;
    render(results, journeys.length === 0
      ? html`<p class="empty">Tidak ada perjalanan yang bisa dijual pada tanggal ini. Coba tanggal lain.</p>`
      : html`<ul class="departures">${journeys.map(journeyItem)}</ul>`);
  }

  form.addEventListener('change', () => search().catch(showError));
  form.addEventListener('submit', (event) => event.preventDefault());
  await search();
}

const journeyItem = (journey) => html`
  <li class="departure">
    <span class="hour">${time(journey.departure_at)}</span>
    <div class="body">
      <div class="where">${journey.bus_type_name}</div>
      <p>${journey.from_terminal} ke ${journey.to_terminal}, ${minutes((Date.parse(journey.arrival_at) - Date.parse(journey.departure_at)) / 60_000)}</p>
      <p>${journey.facilities.map((facility) => labels.facility[facility] ?? facility).join(', ')}</p>
    </div>
    <div class="aside">
      <span class="price">${rupiah(journey.price)}</span>
      ${journey.available_seats === 0 ? html`<span>Penuh</span>` : html`
        <a class="button primary" href="#/sell/${journey.trip_id}${toQuery({ from: journey.from_stop, to: journey.to_stop, price: journey.price })}">Pilih kursi</a>
        <span>${count(journey.available_seats)} kursi kosong</span>`}
    </div>
  </li>`;

const contactFields = (features) => [
  { name: 'contact_name', label: 'Nama pemesan', maxlength: 100 },
  { name: 'contact_phone', label: 'Nomor telepon', type: 'tel', maxlength: 30 },
  { name: 'contact_email', label: 'Email', type: 'email', optional: true, maxlength: 254, hint: features.emails ? 'Tiket juga dikirim ke sini setelah lunas.' : undefined },
];

export async function seatsPage(view, { params, query }) {
  const from = Number(query.from);
  const to = Number(query.to);
  const seatsPath = `/v1/trips/${params.tripId}/seats`;
  const [{ trip, stops }, seats, features] = await Promise.all([
    api.get(`/v1/trips/${params.tripId}`), api.get(seatsPath, { from_stop: from, to_stop: to }), api.get('/v1/features'),
  ]);
  const contact = contactFields(features);
  const { seat_plan: plan } = await api.get(`/v1/bus_types/${trip.bus_type_id}`);
  render(view, html`
    ${pageHead({ title: trip.route_name, back: '/sell', backLabel: 'Cari perjalanan lain' })}
    <p>${longDay(trip.departure_at)}, ${trip.bus_type_name}, ${trip.registration_number}</p>
    ${routeLine(stops, { from, to, departureAt: trip.departure_at })}
    <div class="seating">
      <div><div class="map"></div>
        <p class="legend"><span>Kosong</span><span class="chosen">Dipilih</span><span class="sold">Terisi</span></p></div>
      <form class="section">
        <h2>Penumpang</h2>
        <ul class="passengers"></ul>
        <p class="hint choose">Pilih kursi di denah bus, paling banyak ${MAXIMUM_SEATS}.</p>
        <h2>Pemesan</h2>
        ${formFields(contact)}
        <p class="problem" role="alert"></p>
        <div class="total"><span>Total <span class="price"></span></span>
          <button type="submit" class="button primary">Pesan kursi</button></div>
      </form>
    </div>`);
  const map = view.querySelector('.map');
  const list = view.querySelector('.passengers');
  const form = view.querySelector('form');
  const button = form.querySelector('[type=submit]');

  const chosen = () => [...map.querySelectorAll('input:checked')].map((input) => input.value);

  function drawMap(freshSeats) {
    render(map, seatMap(plan, new Set(freshSeats.filter((seat) => seat.is_available).map((seat) => seat.seat_number))));
  }

  /** One line per chosen seat; names that were typed stay. */
  function drawPassengers() {
    const names = new Map([...list.querySelectorAll('input')].map((input) => [input.name, input.value]));
    const numbers = chosen();
    render(list, html`${numbers.map((seat) => html`<li><span class="seat-number">${seat}</span>
      <div class="field"><label for="name-${seat}">Nama penumpang</label>
        <input id="name-${seat}" name="${seat}" value="${names.get(seat) ?? ''}" maxlength="100" required autocomplete="off"></div></li>`)}`);
    form.querySelector('.choose').hidden = numbers.length > 0;
    form.querySelector('.price').textContent = rupiah(numbers.length * Number(query.price));
    button.disabled = numbers.length === 0;
  }

  map.addEventListener('change', (event) => {
    if (chosen().length > MAXIMUM_SEATS) event.target.checked = false;
    drawPassengers();
  });
  onSubmit(form, contact, async (input) => {
    try {
      const { booking } = await api.post('/v1/bookings', {
        trip_id: trip.id, from_stop: from, to_stop: to, ...input,
        passengers: chosen().map((seat) => ({ seat_number: seat, name: form.elements[seat].value.trim() })),
      });
      goTo(`/bookings/${booking.id}`);
    } catch (error) {
      if (error.status === 422) await showTakenSeats();
      throw error;
    }
  });

  /** Someone else was faster: show which seats are free now, and keep the ones that still are. */
  async function showTakenSeats() {
    const wanted = new Set(chosen());
    drawMap(await api.get(seatsPath, { from_stop: from, to_stop: to }));
    for (const input of map.querySelectorAll('input:enabled')) input.checked = wanted.has(input.value);
    drawPassengers();
    // onSubmit turns the button on again; without a seat it stays off
    setTimeout(() => { button.disabled = chosen().length === 0; });
  }

  drawMap(seats);
  drawPassengers();
}

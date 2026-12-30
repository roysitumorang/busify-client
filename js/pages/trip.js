// One trip: its crew, its passengers, and moving it along: boarding, departed, arrived.

import { api } from '../api.js';
import { count, longDay, time } from '../format.js';
import { formDialog } from '../forms.js';
import { html, render } from '../html.js';
import { labels, status } from '../labels.js';
import { routeLine, stopName } from '../route-line.js';
import { hasRole } from '../session.js';
import { confirmDialog, onAction, pageHead, table, toast } from '../ui.js';
import { assignmentFields, toAssignment } from './trips.js';

const STEPS = {
  scheduled: { action: 'board', label: 'Buka pintu penumpang', done: 'Penumpang boleh naik.' },
  boarding: { action: 'depart', label: 'Berangkat', done: 'Bus berangkat.' },
  departed: { action: 'arrive', label: 'Sudah tiba', done: 'Bus tiba. Kru bebas lagi.' },
};

export default async function tripPage(view, { params }) {
  const path = `/v1/trips/${params.id}`;
  const isCounter = hasRole('ticketing');
  let detail;
  let passengers;

  async function load() {
    [detail, passengers] = await Promise.all([api.get(path), api.get(`${path}/manifest`)]);
    draw();
  }

  function draw() {
    const { trip, stops, crew } = detail;
    const step = STEPS[trip.status];
    const canBoard = trip.status === 'boarding' || trip.status === 'departed';
    const canChange = isCounter && (trip.status === 'scheduled' || trip.status === 'boarding');
    const boarded = passengers.filter((passenger) => passenger.boarded_at).length;
    render(view, html`
      ${pageHead({
        title: trip.route_name, status: status('tripStatus', trip.status),
        back: isCounter ? '/trips' : '/my/trips', backLabel: isCounter ? 'Semua perjalanan' : 'Perjalanan saya',
        buttons: html`
          ${step && html`<button class="button primary" data-action="step">${step.label}</button>`}
          ${canChange && html`<button class="button" data-action="assign">Ganti bus atau kru</button>`}
          <button class="button" data-action="print">Cetak daftar penumpang</button>
          ${canChange && html`<button class="button danger" data-action="cancel">Batalkan perjalanan</button>`}`,
      })}
      <p>${longDay(trip.departure_at)}, bus ${trip.registration_number}, ${trip.bus_type_name}.
        ${crew.map((member) => `${labels.duty[member.duty]} ${member.full_name}`).join(', ')}.
        ${trip.cancellation_reason && `Dibatalkan: ${trip.cancellation_reason}.`}</p>
      ${routeLine(stops, { departureAt: trip.departure_at })}
      <section class="section">
        <div class="section-head"><h2>Penumpang</h2><p>${count(boarded)} dari ${count(passengers.length)} sudah naik</p></div>
        ${passengers.length > 0 && html`<progress class="bar" max="${passengers.length}" value="${boarded}"></progress>`}
        ${table({
          rows: passengers,
          empty: 'Belum ada penumpang yang lunas.',
          columns: [
            { label: 'Kursi', cell: (ticket) => html`<b>${ticket.seat_number}</b> ${ticket.passenger_name}` },
            { label: 'Naik di', cell: (ticket) => stopName(stops, ticket.from_stop) },
            { label: 'Turun di', cell: (ticket) => stopName(stops, ticket.to_stop) },
            { label: 'Status', cell: (ticket) => status('ticketStatus', ticket.status) },
            { label: '', end: true, cell: (ticket) => (ticket.boarded_at ? `Naik ${time(ticket.boarded_at)}`
              : canBoard && html`<button class="button" data-action="boardTicket" data-id="${ticket.id}">Sudah naik</button>`) },
          ],
        })}
      </section>`);
  }

  onAction(view, {
    print: () => window.print(),
    boardTicket: async (button) => {
      await api.post(`/v1/tickets/${button.dataset.id}/board`);
      await load();
    },
    step: async () => {
      const step = STEPS[detail.trip.status];
      const missing = passengers.filter((passenger) => !passenger.boarded_at && passenger.from_stop === 1).length;
      if (step.action === 'depart' && missing > 0 && !await confirmDialog({
        title: 'Berangkat sekarang?', text: `${missing} penumpang dari perhentian pertama belum naik.`, confirm: 'Berangkat',
      })) return;
      await api.post(`${path}/${step.action}`);
      toast(step.done);
      await load();
    },
    assign: async () => {
      const crew = (duty) => detail.crew.filter((member) => member.duty === duty).map((member) => member.employee_id);
      const [driver1, driver2] = crew('driver');
      const [conductor1, conductor2] = crew('conductor');
      const changed = await formDialog({
        title: 'Ganti bus atau kru',
        intro: `Bus pengganti harus bertipe ${detail.trip.bus_type_name} juga.`,
        fields: await assignmentFields(),
        values: { bus_id: detail.trip.bus_id, driver1, driver2, conductor1, conductor2 },
        submitLabel: 'Simpan', submit: (input) => api.put(`${path}/assignment`, toAssignment(input)),
      });
      if (changed) await load();
    },
    cancel: async () => {
      const cancelled = await formDialog({
        title: 'Batalkan perjalanan ini?',
        intro: 'Semua booking ikut batal, dan yang sudah lunas mendapat seluruh uangnya kembali.',
        fields: [{ name: 'reason', label: 'Alasan', type: 'textarea', maxlength: 500 }],
        submitLabel: 'Batalkan perjalanan', danger: true, submit: (input) => api.post(`${path}/cancel`, input),
      });
      if (cancelled) await load();
    },
  });
  await load();
}

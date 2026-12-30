// The line of a route with its stops: the part someone rides is thick.

import { time } from './format.js';
import { html } from './html.js';

/**
 * @param stops the stops of the route: [{ stop_order, city_name, terminal_name, minutes_from_start }]
 * @param from the stop where the ride starts, to: where it ends; the whole route when left out
 * @param departureAt when the bus leaves the first stop; without it no times are shown
 */
export function routeLine(stops, { from = 1, to = stops.length, departureAt } = {}) {
  return html`<ol class="line ${stops.length > 2 ? 'long' : ''}">${stops.map((stop) => {
    const order = stop.stop_order;
    const part = order >= from && order < to ? 'ride' : order === to ? 'off' : 'skipped';
    const at = departureAt && new Date(Date.parse(departureAt) + stop.minutes_from_start * 60_000);
    return html`<li class="${part}"><span class="city">${stop.city_name}</span>
      ${at && html`<span class="time">${time(at)}</span>`}<small>${stop.terminal_name}</small></li>`;
  })}</ol>`;
}

export const stopName = (stops, order) => stops.find((stop) => stop.stop_order === order)?.city_name ?? '';

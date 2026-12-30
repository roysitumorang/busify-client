// The stops of a route in a form: for each its terminal, and for all but the first the km and minutes from the start.

import { api } from './api.js';

export async function stopFields(count) {
  const terminals = (await api.all('/v1/terminals')).map((terminal) => ({ value: terminal.id, label: `${terminal.name}, ${terminal.city_name}` }));
  return Array.from({ length: count }, (_, index) => {
    const terminal = { name: `terminal${index}`, label: `Perhentian ${index + 1}`, type: 'select', options: terminals, wide: true };
    return index === 0 ? [terminal] : [
      terminal,
      { name: `km${index}`, label: 'Km dari awal', type: 'number', min: 1 },
      { name: `minutes${index}`, label: 'Menit dari awal', type: 'number', min: 1 },
    ];
  }).flat();
}

export const toStops = (input, count) => Array.from({ length: count }, (_, index) => ({
  terminal_id: input[`terminal${index}`],
  distance_km: index === 0 ? 0 : input[`km${index}`],
  minutes_from_start: index === 0 ? 0 : input[`minutes${index}`],
}));

/** The other way: what is filled in when a route is changed. */
export const fromStops = (stops) => Object.fromEntries(stops.flatMap((stop, index) => [
  [`terminal${index}`, stop.terminal_id], [`km${index}`, stop.distance_km], [`minutes${index}`, stop.minutes_from_start],
]));

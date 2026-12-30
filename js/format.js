// Money, dates and times as people read them. Times are always in the company's zone (config.js).

import { config } from './settings.js';

const number = new Intl.NumberFormat('id-ID');
const format = (options) => new Intl.DateTimeFormat('id-ID', { timeZone: config.timeZone, ...options });
const timeFormat = format({ hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const dayFormat = format({ weekday: 'long', day: 'numeric', month: 'long', year: 'numeric' });
const shortDayFormat = format({ weekday: 'short', day: 'numeric', month: 'short' });
// a date such as 2027-06-04 has no zone: read and written in UTC, it stays that date
const dateFormat = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', day: 'numeric', month: 'short', year: 'numeric' });
const monthFormat = new Intl.DateTimeFormat('id-ID', { timeZone: 'UTC', month: 'long', year: 'numeric' });
const partsFormat = new Intl.DateTimeFormat('en-CA', {
  timeZone: config.timeZone, hourCycle: 'h23',
  year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit',
});

export const count = (value) => number.format(value);
/** 1250000 → "Rp1.250.000" */
export const rupiah = (value) => `${value < 0 ? '−' : ''}Rp${number.format(Math.abs(value))}`;
/** "2027-06-04" → "4 Jun 2027" */
export const date = (value) => (value ? dateFormat.format(new Date(`${value}T00:00:00Z`)) : '');
/** "2027-06-01" → "Juni 2027" */
export const month = (value) => monthFormat.format(new Date(`${value}T00:00:00Z`));
/** "2027-06-04T01:00:00Z" → "08.00" */
export const time = (value) => (value ? timeFormat.format(new Date(value)).replace(':', '.') : '');
/** "2027-06-04T01:00:00Z" → "Jum, 4 Jun, 08.00" */
export const dateTime = (value) => (value ? `${shortDayFormat.format(new Date(value))}, ${time(value)}` : '');
/** "2027-06-04T01:00:00Z" → "Jumat, 4 Juni 2027" */
export const longDay = (value) => dayFormat.format(new Date(value));
/** "08:00:00" → "08.00" */
export const clock = (value) => value.slice(0, 5).replace(':', '.');

/** 150 → "2 jam 30 menit" */
export function minutes(value) {
  const hours = Math.floor(value / 60);
  const rest = value % 60;
  if (hours === 0) return `${rest} menit`;
  return rest === 0 ? `${hours} jam` : `${hours} jam ${rest} menit`;
}

/** The company's date and time of an instant, as a datetime-local field wants it: "2027-06-04T08:00" */
export function toLocal(instant) {
  const parts = Object.fromEntries(partsFormat.formatToParts(new Date(instant)).map((part) => [part.type, part.value]));
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}:${parts.minute}`;
}

/** The other way: "2027-06-04T08:00" on the company's clock → "2027-06-04T01:00:00.000Z" */
export function toInstant(local) {
  const asUtc = Date.parse(`${local}:00Z`);
  // how far the company's clock is from UTC at about that moment
  const offset = Date.parse(`${toLocal(asUtc)}:00Z`) - asUtc;
  return new Date(asUtc - offset).toISOString();
}

/** Today in the company's zone, days later or earlier when said: "2027-06-04" */
export function today(days = 0) {
  return toLocal(Date.now() + days * 86_400_000).slice(0, 10);
}

/** The first and last date of this month. */
export function thisMonth() {
  const [year, monthNumber] = today().split('-').map(Number);
  const last = new Date(Date.UTC(year, monthNumber, 0)).getUTCDate();
  const start = today().slice(0, 8);
  return { from: `${start}01`, until: `${start}${last}` };
}

/** Every date from the first to the last, both included. */
export function datesBetween(from, until) {
  const dates = [];
  for (let day = Date.parse(from); day <= Date.parse(until); day += 86_400_000) {
    dates.push(new Date(day).toISOString().slice(0, 10));
  }
  return dates;
}

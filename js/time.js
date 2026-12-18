// Central time (St. Louis). The proxy sends Unix seconds; days and labels are
// always Central, whatever time zone the device is in.

export const TZ = 'America/Chicago';

const fmt = (options) => new Intl.DateTimeFormat('en-US', { timeZone: TZ, ...options });
const F_TIME = fmt({ hour: 'numeric', minute: '2-digit' });
const F_PARTS = fmt({ year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' });
const F_DAY = fmt({ weekday: 'short', month: 'short', day: 'numeric' });
const F_WEEKDAY = fmt({ weekday: 'long' });

export const nowSec = () => Math.floor(Date.now() / 1000);

function parts(sec) {
  const p = {};
  for (const { type, value } of F_PARTS.formatToParts(new Date(sec * 1000))) p[type] = value;
  return p;
}

// "YYYY-MM-DD" of an instant, in Central.
export function dateOf(sec = nowSec()) {
  const p = parts(sec);
  return `${p.year}-${p.month}-${p.day}`;
}

// Minutes past Central midnight.
export function minuteOfDay(sec) {
  const p = parts(sec);
  return +p.hour * 60 + +p.minute;
}

// Unix seconds of a Central wall-clock time on a date (minutes past midnight).
export function at(date, minutes = 0) {
  const [y, m, d] = date.split('-').map(Number);
  const wall = Date.UTC(y, m - 1, d, 0, minutes) / 1000;
  const first = wall - offset(wall);
  const adjusted = wall - offset(first);
  // When a future day's 2 AM hour doesn't exist, move forward across
  // the gap (2:30 becomes 3:30) instead of jumping back an hour.
  return first === adjusted || adjusted + offset(adjusted) === wall ? adjusted : first;
}

function offset(sec) {
  const p = parts(sec);
  return (Date.UTC(+p.year, +p.month - 1, +p.day, +p.hour, +p.minute) / 1000) - Math.floor(sec / 60) * 60;
}

export function addDays(date, n) {
  const [y, m, d] = date.split('-').map(Number);
  return new Date(Date.UTC(y, m - 1, d + n)).toISOString().slice(0, 10);
}

// "7:00 PM"
export function time(sec) {
  return F_TIME.format(new Date(sec * 1000));
}

// "7:00" without AM/PM (the ruler, and times next to a full one).
export function shortTime(sec) {
  return time(sec).replace(/\s?[AP]M$/, '');
}

// "7:00–8:00 PM", or "11:30 PM–12:30 AM" across noon or midnight.
export function range(start, end) {
  const a = time(start);
  const b = time(end);
  return a.slice(-2) === b.slice(-2) ? `${shortTime(start)}–${b}` : `${a}–${b}`;
}

// "Today", "Tomorrow", "Yesterday", then "Sat, Dec 19".
export function dayName(date, today = dateOf()) {
  if (date === today) return 'Today';
  if (date === addDays(today, 1)) return 'Tomorrow';
  if (date === addDays(today, -1)) return 'Yesterday';
  return F_DAY.format(new Date(at(date, 12 * 60) * 1000));
}

// "Saturday", for search groups past tomorrow.
export function weekday(date) {
  return F_WEEKDAY.format(new Date(at(date, 12 * 60) * 1000));
}

// "Today, 7:00–8:00 PM" / "Sat, Dec 19, 7:00–8:00 PM"
export function when(start, end, today = dateOf()) {
  return `${dayName(dateOf(start), today)}, ${range(start, end)}`;
}

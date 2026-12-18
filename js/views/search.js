// Search by show name (and episode title) over today and the next two days,
// on shown channels, for shows that haven't ended yet.

import { dayStatus, shownBetween, channel } from '../store.js';
import { addDays, at, dateOf, dayName, nowSec, time, weekday } from '../time.js';
import { esc, newTag, programAttrs } from '../util.js';
import { normalize } from '../tvmaze.js';

const DAYS = 3;
const LIMIT = 150;

export function searchDays(today = dateOf()) {
  return Array.from({ length: DAYS }, (_, i) => addDays(today, i));
}

export function renderResults(el, query) {
  const q = normalize(query);
  if (q.length < 2) {
    el.innerHTML = '<p class="search-message">Search today and the next two days by show name.</p>';
    return;
  }
  const today = dateOf();
  const days = searchDays(today);
  const t = nowSec();
  const hits = shownBetween(Math.max(t, at(today, 0)), at(addDays(today, DAYS), 0))
    .filter((p) => normalize(p.t).includes(q) || normalize(p.e).includes(q))
    .sort((a, b) => a.s - b.s || a.ch - b.ch);

  const loading = days.some(d => ['none', 'loading'].includes(dayStatus(d)));
  const failed = days.some(d => dayStatus(d) === 'error');
  if (!hits.length) {
    const message = loading ? 'Loading listings…' : failed ? 'Some listings couldn’t load.'
      : `No shows match “${esc(query.trim())}”.`;
    el.innerHTML = `<p class="search-message">${message}</p>`;
    return;
  }

  const groups = new Map();
  for (const p of hits.slice(0, LIMIT)) {
    const d = dateOf(p.s);
    if (!groups.has(d)) groups.set(d, []);
    groups.get(d).push(p);
  }
  let html = '';
  for (const [d, list] of groups) {
    const name = d <= addDays(today, 1) ? dayName(d, today) : weekday(d);
    html += `<h3 class="search-day">${name}</h3>`;
    for (const p of list) {
      const c = channel(p.ch);
      html += `<button class="result" type="button" ${programAttrs(p)}>
        <span class="result__title">${esc(p.t)} ${newTag(p)}</span>
        ${p.e ? `<span class="result__episode">${esc(p.e)}</span>` : ''}
        <span class="result__when">${time(p.s)}${c ? ` on ${esc(c.num)} ${esc(c.call)}` : ''}</span>
      </button>`;
    }
  }
  if (hits.length > LIMIT) html += `<p class="search-message">Showing the first ${LIMIT}. Type more to narrow it down.</p>`;
  el.innerHTML = html;
}

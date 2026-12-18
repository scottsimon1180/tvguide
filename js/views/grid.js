// The grid: channels down, one Central day across (midnight to midnight).
// 90 minutes fit across an iPhone, 3 hours across a desktop.

import { between, channelStatus, shownChannels } from '../store.js';
import { anyOn, matches } from '../filters.js';
import { addDays, at, shortTime, time } from '../time.js';
import { channelLabel, esc, programAttrs } from '../util.js';

const WIDE = matchMedia('(min-width: 900px)');

function labelWidth() {
  return WIDE.matches ? 132 : 78;
}

// Pixels per minute: the visible span (90 min / 3 hr) across the scroll box.
export function pixelsPerMinute(el) {
  const span = WIDE.matches ? 180 : 90;
  const width = (el.clientWidth || window.innerWidth) - labelWidth();
  return Math.min(12, Math.max(2.5, width / span));
}

export function renderGrid(el, { date, nowT, selected }) {
  const start = at(date, 0);
  const end = at(addDays(date, 1), 0);
  const minutes = (end - start) / 60;
  const ppm = pixelsPerMinute(el);
  const x = (sec) => ((sec - start) / 60) * ppm;
  const filtering = anyOn();

  const ticks = [];
  for (let m = 0; m < minutes; m += 30) {
    const sec = start + m * 60;
    const label = m % 60 === 0 ? time(sec) : shortTime(sec);
    ticks.push(`<span class="grid__tick" style="left:${(m * ppm).toFixed(1)}px">${label}</span>`);
  }

  const rows = [];
  for (const c of shownChannels()) {
    const cells = [];
    for (const p of between(c.id, start, end)) {
      const a = Math.max(0, x(p.s));
      const b = Math.min(minutes * ppm, x(p.end));
      const w = b - a - 2;
      if (w <= 0) continue;
      const classes = ['cell'];
      if (w < 34) classes.push('cell--narrow');
      if (nowT && p.end <= nowT) classes.push('is-past');
      if (filtering && !matches(p)) classes.push('is-dim');
      const sel = selected && selected.ch === p.ch && selected.s === p.s ? ' aria-current="true"' : '';
      const words = p.c === 'M' ? `Movie${p.y ? `, ${esc(p.y)}` : ''}` : esc(p.e || '');
      const sub = p.n ? `<span class="cell__new">New</span>${words}` : words;
      cells.push(`<button class="${classes.join(' ')}" type="button" ${programAttrs(p)} data-e="${p.end}"${sel}
        style="left:${(a + 1).toFixed(1)}px;width:${w.toFixed(1)}px" title="${esc(p.t)}">
        <span class="cell__text"><span class="cell__title">${esc(p.t)}</span>${sub ? `<span class="cell__sub">${sub}</span>` : ''}</span>
      </button>`);
    }
    if (!cells.length) {
      const status = channelStatus(c.id, date);
      cells.push(`<div class="grid__empty"><span>${status === 'loading' ? 'Loading…' : 'No listings'}</span></div>`);
    }
    rows.push(`<div class="grid__row">
      <div class="grid__channel">${channelLabel(c, true)}<span class="grid__network">${esc(c.name)}</span></div>
      <div class="grid__track">${cells.join('')}</div>
    </div>`);
  }

  const nowLine = nowT && nowT >= start && nowT < end
    ? `<div class="grid__now" style="left:calc(var(--label-w) + ${x(nowT).toFixed(1)}px)"></div>`
    : '';

  if (!rows.length) {
    el.innerHTML = '<p class="search-message">No channels are shown. Turn some on in Settings.</p>';
    return { start, ppm, empty: true };
  }
  el.innerHTML = `<div class="grid" style="--minutes:${minutes};--ppm:${ppm}px">
    <div class="grid__ruler"><div class="grid__corner"></div><div class="grid__times">${ticks.join('')}</div></div>
    ${rows.join('')}
    ${nowLine}
  </div>`;
  // Cache cell positions once. Scrolling shouldn't query thousands of buttons per frame.
  const tracks = Array.from(el.querySelectorAll('.grid__track'), (track) =>
    Array.from(track.querySelectorAll('.cell'), (cell) => ({
      cell, left: parseFloat(cell.style.left), end: Number(cell.dataset.e),
    })));
  return { start, ppm, tracks, shifted: new Set() };
}

// Scroll so a time sits at the left edge, just right of the channel column.
export function scrollGridTo(el, { start, ppm }, sec) {
  el.scrollLeft = Math.max(0, ((sec - start) / 60) * ppm);
}

// Keep the names of shows that began before the left edge in view: shift the
// words of each row's cell that straddles the edge. Called on scroll.
export function shiftTitles(el, { start, ppm, tracks, shifted }) {
  if (!tracks) return;
  const edge = el.scrollLeft;
  const t = start + edge / ppm * 60;
  const visible = new Set();
  for (const cells of tracks) {
    const item = cells.find(({ end }) => end > t);
    if (!item || item.left >= edge) continue;
    // Leave the first letters in view even as a program nears its end.
    item.cell.style.setProperty('--shift', `${edge - item.left}px`);
    visible.add(item.cell);
    shifted.delete(item.cell);
  }
  for (const cell of shifted) cell.style.removeProperty('--shift');
  shifted.clear();
  for (const cell of visible) shifted.add(cell);
}

// Move the now line without redrawing everything.
export function moveNowLine(el, { start, ppm, tracks }, nowT) {
  const line = el.querySelector('.grid__now');
  if (line) line.style.left = `calc(var(--label-w) + ${(((nowT - start) / 60) * ppm).toFixed(1)}px)`;
  for (const cells of tracks || []) {
    for (const { cell, end } of cells) cell.classList.toggle('is-past', end <= nowT);
  }
}

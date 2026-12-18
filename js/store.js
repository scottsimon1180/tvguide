// The listings in memory: channels, and every program loaded so far, merged
// per channel and sorted by start time. Views read from here and re-render
// when it changes.
//
// Loading: GET /day gives a day's stored pages at once. Pages it reports
// missing or out of date are read through /fetch only for the day on screen
// and only for shown channels, one at a time with a pause after each real
// tvpassport read, so tvpassport sees a trickle rather than a burst
// (docs/proxy.md, "How the app asks for missing pages").

import { getChannels, getDay, getPage, validChannels } from './api.js';
import { isFavorite, isHidden, proxyUrl } from './prefs.js';
import { addDays, dateOf } from './time.js';

export const state = {
  channels: [],
  error: null, // an ApiError that stops everything (a refused key)
};
const byId = new Map();

const programs = new Map();   // station id -> programs sorted by start
const pageData = new Map();   // station id -> Map of broadcast date -> page
const pageFlight = new Set(); // "id|page" queued or pending
const days = new Map();       // Central date -> load status, pages and pending request
let session = 0;

// A different key or proxy must never reuse listings or pending responses.
export function reset() {
  session++;
  state.channels = [];
  state.error = null;
  byId.clear();
  programs.clear();
  pageData.clear();
  days.clear();
  pageFlight.clear();
  queue.length = 0;
  fillDay = null;
}

// ---- Change notices, batched so a burst of pages draws once ----
const listeners = new Set();
let emitTimer = 0;
export function subscribe(fn) {
  listeners.add(fn);
  return () => listeners.delete(fn);
}
function emit() {
  if (emitTimer) return;
  emitTimer = setTimeout(() => {
    emitTimer = 0;
    for (const fn of listeners) fn();
  }, 120);
}

// ---- Channels ----
const CHANNELS_CACHE = 'tvguide.channels';

export async function loadChannels(force = false) {
  const ticket = session;
  let cached = null;
  try {
    const data = JSON.parse(localStorage.getItem(CHANNELS_CACHE) || 'null');
    if (!force && data?.proxy === proxyUrl() && validChannels(data.list)) cached = data;
  } catch {
    // ignore a damaged cache
  }
  if (cached && Date.now() - cached.at < 24 * 3600e3) {
    setChannels(cached.list);
    return;
  }
  let list;
  try {
    list = await getChannels();
  } catch (err) {
    if (!cached || err.kind === 'key' || err.kind === 'nokey') throw err;
    if (ticket === session) setChannels(cached.list);
    return;
  }
  if (ticket !== session) return;
  setChannels(list);
  try {
    localStorage.setItem(CHANNELS_CACHE, JSON.stringify({ at: Date.now(), proxy: proxyUrl(), list }));
  } catch {
    // Channel caching is optional.
  }
}

function setChannels(list) {
  state.channels = list;
  byId.clear();
  for (const c of list) byId.set(c.id, c);
  emit();
}

export function channel(id) {
  return byId.get(id);
}

// Shown channels: favorites first, then the rest, each in channel-number order.
export function shownChannels() {
  const shown = state.channels.filter((c) => !isHidden(c));
  return [...shown.filter((c) => isFavorite(c.id)), ...shown.filter((c) => !isFavorite(c.id))];
}

// ---- Programs ----
function addPage(page) {
  const pages = pageData.get(page.id) || new Map();
  if (pages.get(page.p)?.f >= page.f) return;
  pageData.set(page.id, pages);
  pages.set(page.p, page);
  mergePages(page.id, pages);
}

// Adjacent broadcast days can both include the same overnight show.
// Keep the newest copy, and retain the other as a fallback on refresh.
function mergePages(id, pages) {
  const starts = new Map();
  for (const page of [...pages.values()].sort((a, b) => b.f - a.f)) {
    for (const l of page.l) {
      if (l.m > 0 && !starts.has(l.s)) starts.set(l.s, l);
    }
  }
  const kept = [];
  for (const l of starts.values()) {
    const p = { ...l, ch: id, end: l.s + l.m * 60 };
    // A movie's year can come through as its "episode title": "(1955)".
    const year = /^\((\d{4})\)$/.exec(p.e || '');
    if (year) {
      p.y ??= Number(year[1]);
      delete p.e;
    }
    // Shopping feeds list the air date as the "episode title": drop it.
    if (/^\d{4}-\d{2}-\d{2}$/.test(p.e || '')) delete p.e;
    kept.push(p);
  }
  kept.sort((a, b) => a.s - b.s);
  // A late schedule change mustn't leave buttons drawn on top of each other.
  for (let i = 1; i < kept.length; i++) {
    kept[i - 1].end = Math.min(kept[i - 1].end, kept[i].s);
  }
  programs.set(id, kept);
}

export function discardPast(today) {
  const earliest = addDays(today, -1);
  for (const date of days.keys()) if (date < today) days.delete(date);
  for (const [id, pages] of pageData) {
    const count = pages.size;
    for (const date of pages.keys()) if (date < earliest) pages.delete(date);
    if (pages.size !== count) mergePages(id, pages);
  }
}

// Index of the last program starting at or before t, or -1.
function lastStartingBy(list, t) {
  let lo = 0;
  let hi = list.length - 1;
  let found = -1;
  while (lo <= hi) {
    const mid = (lo + hi) >> 1;
    if (list[mid].s <= t) {
      found = mid;
      lo = mid + 1;
    } else hi = mid - 1;
  }
  return found;
}

// What's on a channel at t, and what comes after it.
export function onAt(id, t) {
  const list = programs.get(id) || [];
  const i = lastStartingBy(list, t);
  const now = i >= 0 && list[i].end > t ? list[i] : null;
  const candidate = list[i + 1];
  // Pages needn't be contiguous. Don't label a show days away as "next".
  const next = candidate && (now ? candidate.s === now.end : dateOf(candidate.s) === dateOf(t))
    ? candidate : null;
  return { now, next };
}

// Programs overlapping [a, b).
export function between(id, a, b) {
  const list = programs.get(id) || [];
  const out = [];
  for (let i = Math.max(0, lastStartingBy(list, a)); i < list.length && list[i].s < b; i++) {
    if (list[i].end > a) out.push(list[i]);
  }
  return out;
}

// Whether a channel's listings for a day are in ('ok'), on their way
// ('loading'), or unavailable ('none').
export function channelStatus(id, date) {
  const d = days.get(date);
  if (!d || d.status === 'loading') return 'loading';
  const keys = d.pageDates.map((p) => `${id}|${p}`);
  if (keys.some((k) => pageFlight.has(k))) return 'loading';
  if (d.pageDates.some(p => pageData.get(id)?.has(p))) return 'ok';
  return 'none';
}

export function dayStatus(date) {
  return days.get(date)?.status || 'none';
}
export function dayError(date) {
  return days.get(date)?.error || null;
}

// ---- Loading ----
const REFRESH_AFTER = 10 * 60e3; // re-ask /day after 10 minutes

// fill: also read the pages /day reports missing. Only the day on screen
// does, and only one day at a time: picking another day drops the pages
// still waiting for the last one. The days loaded for search rely on the
// proxy's background refresh, which keeps today and the next two days filled.
export function loadDay(date, { force = false, fill = true } = {}) {
  if (state.error) return;
  if (fill && fillDay !== date) {
    clearQueue();
    fillDay = date;
  }
  const old = days.get(date);
  if (old && !force && (old.pending || (old.status === 'ready' && Date.now() - old.at < REFRESH_AFTER))) {
    if (fill) queueMissing(date);
    return old.promise;
  }
  const entry = {
    status: old?.status === 'ready' ? 'ready' : 'loading',
    at: Date.now(),
    pageDates: old?.pageDates || [],
    missing: old?.missing || [],
    pending: true,
  };
  entry.promise = getDay(date).then(
    (res) => {
      if (days.get(date) !== entry) return;
      entry.pending = false;
      for (const page of res.pages) addPage(page);
      entry.pageDates = [...new Set([...res.pages.map((p) => p.p), ...res.missing.map((m) => m[1])])];
      entry.missing = res.missing;
      entry.status = 'ready';
      entry.error = null;
      queueMissing(date);
      emit();
    },
    (err) => {
      if (days.get(date) !== entry) return;
      entry.pending = false;
      entry.error = err;
      if (entry.status !== 'ready') entry.status = 'error';
      checkAccess(err);
      emit();
    },
  );
  days.set(date, entry);
  emit();
  return entry.promise;
}

let fillDay = null;
function clearQueue() {
  for (const job of queue.splice(0)) pageFlight.delete(job.key);
}

function checkAccess(err) {
  if (err.kind === 'key' || err.kind === 'nokey') {
    state.error = err;
    clearQueue();
  }
}

// Read the pages /day reported missing, for shown channels only, in channel
// order. Called again when a channel is shown in Settings.
export function queueMissing(date) {
  const d = days.get(date);
  if (!d || date !== fillDay || state.error) return;
  // Rebuild the waiting list on preference changes. The in-flight job
  // keeps its place, but hidden channels drop out and favorites go first.
  clearQueue();
  const order = new Map(shownChannels().map((c, i) => [c.id, i]));
  for (const [id, page] of d.missing) {
    const key = `${id}|${page}`;
    if (!order.has(id) || pageFlight.has(key)) continue;
    pageFlight.add(key);
    queue.push({ key, id, page, rank: order.get(id) });
  }
  queue.sort((a, b) => a.rank - b.rank);
  pump();
}

// One page at a time, and a pause after each one the proxy had to read from
// tvpassport just now (its fetched-at time "f" is fresh), so a day with many
// missing pages never turns into a burst of requests to the site. Pages the
// proxy already had come back at once.
const queue = [];
let active = false;
const PAUSE_AFTER_READ = 1500; // ms

async function pump() {
  if (active || !queue.length || state.error) return;
  active = true;
  const ticket = session;
  const job = queue.shift();
  let pause = PAUSE_AFTER_READ;
  try {
    const res = await getPage(job.id, job.page);
    if (ticket !== session) return;
    addPage(res);
    if (!res.stale && res.f <= Date.now() / 1000 - 20) pause = 0;
  } catch (err) {
    if (ticket === session) checkAccess(err);
  } finally {
    if (ticket === session) {
      pageFlight.delete(job.key);
      // Only a new /day response should request this page again.
      for (const day of days.values()) {
        day.missing = day.missing.filter(([id, p]) => id !== job.id || p !== job.page);
      }
      emit();
    }
    setTimeout(() => {
      active = false;
      pump();
    }, pause);
  }
}

// Every loaded program on shown channels between two times, for search.
export function shownBetween(a, b) {
  const out = [];
  for (const c of shownChannels()) out.push(...between(c.id, a, b));
  return out;
}

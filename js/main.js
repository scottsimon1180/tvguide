// TV Guide: starts the app and keeps the views in step with what you pick.
//
// iPhone: Now & next (default) or the grid, Search, and Settings in a sheet;
// show details in a bottom sheet. Desktop (min-width: 900px): the grid,
// search in the top bar, show details in the panel on the right.

import * as store from './store.js';
import { getKey, getView, isLocal, proxyUrl, setKey, setProxyUrl, setView } from './prefs.js';
import { isOn, toggle as toggleFilter } from './filters.js';
import { addDays, at, dateOf, dayName, minuteOfDay, nowSec } from './time.js';
import { renderList } from './views/list.js';
import { moveNowLine, renderGrid, scrollGridTo, shiftTitles } from './views/grid.js';
import { cancelDetails, renderDetails } from './views/details.js';
import { renderResults, searchDays } from './views/search.js';
import { renderSettings } from './views/settings.js';
import { closeSheet, isSheetOpen, openSheet } from './sheet.js';

const WIDE = matchMedia('(min-width: 900px)');
const PRIME = 19 * 60; // 7 PM Central
const DAYS = 14;

const $ = (sel) => document.querySelector(sel);
const app = $('#app');
const listEl = $('#list-view');
const gridEl = $('#grid-view');
const notice = $('#notice');
const daySelect = $('#day-select');
const dayLabel = $('#day-label');
const timeButton = $('#time-button');
const panel = $('#panel');
const panelBody = $('#panel-body');
const phoneSearch = $('#phone-search');
const phoneResults = $('#phone-results');
const topSearch = $('#top-search');
const topResults = $('#top-results');
const setup = $('#setup');

const ui = {
  date: dateOf(),   // the day shown
  prime: false,     // 7 PM instead of the current time of day
  tab: getView(),   // iPhone: 'list', 'grid' or 'search'
  selected: null,   // {ch, s}: the show in the desktop panel
};
let grid = null;
let gridScrolledFor = '';  // keep the same time in view when the scale changes
let started = false;
let attempt = 0;
let channelError = null;
let lastHalfHour = 0;

// The time the list shows and the grid scrolls to.
function cursor() {
  const today = dateOf();
  if (ui.prime) return { t: at(ui.date, PRIME), live: false };
  if (ui.date === today) return { t: nowSec(), live: true };
  return { t: at(ui.date, minuteOfDay(nowSec())), live: false };
}

function currentView() {
  return WIDE.matches ? 'grid' : ui.tab;
}

// ---- Drawing ----
function render() {
  if (!started) return;
  if (store.state.error) {
    showSetup(store.state.error.kind === 'key' ? 'The access key was refused. Check it and try again.' : '');
    return;
  }
  const view = currentView();
  if (view !== 'grid') gridScrolledFor = '';
  app.dataset.view = view;
  drawTopbar();
  drawTabs();
  drawNotice(view);
  if (!store.state.channels.length) return;
  const { t, live } = cursor();
  if (view === 'list') renderList(listEl, { t, date: ui.date, live });
  if (view === 'grid') drawGrid(t);
  if (view === 'search') renderResults(phoneResults, phoneSearch.value);
  if (WIDE.matches && !topResults.hidden) renderResults(topResults, topSearch.value);
}

function drawGrid(t) {
  const today = dateOf();
  const key = `${ui.date}|${ui.prime}`;
  const following = grid && !ui.prime && ui.date === today &&
    Math.abs(gridEl.scrollLeft - (lastHalfHour - grid.start) / 60 * grid.ppm) < 1;
  const leftTime = grid && gridScrolledFor === key && !following
    ? grid.start + gridEl.scrollLeft / grid.ppm * 60
    : Math.floor(t / 1800) * 1800;
  const focused = gridEl.querySelector('.cell:focus');
  grid = renderGrid(gridEl, {
    date: ui.date,
    nowT: ui.date === today ? nowSec() : null,
    selected: WIDE.matches ? ui.selected : null,
  });
  gridScrolledFor = grid.empty ? '' : key;
  lastHalfHour = Math.floor(nowSec() / 1800) * 1800;
  scrollGridTo(gridEl, grid, leftTime);
  if (focused) {
    const { ch, s } = focused.dataset;
    gridEl.querySelector(`.cell[data-ch="${ch}"][data-s="${s}"]`)?.focus({ preventScroll: true });
  }
  shiftTitles(gridEl, grid);
}

function drawTopbar() {
  dayLabel.textContent = dayName(ui.date);
  if (daySelect.value !== ui.date) daySelect.value = ui.date;
  timeButton.setAttribute('aria-pressed', String(ui.prime));
  timeButton.classList.toggle('is-on', ui.prime);
  for (const chip of document.querySelectorAll('.chip')) {
    chip.setAttribute('aria-pressed', String(isOn(chip.dataset.filter)));
  }
}

function drawTabs() {
  for (const tab of document.querySelectorAll('.tab')) {
    tab.setAttribute('aria-pressed', String(tab.dataset.tab === ui.tab));
  }
}

function drawNotice(view) {
  const status = store.dayStatus(ui.date);
  if (store.state.channels.length && (view === 'search' || status === 'ready')) {
    notice.hidden = true;
    return;
  }
  notice.hidden = false;
  if (channelError || status === 'error') {
    const err = channelError || store.dayError(ui.date);
    notice.innerHTML = `<p class="notice__title">Listings didn't load</p>
      <p>${err?.kind === 'offline' ? "Can't reach the listings server. Check your connection." : 'The listings server had a problem.'}</p>
      <button class="pill-button" type="button" id="retry">Try again</button>`;
    notice.querySelector('#retry').addEventListener('click', () => {
      if (channelError) start(true);
      else refresh();
    });
  } else {
    notice.innerHTML = '<p>Loading listings…</p>';
  }
}

function fillDays() {
  const today = dateOf();
  const options = [];
  for (let i = 0; i < DAYS; i++) {
    const d = addDays(today, i);
    options.push(`<option value="${d}">${dayName(d, today)}</option>`);
  }
  daySelect.innerHTML = options.join('');
  daySelect.value = ui.date;
}

// ---- Show details ----
function findProgram(ch, s) {
  return store.between(ch, s, s + 1).find((p) => p.s === s) || null;
}

function openProgram(ch, s, fromSearch) {
  const p = findProgram(ch, s);
  if (!p) return;
  if (WIDE.matches) {
    hideTopResults();
    if (fromSearch) {
      // A currently airing show may have started yesterday. A grid click,
      // in contrast, always stays on the day the user is browsing.
      ui.date = dateOf(Math.max(p.s, nowSec()));
      ui.prime = false;
      store.loadDay(ui.date);
    }
    ui.selected = { ch, s };
    panel.hidden = false;
    renderDetails(panelBody, p);
    render();
    if (fromSearch) {
      scrollGridTo(gridEl, grid, Math.floor(p.s / 1800) * 1800);
      shiftTitles(gridEl, grid);
      const cell = gridEl.querySelector('.cell[aria-current]');
      if (cell) {
        const box = gridEl.getBoundingClientRect();
        const row = cell.getBoundingClientRect();
        const ruler = gridEl.querySelector('.grid__ruler').offsetHeight;
        if (row.top < box.top + ruler || row.bottom > box.top + gridEl.clientHeight) {
          gridEl.scrollTop += row.top - box.top - (gridEl.clientHeight + ruler - row.height) / 2;
        }
        cell.focus({ preventScroll: true });
      }
    }
  } else {
    openSheet({ size: 'fit', render: (el) => renderDetails(el, p), onClose: cancelDetails });
  }
}

function clearPanel() {
  ui.selected = null;
  panel.hidden = true;
  cancelDetails();
}

function closePanel() {
  clearPanel();
  render();
}

// ---- Settings ----
function openSettings() {
  hideTopResults();
  openSheet({
    title: 'Settings',
    size: 'full',
    render: (el) => renderSettings(el, {
      onChannelsChanged: () => {
        if (ui.selected && !store.shownChannels().some(c => c.id === ui.selected.ch)) clearPanel();
        store.queueMissing(ui.date);
        render();
      },
      onKeyChanged: () => {
        closeSheet();
        start(true);
      },
    }),
  });
}

// ---- Search (desktop) ----
function hideTopResults() {
  topResults.hidden = true;
}

// ---- Setup: the access key ----
function showSetup(message) {
  started = false;
  attempt++;
  closeSheet();
  hideTopResults();
  clearPanel();
  store.reset();
  grid = null;
  setup.hidden = false;
  app.hidden = true;
  const text = $('#setup-text');
  text.textContent = message || 'Enter your access key to load the listings.';
  text.classList.toggle('is-error', !!message);
  const proxy = $('#setup-proxy');
  proxy.hidden = !isLocal;
  if (isLocal) proxy.value = proxyUrl();
  $('#setup-key').focus();
}

$('#setup-form').addEventListener('submit', (e) => {
  e.preventDefault();
  setKey($('#setup-key').value);
  if (isLocal) setProxyUrl($('#setup-proxy').value.trim());
  $('#setup-key').value = '';
  start(true);
});

// ---- Loading ----
async function start(force = false) {
  if (!getKey()) {
    showSetup();
    return;
  }
  const ticket = ++attempt;
  if (force) {
    store.reset();
    hideTopResults();
    clearPanel();
    grid = null;
    gridScrolledFor = '';
    for (const el of [gridEl, listEl, phoneResults, topResults, panelBody]) el.replaceChildren();
  }
  channelError = null;
  setup.hidden = true;
  app.hidden = false;
  started = true;
  fillDays();
  render();
  try {
    await store.loadChannels(force);
  } catch (err) {
    if (ticket !== attempt) return;
    if (err.kind === 'key' || err.kind === 'nokey') {
      showSetup(err.kind === 'key' ? 'The access key was refused. Check it and try again.' : '');
    } else {
      channelError = err;
      render();
    }
    return;
  }
  if (ticket === attempt) refresh();
}

function refresh() {
  if (!started || !getKey() || !store.state.channels.length) return;
  const today = dateOf();
  if (daySelect.options[0]?.value !== today || ui.date < today) {
    store.discardPast(today);
    if (ui.date < today) {
      ui.date = today;
      ui.prime = false;
      clearPanel();
    }
    fillDays();
  }
  store.loadDay(ui.date);
  for (const d of searchDays(today)) if (d !== ui.date) store.loadDay(d, { fill: false });
  render();
}

// ---- Events ----
store.subscribe(render);

daySelect.addEventListener('change', () => {
  clearPanel();
  ui.date = daySelect.value;
  if (store.state.channels.length) store.loadDay(ui.date);
  render();
});

timeButton.addEventListener('click', () => {
  ui.prime = !ui.prime;
  gridScrolledFor = '';
  render();
});

$('#filters').addEventListener('click', (e) => {
  const chip = e.target.closest('.chip');
  if (!chip) return;
  toggleFilter(chip.dataset.filter);
  render();
});

document.querySelector('.tab-bar').addEventListener('click', (e) => {
  const tab = e.target.closest('.tab');
  if (!tab) return;
  const name = tab.dataset.tab;
  if (name === 'settings') {
    openSettings();
    return;
  }
  ui.tab = name;
  if (name === 'list' || name === 'grid') setView(name);
  render();
  if (name === 'search') phoneSearch.focus();
});

$('#top-settings').addEventListener('click', openSettings);
$('#panel-close').addEventListener('click', closePanel);

// Any program, anywhere: open its details.
document.addEventListener('click', (e) => {
  const el = e.target.closest('[data-ch][data-s]');
  if (!el || el.closest('#sheet')) return;
  openProgram(Number(el.dataset.ch), Number(el.dataset.s), !!el.closest('#top-results'));
});

phoneSearch.addEventListener('input', () => {
  $('#search-view').scrollTop = 0;
  renderResults(phoneResults, phoneSearch.value);
});
topSearch.addEventListener('input', () => {
  topResults.scrollTop = 0;
  topResults.hidden = !topSearch.value.trim();
  if (!topResults.hidden) renderResults(topResults, topSearch.value);
});
topSearch.addEventListener('focus', () => {
  if (topSearch.value.trim()) {
    topResults.hidden = false;
    renderResults(topResults, topSearch.value);
  }
});
// Search results follow the entire guide in DOM order. Give keyboard users
// a direct route into the drop-down without tabbing through every airing.
topSearch.addEventListener('keydown', (e) => {
  if (e.isComposing || !['ArrowDown', 'Enter'].includes(e.key)) return;
  const first = topResults.querySelector('.result');
  if (topResults.hidden || !first) return;
  e.preventDefault();
  if (e.key === 'Enter') first.click();
  else first.focus();
});
topResults.addEventListener('keydown', (e) => {
  if (!['ArrowDown', 'ArrowUp'].includes(e.key)) return;
  const results = [...topResults.querySelectorAll('.result')];
  const index = results.indexOf(e.target);
  if (index === -1) return;
  e.preventDefault();
  if (e.key === 'ArrowUp') (results[index - 1] || topSearch).focus();
  else results[index + 1]?.focus();
});
document.addEventListener('pointerdown', (e) => {
  if (!topResults.hidden && !e.target.closest('#top-results, .search-field--top')) hideTopResults();
});

document.addEventListener('keydown', (e) => {
  if (e.defaultPrevented || e.key !== 'Escape' || isSheetOpen()) return;
  if (!topResults.hidden) {
    hideTopResults();
    topSearch.blur();
  } else if (!panel.hidden) closePanel();
});

WIDE.addEventListener('change', () => {
  if (!WIDE.matches) {
    clearPanel();
    hideTopResults();
  }
  if (isSheetOpen()) closeSheet();
  gridScrolledFor = '';
  render();
});

let shiftFrame = 0;
gridEl.addEventListener('scroll', () => {
  if (shiftFrame || !grid) return;
  shiftFrame = requestAnimationFrame(() => {
    shiftFrame = 0;
    if (grid) shiftTitles(gridEl, grid);
  });
}, { passive: true });

let resizeTimer = 0;
window.addEventListener('resize', () => {
  clearTimeout(resizeTimer);
  resizeTimer = setTimeout(render, 150);
});

// Every 30 s: progress bars and the now line. Every 10 min (and on return
// to the app): fresh listings from the proxy.
setInterval(() => {
  if (!started || document.hidden) return;
  if (daySelect.options[0]?.value !== dateOf()) {
    refresh();
    return;
  }
  const view = currentView();
  if (view !== 'grid') render();
  else {
    if (grid && ui.date === dateOf()) {
      const now = nowSec();
      const halfHour = Math.floor(now / 1800) * 1800;
      const previousLeft = (lastHalfHour - grid.start) / 60 * grid.ppm;
      if (!ui.prime && halfHour !== lastHalfHour && Math.abs(gridEl.scrollLeft - previousLeft) < 1) {
        scrollGridTo(gridEl, grid, halfHour);
      }
      lastHalfHour = halfHour;
      moveNowLine(gridEl, grid, now);
    }
    if (!topResults.hidden) renderResults(topResults, topSearch.value);
  }
}, 30e3);
setInterval(refresh, 10 * 60e3);
document.addEventListener('visibilitychange', () => {
  if (!document.hidden) refresh();
});

start();

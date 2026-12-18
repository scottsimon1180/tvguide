// What the app remembers on this device: the last view, favorite and hidden
// channels, and the proxy's access key. All in localStorage.

import { PROXY_URL } from './config.js';

const PREFS = 'tvguide.prefs';
const KEY = 'tvguide.key';
const PROXY = 'tvguide.proxy';

const defaults = {
  view: 'list',     // iPhone: 'list' (Now & next) or 'grid'
  favorites: [],    // station ids, pinned to the top
  hidden: null,     // station ids; null = never changed, so the infomercial feeds are hidden
};

let prefs = { ...defaults };
// Retain settings for this visit if storage is full or disabled.
function read(key) {
  try { return localStorage.getItem(key) || ''; } catch { return ''; }
}
function write(key, value) {
  try {
    if (value) localStorage.setItem(key, value);
    else localStorage.removeItem(key);
  } catch {
    // A blocked write must not prevent loading the guide.
  }
}
try {
  prefs = { ...defaults, ...JSON.parse(read(PREFS) || '{}') };
  if (!Array.isArray(prefs.favorites)) prefs.favorites = [];
  if (!Array.isArray(prefs.hidden)) prefs.hidden = null;
} catch {
  // A damaged entry: start from the defaults.
}

function save() {
  write(PREFS, JSON.stringify(prefs));
}

export function getView() {
  return prefs.view === 'grid' ? 'grid' : 'list';
}
export function setView(view) {
  prefs.view = view;
  save();
}

export function isFavorite(id) {
  return prefs.favorites.includes(id);
}
export function setFavorite(id, on) {
  prefs.favorites = prefs.favorites.filter((x) => x !== id);
  if (on) prefs.favorites.push(id);
  save();
}

export function isHidden(channel) {
  return prefs.hidden ? prefs.hidden.includes(channel.id) : !!channel.filler;
}
export function setHidden(channel, hide, channels) {
  if (!prefs.hidden) prefs.hidden = channels.filter((c) => c.filler).map((c) => c.id);
  prefs.hidden = prefs.hidden.filter((x) => x !== channel.id);
  if (hide) prefs.hidden.push(channel.id);
  save();
}

let accessKey = read(KEY);
export function getKey() { return accessKey; }
export function setKey(key) {
  accessKey = key.trim();
  write(KEY, accessKey);
}

// The proxy address can be changed only on this PC (localhost), to test
// against a local copy of the Worker (npx wrangler dev).
export const isLocal = ['localhost', '127.0.0.1', '[::1]'].includes(location.hostname);
let proxy = isLocal ? read(PROXY) : '';
export function proxyUrl() {
  return proxy || PROXY_URL;
}
export function setProxyUrl(url) {
  if (!isLocal) return;
  proxy = url.replace(/\/+$/, '');
  write(PROXY, proxy);
}

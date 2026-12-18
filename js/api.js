// Calls to the listings proxy (docs/proxy.md). The key goes in the
// Authorization header, never in a URL.

import { getKey, proxyUrl } from './prefs.js';

export class ApiError extends Error {
  // kind: 'nokey' | 'key' (refused) | 'offline' | 'server'
  constructor(kind, message = kind) {
    super(message);
    this.kind = kind;
  }
}

async function call(path, init = {}) {
  const key = getKey();
  if (!key) throw new ApiError('nokey');
  let res;
  try {
    res = await fetch(proxyUrl() + path, {
      ...init,
      signal: AbortSignal.timeout(30000),
      cache: 'no-store',
      headers: { Authorization: `Bearer ${key}`, ...(init.headers || {}) },
    });
  } catch {
    throw new ApiError('offline', "Can't reach the listings server.");
  }
  if (res.status === 401) throw new ApiError('key', 'The access key was refused.');
  let body = null;
  try {
    body = await res.json();
  } catch {
    // An error page instead of JSON.
  }
  if (!res.ok || !body) throw new ApiError('server', body?.error || `Invalid listings response (${res.status}).`);
  return body;
}

export function validChannels(list) {
  return Array.isArray(list) && list.length > 0 && list.every(c => Number.isSafeInteger(c?.id));
}

export async function getChannels() {
  const { channels } = await call('/channels');
  if (!validChannels(channels)) throw new ApiError('server');
  return channels;
}

function validPage(page) {
  return Number.isSafeInteger(page?.id) && typeof page.p === 'string' && Number.isFinite(page.f)
    && Array.isArray(page.l) && page.l.every(l => Number.isFinite(l?.s) && Number.isFinite(l.m)
      && typeof l.t === 'string' && (l.e == null || typeof l.e === 'string'));
}

// One Central day: {date, today, pages: [{id, p, f, l}], missing: [[id, page]]}
export async function getDay(date) {
  const body = await call(`/day?date=${date}`);
  if (body.date !== date || !Array.isArray(body.pages) || !body.pages.every(validPage)
    || !Array.isArray(body.missing) || !body.missing.every(m => Array.isArray(m)
      && Number.isSafeInteger(m[0]) && typeof m[1] === 'string')) throw new ApiError('server');
  return body;
}

// One station-day page: {id, p, f, l, stale?}
export async function getPage(id, page) {
  const body = await call('/fetch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, page }),
  });
  if (!validPage(body) || body.id !== id || body.p !== page) throw new ApiError('server');
  return body;
}

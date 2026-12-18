// Small shared helpers for building the views' HTML.

import { isFavorite } from './prefs.js';

const ESC = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export function esc(text) {
  return String(text ?? '').replace(/[&<>"']/g, (c) => ESC[c]);
}

export function icon(name) {
  return `<svg class="icon" aria-hidden="true"><use href="#icon-${name}"></use></svg>`;
}

// "5.1 KSDK · NBC", with a star when it's a favorite.
export function channelText(c) {
  return `${c.num} ${c.call} · ${c.name}`;
}
export function channelLabel(c, grid = false) {
  const star = isFavorite(c.id) ? `${icon('star')}<span class="visually-hidden">Favorite, </span>` : '';
  if (grid) return `<div class="channel-label"><b>${star}${esc(c.num)}</b> <b>${esc(c.call)}</b></div>`;
  return `<div class="channel-label">${star}<b>${esc(c.num)} ${esc(c.call)}</b><span>· ${esc(c.name)}</span></div>`;
}

// A program's handle in the DOM: its channel and start time.
export function programAttrs(p) {
  return `data-ch="${p.ch}" data-s="${p.s}"`;
}

export function newTag(p) {
  return p.n ? '<span class="tag tag--new">New</span>' : '';
}

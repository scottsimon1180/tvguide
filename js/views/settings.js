// Settings: which channels show and which are favorites, the access key,
// and where the listings come from.

import { state } from '../store.js';
import { isFavorite, isHidden, setFavorite, setHidden, setKey } from '../prefs.js';
import { esc, icon } from '../util.js';

export function renderSettings(el, { onChannelsChanged, onKeyChanged }) {
  const rows = state.channels.map((c) => {
    const hidden = isHidden(c);
    const fav = isFavorite(c.id);
    return `<div class="settings-row${hidden ? ' is-off' : ''}" data-id="${c.id}">
      <span class="settings-row__label">${esc(c.num)} ${esc(c.call)} <small>${esc(c.name)}</small></span>
      <button class="star-button" type="button" aria-pressed="${fav}" aria-label="Favorite ${esc(c.num)} ${esc(c.call)}">${icon(fav ? 'star' : 'star-outline')}</button>
      <input class="settings-switch" type="checkbox" switch ${hidden ? '' : 'checked'} aria-label="Show ${esc(c.num)} ${esc(c.call)}">
    </div>`;
  });

  el.innerHTML = `
    <section class="settings-section">
      <h3 class="settings-section__title">Channels</h3>
      <div class="settings-group" id="channel-rows">${rows.join('')}</div>
      <p class="settings-footnote">Starred channels stay at the top. Turn a channel off to hide it.</p>
    </section>
    <section class="settings-section">
      <h3 class="settings-section__title">Access key</h3>
      <div class="settings-group" id="key-group">
        <button class="settings-row settings-row--action" type="button" id="key-change">
          <span class="settings-row__label">Change access key</span>
        </button>
      </div>
    </section>
    <section class="settings-section">
      <h3 class="settings-section__title">About</h3>
      <div class="settings-group">
        <div class="settings-row">
          <span class="settings-row__label">Listings</span>
          <a class="settings-row__value" href="https://www.tvpassport.com/" target="_blank" rel="noopener">tvpassport.com</a>
        </div>
        <div class="settings-row">
          <span class="settings-row__label">Episode and show details</span>
          <a class="settings-row__value" href="https://www.tvmaze.com/" target="_blank" rel="noopener">TVmaze</a>
        </div>
      </div>
      <p class="settings-footnote">TVmaze's details are shared under <a href="https://creativecommons.org/licenses/by-sa/4.0/" target="_blank" rel="noopener">CC BY-SA 4.0</a>.</p>
    </section>`;

  const list = el.querySelector('#channel-rows');
  list.addEventListener('change', (e) => {
    const input = e.target.closest('.settings-switch');
    if (!input) return;
    const row = input.closest('.settings-row');
    const c = state.channels.find((x) => x.id === Number(row.dataset.id));
    setHidden(c, !input.checked, state.channels);
    row.classList.toggle('is-off', !input.checked);
    onChannelsChanged();
  });
  list.addEventListener('click', (e) => {
    const star = e.target.closest('.star-button');
    if (!star) return;
    const id = Number(star.closest('.settings-row').dataset.id);
    const on = star.getAttribute('aria-pressed') !== 'true';
    setFavorite(id, on);
    star.setAttribute('aria-pressed', String(on));
    star.innerHTML = icon(on ? 'star' : 'star-outline');
    onChannelsChanged();
  });

  el.querySelector('#key-change').addEventListener('click', () => {
    const group = el.querySelector('#key-group');
    group.innerHTML = `<form class="key-form" id="key-form" autocomplete="off">
      <input type="password" id="key-input" placeholder="New access key" autocapitalize="off" spellcheck="false" aria-label="New access key" required>
      <button class="pill-button" type="submit">Save</button>
    </form>`;
    const form = group.querySelector('#key-form');
    form.querySelector('input').focus();
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const value = form.querySelector('input').value.trim();
      if (!value) return;
      setKey(value);
      group.innerHTML = `<div class="settings-row"><span class="settings-row__label">Access key saved</span></div>`;
      onKeyChanged();
    });
  });
}

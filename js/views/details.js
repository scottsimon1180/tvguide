// Show details: show name, episode title, season and episode, New and Live
// (only when true), channel and air time, the episode's description and the
// show's. Nothing else (docs/plan.md 4.2).

import { channel } from '../store.js';
import { lookUp } from '../tvmaze.js';
import { dateOf, when } from '../time.js';
import { channelText, esc } from '../util.js';

let current = 0; // which lookup is still wanted

export function renderDetails(el, p) {
  const c = channel(p.ch);
  const tags = [];
  if (p.n) tags.push('<span class="tag tag--new">New</span>');
  if (p.l) tags.push('<span class="tag tag--live">Live</span>');
  if (p.y && p.c === 'M') tags.push(`<span>${esc(p.y)}</span>`);

  el.scrollTop = 0;
  el.innerHTML = `<article class="details">
    <div class="details__head">
      <h2 class="details__title">${esc(p.t)}</h2>
      ${p.e ? `<p class="details__episode">${esc(p.e)}</p>` : ''}
      <div class="details__tags">${tags.join('')}</div>
    </div>
    <div class="details__when">
      <b>${c ? esc(channelText(c)) : ''}</b>
      <span>${when(p.s, p.end)}</span>
    </div>
    <p class="details__text"${p.d ? '' : ' hidden'}>${esc(p.d || '')}</p>
    <section class="details__section" hidden>
      <h3>About the show</h3>
      <p></p>
    </section>
  </article>`;

  const ticket = ++current;
  lookUp(p, dateOf(p.s)).then((info) => {
    if (ticket !== current || !el.isConnected) return;
    if (info.season != null && info.number != null) {
      el.querySelector('.details__tags')
        .insertAdjacentHTML('afterbegin', `<span>Season ${esc(info.season)}, Episode ${esc(info.number)}</span>`);
    }
    const episodeText = el.querySelector('.details__text');
    if (!p.d && info.episodeSummary) {
      episodeText.textContent = info.episodeSummary;
      episodeText.hidden = false;
    }
    if (info.showSummary && info.showSummary !== (p.d || info.episodeSummary)) {
      const section = el.querySelector('.details__section');
      section.querySelector('p').textContent = info.showSummary;
      section.hidden = false;
    }
  });
}

export function cancelDetails() {
  current++;
}

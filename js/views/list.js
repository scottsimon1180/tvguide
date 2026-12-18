// Now & next (iPhone): what's on each channel at the chosen time, with a
// progress bar while it's live, and what's next.

import { channelStatus, onAt, shownChannels } from '../store.js';
import { anyOn, matches } from '../filters.js';
import { range, time } from '../time.js';
import { channelLabel, esc, newTag, programAttrs } from '../util.js';

export function renderList(el, { t, date, live }) {
  const filtering = anyOn();
  const rows = [];
  for (const c of shownChannels()) {
    const { now, next } = onAt(c.id, t);
    const nowOk = !filtering || matches(now);
    const nextOk = !filtering || matches(next);
    if (filtering && !(now && nowOk) && !(next && nextOk)) continue;

    let body = '';
    if (now) {
      // Live, the progress bar says how far along it is (no "time left" text,
      // per the plan). Otherwise show when it's on.
      const side = live ? '' : range(now.s, now.end);
      const pct = live ? Math.min(100, Math.max(0, ((t - now.s) / (now.end - now.s)) * 100)) : 0;
      body += `<button class="row__now${nowOk ? '' : ' is-dim'}" type="button" ${programAttrs(now)}>
        <span class="row__main"><span class="row__title">${esc(now.t)}</span>${newTag(now)}</span>${side ? `<span class="row__time">${side}</span>` : ''}
      </button>
      <div class="progress" aria-hidden="true"><span style="width:${pct.toFixed(1)}%"></span></div>`;
    } else {
      const status = channelStatus(c.id, date);
      body += `<p class="row__empty">${status === 'loading' ? 'Loading…' : next ? 'Nothing listed now' : 'No listings'}</p>`;
    }
    if (next) {
      body += `<button class="row__next${nextOk ? '' : ' is-dim'}" type="button" ${programAttrs(next)}>
        <span class="row__next-time">${time(next.s)}</span><span class="row__main"><span class="row__next-title">${esc(next.t)}</span>${newTag(next)}</span>
      </button>`;
    }
    rows.push(`<article class="row${live && now ? ' is-live' : ''}">${channelLabel(c)}${body}</article>`);
  }

  if (!rows.length) {
    el.innerHTML = `<p class="search-message">${filtering ? 'Nothing on matches these filters.' : 'No channels are shown. Turn some on in Settings.'}</p>`;
    return;
  }
  el.innerHTML = `<div class="list">${rows.join('')}</div>`;
}

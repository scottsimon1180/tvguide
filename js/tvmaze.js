// Season and episode numbers, and the show's description, from TVmaze
// (api.tvmaze.com: free, no key, CC BY-SA). Called from the browser only
// when a show's details open.
//
// Matching is strict, so a wrong match never shows: the show's name must
// equal the listing's title, and the episode must match by its title, or by
// date for a new episode with none (talk shows). Movies aren't looked up.

const API = 'https://api.tvmaze.com';
const SHOWS_CACHE = 'tvguide.tvmaze';
const SHOW_MAX_AGE = 7 * 24 * 3600e3;

const memory = new Map(); // url -> Promise<json | null>

function getJSON(url) {
  if (!memory.has(url)) {
    memory.set(url, fetch(url, { signal: AbortSignal.timeout(12000) })
      .then(r => r.ok ? r.json() : null)
      .catch(() => null)
      .then(data => {
        if (Array.isArray(data)) return data;
        memory.delete(url); // transient errors (including rate limits) can be retried
        return null;
      }));
  }
  return memory.get(url);
}

export function normalize(text) {
  return String(text || '')
    .toLowerCase()
    .normalize('NFD').replace(/\p{M}/gu, '')
    .replace(/&/g, ' and ')
    .replace(/['’]/g, '')
    .replace(/[^\p{L}\p{N}]+/gu, ' ')
    .trim();
}

function stripHtml(html) {
  const template = document.createElement('template');
  template.innerHTML = html || '';
  return template.content.textContent.trim();
}

// Show lookups are small, so they're kept a week on this device.
function cachedShows() {
  try {
    const data = JSON.parse(localStorage.getItem(SHOWS_CACHE) || '{}');
    return data && typeof data === 'object' && !Array.isArray(data) ? data : {};
  } catch {
    return {};
  }
}
function remember(title, show) {
  const all = cachedShows();
  all[title] = { at: Date.now(), show };
  const keys = Object.keys(all);
  if (keys.length > 300) for (const k of keys.slice(0, keys.length - 300)) delete all[k];
  try {
    localStorage.setItem(SHOWS_CACHE, JSON.stringify(all));
  } catch {
    // full storage: skip the cache
  }
}

function inUS(show) {
  return (show.network?.country?.code || show.webChannel?.country?.code) === 'US';
}

async function findShow(title) {
  const want = normalize(title);
  if (!want) return null;
  const hit = cachedShows()[want];
  if (hit && Date.now() - hit.at < SHOW_MAX_AGE) return hit.show;
  const results = await getJSON(`${API}/search/shows?q=${encodeURIComponent(title)}`);
  if (!results) return null; // offline: don't remember a miss
  const same = results.map(r => r?.show).filter(s => Number.isInteger(s?.id) && normalize(s.name) === want);
  const pick = same.find(inUS) || same[0] || null;
  const show = pick ? { id: pick.id, summary: stripHtml(pick.summary) } : null;
  remember(want, show);
  return show;
}

async function findEpisode(show, program, airDate) {
  if (program.e) {
    const episodes = await getJSON(`${API}/shows/${show.id}/episodes`);
    const want = normalize(program.e);
    if (!want) return null;
    const same = (episodes || []).filter(e => normalize(e?.name) === want
      && (!e.airdate || e.airdate <= airDate));
    // Never substitute an unrelated episode from the same date.
    return same.sort((a, b) => (b.airdate || '').localeCompare(a.airdate || ''))[0] || null;
  }
  if (program.n) {
    const onDay = await getJSON(`${API}/shows/${show.id}/episodesbydate?date=${airDate}`);
    if (onDay?.length === 1) return onDay[0];
  }
  return null;
}

// {season, number, episodeSummary, showSummary}, any of them missing when
// TVmaze doesn't have them. airDate is the program's Central date.
export async function lookUp(program, airDate) {
  if (program.c === 'M') return {};
  const show = await findShow(program.t);
  if (!show) return {};
  const ep = await findEpisode(show, program, airDate);
  return {
    showSummary: show.summary || '',
    season: ep?.season ?? null,
    number: ep?.number ?? null,
    episodeSummary: ep ? stripHtml(ep.summary) : '',
  };
}

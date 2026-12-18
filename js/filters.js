// The filter chips: New, Movies, Sports, News. Movies, Sports and News each
// add a kind of show; New narrows whatever is shown to new episodes.
// tvpassport's type codes: M movie, O sports, Y news (docs/proxy.md).

const active = new Set();

export function toggle(name) {
  if (active.has(name)) active.delete(name);
  else active.add(name);
}

export function isOn(name) {
  return active.has(name);
}

export function anyOn() {
  return active.size > 0;
}

const KINDS = {
  movies: (p) => p.c === 'M',
  sports: (p) => p.c === 'O' || /^sports\b/i.test(p.k || ''),
  news: (p) => p.c === 'Y',
};

export function matches(p) {
  if (!p) return false;
  if (active.has('new') && !p.n) return false;
  const kinds = Object.keys(KINDS).filter((k) => active.has(k));
  return kinds.length === 0 || kinds.some((k) => KINDS[k](p));
}

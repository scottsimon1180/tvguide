// The bottom sheet (index.html #sheet): Settings, and show details on the
// iPhone. Close with Done, a tap outside, Escape, or (iPhone) by dragging
// its top down.

const WIDE = matchMedia('(min-width: 900px)');
const sheet = document.getElementById('sheet');
const panel = sheet.querySelector('.sheet__panel');
const header = document.getElementById('sheet-header');
const titleEl = document.getElementById('sheet-title');
const body = document.getElementById('sheet-body');
const done = sheet.querySelector('.sheet__done');
const app = document.getElementById('app');

let onClose = null;
let returnFocus = null;

export function isSheetOpen() {
  return sheet.classList.contains('is-open');
}

// size: 'full' (Settings) or 'fit' (details). render fills the body.
export function openSheet({ title = '', size = 'full', render, onClose: closed = null }) {
  if (!isSheetOpen()) returnFocus = document.activeElement;
  sheet.dataset.size = size;
  titleEl.textContent = title || 'Show details';
  titleEl.classList.toggle('visually-hidden', !title);
  render(body);
  body.scrollTop = 0;
  onClose = closed;
  sheet.classList.add('is-open');
  sheet.setAttribute('aria-hidden', 'false');
  app.inert = true;
  done.focus({ preventScroll: true });
}

export function closeSheet() {
  if (!isSheetOpen()) return;
  drag = null;
  panel.style.transform = '';
  sheet.classList.remove('is-open', 'is-dragging');
  app.inert = false;
  if (returnFocus?.isConnected) returnFocus.focus({ preventScroll: true });
  if (sheet.contains(document.activeElement)) document.activeElement.blur();
  sheet.setAttribute('aria-hidden', 'true');
  const closed = onClose;
  onClose = null;
  closed?.();
}

sheet.addEventListener('click', (e) => {
  if (e.target.closest('[data-close]')) closeSheet();
});
document.addEventListener('keydown', (e) => {
  if (e.key === 'Escape' && isSheetOpen()) {
    e.preventDefault(); // One Escape closes just the topmost layer.
    closeSheet();
  }
});

// Drag the top down to close (iPhone).
let drag = null;
header.addEventListener('pointerdown', (e) => {
  if (WIDE.matches || !e.isPrimary || e.button !== 0 || e.target.closest('button')) return;
  drag = { id: e.pointerId, y: e.clientY, t: e.timeStamp, dy: 0, v: 0 };
  header.setPointerCapture(e.pointerId);
  sheet.classList.add('is-dragging');
});
header.addEventListener('pointermove', (e) => {
  if (!drag || drag.id !== e.pointerId) return;
  const dy = Math.max(0, e.clientY - drag.y);
  const dt = Math.max(1, e.timeStamp - drag.t);
  drag.v = (dy - drag.dy) / dt;
  drag.dy = dy;
  drag.t = e.timeStamp;
  panel.style.transform = `translate3d(0, ${dy}px, 0)`;
});
function endDrag(e) {
  if (!drag || drag.id !== e.pointerId) return;
  const { dy, v } = drag;
  drag = null;
  sheet.classList.remove('is-dragging');
  if (e.type === 'pointerup' && (dy > 110 || (dy > 24 && v > 0.6))) closeSheet();
  else panel.style.transform = '';
}
header.addEventListener('pointerup', endDrag);
header.addEventListener('pointercancel', endDrag);
header.addEventListener('lostpointercapture', endDrag);

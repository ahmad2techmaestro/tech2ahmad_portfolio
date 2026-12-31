// Premium touch feedback: a soft gold ripple clipped to whatever was pressed.
// Lives in its own fixed layer, so it never touches the pressed element's markup or layout.
const SEL = 'button,a[href],[role="button"],[role="tab"],summary,.btn,.rbtn,.tab,.chip,.pfilter button,.ps-card,.cs-card,.pmini,.rail a,.rail button';
export function initTouchFx() {
  if (typeof document === 'undefined' || window.__touchFx) return; window.__touchFx = 1;
  if (matchMedia('(prefers-reduced-motion:reduce)').matches) return;
  document.addEventListener('pointerdown', (e) => {
    if (e.pointerType === 'mouse' && e.button !== 0) return;
    const t = e.target.closest?.(SEL); if (!t || t.disabled || t.getAttribute('aria-disabled') === 'true') return;
    const r = t.getBoundingClientRect(); if (r.width < 4 || r.height < 4 || r.width * r.height > innerWidth * innerHeight * .6) return;
    const cs = getComputedStyle(t), host = document.createElement('i'), dot = document.createElement('b');
    const d = Math.hypot(Math.max(e.clientX - r.left, r.right - e.clientX), Math.max(e.clientY - r.top, r.bottom - e.clientY)) * 2;
    host.className = 'tfx'; host.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;border-radius:${cs.borderRadius}`;
    dot.style.cssText = `left:${e.clientX - r.left}px;top:${e.clientY - r.top}px;width:${d}px;height:${d}px`;
    host.appendChild(dot); document.body.appendChild(host);
    dot.addEventListener('animationend', () => host.remove(), { once: true }); setTimeout(() => host.remove(), 1200);
  }, { passive: true });
}

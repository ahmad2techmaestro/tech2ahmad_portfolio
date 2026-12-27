import { useEffect } from 'react';

// Slide-and-collapse for sticky card stacks: as the next card slides over, the one beneath shrinks and dims.
// Sets --p (0..1) on each card; the CSS turns it into scale / brightness. One rAF-throttled scroll listener.
export default function useStack(ref, sel, top = 84, step = 12) {
  useEffect(() => {
    const root = ref.current; if (!root) return;
    const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let raf = 0;
    const run = () => {
      raf = 0;
      const cards = [...root.querySelectorAll(sel)];
      cards.forEach((c, i) => {
        const n = cards[i + 1]; if (!n || reduce) { c.style.setProperty('--p', 0); return; }
        const h = c.offsetHeight, stick = top + i * step;
        const p = Math.min(1, Math.max(0, (stick + h - n.getBoundingClientRect().top) / h));
        c.style.setProperty('--p', p.toFixed(3));
      });
    };
    const on = () => { if (!raf) raf = requestAnimationFrame(run); };
    run(); addEventListener('scroll', on, { passive: true }); addEventListener('resize', on);
    return () => { removeEventListener('scroll', on); removeEventListener('resize', on); cancelAnimationFrame(raf); };
  }, [ref, sel, top, step]);
}

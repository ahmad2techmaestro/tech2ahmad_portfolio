import React, { useRef, useState, useEffect } from 'react';
import { useScroll, useMotionValueEvent, useInView } from 'framer-motion';
import { Cover } from './ui.jsx';

const PHRASE = 'Showcasing my works';
const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;

// One project tile. Videos only play where they are the focus (the trio, or a hovered tile);
// everything else is a still poster, so scrolling never decodes six videos at once.
function Tile({ p, live, big, onOpen, delay = 0 }) {
  const v = useRef(), [hot, setHot] = useState(false);
  const play = live || hot;
  useEffect(() => { const el = v.current; if (!el) return; if (play) el.play().catch(() => {}); else el.pause(); }, [play]);
  return (
    <button className={'sc-tile tile-in' + (big ? ' tall' : '')} style={{ animationDelay: delay + 'ms' }} onClick={() => onOpen(p)} aria-label={`Open ${p.name}`}
      onPointerEnter={(e) => e.pointerType === 'mouse' && setHot(true)} onPointerLeave={() => setHot(false)}>
      {p.cover ? <img src={p.cover} alt="" loading="lazy" decoding="async" /> : <Cover p={p} />}
      {p.video && play && <video ref={v} src={p.video} poster={p.cover} muted loop playsInline preload="metadata" />}
      <span className="sct-shade" />
      <span className="sct-tag">{p.category}{p.year ? ` · ${p.year}` : ''}</span>
      <span className="sct-cap"><em>{p.name}</em><i /></span>
    </button>
  );
}

export default function Showcase({ items, onOpen }) {
  const outer = useRef(), inView = useInView(outer, { once: true, margin: '-20% 0px' });
  const [n, setN] = useState(reduced ? PHRASE.length : 0), [sp, setSp] = useState(0), [opened, setOpened] = useState(false);
  const phase = !opened ? 0 : sp === 0 ? 1 : sp;
  const { scrollYProgress } = useScroll({ target: outer, offset: ['start start', 'end end'] });
  useMotionValueEvent(scrollYProgress, 'change', (p) => setSp(p < .2 ? 0 : p < .55 ? 1 : 2));
  useEffect(() => {
    if (!inView) return; let t1, t2, id;
    const finish = () => { t2 = setTimeout(() => setOpened(true), 500); };
    if (reduced) { finish(); } else { let k = 0; id = setInterval(() => { k += 1; setN(k); if (k >= PHRASE.length) { clearInterval(id); finish(); } }, 50); }
    return () => { clearInterval(id); clearTimeout(t1); clearTimeout(t2); };
  }, [inView]);
  const trio = items.slice(0, 3);
  return (
    <section ref={outer} className="show-outer c12" aria-label="Showcasing my works">
      <div className="show">
        <div className="show-ghost" aria-hidden="true">PROJECTS</div>
        {phase === 0 && (
          <div key="search" className="gsearch fade-in">
            <div className="gbar">
              <span className="g" aria-hidden="true"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><circle cx="11" cy="11" r="7" /><path d="m20 20-3.5-3.5" /></svg></span>
              <h2>{PHRASE.slice(0, n)}<i className="caret" /></h2>
            </div>
            <span className="sr-only">{PHRASE}</span>
          </div>
        )}
        {phase === 1 && <div key="trio" className="show-trio">{trio.map((p, k) => <Tile key={p.slug} p={p} live big onOpen={onOpen} delay={k * 70} />)}</div>}
        {phase === 2 && <div key="grid" className="show-grid">{items.map((p, k) => <Tile key={p.slug} p={p} onOpen={onOpen} delay={k * 45} />)}</div>}
        <div className="show-hint">{phase === 0 ? '' : phase === 1 ? 'Scroll for all projects' : 'Select a project for details'}</div>
      </div>
    </section>
  );
}

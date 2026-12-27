import React, { useRef, useEffect } from 'react';
import { Cover, Icon } from './ui.jsx';
import useStack from '../lib/useStack.js';

// Looping demo recording; plays only while on screen so phones stay smooth and battery-friendly.
function Reel({ p, i }) {
  const v = useRef(null);
  useEffect(() => {
    const el = v.current; if (!el || !('IntersectionObserver' in window)) return;
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) el.play().catch(() => {}); else el.pause(); }, { threshold: 0.35 });
    io.observe(el); return () => io.disconnect();
  }, []);
  if (!p.video) return p.cover ? <img src={p.cover} alt="" loading="lazy" decoding="async" /> : <Cover p={p} />;
  return <video ref={v} src={p.video} poster={p.cover} muted loop playsInline autoPlay preload={i < 2 ? 'auto' : 'metadata'} aria-hidden="true" />;
}

// Phone layout for Projects: cards slide up over each other and the one underneath collapses back.
export default function ProjectStack({ items, onOpen }) {
  const root = useRef(null);
  useStack(root, '.ps-card', 88, 10);
  return (
    <div className="pstack c12" ref={root}>
      <header className="m-head"><h2>Selected work,<span> {items.length} builds that ship.</span></h2></header>
      {items.map((p, i) => (
        <button key={p.slug} className="ps-card" style={{ '--i': i }} onClick={() => onOpen(p)} aria-label={`Open ${p.name}`}>
          <span className="ps-media">
            <Reel p={p} i={i} />
            <span className="ps-cat">{p.category}{p.year ? ` · ${p.year}` : ''}</span>
            {p.video && <span className="ps-rec"><i />Screen recording</span>}
          </span>
          <span className="ps-row"><span className="ps-t"><em>{p.name}</em><small>{p.tagline}</small></span><span className="ps-go"><Icon n="arrow" size={18} /></span></span>
          <span className="ps-hud">{p.highlights.slice(0, 3).map(([n, l]) => <span key={l}><b>{n}</b>{l}</span>)}</span>
        </button>))}
    </div>
  );
}

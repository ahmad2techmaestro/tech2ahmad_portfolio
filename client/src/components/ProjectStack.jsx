import React from 'react';
import { Cover, Icon } from './ui.jsx';

// Phone layout for Projects: full-bleed cards that slide up and stack over each other as you scroll.
export default function ProjectStack({ items, onOpen }) {
  return (
    <div className="pstack c12">
      <header className="m-head"><h2>Selected work,<span> {items.length} builds that ship.</span></h2></header>
      {items.map((p, i) => (
        <button key={p.slug} className="ps-card" style={{ '--i': i }} onClick={() => onOpen(p)} aria-label={`Open ${p.name}`}>
          <span className="ps-media">{p.cover ? <img src={p.cover} alt="" loading={i < 2 ? 'eager' : 'lazy'} decoding="async" /> : <Cover p={p} />}</span>
          <span className="ps-chips">{p.highlights.slice(0, 2).map(([n, l], k) => <span key={l} className={`ps-chip c${k}`}><b>{n}</b>{l}</span>)}</span>
          <span className="ps-cat">{p.category}{p.year ? ` · ${p.year}` : ''}</span>
          <span className="ps-foot"><span className="ps-t"><em>{p.name}</em><small>{p.tagline}</small></span><span className="ps-go"><Icon n="arrow" size={18} /></span></span>
        </button>))}
    </div>
  );
}

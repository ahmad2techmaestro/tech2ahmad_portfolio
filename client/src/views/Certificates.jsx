import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon, Count } from '../components/ui.jsx';

export default function Certificates() {
  const C = P.certifications, [sel, setSel] = useState(0), [zoom, setZoom] = useState(false);
  const c = C[sel];
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') setZoom(false); if (e.key === 'ArrowRight') setSel((s) => (s + 1) % C.length); if (e.key === 'ArrowLeft') setSel((s) => (s - 1 + C.length) % C.length); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [C.length]);
  const issuers = new Set(C.map((x) => x.issuer.split('×')[0].split(',')[0].trim())).size;
  return (
    <div className="grid12">
      <div className="card c7 certview">
        <AnimatePresence mode="wait"><motion.div key={sel} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
          <button className="cv-img" onClick={() => setZoom(true)} aria-label="Enlarge certificate"><img src={c.image} alt={`${c.name} certificate`} /><span className="mono">ENLARGE ⤢</span></button>
          <div className="cv-meta"><div><div className="mono tiny cv-date">Issued {c.date}</div><h3>{c.name}</h3><p className="sub">{c.issuer}</p></div>
            <div className="chips">{c.skills.map((t) => <span className="chip" key={t}>{t}</span>)}</div></div>
        </motion.div></AnimatePresence>
      </div>
      <div className="card c5 certlist">
        <div className="eyebrow">All credentials</div>
        <p className="sub">{P.credentials.intro}</p>
        {C.map((x, i) => (
          <button key={x.image} className={`crow-c ${i === sel ? 'on' : ''}`} onClick={() => setSel(i)} aria-pressed={i === sel}>
            <span className="cc-dot" /><span className="cc-t"><b>{x.issuer.split('×')[0].split(',')[0].trim()}</b><small>{x.name}</small></span><span className="mono tiny">{x.date}</span></button>))}
      </div>
      {zoom && <div className="overlay" onClick={() => setZoom(false)}><div className="lightbox" role="dialog" aria-label={c.name} onClick={(e) => e.stopPropagation()}><img src={c.image} alt={`${c.name} certificate`} /><button className="btn" onClick={() => setZoom(false)}>Close</button></div></div>}
    </div>
  );
}

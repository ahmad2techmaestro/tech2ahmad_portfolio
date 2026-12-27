import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon, Count } from '../components/ui.jsx';
import useMobile from '../lib/useMobile.js';
import useStack from '../lib/useStack.js';

export default function Certificates() {
  const C = P.certifications, [sel, setSel] = useState(0), [zoom, setZoom] = useState(false), mobile = useMobile();
  const c = C[sel], stackRef = useRef(null);
  useStack(stackRef, '.cs-card', 88, 10);
  useEffect(() => { const k = (e) => { if (e.key === 'Escape') setZoom(false); if (e.key === 'ArrowRight') setSel((s) => (s + 1) % C.length); if (e.key === 'ArrowLeft') setSel((s) => (s - 1 + C.length) % C.length); }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [C.length]);
  const issuers = new Set(C.map((x) => x.issuer.split('×')[0].split(',')[0].trim())).size;
  if (mobile) return (
    <div className="cstack" ref={stackRef}>
      <header className="m-head"><h2>Credentials,<span> earned and verified.</span></h2><p>{C.length} certificates from industry programs. Tap one to view it full size.</p></header>
      {C.map((x, i) => (
        <button key={x.image} className="cs-card" style={{ '--i': i, '--ac': x.accent || '#7a5c24' }} onClick={() => { setSel(i); setZoom(true); }} aria-label={`Enlarge ${x.name}`}>
          <span className="cs-top"><span className="cs-iss"><i />{x.issuer.split('×')[0].split(',')[0].trim()}</span><span className="cs-date">{x.date}</span></span>
          <span className="cs-img"><img src={x.image} alt={`${x.name} certificate`} loading={i < 2 ? 'eager' : 'lazy'} /><span className="cs-zoom"><Icon n="arrow" size={14} />View</span></span>
          <span className="cs-name">{x.name}</span>
          <span className="cs-foot"><span className="cs-sk">{x.skills.slice(0, 3).map((t) => <i key={t}>{t}</i>)}</span><span className="cs-go"><Icon n="arrow" size={17} /></span></span>
        </button>))}
      {zoom && <div className="overlay" onClick={() => setZoom(false)}><div className="lightbox" role="dialog" aria-label={c.name} onClick={(e) => e.stopPropagation()}><img src={c.image} alt={`${c.name} certificate`} /><button className="btn" onClick={() => setZoom(false)}>Close</button></div></div>}
    </div>
  );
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

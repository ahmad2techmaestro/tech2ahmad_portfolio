import React, { useRef, useState, useLayoutEffect, useEffect } from 'react';
import { motion, useScroll, useSpring, useMotionValueEvent } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';

const NOW = { role: 'Open to work', company: 'Abu Dhabi, UAE', period: 'Now', text: 'Looking for Software Engineer, AI Engineer and Full Stack roles in the UAE.' };
const CARD_CHIPS = 5;

function Ring({ value, max }) {
  const r = 44, c = 2 * Math.PI * r;
  return (
    <svg className="xr" viewBox="0 0 110 110" role="img" aria-label={`CGPA ${value} out of ${max}`}>
      <circle cx="55" cy="55" r={r} className="xr-bg" />
      <motion.circle cx="55" cy="55" r={r} className="xr-fg" strokeDasharray={c} initial={{ strokeDashoffset: c }} whileInView={{ strokeDashoffset: c * (1 - value / max) }} viewport={{ once: true }} transition={{ duration: 1.4, ease: [.2, .7, .2, 1] }} />
      <text x="55" y="53" textAnchor="middle" className="xr-n">{value}</text>
      <text x="55" y="70" textAnchor="middle" className="xr-s">CGPA / {max}</text>
    </svg>
  );
}


function XpCard({ e, i, cg, setRef }) {
  const [open, setOpen] = useState(false);
  const last = useRef('mouse');
  const fine = (ev) => ev.pointerType === 'mouse';
  const bullets = e.bullets || [], keep = e.edu ? 0 : (e.highlight || 2);
  const chips = e.stack || [];
  return (
    <motion.article ref={setRef} className={`card xp-card ${e.now ? 'now' : ''} ${e.edu ? 'edu' : ''} ${open ? 'open' : ''}`} tabIndex={e.now ? undefined : 0} aria-expanded={e.now ? undefined : open}
      onPointerEnter={(ev) => fine(ev) && setOpen(true)} onPointerLeave={(ev) => fine(ev) && setOpen(false)} onPointerDown={(ev) => { last.current = ev.pointerType; }} onClick={() => last.current !== 'mouse' && setOpen((v) => !v)} onKeyDown={(ev) => (ev.key === 'Enter' || ev.key === ' ') && (ev.preventDefault(), setOpen((v) => !v))}
      initial={{ opacity: 0, y: 30 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-60px' }} transition={{ duration: .6, ease: [.2, .7, .2, 1] }}>
      <div className="xp-top"><span className="mono sub">{e.period}</span>{e.type && <span className="status implemented">{e.type}</span>}{e.edu && <span className="status live">Education</span>}</div>
      {e.edu && <Ring value={cg} max={10} />}
      <h3>{e.role}</h3>{e.field && <div className="xp-field">{e.field}</div>}<div className="org">{e.company}</div>
      {e.now ? <p className="xp-now">{e.text}</p> : <>
        {keep > 0 && <ul className="clean xp-sum">{bullets.slice(0, keep).map((b, j) => <li key={j}>{b}</li>)}</ul>}
        <div className="xp-more"><div>
          {bullets.length > keep && <ul className={`clean ${e.edu ? 'xp-sum' : ''}`}>{bullets.slice(keep).map((b, j) => <li key={j}>{b}</li>)}</ul>}
          {chips.length > CARD_CHIPS && <div className="chips">{chips.slice(CARD_CHIPS).map((t) => <span className="chip" key={t}>{t}</span>)}</div>}
        </div></div>
        {chips.length > 0 && <div className="chips xp-chips">{chips.slice(0, CARD_CHIPS).map((t) => <span className="chip" key={t}>{t}</span>)}{chips.length > CARD_CHIPS && <span className="chip more">+{chips.length - CARD_CHIPS}</span>}</div>}
        <span className="xp-hint" aria-hidden="true"><span className="h-in">Hover for details</span><span className="h-out">Tap for details</span><i /></span>
      </>}
    </motion.article>
  );
}
export default function Experience() {
  const wrap = useRef(null), pathEl = useRef(null), fillEl = useRef(null), rider = useRef(null), cards = useRef([]);
  const [geo, setGeo] = useState({ d: '', pts: [], w: 0, h: 0 });
  const ed = P.education[0];
  const cg = parseFloat((ed.details.match(/[\d.]+/) || [0])[0]);
  const entries = [{ ...NOW, now: true }, ...P.experience, { edu: true, role: ed.degree.split('—')[0].trim(), field: ed.field, company: ed.institution, period: ed.period, bullets: ed.highlights, stack: ed.coursework }];

  useLayoutEffect(() => {
    const measure = () => {
      const box = wrap.current; if (!box) return;
      const b = box.getBoundingClientRect(), narrow = b.width < 820;
      const pts = cards.current.map((el, i) => {
        if (!el) return null; const r = el.getBoundingClientRect(), left = i % 2 === 0;
        const y = r.top - b.top + 38;
        return { x: narrow ? 16 : left ? r.right - b.left + 14 : r.left - b.left - 14, y };
      }).filter(Boolean);
      if (!pts.length) return;
      let d = `M ${pts[0].x} ${pts[0].y - 30} L ${pts[0].x} ${pts[0].y}`;
      for (let i = 1; i < pts.length; i++) { const a = pts[i - 1], c = pts[i], k = (c.y - a.y) * .55; d += ` C ${a.x} ${a.y + k}, ${c.x} ${c.y - k}, ${c.x} ${c.y}`; }
      const last = pts[pts.length - 1]; d += ` L ${last.x} ${b.height - 6}`;
      setGeo({ d, pts, w: b.width, h: b.height });
    };
    measure();
    const ro = new ResizeObserver(measure); ro.observe(wrap.current);
    window.addEventListener('resize', measure);
    return () => { ro.disconnect(); window.removeEventListener('resize', measure); };
  }, []);

  const { scrollYProgress } = useScroll({ target: wrap, offset: ['start 65%', 'end 55%'] });
  const prog = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: .5 });
  const place = (v) => {
    const p = pathEl.current, f = fillEl.current, r = rider.current; if (!p || !r) return;
    if (!p.getAttribute("d")) return;
    const len = p.getTotalLength(), at = Math.max(0, Math.min(1, v)) * len, pt = p.getPointAtLength(at);
    r.style.transform = `translate(${pt.x - 24}px, ${pt.y - 24}px)`;
    if (f) { f.style.strokeDasharray = len; f.style.strokeDashoffset = len - at; }
  };
  useMotionValueEvent(prog, 'change', place);
  useEffect(() => { place(prog.get()); }, [geo]);

  return (
    <div className="xz">
      <section className="xz-sum">
        <div className="xz-t"><h3>Career journey</h3><p>From a B.Tech in computer science, through internships, to building full-stack AI products in industry. Hover or tap a card for the full story.</p></div>
        <div className="xz-n"><div><b>{P.journeyStats[0].n}{P.journeyStats[0].suffix}</b><span>Experience</span></div><div><b>{P.experience.length}</b><span>Roles</span></div><div><b>{P.projects.filter((p) => p.category === 'AI').length}</b><span>AI projects</span></div></div>
      </section>
      <div className="xz-path" ref={wrap}>
        <span className="xz-end top" style={{ left: geo.pts[0]?.x }}>Now</span>
        <svg className="xz-svg" width={geo.w} height={geo.h} aria-hidden="true">
          <path ref={pathEl} d={geo.d} className="xz-dots" />
          <path ref={fillEl} d={geo.d} className="xz-fill" />
          {geo.pts.map((p, i) => <g key={i}><circle cx={p.x} cy={p.y} r="11" className="xz-halo" /><circle cx={p.x} cy={p.y} r="5.5" className="xz-pt" /></g>)}
        </svg>
        <div className="xz-rider" ref={rider} aria-hidden="true"><img src="/img/cut2.webp" alt="" /></div>
        {entries.map((e, i) => (
          <div key={e.role + i} className={`xz-row ${i % 2 ? 'r' : 'l'}`}>
            <XpCard e={e} i={i} cg={cg} setRef={(el) => { cards.current[i] = el; }} />
          </div>))}
        <span className="xz-end bot" style={{ left: geo.pts[geo.pts.length - 1]?.x }}>Where it began</span>
      </div>
    </div>
  );
}

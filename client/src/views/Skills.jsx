import React, { useState, useMemo } from 'react';
import { motion } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon, Count, tone } from '../components/ui.jsx';
import { BRAND } from '../lib/skillIcons.js';

// Concept skills have no official brand mark, so they get a neutral line glyph instead of an invented logo.
const GLYPH = {
  'LLM APIs': 'M4 6h16v9H9l-4 3v-3H4zM8 10h8',
  'RAG': 'M5 4h9l5 5v11H5zM14 4v5h5M8 13h8M8 16h5',
  'AI Agents': 'M12 3v3M7 7h10v9H7zM10 11h.01M14 11h.01M9.5 19h5M4 11v3M20 11v3',
  'Tool Calling': 'M14.7 6.3a4 4 0 0 0-5 5L4 17l3 3 5.7-5.7a4 4 0 0 0 5-5l-2.4 2.4-2.3-.7-.7-2.3z',
  'Multi-Agent Systems': 'M12 4a2.5 2.5 0 1 0 0 .01M5 17a2.5 2.5 0 1 0 0 .01M19 17a2.5 2.5 0 1 0 0 .01M12 9v3M12 12l-6 3.5M12 12l6 3.5',
};
function Mark({ name }) {
  const br = BRAND[name], gl = GLYPH[name];
  return (
    <svg viewBox="0 0 24 24" width="26" height="26">
      {br ? <path d={br.p} fill={br.h === 'FFFFFF' ? '#23262b' : '#' + br.h} /> : <path d={gl || 'M4 12h16M12 4v16'} fill="none" stroke="#7a5c24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
    </svg>
  );
}
const useCompact = () => {
  const q = '(max-width:700px)';
  const [m, setM] = useState(() => typeof window !== 'undefined' && window.matchMedia(q).matches);
  React.useEffect(() => { const mq = window.matchMedia(q), f = () => setM(mq.matches); mq.addEventListener('change', f); return () => mq.removeEventListener('change', f); }, []);
  return m;
};


const HUES = [210, 28, 150, 265, 340, 190, 50, 120, 300, 10, 80];

function Constellation({ sel, setSel }) {
  const [hp, setHp] = useState(null);
  const [hv, setHv] = useState(null);
  const compact = useCompact(), BR = compact ? 29 : 22;
  const { nodes, pnodes } = useMemo(() => {
    const ev = P.skills.flatMap((c, ci) => c.items.filter((i) => P.projects.some((p) => p.evidence.includes(i.name))).map((i) => ({ name: i.name, hue: HUES[ci % HUES.length], projects: P.projects.filter((p) => p.evidence.includes(i.name)).map((p) => p.name) })));
    const seen = new Set(), list = ev.filter((n) => !seen.has(n.name) && seen.add(n.name));
    const R = 292, cx = 450, cy = 350;
    return {
      nodes: list.map((n, k) => { const a = (k / list.length) * Math.PI * 2 - Math.PI / 2; return { ...n, a, x: cx + R * Math.cos(a), y: cy + (R - 40) * Math.sin(a) }; }),
      pnodes: P.projects.map((p, k, all) => { const n = all.length, rr = n < 2 ? 0 : Math.min(150, Math.max(86, 36 / Math.sin(Math.PI / n))), a = (k / n) * Math.PI * 2 - Math.PI / 2; return { name: p.name, short: p.name.split(' ')[0], c: tone(p).c, x: cx + rr * Math.cos(a), y: cy + rr * Math.sin(a) }; }),
    };
  }, []);
  const active = (n) => (!hp && !sel) || (hp && n.projects.includes(hp)) || sel === n.name;
  return (
    <svg className="constel" viewBox={compact ? '118 36 664 628' : '0 0 900 700'} role="img" aria-label="Skills linked to the projects that demonstrate them">
      {[120, 210, 292].map((r) => <ellipse key={r} cx="450" cy="350" rx={r} ry={r - (r > 250 ? 40 : r * .14)} className="ring" />)}
      {nodes.map((n) => pnodes.filter((p) => n.projects.includes(p.name)).map((p) => (
        <motion.line key={n.name + p.name} x1={p.x} y1={p.y} x2={n.x} y2={n.y} stroke={p.c} strokeWidth={hp === p.name || sel === n.name ? 1.8 : .9}
          initial={{ pathLength: 0, opacity: 0 }} animate={{ pathLength: 1, opacity: active(n) ? (hp === p.name || sel === n.name ? .9 : .35) : .06 }} transition={{ duration: 1.2 }} />)))}
      {pnodes.map((p) => (
        <g key={p.name} className="pn" onMouseEnter={() => setHp(p.name)} onMouseLeave={() => setHp(null)} onFocus={() => setHp(p.name)} onBlur={() => setHp(null)} tabIndex={0} role="button" aria-label={`Highlight ${p.name} skills`}>
          <circle cx={p.x} cy={p.y} r="31" fill="#16181c" /><circle cx={p.x} cy={p.y} r="40" fill="none" stroke={p.c} strokeOpacity=".4" className="pulse" />
          <text x={p.x} y={p.y + 4} textAnchor="middle" fontSize={p.short.length > 8 ? 9 : 10.5} fontWeight="700" fill="#fff">{p.short}</text></g>))}
      {nodes.map((n) => { const on = active(n), br = BRAND[n.name], gl = GLYPH[n.name], isSel = sel === n.name, show = isSel || hv === n.name, k = (BR * 1.18) / 24, below = Math.sin(n.a) > 0;
        return (<g key={n.name} className={`sn ${isSel ? 'sel' : ''}`} opacity={on ? 1 : .22} onClick={() => setSel(isSel ? null : n.name)} onMouseEnter={() => setHv(n.name)} onMouseLeave={() => setHv(null)} onFocus={() => setHv(n.name)} onBlur={() => setHv(null)} tabIndex={0} role="button" aria-pressed={isSel} aria-label={n.name} onKeyDown={(e) => e.key === 'Enter' && setSel(isSel ? null : n.name)}>
          <title>{n.name}</title>
          <circle className="sn-halo" cx={n.x} cy={n.y} r={BR + 7} fill="none" stroke={br ? '#' + br.h : '#7a5c24'} strokeOpacity={isSel ? .55 : 0} strokeWidth="2" />
          <circle className="sn-badge" cx={n.x} cy={n.y} r={BR} fill="#fff" stroke={isSel ? '#7a5c24' : '#e3ded2'} strokeWidth={isSel ? 2 : 1.2} />
          <g transform={`translate(${n.x - 12 * k} ${n.y - 12 * k}) scale(${k})`}>
            {br ? <path d={br.p} fill={br.h === 'FFFFFF' ? '#23262b' : '#' + br.h} /> : <path d={gl || 'M12 5v14M5 12h14'} fill="none" stroke="#7a5c24" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />}
          </g>
          {show && <g className="sn-tip" pointerEvents="none"><rect x={n.x - n.name.length * 4.3 - 10} y={n.y + (below ? BR + 8 : -BR - 34)} width={n.name.length * 8.6 + 20} height="26" rx="13" fill="#0b1220" /><text x={n.x} y={n.y + (below ? BR + 25.5 : -BR - 16.5)} textAnchor="middle" fontSize="12.5" fill="#fff" fontWeight="600">{n.name}</text></g>}
        </g>); })}
    </svg>
  );
}

export default function Skills() {
  const [sel, setSel] = useState(null);
  const ev = (name) => P.projects.filter((p) => p.evidence.includes(name));
  const total = P.skills.reduce((n, c) => n + c.items.length, 0), proven = P.skills.reduce((n, c) => n + c.items.filter((i) => ev(i.name).length).length, 0);
  const seenSk = new Set();
  const FIRST = ['AI / LLM', 'Agentic AI', 'AI Frameworks'];
  const cats = P.skills.map((c) => ({ ...c, items: c.items.filter((x) => !seenSk.has(x.name) && seenSk.add(x.name)) })).filter((c) => c.items.length);
  const order = [...FIRST.map((n) => cats.find((c) => c.category === n)).filter(Boolean), ...cats.filter((c) => !FIRST.includes(c.category))];
  return (
    <div className="grid12">
      <header className="m-head m-only c12"><h2>My toolkit,<span> from prompt to production.</span></h2></header>
      <div className="card c12 constel-card">
        <div className="cc-side"><div className="eyebrow">Every link is a real project</div>
          <p className="lead">Hover a project or tap a skill to trace the connections.</p>
          <div className="sk-legend mono tiny">{P.projects.map((p) => <span key={p.name}><i style={{ background: tone(p).c }} />{p.name}</span>)}</div>
          <div className="sk-detail" aria-live="polite">{sel ? <><b>{sel}</b><span>{ev(sel).map((p) => p.name).join(' · ')}</span></> : <span className="sub">Select a skill on the graph.</span>}</div></div>
        <div className="constel-wrap"><Constellation sel={sel} setSel={setSel} /></div>
      </div>
      <div className="c12 bento">
        {order.map((c, i) => { const pv = c.items.filter((x) => ev(x.name).length).length, pct = Math.round((pv / c.items.length) * 100); return (
          <motion.section key={c.category} style={{ '--i': i }} className={`card bt ${i < 2 ? 'bt-hero' : ''}`} initial={{ opacity: 0, y: 18 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true, margin: '-40px' }} transition={{ duration: .5, delay: (i % 3) * .06 }}>
            <header><h4>{c.category}</h4><span className="bt-m mono">{pv}/{c.items.length} in projects</span></header>
            <div className="bt-bar"><motion.i initial={{ width: 0 }} whileInView={{ width: pct + '%' }} viewport={{ once: true }} transition={{ duration: 1, ease: [.2, .7, .2, 1] }} /></div>
            <div className="chips">{c.items.map((x) => { const e = ev(x.name); return (
              <button key={x.name} className={`sk ${e.length ? 'proven' : ''}`} aria-pressed={sel === x.name} onClick={() => setSel(sel === x.name ? null : x.name)}><span className="sk-mk" aria-hidden="true"><Mark name={x.name} /></span><span className="sk-n">{x.name}</span><span className="pips">{e.map((p) => <i key={p.name} style={{ background: tone(p).c }} />)}</span></button>); })}</div>
          </motion.section>); })}
      </div>
      <p className="note c12">A dot means a featured project uses the skill. Skills without a dot are listed honestly: no featured project demonstrates them yet.</p>
    </div>
  );
}

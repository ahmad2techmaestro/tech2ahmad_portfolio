import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence, useDragControls } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon, Ring, LinkBtn, TBD, askAI, tone, Count, Cover } from '../components/ui.jsx';
import Showcase from '../components/Showcase.jsx';
import ProjectStack from '../components/ProjectStack.jsx';
import useMobile from '../lib/useMobile.js';

const GROUPS = [
  ['Frontend', /^(react|redux|vite|tailwind|typescript|next|tanstack|framer|maplibre|html|css|javascript|zustand|three)/i],
  ['Backend', /^(node|express|fastapi|socket|bullmq|jwt|rest|graphql|zod|multer)/i],
  ['Data', /^(mongo|redis|postgres|postgis|sql|mongoose|cloudinary)/i],
  ['AI and ML', /^(python|scikit|langgraph|langchain|rag|mcp|openai|anthropic|tensorflow|pytorch|yolo|opencv|ml)/i],
  ['Delivery', /^(docker|nginx|github|netlify|vercel|render|ci)/i],
];
const groupStack = (stack) => { const out = GROUPS.map(([g]) => [g, []]), other = []; stack.forEach((t) => { const k = GROUPS.findIndex(([, re]) => re.test(t)); (k < 0 ? other : out[k][1]).push(t); }); if (other.length) out.push(['Other', other]); return out.filter(([, v]) => v.length); };
const TABS = ['Overview', 'Features', 'Architecture', 'Case study'];

function Modal({ p, close }) {
  const [tab, setTab] = useState(0), t = tone(p), mobile = useMobile(), dc = useDragControls();
  useEffect(() => { const k = (e) => e.key === 'Escape' && close(); addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, [close]);
  return (
    <motion.div className="overlay" onClick={close} initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }}>
      <motion.div className="modal" role="dialog" aria-label={p.name} style={{ '--tone': t.c, '--tbg': t.bg }} onClick={(e) => e.stopPropagation()} {...(mobile ? { initial: { y: '100%' }, animate: { y: 0 }, exit: { y: '100%' }, transition: { type: 'spring', damping: 32, stiffness: 320 }, drag: 'y', dragControls: dc, dragListener: false, dragConstraints: { top: 0, bottom: 0 }, dragElastic: { top: 0, bottom: .5 }, onDragEnd: (_, i) => { if (i.offset.y > 110 || i.velocity.y > 600) close(); } } : { initial: { y: 30, scale: .97 }, animate: { y: 0, scale: 1 }, exit: { y: 20, opacity: 0 } })}>
        <div className="m-grab" onPointerDown={(e) => dc.start(e)}><i /></div>
        <button className="rbtn sm mclose" onClick={close} aria-label="Close"><Icon n="close" size={16} /></button>
        <div className="m-media">{p.video ? <video src={p.video} poster={p.cover} controls muted loop playsInline autoPlay /> : <Cover p={p} />}{p.video && p.videoNote && <p className="m-note">{p.videoNote}</p>}</div>
        <div className="m-body">
          <div className="eyebrow" style={{ color: t.c }}>{p.tagline}</div>
          <h2>{p.name}</h2>
          <div className="pc-hud">{p.highlights.map(([n, l]) => <div key={l}><b>{n}</b><span>{l}</span></div>)}</div>
          <div className="tabs" role="tablist">{TABS.map((x, k) => <button key={x} role="tab" aria-selected={tab === k} aria-pressed={tab === k} className="tab" onClick={() => setTab(k)}>{x}</button>)}</div>
          <motion.div className="m-panel" key={tab} initial={mobile ? { opacity: 0, y: 10 } : false} animate={{ opacity: 1, y: 0 }} transition={{ duration: .25 }}>
            {tab === 0 && <><p className="lead">{p.summary}</p>{p.credit && <p className="credit">{p.credit.text}{p.credit.url && <> <a href={p.credit.url} target="_blank" rel="noreferrer">Original project</a></>}</p>}<div className="stack-groups">{groupStack(p.stack).map(([g, v]) => <div key={g}><b>{g}</b><div className="chips">{v.map((s) => <span className="chip" key={s}>{s}</span>)}</div></div>)}</div></>}
            {tab === 1 && <ul className="ftiles">{p.features.map((f, j) => <li key={j}><i />{f.text}</li>)}</ul>}
            {tab === 2 && <div className="flow">{p.architecture.map((n, k) => <React.Fragment key={n}>{k > 0 && <span className="wire" aria-hidden="true" />}<span className="fnode"><small className="mono">{String(k + 1).padStart(2, '0')}</small>{n}</span></React.Fragment>)}</div>}
            {tab === 3 && <div className="cs"><div><b>Problem</b><p>{p.caseStudy.problem}</p></div><div><b>Approach</b><p>{p.caseStudy.approach}</p></div><div><b>Outcome</b><p>{p.caseStudy.outcome}{p.caseStudy.outcomePlaceholder && <TBD />}</p></div></div>}
          </motion.div>
          {p.links.live.note && <p className="note">{p.links.live.note}.</p>}
          <div className="cta"><LinkBtn f={p.links.live} label="Live demo" icon="◉" /><LinkBtn f={p.links.repo} label="GitHub" icon="⌥" /><button className="btn" onClick={() => { close(); askAI(`Tell me about ${p.name}`); }}>Ask AI about it</button></div>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function Projects() {
  const [open, setOpen] = useState(null), [cat, setCat] = useState('All'), [q, setQ] = useState(''), mobile = useMobile();
  useEffect(() => { const f = (e) => { const x = P.projects.find((p) => p.slug === e.detail); if (x) setOpen(x); }; addEventListener('open-project', f); return () => removeEventListener('open-project', f); }, []);
  const cats = ['All', ...new Set(P.projects.map((p) => p.category || 'Other'))];
  const list = P.projects.filter((p) => (cat === 'All' || (p.category || 'Other') === cat) && (!q.trim() || (p.name + ' ' + p.tagline + ' ' + p.stack.join(' ')).toLowerCase().includes(q.trim().toLowerCase())));
  const shipped = P.projects.reduce((n, p) => n + p.features.filter((f) => f.status === 'implemented').length, 0);
  const techs = new Set(P.projects.flatMap((p) => p.stack)).size;
  return (
    <div className="grid12">
      <div className="c12 pfilter"><div className="tabs" role="tablist" aria-label="Project category">{cats.map((c) => <button key={c} className="tab" aria-pressed={cat === c} onClick={() => setCat(c)}>{c} <span className="mono">{c === 'All' ? P.projects.length : P.projects.filter((p) => (p.category || 'Other') === c).length}</span></button>)}</div>
        <input className="pq" value={q} onChange={(e) => setQ(e.target.value)} placeholder="Filter by name or tech…" aria-label="Filter projects" /></div>
      {list.length === 0 && <p className="note c12">No project matches that filter.</p>}
      {list.length > 0 && (mobile ? <ProjectStack items={list} onOpen={setOpen} /> : <Showcase items={list} onOpen={setOpen} />)}
      <AnimatePresence>{open && <Modal p={open} close={() => setOpen(null)} />}</AnimatePresence>
    </div>
  );
}

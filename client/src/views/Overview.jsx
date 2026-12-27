import React, { useState, useEffect, useRef } from 'react';
import { motion, useMotionValue, useSpring, useTransform } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import ResumeBtn from '../components/ResumeBtn.jsx';
import AIMark from '../components/AIMark.jsx';
import { Icon, Count, Ring, askAI, tone, Cover } from '../components/ui.jsx';
import useMobile from '../lib/useMobile.js';
import useStack from '../lib/useStack.js';

function Clock() {
  const f = () => new Intl.DateTimeFormat('en-GB', { hour: '2-digit', minute: '2-digit', timeZone: 'Asia/Dubai' }).format(new Date());
  const [t, setT] = useState(f);
  useEffect(() => { const i = setInterval(() => setT(f()), 15000); return () => clearInterval(i); }, []);
  return <>{t}</>;
}

function HeroCard({ go }) {
  const mx = useMotionValue(0), my = useMotionValue(0), sx = useSpring(mx, { stiffness: 60, damping: 18 }), sy = useSpring(my, { stiffness: 60, damping: 18 });
  const ry = useTransform(sx, (v) => v * 9), rx = useTransform(sy, (v) => v * -6), ny = useTransform(sy, (v) => v * 8);
  const tx = useTransform(sx, (v) => v * -26), px = useTransform(sx, (v) => v * 12);
  const a = P.profile.availability;
  const words = P.profile.displayName.split(' ');
  return (
    <div className="card hero-card c12" onMouseMove={(e) => { const r = e.currentTarget.getBoundingClientRect(); mx.set((e.clientX - r.left) / r.width - .5); my.set((e.clientY - r.top) / r.height - .5); }} onMouseLeave={() => { mx.set(0); my.set(0); }}>
      <div className="hc-top"><span className="badge"><i className="dot" />{a.badge}</span><span className="hc-loc"><Icon n="pin" size={15} />{P.profile.location.value} · <b className="mono"><Clock /> GST</b></span></div>
      <motion.h1 className="giant" style={{ x: tx, y: ny }} aria-label={P.profile.name}>
        {words.map((w, i) => <motion.span key={w + i} initial={{ opacity: 0, y: 40 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: .9, delay: i * .1, ease: [.2, .7, .2, 1] }}>{w}</motion.span>)}
      </motion.h1>
      <div className="hc-float" aria-hidden="true"><span className="f1">Gen AI</span><span className="f2">LangGraph</span><span className="f3">MERN</span><span className="f4">MCP</span></div>
      <motion.img className="hc-photo" src="/img/cut1.webp" alt={P.profile.name} style={{ x: px, rotateY: ry, rotateX: rx, transformPerspective: 900 }} initial={{ opacity: 0, scale: .97 }} animate={{ opacity: 1, scale: 1 }} transition={{ duration: 1, delay: .15 }} />
      <div className="hc-left"><div className="hc-title"><span>Software Engineer</span><span className="t2">Full Stack AI Developer</span></div></div>
      <div className="hc-right"><span className="hc-kick">Gen AI &amp; Agentic AI Developer</span><b className="hc-h">What I'm building</b>
        <ul className="hc-list"><li>LLM apps with RAG and tool use</li><li>Agentic workflows with LangGraph and MCP</li><li>AI-powered web apps on the MERN stack</li></ul>
        <div className="cta"><button className="btn primary" onClick={() => go('projects')}>View work</button><ResumeBtn className="btn" /></div></div>
    </div>
  );
}

export default function Overview({ go }) {
  const mobile = useMobile(), root = useRef(null);
  useStack(root, mobile ? '.pmini' : '.__none', 88, 10);
  const featured = (P.projects.filter((p) => p.featured).length ? P.projects.filter((p) => p.featured) : P.projects).slice(0, 3);
  const proven = P.skills.flatMap((c) => c.items).filter((i) => P.projects.some((p) => p.evidence.includes(i.name))).length;
  const total = P.skills.reduce((n, c) => n + c.items.length, 0);
  const a = P.profile.availability, c = P.contact, xp = P.journeyStats[0];
  const kpi = [
    { ic: 'folder', l: 'Projects built', n: P.projects.length, s: `${P.projects.filter((p) => p.category === 'AI').length} AI-powered · ${P.projects.filter((p) => p.category !== 'AI').length} full-stack`, to: 'projects' },
    { ic: 'award', l: 'Certifications', n: P.certifications.length, s: 'JPMorgan · Accenture · HP · MeitY · Infosys', to: 'certificates' },
    { ic: 'briefcase', l: 'Professional experience', n: xp.n, suffix: xp.suffix, s: 'CitiusTech · NullClass · Edunet × AICTE', to: 'experience' },
  ];
  return (
    <div className="grid12" ref={root}>
      <HeroCard go={go} />

      <div className="ov-ask c12">
        <span className="oa-orb"><AIMark size={38} /></span>
        <div className="oa-t"><b>Ask Ahmad's AI</b><span>Answers come only from this portfolio</span></div>
        <div className="oa-chips">{['What has he built?', 'Is he available in the UAE?', 'Which AI skills does he have?'].map((q) => <button key={q} onClick={() => askAI(q)}>{q}</button>)}</div>
      </div>
      {kpi.map((k, i) => (
        <motion.button key={k.l} className="card ov-kpi c4" onClick={() => go(k.to)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .15 + i * .07 }} whileHover={{ y: -4 }}>
          <span className="ok-ic"><Icon n={k.ic} size={18} /></span>
          <span className="ok-n"><Count n={k.n} dec={k.n % 1 ? 1 : 0} />{k.suffix && <small>{k.suffix}</small>}</span>
          <span className="ok-l">{k.l}</span><span className="ok-s">{k.s}</span>
        </motion.button>))}

      <div className="sec-h c12"><h2>Featured projects<span className="m-only"> built to ship.</span></h2><button className="link" onClick={() => go('projects')}>View all {P.projects.length} <Icon n="arrow" size={14} /></button></div>
      {featured.map((p, i) => { const t = tone(p); return (
        <motion.button key={p.slug} className="card pmini c4" style={{ '--tone': t.c, '--tbg': t.bg }} onClick={() => go('projects')} whileHover={{ y: -5 }} initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .1 + i * .08 }}>
          <div className="pm-media"><Cover p={p} /></div>
          <div className="pm-row"><div><h4>{p.name}</h4><p className="sub">{p.tagline}</p></div><span className="go"><Icon n="arrow" size={16} /></span></div>
          <div className="pm-hud">{p.highlights.map(([n, l]) => <span key={l}><b>{n}</b>{l}</span>)}</div></motion.button>); })}

    </div>
  );
}

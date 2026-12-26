import React, { useState } from 'react';
import { motion, useAnimationControls } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon } from '../components/ui.jsx';

const reduced = typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches;
const TITLES = [
  ['Software Engineer', 'Clean, tested, shippable code'],
  ['Full Stack AI Developer', 'React, Node.js, MongoDB with LLM features'],
  ['Gen AI and Agentic AI', 'RAG, tool calling, LangGraph, MCP'],
  ['MERN Stack Developer', 'REST APIs, auth, real-time apps'],
  ['AI-assisted Engineer', 'Claude Code and OpenAI Codex workflows'],
];

function HangingCard({ year }) {
  const [flip, setFlip] = useState(false);
  const kick = useAnimationControls();
  const toggle = () => {
    setFlip((f) => !f);
    if (!reduced) kick.start({ rotate: [0, flip ? -5 : 5, -3.2, 2, -1, 0], transition: { duration: 1.9, ease: 'easeOut' } });
  };
  return (
    <motion.div className="hg-drop" initial={reduced ? { opacity: 0 } : { y: -620 }} animate={reduced ? { opacity: 1 } : { y: 0 }} transition={reduced ? { duration: .3 } : { type: 'spring', stiffness: 85, damping: 7.5, mass: 1.15 }}>
      <motion.div className="hg-kick" animate={kick}>
        <div className="hg-sway">
          <span className="hg-ribbon" aria-hidden="true"><i /></span>
          <span className="hg-hook" aria-hidden="true"><svg width="34" height="46" viewBox="0 0 34 46"><defs><linearGradient id="hk" x1="0" x2="1"><stop offset="0" stopColor="#f2dfae" /><stop offset=".5" stopColor="#b88a3b" /><stop offset="1" stopColor="#7a5c24" /></linearGradient></defs><rect x="6" y="0" width="22" height="16" rx="5" fill="url(#hk)" /><rect x="11" y="5" width="12" height="6" rx="3" fill="#0b1220" opacity=".55" /><path d="M17 16v10" stroke="url(#hk)" strokeWidth="5" strokeLinecap="round" /><circle cx="17" cy="35" r="8" fill="none" stroke="url(#hk)" strokeWidth="4.5" /></svg></span>
          <motion.button className="hg-card" onClick={toggle} aria-label="Flip the ID card" aria-pressed={flip} animate={{ rotateY: flip ? 180 : 0 }} transition={reduced ? { duration: .4 } : { type: 'spring', stiffness: 46, damping: 6.5, mass: 1.2 }}>
            <span className="hg-face hg-front">
              <span className="hg-slot" />
              <span className="hg-head"><b><img src="/img/sr-logo.png" alt="SR" /></b><span>DEVELOPER ID<small>Portfolio {new Date().getFullYear()}</small></span><em>AHM-{year}</em></span>
              <span className="hg-photo"><img src="/img/cut2.webp" alt="Shah Ahmad Raza" /></span>
              <b className="hg-name">{P.profile.name}</b>
              <span className="hg-role">Full Stack AI Developer</span>
              <span className="hg-meta"><i><small>Location</small>{P.profile.location.value.split(',')[0]}</i><i><small>Batch</small>{year}</i><i><small>Focus</small>Gen AI</i></span>
              <span className="hg-bar" aria-hidden="true" />
              <span className="hg-holo" aria-hidden="true" />
            </span>
            <span className="hg-face hg-back">
              <span className="hg-slot" />
              <b className="hg-h">What I am</b>
              <ul>{TITLES.map(([t, s], i) => <li key={t}><i>{String(i + 1).padStart(2, '0')}</i><span>{t}<small>{s}</small></span></li>)}</ul>
              <span className="hg-foot"><i className="dot" />Abu Dhabi, UAE · open to work</span>
            </span>
          </motion.button>
        </div>
      </motion.div>
    </motion.div>
  );
}

export default function About() {
  const edu = P.education[0], c = P.contact, xp = P.experience[0];
  const year = edu.period.split(' – ')[1];
  const facts = [
    ['Based in', P.profile.location.value],
    ['Experience', `${xp.role}, CitiusTech (${xp.period})`],
    ['Earlier', 'Internships at NullClass and Edunet × AICTE'],
    ['Education', 'B.Tech, Computer Science'],
    ['Focus', 'Gen AI and agentic AI'],
  ];
  return (
    <div className="ab">
      <section className="ab-left">
        <h2>I'm <em>Ahmad.</em></h2>
        <p>{P.profile.summary}</p>
        <p>{P.profile.about[2]}</p>
        <div className="cta">
          <a className="btn primary" href={c.resume.value} download>Resume <Icon n="download" size={14} /></a>
          <a className="btn" href={c.github.value} target="_blank" rel="noreferrer"><img className="btn-brand" src="/img/brands/github.svg" alt="" />GitHub</a>
          <a className="btn" href={c.linkedin.value} target="_blank" rel="noreferrer"><img className="btn-brand" src="/img/brands/linkedin.png" alt="" />LinkedIn</a>
        </div>
      </section>

      <section className="ab-mid hg-stage" aria-label="Developer ID card">
        <HangingCard year={year} />
        <p className="ab-hint">Tap the card to turn it</p>
      </section>

      <aside className="ab-right card">
        <b className="ab-qh">Quick facts</b>
        <dl>{facts.map(([k, v]) => <div key={k}><dt>{k}</dt><dd>{v}</dd></div>)}</dl>
      </aside>
    </div>
  );
}

import ResumeBtn from './components/ResumeBtn.jsx';
import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { portfolio as P } from './lib/data.js';
import { Icon, Sunburst, askAI } from './components/ui.jsx';
import AIPanel from './components/AIPanel.jsx';
import AILab from './components/AILab.jsx';
import Overview from './views/Overview.jsx';
import About from './views/About.jsx';
import Projects from './views/Projects.jsx';
import Experience from './views/Experience.jsx';
import Certificates from './views/Certificates.jsx';
import Skills from './views/Skills.jsx';
import Contact from './views/Contact.jsx';
import useMobile from './lib/useMobile.js';

const NAV = [
  ['overview', 'Overview', 'grid', 'Overview', 'Selected projects and what I am building.'],
  ['about', 'About', 'user', 'About me', 'Who I am and where I am based.'],
  ['projects', 'Projects', 'folder', 'Projects', 'AI-powered and full-stack builds — real code, honest status.'],
  ['experience', 'Experience', 'briefcase', 'Experience & education', 'Full-stack AI work, internships and degree.'],
  ['certificates', 'Certificates', 'award', 'Credentials', 'Licenses and certifications from industry programs.'],
  ['skills', 'Skills', 'cpu', 'Skills', 'Every skill, and the project that proves it.'],
  ['ai-lab', 'AI Lab', 'spark', 'AI lab', 'Gen AI, RAG, agentic tools and MCP — running on my real data.'],
  ['contact', 'Contact', 'mail', 'Contact', 'Based in Abu Dhabi and looking for roles in the UAE.'],
];
const IDS = NAV.map((n) => n[0]);
const read = () => { const h = location.hash.replace(/^#\/?/, ''); return IDS.includes(h) ? h : 'overview'; };

const SUGG = () => {
  const out = NAV.map(([id, l, ic]) => ({ k: 'p' + id, label: l, hint: 'Page', ic, run: (go) => go(id) }));
  P.projects.forEach((p) => out.push({ k: 'j' + p.slug, label: p.name, hint: 'Project', ic: 'code', run: (go) => { go('projects'); setTimeout(() => dispatchEvent(new CustomEvent('open-project', { detail: p.slug })), 60); } }));
  P.skills.forEach((s) => out.push({ k: 's' + s.category, label: s.category, hint: 'Skills', ic: 'spark', run: (go) => go('skills') }));
  return out;
};
const ALL = SUGG();

export default function App() {
  const [view, setView] = useState(read), [q, setQ] = useState('');
  const search = useRef(), [open, setOpen] = useState(false);
  const mobile = useMobile();
  const toSec = (id, smooth = true) => { const el = document.getElementById('sec-' + id); if (!el) return; const y = el.getBoundingClientRect().top + scrollY - 76; scrollTo({ top: Math.max(0, y), behavior: smooth && !matchMedia('(prefers-reduced-motion: reduce)').matches ? 'smooth' : 'auto' }); };
  useEffect(() => { const f = () => { const v = read(); setView(v); if (mobile) toSec(v); else scrollTo(0, 0); }; addEventListener('hashchange', f); return () => removeEventListener('hashchange', f); }, [mobile]);
  // phone: one continuous scroll; the nav follows the section in view
  useEffect(() => {
    if (!mobile) return;
    const first = read(); if (first !== 'overview') setTimeout(() => toSec(first, false), 350);
    const io = new IntersectionObserver((es) => { es.forEach((e) => { if (e.isIntersecting) { const id = e.target.id.slice(4); setView((v) => { if (v !== id) { try { navigator.vibrate && navigator.vibrate(8); } catch (_) {} } return id; }); try { history.replaceState(null, '', '#/' + id); } catch (_) {} } }); }, { rootMargin: '-38% 0px -57% 0px' });
    IDS.forEach((id) => { const el = document.getElementById('sec-' + id); el && io.observe(el); });
    return () => io.disconnect();
  }, [mobile]);
  useEffect(() => { const k = (e) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); search.current?.focus(); } }; addEventListener('keydown', k); return () => removeEventListener('keydown', k); }, []);
  const go = (id) => { if (mobile) { setView(id); toSec(id); try { history.replaceState(null, '', '#/' + id); } catch (_) {} } else location.hash = '/' + id; };
  const cur = NAV.find((n) => n[0] === view);
  useEffect(() => {
    if (matchMedia('(hover:none)').matches || matchMedia('(prefers-reduced-motion:reduce)').matches) return;
    const root = document.documentElement; let raf = 0, x = 0, y = 0;
    const mv = (e) => { x = e.clientX; y = e.clientY; if (!raf) raf = requestAnimationFrame(() => { raf = 0; root.style.setProperty('--lx', x + 'px'); root.style.setProperty('--ly', y + 'px'); }); };
    addEventListener('pointermove', mv, { passive: true });
    return () => removeEventListener('pointermove', mv);
  }, []);
  useEffect(() => { document.title = `${cur[1]} · ${P.profile.name}`; }, [cur]);
  const t0 = q.trim().toLowerCase();
  const list = (t0 ? ALL.filter((s) => s.label.toLowerCase().includes(t0)).slice(0, 5) : ALL.slice(0, 5)).concat(t0 ? [{ k: 'ask', label: 'Ask AI: ' + q.trim(), hint: 'AI', ic: 'spark', run: () => askAI(q.trim()) }] : []);
  const pick = (s) => { s.run(go); setQ(''); setOpen(false); search.current?.blur(); };
  const submit = (e) => {
    e.preventDefault(); const t = q.trim(); if (!t) return;
    const hit = NAV.find((n) => n[1].toLowerCase() === t.toLowerCase() || n[0] === t.toLowerCase());
    if (hit) go(hit[0]); else askAI(t);
    setQ('');
  };
  const VIEWS = { overview: <Overview go={go} />, about: <About />, projects: <Projects />, experience: <Experience />, certificates: <Certificates />, skills: <Skills />, 'ai-lab': <AILab />, contact: <Contact /> };
  const View = VIEWS[view];
  return (
    <div className="app">
      <div className="ambient" aria-hidden="true"><i /><i /><i /><b /></div>
      <header className="top">
        <button className="brand" onClick={() => go('overview')} aria-label="Go to overview"><img src="/img/sr-logo.png" alt="SR" /></button>
        <div className="greet"><span className="gt-ic"><Icon n={cur[2]} size={18} /></span><AnimatePresence mode="wait" initial={false}><motion.div key={cur[0]} className="gt-tx" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -6 }} transition={{ duration: .28 }}><h1>{cur[3]}</h1><p>{cur[4]}</p></motion.div></AnimatePresence></div>
        <form className="search" onSubmit={submit} role="search" onBlur={(e) => { if (!e.currentTarget.contains(e.relatedTarget)) setOpen(false); }}>
          <input ref={search} value={q} onChange={(e) => { setQ(e.target.value); setOpen(true); }} onFocus={() => setOpen(true)} onKeyDown={(e) => e.key === 'Escape' && setOpen(false)} autoComplete="off" placeholder="Search or ask Ahmad's AI…" aria-label="Search or ask the AI" maxLength={300} />
          <kbd className="mono">Ctrl K</kbd>
          <button className="sbtn" aria-label="Ask"><Icon n="search" size={16} /></button>
          {open && <ul className="sugg" role="listbox">{list.map((s) => <li key={s.k}><button type="button" role="option" onMouseDown={(e) => e.preventDefault()} onClick={() => pick(s)}><Icon n={s.ic} size={15} /><span>{s.label}</span><em className="mono">{s.hint}</em></button></li>)}</ul>}
        </form>
        <ResumeBtn icon className="rbtn" />
        <a className="rbtn" href={P.contact.github.value} target="_blank" rel="noreferrer" aria-label="GitHub" title="GitHub"><img src="/img/brands/github.svg" alt="" className="rb-gh" /></a>
      </header>
      <nav className="rail" aria-label="Sections">
        {NAV.map(([id, label, ic]) => <button key={id} className={view === id ? 'on' : ''} onClick={() => go(id)} aria-label={label} aria-current={view === id ? 'page' : undefined}>{view === id && <motion.i layoutId="navpill" className="npill" transition={{ type: 'spring', stiffness: 420, damping: 24, mass: .8 }} />}<Icon n={ic} size={19} /><span className="tip">{label}</span></button>)}
        <img className="rail-av" src="/img/cut2.webp" alt="" />
      </nav>
      <main className="main">
        {mobile
          ? NAV.map(([id, label, ic, title, sub], i) => <section key={id} id={'sec-' + id} className={'flow-sec pg-' + id}>{i > 0 && <motion.header className="flow-cover" initial="h" whileInView="s" viewport={{ once: false, margin: '-12% 0px -30% 0px' }} variants={{ h: {}, s: { transition: { staggerChildren: .09 } } }}>
              <motion.span className="fc-row" variants={{ h: { opacity: 0, y: 18 }, s: { opacity: 1, y: 0 } }}><span className="fc-ic"><Icon n={ic} size={22} /></span><span className="fc-n">{i + 1} <i>/</i> {NAV.length}</span></motion.span>
              <motion.h2 className="fc-t" variants={{ h: { opacity: 0, y: 34, filter: 'blur(8px)' }, s: { opacity: 1, y: 0, filter: 'blur(0px)' } }} transition={{ duration: .7, ease: [.2, .7, .2, 1] }}>{title}</motion.h2>
              <motion.p className="fc-s" variants={{ h: { opacity: 0, y: 14 }, s: { opacity: 1, y: 0 } }}>{sub}</motion.p>
              <motion.i className="fc-bar" variants={{ h: { scaleX: 0 }, s: { scaleX: 1 } }} transition={{ duration: .9, ease: [.2, .7, .2, 1] }} />
            </motion.header>}{VIEWS[id]}</section>)
          : <AnimatePresence mode="wait"><motion.div key={view} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }} transition={{ duration: .28 }}>{View}</motion.div></AnimatePresence>}
        <footer className="foot mono tiny">© {new Date().getFullYear()} {P.profile.name}</footer>
      </main>
      <AIPanel />
    </div>
  );
}

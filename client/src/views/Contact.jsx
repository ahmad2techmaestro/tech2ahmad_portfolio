import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon } from '../components/ui.jsx';

const clock = () => new Intl.DateTimeFormat('en-GB', { timeZone: 'Asia/Dubai', hour: '2-digit', minute: '2-digit', hour12: false }).format(new Date());
const bare = (u) => u.replace(/^https?:\/\/(www\.)?/, '').replace(/\/$/, '');
const REPLY = ['Email', 'WhatsApp', 'Phone call'];
const EMPTY = { name: '', email: '', company: '', phone: '', subject: '', reply: 'Email', message: '' };
const SUBJECTS = ['Job opportunity in the UAE', 'Freelance project', 'AI agent or skills collaboration', 'Just saying hi'];

const BRAND = { mail: '#EA4335', linkedin: '#0A66C2', github: '#181717', whatsapp: '#25D366', instagram: '#E4405F', call: '#0b1220' };
function Logo({ k, ic, size = 26 }) {
  const [st, setSt] = useState(0);
  const ext = ['svg', 'png'][st];
  return ext
    ? <img src={`/img/brands/${k}.${ext}`} width={size} height={size} alt="" onError={() => setSt(st + 1)} />
    : <Icon n={ic} size={size - 4} />;
}

function Orbit({ items }) {
  return (
    <div className="cx-orbit" aria-hidden="true">
      <i className="r r1" /><i className="r r2" />
      <img src="/img/cut1.webp" alt="" />
      {items.map((it, k) => <span key={k} className={`o o${k}`}><span><Icon n={it} size={18} /></span></span>)}
    </div>
  );
}

export default function Contact() {
  const [f, setF] = useState({ ...EMPTY, subject: SUBJECTS[0] }), [s, setS] = useState('');
  const [now, setNow] = useState(clock());
  const form = useRef(null);
  useEffect(() => { const t = setInterval(() => setNow(clock()), 20000); return () => clearInterval(t); }, []);
  const EP = import.meta.env.VITE_CONTACT_ENDPOINT;
  const c = P.contact, a = P.profile.availability;
  const wa = c.whatsapp.value.replace(/\D/g, ''), tel = c.phone.value.replace(/\s/g, '');
  const waLink = `https://wa.me/${wa}?text=${encodeURIComponent("Hi Ahmad, I found your portfolio and would like to connect.")}`;
  function mail() {
    const body = `${f.message}\n\n— ${f.name}${f.company ? ', ' + f.company : ''}\nEmail: ${f.email}${f.phone ? '\nPhone: ' + f.phone : ''}\nPreferred reply: ${f.reply}`;
    location.href = `mailto:${c.email.value}?subject=${encodeURIComponent(f.subject + ' · ' + f.name)}&body=${encodeURIComponent(body)}`;
    setS('Opening your email app. If nothing opens, write to ' + c.email.value + '.');
  }
  async function submit(e) {
    e.preventDefault();
    if (!EP) return mail();
    setS('Sending…');
    try {
      const r = await fetch(EP, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(f) });
      if (!r.ok) throw new Error('bad status');
      setS('Thanks, your message was sent.'); setF({ ...EMPTY, subject: SUBJECTS[0] });
    } catch { mail(); }
  }
  const links = [
    { k: 'mail', ic: 'mail', t: 'Email', v: c.email.value, href: `mailto:${c.email.value}` },
    { k: 'linkedin', ic: 'link', t: 'LinkedIn', v: 'Shah Ahmad Raza', href: c.linkedin.value, ext: 1 },
    { k: 'github', ic: 'code', t: 'GitHub', v: bare(c.github.value).replace('github.com/', ''), href: c.github.value, ext: 1 },
    { k: 'whatsapp', ic: 'chat', t: 'WhatsApp', v: c.whatsapp.value, href: waLink, ext: 1 },
    { k: 'instagram', ic: 'camera', t: 'Instagram', v: '@' + c.instagram.value.split('/').filter(Boolean).pop(), href: c.instagram.value, ext: 1 },
    { k: 'call', ic: 'phone', t: 'Call (UAE)', v: c.phone.value, href: `tel:${tel}` },
  ];
  const E = (x) => (x.ext ? { target: '_blank', rel: 'noreferrer' } : {});
  return (
    <div className="cx">
      <div className="cx-main">
        <section className="cx-left">
          <div className="cx-pills"><span><Icon n="chat" size={14} />Get in touch</span><span className="g"><i />Actively looking in the UAE</span></div>
          <h2>Let's build something <em>amazing.</em></h2>
          <div className="cx-links">{links.map((l, i) => (
            <motion.a key={l.t} href={l.href} {...E(l)} style={{ '--bc': BRAND[l.k] }} aria-label={`${l.t}: ${l.v}`} title={l.t} initial={{ opacity: 0, y: 14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: .05 * i, duration: .45 }}>
              <span className="cx-ic"><Logo k={l.k} ic={l.ic} size={34} /></span><span className="cx-tip">{l.t}</span>
            </motion.a>))}</div>
          <Orbit items={["mail", "link", "code", "chat", "camera"]} />
        </section>
        <form className="cx-form" ref={form} onSubmit={submit}>
          <header><span className="cx-send"><Icon n="mail" size={20} /></span><div><h3>Send a message</h3><p>Tell me about the role or project. It goes straight to my inbox.</p></div></header>
          <div className="cx-row">
            <label>Full name<input placeholder="Your name" required maxLength={100} autoComplete="name" value={f.name} onChange={(e) => setF({ ...f, name: e.target.value })} /></label>
            <label>Work email<input type="email" placeholder="you@company.com" required autoComplete="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} /></label>
          </div>
          <div className="cx-row">
            <label><span>Company <small>optional</small></span><input placeholder="Company or organisation" maxLength={120} autoComplete="organization" value={f.company} onChange={(e) => setF({ ...f, company: e.target.value })} /></label>
            <label><span>Phone or WhatsApp <small>optional</small></span><input type="tel" placeholder="+971 …" maxLength={30} autoComplete="tel" value={f.phone} onChange={(e) => setF({ ...f, phone: e.target.value })} /></label>
          </div>
          <label>Subject<select value={f.subject} onChange={(e) => setF({ ...f, subject: e.target.value })}>{SUBJECTS.map((x) => <option key={x}>{x}</option>)}</select></label>
          <div className="cx-reply" role="radiogroup" aria-label="Preferred reply"><span>Reply me on</span>{REPLY.map((r) => <button type="button" key={r} role="radio" aria-checked={f.reply === r} className={f.reply === r ? 'on' : ''} onClick={() => setF({ ...f, reply: r })}>{r}</button>)}</div>
          <label>Your message<textarea rows={5} placeholder="Role or project, timeline, and anything else I should know…" required minLength={5} maxLength={2000} value={f.message} onChange={(e) => setF({ ...f, message: e.target.value })} /><em className="cx-count">{f.message.length} / 2000</em></label>
          <button className="cx-btn">Send message <Icon n="arrow" size={15} /></button>
          <span className="cx-note" role="status">{s}</span>
          <div className="cx-or"><i />or reach me directly<i /></div>
          <div className="cx-alt"><a href={waLink} target="_blank" rel="noreferrer"><Logo k="whatsapp" ic="chat" size={16} /><span>WhatsApp</span></a><a href={`tel:${tel}`}><Icon n="phone" size={14} /><span>Call</span></a></div>
        </form>
      </div>
      <div className="cx-strip">
        <div className="cx-box"><span className="cx-bi"><Icon n="pin" size={18} /></span><strong>Abu Dhabi, UAE</strong><span>{now} · UTC+4</span></div>
        <div className="cx-box"><span className="cx-bi"><i className="dot" /></span><strong>Open to work</strong><span>UAE roles</span></div>
        <div className="cx-box"><span className="cx-bi"><Icon n="link" size={18} /></span><strong>Follow</strong>
          <div className="cx-soc"><a href={c.linkedin.value} target="_blank" rel="noreferrer" aria-label="LinkedIn" style={{ '--bc': BRAND.linkedin }}><Logo k="linkedin" ic="link" size={20} /></a><a href={c.github.value} target="_blank" rel="noreferrer" aria-label="GitHub" style={{ '--bc': BRAND.github }}><Logo k="github" ic="code" size={20} /></a><a href={c.instagram.value} target="_blank" rel="noreferrer" aria-label="Instagram" style={{ '--bc': BRAND.instagram }}><Logo k="instagram" ic="camera" size={20} /></a></div></div>
        <div className="cx-box cta"><strong>Let's connect</strong><a className="cx-btn sm" href={`mailto:${c.email.value}`}>Say hello <Icon n="arrow" size={14} /></a></div>
      </div>
    </div>
  );
}

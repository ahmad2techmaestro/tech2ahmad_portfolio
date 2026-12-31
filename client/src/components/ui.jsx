import React, { useState, useEffect } from 'react';
import { animate } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';

export const TBD = () => <span className="tbd">Not added yet</span>;
export const LinkBtn = ({ f, label, icon }) => f.placeholder || !f.value
  ? <span className="btn off" title={f.note || 'Link not added yet'}>{icon} {label}{f.note ? <span className="tbd">Not deployed</span> : <TBD />}</span>
  : <a className="btn" href={f.value} target="_blank" rel="noreferrer">{icon} {label} ↗</a>;

export const askAI = (q) => window.dispatchEvent(new CustomEvent('ask-ai', { detail: q }));

// Soft pastel tone per featured project (light dashboard theme).
export const TONE = {};
// Any project added later gets a stable pastel tone derived from its slug — no code change needed.
export const tone = () => ({ c: '#7a5c24', bg: '#f3f4f6' });

// Project cover with a graceful fallback if the image file is missing.
export function Cover({ p, ...rest }) {
  const [bad, setBad] = useState(false); const t = tone(p);
  return bad || !p.cover
    ? <div className="cover-fb" style={{ '--tone': t.c, '--tbg': t.bg }} {...rest}><b>{p.name}</b><small>{p.tagline}</small></div>
    : <img src={p.cover} alt={`${p.name} cover`} loading="lazy" onError={() => setBad(true)} {...rest} />;
}

export function Count({ n, dec = 0, suffix = '' }) {
  const [v, setV] = useState(0);
  useEffect(() => { const c = animate(0, n, { duration: 1.1, ease: 'easeOut', onUpdate: setV }); return () => c.stop(); }, [n]);
  return <>{v.toFixed(dec)}{suffix}</>;
}

const D = {
  grid: <><rect x="3" y="3" width="7" height="7" rx="2" /><rect x="14" y="3" width="7" height="7" rx="2" /><rect x="3" y="14" width="7" height="7" rx="2" /><rect x="14" y="14" width="7" height="7" rx="2" /></>,
  folder: <path d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />,
  briefcase: <><rect x="3" y="7" width="18" height="13" rx="2" /><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18" /></>,
  award: <><circle cx="12" cy="9" r="6" /><path d="M8.5 14.5 7 22l5-3 5 3-1.5-7.5" /></>,
  cpu: <><rect x="6" y="6" width="12" height="12" rx="2" /><rect x="9.5" y="9.5" width="5" height="5" rx="1" /><path d="M9 2v3M15 2v3M9 19v3M15 19v3M2 9h3M2 15h3M19 9h3M19 15h3" /></>,
  spark: <><path d="M11 3l1.9 5.4L18 10l-5.1 1.6L11 17l-1.9-5.4L4 10l5.1-1.6z" /><path d="M19 16l.8 2.2L22 19l-2.2.8L19 22l-.8-2.2L16 19l2.2-.8z" /></>,
  user: <><circle cx="12" cy="8" r="4" /><path d="M4 21a8 8 0 0 1 16 0" /></>,
  mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m3 7 9 6 9-6" /></>,
  printer: <><path d="M7 9V3h10v6" /><rect x="3" y="9" width="18" height="8" rx="2" /><path d="M7 14h10v7H7z" /></>,
  volume: <><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 010 7M19 6a8.5 8.5 0 010 12" /></>,
  mute: <><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M17 9l5 6M22 9l-5 6" /></>,
  eye: <><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z" /><circle cx="12" cy="12" r="3" /></>,
  download: <path d="M12 3v12M7 10l5 5 5-5M4 21h16" />,
  code: <path d="m8 8-4 4 4 4M16 8l4 4-4 4M14 5l-4 14" />,
  search: <><circle cx="11" cy="11" r="7" /><path d="m20 20-4-4" /></>,
  send: <path d="M12 19V5M5.5 11.5 12 5l6.5 6.5" />,
  arrow: <path d="M7 17 17 7M8 7h9v9" />,
  pin: <><path d="M12 21s7-6.2 7-11.5A7 7 0 0 0 5 9.5C5 14.8 12 21 12 21z" /><circle cx="12" cy="9.5" r="2.5" /></>,
  close: <path d="M6 6l12 12M18 6 6 18" />,
  phone: <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2z" />,
  camera: <><rect x="3" y="3" width="18" height="18" rx="5" /><circle cx="12" cy="12" r="4" /><circle cx="17.2" cy="6.8" r=".6" /></>,
  chat: <><path d="M21 12a8.5 8.5 0 0 1-12.4 7.5L3 21l1.6-5.4A8.5 8.5 0 1 1 21 12z" /><path d="M9 9.5c.3 2.5 2.200 4.500 5 5.500l1.500-1.500-2-1-1 .8c-.8-.4-1.600-1.200-2-2l.8-1-1-2z" /></>,
  copy: <><rect x="9" y="9" width="11" height="11" rx="2" /><path d="M5 15V6a2 2 0 0 1 2-2h8" /></>,
  check: <path d="m5 12 5 5L20 7" />,
  link: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
};
export const Icon = ({ n, size = 20 }) => <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">{D[n]}</svg>;

export const Sunburst = () => <img className="logo" src="/img/sr-logo.png" alt="" aria-hidden="true" />;
export const Orb = ({ size = 44 }) => <span className="orb" style={{ '--s': size + 'px' }} aria-hidden="true"><i /><i /></span>;

export function Ring({ v, size = 54, label, color = '#16181c' }) {
  const r = (size - 8) / 2, c = 2 * Math.PI * r;
  return (<span className="ringw" style={{ width: size, height: size }}>
    <svg width={size} height={size}><circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#e7e4dd" strokeWidth="4" />
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeDasharray={`${c * v / 100} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} /></svg>
    <b>{label ?? Math.round(v) + '%'}</b></span>);
}
export const P_NAME = P.profile.name;

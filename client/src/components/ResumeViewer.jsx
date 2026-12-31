import React, { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import { motion } from 'framer-motion';
import { portfolio as P } from '../lib/data.js';
import { Icon } from './ui.jsx';
import { playPrint } from '../lib/printSound.js';

const FILE = 'Shah_Ahmad_Raza_Resume.pdf';
const PAGES = ['/img/resume-1.webp', '/img/resume-2.webp'];

// Plain, reliable download of the unchanged PDF.
async function save(href) {
  try {
    const r = await fetch(href, { cache: 'no-cache' });
    if (!r.ok) throw new Error('missing');
    const url = URL.createObjectURL(await r.blob());
    const a = Object.assign(document.createElement('a'), { href: url, download: FILE });
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 4000);
    return true;
  } catch { window.open(href, '_blank', 'noopener'); return false; }
}

function Printer({ step, status }) {
  return (
    <div className={`prt s${step}`} aria-hidden="true">
      <div className="prt-back" />
      <div className="prt-body">
        <div className="prt-top"><i className="prt-slot" /></div>
        <div className="prt-grill"><i /><i /><i /><i /><i /><i /></div>
        <div className="prt-panel">
          <div className="prt-lcd"><span>{status}</span></div>
          <div className="prt-ctl">
            <div className="prt-pad"><i /></div>
            <div className="prt-leds"><i /><i /></div>
            <div className="prt-pwr" />
          </div>
        </div>
        <div className="prt-cass"><i /></div>
        <div className="prt-foot"><i /><i /></div>
      </div>
    </div>
  );
}

export default function ResumeViewer({ onClose }) {
  const href = P.contact.resume.value;
  // phase: view | print | done ; step 0 power-on, 1 page one, 2 page two, 3 presented
  const [phase, setPhase] = useState('view'), [step, setStep] = useState(0), [saved, setSaved] = useState(null), [front, setFront] = useState(0);
  const timers = useRef([]), scroller = useRef(null), stopSnd = useRef(null);
  const [sound, setSound] = useState(() => { try { return localStorage.getItem('rv-sound') !== 'off'; } catch { return true; } });
  const toggleSound = () => { const v = !sound; setSound(v); try { localStorage.setItem('rv-sound', v ? 'on' : 'off'); } catch {} if (!v) stopSnd.current?.(); };
  const clear = () => { timers.current.forEach(clearTimeout); timers.current = []; stopSnd.current?.(); stopSnd.current = null; };
  useEffect(() => {
    const k = (e) => e.key === 'Escape' && onClose();
    addEventListener('keydown', k);
    const prev = document.body.style.overflow; document.body.style.overflow = 'hidden';
    return () => { removeEventListener('keydown', k); document.body.style.overflow = prev; clear(); };
  }, [onClose]);

  const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
  const print = () => {
    clear(); setSaved(null); setFront(0); setStep(0); setPhase('print');
    if (sound) stopSnd.current = playPrint();
    at(1300, () => setStep(1));
    at(3900, () => setStep(2));
    at(6500, async () => { setStep(3); setPhase('done'); setSaved(await save(href)); });
    navigator.vibrate?.([10, 30, 10]);
  };
  const status = ['WARMING UP', 'PRINTING 1/2', 'PRINTING 2/2', 'DONE'][step];

  return createPortal(
    <motion.div className="rv" role="dialog" aria-modal="true" aria-label="Resume" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} transition={{ duration: .25 }}>
      <div className="rv-ambient" aria-hidden="true"><i /><i /></div>
      <header className="rv-bar">
        <div className="rv-t"><b>Resume</b><span>Shah Ahmad Raza · 2 pages · A4</span></div>
        <div className="rv-r">
          <button className="rv-x" onClick={toggleSound} aria-pressed={sound} aria-label={sound ? 'Mute printer sound' : 'Unmute printer sound'}><Icon n={sound ? 'volume' : 'mute'} size={18} /></button>
          <button className="rv-x" onClick={onClose} aria-label="Close resume"><Icon n="close" size={18} /></button>
        </div>
      </header>

      {phase === 'view' ? (
        <motion.div className="rv-desk" ref={scroller} initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', damping: 26, stiffness: 240 }}>
          {PAGES.map((src, i) => (
            <figure className="rv-page" key={src}>
              <img src={src} alt={`Resume page ${i + 1} of 2`} loading={i ? 'lazy' : 'eager'} decoding="async" draggable="false" />
              <figcaption>{i + 1} / 2</figcaption>
            </figure>
          ))}
          <a className="rv-open" href={href} target="_blank" rel="noopener">Open PDF in a new tab</a>
        </motion.div>
      ) : (
        <div className={`rv-stage ${phase}`}>
          <Printer step={step} status={status} />
          <div className="rv-out">
            {PAGES.map((src, i) => {
              const cls = i === 0
                ? (step === 0 ? 'st-hid' : step === 1 ? 'st-feed' : step === 2 ? 'st-set' : 'st-show')
                : (step < 2 ? 'st-hid' : step === 2 ? 'st-feed' : 'st-show');
              const pos = step === 3 ? (i === front ? 'pos-front' : 'pos-back') : '';
              return (
                <div key={src} className={`rv-sheet ${cls} ${pos} n${i}`} onClick={() => step === 3 && setFront(i === front ? 1 - i : i)}>
                  <img src={src} alt={`Printed resume page ${i + 1}`} draggable="false" />
                </div>
              );
            })}
          </div>
          <div className="rv-msg" role="status" aria-live="polite">
            {phase === 'print' && <span>{step === 0 ? 'Powering on the printer…' : `Printing page ${step} of 2…`}</span>}
            {phase === 'done' && <span><Icon n="check" size={15} /> {saved === false ? 'Printed. Download opened in a new tab.' : 'Printed. Download started.'}</span>}
          </div>
        </div>
      )}

      <footer className="rv-dock">
        {phase === 'view' && (
          <button className="rv-dl" onClick={print}><span className="rv-dl-ic"><Icon n="printer" size={18} /></span><span className="rv-dl-tx"><b>Download resume</b><small>Prints 2 A4 pages · PDF</small></span><i className="rv-dl-sh" /></button>
        )}
        {phase === 'print' && <button className="rv-dl busy" disabled><span className="rv-dl-ic"><Icon n="printer" size={18} /></span><span className="rv-dl-tx"><b>Printing…</b><small>{status.toLowerCase()}</small></span></button>}
        {phase === 'done' && (
          <div className="rv-acts">
            <button className="rv-dl ghost" onClick={() => { clear(); setPhase('view'); }}><Icon n="eye" size={16} /> View again</button>
            <button className="rv-dl" onClick={async () => setSaved(await save(href))}><span className="rv-dl-ic"><Icon n="download" size={18} /></span><span className="rv-dl-tx"><b>Download again</b><small>PDF · 2 pages</small></span></button>
          </div>
        )}
      </footer>
    </motion.div>,
    document.body
  );
}

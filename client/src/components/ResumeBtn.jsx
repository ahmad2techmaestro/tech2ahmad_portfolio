import React, { useState, useRef } from 'react';
import { portfolio as P } from '../lib/data.js';
import { Icon } from './ui.jsx';

const FILE = 'Shah_Ahmad_Raza_Resume.pdf';

// One-tap resume download: saves the PDF under a proper file name and confirms it, with a plain link as the fallback.
export default function ResumeBtn({ className = 'btn', icon = false }) {
  const [st, setSt] = useState('idle'), t = useRef();
  const href = P.contact.resume.value;
  const done = (s) => { setSt(s); clearTimeout(t.current); t.current = setTimeout(() => setSt('idle'), 2600); };
  const click = async (e) => {
    e.preventDefault();
    if (st === 'busy') return;
    setSt('busy');
    try {
      const r = await fetch(href, { cache: 'no-cache' });
      if (!r.ok) throw new Error('missing');
      const url = URL.createObjectURL(await r.blob());
      const a = Object.assign(document.createElement('a'), { href: url, download: FILE });
      document.body.appendChild(a); a.click(); a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 4000);
      done('ok');
    } catch { window.open(href, '_blank', 'noopener'); done('idle'); }
  };
  const label = st === 'busy' ? 'Preparing…' : st === 'ok' ? 'Downloaded' : 'Resume';
  return (
    <a className={`${className} dlbtn ${st}`} href={href} download={FILE} onClick={click} aria-label={icon ? 'Download resume (PDF)' : undefined} title="Download resume (PDF)">
      <Icon n={st === 'ok' ? 'check' : 'download'} size={icon ? 18 : 14} />
      {!icon && <span>{label}</span>}
      <span className="sr-only" role="status" aria-live="polite">{st === 'ok' ? 'Resume downloaded' : ''}</span>
    </a>
  );
}

import React, { useState, useRef, useEffect } from 'react';
import { portfolio as P, askAssistant } from '../lib/data.js';
import AIMark from './AIMark.jsx';
import { Icon } from './ui.jsx';

const SR = typeof window !== 'undefined' && (window.SpeechRecognition || window.webkitSpeechRecognition);
export const TraceView = ({ trace }) => !trace?.length ? null : (
  <div className="trace" aria-label="Agent pipeline trace">{trace.map((t, i) => (
    <React.Fragment key={i}>{i > 0 && <span className="a">→</span>}<span className="tnode"><b>{t.node}</b><i>{t.ms}ms</i><small>{t.note}</small></span></React.Fragment>))}</div>
);

// RAG assistant: LangGraph pipeline guard → classify → retrieve → compose. Voice in/out via the browser Web Speech API.
// Reveals the newest answer progressively so it reads like it is being composed.
function Typed({ text, on }) {
  const [n, setN] = useState(on ? 0 : text.length);
  useEffect(() => {
    if (!on || matchMedia('(prefers-reduced-motion: reduce)').matches) { setN(text.length); return; }
    let i = 0; const id = setInterval(() => { i += 3; setN(i); if (i >= text.length) clearInterval(id); }, 14); return () => clearInterval(id);
  }, [text, on]);
  return <>{text.slice(0, n)}{n < text.length && <span className="caret" />}</>;
}

const PROMPTS = [
  ['folder', 'What has he built?', 'Projects and what they do'],
  ['pin', 'Is he available in the UAE?', 'Location and availability'],
  ['cpu', 'Which AI skills does he have?', 'LLMs, agents, MCP'],
  ['mail', 'How can I contact him?', 'Email, WhatsApp, phone'],
];

export default function Assistant({ compact = false, autoAsk = null }) {
  const [log, setLog] = useState(compact ? [] : [{ r: 'b', t: "Hi, I'm Ahmad's AI assistant. Ask about his projects, skills, experience, availability or contact. " + P.ai.disclaimer }]);
  const [q, setQ] = useState(''), [busy, setBusy] = useState(false), [speak, setSpeak] = useState(false), [rec, setRec] = useState(false);
  const box = useRef();
  useEffect(() => { if (box.current && log.length) box.current.scrollTop = box.current.scrollHeight; }, [log]);
  async function ask(text) {
    text = text.trim(); if (!text || busy) return;
    setQ(''); setBusy(true); setLog((l) => [...l, { r: 'u', t: text }]);
    const a = await askAssistant(text);
    window.dispatchEvent(new CustomEvent('agent-trace', { detail: a }));
    setLog((l) => [...l, { r: 'b', t: a.answer, src: a.sources, trace: a.trace, mode: a.mode, ms: a.ms }]); setBusy(false);
    if (speak && 'speechSynthesis' in window) { const u = new SpeechSynthesisUtterance(a.answer); u.lang = 'en-IN'; speechSynthesis.cancel(); speechSynthesis.speak(u); }
  }
  useEffect(() => { if (autoAsk) ask(autoAsk.q); /* eslint-disable-next-line */ }, [autoAsk?.id]);
  function mic() {
    if (!SR) return; const r = new SR(); r.lang = 'en-IN'; r.interimResults = false;
    r.onstart = () => setRec(true); r.onend = () => setRec(false); r.onerror = () => setRec(false);
    r.onresult = (e) => ask(e.results[0][0].transcript); r.start();
  }
  const ideas = ['What is DevForge?', 'Is he looking for jobs in the UAE?', 'What AI skills does he have?'];
  const fresh = compact && log.length === 0;
  const lastB = log.map((m) => m.r).lastIndexOf('b');
  const send = (e) => { e.preventDefault(); ask(q); };
  const icons = (
    <>
      {SR && <button type="button" className={`icon-btn ${rec ? 'rec' : ''}`} onClick={mic} aria-label="Voice input"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><rect x="9" y="3" width="6" height="11" rx="3" /><path d="M5 11a7 7 0 0 0 14 0M12 18v3" /></svg></button>}
      <button type="button" className={`icon-btn ${speak ? 'on' : ''}`} onClick={() => setSpeak(!speak)} aria-pressed={speak} aria-label="Read answers aloud"><svg width="17" height="17" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 9v6h4l5 4V5L8 9H4z" /><path d="M16.5 8.5a5 5 0 0 1 0 7" /></svg></button>
    </>);
  return (
    <div className={`assistant ${compact ? 'compact' : ''}`}>
      {fresh ? (
        <div className="aw" ref={box}>
          <AIMark size={72} />
          <h3>Hi, I'm Ahmad's AI.</h3>
          <p>Ask about his projects, skills, experience, availability or contact. I answer only from what is on this portfolio.</p>
          <div className="aw-grid">{PROMPTS.map(([ic, t, s]) => <button key={t} className="aw-card" onClick={() => ask(t)}><span className="aw-ic"><Icon n={ic} size={17} /></span><b>{t}</b><small>{s}</small></button>)}</div>
          <p className="aw-note">{P.ai.disclaimer}</p>
        </div>
      ) : (
        <div className="chat" role="log" aria-live="polite" ref={box}>{log.map((m, i) => (
          <div key={i} className={`row-m ${m.r}`}>
            {m.r === 'b' && <AIMark size={26} live={false} />}
            <div className={`msg ${m.r}`}>
              {m.r === 'b' && compact ? <Typed text={m.t} on={i === lastB && i === log.length - 1} /> : m.t}
              {m.src?.length > 0 && <div className="src">{m.src.map((s) => <span key={s} className="srcchip">{s}</span>)}</div>}
              {!compact && <TraceView trace={m.trace} />}
              {compact && m.trace?.length > 0 && <details className="how"><summary>How I answered</summary><div className="how-r">{m.trace.map((t, k) => <span key={k}><b>{t.node}</b>{t.ms}ms</span>)}{m.mode && <em>{m.mode}</em>}</div></details>}
              {!compact && m.mode && <div className="src mono">{m.mode}{m.ms ? ` · ${m.ms}ms` : ''}</div>}</div></div>))}
          {busy && <div className="row-m b"><AIMark size={26} /><div className="msg b typing"><i /><i /><i /></div></div>}</div>
      )}
      {!fresh && <div className="chips ideas">{ideas.map((i) => <button key={i} className="chip" onClick={() => ask(i)}>{i}</button>)}</div>}
      <form className="row composer" onSubmit={send}>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Ask about Ahmad…" aria-label="Question" maxLength={500} enterKeyHint="send" />
        {icons}
        <button className="btn primary send" disabled={busy || !q.trim()} aria-label="Send question"><Icon n="send" size={17} /></button>
      </form>
    </div>
  );
}

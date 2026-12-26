import React, { useState, useEffect, useRef } from 'react';
import { portfolio as P, matchJob, optimize, interview, career, githubRepos, health, metrics } from '../lib/data.js';
import AIMark from './AIMark.jsx';
import { LinkBtn, Icon, Cover, tone } from './ui.jsx';
import Assistant, { TraceView } from './Assistant.jsx';

const JDBox = ({ onRun, label }) => {
  const [jd, setJd] = useState('');
  return (<div><textarea rows={6} value={jd} onChange={(e) => setJd(e.target.value)} placeholder="Paste a job description…" aria-label="Job description" maxLength={8000} />
    <div style={{ marginTop: 10 }}><button className="btn primary" disabled={jd.trim().length < 10} onClick={() => onRun(jd)}>{label}</button></div></div>);
};

function Recruiter() {
  const [r, setR] = useState(null);
  return (<div className="grid g2"><div><h4>Recruiter mode — JD match</h4><p className="sub">Paste a job description. The matcher checks it against my listed skills and shows which project backs each one.</p><JDBox label="Match skills" onRun={async (jd) => setR(await matchJob(jd))} /></div>
    <div>{r && <><p className="lead">{r.note}</p><ul className="clean">{r.matchedSkills.map((m) => <li key={m.skill}><strong>{m.skill}</strong> <span className="sub">{m.evidence.length ? '— ' + m.evidence.join(', ') : '— listed skill, no project yet'}</span></li>)}</ul><p className="note">{r.caveat}</p></>}</div></div>);
}
function Optimizer() {
  const [r, setR] = useState(null);
  return (<div className="grid g2"><div><h4>Resume optimizer</h4><p className="sub">Suggests what to emphasise for a role and flags technologies I do <em>not</em> list. Suggestions only — nothing is sent or published.</p><JDBox label="Optimise for this role" onRun={async (jd) => setR(await optimize(jd))} /></div>
    <div id="tailored">{r && <>
      <div className="mono tiny">Tailored summary</div><p className="lead">{r.suggestedSummary}</p>
      <div className="mono tiny">Emphasise</div><div className="chips">{r.emphasise.map((e) => <span className="chip ok" key={e.skill}>{e.skill}</span>)}</div>
      <div className="mono tiny" style={{ marginTop: 14 }}>Not in my listed skills</div><div className="chips">{r.gaps.length ? r.gaps.map((g) => <span className="chip warn" key={g}>{g}</span>) : <span className="sub">none detected</span>}</div>
      <p className="note">{r.gapNote}</p>
      {r.bulletsToLeadWith.length > 0 && <><div className="mono tiny">Lead with</div><ul className="clean">{r.bulletsToLeadWith.map((b, i) => <li key={i}>▹ {b}</li>)}</ul></>}
      <button className="btn" onClick={() => print()}>Print / save as PDF</button><p className="note">{r.caveat}</p></>}</div></div>);
}
function Interview() {
  const [seed, setSeed] = useState(0), [d, setD] = useState(null);
  useEffect(() => { interview(5, seed).then(setD); }, [seed]);
  return (<div><h4>Interview prep</h4><p className="sub">{d?.note}</p>
    <ol className="qlist">{d?.questions.map((x, i) => <li key={i}><span className="chip">{x.topic}</span>{x.q}</li>)}</ol>
    <button className="btn" onClick={() => setSeed(seed + 1)}>Next set ↻</button></div>);
}
function Radar({ rows }) {
  const n = rows.length, R = 92, C = 120, pt = (i, k) => { const a = -Math.PI / 2 + (i / n) * Math.PI * 2; return [C + Math.cos(a) * R * k, C + Math.sin(a) * R * k]; };
  const poly = rows.map((x, i) => pt(i, x.score / 100).join(',')).join(' ');
  return (
    <svg className="radar" viewBox="0 0 240 240" role="img" aria-label="Role fit radar chart">
      {[.25, .5, .75, 1].map((k) => <polygon key={k} points={rows.map((_, i) => pt(i, k).join(',')).join(' ')} className="rd-grid" />)}
      {rows.map((_, i) => <line key={i} x1={C} y1={C} x2={pt(i, 1)[0]} y2={pt(i, 1)[1]} className="rd-grid" />)}
      <polygon points={poly} className="rd-fill" />
      {rows.map((x, i) => { const [px, py] = pt(i, x.score / 100); return <circle key={i} cx={px} cy={py} r="3.6" className="rd-dot" />; })}
      {rows.map((x, i) => { const [lx, ly] = pt(i, 1.2); return <text key={i} x={lx} y={ly} textAnchor={lx < C - 6 ? 'end' : lx > C + 6 ? 'start' : 'middle'} dominantBaseline="middle" className="rd-t">{x.role.split(' ').slice(0, 2).join(' ')}</text>; })}
    </svg>
  );
}
function Career() {
  const [r, setR] = useState([]);
  useEffect(() => { career().then(setR); }, []);
  return (<div><h4>Career fit</h4><p className="sub">Computed from my listed skills only. Missing skills are shown, not hidden.</p>
    <div className="career-grid">{r.length > 0 && <Radar rows={r} />}
      <div>{r.map((x) => <div key={x.role} className="fit"><div className="fit-top"><strong>{x.role}</strong><span className="mono">{x.score}%</span></div><div className="bar"><i style={{ width: x.score + '%' }} /></div>
        {x.missing.length > 0 && <div className="sub">Missing: {x.missing.join(', ')}</div>}</div>)}</div></div></div>);
}
function GitHub() {
  const [d, setD] = useState(undefined);
  return (<div><h4>GitHub repo analyzer</h4><p className="sub">Reads my <strong>public</strong> repositories directly from the GitHub API. No token, no private data.</p>
    {d === undefined && <button className="btn primary" onClick={async () => setD(await githubRepos())}>Analyse my public repos</button>}
    {d === null && <p className="note">Couldn't reach GitHub right now (rate limit or offline). <a href={P.contact.github.value} target="_blank" rel="noreferrer">Open my profile ↗</a></p>}
    {d && <><div className="stats"><div><b>{d.count}</b><span>public repos</span></div><div><b>{d.stars}</b><span>stars</span></div><div><b>{d.langs[0]?.[0] || '—'}</b><span>top language</span></div></div>
      <div className="chips">{d.langs.map(([l, n]) => <span className="chip" key={l}>{l} · {n}</span>)}</div>
      <ul className="clean">{d.recent.map((r) => <li key={r.name}><a href={r.url} target="_blank" rel="noreferrer"><strong>{r.name}</strong></a> <span className="sub">{r.lang || ''} {r.desc ? '— ' + r.desc : ''}</span></li>)}</ul></>}</div>);
}
function Compare() {
  const [a, setA] = useState(0), [b, setB] = useState(2); const A = P.projects[a], B = P.projects[b];
  const shared = A.stack.filter((s) => B.stack.includes(s)), onlyA = A.stack.filter((s) => !B.stack.includes(s)), onlyB = B.stack.filter((s) => !A.stack.includes(s));
  const sim = Math.round((shared.length / new Set([...A.stack, ...B.stack]).size) * 100);
  const cnt = (p, s) => p.features.filter((f) => f.status === s).length;
  const rows = [['Features shipped', cnt(A, 'implemented'), cnt(B, 'implemented')], ['On the roadmap', cnt(A, 'roadmap'), cnt(B, 'roadmap')], ['Technologies', A.stack.length, B.stack.length]];
  const sel = (v, set, l) => <select value={v} onChange={(e) => set(+e.target.value)} aria-label={l}>{P.projects.map((p, i) => <option key={p.slug} value={i}>{p.name}</option>)}</select>;
  const Side = ({ p, only, sel: s }) => { const t = tone(p); return (
    <div className="cp-side" style={{ '--tone': t.c, '--tbg': t.bg }}>
      <div className="cp-cover"><Cover p={p} /><span>{p.category}{p.year ? ` · ${p.year}` : ''}</span></div>
      {s}<p className="cp-tag">{p.tagline}</p>
      <div className="cp-hud">{p.highlights.slice(0, 3).map(([n, l]) => <span key={l}><b>{n}</b>{l}</span>)}</div>
      <div className="mono tiny">Only in {p.name}</div><div className="chips">{only.length ? only.map((x) => <span className="chip" key={x}>{x}</span>) : <span className="sub">nothing unique</span>}</div>
      <div className="cta"><LinkBtn f={p.links.live} label="Live" /><LinkBtn f={p.links.repo} label="Code" /></div>
    </div>); };
  return (<div className="cmpx"><h4>Project comparison</h4><p className="sub">Pick any two projects to see what they share and where they differ.</p>
    <div className="cp-grid">
      <Side p={A} only={onlyA} sel={sel(a, setA, 'First project')} />
      <div className="cp-mid">
        <div className="cp-ring" style={{ '--p': sim }}><b>{sim}%</b><small>stack overlap</small></div>
        <button className="btn sm" onClick={() => { setA(b); setB(a); }} aria-label="Swap projects">⇄ Swap</button>
        <div className="cp-shared"><div className="mono tiny">Shared technologies</div><div className="chips">{shared.length ? shared.map((x) => <span className="chip ok" key={x}>{x}</span>) : <span className="sub">none</span>}</div></div>
      </div>
      <Side p={B} only={onlyB} sel={sel(b, setB, 'Second project')} />
    </div>
    <div className="cp-bars">{rows.map(([l, x, y]) => { const m = Math.max(x, y, 1); return (
      <div key={l} className="cp-row"><b>{x}</b><div className="cp-b l"><i style={{ width: (x / m) * 100 + '%' }} /></div><span>{l}</span><div className="cp-b r"><i style={{ width: (y / m) * 100 + '%' }} /></div><b>{y}</b></div>); })}</div>
  </div>);
}
function Ops() {
  const [h, setH] = useState(undefined), [m, setM] = useState(null), [last, setLast] = useState(null);
  const load = () => { health().then(setH); metrics().then(setM); };
  useEffect(() => { load(); const f = (e) => { setLast(e.detail); load(); }; addEventListener('agent-trace', f); return () => removeEventListener('agent-trace', f); }, []);
  const S = ({ n, ok, note }) => <div className="stat"><span className={`dot ${ok ? '' : 'off'}`} /><div><b>{n}</b><small>{note}</small></div></div>;
  return (<div><h4>Agent ops center</h4><p className="sub">Only values verified by real checks are shown.</p>
    <div className="statgrid"><S n="Frontend" ok note="Serving this page" /><S n="Backend API" ok={!!h} note={h ? 'Health check passed' : 'Not reachable (static mode)'} />
      <S n="Database" ok={!!h?.db} note={h ? (h.db ? 'MongoDB connected' : 'In-memory fallback') : 'Unknown'} /><S n="AI service" ok={!!h?.llm} note={h ? (h.llm ? 'LLM + RAG' : 'Offline RAG (no LLM key)') : 'Browser fallback'} /></div>
    {m ? <div className="stats"><div><b>{m.runs}</b><span>agent runs</span></div><div><b>{m.ok}</b><span>ok</span></div><div><b>{m.blocked}</b><span>blocked</span></div><div><b>{m.failed}</b><span>failed</span></div><div><b>{m.avgMs}ms</b><span>avg time</span></div><div><b>{m.toolCalls}</b><span>tool calls</span></div><div><b>{m.tokens}</b><span>tokens</span></div></div>
      : <p className="note">Run metrics appear when the API is reachable (counters reset on restart).</p>}
    {m && <p className="note">{m.tokensNote}</p>}
    <div className="mono tiny" style={{ marginTop: 14 }}>LAST AGENT RUN (LANGGRAPH PIPELINE)</div>
    {last ? <TraceView trace={last.trace} /> : <p className="note">Ask the assistant something — its real pipeline trace shows up here.</p>}</div>);
}
function Terminal() {
  const [out, setOut] = useState(['Type: shah --help']); const [v, setV] = useState('');
  const run = (e) => { e.preventDefault(); const c = v.trim().replace(/^shah\s+/, ''); setV('');
    const map = { '--help': 'shah --about | --projects | --skills | --ai | --contact', '--about': P.profile.summary,
      '--projects': P.projects.map((p) => `${p.name} — ${p.tagline}`).join('\n'), '--skills': P.skills.map((s) => `${s.category}: ${s.items.map((i) => i.name).join(', ')}`).join('\n'),
      '--ai': P.aiLab.map((a) => `[${a.status === 'implemented' ? 'LIVE' : 'ROADMAP'}] ${a.name}`).join('\n'),
      '--contact': ['email', 'phone', 'github', 'linkedin'].map((k) => `${k}: ${P.contact[k].placeholder ? '(not added)' : P.contact[k].value}`).join('\n') };
    setOut((o) => [...o, `$ shah ${c}`, map[c] || `command not found: ${c}`]); };
  return (<div><h4>Developer terminal</h4><div className="term"><pre>{out.join('\n')}</pre><form className="row" onSubmit={run}><span>$ shah</span><input value={v} onChange={(e) => setV(e.target.value)} aria-label="Terminal command" autoComplete="off" /></form></div></div>);
}

function Neural() {
  const ref = useRef();
  useEffect(() => {
    const cv = ref.current; if (!cv) return; const ctx = cv.getContext('2d');
    const rm = matchMedia('(prefers-reduced-motion: reduce)').matches;
    let w = 0, h = 0, raf = 0, vis = true, mx = -999, my = -999;
    const N = innerWidth < 700 ? 26 : 46, nodes = Array.from({ length: N }, () => ({ x: Math.random(), y: Math.random(), vx: (Math.random() - .5) * .00018, vy: (Math.random() - .5) * .00018, r: Math.random() * 1.6 + 1 }));
    const fit = () => { const r = cv.getBoundingClientRect(), d = Math.min(devicePixelRatio || 1, 2); w = r.width; h = r.height; cv.width = w * d; cv.height = h * d; ctx.setTransform(d, 0, 0, d, 0, 0); };
    const frame = (t) => {
      if (vis) {
        ctx.clearRect(0, 0, w, h);
        for (const n of nodes) { if (!rm) { n.x += n.vx * 16; n.y += n.vy * 16; if (n.x < 0 || n.x > 1) n.vx *= -1; if (n.y < 0 || n.y > 1) n.vy *= -1; } }
        const L = 150;
        for (let i = 0; i < N; i++) for (let j = i + 1; j < N; j++) {
          const a = nodes[i], b = nodes[j], dx = (a.x - b.x) * w, dy = (a.y - b.y) * h, d = Math.hypot(dx, dy);
          if (d < L) { ctx.strokeStyle = `rgba(227,197,138,${(1 - d / L) * .38})`; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(a.x * w, a.y * h); ctx.lineTo(b.x * w, b.y * h); ctx.stroke();
            const k = ((t / 2600 + i * .13 + j * .07) % 1); if ((i + j) % 5 === 0) { ctx.fillStyle = 'rgba(255,236,190,.95)'; ctx.beginPath(); ctx.arc(a.x * w + (b.x - a.x) * w * k, a.y * h + (b.y - a.y) * h * k, 1.9, 0, 7); ctx.fill(); } }
        }
        for (const n of nodes) { const near = Math.hypot(n.x * w - mx, n.y * h - my) < 90; ctx.fillStyle = near ? '#fff' : 'rgba(227,197,138,.9)'; ctx.beginPath(); ctx.arc(n.x * w, n.y * h, near ? n.r + 2 : n.r, 0, 7); ctx.fill(); }
      }
      raf = rm ? 0 : requestAnimationFrame(frame);
    };
    fit(); frame(0);
    const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; }); io.observe(cv);
    const ro = new ResizeObserver(fit); ro.observe(cv);
    const mm = (e) => { const r = cv.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    cv.parentElement.addEventListener('pointermove', mm); cv.parentElement.addEventListener('pointerleave', () => { mx = my = -999; });
    return () => { cancelAnimationFrame(raf); io.disconnect(); ro.disconnect(); };
  }, []);
  return <canvas ref={ref} className="neural" aria-hidden="true" />;
}

const TABS = [['assistant', 'Assistant', 'spark'], ['recruiter', 'Recruiter', 'search'], ['optimizer', 'Resume', 'copy'], ['interview', 'Interview', 'chat'], ['career', 'Career', 'award'], ['github', 'GitHub', 'link'], ['compare', 'Compare', 'grid'], ['ops', 'Ops', 'cpu'], ['terminal', 'Terminal', 'code']];
export default function AILab() {
  const [tab, setTab] = useState('assistant');
  const V = { assistant: <Assistant />, recruiter: <Recruiter />, optimizer: <Optimizer />, interview: <Interview />, career: <Career />, github: <GitHub />, compare: <Compare />, ops: <Ops />, terminal: <Terminal /> }[tab];
  const live = P.aiLab.filter((a) => a.status === 'implemented').length;
  return (
    <div className="ailab">
      <section className="lab-hero">
        <Neural />
        <div className="lh-body">
          <span className="lh-kick"><AIMark size={22} live={false} />Live on my real portfolio data</span>
          <h2>Where this portfolio <em>thinks.</em></h2>
          <p>Retrieval, agents and tools you can try right now. Nothing here can send email, apply to jobs or edit anything.</p>
          <div className="lh-flow" aria-label="Assistant pipeline">{['guard', 'classify', 'retrieve', 'compose'].map((n, i) => <React.Fragment key={n}>{i > 0 && <span className="a" />}<span className="n" style={{ '--d': i * .6 + 's' }}>{n}</span></React.Fragment>)}<small>LangGraph StateGraph</small></div>
        </div>
        <div className="lh-stats"><div><b>{TABS.length}</b><span>tools</span></div><div><b>{live}</b><span>systems live</span></div><div><b>7</b><span>MCP tools</span></div></div>
      </section>
      <div className="tabs lab-tabs" role="tablist">{TABS.map(([k, l, ic]) => <button key={k} role="tab" aria-selected={tab === k} className="tab" aria-pressed={tab === k} onClick={() => setTab(k)}><Icon n={ic} size={15} />{l}</button>)}</div>
      <div className="card panel">{V}</div>
      <div className="lab-sys">
        <h3 className="colhead">Built and planned</h3>
        <div className="sys-list">{P.aiLab.map((a) => <div className="sys" key={a.name}><i className={`sd ${a.status}`} /><div><b>{a.name}</b><span>{a.description}</span></div><em className={`status ${a.status}`}>{a.status === 'implemented' ? 'LIVE' : 'ROADMAP'}</em></div>)}</div>
        <p className="note">Also an MCP server (<code>npm run mcp</code>): get_projects, get_skills, ask_portfolio, match_job, optimize_resume, interview_questions, career_fit.</p>
      </div>
    </div>
  );
}

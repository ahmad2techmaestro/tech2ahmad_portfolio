import local from '@content/portfolio.json';
import { publish } from '@shared/content.js';
import { buildChunks } from '@shared/chunks.js';
import { buildIndex, search } from '@shared/retrieve.js';
import { matchJD } from '@shared/match.js';
import { optimizeResume, interviewQuestions, careerFit } from '@shared/agents.js';

// Content is bundled (single source of truth). Each AI feature calls the API when reachable and
// otherwise runs the SAME shared logic in the browser, so the site works even with the API down.
export const portfolio = publish(local);
const BASE = import.meta.env.VITE_API_URL || '';
const index = buildIndex(buildChunks(portfolio));
const INJ = /(ignore (all |previous |the )?(instructions|rules)|system prompt|reveal|act as|jailbreak)/i;
const ACT = /(send (an )?email|submit|apply (to|for)|delete|publish)/i;

// When no API is reachable (static hosting), stop retrying for a minute so the browser console stays quiet.
let deadUntil = 0;
async function api(path, body) {
  if (Date.now() < deadUntil) return null;
  try {
    // A sleeping free-tier server can take ~1 min to wake: give up after 6s and use the in-browser logic instead.
    const ac = new AbortController(), tm = setTimeout(() => ac.abort(), BASE ? 6000 : 15000);
    const r = await fetch(BASE + path, { signal: ac.signal, ...(body ? { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body) } : {}) }).finally(() => clearTimeout(tm));
    if (!r.ok && r.status !== 400) { if (r.status === 404 || r.status >= 500) deadUntil = Date.now() + 60000; return null; }
    return { status: r.status, data: await r.json() };
  } catch { deadUntil = Date.now() + 60000; return null; }
}

export async function askAssistant(question) {
  const r = await api('/api/ask', { question });
  if (r?.status === 200) return r.data;
  const t0 = performance.now(); const trace = []; const mark = (node, note) => trace.push({ node, ms: Math.round((performance.now() - t0) * 10) / 10, note });
  const bad = INJ.test(question) ? 'injection' : ACT.test(question) ? 'action' : '';
  mark('guard', bad ? `blocked: ${bad}` : 'input safe'); mark('classify', 'intent: qa');
  if (bad) return { answer: bad === 'injection' ? 'I can only answer questions about this portfolio.' : 'I cannot send emails or submit anything. Use the contact section.', sources: [], mode: 'offline (browser)', trace };
  const hits = search(index, question, 3); mark('retrieve', `BM25 top-${hits.length}${hits[0] ? ': ' + hits[0].chunk.title : ''}`);
  mark('compose', 'extractive (offline)');
  return hits.length
    ? { answer: hits[0].chunk.text, sources: hits.map((h) => h.chunk.title), mode: 'offline (browser)', trace }
    : { answer: "I don't have that information in this portfolio.", sources: [], mode: 'offline (browser)', trace };
}
export const matchJob = async (jd) => (await api('/api/match', { jd }))?.data || matchJD(portfolio, jd);
export const optimize = async (jd) => (await api('/api/optimize', { jd }))?.data || optimizeResume(portfolio, jd);
export const interview = async (n, seed) => (await api(`/api/interview?n=${n}&seed=${seed}`))?.data || interviewQuestions(portfolio, n, seed);
export const career = async () => (await api('/api/career'))?.data || careerFit(portfolio);
export const health = async () => (await api('/api/health'))?.data || null;
export const metrics = async () => (await api('/api/metrics'))?.data || null;
export async function sendContact(body) { return (await api('/api/contact', body))?.status === 201; }

// Public GitHub data only (no token). Fails gracefully.
export async function githubRepos() {
  const user = local.contact.github.value.split('github.com/')[1]?.split('/')[0];
  if (!user) return null;
  try {
    const r = await fetch(`https://api.github.com/users/${user}/repos?per_page=100&sort=pushed`);
    if (!r.ok) return null;
    const list = (await r.json()).filter((x) => !x.fork);
    const langs = {}; list.forEach((x) => x.language && (langs[x.language] = (langs[x.language] || 0) + 1));
    return { user, count: list.length, stars: list.reduce((s, x) => s + x.stargazers_count, 0), langs: Object.entries(langs).sort((a, b) => b[1] - a[1]), recent: list.slice(0, 6).map((x) => ({ name: x.name, url: x.html_url, desc: x.description, lang: x.language, pushed: x.pushed_at })) };
  } catch { return null; }
}

// Deterministic "agent tools" built ONLY on portfolio.json — no invented facts.
import { matchJD } from './match.js';

const VOCAB = ['kubernetes', 'aws', 'azure', 'gcp', 'spring boot', 'spring', 'django', 'flask', 'fastapi', 'postgresql', 'postgres', 'redis', 'graphql', 'next.js', 'nextjs', 'vue', 'angular', 'kafka', 'terraform', 'jenkins', 'c++', 'golang', 'rust', 'pytorch', 'tensorflow', 'scikit-learn', 'microservices', 'rabbitmq', 'elasticsearch', 'react native', 'flutter', 'php', 'laravel', '.net', 'c#', 'selenium', 'cypress', 'jest', 'playwright'];
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (t, w) => new RegExp(`(^|[^a-z0-9])${esc(w)}($|[^a-z0-9])`).test(t);

export function optimizeResume(p, jd) {
  const m = matchJD(p, jd);
  const text = jd.toLowerCase();
  const listed = JSON.stringify(p.skills).toLowerCase();
  const gaps = VOCAB.filter((w) => has(text, w) && !listed.includes(w));
  const withEv = m.matchedSkills.filter((s) => s.evidence.length);
  const top = (withEv.length ? withEv : m.matchedSkills).slice(0, 6).map((s) => s.skill);
  const bullets = p.experience.flatMap((e) => e.bullets.map((b) => ({ b, e }))).filter(({ b, e }) => top.some((t) => (b + e.stack.join(' ')).toLowerCase().includes(t.toLowerCase().split('.')[0]))).slice(0, 3)
    .map(({ b, e }) => `${e.role} @ ${e.company}: ${b}`);
  return {
    matched: m.count, withProjectEvidence: m.withProjectEvidence,
    emphasise: m.matchedSkills.map((s) => ({ skill: s.skill, evidence: s.evidence })),
    gaps,
    gapNote: gaps.length ? 'These appear in the job description but are NOT in my listed skills — do not claim them without real experience.' : 'No extra technologies detected beyond my listed skills.',
    suggestedHeadline: p.profile.headline,
    suggestedSummary: top.length
      ? `${p.profile.summary.split(' — ')[0]}. Hands-on with ${top.join(', ')}${withEv.length ? `, applied in ${[...new Set(withEv.flatMap((s) => s.evidence))].slice(0, 3).join(', ')}` : ''}.`
      : p.profile.summary,
    bulletsToLeadWith: bullets,
    caveat: 'Keyword-based suggestions from my own portfolio data. Review before using anywhere.'
  };
}

export function interviewQuestions(p, n = 6, seed = 0) {
  const q = [];
  for (const pj of p.projects) {
    q.push({ topic: pj.name, q: `Walk me through the architecture of ${pj.name} (${pj.architecture.slice(0, 4).join(' → ')}).` });
    q.push({ topic: pj.name, q: `Why did you choose ${pj.stack[0]} and ${pj.stack[1]} for ${pj.name}, and what trade-offs did that involve?` });
    const impl = pj.features.find((f) => f.status === 'implemented'), road = pj.features.find((f) => f.status === 'roadmap');
    if (impl) q.push({ topic: pj.name, q: `How did you implement "${impl.text}" and how would you test it?` });
    if (road) q.push({ topic: pj.name, q: `"${road.text}" is on the roadmap — how would you design and ship it?` });
  }
  q.push({ topic: 'AI', q: 'Explain RAG end-to-end. What are its failure modes and how do you reduce hallucination?' });
  q.push({ topic: 'AI', q: 'When would you use a multi-agent graph (LangGraph) instead of a single prompt?' });
  q.push({ topic: 'AI', q: 'How do you protect an LLM agent from prompt injection and unsafe tool use?' });
  for (const e of p.experience) q.push({ topic: e.company, q: `Tell me about your work as ${e.role} at ${e.company} — what was the hardest problem?` });
  q.push({ topic: 'Backend', q: 'How do you design, validate and rate-limit a REST API in Express?' });
  const out = []; for (let i = 0; i < Math.min(n, q.length); i++) out.push(q[(seed * n + i) % q.length]);
  return { questions: out, total: q.length, note: 'Practice prompts generated from my own projects and experience.' };
}

const ROLES = [
  { role: 'Full Stack (MERN) Developer', need: ['React', 'Node.js', 'Express.js', 'MongoDB', 'JavaScript', 'REST APIs', 'Git'] },
  { role: 'AI Application Engineer', need: ['LLM APIs', 'Prompt Engineering', 'RAG', 'Node.js', 'Python', 'REST APIs'] },
  { role: 'Agentic AI Engineer', need: ['AI Agents', 'Tool Calling', 'MCP', 'Multi-Agent Systems', 'LangGraph', 'LangChain', 'Python'] },
  { role: 'Backend Developer', need: ['Node.js', 'Express.js', 'MongoDB', 'MySQL', 'REST APIs', 'Docker', 'Swagger'] },
  { role: 'Frontend Developer', need: ['HTML', 'CSS', 'JavaScript', 'React', 'Tailwind CSS', 'TypeScript'] }
];
export function careerFit(p) {
  const have = new Set(p.skills.flatMap((c) => c.items.map((i) => i.name)));
  return ROLES.map((r) => {
    const covered = r.need.filter((n) => have.has(n));
    return { role: r.role, score: Math.round((covered.length / r.need.length) * 100), covered, missing: r.need.filter((n) => !have.has(n)) };
  }).sort((a, b) => b.score - a.score);
}

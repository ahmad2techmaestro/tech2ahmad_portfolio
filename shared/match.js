// Job-description skill matcher. Evidence only where a project's evidence list supports the skill.
const esc = (s) => s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
const has = (text, term) => new RegExp(`(^|[^a-z0-9])${esc(term.toLowerCase())}($|[^a-z0-9])`).test(text);

export function matchJD(portfolio, jd) {
  const text = jd.toLowerCase();
  const matched = [], missing = [];
  for (const cat of portfolio.skills) for (const sk of cat.items) {
    const terms = [sk.name, ...(sk.aliases || [])];
    const hit = terms.some((t) => t && has(text, t));
    if (!hit) continue;
    const proj = portfolio.projects.filter((p) => p.evidence.includes(sk.name)).map((p) => p.name);
    matched.push({ skill: sk.name, category: cat.category, evidence: proj });
  }
  const seen = new Set();
  const uniq = matched.filter((m) => !seen.has(m.skill) && seen.add(m.skill));
  const total = uniq.length;
  const shown = uniq.filter((m) => m.evidence.length).length;
  return {
    matchedSkills: uniq,
    count: total,
    withProjectEvidence: shown,
    note: total
      ? `Found ${total} of my listed skills in this job description; ${shown} are backed by a project.`
      : 'No listed skills were detected in that text. Paste a fuller job description.',
    caveat: 'Keyword-based match against my listed skills only; it does not judge seniority or unlisted skills.'
  };
}

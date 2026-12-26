// Turns portfolio.json into small text chunks for retrieval. Placeholders are excluded
// so the assistant can never "know" facts that were never entered.
const real = (o) => o && !o.placeholder;

export function buildChunks(p) {
  const c = [];
  const add = (id, title, text) => text && c.push({ id, title, text });
  const pr = p.profile;
  add('profile', 'Profile', `${pr.name}. Based in ${pr.location.value}. ${pr.headline}. ${pr.summary} ${pr.about.join(' ')}`);
  const a = pr.availability;
  add('availability', 'Availability & location',
    `${a.status}. Based in ${pr.location.value}. Looking for ${a.roles} roles in the ${a.country} only.`);
  for (const s of p.skills) add(`skills-${s.category}`, `Skills: ${s.category}`, `${s.category} skills: ${s.items.map((i) => i.name).join(', ')}.`);
  for (const e of p.education.filter(real)) add('edu', 'Education', `${e.degree}, ${e.institution}, ${e.period}. ${e.details}. Coursework: ${(e.coursework || []).join(', ')}`);
  for (const e of p.experience.filter(real)) add('exp', 'Experience', `${e.role} at ${e.company} (${e.period}). ${e.bullets.join(' ')}`);
  for (const e of p.certifications.filter(real)) add('cert', 'Certification', `${e.name} by ${e.issuer}, ${e.date}`);
  for (const pj of p.projects) {
    const f = pj.features.map((x) => `${x.text} (${x.status})`).join('; ');
    add(`project-${pj.slug}`, `Project: ${pj.name}`,
      `${pj.name} — ${pj.tagline}. ${pj.summary} Stack: ${pj.stack.join(', ')}. Features: ${f}. Problem: ${pj.caseStudy.problem} Approach: ${pj.caseStudy.approach}` +
      (pj.agents ? ` Agents: ${pj.agents.map((g) => `${g.name} (${g.role})`).join('; ')}.` : ''));
  }
  for (const o of p.otherProjects || []) add(`other-${o.name}`, `Project: ${o.name}`, `${o.name}. ${o.points.join(' ')} Stack: ${o.stack.join(', ')}.`);
  for (const l of p.aiLab) add(`ai-${l.name}`, `AI Lab: ${l.name}`, `${l.name} [${l.status}]: ${l.description}`);
  const ct = p.contact;
  const lines = ['email', 'phone', 'whatsapp', 'github', 'linkedin', 'instagram'].filter((k) => real(ct[k])).map((k) => `${k}: ${ct[k].value}`);
  add('contact', 'Contact', lines.length ? lines.join('. ') : 'Contact details have not been added yet; use the contact form.');
  return c;
}

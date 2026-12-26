#!/usr/bin/env node
// Quick sanity check for content/portfolio.json — run before every deploy.
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const d = JSON.parse(fs.readFileSync(path.join(root, 'content/portfolio.json'), 'utf8'));
const skills = new Set(d.skills.flatMap((c) => c.items.map((i) => i.name))); let bad = 0, warn = 0;
const err = (m) => { console.log('✗ ' + m); bad++; }, wr = (m) => { console.log('! ' + m); warn++; };
const slugs = new Set();
for (const p of d.projects) {
  const t = `${p.name}${p.draft ? ' (draft)' : ''}`;
  if (slugs.has(p.slug)) err(`${t}: duplicate slug`); slugs.add(p.slug);
  for (const k of ['slug', 'name', 'tagline', 'summary', 'stack', 'features', 'links']) if (!p[k] || (Array.isArray(p[k]) && !p[k].length)) err(`${t}: missing ${k}`);
  if (p.cover && !fs.existsSync(path.join(root, 'client/public', p.cover))) err(`${t}: cover file ${p.cover} not found`);
  if (p.video && !fs.existsSync(path.join(root, 'client/public', p.video))) err(`${t}: video file ${p.video} not found`);
  for (const e of p.evidence || []) if (!skills.has(e)) wr(`${t}: evidence "${e}" is not in your skills list`);
  if (p.features?.some((f) => /^TODO/i.test(f.text))) err(`${t}: feature placeholder still says TODO`);
  if (p.draft) wr(`${t}: still a draft — hidden on the site`); else if (!p.caseStudy?.problem) wr(`${t}: case study is empty`);
}
console.log(`\n${d.projects.filter((p) => !p.draft).length} public / ${d.projects.length} total projects · ${bad} error(s), ${warn} warning(s)`); process.exit(bad ? 1 : 0);

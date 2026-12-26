#!/usr/bin/env node
// Add a project to the portfolio from a GitHub repo (or a local clone) in one command.
//   npm run add-project -- https://github.com/you/repo [--ai] [--featured] [--live https://...]
//   npm run add-project -- --local ../path/to/clone --repo https://github.com/you/repo --ai
// The entry is written as a DRAFT (hidden on the site, in the AI assistant and in MCP) so nothing
// unreviewed goes public. Edit it in content/portfolio.json, then delete the line  "draft": true.
import fs from 'node:fs'; import path from 'node:path'; import { execFileSync } from 'node:child_process'; import { fileURLToPath } from 'node:url';
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2); const flag = (n) => args.includes(n); const val = (n) => { const i = args.indexOf(n); return i > -1 ? args[i + 1] : undefined; };
const file = val('--file') || path.join(root, 'content/portfolio.json');
const local = val('--local'); let repoUrl = val('--repo') || args.find((a) => /^https?:\/\/github\.com\//.test(a));
const die = (m) => { console.error('✗ ' + m); process.exit(1); };
if (!repoUrl && !local) die('Usage: npm run add-project -- <github-url> [--ai] [--featured] [--live <url>]\n       npm run add-project -- --local <dir> --repo <github-url>');

let readme = '', description = '', langs = [], topics = [], name = '';
if (local) {
  const rp = ['README.md', 'readme.md'].map((f) => path.join(local, f)).find(fs.existsSync); readme = rp ? fs.readFileSync(rp, 'utf8') : '';
  if (!repoUrl) { try { repoUrl = execFileSync('git', ['-C', local, 'config', '--get', 'remote.origin.url']).toString().trim().replace(/\.git$/, ''); } catch { die('Pass --repo <github-url>'); } }
  name = path.basename(path.resolve(local));
} else {
  const m = repoUrl.match(/github\.com\/([^/]+)\/([^/#?]+)/); if (!m) die('Not a GitHub repo URL'); const [, o, r0] = m; const r = r0.replace(/\.git$/, '');
  const gh = async (p, raw) => { const res = await fetch('https://api.github.com' + p, { headers: { 'user-agent': 'portfolio-add-project', accept: raw ? 'application/vnd.github.raw' : 'application/vnd.github+json' } }); if (!res.ok) throw new Error(`${p} → HTTP ${res.status}`); return raw ? res.text() : res.json(); };
  try { const info = await gh(`/repos/${o}/${r}`); description = info.description || ''; topics = info.topics || []; name = info.name; langs = Object.keys(await gh(`/repos/${o}/${r}/languages`)); readme = await gh(`/repos/${o}/${r}/readme`, true).catch(() => ''); }
  catch (e) { die(`Could not read the repo (${e.message}). Private repo or offline? Clone it and use --local <dir> --repo <url>.`); }
}
repoUrl = repoUrl.replace(/\.git$/, '');
const data = JSON.parse(fs.readFileSync(file, 'utf8'));
const clean = (s) => s.replace(/\s+/g, ' ').replace(/<[^>]+>/g, '').replace(/\[([^\]]+)\]\([^)]*\)/g, '$1').replace(/[*_`]/g, '').trim();
const h1 = clean((readme.match(/^#\s+(.+)$/m) || [])[1] || '');
const pretty = (h1 && h1.length < 40 ? h1 : name).replace(/[-_]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
const slug = (name || pretty).toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
if (data.projects.some((p) => p.slug === slug)) die(`"${slug}" is already in the portfolio.`);
const paras = readme.split(/\n\s*\n/).map((p) => clean(p)).filter((p) => p.length > 50 && !/^[#|>!\-\d`]/.test(p));
const summary = (paras[0] || description || '').slice(0, 420);
const sec = readme.split(/^#{1,3}\s*.*features.*$/im)[1] || '';
const features = [...sec.split(/^#{1,3}\s/m)[0].matchAll(/^\s*[-*]\s+(.+)$/gm)].map((m) => clean(m[1])).filter(Boolean).slice(0, 8).map((text) => ({ text, status: 'implemented' }));
const known = new Set(data.skills.flatMap((c) => c.items.map((i) => i.name)));
const stack = [...new Set([...langs, ...topics.map((t) => t.replace(/-/g, ' '))])].slice(0, 10);
const text = (readme + ' ' + stack.join(' ')).toLowerCase();
const evidence = [...known].filter((s) => new RegExp(`(^|[^a-z0-9])${s.toLowerCase().replace(/[.+*?^${}()|[\]\\]/g, '\\$&')}($|[^a-z0-9])`).test(text));
const accent = '#' + [...slug].reduce((h, c) => (h * 33 + c.charCodeAt(0)) >>> 0, 5381).toString(16).padStart(6, '0').slice(-6);
const entry = {
  slug, name: pretty, category: flag('--ai') ? 'AI' : 'Full-stack', featured: flag('--featured'), year: new Date().getFullYear(), draft: true, accent,
  tagline: (description || summary.split('. ')[0]).slice(0, 90), summary, stack,
  links: { live: val('--live') ? { value: val('--live') } : { value: '', placeholder: true }, repo: { value: repoUrl } },
  features: features.length ? features : [{ text: 'TODO: list what is really built', status: 'implemented' }], evidence,
  caseStudy: { problem: '', approach: '', outcome: '', outcomePlaceholder: true }, architecture: [], cover: `/covers/${slug}.webp`, highlights: [],
};
data.projects.push(entry); fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n');
try { execFileSync('python3', [path.join(root, 'scripts/make-cover.py'), entry.name, entry.tagline || entry.name, accent, stack.join(','), path.join(root, 'client/public/covers', slug + '.webp')], { stdio: 'inherit' }); }
catch { console.log('(cover not generated — add client/public/covers/' + slug + '.webp yourself, or install Python + Pillow)'); }
console.log(`\n✓ Added "${entry.name}" as a DRAFT (hidden for now).\n  Next: open content/portfolio.json, find "slug": "${slug}", then\n   1. check summary / features / stack are TRUE   2. fill caseStudy, architecture, highlights, live link\n   3. delete the line  "draft": true   4. run  npm run check-content  then  npm run build\n  Auto-detected skills as evidence: ${evidence.join(', ') || 'none'}`);

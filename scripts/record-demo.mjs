#!/usr/bin/env node
// Records a short walkthrough video of a running project and wires it into content/portfolio.json.
//   npm run record-demo -- <slug> <url>
// Example: npm run record-demo -- raahigo https://raahigo.netlify.app
// Run it on your own machine, with the project running (localhost) or live. Needs: npx playwright install chromium. ffmpeg is optional (makes a smaller .mp4).
import fs from 'node:fs'; import path from 'node:path'; import { fileURLToPath } from 'node:url'; import { execFileSync } from 'node:child_process';
const [slug, url] = process.argv.slice(2);
if (!slug || !url) { console.error('Usage: npm run record-demo -- <slug> <url>'); process.exit(1); }
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const file = path.join(root, 'content/portfolio.json'), data = JSON.parse(fs.readFileSync(file, 'utf8')), proj = data.projects.find((p) => p.slug === slug);
if (!proj) { console.error(`No project with slug "${slug}". Slugs: ${data.projects.map((p) => p.slug).join(', ')}`); process.exit(1); }
const { chromium } = await import('playwright');
const out = path.join(root, 'client/public/videos'), tmp = path.join(out, '.tmp'); fs.mkdirSync(tmp, { recursive: true });
const browser = await chromium.launch(), ctx = await browser.newContext({ viewport: { width: 1280, height: 800 }, recordVideo: { dir: tmp, size: { width: 1280, height: 800 } } });
const page = await ctx.newPage(); await page.goto(url, { waitUntil: 'networkidle', timeout: 60000 }).catch(() => {}); await page.waitForTimeout(1800);
const H = await page.evaluate(() => document.documentElement.scrollHeight - innerHeight);
for (let y = 0; y <= Math.min(H, 4000); y += 40) { await page.mouse.wheel(0, 40); await page.waitForTimeout(28); }
await page.waitForTimeout(900); await page.evaluate(() => scrollTo({ top: 0, behavior: 'smooth' })); await page.waitForTimeout(1500);
const vid = await page.video().path(); await ctx.close(); await browser.close();
let final = `${slug}.webm`; fs.copyFileSync(vid, path.join(out, final));
try { execFileSync('ffmpeg', ['-y', '-v', 'error', '-i', vid, '-c:v', 'libx264', '-preset', 'veryfast', '-crf', '28', '-pix_fmt', 'yuv420p', '-an', '-movflags', '+faststart', path.join(out, `${slug}.mp4`)]); fs.rmSync(path.join(out, final)); final = `${slug}.mp4`; } catch { /* keep webm */ }
fs.rmSync(tmp, { recursive: true, force: true });
proj.video = `/videos/${final}`; fs.writeFileSync(file, JSON.stringify(data, null, 2) + '\n'); console.log(`Saved client/public/videos/${final} and set project.video`);

# Shah Ahmad Raza — AI-Powered MERN Portfolio

React + Vite + framer-motion (glass UI, 2D) · Express + MongoDB (optional) · LangGraph RAG assistant · MCP server · Swagger.

## Run
```bash
npm install
npm run dev        # web :5173, API :5000 (Swagger at /docs)
npm test           # API + agent tests
npm run build      # client/dist
npm run mcp        # MCP server over stdio (tools: get_projects, get_skills, ask_portfolio, match_job)
```
No keys needed: without `MONGODB_URI` messages are kept in memory; without `OPENAI_API_KEY` the assistant gives extractive answers from your content. The site also works with the API down (same logic runs in the browser).

## AI features (all run on `content/portfolio.json`; nothing can send email or apply to jobs)
Assistant (LangGraph guard→classify→retrieve→compose, real per-run trace, optional voice in/out) · Recruiter JD match · Resume optimizer (+ honest skill gaps, print to PDF) · Interview prep · Career fit · GitHub analyzer (public API only) · Project compare · Ops center (health + run metrics) · Terminal · Ctrl+K palette · MCP server (7 tools). Planned (labelled ROADMAP): Portfolio Content Agent with human approval.
Design: dark cinematic hero (giant name behind a cut-out portrait), scroll-driven big words, particles. Photos: `client/public/img/`.

## ✏️ Make it yours — edit ONE file: `content/portfolio.json`
Anything marked `"placeholder": true` shows an orange **TO BE ADDED** tag on the site and is hidden from the assistant. Fill in: email, phone, GitHub, LinkedIn, education, experience, certifications, timeline dates, project links and outcomes. Remove `placeholder` once real. Put your PDF at `client/public/resume.pdf`.
**Verify** each project's `features[].status` (`implemented` vs `roadmap`) and `evidence` — they were drafted from your brief and must match reality.

## Deploy
API → Render (`render.yaml`/Dockerfile) · Client → Netlify (`client/netlify.toml`, set `VITE_API_URL`) · or `docker compose up`.

## Security
helmet, CORS allowlist, rate limits, zod validation, 20kb body cap, prompt-injection guard, assistant has no write/email tools (read-only; no auto-applying or publishing).

## Demo videos for the project showcase

The Projects page plays a short recording on each tile when a project has a `video`. To record one from a running project (localhost or live):

```bash
npx playwright install chromium
npm run record-demo -- raahigo https://raahigo.netlify.app
```

It saves `client/public/videos/<slug>.mp4` (or `.webm` without ffmpeg) and sets `video` in `content/portfolio.json`. Tiles without a video show the cover image.

## Adding more projects

All projects live in `content/projects` section of `content/portfolio.json` — the UI, AI assistant, skills graph and MCP server all read from it, so nothing else needs editing.

```bash
npm run add-project -- https://github.com/you/your-repo --ai --featured --live https://your-app.com
# private repo / offline? clone it, then:
npm run add-project -- --local ../your-repo --repo https://github.com/you/your-repo --ai
```

The command reads the README + languages, writes a **draft** entry (hidden everywhere) and generates a cover. Then:

1. Open `content/portfolio.json`, find the new `slug`, and make sure the summary, features and stack are **true**; fill `caseStudy`, `architecture`, `highlights` and the live link.
2. Delete the `"draft": true` line to publish it. `"featured": true` shows it on the Overview page (first 3 featured).
3. `npm run check-content` to validate, then `npm run build`.

Real screenshots beat generated covers: drop a 1600×900 `client/public/covers/<slug>.webp` over the generated one.

## Contact form → email

By default the Send button opens the visitor's mail app (`mailto:`) with the message filled in. To get messages straight into your inbox, create a free form endpoint (e.g. Formspree), then build with:

```
VITE_CONTACT_ENDPOINT=https://formspree.io/f/xxxxxxxx
```

The form POSTs JSON `{name,email,message}` to it and falls back to `mailto:` if the request fails.

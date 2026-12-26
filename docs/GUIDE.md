# Maintainer guide

Details for editing and extending the portfolio.

## Make it yours: edit one file

All text, projects, links and numbers live in `content/portfolio.json`. Anything marked `"placeholder": true` shows a **TO BE ADDED** tag on the site and is hidden from the assistant. After editing run `npm run check-content`. Put the resume PDF at `client/public/resume.pdf`. Photos live in `client/public/img/`.

Check each project's `features[].status` (`implemented` vs `roadmap`) and `evidence`; they must match reality.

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

<div align="center">

# Shah Ahmad Raza: AI-Powered Portfolio

**A portfolio that answers questions about its own owner.**
React front end, Express API, a LangGraph-style RAG assistant and an MCP server, all reading one source of truth.

[**Live site → tech2ahmad.vercel.app**](https://tech2ahmad.vercel.app) · [API health](https://tech2ahmad-api.onrender.com/api/health) · [LinkedIn](https://www.linkedin.com/in/shah-ahmad-raza-62a72722b) · [GitHub](https://github.com/ahmad2techmaestro)

![React](https://img.shields.io/badge/React-18-149eca?logo=react&logoColor=white)
![Vite](https://img.shields.io/badge/Vite-646cff?logo=vite&logoColor=white)
![Node](https://img.shields.io/badge/Node-20+-3c873a?logo=nodedotjs&logoColor=white)
![Express](https://img.shields.io/badge/Express-000?logo=express&logoColor=white)
![MongoDB](https://img.shields.io/badge/MongoDB-optional-47a248?logo=mongodb&logoColor=white)
![MCP](https://img.shields.io/badge/MCP-server-5b5bd6)
![Tests](https://img.shields.io/badge/tests-14%20passing-2ea44f)

<img src="docs/screens/overview.jpg" alt="Portfolio overview page" width="900">

</div>

## About

I'm Shah Ahmad Raza, a Full Stack AI Developer based in **Abu Dhabi, UAE**, looking for Software Engineer, AI Engineer and Full Stack roles in the UAE. This repository is my portfolio, built as a product rather than a template: every project, skill and credential is stored once in [`content/portfolio.json`](content/portfolio.json), and the pages, the AI assistant, the skills graph and the MCP server all read from it.

## Highlights

- **Ahmad's AI assistant.** Answers questions from the portfolio content only, through a guard → classify → retrieve → compose pipeline with a real per-run trace. Optional voice in and out.
- **AI Lab with nine working tools.** Recruiter job-description match, resume optimizer with honest skill gaps, interview prep, career fit, GitHub analyzer (public API only), project compare, ops center and a terminal.
- **Skills graph.** Official technology logos linked to the projects that use them. Select a skill to trace the connections.
- **Works without a backend.** Each AI feature calls the API when it is reachable and otherwise runs the same shared logic in the browser, so the live site never depends on a sleeping server.
- **MCP server.** `npm run mcp` exposes the portfolio to MCP clients through seven tools (projects, skills, ask, job match and more).
- **Mobile first.** Tuned for phones: sliding bottom navigation, full-screen assistant sheet, no horizontal overflow at 360 px and up.
- **Safe by design.** The assistant is read-only. It cannot send email, apply to jobs or publish anything.

## Screens

<img src="docs/screens/desktop-grid.jpg" alt="About, Projects, Skills, AI Lab, assistant and Experience pages" width="900">

<img src="docs/screens/mobile.jpg" alt="Mobile views: overview, about, skills, contact and the AI assistant" width="900">

## Architecture

```mermaid
flowchart LR
  C[content/portfolio.json] --> S[shared: chunks, BM25 retrieval, agents]
  S --> W[React client: in-browser fallback]
  S --> A[Express API]
  A --> G[guard]
  G --> K[classify]
  K --> R[retrieve]
  R --> P[compose]
  A --> M[MCP server, 7 tools]
  W -- tries API first --> A
```

`shared/` holds the retrieval and agent logic used by both the browser and the server, so answers are the same whether the API is up or down. With an `OPENAI_API_KEY` the compose step can use an LLM; without one it composes extractive answers from the retrieved content.

## Tech stack

| Area | Tools |
|---|---|
| Client | React 18, Vite, framer-motion, hash routing, Fraunces and Geist fonts |
| Server | Node.js 20+, Express, zod, helmet, rate limiting, Swagger at `/docs` |
| AI | BM25 retrieval, LangGraph-style pipeline, MCP, optional OpenAI |
| Data | `content/portfolio.json`; MongoDB is optional (messages stay in memory without it) |
| Quality | Node test runner (14 tests), content validator, GitHub Actions CI |
| Hosting | Client on Vercel, API on Render (Docker) |

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
npm run dev          # web http://localhost:5173, API http://localhost:5000
npm test             # API and agent tests
npm run check-content
npm run build        # client/dist
npm run mcp          # MCP server over stdio
```

No keys are needed. Optional environment variables (see [`.env.example`](.env.example)):

| Variable | Purpose |
|---|---|
| `OPENAI_API_KEY` | LLM-written answers instead of extractive ones |
| `MONGODB_URI` | Persist contact messages |
| `CLIENT_ORIGIN` | Allowed web origin for CORS (set to the deployed site) |
| `VITE_API_URL` | Client build: base URL of the deployed API |
| `VITE_CONTACT_ENDPOINT` | Client build: form endpoint for the contact form |

## Deployment

- **Client → Vercel.** Import the repo with the root directory unchanged. [`vercel.json`](vercel.json) sets the build (`npm run build`) and output (`client/dist`). Optionally set `VITE_API_URL` to the API URL.
- **API → Render.** Create a Docker web service from this repo ([`render.yaml`](render.yaml), [`Dockerfile`](Dockerfile)) and set `CLIENT_ORIGIN` to the Vercel URL. On the free plan the server sleeps when idle; the client waits 6 seconds and then falls back to the in-browser logic.
- **Or** run both with `docker compose up`.

## Project structure

```
client/    React app (views, components, theme, public assets)
server/    Express API, agent pipeline, MCP server, tests
shared/    Retrieval, chunking and agent logic used by client and server
content/   portfolio.json, the single source of truth
scripts/   add-project, check-content, record-demo
docs/      screenshots and the maintainer guide
```

Editing content, adding projects and recording demo videos are covered in the [maintainer guide](docs/GUIDE.md).

## Security

helmet, a CORS allowlist, rate limits, zod validation, a 20 kB body cap and a prompt-injection guard. The assistant has no write or email tools. No secrets are committed; `.env` files are ignored.

## Credits

Technology logos come from [Simple Icons](https://simpleicons.org) (CC0); trademarks belong to their owners. See [`CREDITS.md`](CREDITS.md).

## License

MIT. The personal content (text, photos, resume) belongs to Shah Ahmad Raza and is not part of the license.

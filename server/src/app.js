import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import swaggerUi from 'swagger-ui-express';
import { z } from 'zod';
import { config } from './config.js';
import { portfolio, saveMessage, dbEnabled } from './store.js';
import { ask } from './agent/graph.js';
import { matchJD } from '../../shared/match.js';
import { optimizeResume, interviewQuestions, careerFit } from '../../shared/agents.js';
import { snapshot } from './metrics.js';
import { openapi } from './openapi.js';

export function createApp() {
  const app = express();
  app.use(helmet({ contentSecurityPolicy: false }));
  app.use(cors({ origin: config.clientOrigin }));
  app.use(express.json({ limit: '20kb' }));
  const limiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false });
  const strict = rateLimit({ windowMs: 60_000, limit: 5, standardHeaders: true, legacyHeaders: false });
  app.use('/api', limiter);
  app.use('/docs', swaggerUi.serve, swaggerUi.setup(openapi));

  const parse = (schema) => (req, res, next) => {
    const r = schema.safeParse(req.body);
    if (!r.success) return res.status(400).json({ error: 'Invalid input', issues: r.error.issues.map((i) => i.message) });
    req.data = r.data; next();
  };

  app.get('/api/health', (_q, res) => res.json({ ok: true, db: dbEnabled(), llm: !!config.openaiKey }));
  app.get('/api/portfolio', (_q, res) => res.json(portfolio));
  app.post('/api/ask', parse(z.object({ question: z.string().trim().min(2).max(500) })), async (req, res, next) => {
    try { res.json(await ask(req.data.question)); } catch (e) { next(e); }
  });
  app.post('/api/match', parse(z.object({ jd: z.string().trim().min(10).max(8000) })), (req, res) => res.json(matchJD(portfolio, req.data.jd)));
  app.get('/api/metrics', (_q, res) => res.json(snapshot()));
  app.post('/api/optimize', parse(z.object({ jd: z.string().trim().min(10).max(8000) })), (req, res) => res.json(optimizeResume(portfolio, req.data.jd)));
  app.get('/api/interview', (req, res) => res.json(interviewQuestions(portfolio, Math.min(Number(req.query.n) || 6, 12), Number(req.query.seed) || 0)));
  app.get('/api/career', (_q, res) => res.json(careerFit(portfolio)));
  app.post('/api/contact', strict, parse(z.object({
    name: z.string().trim().min(1).max(100), email: z.string().trim().email().max(200), message: z.string().trim().min(5).max(2000)
  })), async (req, res, next) => {
    try { await saveMessage(req.data); res.status(201).json({ ok: true }); } catch (e) { next(e); }
  });

  app.use((_q, res) => res.status(404).json({ error: 'Not found' }));
  app.use((err, _q, res, _n) => { console.error(err); res.status(500).json({ error: 'Server error' }); });
  return app;
}

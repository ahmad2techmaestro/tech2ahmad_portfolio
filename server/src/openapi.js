const j = (d) => ({ content: { 'application/json': { schema: { type: 'object', description: d } } } });
export const openapi = {
  openapi: '3.0.3',
  info: { title: 'Shah Portfolio API', version: '1.0.0', description: 'Portfolio content, RAG assistant, JD matcher and contact form.' },
  paths: {
    '/api/health': { get: { summary: 'Health check', responses: { 200: j('ok') } } },
    '/api/portfolio': { get: { summary: 'Full portfolio content', responses: { 200: j('portfolio.json') } } },
    '/api/ask': { post: { summary: 'Ask the RAG assistant', requestBody: { required: true, ...j('{ question: string }') }, responses: { 200: j('{ answer, sources, mode }'), 400: j('validation error') } } },
    '/api/match': { post: { summary: 'Match a job description to skills', requestBody: { required: true, ...j('{ jd: string }') }, responses: { 200: j('match report') } } },
    '/api/metrics': { get: { summary: 'Agent evaluation counters (runs, latency, tool calls, tokens)', responses: { 200: j('metrics') } } },
    '/api/optimize': { post: { summary: 'Resume optimizer: tailor emphasis to a job description', requestBody: { required: true, ...j('{ jd }') }, responses: { 200: j('suggestions') } } },
    '/api/interview': { get: { summary: 'Interview practice questions from my projects', responses: { 200: j('questions') } } },
    '/api/career': { get: { summary: 'Role-fit scores from listed skills', responses: { 200: j('roles') } } },
    '/api/contact': { post: { summary: 'Send a contact message (stored, never emailed automatically)', requestBody: { required: true, ...j('{ name, email, message }') }, responses: { 201: j('saved'), 400: j('validation error') } } }
  }
};

// MCP server (stdio): exposes portfolio tools to any MCP client (e.g. Claude Desktop).
import { McpServer } from '@modelcontextprotocol/sdk/server/mcp.js';
import { StdioServerTransport } from '@modelcontextprotocol/sdk/server/stdio.js';
import { z } from 'zod';
import { portfolio } from './store.js';
import { ask } from './agent/graph.js';
import { matchJD } from '../../shared/match.js';
import { optimizeResume, interviewQuestions, careerFit } from '../../shared/agents.js';

const server = new McpServer({ name: 'shah-portfolio', version: '1.0.0' });
const text = (t) => ({ content: [{ type: 'text', text: typeof t === 'string' ? t : JSON.stringify(t, null, 2) }] });
server.tool('get_projects', 'List projects with features and status', {}, async () => text(portfolio.projects));
server.tool('get_skills', 'List skills by category', {}, async () => text(portfolio.skills));
server.tool('ask_portfolio', 'Ask a question answered from portfolio content', { question: z.string().max(500) }, async ({ question }) => text(await ask(question)));
server.tool('match_job', 'Match a job description against listed skills', { jd: z.string().max(8000) }, async ({ jd }) => text(matchJD(portfolio, jd)));
server.tool('optimize_resume', 'Suggest resume emphasis for a job description (human review required)', { jd: z.string().max(8000) }, async ({ jd }) => text(optimizeResume(portfolio, jd)));
server.tool('interview_questions', 'Practice interview questions from the projects', { n: z.number().int().min(1).max(12).default(6) }, async ({ n }) => text(interviewQuestions(portfolio, n)));
server.tool('career_fit', 'Role-fit scores from listed skills', {}, async () => text(careerFit(portfolio)));
await server.connect(new StdioServerTransport());

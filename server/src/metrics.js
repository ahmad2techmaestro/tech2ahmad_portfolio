// In-memory agent evaluation counters (reset on restart). Honest: tokens only counted when an LLM was used.
const m = { runs: 0, ok: 0, blocked: 0, noAnswer: 0, failed: 0, totalMs: 0, toolCalls: 0, llmRuns: 0, tokens: 0, since: new Date().toISOString() };
export function record(r) {
  m.runs++; m.totalMs += r.ms; m.toolCalls += r.toolCalls || 0;
  if (r.failed) m.failed++; else if (r.blocked) m.blocked++; else if (r.noAnswer) m.noAnswer++; else m.ok++;
  if (r.tokens) { m.llmRuns++; m.tokens += r.tokens; }
}
export const snapshot = () => ({ ...m, avgMs: m.runs ? Math.round(m.totalMs / m.runs) : 0, tokensNote: m.llmRuns ? 'Counted from LLM usage' : 'No LLM calls yet (offline mode uses no tokens)' });

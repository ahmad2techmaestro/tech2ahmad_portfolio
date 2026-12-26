// Tiny dependency-free BM25 retriever (runs on server and in the browser as fallback).
const STOP = new Set('a an the is are of to in and or for on with at by from as it this that be do does did what who how about me my your you i tell can'.split(' '));
export const tokenize = (s) => (s.toLowerCase().match(/[a-z0-9.+#]+/g) || []).filter((t) => !STOP.has(t));

export function buildIndex(chunks) {
  const docs = chunks.map((c) => tokenize(`${c.title} ${c.text}`));
  const df = new Map();
  docs.forEach((d) => new Set(d).forEach((t) => df.set(t, (df.get(t) || 0) + 1)));
  const avg = docs.reduce((s, d) => s + d.length, 0) / (docs.length || 1);
  return { chunks, docs, df, avg, n: docs.length };
}

export function search(index, query, k = 3) {
  const q = tokenize(query), k1 = 1.4, b = 0.75;
  const scored = index.docs.map((d, i) => {
    const tf = new Map();
    d.forEach((t) => tf.set(t, (tf.get(t) || 0) + 1));
    let score = 0;
    for (const t of q) {
      const f = tf.get(t); if (!f) continue;
      const idf = Math.log(1 + (index.n - index.df.get(t) + 0.5) / (index.df.get(t) + 0.5));
      score += idf * ((f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.length) / index.avg)));
    }
    return { chunk: index.chunks[i], score };
  });
  return scored.filter((s) => s.score > 0).sort((a, b) => b.score - a.score).slice(0, k);
}

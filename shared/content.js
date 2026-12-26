// Single place that decides which projects are public. Entries marked `"draft": true`
// (what `npm run add-project` creates) are hidden everywhere — UI, AI assistant, MCP — until reviewed.
export const publish = (raw) => ({ ...raw, projects: raw.projects.filter((p) => !p.draft) });

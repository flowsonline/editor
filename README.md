# FLOWS Social Studio — Vercel bundle

Two builds are provided (identical except for the ENV var name the serverless routes read):
- **OPENAI build** → expects `OPENAI_API_KEY`
- **ALPHA build**   → expects `ALPHA_AI_FLOWS`  (your universal key alias)

Deploy to Vercel and set the corresponding env var in Project Settings → Environment Variables.

## Files
- `/public/studio.html`   — iframe #1 (Studio)
- `/public/gallery.html`  — iframe #2 (Templates Gallery)
- `/public/theme.css`     — shared theme (keeps identical palette)
- `/api/edit.js`          — image generate/edit (supports optional mask)
- `/api/mask.js`          — builds a rectangular mask server-side (from normalized coords)
- `/api/agent.js`         — Orion agent: decides client actions or produces prompts (JSON)
- `/vercel.json`          — routes static + api

## Local dev
Use any static server for `/public` and a Node 18 runtime for the API routes.
On Vercel this is automatic.

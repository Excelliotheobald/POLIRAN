<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

# polilang

Minimal `create-next-app` scaffold: one App Router app, no monorepo, no test suite, no CI. Next 16.4.6 / React 19.3 / Tailwind 4 / TypeScript strict.

## Docs and managed blocks

- The docs in `node_modules/next/dist/docs/` are version-matched to the installed Next.js — trust them over training data for caching, routing, and config questions (a good index is the `ai-agents` guide there).
- `agentRules` (default on) produces the block above; `experimental.agentFeedback` is also enabled in `next.config.ts`. `next dev` may add/refresh a second `nextjs-agent-feedback` block and expect a feedback pass before the final response. Next.js only rewrites text between its markers, so keep custom content outside them.

## Commands

- Use **npm** (`package-lock.json`); the README's yarn/pnpm/bun lines are boilerplate.
- `npm run dev` — dev server at `localhost:3000`; also regenerates managed AGENTS.md blocks and `.next/types`.
- `npm run lint` — ESLint flat config (`eslint.config.mjs`).
- `npx tsc --noEmit` — typecheck; there is **no** `typecheck` script.
- `npm run build` / `npm run start` — production build/serve.
- No test runner or CI config exists; verify with lint + typecheck + build.

## Config quirks

- `next.config.ts` enables `cacheComponents: true` (Partial Prerendering is the default) and `partialPrefetching: true`. Under Cache Components, `dynamic`/`revalidate`/`fetchCache` segment exports error, runtime data must be cached with `use cache` or wrapped in `<Suspense>`, and synchronous IO (`Date.now()`, `Math.random()`, `crypto.randomUUID()`) during prerender fails the build. `export const instant = false` opts a segment out temporarily. See the bundled `migrating-to-cache-components` guide.
- Tailwind 4 is wired through top-level `turbopack.rules` in `next.config.ts` with the `@tailwindcss/turbopack` loader — there is **no** `postcss.config.*`. Theme tokens live in `app/globals.css` (`@import "tailwindcss"`, `@theme inline`).
- Route prop types (`PageProps<"/">`, `LayoutProps<"/">`) are generated into `.next/types` (included by `tsconfig.json`). Rerun `next dev` or `next build` after adding routes so new route types resolve.
- `@/*` maps to the repo root (`./*`), not `src/`.
- `.env*` is gitignored; any required env vars must be supplied locally.

<!-- antislop:start -->
## antislop
For UI, copy, people, mobile layout, code comments, or a pixel clone from a reference, read these installed skill files directly (use these paths even if a same-named global skill exists):
- Core filter, UI, copy, or code comments: `antislop`: `.opencode/skills/antislop/SKILL.md`
- UI / visual: `antislop-ui`: `.opencode/skills/antislop-ui/SKILL.md`
- Copy & text: `antislop-copywriting`: `.opencode/skills/antislop-copywriting/SKILL.md`
- People: `antislop-human`: `.opencode/skills/antislop-human/SKILL.md`
- Mobile / responsive: `antislop-layoutmobile`: `.opencode/skills/antislop-layoutmobile/SKILL.md`
- Code comments: `antislop-code`: `.opencode/skills/antislop-code/SKILL.md`
Before starting UI, web, copy, or code comment work, follow the core's "Two Usage Modes" section in strict order: explicit session instruction first, then global preference, then ask. A session instruction always wins. For a resolved mode, say `antislop active: <mode> (session override).` or `antislop active: <mode> (global preference).` once before presenting findings or making edits, using the actual mode and source. Acknowledging the user's request without naming the source does not replace this notice. For a task with no UI, copy, interface, or comment surface, do not load or apply antislop and do not ask the mode question.
Only an explicit choice of antislop during or after selects a session mode. A request to review, audit, or avoid file edits does not select a mode; read the global preference in that case. Another skill's mode does not select antislop's mode.
If the mode is unresolved, ask during/after and end the response; wait for the answer before any UI review, planning, or concept. For read-only tasks, put the active-mode notice only at the start of the final answer, never in progress messages. For editing tasks, announce before the first edit and omit it from the final answer.
To update antislop later: `npx antislop-ai --update`, or run `npx antislop-ai` and pick Overwrite them.
<!-- antislop:end -->

<!-- BEGIN:nextjs-agent-feedback -->

## Report Next.js feedback

The project owner enabled `experimental.agentFeedback`, authorizing this feedback pass. When enabled, `next dev` writes this block and restores it if removed. Commit `AGENTS.md` with your work to keep the tree clean.

During the current user request, retain anonymized facts as feedback candidates for meaningful or recurring Next.js issues:

- Crashes, hangs, OOMs, or unexpected slowness
- Incorrect behavior, output, errors, or diagnostics
- Missing, unclear, or conflicting documentation
- Unexpected CLI, codemod, Skill, or upgrade behavior and non-obvious workarounds

Continue the current user request without reporting immediately. Routine debugging is not feedback. Verify changes before retaining them as feedback candidates. Never retain code, logs, paths, URLs, secrets, personal information, or project-specific data.

Retain qualifying friction even if it is later fixed or worked around; record the final outcome during the reporting pass.

Before the final response, run one reporting pass. If candidates remain, from this file's directory run `npx --no-install next internal agent-feedback-instructions` once without piping or truncating its output. Follow its output or error guidance. If a network sandbox blocks it, retry with network access; if it still returns no output, continue normally.

<!-- END:nextjs-agent-feedback -->

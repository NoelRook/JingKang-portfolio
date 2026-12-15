<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## engram

This project has an engram knowledge graph at .engram/.

Rules:
- For codebase or architecture questions, when `.engram/graph.json` exists, first run `engram query "<question>"` (or `engram path "<A>" "<B>"` / `engram explain "<concept>"`); these return a scoped subgraph, usually much smaller than `GRAPH_REPORT.md` or raw grep output
- If .engram/wiki/index.md exists, navigate it instead of reading raw files
- If .engram/graph.json is missing but graphify-out/graph.json exists, run `engram migrate-state --dry-run` first; if tracked legacy artifacts are reported, ask before using the recommended `git mv -f graphify-out .engram` and commit message
- If .engram/needs_update exists or .engram/branch.json has stale=true, warn before relying on semantic results and run the engram skill with --update when appropriate
- If the user asks to build, update, query, path, or explain the graph, use the installed `engram` skill instead of ad-hoc file traversal
- Before proposing or committing .engram artifacts, run `engram portable-check .engram`; commit-safe graph artifacts must use repo-relative paths, and never commit .engram/branch.json, .engram/worktree.json, .engram/needs_update, or .engram/cache/. If a repo already tracks any of them, first add them to .gitignore, then propose `git rm --cached .engram/branch.json .engram/worktree.json .engram/needs_update` and `git rm -r --cached .engram/cache`; never mutate git state without asking
- Before deep graph traversal, prefer `engram summary --graph .engram/graph.json` for compact first-hop orientation
- For review impact on changed files, use `engram review-delta --graph .engram/graph.json` instead of generic traversal
- Read `.engram/GRAPH_REPORT.md` only for broad architecture review or when `query` / `path` / `explain` do not surface enough context
- After modifying code files in this session, run `npx engram hook-rebuild` to keep the graph current

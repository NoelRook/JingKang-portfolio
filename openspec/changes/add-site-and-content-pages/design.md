# Design

## Context

The repository holds only a README and OpenSpec files. See proposal.md for motivation. Later changes add a 3D room that reads the same content.

## Goals / Non-Goals

**Goals:** one source of content for pages now and the room later; pages built ahead of time.

**Non-Goals:** any 3D code; an online content editor; a custom domain.

## Decisions

- **Next.js App Router, TypeScript, Tailwind CSS, npm.** Owner's choices. Next.js pre-builds case study pages with their own preview metadata; Vite would need extra work for that.
- **Content lives in `content/`.** `content/projects/<slug>.md` for projects; the file name is the URL (`/projects/<slug>`). About, skills and experience, and contacts are also Markdown or plain data files there, so editing text never means editing components.
- **Project fields are front matter**, checked at build time by one reader module. Problem, approach and result are sections of the Markdown body.
- **Display order** comes from an optional `order` number, then title.
- **`/` redirects to `/text` temporarily.** `add-explorable-room` replaces `/` with the room. The redirect must be a temporary one so browsers do not cache it.
- **Vercel Git integration** deploys on push. **Vercel Web Analytics** provides visit counts.
- **Tests:** Vitest for the content reader; Playwright for "pages load and links work".

## Risks / Trade-offs

- [Room photos in the project root could be committed, exposing the owner's home] → move them out before the first commit.
- [Scaffolding tool overwrites existing files] → keep `openspec/`, `.agents/`, `.claude/` and `README.md` intact.
- [Real content not ready] → build with clearly marked sample content and replace it before sharing the link.

## Migration Plan

First deployment. Roll back by promoting an earlier deployment in Vercel.

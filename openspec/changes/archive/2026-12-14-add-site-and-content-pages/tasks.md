# Tasks

## 1. Project setup

- [x] 1.1 Move the room photos out of the project folder; verify `git status` lists no photos
- [x] 1.2 Scaffold Next.js (App Router, TypeScript, Tailwind CSS, npm) keeping existing files; verify `npm run dev` serves a page and `openspec/` is unchanged
- [x] 1.3 Add Vitest and Playwright with npm scripts; verify both run and report success
- [x] 1.4 Document run, build and test commands in README.md; verify each works as written

## 2. Project content

- [x] 2.1 Build the reader for `content/projects/*.md` with field checks and ordering; verify unit tests cover a valid file, a missing field, no links and order
- [x] 2.2 Add two marked sample projects; verify the build succeeds with them
- [x] 2.3 Document how to add a project in README.md; verify by adding one using only those steps

## 3. Pages

- [x] 3.1 Build case study pages with per-page preview metadata and a not-found page; verify browser tests for a direct visit, an unknown address and the metadata
- [x] 3.2 Build `/text` with projects, About, skills and experience, resume and contacts; verify a browser test finds each section and follows each internal link
- [x] 3.3 Redirect `/` to `/text` temporarily; verify a browser test
- [x] 3.4 Check keyboard and screen reader use on `/text` and a case study; verify every link is reachable by Tab with visible focus and headings read in order

## 4. Deployment

- [x] 4.1 Owner pushes to GitHub and connects the repository to Vercel; verify a push produces a live deployment
- [x] 4.2 Enable Vercel Web Analytics; verify a visit to the live site appears in the dashboard

## 5. Real content

- [x] 5.1 Owner replaces sample content with real projects, cover art, About, skills, resume PDF and contact links; verify no sample text remains and each link opens the right destination
- [x] 5.2 Paste a live case study URL into a chat app; verify the preview shows the right title, summary and image

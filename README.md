# JingKang-portfolio

A portfolio site built with Next.js, TypeScript and Tailwind CSS.

## Run, build and test

You need Node.js 22 or later.

```sh
npm install                         # once, after cloning
npx playwright install chromium     # once, for the browser tests
npm run dev                         # local site at http://localhost:3000
npm run build                       # production build
npm start                           # serve the production build
npm test                            # unit tests
npm run test:e2e                    # browser tests (builds the site first, uses port 3100)
npm run lint
npm run typecheck
```

## Add a project

1. Put a cover image in `public/projects/`, as `.png` or `.jpg`. 1200 x 630 pixels suits link previews.
2. Create `content/projects/my-project.md`. The file name becomes the address, `/projects/my-project`, so use only lowercase letters, numbers and hyphens.
3. Fill it in:

```md
---
title: My project
summary: One sentence, also used in link previews.
stack: [TypeScript, React]
cover: /projects/my-project.png
role: What you did
---

## Problem

What needed solving.

## Approach

How you tackled it.

## Result

What came out of it.
```

4. Run `npm run build`. If something is missing, the error names the file and the item.
5. Commit and push to publish.

Everything shown above is required. These lines are optional, between the `---` marks:

| Line | Purpose |
|---|---|
| `demo: https://...` | Link to a live demo |
| `repo: https://...` | Link to the code |
| `order: 1` | Lower numbers list first; projects without one follow, by title |
| `coverAlt: ...` | Describes the image for screen reader users |

Inside a section, use `###` for subheadings. The only `##` headings allowed are the three above.

## Edit other content

| To change | Edit |
|---|---|
| Name, tagline, About | `content/about.md` |
| Skills and experience | `content/skills.md` |
| Email, LinkedIn, GitHub | `content/contact.md` (only the lines between `---` are shown) |
| Resume | replace `public/resume.pdf` |

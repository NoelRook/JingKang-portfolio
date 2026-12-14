# Proposal

## Why

The portfolio has no site yet. This first change puts a working, shareable text portfolio online (goals: get hired or interns, keep a record of work) and sets up the content the 3D room will later read.

## What Changes

- Create a Next.js, TypeScript and Tailwind CSS app, deployed on Vercel at a free `vercel.app` address.
- Projects are written as one Markdown file each; pushing to the repository publishes them.
- Each project gets a case study page with its own URL, title and link preview.
- A plain "text version" page lists projects, About, skills and experience, resume and contact links (email, LinkedIn, GitHub).
- Visit counts are collected.

Out of scope: the 3D room, sounds, easter eggs.

## Capabilities

### New Capabilities
- `project-content`: how projects are authored and what a project must contain
- `case-study-pages`: one page per project
- `text-version`: the non-3D page holding all portfolio information
- `visit-analytics`: knowing whether people visit

### Modified Capabilities

None.

## Impact

New application code in an empty repository. New dependencies (Next.js, React, Tailwind CSS, a Markdown reader, test tools). Needs a GitHub repository and a Vercel account, both set up by the owner.

The owner supplies project write-ups, cover art, About text, skills and experience, the resume PDF and contact details.

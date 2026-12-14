---
title: Radius
summary: A delivery pipeline that lets AI agents ship to production, with a budget that decides how far they can go and an automatic rollback when they go too far.
stack: [Python, FastAPI, GitLab CI/CD, GitHub Actions, pytest]
cover: /projects/radius.png
coverAlt: Cover for Radius, showing rings spreading from a centre point with one ring marked as the limit
role: Creator. Built for the GitLab Transcend 2026 hackathon
repo: https://github.com/NoelRook/radius
order: 1
---

## Problem

AI agents can already write code, but teams rarely trust them enough to let them merge and deploy it. A person ends up being the merge button. Removing that person safely means having limits the agent cannot talk its way around, and a way back when production disagrees with the tests.

## Approach

One person creates a work item. From there, agents plan the change, open a merge request, and take it through a nine-stage pipeline.

- **A contract instead of a prompt.** The limits live in a versioned `autonomy.yaml` file: change size, freeze windows, error rate, latency and spending. A deterministic policy check enforces them in the pipeline, and the agents read the same file, so the two cannot drift apart.
- **A canary before promotion.** Each release runs beside the previous version and is measured against the budgets.
- **Automatic rollback.** If a budget is broken, the pipeline stops the new version, restores the old one and confirms it through a health check.
- **Evidence for every decision**, saved as a report that a person can read quickly.

## Result

In a full end-to-end run with a fault injected on purpose, 53.3% of canary requests failed. The policy refused the release, and the previous version was restored and verified automatically. A healthy release went through the same loop and was promoted.

The policy is covered by 16 automated tests that run on every push. It is a reference implementation for a single service, and its "production" is a process on the pipeline's runner, not a cluster.

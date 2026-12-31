# AGENTS.md

Read `instructions.md` before any work in this repo; it is the source of truth for contributors and AI tools.
If anything here conflicts with it, `instructions.md` wins.

Before any UI work, read DESIGN.md and apply the web-interface-guidelines and make-interfaces-feel-better skills; note both in the PR body.

## After a work item ships: roadmap and deploy log

Follow this checklist whenever a work item (feature, bug fix or audit finding) is built, merged or deployed, so the records stay current for the next agent.

- [ ] **Roadmap entry with a status.** Every work item has an entry in `ROADMAP.md` with a status, added in the same PR or before work starts. Keep that status current as the item moves: planned, in progress, in review, then done. `ROADMAP.md` has no separate legend; its sections are the statuses: `## In progress`, `## Planned / backlog`, `## Shipped` and `## Decided against`. Mark "in review" or "merged, not deployed" inline on the entry, as existing entries do.
- [ ] **Mark completed items Done in the feature PR.** When a feature PR completes a work item, mark that item **Done** directly in that PR's `ROADMAP.md` (move its entry to `## Shipped`, which is this roadmap's Done), instead of leaving it as "in review, this PR" for a second PR to change later. Merging the feature PR then syncs the item to Done on Plane. Mike: "just go ahead and create a PR to update all the projects now" (Dec 19, 2026, relayed by Product Lead).
- [ ] **Update `docs/DEPLOY.md` after a deploy.** SF Curb Watch is Cloudflare Pages by direct upload (no Git integration). Once an item is merged and deployed with Mike's OK, record in the `sf-sweep` Pages row of the "What already exists" table in `docs/DEPLOY.md`:
  - the production deployment ID,
  - the commit SHA that was deployed,
  - the date and time in PT,
  - the rollback deployment ID and its commit,
  - Mike's approval for that deploy, quoted word for word.
- [ ] **Record the deploy in `ROADMAP.md`.** On the item's entry under `## Shipped`, add the PR number, the commit and the Pages deployment ID (and the rollback target), as the existing entries do.
- [ ] **Worker deploys are separate.** A `sf-sweep-alerts` or reports Worker deploy also needs its own OK from Mike; log it the same way when it happens.
- [ ] **Fold deploy-log updates into the next regular PR.** Do not open a standalone deploy-log PR right after every deploy. Put the `docs/DEPLOY.md` update and the `ROADMAP.md` deploy details for a production deploy into the next regular PR (feature, fix or docs) instead. Never open a second follow-up PR just to flip statuses or log a deploy. The same Dec 19, 2026 decision from Mike applies.
- [ ] **Only record what is live.** Never mark something deployed unless it is actually live in production. A merge is not a deploy here: never deploy just because a PR merged. Every deploy needs Mike's own OK, and one OK covers one deploy.
- [ ] **Follow the structure and status legend in `ROADMAP.md`.** Move the item's entry between the existing sections (`## In progress`, `## Planned / backlog`, `## Shipped`, `## Decided against`) and add deploy details to that entry. Do not add duplicate sections.

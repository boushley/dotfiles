---
name: project-docs
description: >-
  Aaron's standard for how a project repo's docs are laid out and kept current:
  README, VISION, CONTEXT, AGENTS, architecture, runbook, ADRs, proposals, and
  archive. Use when setting up a repo, deciding where something should be
  written down, adding, moving, or archiving docs, writing a vision, proposal,
  or ADR, or checking whether docs still match the code.
---

# Project Docs

Every project keeps its docs in the same places, so Aaron, agents, and Command and Control can find them. Aim for just enough to be useful.

This applies to Aaron's own projects. In shared or work repos, follow the conventions already there.

## Layout

| File | Answers | Needed |
| --- | --- | --- |
| `README.md` | What is this, and where is everything? | Always |
| `VISION.md` | Why does it exist, what is success, what is it not? | Always |
| `AGENTS.md` | What must an agent know before working here? | Always |
| `CONTEXT.md` | What do our words mean? | When terms need agreeing |
| `docs/architecture.md` | How does it work today? | When the code doesn't make it obvious |
| `docs/runbook.md` | How do I deploy, configure, and recover it? | When it runs somewhere |
| `docs/adr/` | Why did we choose this? | Rarely |
| `docs/proposals/` | What are we considering or building? | While work is open |
| `docs/archive/` | What is finished, rejected, or superseded? | Once something is |
| `docs/research/` | What did we learn that was expensive to find out? | Optional |

Use these exact names. Command and Control reads them from the default branch to build each project's page.

Don't create empty files or folders to fill out the table.

## What goes in each

### VISION.md

About one screen: why the project exists, what it should be, what success looks like, and what it is not. Leave out roadmap, status, and technical design, so it rarely needs to change.

The vision is Aaron's. Suggest changes, but edit it only with his approval. If a project has no vision, interview him and draft from his answers. Don't invent goals from the code.

### README.md

A short description, a table of where to find things, and the few commands needed to run the project. Settings and deployment go in the runbook.

### AGENTS.md

Rules and gotchas an agent can't work out from the code. Link to the other docs instead of repeating them. Include this line so every agent finds the standard:

> Docs follow the `project-docs` skill.

### CONTEXT.md

Definitions of the project's own terms, including words to avoid. No implementation detail.

### docs/architecture.md and docs/runbook.md

Both describe the present, not history or plans. Update them in the same change that makes them wrong.

### docs/adr/

Most projects should have only a handful. Write one only when all three are true:

1. Changing the decision later would be expensive.
2. There were real alternatives.
3. Someone will look at the result and ask why.

If any is missing, the commit message or architecture doc is enough.

Name files `NNNN-short-title.md`. Cover the context, the decision, the alternatives, and the consequences. Keep implementation detail in the architecture doc.

`docs/adr/` holds only decisions still in force. When one is replaced:

1. Write a new ADR that says which one it replaces and why. Take the next number, counting archived ADRs, and never reuse one.
2. Set the old ADR's status to `Superseded by ADR NNNN`.
3. Move the old ADR to `docs/archive/` and fix links to it.

### docs/proposals/

Open work only. Each proposal says which part of the vision it serves. If it serves none, raise that with Aaron before going further.

When a proposal is finished:

1. Update the architecture doc and runbook to match what was built.
2. Write an ADR if a decision passes the test above.
3. Set the status to `Implemented` and move the proposal to `docs/archive/`.

Rejected proposals go to the archive too, with the reason.

### docs/archive/

History. Don't update archived docs or treat them as current.

## Checking after a change

Ask one question: did this work make anything in the architecture doc, runbook, context, or README false?

- If so, fix it in the same commit.
- If not, move on. Don't reread or polish docs the work didn't touch.

If the work pulled away from the vision, tell Aaron and leave `VISION.md` alone.

## Auditing a repo

When asked to check a repo's docs for drift, look for:

- docs that contradict the code or each other
- proposals that are finished, or that nobody has touched in a while
- ADRs that fail the three-part test, or that were superseded but not archived
- recent work that doesn't fit the vision
- broken links between docs

Report what you found with a suggested fix for each, most misleading first. If everything holds up, say so and stop.

## Repos that don't follow this yet

Put new docs where this standard says. Don't reorganize existing docs as a side effect of other work; do it when Aaron asks, as its own change.

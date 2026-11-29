---
name: project-management
description: >-
  Manage Aaron's personal projects through the agent-managed Obsidian hub under
  15 - Projects/. Use to brief on active projects and low-energy entry points,
  sweep Scratchpad.md and Attention.md replies, wrap up a work session into a
  Status/*.md save state, distill or review project vision briefs, or scan local
  repos and homelab services to seed or audit project cards.
---

# Project Management

## Resolve the Vault Root (Cross-Machine)

The Obsidian vault path varies by machine (e.g. Linux server vs. MacBook). Resolve `$VAULT` in this order:

1. Environment variable `OBSIDIAN_VAULT_PATH` if set and existing.
2. Machine-local config file `~/.config/project-management/config.env` (`OBSIDIAN_VAULT_PATH=...`).
3. Fallback discovery: check `~/data/obsidian/brain`, `~/Documents`, `~/Obsidian`, and `~/Library/Mobile Documents/iCloud~md~obsidian/Documents` for a directory containing `15 - Projects/Attention.md` and `97 - Metadata/agents/project-management.md`.
4. If still unresolved, ask the user once for the vault path and save it to `~/.config/project-management/config.env`.

Before modifying vault files, read `$VAULT/AGENTS.md` and `$VAULT/97 - Metadata/agents/project-management.md` and follow their change-authority rules and safety rails.

## Three-Layer Project Context

- **Cockpit (`15 - Projects/Status/<project>.md`):** Short (~30–50 lines), high-churn save state for cold re-entry and next steps.
- **Vision & Big Backlog (`35 - Project Ideation/<Project>.md` or repo `docs/vision.md`):** Low-churn motivation, goals, and larger future epics, linked via `vision:` in frontmatter.
- **Technical Specs (`<repo>/docs/` & `<repo>/AGENTS.md`):** Code-coupled architecture, specs, and implementation details, linked via `repo:` and `docs:`.

Keep `Status/<project>.md` concise; when its backlog grows beyond ~5–7 bullets, offer to graduate larger epics into the linked `vision` or `docs` home.

## Choose the Requested Mode

| Trigger / Intent | Mode |
| --- | --- |
| "Brief me", "what should I work on?", low-energy check-in | **Brief** |
| "Sweep scratchpad", "triage", scheduled check-in run | **Sweep** |
| "Wrap up", end of a coding or planning session | **Wrap-up** |
| "Scan projects", audit repos/homelab against `Status/` | **Scan** |
| "Distill vision", "re-anchor me on X", review motivation/roadmap | **Vision** |

When a request combines modes (e.g. "sweep my scratchpad and brief me"), run **Sweep** first, then **Brief**.

---

## Mode: Brief

Goal: eliminate re-entry tax in under 30 seconds.

1. Read `$VAULT/15 - Projects/Attention.md`, `$VAULT/15 - Projects/Scratchpad.md`, and active/waiting files in `$VAULT/15 - Projects/Status/`.
2. Note any unprocessed items in `Scratchpad.md` or inline replies in `Attention.md` (or process them first if asked).
3. Present a tight summary prioritized for the user's stated energy and time window:
   - **P0 / P1 items first** (anything broken or waiting on a quick decision).
   - **2–3 best next moves** matched to energy level (default to *Low energy* and *Agent-delegatable* options unless the user asks for deep work).
   - Note `repo_host` when a project's repo lives on another machine (e.g. MacBook).

---

## Mode: Sweep

Goal: process human input and refresh `Attention.md`. Suitable for both manual runs and scheduled automation.

1. **Sync-conflict guard:** If running unattended/scheduled, check `mtime` on `Scratchpad.md` and `Attention.md`. Skip modifying either file if edited within the last 15 minutes.
2. **Process inline replies in `Attention.md`:**
   - Look for `> reply:` lines or checked option boxes under open check-in items.
   - Apply the decision to the relevant `Status/<project>.md` (and update `last_touched`), execute any clearly authorized lightweight follow-up, and remove the resolved item from `Attention.md`.
3. **Triage `Scratchpad.md`:**
   - Read entries below the `---` divider.
   - Route each entry by intent:
     - Existing project note/task/status change → update `Status/<project>.md`.
     - Homelab operational fact, host/IP/service/port change, or runbook → route via the `homelab-docs` skill into `$HOMELAB_REPO/docs/` (and sync `30 - Knowledgebase/Homelab Break-Glass.md` if recovery-critical).
     - Physical hardware/gear purchase or component spec → update `30 - Knowledgebase/Computer Gear.md` (or its linked machine note).
     - New fuzzy/someday idea → append to `Ideas.md`.
     - Actionable request or ambiguous entry → either perform read-only investigation and report, or raise a concise item in `Attention.md`.
   - Append every processed entry to `Archive/Scratchpad-Log.md` with date and destination link (`→ [[...]]`). Never silently delete.
   - Remove processed entries from `Scratchpad.md` and note a short receipt under `## Recently Filed` in `Attention.md`.
4. **Refresh drift & health signals (when checking projects/homelab):**
   - Flag `status: active` projects untouched for >14 days as `P2` ("keep active or park?"). Ignore `maintenance` and `parked` projects for staleness nagging.
   - When inspecting local repos on the current host, surface notable uncommitted WIP or open branches only when actionable.
   - If homelab inspection is requested or part of a scheduled check-in, use the `homelab-debugging` skill and `$HOMELAB_REPO/docs/architecture.md` conventions (read-only) to flag unhealthy containers or issues as `P0`.
   - Keep `Attention.md` tight and deduplicated; update existing items rather than repeating them.

---

## Mode: Wrap-up

Goal: save state before closing a session so the next re-entry is effortless.

1. Identify the project (create `Status/<project>.md` from `Status/_template.md` if it is a new active project).
2. If the session produced durable technical decisions for a code repo, update the repo's `AGENTS.md` or `docs/` so technical truth stays next to the code. If a proposal under `docs/proposals/` is now implemented or complete, mark its status as implemented and move it to `docs/archive/` (updating any intra-repo references) so `docs/proposals/` stays reserved for active proposals.
3. Commit and push any outstanding local repo work (when working in a local git repo):
   - Inspect `git status` and the current branch (avoid staging secrets, credentials, or unrelated untracked files).
   - **Branch choice:** If on the repo's default branch (e.g. `main`/`master`) and the work is clearly incomplete or non-functional (broken build/tests, partial implementation, rough WIP), create and switch to a descriptive branch before committing. Otherwise, commit directly to the active branch.
   - Commit any outstanding local changes with a clear message (and include any already-committed unpushed work in the push).
   - **Remote choice:** Inspect `git remote -v` and prefer the Forgejo server remote (`forgejo.boushley.cc`) if one exists; otherwise push to the GitHub remote (`github.com`). Push the active branch (setting upstream with `-u` for new branches). If no remote is configured, note that in the wrap-up summary.
4. Update `Status/<project>.md`:
   - `last_touched`: today's date (`YYYY-MM-DD`).
   - `## Where We Left Off`: 2–4 crisp sentences on current state, what just changed, and the pushed branch/remote if work landed on a non-default branch.
   - `## Ready to Pick Up`: refresh concrete **Low energy**, **Agent-delegatable**, and **Deep focus** next steps.
   - `## Open Questions / Decisions`: add or resolve checkboxes.
5. If the session leaves a decision or review waiting on the user, add a concise `P1` item to `Attention.md`.

---

## Mode: Vision

Goal: create or review the larger motivation, goals, and roadmap behind a project without cluttering its `Status/` card.

1. Follow the `vision:` link in `Status/<project>.md` (either a `35 - Project Ideation/` note or a repo `docs/vision.md`).
2. To **distill** a new brief from a chat or scratchpad thoughts, draft it in `35 - Project Ideation/<Project>.md` (after confirming per `$VAULT/AGENTS.md` change authority) or `<repo>/docs/vision.md` and link it in `Status/<project>.md`.
3. To **review / re-anchor**, compare the vision note against `Status/<project>.md` and report whether current next steps still align with what matters most.

---

## Mode: Scan

Goal: discover untracked projects across local code directories, `35 - Project Ideation/`, and homelab services so `Status/` stays complete without bloat.

1. Inspect local workspace/code directories (read-only), `35 - Project Ideation/`, and—when Portainer/proxy access is available via `$HOMELAB_REPO/docs/architecture.md`—running homelab stacks and proxy hosts.
2. Compare findings against existing `15 - Projects/Status/*.md` files.
3. Group discoveries into active/recently touched, deployed services, and dormant/ideation-only.
4. Present the proposed list to the user before creating a large batch of new `Status/` files, or create them directly when explicitly requested.

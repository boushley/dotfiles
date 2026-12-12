---
name: project-management
description: >-
  Manage Aaron's personal projects through the agent-managed Obsidian hub under
  15 - Projects/. Use when asked to "brief me" or "what should I work on?",
  "sweep" or triage Scratchpad.md and Attention.md replies, "scan projects" to
  audit local repos and homelab services against Status/ cards, or
  "distill"/"re-anchor" a project vision brief. For ending a coding or planning
  session ("wrap up"), use the wrap-up skill instead.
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

- **Cockpit (`15 - Projects/Status/<project>.md`):** Short (~20–35 lines), plain-English save state (latest day's linked outcomes, crisp next steps, open decisions only—no project recaps, raw SHAs, or code internals; see `$VAULT/97 - Metadata/agents/project-management.md`).
- **Vision (`<repo>/VISION.md`):** Low-churn motivation, goals, and boundaries. Some projects still have theirs in `35 - Project Ideation/<Project>.md`, linked via `vision:` in frontmatter; ideas without a repo stay there.
- **Project docs (`<repo>/docs/` & `<repo>/AGENTS.md`):** Architecture, runbook, decisions, and proposals, laid out as the `project-docs` skill describes.

Keep `Status/<project>.md` concise; when its backlog grows beyond ~5–7 bullets, offer to turn larger epics into proposals in the repo's `docs/proposals/`.

## Choose the Requested Mode

| Trigger / Intent | Mode |
| --- | --- |
| "Brief me", "what should I work on?", low-energy check-in | **Brief** |
| "Sweep scratchpad", "triage", scheduled check-in run | **Sweep** |
| "Scan projects", audit repos/homelab against `Status/` | **Scan** |
| "Distill vision", "re-anchor me on X", review motivation | **Vision** |

When a request combines modes (e.g. "sweep my scratchpad and brief me"), run **Sweep** first, then **Brief**.

For ending a coding or planning session (**"wrap up"**), use the `wrap-up` skill—it handles repo hygiene, git commit/push, and saving state back into `Status/<project>.md` and `Attention.md`.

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
   - Apply the decision to the relevant `Status/<project>.md` (updating `last_touched` and removing any resolved `- [ ]` decision once captured in repo `docs/`), execute any clearly authorized lightweight follow-up, and remove the resolved item from `Attention.md`.
3. **Triage `Scratchpad.md`:**
   - Read entries below the `---` divider.
   - Route each entry by intent:
     - Existing project note/task/status change → update `Status/<project>.md`.
     - Homelab operational fact, host/IP/service/port change, or runbook → route via the `homelab-docs` skill into `$HOMELAB_REPO/docs/` (and sync `30 - Knowledgebase/Homelab Break-Glass.md` if recovery-critical).
     - Physical hardware/gear purchase or component spec → update `30 - Knowledgebase/Computer Gear.md` (or its linked machine note).
     - New fuzzy/someday idea → append to `10 - Focus/Project Ideas.md` (under `# Raw Ideas`).
     - Actionable request or ambiguous entry → either perform read-only investigation and report, or raise a concise item in `Attention.md`.
   - Append every processed entry to `96 - Archive/Project Status/Scratchpad-Log.md` with date and destination link (`→ [[...]]`). Never silently delete.
   - Remove processed entries from `Scratchpad.md` and note a short receipt under `## Recently Filed` in `Attention.md`.
4. **Refresh drift & health signals (when checking projects/homelab):**
   - Flag `status: active` projects untouched for >14 days as `P2` ("keep active or park?"). Ignore `maintenance` and `parked` projects for staleness nagging.
   - When inspecting local repos on the current host, surface notable uncommitted WIP or open branches only when actionable.
   - If homelab inspection is requested or part of a scheduled check-in, use the `homelab-debugging` skill and `$HOMELAB_REPO/docs/architecture.md` conventions (read-only) to flag unhealthy containers or issues as `P0`.
   - Keep `Attention.md` tight and deduplicated; update existing items rather than repeating them.

---

## Mode: Vision

Goal: create or review the motivation, goals, and boundaries behind a project. Follow the `project-docs` skill for what belongs in a vision.

1. Read `VISION.md` in the project's repo. If there isn't one, follow the `vision:` link in `Status/<project>.md`.
2. To **distill** a new brief from a chat or scratchpad thoughts, draft it and get Aaron's approval before saving it as `<repo>/VISION.md`. If the idea has no repo yet, use `35 - Project Ideation/<Project>.md` (after confirming per `$VAULT/AGENTS.md` change authority).
3. To **review / re-anchor**, compare the vision against `Status/<project>.md` and report whether current next steps still align with what matters most.

---

## Mode: Scan

Goal: discover untracked projects across local code directories, `35 - Project Ideation/`, and homelab services so `Status/` stays complete without bloat.

1. Inspect local workspace/code directories (read-only), `35 - Project Ideation/`, and—when Portainer/proxy access is available via `$HOMELAB_REPO/docs/architecture.md`—running homelab stacks and proxy hosts.
2. Compare findings against existing `15 - Projects/Status/*.md` files.
3. Group discoveries into active/recently touched, deployed services, and dormant/ideation-only.
4. Present the proposed list to the user before creating a large batch of new `Status/` files (using `$VAULT/97 - Metadata/agents/templates/project-status.md`), or create them directly when explicitly requested. Archive retired or folded project cards to `$VAULT/96 - Archive/Project Status/`.

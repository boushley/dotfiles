---
name: wrap-up
description: >-
  ALWAYS activate whenever the user says "wrap up", "Wrap Up", "wrap-up",
  "let's wrap up", or includes wrapping up as part of a sentence or multi-step
  request (e.g., "update that document with feedback and then wrap up"), or
  asks to end a coding/planning session or save state—in any repo or thread,
  even if Obsidian or project management is not mentioned. After finishing any
  preceding work in the message, runs repo hygiene (docs and AGENTS.md updates,
  archiving completed proposals, branching/committing/pushing to Forgejo or
  GitHub) and saves project state into the Obsidian hub (15 - Projects/Status/
  and Attention.md using project-management conventions).
---

# Session Wrap-Up

Goal: leave the repo clean and pushed, and save project state in Obsidian so the next re-entry is effortless.

If the user's request includes other work before wrapping up (e.g., *"update that document with feedback and then wrap up"*), complete that work first so those changes are included in the repo hygiene, commit/push, and save-state updates below.

---

## 1. Repo Hygiene & Git Push (When Working in a Local Git Repo)

1. **Keep technical truth next to the code:**
   - If the session produced durable technical decisions, update the repo's `AGENTS.md` or `docs/`.
   - If a proposal under `docs/proposals/` is now implemented or complete, mark its status as implemented and move it to `docs/archive/` (updating any intra-repo references) so `docs/proposals/` stays reserved for active proposals.
   - If the session changed homelab infrastructure, services, IPs/ports, or runbooks, route those updates via the `homelab-docs` skill if not already recorded.
2. **Commit and push outstanding local work:**
   - Inspect `git status` and the current branch (avoid staging secrets, credentials, or unrelated untracked files).
   - **Branch choice:** If on the repo's default branch (e.g. `main`/`master`) and the work is clearly incomplete or non-functional (broken build/tests, partial implementation, rough WIP), create and switch to a descriptive branch before committing. Otherwise, commit directly to the active branch.
   - Commit any outstanding local changes with a clear message (and include any already-committed unpushed work in the push).
   - **Remote choice:** Inspect `git remote -v` and prefer the Forgejo server remote (`forgejo.boushley.cc`) if one exists; otherwise push to the GitHub remote (`github.com`). Push the active branch (setting upstream with `-u` for new branches). If no remote is configured, note that in the wrap-up summary.

---

## 2. Project Management Save-State (Obsidian Hub)

### Resolve the Vault Root (Cross-Machine)

Resolve `$VAULT` in this order:

1. Environment variable `OBSIDIAN_VAULT_PATH` if set and existing.
2. Machine-local config file `~/.config/project-management/config.env` (`OBSIDIAN_VAULT_PATH=...`).
3. Fallback discovery: check `~/data/obsidian/brain`, `~/Documents`, `~/Obsidian`, and `~/Library/Mobile Documents/iCloud~md~obsidian/Documents` for a directory containing `15 - Projects/Attention.md` and `97 - Metadata/agents/project-management.md`.
4. If still unresolved, ask the user once for the vault path and save it to `~/.config/project-management/config.env`.

Before modifying vault files, read `$VAULT/AGENTS.md` and `$VAULT/97 - Metadata/agents/project-management.md` and follow their change-authority rules, safety rails, and three-layer project context (`Status/` cockpit vs. `vision` vs. repo `docs/`).

### Update Project State

1. **Identify the project:** Match the current repo/session to `$VAULT/15 - Projects/Status/<project>.md` (create it from `$VAULT/97 - Metadata/agents/templates/project-status.md` if it is a new active project).
2. **Update `Status/<project>.md`** (following the exact style rules and examples in `$VAULT/97 - Metadata/agents/project-management.md`):
   - `last_touched`: today's date (`YYYY-MM-DD`).
   - `## Where We Left Off`:
     - Start with `*YYYY-MM-DD*` for the active day. If that date is already today, keep today's earlier line(s) and add one short bullet/line for this session; if today is a new day, replace the section with today's date and today's work.
     - Keep each line brief and outcome-level (~10–25 words, plain English). Never re-describe what the project is or dump ports, systemd units, test counts, code internals, or raw commit SHAs.
     - Link change phrases to the pushed Forgejo/GitHub web URL derived from `git remote -v`: link the PR if combined on a PR, a single `/commit/<sha>`, `/compare/<before>...<after>` when one logical piece of work spans multiple commits, separate links for separate logical changes or cross-repo changes (e.g., app + `homelab`), or the branch URL if unfinished WIP on a non-default branch.
   - `## Ready to Pick Up`: refresh short, plain-English **Low energy**, **Agent-delegatable**, and **Deep focus** next steps (avoid code internals/flags/paths unless essential to act).
   - `## Open Questions / Decisions`: keep **only open** `- [ ]` items; once resolved, record durable decisions in repo `docs/`/`AGENTS.md` or `vision` and remove the item rather than leaving `[x]` history.
   - `## Backlog / Captured Notes`: upcoming ideas/notes only—never append dated changelog entries duplicating `Where We Left Off`.
   - Keep `Status/<project>.md` tight (~20–35 lines); when its backlog grows beyond ~5–7 bullets, offer to graduate larger epics into its linked `vision` note or repo `docs/`.
3. **Update `Attention.md` if blocked on Aaron:**
   - If the session leaves a decision, review, or approval waiting on the user, add a concise `P1` item to `$VAULT/15 - Projects/Attention.md`.
   - If the session resolved an existing open item in `Attention.md`, remove or update it cleanly.

---

## 3. Wrap-Up Summary

Report concisely:
- Repo updates (docs/archived proposals, commit, branch, and remote pushed—or note if no repo/remote applied).
- Updated `Status/<project>.md` save state and any `Attention.md` item added or cleared.

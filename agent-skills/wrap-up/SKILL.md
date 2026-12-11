---
name: wrap-up
description: >-
  ALWAYS activate whenever the user says "wrap up", "Wrap Up", "wrap-up",
  "let's wrap up", or includes wrapping up as part of a sentence or multi-step
  request (e.g., "update that document with feedback and then wrap up"), or
  asks to end a coding/planning session or save state—in any repo or thread,
  even if Command and Control or project management is not mentioned. After
  finishing any preceding work in the message, runs repo hygiene (docs and
  AGENTS.md updates, archiving completed proposals, branching/committing/pushing
  to Forgejo or GitHub) and reports structured project state into Command and
  Control (cc.boushley.cc) via MCP—including resolving any attention items
  associated with the current thread.
---

# Session Wrap-Up

Goal: leave the repo clean and pushed, and report structured project state into Command and Control (`https://cc.boushley.cc`) so the next re-entry is effortless.

If the user's request includes other work before wrapping up (e.g., *"update that document with feedback and then wrap up"*), complete that work first so those changes are included in the repo hygiene, commit/push, and status-report updates below.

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

## 2. Project Status Report (Command and Control MCP)

Command and Control (`https://cc.boushley.cc`) is the canonical home for structured project status, next steps, run history, and attention items. Do **not** edit Obsidian `15 - Projects/` cockpit files during wrap-up (Obsidian stays focused on ideation/vision notes linked via `visionRef`).

### Identify & Inspect the Project

1. **Match the project:** Call `cc_get_project` with the expected slug (or `cc_list_projects` to find it by `repoPath`/`repoUrl`/name).
   - `cc_get_project` returns the current `summary`, `lastTouchedAt`, `nextSteps`, `backlogNotes`, active `attention` items (`open`, `dispatched`, `snoozed`), and `recentRuns` (including `attentionItemId` and `t3ThreadId` for dispatched threads).
2. **Register if new:** If the session is in a new active project (real code, deployed service, or explicit intent to track) that does not exist yet, create it with `cc_create_project` (`slug`, `name`, `status`, `primaryHostId`, `repoPath`, `repoUrl`, `docsPath`, `visionRef`, `appUrl`, `portainerStack`, `homelabHost`).
3. **Sync changed metadata (if any):** If static project metadata changed (`repoUrl`, `repoPath`, `docsPath`, `appUrl`, `portainerStack`, `visionRef`, `homelabHost`, `hostRepoPaths`), call `cc_update_project`.
4. **Find attention items associated with this thread:**
   - Check `attention` and `recentRuns` from `cc_get_project` for any `open`, `dispatched`, or `snoozed` attention item tied to this thread (via `recentRuns[].attentionItemId`, `attention[].dispatchedRunId`, or matching topic/prompt) or otherwise resolved during the session.
   - If the thread came from Command and Control or spanned projects and no matching item showed up under the matched project, also call `cc_list_attention` (`status: "active"`) so cross-project or dispatched items are not missed.
   - Any associated attention item that was answered, decided, fixed, or superseded in this thread **must** be cleared in `cc_report_run`'s `resolveAttention` (or `cc_resolve_attention`).

### Report Session Outcome Atomically (`cc_report_run`)

Call `cc_report_run` to log the session run, refresh the project save state, and update attention items in one atomic call:

- **`projectId`:** Matched project slug.
- **`runId`** *(optional)*: If this thread was dispatched by Command and Control and its matching `recentRuns` entry is still `running` or `waiting_input`, pass its `id` to update that run in place instead of creating a duplicate.
- **`hostId`:** Current machine (`beefy` or `macbook`, if applicable).
- **`status`:** `completed` (or `waiting_input` / `failed` if blocked or broken).
- **`title`:** Short 3–7 word session title.
- **`summary`:** One concise, outcome-level line for **this session** (~10–25 words, plain English). Never re-describe what the project is or dump ports, systemd units, test counts, code internals, or bare commit SHAs.
  - Link change phrases to the pushed Forgejo/GitHub web URL derived from `git remote -v`:
    - Combined on a PR → link the PR (`.../pulls/<n>` on Forgejo, `.../pull/<n>` on GitHub).
    - Single commit → link the commit (`.../commit/<sha>`).
    - Multiple commits for one logical change → link the compare range (`.../compare/<before>...<after>`).
    - Separate logical or cross-repo changes (e.g., app + `homelab`) → use separate linked phrases.
    - Unfinished WIP on a non-default branch → link the branch (`.../src/branch/<branch>` on Forgejo, `.../tree/<branch>` on GitHub) and note it is WIP.
- **`projectSummary`:** Refreshed "Where We Left Off" save state for the project:
  - If `project.lastTouchedAt` is already today (local date), keep today's earlier bullet(s) and add one short bullet for this session (leading `- ` per bullet).
  - If today is a new day, replace `projectSummary` with today's outcome line(s).
  - Follow the same plain-English, linked-phrase style as `summary`.
- **`projectStatus`** *(optional)*: Update only if the project's lifecycle status changed (`active`, `maintenance`, `waiting`, `parked`, `archived`).
- **`nextSteps`:** Refresh crisp, plain-English next steps across `low_energy`, `agent_delegatable`, and `deep_focus` (avoid code internals/flags/paths unless essential to act; include `suggestedPrompt` on `agent_delegatable` steps when a concrete T3 dispatch prompt is useful).
- **`backlogNotes`:** Upcoming ideas or captured notes only—keep tight (~5–7 items max; never append dated changelog entries duplicating `projectSummary`). If a backlog grows beyond ~5–7 bullets, offer to graduate larger epics into the linked `visionRef` note or repo `docs/`.
- **`raiseAttention`** *(when blocked on Aaron)*: If the session leaves a decision, review, or approval waiting on the user, include a concise `p1` (or `p0` if live/broken) attention item with `kind`, `title`, `body`, optional `dedupeKey`, and optional `proposedAction` for one-tap T3 dispatch.
- **`resolveAttention`** *(required whenever an associated or active item was resolved)*: Clear every `open`, `dispatched`, or `snoozed` attention item tied to this thread or resolved during the session by passing `[{ id, status: "resolved", resolutionNote }]` (use `status: "dismissed"` if superseded or no longer applicable). Include a concise `resolutionNote` recording the decision or outcome. `resolveAttention` accepts item IDs from any project returned by `cc_get_project` or `cc_list_attention`.

### If Command and Control MCP Is Unavailable

If no `cc_*` MCP tools are attached in the current harness (for example, on an unconfigured host):
- If `CC_API_TOKEN` is set in the environment (or readable from `/home/boushley/data/command-and-control/api-token`), you may POST the same report payload directly to `https://cc.boushley.cc/api/agent/report` with `Authorization: Bearer $CC_API_TOKEN`.
- Otherwise, do **not** silently fall back to editing Obsidian `15 - Projects/`—note clearly in the wrap-up summary that Command and Control MCP wasn't available on this host so the status report was skipped.

---

## 3. Wrap-Up Summary

Report concisely:
- Repo updates (docs/archived proposals, commit, branch, and remote pushed—or note if no repo/remote applied).
- Command and Control report logged (`cc_report_run`), updated project save state/next steps, and any attention items raised or resolved.

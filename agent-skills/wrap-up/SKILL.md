---
name: wrap-up
description: >-
  ALWAYS activate whenever the user says "wrap up", "Wrap Up", "wrap-up",
  "let's wrap up", or includes wrapping up as part of a sentence or multi-step
  request (e.g., "update that document with feedback and then wrap up").
---

# Session Wrap-Up

Goal: leave the repo clean and pushed, and report structured project state into Command and Control (`https://cc.boushley.cc`) so the next re-entry is effortless.

If the user's request includes other work before wrapping up (e.g., *"update that document with feedback and then wrap up"*), complete that work first so those changes are included in the repo hygiene, commit/push, and status-report updates below.

---

## 1. Repo Hygiene & Git Finish (When Working in a Local Git Repo)

1. **Keep technical truth next to the code:**
   - If the session produced durable technical decisions, update the repo's `AGENTS.md` or `docs/`.
   - If a proposal under `docs/proposals/` is now implemented or complete, mark its status as implemented and move it to `docs/archive/` (updating any intra-repo references) so `docs/proposals/` stays reserved for active proposals.
   - If the session changed homelab infrastructure, services, IPs/ports, or runbooks, route those updates via the `homelab-docs` skill if not already recorded.
2. **Determine the repo's workflow and remote:**
   - Inspect `git status`, `git branch`, `git worktree list`, and `git remote -v`.
   - **Remote choice:** Prefer the Forgejo remote (`forgejo.boushley.cc`) if one exists; otherwise use the repo's default remote (e.g. `origin` / GitHub). If no remote is configured, commit locally and note that in the wrap-up summary.
   - **Workflow choice:** Follow whatever practice fits the repository (explicit branching/PR rules in `AGENTS.md` or repo docs always take precedence):
     - **Personal Forgejo project (`forgejo.boushley.cc`):** Single default branch (`main`/`master`), no PR flow. Worktrees and topic branches are for iteration; completed work lands on the default branch during wrap-up.
     - **Shared, collaborative, or PR-based project** (work repos, multi-contributor repos, non-Forgejo repos unless explicitly solo single-branch, or any branch with an existing PR): Feature-branch flow. Push code on its branch, never auto-merge into the default branch, and leave PR management (`file-pr`, `babysit-pr`) to explicit user request—not wrap-up.
3. **Commit and finish according to the workflow:**
   - Stage intentional changes only (avoid secrets, credentials, or unrelated untracked files), ensure you are on the right branch for the workflow below, and commit with a clear message.
   - **On personal Forgejo projects (single-branch flow):**
     - **Work is complete:** Land it on the default branch (`main`/`master`) on Forgejo.
       - Stay in your current checkout/worktree—never remove the active worktree out from under the running session.
       - Fetch the Forgejo remote and integrate `<forge>/<default>` into your current branch (`git rebase <forge>/<default>`, or merge if rebasing is messy), resolving any conflicts and re-running verification inside the worktree if new commits came in.
       - Push directly to the remote default branch (`git push <forge> HEAD:<default>`, never `--force`). If the push is rejected as non-fast-forward because another session just landed commits, re-fetch, re-integrate, re-verify, and retry.
       - **Best-effort primary checkout sync:** After the push succeeds, if `git worktree list` shows `<default>` checked out in another worktree (e.g. the primary repo folder) and that checkout is completely clean, fast-forward it (`git -C <main-checkout> pull --ff-only <forge> <default>`). If it is dirty or busy, leave it untouched and note that in the summary.
       - **Branch hygiene:** Do not push a throwaway topic branch once its commits are on `<default>` (if it was previously pushed as WIP, delete the remote topic branch after landing).
       - **If blocked** (non-trivial merge conflict or failing checks after integrating `<forge>/<default>`): Abort the rebase/merge, leave `<default>` untouched, push the feature branch as a backup, and report the blocker clearly.
     - **Work is incomplete / WIP** (broken build/tests, partial implementation, rough WIP): Keep it off the default branch (branch off first if currently on `main`/`master`), push that branch (`-u`) to Forgejo, and note it is WIP.
   - **On shared, collaborative, or PR-based projects:**
     - Keep work on a feature/topic branch (branch off first if currently on the default branch).
     - Push the active branch (`-u` for new branches) so all work is backed up remotely.
     - **Do not create, update, or merge PRs during wrap-up**—PR management is done only on explicit request.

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
    - Pushed to a non-default branch (unfinished WIP or awaiting PR) → link the branch (`.../src/branch/<branch>` on Forgejo, `.../tree/<branch>` on GitHub) and note its state.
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
- Repo updates (docs/archived proposals, commit, whether work landed on the default branch or was pushed to a feature branch, and remote pushed—or note if no repo/remote applied or if a merge blocker kept it on a branch).
- Command and Control report logged (`cc_report_run`), updated project save state/next steps, and any attention items raised or resolved.

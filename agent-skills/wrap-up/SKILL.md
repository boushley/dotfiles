---
name: wrap-up
description: >-
  ALWAYS activate whenever the user says "wrap up", "Wrap Up", "wrap-up",
  "let's wrap up", or includes wrapping up as part of a sentence or multi-step
  request (e.g., "update that document with feedback and then wrap up").
---

# Session Wrap-Up

Goal: leave the repo clean and pushed, ensure homelab services are deployed when applicable, and report structured project state into Command and Control (`https://cc.boushley.cc`) so the next re-entry is effortless.

If the user's request includes other work before wrapping up (e.g., *"update that document with feedback and then wrap up"*), complete that work first so those changes are included in the repo hygiene, commit/push, homelab deployment, and status-report updates below.

---

## 1. Repo Hygiene & Git Finish (When Working in a Local Git Repo)

1. **Keep technical truth next to the code:**
   - If the session changed the project, follow "Checking after a change" in the `project-docs` skill: did this work make anything in the architecture doc, runbook, `CONTEXT.md`, or README false? Fix what it did, in the same commit. Check only what the session touched.
   - If one missing line in `AGENTS.md` or the runbook cost this session time, add it now instead of filing it as friction.
   - If a proposal is finished or an ADR was superseded, archive it as `project-docs` describes.
   - Never edit `VISION.md` as part of wrap-up. If the work pulled away from it, say so in the summary and raise an attention item.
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

### Hand off durable work

Where Agent Tasks is configured, use the `agent-tasks` skill in each affected checkout. Run `tasks` and check this session's claims. Record landed work with `tasks done T42 --commit SHA`, use `tasks review T42 --pr URL` for an open PR, or record a result that lives entirely in Agent Tasks. Release each unfinished claim with a useful handoff. Leave other sessions' claims alone.

Search before filing remaining agent work. Include enough context to start cold, link dependencies, and ask Aaron about blocking decisions with `tasks ask`. Keep outages and alerts in Command and Control. Skip one-session work. If the service is unreachable, report what still needs recording and continue the wrap-up.

### File friction

Ask what slowed this session down, broke, or kept you from verifying the work, and will do the same to the next session. Most sessions have nothing to file, so move on without mentioning it.

File it only if you can state what it cost this session (time lost, retries, a check you couldn't run) and name a specific change that would fix it. "Tests are slow" doesn't qualify. "Every test run rebuilds the image, about 4 minutes; cache the dependency layer" does. File at most the two costliest.

- **An agent can fix it:** `tasks add`. **Only Aaron can** (access, credentials, spending, a tradeoff): `tasks ask`, with what you couldn't verify, what you tried, and the narrowest access that would do.
- File it in the project that owns the fix, using that checkout or `--project`. Start the title with `Friction:` and use `--priority low`, or `normal` if it kept you from verifying the work. Include the cost, the fix, and a finish line that can be measured, such as "under 1 minute, now 4".

**Don't report the same thing twice.** First run `tasks list --match "friction:" --all` in that project and compare causes, not wording:

- **Claimed or in review:** it's being fixed. Leave it alone.
- **Open:** add a one-line note with this session's cost. If it already has two of those, raise a `low` task to `normal` instead. After that, leave it alone.
- **Dropped, or Aaron said no:** it's settled. Leave it unless the reason given is no longer true.
- **Done or answered:** that result is the new normal. File again only if it's clearly worse than the finish line or has a different cause, and link the old one with `--from`.
- **You were working on a friction task:** don't file a follow-up for the same cause. If the finish line isn't worth reaching, record where it ended up and why that's good enough, then close it.

## 2. Homelab Deployment Check (When Working on a Homelab Service)

When finishing work on a homelab service, assume Aaron wants it deployed live unless there is a clear reason not to.

1. **Determine whether the project is part of the homelab:**
   - Check repo signals (`scripts/publish.sh`, `deploy/*.service`, deployment notes in `AGENTS.md` / `docs/`, or being in `$HOMELAB_REPO`), Command and Control metadata (`portainerStack`, `homelabHost`, or a `*.boushley.cc` / `mcp.taild6981.ts.net` `appUrl` via `cc_get_project`), or `$HOMELAB_REPO/docs/services.md` / `$HOMELAB_REPO/proxy/routes.json`.
   - If the project is not part of the homelab, skip this section.
2. **Decide whether to deploy now:**
   - **Deploy by default** whenever completed, runtime-affecting changes (application code, Dockerfile/Compose, runtime config, systemd unit, Caddy routes, or homelab infra) landed on the default branch and have not already been deployed and verified at the current commit. Wrapping up a homelab project is implicit authorization for routine redeployment of an existing service.
   - **Skip deployment (and state why in the summary) only when:**
     - The user explicitly asked to hold off (e.g., *"wrap up, don't deploy yet"*).
     - The current landed commit was already deployed and verified during this session.
     - Changes are strictly non-runtime (e.g., docs, `AGENTS.md`, proposals, or tests that do not affect the deployed artifact—if unsure, deploy).
     - Work is incomplete/WIP or blocked from landing on the default branch—never deploy broken WIP to a live homelab service.
     - The service has **never been deployed yet** (no existing Portainer stack, systemd unit, or proxy route): do not invent ports, create new stacks, or expose routes during wrap-up; note that initial deployment via `homelab-setup` is still needed.
     - The current machine lacks deployment access (no Docker/Portainer/SSH access to the target host): note this clearly and record a next step in Command and Control.
3. **Deploy using the project's established mechanism:**
   - Follow deployment instructions in the repo's `AGENTS.md` / `docs/` and `$HOMELAB_REPO/docs/architecture.md`:
     - **Portainer-managed container apps:** Run `./scripts/publish.sh` (builds for target arch, pushes `:latest` to `registry.boushley.cc`, triggers the Portainer webhook, and checks readiness). If the repo's Compose file changed, compare against the live Portainer stack definition before updating the stack through Portainer so intentional UI edits are preserved.
     - **Systemd `--user` services on Beefy** (e.g., `curiosity-reader`): Confirm the target checkout the unit runs from was fast-forwarded cleanly in Section 1 (if it was dirty and could not sync, do **not** restart stale code—report the blocker). Run any required build/install step, `systemctl --user daemon-reload` if unit files changed, and `systemctl --user restart <unit>`.
     - **Homelab infra repo (`$HOMELAB_REPO`):** Apply `proxy/routes.json` updates via `./scripts/apply-proxy.sh` (still require explicit user approval before changing `"access": "public"` or pfSense/Route 53 settings), or update changed stack Compose definitions via Portainer when routine/authorized.
     - **Safety guardrails:** Never delete persistent data, run destructive migrations, or change public network exposure without explicit user approval.
4. **Verify the new build is live and healthy:**
   - Confirm the updated build/service is actually running and healthy—a webhook `200` or an already-healthy old container is not proof of deployment. Check the readiness/health endpoint (`appUrl` or host port), container image ID/restart time (via `scripts/publish.sh`, Docker, or Portainer API), or `systemctl --user is-active` and recent logs for systemd services.
   - If deployment or verification fails, diagnose briefly (following `homelab-debugging` conventions) and fix if straightforward; otherwise stop, report the failure clearly, and reflect it in Command and Control (`status: "failed"` or `"waiting_input"`, plus a `raiseAttention` item if the live service is impacted).

---

## 3. Project Status Report (Command and Control MCP)

Command and Control (`https://cc.boushley.cc`) is the canonical home for structured project status, next steps, run history, and attention items. Do **not** edit Obsidian `15 - Projects/` cockpit files during wrap-up (Obsidian is for personal thinking and ideas that don't have a repo yet).

### Identify & Inspect the Project

1. **Match the project:** Call `cc_get_project` with the expected slug (or `cc_list_projects` to find it by `repoPath`/`repoUrl`/name).
   - `cc_get_project` returns the current `summary`, `lastTouchedAt`, `nextSteps`, `backlogNotes`, active `attention` items (`open`, `dispatched`, `snoozed`), and `recentRuns` (including `attentionItemId` and `t3ThreadId` for dispatched threads).
2. **Register if new:** If the session is in a new active project (real code, deployed service, or explicit intent to track) that does not exist yet, create it with `cc_create_project` (`slug`, `name`, `status`, `primaryHostId`, `repoPath`, `repoUrl`, `docsPath`, `appUrl`, `portainerStack`, `homelabHost`). Its page reads `VISION.md` from the repo, so set `visionRef` only if the vision is still an Obsidian note.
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
- **`summary`:** One concise, outcome-level line for **this session** (~10–25 words, plain English). Never re-describe what the project is or dump ports, systemd units, test counts, code internals, or bare commit SHAs. Mention when a homelab service was deployed live (or if deployment was skipped/blocked).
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
- **`nextSteps`:** Where Agent Tasks is configured, preserve existing steps until migration and avoid duplicating new tasks. Elsewhere, refresh crisp, plain-English next steps across `low_energy`, `agent_delegatable`, and `deep_focus` (avoid code internals/flags/paths unless essential to act; include `suggestedPrompt` on `agent_delegatable` steps when a concrete T3 dispatch prompt is useful).
- **`backlogNotes`:** Upcoming ideas or captured notes only—keep tight (~5–7 items max; never append dated changelog entries duplicating `projectSummary`). If a backlog grows beyond ~5–7 bullets, offer to turn larger epics into proposals in the repo's `docs/proposals/`.
- **`raiseAttention`** *(when blocked on Aaron)*: Until automatic question sync is enabled, include the Agent Tasks ID for questions already filed so the answer can be recorded there. If the session leaves a decision, review, or approval waiting on the user, include a concise attention item with `priority` (`p1`–`p4`, per the guidelines in the tool schema), `kind`, `title`, `body`, optional `dedupeKey`, and optional `proposedAction` for one-tap T3 dispatch.
- **`resolveAttention`** *(required whenever an associated or active item was resolved)*: Clear every `open`, `dispatched`, or `snoozed` attention item tied to this thread or resolved during the session by passing `[{ id, status: "resolved", resolutionNote }]` (use `status: "dismissed"` if superseded or no longer applicable). Include a concise `resolutionNote` recording the decision or outcome. `resolveAttention` accepts item IDs from any project returned by `cc_get_project` or `cc_list_attention`.

### If Command and Control MCP Is Unavailable

If no `cc_*` MCP tools are attached in the current harness (for example, on an unconfigured host):
- If `CC_API_TOKEN` is set in the environment (or readable from `/home/boushley/data/command-and-control/api-token`), you may POST the same report payload directly to `https://cc.boushley.cc/api/agent/report` with `Authorization: Bearer $CC_API_TOKEN`.
- Otherwise, do **not** silently fall back to editing Obsidian `15 - Projects/`—note clearly in the wrap-up summary that Command and Control MCP wasn't available on this host so the status report was skipped.

---

## 4. Wrap-Up Summary

Report concisely:
- Repo updates (docs corrected or archived, commit, whether work landed on the default branch or was pushed to a feature branch, and remote pushed—or note if no repo/remote applied or if a merge blocker kept it on a branch).
- Homelab deployment (when applicable): deployed and verified (service/URL), skipped (already deployed, docs-only, WIP, opted out, or initial setup not yet done), or blocked/failed (with blocker).
- Friction filed this session, one line each with its task ID. Leave this out if there was none.
- Command and Control report logged (`cc_report_run`), updated project save state/next steps, and any attention items raised or resolved.

---
name: wrap-up
description: >-
  ALWAYS activate whenever the user says "wrap up", "Wrap Up", "wrap-up",
  "let's wrap up", or includes wrapping up as part of a sentence or multi-step
  request (e.g., "update that document with feedback and then wrap up").
---

# Session Wrap-Up

Goal: leave the repo clean and pushed, ensure homelab services are deployed when applicable, put what's left in Agent Tasks, and log the session in Command and Control (`https://cc.boushley.cc`) so the next re-entry is effortless.

If the user's request includes other work before wrapping up (e.g., *"update that document with feedback and then wrap up"*), complete that work first so those changes are included in the repo hygiene, commit/push, homelab deployment, and status-report updates below.

---

## 1. Repo Hygiene & Git Finish (When Working in a Local Git Repo)

1. **Keep technical truth next to the code:**
   - If the session changed the project, follow "Checking after a change" in the `project-docs` skill: did this work make anything in the architecture doc, runbook, `CONTEXT.md`, or README false? Fix what it did, in the same commit. Check only what the session touched.
   - If one missing line in `AGENTS.md` or the runbook cost this session time, add it now instead of filing it as friction.
   - If a proposal is finished or an ADR was superseded, archive it as `project-docs` describes.
   - Never edit `VISION.md` as part of wrap-up. If the work pulled away from it, say so in the summary and ask Aaron with `tasks ask`.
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

## 2. Hand Off What's Left (Always)

Where Agent Tasks is configured, use the `agent-tasks` skill in each affected checkout. Run `tasks` and check this session's claims. Record landed work with `tasks done T42 --commit SHA`, use `tasks review T42 --pr URL` for an open PR, or record a result that lives entirely in Agent Tasks. Release each unfinished claim with a useful handoff. Leave other sessions' claims alone.

Everything left over goes here: next steps, ideas worth keeping, and anything waiting on Aaron. Search before filing. Include enough context to start cold, link dependencies, and ask Aaron about decisions, reviews and approvals with `tasks ask`, blocking the work that depends on the answer. Skip one-session work. If the service is unreachable, report what still needs recording and continue the wrap-up.

If Agent Tasks isn't configured on this machine, list what's left in the summary.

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

---

## 3. Homelab Deployment Check (When Working on a Homelab Service)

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
     - The current machine lacks deployment access (no Docker/Portainer/SSH access to the target host): note this clearly and file the deployment with `tasks add`.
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

## 4. Project Status Report (Command and Control MCP)

Command and Control shows whether each project is active, where it was left, and which alerts are live. It reads next steps and questions from Agent Tasks, so never send it `nextSteps`, `backlogNotes`, or a decision as an attention item.

1. **Match the project:** Call `cc_get_project` with the expected slug, or find it with `cc_list_projects` by `repoPath`, `repoUrl`, or name.
   - If it's new and worth tracking (real code, a deployed service, or Aaron said to track it), create it with `cc_create_project`. Include `repoUrl`, which is how its tasks are matched. Set `visionRef` only if the vision is still an Obsidian note.
   - If its repo, docs, URL, stack, or host changed, call `cc_update_project`.
2. **Log the session** with one `cc_report_run` call:
   - **`projectId`**, **`hostId`** (`beefy` or `macbook`), and **`status`**: `completed` if the session ended cleanly, even if it left tasks or questions behind. `failed` if it left something broken.
   - **`runId`**: if Command and Control dispatched this thread and its entry in `recentRuns` is still `running` or `waiting_input`, pass that ID so the run is updated instead of duplicated.
   - **`title`**: 3–7 words.
   - **`summary`**: one plain-English line (~10–25 words) on what this session achieved. Don't re-describe the project or include ports, test counts, code internals, or bare SHAs. Say if a service was deployed, or why not. Link the phrase describing each change to its PR, commit, compare range, or (for unfinished work) branch on Forgejo or GitHub.
   - **`projectSummary`**: where the project was left, in the same style. If `lastTouchedAt` is today, keep today's bullets and add one. Otherwise replace it with today's.
   - **`projectStatus`**: only if it changed (`active`, `maintenance`, `waiting`, `parked`, `archived`).
   - **`raiseAttention`**: only for something broken right now, such as a live service this session couldn't restore. Use `kind: "alert"`, a `priority` that follows the tool's guidelines, and a stable `dedupeKey` so it can be cleared.
   - **`resolveAttention`**: clear any alert this session fixed, with a short `resolutionNote`.

**If no `cc_*` tools are attached:** POST the same payload to `https://cc.boushley.cc/api/agent/report` with `Authorization: Bearer $CC_API_TOKEN` if that variable is set or the token is readable at `/home/boushley/data/command-and-control/api-token`. Otherwise say in the summary that the status report was skipped.

---

## 5. Wrap-Up Summary

Report concisely:
- Repo updates (docs corrected or archived, commit, whether work landed on the default branch or was pushed to a feature branch, and remote pushed—or note if no repo/remote applied or if a merge blocker kept it on a branch).
- Homelab deployment (when applicable): deployed and verified (service/URL), skipped (already deployed, docs-only, WIP, opted out, or initial setup not yet done), or blocked/failed (with blocker).
- Friction filed this session, one line each with its task ID. Leave this out if there was none.
- Tasks finished, released, or filed, and questions now waiting on Aaron, with their IDs.
- Command and Control: session logged, and any alert raised or cleared.

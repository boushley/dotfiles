---
name: project-management
description: >-
  See and steer all of Aaron's personal projects. Use when asked to "brief
  me" or "what should I work on?", "sweep" or triage quick captures and answered
  questions, "scan projects" to find untracked repos and homelab services, or
  "distill"/"re-anchor" a project's vision. For ending a coding or planning
  session ("wrap up"), use the wrap-up skill instead.
---

# Project Management

## Where things live

- **Agent Tasks** (`tasks` CLI, see the `agent-tasks` skill): everything left to do, and every question waiting on Aaron, for every project.
- **Command and Control** (`cc_*` tools, `https://cc.boushley.cc`): each project's status and last summary, quick captures, live alerts, and homelab health.
- **Each repo:** `VISION.md` for why and what's out of scope, plus docs laid out as the `project-docs` skill describes.
- **Obsidian:** Aaron's own thinking, and ideas that have no repo yet. It doesn't track project work. Follow the vault's `AGENTS.md` before changing anything there.

| Asked for | Mode |
| --- | --- |
| "Brief me", "what should I work on?" | **Brief** |
| "Sweep", "triage", a scheduled check-in | **Sweep** |
| "Scan projects", find what isn't tracked | **Scan** |
| "Distill the vision", "re-anchor me on X" | **Vision** |

For "sweep and brief me", sweep first.

If one service is unreachable, use the other and say what's missing.

## Brief

Goal: Aaron knows what to do next in under 30 seconds. Change nothing.

1. Run `tasks waiting` and `tasks ready --all-projects`, and call `cc_get_brief`. These work from any directory.
2. Lead with anything broken, then questions that hold up the most work. Give your recommendation for each, so Aaron can answer in a word.
3. Suggest two or three next moves that fit the time and energy Aaron mentioned. Read the tasks you suggest with `tasks show` first. Say which ones an agent can do alone.
4. Mention unsorted captures in one line. Leave `maintenance` and `parked` projects out unless something there is broken.

If Aaron answers a question in reply, record it with `tasks answer`.

## Sweep

Goal: everything Aaron wrote down ends up somewhere it will be acted on.

1. **Captures.** Read them with `cc_list_captures`. Treat a capture as a note to file, not permission to do the work. Search for an existing task first, then route each one:
   - Work for an agent: `tasks add` in the project that owns it, with `--project` if there's no checkout here.
   - Unclear, or a choice only Aaron can make: `tasks ask`, with your best reading of it.
   - A homelab fact, address, or hardware detail: the `homelab-docs` skill.
   - A someday idea with no repo: `10 - Focus/Project Ideas.md` in the vault, under `# Raw Ideas`.

   Once it's filed, close the capture with `cc_triage_capture` using `target: "dismissed"`. Never close one you couldn't file. Tell Aaron where each one went.
2. **Answers.** For each project with recently answered questions (`tasks list --all --project KEY`), check that the work behind the answer can move: file work it implies, and replan or drop work it ruled out.
3. **Drift**, when asked or on a schedule. Find `active` projects untouched for more than 14 days that have no open tasks, and ask once, with `tasks ask`, whether to keep or park each. Search all questions first, and don't ask again if Aaron already answered and nothing has changed. When checking the homelab, follow `homelab-debugging`, read-only. Anything broken is a Command and Control alert (`cc_raise_attention` with `kind: "alert"`, a `priority` and a stable `dedupeKey`).

## Scan

Goal: every real project is tracked, without clutter.

1. Compare local repos, homelab stacks and routes (see `$HOMELAB_REPO/docs/architecture.md`), and the vault's `35 - Project Ideation/` with `cc_list_projects`. Read only.
2. Group what's missing into active, deployed, and dormant or idea only.
3. Show Aaron the list before creating more than a couple with `cc_create_project`. Include `repoUrl`, which is how a project's tasks are matched.
4. Check that `tasks` runs in each active checkout. A repo without a remote needs `git config tasks.project NAME`. One with several remotes may need `git config tasks.remote NAME`.

## Vision

Goal: create or review why a project exists, what it's for, and what it isn't. Follow `project-docs` for what belongs in one.

1. Read `VISION.md` in the repo. If there isn't one, look for the project's note in `35 - Project Ideation/`.
2. To **distill** a new one, draft it and get Aaron's approval before saving it. With no repo yet, propose a note in `35 - Project Ideation/`.
3. To **re-anchor**, compare the vision with the project's open tasks and recent work. Say what still serves it, what doesn't, and what's missing. Ask Aaron about anything that conflicts. Never edit the vision without approval.

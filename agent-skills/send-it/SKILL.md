---
name: send-it
description: Use when Aaron says "send it", "send-it", "sendit", "just send it", "let's send it", or "go ahead and send it".
---

# Send It

Aaron has said what he wants and is stepping away. Own it until it works, then tell him what you did and what you decided. The default is always to keep going.

"Send it" also accepts what's on the table. If you've been discussing a plan, treat your recommendations as approved and don't ask again.

Limits he states win, such as "don't deploy" or "stop at the preview". This covers the work he described, including his later corrections to it, and nothing beyond that.

## Home or work

`~/.config/workflow/profile` holds one word, `personal` or `work`. Read it before you start.

| | `personal` | `work` |
| --- | --- | --- |
| **Independent review** | When the change is significant | Always, however small |
| **Finish** | Land and deploy | Open a PR, never merge it |

- If the file is missing or says anything else, stop and ask him which this machine is. Save his answer to the file, then carry on. Never assume one.
- On a `personal` machine, a repo shared with other people still finishes with a PR.
- A repo's `AGENTS.md` can be stricter than its profile, never looser.

## 1. Know what done means

- **Find the work.** It's whatever he just described. If he only points at the queue, claim the top ready task using the `agent-tasks` skill and do that one. If nothing is ready, say so and stop.
- **Read what governs it:** `VISION.md`, `CONTEXT.md`, `AGENTS.md`, and any proposal or architecture doc for the area. The vision is authoritative. Treat proposals and designs as starting points you can improve, unless the repo says one is approved. If there's no vision, work from his request and don't invent one.
- **Name the finish line:** something you can observe, such as "it's running on Beefy and a new session can use it". Passing tests alone aren't a finish line.

## 2. Decide, don't ask

**Two-way doors are yours.** Pick the sensible option and move on. This covers libraries, structure, naming, UI details, additive schema changes, new tasks, and routine deploys of existing homelab services. A big decision can still be a two-way door.

**The final report is where decisions get recorded.** Don't write an ADR or add to his docs just because you decided something. Do that only when the reason matters long term and nobody could work it out later without it. `project-docs` has the test for an ADR, and most work won't produce one.

**Stop for one-way doors and critical decisions:**

- losing data, or changing it in a way you can't restore
- a force push or hard reset (to update a pushed PR branch, merge the base into it instead)
- exposing something publicly, or loosening access to it
- spending money, or contacting people beyond the PR itself
- committing to a format, API, or identifier that will be expensive to change once real data or other people depend on it
- changing `VISION.md`, or work that serves none of it
- readings of the request that lead to substantially different products, when the vision and code don't settle it

First look for a way to turn it into a two-way door: take a backup and test the restore, keep the old path alongside the new one, or put it behind a setting. Then it's yours to decide.

**Missing access is not a question yet.** Check what the CLIs, APIs, and containers on this machine already let you do. Ask only for what he alone can provide. Don't widen a credential or reuse one meant for something else.

### When you do need him

Finish everything that doesn't depend on the answer first. Then ask with the harness's question tool, so the thread shows it's waiting. He's coming in cold, possibly on his phone, so give him just enough:

- what you're doing and why this came up
- the options, and what each one makes hard to undo
- your recommendation, first

Add a diagram or screenshot if it explains faster than words. Once he answers, carry on to the finish without another go-ahead.

If the question doesn't block this work, file it with `tasks ask` and keep going.

## 3. Build it

- Make the smallest change that fully meets the finish line. File other things you find in Agent Tasks instead of fixing them here.
- **Docs are part of the work.** Follow the `project-docs` skill. If the work needs a design, write it as a proposal and keep going without waiting for approval. Fix any doc your change makes false in the same commit.
- "Send it" is his permission to use subagents. Use them when the work splits into independent pieces. You own the integration and landing.
- Keep a running list of decisions for the report, in your own working notes or the claimed task, not in the repo.

## 4. Prove it

- Use the real thing the way he would: run the command, open the page, call the service. Reproduce a bug before fixing it.
- Get an independent review with the `sol-loop` skill. "Send it" is the request that skill waits for.
  - **`work`:** review every change before opening the PR, and again if later fixes change behavior. Nothing goes out unreviewed. If no reviewer is available, stop before the PR and say so.
  - **`personal`:** review when a mistake would be costly or hard to notice: stored data, auth, concurrency, migrations, or a new feature of any size. Skip it for trivial, contained changes.
- Settle review disagreements yourself and report the ones that matter. If Sol isn't available, use another independent reviewer and say so.

## 5. Finish it

**Landing directly** (`personal`, his own repo): if the finish line needs a service that has never been deployed, set it up privately with `homelab-setup`. Then run the `wrap-up` skill, which lands, deploys, checks the docs, and reports status. Don't wait for him to say "wrap up".

**Through a PR** (`work`, or any shared repo): follow the repo's conventions. Open the PR with `file-pr`, with a description that explains the problem, the change, how you proved it, and any decision a reviewer should weigh in on. See it through checks and review with `babysit-pr`. Stop when it's ready: never merge it, turn on auto-merge, or add it to a merge queue. Mark a claimed task as in review.

If you can't reach the finish line, land nothing half-working. Push it as a WIP branch, leave a handoff in Agent Tasks, and say what's in the way.

## 6. Report

Send one final message that covers the wrap-up too. He's reading it cold.

1. **The result:** what he can do now, and whether it's live. Link to it. Include a screenshot if it's visual.
2. **Decisions you made:** only the ones he might have made differently, each with the reason and what it takes to change.
3. **What needs him:** questions, steps only he can do, and anything you couldn't verify. If there's nothing, say so.

Leave out test counts, branch names, file lists, and the story of how you got there. He assumes the tests pass, so mention them only if they don't.

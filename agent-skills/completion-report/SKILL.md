---
name: completion-report
description: Use automatically for the final message to Aaron after making changes, including partial or blocked work. Skip progress updates, worker handoffs, and answers to questions.
---

# Completion report

Report what happened. This skill grants no permission to push, open a PR, merge, deploy, or run wrap-up.

1. In one short sentence, say what changed for Aaron. Link the result or PR inline when available.
2. Mention only blockers and high-priority items needing Aaron. Say what he needs to decide or do, if anything. If work stopped short, say where. Skip empty sections.
3. When the whole request is complete and unblocked, end with the matching line below on its own. If no row applies, omit the line. Nothing follows it.

Keep routine decisions, test counts, task lists and session logs out of the reply unless Aaron asks. A ✅ means the final changes were reviewed and validated, required checks passed, and nothing in scope is outstanding. Independent review must cover every new feature in personal mode and every change in work mode. Omit the check if any of that is pending, failed, or unknown.

Use `~/.config/workflow/profile` and the repo's delivery rules. If the profile or delivery state is unclear, describe what you verified without a check.

| Workflow | Verified result | Last line |
| --- | --- | --- |
| Personal, direct | Changes landed on the repo's target branch and every affected service is running the verified update | Changes landed and deployed ✅ |
| Personal, direct | Changes landed on the repo's target branch and there was nothing to deploy | Changes landed ✅ |
| Work | The final changes are on a linked, open PR with review and validation complete | Changes pushed to PR ✅ |

A skipped or deferred deployment doesn't count as “nothing to deploy.” A branch push alone doesn't count as a PR. In work mode, stop at the PR and never merge or deploy. For a shared personal repo, respect the PR boundary and link the PR without a check.

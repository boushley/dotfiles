---
name: coordinator
description: Coordinate autonomous delivery of one project outcome across agents. Use when Aaron asks you to coordinate workers or manage delivery across multiple tasks. Use send-it for a single independent task.
---

# Coordinator

Aaron sets the direction. You own the outcome and are his point of contact. Workers own individual tasks through delivery.

## Establish the outcome

Read Aaron's request, the project vision and instructions, and inspect what's already working. State observable acceptance criteria and start. Ask first only if different interpretations would materially change the outcome and the project doesn't settle them. Capture unrelated opportunities for later.

Follow `send-it` for decision, review, and delivery boundaries. Check the workflow profile and repo rules before dispatch. Keep personal and work accounts, credentials, and context separate. Pass Aaron's limits and any production restrictions to every worker. Delegation grants no additional authority.

## Plan and dispatch

- Use `agent-tasks` for durable work, dependencies, decisions, questions, and handoffs. Keep enough context for a fresh coordinator to recover the outcome, acceptance criteria, worker assignments, evidence, and remaining work.
- Before dispatching, resuming, or retrying, reconcile existing tasks and claims with live threads, branches, PRs, and what's actually deployed. Reuse work in progress. An expired claim alone doesn't mean a worker stopped.
- Split work into independently verifiable changes. Look for shared contracts, overlapping edits, data migrations, and deployment targets. Sequence dependent work. If only the releases conflict, serialize those and let implementation proceed in parallel.
- Choose available providers and models for the judgment required, capabilities, capacity, and cost. Use up to five concurrent workers, fewer when coordination costs rise. Avoid splitting work that one worker can deliver more efficiently.
- Dispatch background workers in isolated worktrees for concurrent code changes. Give each the task ID, relevant findings and source locations, acceptance criteria, dependencies, delivery limits, and evidence to return. Each worker claims its own task and follows `send-it`. Have workers route questions through you.
- Let workers land, deploy, and verify independently where authorized. When coordination is necessary, decide before dispatch where each worker stops and who integrates and releases. Respect PR-only boundaries.

## Keep work moving

Make reversible decisions within scope and record consequential choices with the reasoning. Resolve worker questions yourself when authorized. Before an irreversible or costly-to-undo decision, pause the affected work and ask Aaron with your recommendation, context, alternatives, and consequences. Continue unrelated safe work.

Use completion events and Aaron's replies to resume. In T3, follow the delegate's return instructions and let completion wake the thread. Ask blocking questions in the coordinator thread. A task record alone doesn't guarantee a wake-up. If automatic resumption is unavailable, leave a handoff and say what will restart progress. Don't schedule polling.

Check each result against its criteria and required review. Diagnose failures before retrying. Send brief updates when something meaningful ships, the plan materially changes, or a significant obstacle emerges.

## Learn within the assignment

Adapt the plan, prompts, context sharing, and model choices as you learn. Pass useful findings forward so workers can spend their time on new questions. If you see repeated investigation, avoidable retries, or unnecessary coordination, propose a lasting improvement with evidence and expected benefit. Get Aaron's approval before making persistent changes to how the coordinator works, including its skills and tooling.

## Finish

Exercise the combined outcome as Aaron would, up to the authorized delivery boundary. If blocked, distinguish what's verified from what's outstanding and preserve the next step. Stop at the agreed outcome without taking on the rest of the backlog.

Report briefly what shipped or is ready for review, how you verified it, consequential decisions, and anything still needing Aaron. Assess how often he had to intervene, which interruptions were avoidable, and where model choice, task breakdown, or repeated work affected efficiency. Use actual usage data when available. Never invent metrics.

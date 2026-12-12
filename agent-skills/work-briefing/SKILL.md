---
name: work-briefing
description: Generate a self-contained, scenario-driven interactive HTML work briefing to help Aaron quickly come up to speed on what was built, verify vision alignment, and judge quality/trust without reading raw code diffs. Use when asked for a work briefing, build walkthrough, readiness report, or "help me understand what was done / how much I should trust it". Do not use for quick single-topic sketches (use show-me) or daily cross-project portfolio briefs (use project-management).
---

# Work Briefing

Produce a self-contained, interactive HTML briefing that answers three questions without making Aaron read generated code:
1. **What was built and how does it actually work?**
2. **Does it meet his stated needs / vision?**
3. **Does it meet the quality bar for this project, and where are the real seams or risks?**

Reports are compiled from a validated JSON spec via `scripts/build-briefing.mjs` into `~/.cache/agent-briefings/` (auto-pruned after 14 days, with a bookmarkable `index.html` shelf).

## 1. Calibrate to the Project's Quality Bar

Before investigating, infer (or briefly confirm if unclear) the project's stakes:
- **Prototype / exploration:** Focus on workflow walkthrough + vision fit; omit `closingStrip` unless there is a glaring safety issue.
- **Personal daily-driver / homelab service:** Full workflow walkthrough, live screenshots, real-vs-stubbed seam checks, operational safety / blast-radius audit, and a `closingStrip` ("Before Daily-Driving").
- **Production / high-risk:** Add adversarial negative probing (auth/CORS/path traversal/invalid inputs) and flag mocked-over seams in beat cards and `closingStrip`.

## 2. Investigate Ground Truth (Read-Only on Repo & Vault)

Never modify repo files, user vaults, or live databases while briefing.
1. Read the project's `VISION.md`, `CONTEXT.md`, `AGENTS.md`, and any relevant proposal in `docs/proposals/` or `docs/archive/`, if present.
2. Inspect what was built and identify **3–5 core real-world user workflows** ("day-in-the-life" journeys) — NOT backend/frontend silos.
3. Verify reality empirically where safe:
   - Check external CLI/protocol seams against real installed binaries or live contracts (watch out for unit tests that mock away broken seams!).
   - If the project has a web UI, boot an isolated ephemeral instance on a temp port + temp DB under `/tmp/wb-<pid>/`, seed realistic sample data via the real API, and capture 3–4 PNG screenshots (Desktop + Phone if responsive) using the non-hanging CDP recipe in [references/schema-and-capture.md](references/schema-and-capture.md). **Never use `--headless=new --screenshot --virtual-time-budget`** on SSE/WebSocket apps—it hangs.
   - Always kill ephemeral servers/Chrome and delete `/tmp/wb-*` when done.

## 3. Hard Content & Visual Rules

- **Zero preamble / meta-commentary:** Jump straight to the verdict. Never write "Single-page readiness check of..." or explain what the document is for.
- **Zero git-plumbing chrome:** Do not put `branch:`, `head:`, or `diff: N files` pills in the header.
- **Zero vanity test metrics:** Never put `34/34 tests pass` or `% coverage` in the hero strip. Passing tests are assumed table stakes—only mention tests if they fail or if mocking masked a real-world failure.
- **Clickable hero metrics:** Every hero card (2–4 max) MUST jump directly to its backing section (`vision-alignment`, `scenario-explorer`, or `closing-strip`). Use `autoVisionPct: true` on the Vision Alignment card so the percentage is calculated deterministically from `visionPillars`.
- **Minimalist System Map + rich side inspector:** Diagram boxes show **ONLY the high-level component name** (`<= 26 chars`, single line—no subheadings, tech tags, or file counts). Push ownership, verified reality, blast radius, and clickable `file://` links into the node inspector panel.
- **Scenario-first centerpiece:** Each scenario defines its active `nodeStates` + `edgeStates` (lighting up the path on the SVG map), optional paired `screenshot`, and a beat-by-beat reality strip (`live` / `caveated` / `broken`).
- **Conditional closing strip + deterministic colors:** Include `closingStrip` only when the project stage calls for action gates or decisions. Never hand-write HTML or CSS color classes—all badges render strictly from `STATUS_META` and `PRIORITY_META` (`P0`=red, `P1`=amber, `P2`=blue, `P3`=muted).

## 4. Build, Validate & Deliver

1. Write your structured JSON spec to `/tmp/wb-spec.json` following [references/schema-and-capture.md](references/schema-and-capture.md) (pointing `screenshot.path` at your captured PNGs so the builder inlines them automatically).
2. Run the builder & validator (use the skill's own directory path):
   ```bash
   node <skill-dir>/scripts/build-briefing.mjs --input /tmp/wb-spec.json --slug <short-topic>
   ```
   Fix any validation errors until it exits `0`.
3. Clean up `/tmp/wb-*` temporary files.
4. Reply concisely with:
   - Clickable absolute link to the generated `.html` briefing (and mention the shelf `~/.cache/agent-briefings/index.html` if useful).
   - 2–3 sentences covering the headline verdict and any decision that needs Aaron's input—do not restate the full report in chat.

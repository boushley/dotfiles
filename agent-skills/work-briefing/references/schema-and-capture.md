# Schema & Live Screenshot Capture Reference

## 1. JSON Input Schema (`briefing.json`)

Pass this JSON to `node scripts/build-briefing.mjs --input /tmp/briefing.json --slug <topic>`.

```json
{
  "projectName": "Command & Control",
  "projectMark": "CC",
  "verdict": {
    "headline": "Core control plane works end-to-end; autonomous T3 dispatch breaks at the CLI seam.",
    "summary": "Structured project state, SSE live refresh, health alerts, and MCP reporting all work live. Two operational loops and the host CLI contract need fixes before daily-driving."
  },
  "heroMetrics": [
    {
      "label": "Vision Alignment",
      "autoVisionPct": true,
      "tone": "warning",
      "targetId": "vision-alignment"
    },
    {
      "label": "Workflows Live",
      "value": "2 of 4",
      "detail": "Phone check-in & outage alert live; dispatch & cron hit seams",
      "tone": "warning",
      "targetId": "scenario-explorer"
    },
    {
      "label": "Critical Seam",
      "value": "1 Blocker",
      "detail": "t3-bridge invokes nonexistent t3 thread subcommand",
      "tone": "danger",
      "targetId": "scenario-explorer",
      "targetScenarioId": "dispatch"
    },
    {
      "label": "Before Daily-Driving",
      "value": "4 P0/P1 Items",
      "detail": "CLI seam, fail-open auth, cron timezone, unwired loops",
      "tone": "danger",
      "targetId": "closing-strip",
      "targetClosingFilter": "P0"
    }
  ],
  "systemMap": {
    "nodes": [
      {
        "id": "web",
        "label": "Web & Phone UI",
        "col": 0,
        "row": 0,
        "status": "live",
        "owns": "Desktop overview and responsive Focus Mode with live SSE updates.",
        "reality": "Renders cleanly on 1440px and 390px; Closed/History tabs stay empty due to overview query filter.",
        "blastRadius": "UI-only; backend state and MCP remain intact.",
        "files": [
          { "label": "App.tsx", "path": "/abs/path/to/App.tsx" }
        ]
      }
    ],
    "edges": [
      { "id": "web-api", "from": "web", "to": "api" }
    ]
  },
  "scenarios": [
    {
      "id": "phone-checkin",
      "title": "Phone Check-In",
      "status": "live",
      "summary": "Open Focus Mode on mobile, glance active attention items, and capture a thought.",
      "focusNodeId": "web",
      "nodeStates": { "web": "live", "api": "live", "sqlite": "live" },
      "edgeStates": { "web-api": "live", "api-sqlite": "live" },
      "screenshot": {
        "path": "/tmp/wb-shots/phone-focus.png",
        "title": "Phone Focus Mode (390x844)",
        "caption": "Auto-switches to single-column Focus Mode below 768px.",
        "isPhone": true
      },
      "beats": [
        { "title": "Load Focus Mode", "status": "live", "detail": "Responsive media query renders active queue + quick capture bar." },
        { "title": "Save Quick Capture", "status": "live", "detail": "POST /api/captures writes to SQLite and pushes SSE update." }
      ]
    }
  ],
  "visionSourceNote": "Measured against Obsidian 35 - Project Ideation/Command and Control.md.",
  "visionPillars": [
    {
      "title": "Quick Capture & Triage",
      "status": "aligned",
      "evidence": "Hero capture bar works on Desktop and Phone; 5 triage targets persist cleanly."
    },
    {
      "title": "Autonomous T3 Dispatch",
      "status": "gap",
      "evidence": "Routing logic works, but host bridge calls nonexistent t3 thread CLI.",
      "gap": "Degrades to unverified deep-link fallback until bridged to real T3 API."
    }
  ],
  "closingStrip": {
    "title": "Before Daily-Driving",
    "navLabel": "Before Shipping",
    "subtitle": "Ranked by blast radius and real-world impact.",
    "items": [
      {
        "priority": "P0",
        "title": "Fix T3 CLI dispatch contract",
        "impact": "Every autonomous dispatch fails against installed t3 v0.1.0.",
        "action": "Switch dispatcher to T3 Code's Streamable HTTP /mcp protocol or accept deep-link Phase 1.",
        "files": [
          { "label": "t3-bridge.ts:204", "path": "/abs/path/to/t3-bridge.ts#L204" }
        ]
      }
    ]
  }
}
```

### Enum Reference (Enforced by Validator)
- `heroMetrics[].tone`: `success` | `warning` | `danger` | `info` | `muted`
- `heroMetrics[].targetId`: `hero` | `scenario-explorer` | `vision-alignment` | `closing-strip`
- `systemMap.nodes[].status`, `scenarios[].status`, `beats[].status`, `nodeStates[*]`: `live` | `caveated` | `broken`
- `edgeStates[*]`: `live` | `caveated` | `broken` | `fallback`
- `visionPillars[].status`: `aligned` (1.0) | `partial` (0.5) | `gap` (0.0)
- `closingStrip.items[].priority`: `P0` (red) | `P1` (amber) | `P2` (blue) | `P3` (muted)

---

## 2. Capturing Live UI Screenshots Safely (CDP Recipe)

**Never use `google-chrome --headless=new --screenshot --virtual-time-budget=...` on apps with SSE (`/api/events`) or WebSockets** — headless Chrome waits indefinitely for network idle and hangs the command.

Instead, launch headless Chrome once with `--remote-debugging-port` and capture all views over WebSocket CDP (`Emulation.setDeviceMetricsOverride` + `Page.captureScreenshot`) with a hard timeout:

```mjs
import { spawn } from 'node:child_process';
import fs from 'node:fs';

const CHROME = process.platform === 'darwin'
  ? '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome'
  : '/usr/bin/google-chrome';

const CDP_PORT = 9341;
const chrome = spawn(CHROME, [
  '--headless=new',
  '--disable-gpu',
  '--no-sandbox',
  '--hide-scrollbars',
  `--remote-debugging-port=${CDP_PORT}`,
  '--user-data-dir=/tmp/wb-chrome-profile',
  'about:blank',
], { stdio: 'ignore' });

// Hard safety timeout so capture can never hang
const killTimer = setTimeout(() => { chrome.kill('SIGKILL'); process.exit(1); }, 30000);

try {
  // Poll http://127.0.0.1:9341/json/list until a page target appears, connect via native WebSocket,
  // send Page.navigate, Emulation.setDeviceMetricsOverride({ width, height, deviceScaleFactor: 2, mobile }),
  // wait ~1000ms for render, then Page.captureScreenshot({ format: 'png' }) and write Buffer.from(data, 'base64').
} finally {
  clearTimeout(killTimer);
  chrome.kill('SIGTERM');
}
```

Always:
1. Run the app against an isolated temp DB/port (never production data or the real Obsidian vault).
2. Terminate the ephemeral app server + Chrome and delete `/tmp/wb-*` before finishing.

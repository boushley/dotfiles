#!/usr/bin/env node
/**
 * Compile a validated work-briefing JSON spec into a self-contained HTML artifact
 * under ~/.cache/agent-briefings/ (auto-pruning expired reports and updating index.html).
 *
 * Usage:
 *   node build-briefing.mjs --input /tmp/briefing.json [--slug v1-foundation] [--out-dir ~/.cache/agent-briefings] [--ttl-days 14]
 */

import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const TEMPLATE_PATH = path.resolve(__dirname, '..', 'assets', 'template.html');

const VALID_NODE_STATUS = new Set(['live', 'caveated', 'broken']);
const VALID_EDGE_STATUS = new Set(['live', 'caveated', 'broken', 'fallback']);
const VALID_VISION_STATUS = new Set(['aligned', 'partial', 'gap']);
const VALID_PRIORITY = new Set(['P0', 'P1', 'P2', 'P3']);
const VALID_TONES = new Set(['success', 'warning', 'danger', 'info', 'muted']);
const VALID_TARGETS = new Set(['hero', 'scenario-explorer', 'vision-alignment', 'closing-strip']);

function parseArgs(argv) {
  const args = {
    input: null,
    slug: null,
    outDir: process.env.AGENT_BRIEFINGS_DIR || path.join(os.homedir(), '.cache', 'agent-briefings'),
    ttlDays: Number(process.env.AGENT_BRIEFINGS_TTL_DAYS || 14),
    noPrune: false,
  };
  for (let i = 2; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--input' || a === '-i') args.input = argv[++i];
    else if (a === '--slug' || a === '-s') args.slug = argv[++i];
    else if (a === '--out-dir' || a === '-o') args.outDir = argv[++i];
    else if (a === '--ttl-days') args.ttlDays = Number(argv[++i]);
    else if (a === '--no-prune') args.noPrune = true;
    else if (!a.startsWith('-') && !args.input) args.input = a;
    else throw new Error(`Unknown argument: ${a}`);
  }
  if (!args.input) {
    throw new Error('Missing --input <briefing.json>');
  }
  if (args.outDir.startsWith('~/')) {
    args.outDir = path.join(os.homedir(), args.outDir.slice(2));
  }
  return args;
}

function slugify(str) {
  return String(str || 'briefing')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 48) || 'briefing';
}

function validateSpec(spec) {
  const errors = [];
  const req = (cond, msg) => { if (!cond) errors.push(msg); };

  req(typeof spec.projectName === 'string' && spec.projectName.trim().length > 0, 'projectName is required');
  req(spec.verdict && typeof spec.verdict.headline === 'string' && spec.verdict.headline.trim().length > 0, 'verdict.headline is required');
  req(spec.verdict && typeof spec.verdict.summary === 'string' && spec.verdict.summary.trim().length > 0, 'verdict.summary is required');

  // Guard against preamble meta-commentary in headline/summary
  if (spec.verdict?.summary && /^(this (document|briefing|report)|single-page readiness check)/i.test(spec.verdict.summary.trim())) {
    errors.push('verdict.summary starts with meta-commentary explaining the doc — jump straight to substance.');
  }

  // Hero metrics
  req(Array.isArray(spec.heroMetrics) && spec.heroMetrics.length >= 2 && spec.heroMetrics.length <= 4, 'heroMetrics must have 2 to 4 clickable cards');
  const hasClosing = !!(spec.closingStrip && Array.isArray(spec.closingStrip.items) && spec.closingStrip.items.length > 0);

  for (const [i, m] of (spec.heroMetrics || []).entries()) {
    req(typeof m.label === 'string' && m.label.trim().length > 0, `heroMetrics[${i}].label is required`);
    req(m.autoVisionPct || (typeof m.value === 'string' && m.value.trim().length > 0), `heroMetrics[${i}].value is required (unless autoVisionPct: true)`);
    req(VALID_TONES.has(m.tone), `heroMetrics[${i}].tone must be one of ${[...VALID_TONES].join(', ')}`);
    req(VALID_TARGETS.has(m.targetId), `heroMetrics[${i}].targetId "${m.targetId}" must be one of ${[...VALID_TARGETS].join(', ')}`);
    if (m.targetId === 'closing-strip' && !hasClosing) {
      errors.push(`heroMetrics[${i}] targets "closing-strip", but closingStrip has no items`);
    }
    const combined = `${m.label || ''} ${m.value || ''}`;
    if (/\b\d+\s*\/\s*\d+\s*tests?\b|\btests?\s*pass(ed|ing)?\b|\bcoverage\b/i.test(combined)) {
      errors.push(`heroMetrics[${i}] ("${m.label}: ${m.value}") looks like a vanity test-count/coverage card — drop it (passing tests are table stakes).`);
    }
  }

  // System map
  const nodes = spec.systemMap?.nodes || [];
  const edges = spec.systemMap?.edges || [];
  req(nodes.length >= 2 && nodes.length <= 12, 'systemMap.nodes must have 2 to 12 major components');
  const nodeIds = new Set();
  const gridCells = new Set();
  for (const [i, n] of nodes.entries()) {
    req(typeof n.id === 'string' && n.id.length > 0, `systemMap.nodes[${i}].id is required`);
    req(!nodeIds.has(n.id), `Duplicate node id: ${n.id}`);
    nodeIds.add(n.id);
    req(typeof n.label === 'string' && n.label.trim().length > 0, `node ${n.id} missing label`);
    if (n.label && (n.label.includes('\n') || n.label.length > 26)) {
      errors.push(`node "${n.id}" label "${n.label}" is too verbose (keep diagram boxes minimalist: <= 26 chars, single line, component name only).`);
    }
    req(Number.isInteger(n.col) && n.col >= 0, `node ${n.id} needs non-negative integer col`);
    req(Number.isInteger(n.row) && n.row >= 0, `node ${n.id} needs non-negative integer row`);
    const cell = `${n.col},${n.row}`;
    req(!gridCells.has(cell), `node ${n.id} collides on grid cell (${cell})`);
    gridCells.add(cell);
    req(VALID_NODE_STATUS.has(n.status), `node ${n.id} status "${n.status}" invalid`);
    req(typeof n.owns === 'string' && n.owns.trim().length > 0, `node ${n.id} missing "owns" description`);
  }

  const edgeIds = new Set();
  for (const [i, e] of edges.entries()) {
    req(typeof e.id === 'string' && e.id.length > 0, `systemMap.edges[${i}].id is required`);
    req(!edgeIds.has(e.id), `Duplicate edge id: ${e.id}`);
    edgeIds.add(e.id);
    req(nodeIds.has(e.from), `edge ${e.id} references unknown from node "${e.from}"`);
    req(nodeIds.has(e.to), `edge ${e.id} references unknown to node "${e.to}"`);
  }

  // Scenarios
  const scenarios = spec.scenarios || [];
  req(scenarios.length >= 2 && scenarios.length <= 6, 'scenarios must have 2 to 6 real user workflows');
  const scenarioIds = new Set();
  for (const [i, s] of scenarios.entries()) {
    req(typeof s.id === 'string' && s.id.length > 0, `scenarios[${i}].id is required`);
    req(!scenarioIds.has(s.id), `Duplicate scenario id: ${s.id}`);
    scenarioIds.add(s.id);
    req(typeof s.title === 'string' && s.title.trim().length > 0, `scenario ${s.id} missing title`);
    req(VALID_NODE_STATUS.has(s.status), `scenario ${s.id} status "${s.status}" invalid`);
    req(Array.isArray(s.beats) && s.beats.length >= 2, `scenario ${s.id} needs at least 2 beats`);
    for (const [nid, st] of Object.entries(s.nodeStates || {})) {
      req(nodeIds.has(nid), `scenario ${s.id} nodeStates references unknown node "${nid}"`);
      req(VALID_NODE_STATUS.has(st), `scenario ${s.id} nodeStates["${nid}"] status "${st}" invalid`);
    }
    for (const [eid, st] of Object.entries(s.edgeStates || {})) {
      req(edgeIds.has(eid), `scenario ${s.id} edgeStates references unknown edge "${eid}"`);
      req(VALID_EDGE_STATUS.has(st), `scenario ${s.id} edgeStates["${eid}"] status "${st}" invalid`);
    }
    for (const [bi, b] of (s.beats || []).entries()) {
      req(VALID_NODE_STATUS.has(b.status), `scenario ${s.id} beats[${bi}].status "${b.status}" invalid`);
      req(typeof b.title === 'string' && b.title.trim().length > 0, `scenario ${s.id} beats[${bi}].title missing`);
    }
  }

  for (const [i, m] of (spec.heroMetrics || []).entries()) {
    if (m.targetScenarioId) {
      req(scenarioIds.has(m.targetScenarioId), `heroMetrics[${i}].targetScenarioId "${m.targetScenarioId}" not found in scenarios`);
    }
  }

  // Vision pillars
  const pillars = spec.visionPillars || [];
  req(pillars.length >= 1, 'visionPillars must have at least 1 pillar');
  for (const [i, p] of pillars.entries()) {
    req(typeof p.title === 'string' && p.title.trim().length > 0, `visionPillars[${i}].title missing`);
    req(VALID_VISION_STATUS.has(p.status), `visionPillars[${i}].status "${p.status}" must be aligned | partial | gap`);
    req(typeof p.evidence === 'string' && p.evidence.trim().length > 0, `visionPillars[${i}].evidence missing`);
  }

  // Optional closing strip
  if (hasClosing) {
    req(typeof spec.closingStrip.title === 'string' && spec.closingStrip.title.trim().length > 0, 'closingStrip.title is required');
    for (const [i, item] of spec.closingStrip.items.entries()) {
      req(VALID_PRIORITY.has(item.priority), `closingStrip.items[${i}].priority "${item.priority}" must be P0 | P1 | P2 | P3`);
      req(typeof item.title === 'string' && item.title.trim().length > 0, `closingStrip.items[${i}].title missing`);
      req(typeof item.impact === 'string' && item.impact.trim().length > 0, `closingStrip.items[${i}].impact missing`);
    }
  }

  if (errors.length > 0) {
    throw new Error(`Briefing validation failed (${errors.length} issue${errors.length === 1 ? '' : 's'}):\n- ${errors.join('\n- ')}`);
  }
}

function inlineScreenshots(spec, baseDir) {
  const cloned = structuredClone(spec);
  for (const s of cloned.scenarios || []) {
    if (!s.screenshot) continue;
    if (!s.screenshot.dataUri && s.screenshot.path) {
      const resolved = path.isAbsolute(s.screenshot.path)
        ? s.screenshot.path
        : path.resolve(baseDir, s.screenshot.path);
      if (!fs.existsSync(resolved)) {
        throw new Error(`Screenshot file not found for scenario "${s.id}": ${resolved}`);
      }
      const ext = path.extname(resolved).toLowerCase();
      const mime = ext === '.jpg' || ext === '.jpeg' ? 'image/jpeg' : ext === '.webp' ? 'image/webp' : 'image/png';
      const b64 = fs.readFileSync(resolved).toString('base64');
      s.screenshot.dataUri = `data:${mime};base64,${b64}`;
      delete s.screenshot.path;
    }
  }
  return cloned;
}

function escapeHtmlAttr(str) {
  return String(str || '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
}

function verifyGeneratedHtml(html, filename) {
  const styleBlocks = [...html.matchAll(/<style[^>]*>([\s\S]*?)<\/style>/gi)].map((m) => m[1]).join('\n');
  const vhMatches = styleBlocks.match(/\d+vh\b/g) || [];
  if (vhMatches.length > 0) {
    throw new Error(`Generated HTML contains forbidden vh CSS units: ${vhMatches.join(', ')}`);
  }
  const cdnMatches = html.match(/<(script|link)[^>]+(src|href)=["']https?:\/\//gi) || [];
  if (cdnMatches.length > 0) {
    throw new Error(`Generated HTML references external CDN assets: ${cdnMatches.join(', ')}`);
  }
  const scriptBlocks = [...html.matchAll(/<script[^>]*>([\s\S]*?)<\/script>/gi)].map((m) => m[1]);
  for (const [i, code] of scriptBlocks.entries()) {
    new vm.Script(code, { filename: `${filename}#script${i}` });
  }
}

// Files carry a generator marker so pruning and the shelf only touch output this
// script wrote. Legacy patterns recognize files written before the markers existed.
const BRIEFING_MARKER = '<meta name="generator" content="work-briefing" />';
const SHELF_MARKER = '<meta name="generator" content="work-briefing-shelf" />';
const LEGACY_BRIEFING_RE = /const DATA = \{[\s\S]*?\};\s*\n\s*\/\* Single canonical enum -> semantic color map/;
const LEGACY_SHELF_RE = /<title>Work Briefings<\/title>[\s\S]*<h1>Recent Work Briefings<\/h1>/;

function isGeneratedBriefing(content) {
  return content.includes(BRIEFING_MARKER) || LEGACY_BRIEFING_RE.test(content);
}

function isGeneratedShelf(content) {
  return content.includes(SHELF_MARKER) || LEGACY_SHELF_RE.test(content);
}

function generatedBriefingEntries(outDir) {
  const found = [];
  for (const entry of fs.readdirSync(outDir, { withFileTypes: true })) {
    if (!entry.isFile() || !entry.name.endsWith('.html') || entry.name === 'index.html') continue;
    const full = path.join(outDir, entry.name);
    const content = fs.readFileSync(full, 'utf8');
    if (!isGeneratedBriefing(content)) continue;
    found.push({ name: entry.name, full, content, stat: fs.statSync(full) });
  }
  return found;
}

// Refuse to replace files this script did not write, including symlinks.
function assertWritable(file, isOurs, what) {
  let stat;
  try {
    stat = fs.lstatSync(file);
  } catch (err) {
    if (err.code === 'ENOENT') return;
    throw err;
  }
  if (!stat.isFile() || !isOurs(fs.readFileSync(file, 'utf8'))) {
    throw new Error(`Refusing to overwrite ${file}: it is not a ${what} generated by build-briefing.mjs. Choose another --out-dir or --slug.`);
  }
}

function pruneOldBriefings(outDir, ttlDays) {
  if (!Number.isFinite(ttlDays) || ttlDays <= 0) return [];
  const cutoffMs = Date.now() - ttlDays * 24 * 60 * 60 * 1000;
  const pruned = [];
  for (const { name, full, stat } of generatedBriefingEntries(outDir)) {
    if (stat.mtimeMs < cutoffMs) {
      fs.unlinkSync(full);
      pruned.push(name);
    }
  }
  return pruned;
}

function rebuildShelfIndex(outDir, ttlDays) {
  const entries = [];
  for (const { name, content, stat } of generatedBriefingEntries(outDir)) {
    const titleMatch = content.match(/<title>([^<]+)<\/title>/i);
    const title = titleMatch ? titleMatch[1] : name;
    let headline = '';
    const dataMatch = content.match(/const DATA = (\{[\s\S]*?\});\s*\n\s*\/\* Single canonical/);
    if (dataMatch) {
      try {
        const parsed = JSON.parse(dataMatch[1]);
        headline = parsed.verdict?.headline || '';
      } catch {}
    }
    entries.push({
      name,
      title,
      headline,
      mtimeMs: stat.mtimeMs,
      date: new Date(stat.mtimeMs).toISOString().slice(0, 16).replace('T', ' '),
    });
  }
  entries.sort((a, b) => b.mtimeMs - a.mtimeMs);

  const rows = entries.map((e) => `
    <a class="row" href="./${encodeURIComponent(e.name)}">
      <div class="row__top">
        <strong>${escapeHtmlAttr(e.title)}</strong>
        <span class="meta">${escapeHtmlAttr(e.date)}</span>
      </div>
      ${e.headline ? `<div class="headline">${escapeHtmlAttr(e.headline)}</div>` : ''}
    </a>
  `).join('');

  const shelfHtml = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
${SHELF_MARKER}
<title>Work Briefings</title>
<style>
  :root { color-scheme: dark; }
  body { margin: 0; padding: 32px 24px; background: #081310; color: #e7f1ec; font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Inter, sans-serif; }
  main { max-width: 820px; margin: 0 auto; }
  h1 { margin: 0 0 6px; font-size: 20px; }
  p { margin: 0 0 20px; font-size: 13px; color: #93a89f; }
  .list { display: flex; flex-direction: column; gap: 10px; }
  .row { display: block; padding: 14px 16px; border-radius: 8px; background: #0e1b17; border: 1px solid #2b4139; color: inherit; text-decoration: none; }
  .row:hover { background: #15241e; border-color: #557368; }
  .row__top { display: flex; justify-content: space-between; gap: 12px; align-items: baseline; }
  .meta { font-family: ui-monospace, SFMono-Regular, Menlo, monospace; font-size: 12px; color: #93a89f; }
  .headline { margin-top: 6px; font-size: 13px; color: #93a89f; }
</style>
</head>
<body>
<main>
  <h1>Recent Work Briefings</h1>
  <p>Auto-pruned after ${ttlDays} days. ${entries.length} active briefing${entries.length === 1 ? '' : 's'}.</p>
  <div class="list">${rows || '<p>No active briefings.</p>'}</div>
</main>
</body>
</html>`;

  fs.writeFileSync(path.join(outDir, 'index.html'), shelfHtml, 'utf8');
}

function main() {
  const args = parseArgs(process.argv);
  const inputPath = path.resolve(args.input);
  const rawSpec = JSON.parse(fs.readFileSync(inputPath, 'utf8'));

  validateSpec(rawSpec);
  const enriched = inlineScreenshots(rawSpec, path.dirname(inputPath));

  const template = fs.readFileSync(TEMPLATE_PATH, 'utf8');
  const safeJson = JSON.stringify(enriched).replace(/<\/script>/gi, '<\\/script>');
  // Function replacers keep $&, $$, $` and $' in the content literal. The marker is
  // added here, not in the template, so a copy of the raw template never looks generated.
  const html = template
    .replace('<title>__BRIEFING_TITLE__</title>', () => `${BRIEFING_MARKER}\n<title>${escapeHtmlAttr(enriched.projectName)}</title>`)
    .replace('__BRIEFING_DATA_JSON__', () => safeJson);

  fs.mkdirSync(args.outDir, { recursive: true });
  const datePart = new Date().toISOString().slice(0, 10);
  const projSlug = slugify(enriched.projectName);
  const topicSlug = args.slug ? `-${slugify(args.slug)}` : '';
  const outName = `${projSlug}-${datePart}${topicSlug}.html`;
  const outPath = path.join(args.outDir, outName);

  verifyGeneratedHtml(html, outName);
  assertWritable(path.join(args.outDir, 'index.html'), isGeneratedShelf, 'shelf index');
  assertWritable(outPath, isGeneratedBriefing, 'briefing');
  fs.writeFileSync(outPath, html, 'utf8');

  const pruned = args.noPrune ? [] : pruneOldBriefings(args.outDir, args.ttlDays);
  rebuildShelfIndex(args.outDir, args.ttlDays);

  console.log(JSON.stringify({
    ok: true,
    outputPath: outPath,
    shelfIndexPath: path.join(args.outDir, 'index.html'),
    bytes: Buffer.byteLength(html, 'utf8'),
    prunedCount: pruned.length,
    pruned,
  }, null, 2));
}

try {
  main();
} catch (err) {
  console.error(err.message);
  process.exit(1);
}

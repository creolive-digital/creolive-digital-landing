#!/usr/bin/env node
'use strict';
/**
 * qa-runner.js — Runs all Playwright spec files story-by-story,
 * updating docs/qa-documentation.html after each story.
 */

const { execSync } = require('child_process');
const fs = require('fs');
const path = require('path');

const HTML_PATH = path.join(__dirname, '../docs/qa-documentation.html');

// ── Read & write HTML state ──────────────────────────────────────────────────

function readHtml() {
  return fs.readFileSync(HTML_PATH, 'utf8');
}

/**
 * Replace the data section in the HTML file (everything from
 * `const testRun = ` to just before `// ── AUTO-REFRESH ──`)
 */
function writeState(testRun, stories) {
  let html = readHtml();

  const dataStart = html.indexOf('\nconst testRun = ');
  const autoRefreshStart = html.indexOf('\n// ── AUTO-REFRESH ──');

  if (dataStart === -1 || autoRefreshStart === -1) {
    console.error('Could not find data section in HTML');
    process.exit(1);
  }

  const newDataSection =
    '\nconst testRun = ' + JSON.stringify(testRun, null, 2) + ';\n\n' +
    'const stories = ' + JSON.stringify(stories, null, 2) + ';\n';

  html = html.substring(0, dataStart) + newDataSection + html.substring(autoRefreshStart);
  fs.writeFileSync(HTML_PATH, html, 'utf8');
}

/** Parse testRun and stories out of the HTML file using eval */
function readState() {
  const html = readHtml();

  // Extract testRun block
  const trIdx = html.indexOf('const testRun = ');
  if (trIdx === -1) throw new Error('testRun not found in HTML');

  // Extract stories block
  const stIdx = html.indexOf('const stories = [');
  if (stIdx === -1) throw new Error('stories not found in HTML');

  // Find end of testRun object
  let depth = 0, trEnd = -1;
  for (let i = trIdx + 'const testRun = '.length; i < html.length; i++) {
    if (html[i] === '{') depth++;
    else if (html[i] === '}') { depth--; if (depth === 0) { trEnd = i + 1; break; } }
  }

  // Find end of stories array
  depth = 0;
  let stEnd = -1;
  for (let i = stIdx + 'const stories = '.length; i < html.length; i++) {
    if (html[i] === '[') depth++;
    else if (html[i] === ']') { depth--; if (depth === 0) { stEnd = i + 1; break; } }
  }

  const testRunSrc = html.substring(trIdx + 'const testRun = '.length, trEnd);
  const storiesSrc = html.substring(stIdx + 'const stories = '.length, stEnd);

  // Use vm for safe eval
  const vm = require('vm');
  const testRun = vm.runInNewContext('(' + testRunSrc + ')');
  const stories = vm.runInNewContext(storiesSrc);

  return { testRun, stories };
}

// ── Playwright runner ────────────────────────────────────────────────────────

function runSpec(specFile) {
  try {
    const output = execSync(
      `npx playwright test ${specFile} --reporter=json`,
      { cwd: __dirname, timeout: 120000, encoding: 'utf8', stdio: ['pipe', 'pipe', 'pipe'] }
    );
    return parsePlaywrightJson(output);
  } catch (err) {
    // playwright exits non-zero on failure but still outputs JSON
    const raw = (err.stdout || '') + (err.stderr || '');
    try {
      return parsePlaywrightJson(raw);
    } catch {
      return { error: String(err.message || err).substring(0, 300), tests: [] };
    }
  }
}

function parsePlaywrightJson(raw) {
  const jsonStart = raw.indexOf('{');
  if (jsonStart === -1) return { tests: [], error: 'No JSON output' };

  let json;
  try {
    json = JSON.parse(raw.substring(jsonStart));
  } catch {
    // Try to find last complete JSON
    const jsonEnd = raw.lastIndexOf('}') + 1;
    json = JSON.parse(raw.substring(jsonStart, jsonEnd));
  }

  const tests = [];

  function walkSuites(suites) {
    if (!suites) return;
    for (const suite of suites) {
      if (suite.specs) {
        for (const spec of suite.specs) {
          const test = spec.tests && spec.tests[0];
          let result = 'skip';
          let error = '';
          let skipReason = '';

          if (test) {
            const res = test.results && test.results[0];
            if (res) {
              if (res.status === 'passed') result = 'pass';
              else if (res.status === 'failed' || res.status === 'timedOut') {
                result = 'fail';
                if (res.errors && res.errors.length) {
                  error = res.errors.map(e => (e.message || e.value || '')).join(' | ');
                  error = error.replace(/\n/g, ' ').substring(0, 250);
                }
              } else {
                result = 'skip';
                // try to get skip reason
                if (test.annotations) {
                  const ann = test.annotations.find(a => a.type === 'skip' || a.type === 'fixme');
                  if (ann && ann.description) skipReason = ann.description;
                }
              }
            }
          }

          tests.push({ title: spec.title, result, error, skipReason });
        }
      }
      if (suite.suites) walkSuites(suite.suites);
    }
  }

  walkSuites(json.suites);
  return { tests, stats: json.stats };
}

// ── Story → spec file mapping ─────────────────────────────────────────────────

function findSpecFile(storyId) {
  // e.g. US-01-01 → tests/e2e/US-01/US-01-01-*.spec.ts
  const dir = path.join(__dirname, 'tests', 'e2e', storyId.substring(0, 5));
  if (!fs.existsSync(dir)) return null;
  const files = fs.readdirSync(dir);
  const match = files.find(f => f.startsWith(storyId) && f.endsWith('.spec.ts'));
  return match ? path.join('tests', 'e2e', storyId.substring(0, 5), match).replace(/\\/g, '/') : null;
}

// ── Main ──────────────────────────────────────────────────────────────────────

async function main() {
  let { testRun, stories } = readState();
  console.log(`\n▶ QA Runner — ${stories.length} stories, ${testRun.totalToTest} to test\n`);

  // Collect all pending-run stories
  const toTest = stories.filter(s => s.status === 'pending-run' || s.status === 'running');
  console.log(`  Found ${toTest.length} stories in pending-run state\n`);

  // Reset any 'running' stories back to pending-run (resume after crash)
  for (const s of stories) {
    if (s.status === 'running') s.status = 'pending-run';
  }

  let testedCount = stories.filter(s => ['pass','fail','partial','skip'].includes(s.status)).length;

  for (const story of toTest) {
    // Mark as running
    const idx = stories.findIndex(s => s.id === story.id);
    stories[idx].status = 'running';
    testRun.runStatus = 'running';
    testRun.testedSoFar = testedCount;
    writeState(testRun, stories);

    console.log(`▶ [${testedCount + 1}/${testRun.totalToTest}] ${story.id} · ${story.title}`);

    const specFile = findSpecFile(story.id);
    if (!specFile) {
      stories[idx].status = 'skip';
      stories[idx].skipReason = 'Spec file not found';
      console.log(`  — skip (no spec file)\n`);
    } else {
      const { tests, error } = runSpec(specFile);

      if (!tests || tests.length === 0) {
        stories[idx].status = 'skip';
        stories[idx].skipReason = error || 'No tests found';
        console.log(`  — skip (${error || 'no tests'})\n`);
      } else {
        // Map test results to criteria
        const criteria = stories[idx].criteria || [];
        for (let i = 0; i < criteria.length; i++) {
          const t = tests[i];
          if (t) {
            criteria[i].result = t.result;
            criteria[i].error = t.error || '';
            criteria[i].skipReason = t.skipReason || '';
          }
        }
        stories[idx].criteria = criteria;

        // Compute story status
        const passed  = tests.filter(t => t.result === 'pass').length;
        const failed  = tests.filter(t => t.result === 'fail').length;
        const skipped = tests.filter(t => t.result === 'skip').length;
        const total   = tests.length;

        if (failed > 0 && passed > 0) stories[idx].status = 'partial';
        else if (failed > 0)          stories[idx].status = 'fail';
        else if (passed === total)     stories[idx].status = 'pass';
        else if (skipped === total)    stories[idx].status = 'skip';
        else if (passed > 0)          stories[idx].status = 'partial';
        else                          stories[idx].status = 'skip';

        const icon = { pass: '✓', fail: '✗', partial: '~', skip: '—' };
        console.log(`  ${icon[stories[idx].status] || '?'} ${stories[idx].status}  (${passed} pass, ${failed} fail, ${skipped} skip of ${total})\n`);
      }
    }

    testedCount++;

    // Update running totals
    testRun.testedSoFar = testedCount;
    testRun.pass    = stories.filter(s => s.status === 'pass').length;
    testRun.fail    = stories.filter(s => s.status === 'fail').length;
    testRun.partial = stories.filter(s => s.status === 'partial').length;
    testRun.skip    = stories.filter(s => s.status === 'skip').length;
    testRun.notImplemented = stories.filter(s => s.status === 'not-implemented').length;

    writeState(testRun, stories);
  }

  // Finalize
  testRun.runStatus = 'done';
  testRun.testedSoFar = testRun.totalToTest;
  writeState(testRun, stories);

  // Summary
  const total = stories.length;
  console.log('━'.repeat(44));
  console.log(`  QA Run Complete — ${testRun.date}`);
  console.log('━'.repeat(44));
  console.log(`  Total Stories   : ${total}`);
  console.log(`  Pass            : ${testRun.pass}  ✓`);
  console.log(`  Fail            : ${testRun.fail}  ✗`);
  console.log(`  Partial         : ${testRun.partial}  ~`);
  console.log(`  Skipped         : ${testRun.skip}`);
  console.log(`  Not Implemented : ${testRun.notImplemented}`);
  console.log('━'.repeat(44));

  const failed = stories.filter(s => s.status === 'fail' || s.status === 'partial');
  if (failed.length) {
    console.log('  Failed/Partial Stories:');
    for (const s of failed) {
      console.log(`    ✗ ${s.id} · ${s.title}`);
      for (const c of (s.criteria || [])) {
        if (c.result === 'fail') {
          console.log(`      - ${c.text.substring(0, 70)}: ${(c.error || '').substring(0, 100)}`);
        }
      }
    }
    console.log('━'.repeat(44));
  }

  console.log(`  Full report: docs/qa-documentation.html`);
  console.log('━'.repeat(44) + '\n');
}

main().catch(err => {
  console.error('Runner failed:', err);
  process.exit(1);
});

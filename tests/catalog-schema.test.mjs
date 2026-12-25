import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { BUILTIN_PROMPTS, CATEGORIES, SOURCES, getLocalizedCatalog } from '../src/data/catalog.mjs';
import { MAX_PROMPT_LENGTH, SCENARIO_IDS, SOURCE_IDS, validatePrompt, validatePromptPack } from '../src/data/schema.mjs';
import { MAX_TERMINAL_TEXT_CHARS, formatTerminalPayload } from '../src/core/terminal-paste.mjs';
import { extractVariables, renderPromptTemplate, resolveVariableDefs } from '../src/core/templates.mjs';
import { ZH_SAMPLES } from './fixtures/bilingual-samples-zh.mjs';

test('built-in catalog delivers 500+ curated prompts across 14 curated sources and 7 scenarios', () => {
  const expectedSources = [
    'anthropic-docs',
    'anthropic-cookbook',
    'openai-docs',
    'openai-cookbook',
    'antigravity-docs',
    'claude-code-internals',
    'addy-osmani',
    'matt',
    'poteto',
    'thought-leaders',
    'x-viral',
    'retro-reflection',
    'community-patterns',
    'li-jigang',
    'liu-xiaopai',
  ];
  assert.ok(BUILTIN_PROMPTS.length >= 500, `Expected >=500 built-in prompts, got ${BUILTIN_PROMPTS.length}`);
  assert.equal(BUILTIN_PROMPTS.length, 574);
  assert.equal(SOURCES.length, 16);
  assert.equal(CATEGORIES.length, 7);
  assert.deepEqual(CATEGORIES.map((c) => c.id), SCENARIO_IDS);

  for (const src of expectedSources) {
    const count = BUILTIN_PROMPTS.filter((p) => p.sourceId === src).length;
    assert.ok(count >= 12, `Expected >=12 prompts for source ${src}, got ${count}`);
  }
  for (const cat of SCENARIO_IDS) {
    const count = BUILTIN_PROMPTS.filter((p) => p.category === cat).length;
    assert.ok(count >= 5, `Expected >=5 prompts for category ${cat}, got ${count}`);
  }

  // Verify Addy Osmani replaced Viktor Oddy completely.
  const allText = JSON.stringify(BUILTIN_PROMPTS);
  assert.equal(/\bviktor\s*oddy\b|@viktoroddy|leader-oddy/i.test(allText), false, 'Stale Viktor Oddy reference found');
  assert.ok(BUILTIN_PROMPTS.some((p) => p.sourceId === 'addy-osmani' && p.authorHandle === '@addyosmani'));
  assert.ok(BUILTIN_PROMPTS.some((p) => p.sourceId === 'liu-xiaopai'));
  assert.ok(BUILTIN_PROMPTS.some((p) => p.id === 'cc-int-insights-facets'));
  assert.ok(BUILTIN_PROMPTS.some((p) => p.id === 'cc-design-html-artifact'));
  assert.ok(BUILTIN_PROMPTS.some((p) => p.id === 'cc-design-system-extract'));

  for (const xId of [
    'poteto-x-delusional-100x-faster',
    'poteto-x-delusional-delete-half',
    'poteto-x-delusional-bug-property-tests',
    'poteto-x-delusional-prove-invariants',
    'leader-karpathy-x-llm-wiki',
    'leader-thariq-x-impl-notes-html',
    'leader-tibo-x-parallel-subagents-swarm',
    'matt-pocock-x-ralph-afk-loop',
    'addy-x-anti-comprehension-debt',
    'agy-four-part-spec',
    'agy-five-pattern-router',
    'agy-learn-session-capture',
    'leader-boris-coworker-3-rules',
    'leader-boris-bitter-lesson-prune',
    'leader-boris-verification-beats-prompting',
  ]) {
    assert.ok(BUILTIN_PROMPTS.some((p) => p.id === xId), `Missing Iteration 6 X prompt: ${xId}`);
  }

  const leaderHandles = BUILTIN_PROMPTS.filter((p) => p.sourceId === 'thought-leaders').map((p) => p.authorHandle);
  for (const handle of ['@thsottiaux', '@karpathy', '@trq212', '@bcherny']) {
    assert.ok(leaderHandles.includes(handle), `Missing verified handle: ${handle}`);
  }

  const ljgPrompts = BUILTIN_PROMPTS.filter((p) => p.sourceId === 'li-jigang');
  assert.ok(ljgPrompts.length >= 16);
  assert.ok(ljgPrompts.every((p) => p.category === 'humanities-thinking' && p.prompt.includes('(defun ')));
});

test('every built-in prompt passes strict schema validation, push cap, dedupe, variable parity, pinned URLs, and English-only module rule', () => {
  const pinnedRepos = [
    'openai/codex',
    'anthropics/claude-cookbooks',
    'anthropics/courses',
    'anthropics/prompt-eng-interactive-tutorial',
    'anthropics/claude-code',
    'anthropics/claude-plugins-official',
    'anthropics/claude-quickstarts',
    'openai/openai-cookbook',
    'openai/openai-agents-python',
    'openai/skills',
    'danielmiessler/Fabric',
    'obra/superpowers',
  ];
  const ids = new Set();
  const bodies = new Set();
  for (const raw of BUILTIN_PROMPTS) {
    assert.ok(!ids.has(raw.id), `Duplicate prompt id: ${raw.id}`);
    ids.add(raw.id);
    const normBody = raw.prompt.replace(/\s+/g, ' ').trim();
    assert.ok(!bodies.has(normBody), `Duplicate EN prompt body: ${raw.id}`);
    bodies.add(normBody);
    const res = validatePrompt(raw, { origin: 'builtin' });
    assert.equal(res.ok, true, `Validation failed for ${raw.id}: ${res.error}`);
    assert.equal(res.prompt.prompt, raw.prompt, `${raw.id} EN prompt must have no leading/trailing whitespace drift`);
    assert.ok(SOURCE_IDS.includes(res.prompt.sourceId));
    assert.ok(raw.whenToUse.length > 10, `${raw.id} missing whenToUse`);
    assert.ok(raw.avoidWhen.length > 10, `${raw.id} missing avoidWhen`);
    assert.ok(raw.anatomy.length >= 2, `${raw.id} needs >=2 anatomy items`);
    assert.ok(raw.bestModels.length >= 1, `${raw.id} needs bestModels`);
    assert.ok(raw.prompt.length <= MAX_TERMINAL_TEXT_CHARS, `${raw.id} exceeds push cap (${raw.prompt.length})`);
    const enRendered = renderPromptTemplate(raw.prompt, {}, resolveVariableDefs(raw)).text;
    const enPayload = formatTerminalPayload(enRendered, { pasteMode: 'bracketed', supportsBracketedPaste: true });
    assert.equal(enPayload.exceedsLimit, false, `${raw.id} EN default bracketed payload exceeds push cap (${enPayload.charsSent})`);
    assert.ok(enPayload.text.length <= MAX_TERMINAL_TEXT_CHARS, `${raw.id} EN default bracketed payload exceeds push cap (${enPayload.text.length})`);
    const declaredVars = raw.variables.map((v) => v.name).sort();
    const usedVars = extractVariables(raw.prompt).sort();
    assert.deepEqual(usedVars, declaredVars, `${raw.id} EN variable declaration mismatch`);
    assert.equal(/\s/.test(raw.sourceUrl), false, `${raw.id} sourceUrl contains whitespace`);
    for (const repo of pinnedRepos) {
      if (raw.sourceUrl.includes(`github.com/${repo}/blob/`)) {
        const re = new RegExp(`^https://github\\.com/${repo.replace('/', '\\/')}/blob/[0-9a-f]{40}/`);
        assert.match(raw.sourceUrl, re, `${raw.id} must pin full 40-char commit SHA for ${repo}`);
      }
    }
    assert.match(raw.sourceUrl, /^https?:\/\//, `${raw.id} missing valid http(s) sourceUrl`);
  }

  const enDir = new URL('../src/data/catalog/', import.meta.url);
  for (const file of readdirSync(enDir).filter((f) => f.endsWith('.mjs'))) {
    const content = readFileSync(join(enDir.pathname, file), 'utf8');
    assert.equal(/[\u4e00-\u9fff]/.test(content), false, `Han character leaked in EN module ${file}`);
  }
});

test('localized zh-CN catalog overlays every built-in prompt and preserves variables & review PASS criteria', () => {
  const en = getLocalizedCatalog('en');
  const zh = getLocalizedCatalog('zh-CN');
  assert.equal(zh.prompts.length, en.prompts.length);

  const enAgain = getLocalizedCatalog('en');
  const zhAgain = getLocalizedCatalog('zh-CN');
  assert.equal(enAgain.prompts.length, en.prompts.length);
  for (let i = 0; i < en.prompts.length; i++) {
    assert.equal(enAgain.prompts[i], en.prompts[i], `EN prompt identity not memoized at index ${i}`);
    assert.equal(zhAgain.prompts[i], zh.prompts[i], `zh-CN prompt identity not memoized at index ${i}`);
  }

  const zhBodies = new Set();
  const varOccurrences = (text) => [...text.matchAll(/\{\{\s*(\w+)\s*\}\}/g)].map((m) => m[1]).sort();
  const allowedTechDefaults = new Set([
    'medium',
    'PDF + PNG',
    'TypeScript SDK v2, stdio',
    'React, Tailwind CSS, Lucide icons',
    'coding-agent-workspace/app',
    '.agent/execplans/plan.md',
    '0.5',
    '1',
    '2',
    '3',
    '4',
    '5',
    '250',
    '/backend',
    '/tests',
    'outputs/memo.md',
    'Opus 4.6',
    'terse',
    'origin/HEAD',
    'slides',
    'tasks/todo.md',
    'interactive',
    'DB Expand/Contract',
    'adr',
    'Claude Opus 4.6',
    '.scratch/decision-log.tsv',
    'brain',
    'SPEC.md',
    'auto',
    'app/api/webhooks/creem/route.ts',
    'Creem.io',
    'en, es, ja, fr, zh-CN',
    'is:unresolved environment:production',
    '24h',
    'output/playwright/',
    'preview',
    'openai/skills skills/.curated',
    'SETUP',
    'Python 3',
    '200',
    'implementation-notes.html',
    '6',
  ]);
  for (let i = 0; i < en.prompts.length; i++) {
    const ep = en.prompts[i];
    const zp = zh.prompts[i];
    assert.equal(zp.id, ep.id);
    const normZhBody = zp.prompt.replace(/\s+/g, ' ').trim();
    assert.ok(!zhBodies.has(normZhBody), `Duplicate ZH prompt body: ${zp.id}`);
    zhBodies.add(normZhBody);
    assert.match(zp.title, /[\u4e00-\u9fff]/, `${zp.id} title not localized`);
    assert.match(zp.summary, /[\u4e00-\u9fff]/, `${zp.id} summary not localized`);
    assert.match(zp.prompt, /[\u4e00-\u9fff]/, `${zp.id} prompt body not localized`);
    assert.match(zp.whenToUse, /[\u4e00-\u9fff]/, `${zp.id} whenToUse not localized`);
    assert.match(zp.avoidWhen, /[\u4e00-\u9fff]/, `${zp.id} avoidWhen not localized`);
    assert.match(zp.originNote, /[\u4e00-\u9fff]/, `${zp.id} originNote missing Han localization`);
    assert.ok(zp.tags.some((t) => /[\u4e00-\u9fff]/.test(t)), `${zp.id} tags missing Han localization`);
    assert.ok(zp.tags.length <= 14, `${zp.id} merged tags exceed 14 (${zp.tags.length})`);
    assert.ok(zp.prompt.length <= MAX_TERMINAL_TEXT_CHARS, `${zp.id} zh exceeds push cap (${zp.prompt.length})`);
    for (const v of zp.variables) {
      assert.match(v.label, /[\u4e00-\u9fff]/, `${zp.id}.${v.name} ZH label missing Han`);
      if (v.defaultValue && !/[\u4e00-\u9fff]/.test(v.defaultValue)) {
        assert.ok(allowedTechDefaults.has(v.defaultValue), `${zp.id}.${v.name} non-Han ZH default must be localized (got ${JSON.stringify(v.defaultValue)})`);
      }
    }
    for (const a of zp.anatomy) {
      assert.match(a.label, /[\u4e00-\u9fff]/, `${zp.id} ZH anatomy label missing Han`);
      assert.match(a.explanation, /[\u4e00-\u9fff]/, `${zp.id} ZH anatomy explanation missing Han`);
    }
    const zhRendered = renderPromptTemplate(zp.prompt, {}, resolveVariableDefs(zp)).text;
    const zhPayload = formatTerminalPayload(zhRendered, { pasteMode: 'bracketed', supportsBracketedPaste: true });
    assert.equal(zhPayload.exceedsLimit, false, `${zp.id} ZH default bracketed payload exceeds push cap (${zhPayload.charsSent})`);
    assert.ok(zhPayload.text.length <= MAX_TERMINAL_TEXT_CHARS, `${zp.id} ZH default bracketed payload exceeds push cap (${zhPayload.text.length})`);
    assert.deepEqual(varOccurrences(zp.prompt), varOccurrences(ep.prompt), `${zp.id} variable occurrence mismatch in zh-CN`);
  }

  const zhRealtime = zh.prompts.find((p) => p.id === 'oai-cb-realtime-prompting');
  const zhRealtimeRendered = renderPromptTemplate(zhRealtime.prompt, {}, resolveVariableDefs(zhRealtime)).text;
  assert.ok(zhRealtimeRendered.includes(ZH_SAMPLES.zhRealtimeLangDefault) && !zhRealtimeRendered.includes('English'), 'ZH realtime prompt must render Chinese language default');
  const zhLongCtx = zh.prompts.find((p) => p.id === 'oai-cb-gpt41-long-context');
  const zhLongCtxRendered = renderPromptTemplate(zhLongCtx.prompt, {}, resolveVariableDefs(zhLongCtx)).text;
  assert.ok(zhLongCtxRendered.includes(ZH_SAMPLES.zhLongCtxRelianceDefault) && !zhLongCtxRendered.includes('Strict external-only'), 'ZH long-context prompt must render Chinese reliance policy default');

  // Verify Sentry triage renders explicit defaults and keeps quoted filters out of double-quoted CLI args.
  for (const [label, list] of [['EN', en.prompts], ['ZH', zh.prompts]]) {
    const sentry = list.find((p) => p.id === 'oai-skill-sentry-triage');
    const defs = resolveVariableDefs(sentry);
    assert.equal(defs.find((d) => d.name === 'query_filter')?.defaultValue, 'is:unresolved environment:production');
    assert.equal(defs.find((d) => d.name === 'period')?.defaultValue, '24h');
    const blankRes = renderPromptTemplate(sentry.prompt, {}, defs);
    assert.ok(!blankRes.unfilled.includes('query_filter') && !blankRes.unfilled.includes('period'), `${label} Sentry query_filter/period defaults must resolve cleanly`);
    assert.ok(blankRes.text.includes('\nis:unresolved environment:production\n') && blankRes.text.includes('\n24h\n'));
    const quotedRes = renderPromptTemplate(sentry.prompt, { query_filter: 'is:unresolved user.username:"Jane Doe"', period: '24h' }, defs);
    assert.ok(quotedRes.text.includes('--query "$query_filter" --period "$period"'), `${label} Sentry list command must bind quoted filter via shell variable`);
    assert.equal(quotedRes.text.includes('--query "is:unresolved user.username:"Jane Doe""'), false, `${label} Sentry must not break shell quoting`);

    const pw = list.find((p) => p.id === 'oai-skill-playwright-browser');
    const pwDefs = resolveVariableDefs(pw);
    assert.equal(pwDefs.find((d) => d.name === 'artifact_dir')?.defaultValue, 'output/playwright/');
    const pwBlank = renderPromptTemplate(pw.prompt, {}, pwDefs);
    assert.ok(!pwBlank.unfilled.includes('artifact_dir') && pwBlank.text.includes('\noutput/playwright/\n'), `${label} Playwright artifact_dir default must resolve`);
    // Mutation-proof raw-template assertions on Playwright prerequisite stop/confirmation guard.
    assert.ok(pw.prompt.includes('command -v playwright-cli'), `${label} Playwright Step 1 must check command -v playwright-cli`);
    assert.equal(pw.prompt.includes('verify `npx` is available'), false, `${label} Playwright must not rely solely on bare npx check`);
    if (label === 'EN') {
      assert.ok(pw.prompt.includes('STOP and ask the user to install') && pw.prompt.includes('confirm invoking it via `npx`'), 'EN Playwright must stop on missing CLI and require confirmation before npx fallback');
    } else {
      assert.ok(pw.prompt.includes(ZH_SAMPLES.pwStopInstallGuard) && pw.prompt.includes(ZH_SAMPLES.pwNpxConfirmGuard), 'ZH Playwright must stop on missing CLI and require confirmation before npx fallback');
    }
    const pwRes = renderPromptTemplate(pw.prompt, { flow_goal: 'https://localhost:3000/login — sign in and verify dashboard' }, pwDefs);
    assert.ok(pwRes.text.includes('playwright-cli open "$url"') && !pwRes.text.includes('open https://localhost:3000/login'), `${label} Playwright must invoke playwright-cli open "$url"`);

    const vc = list.find((p) => p.id === 'oai-skill-vercel-deploy');
    const vcDefs = resolveVariableDefs(vc);
    assert.equal(vcDefs.find((d) => d.name === 'target_env')?.defaultValue, 'preview');
    const vcBlank = renderPromptTemplate(vc.prompt, {}, vcDefs);
    assert.ok(!vcBlank.unfilled.includes('target_env') && vcBlank.text.includes('\npreview\n'), `${label} Vercel target_env default must resolve`);
    assert.ok(vcBlank.text.includes('.vercel/project.json') && vcBlank.text.includes('projectId') && vcBlank.text.includes('orgId'), `${label} Vercel must resolve target project/team identity`);
    assert.ok(vcBlank.text.includes('vercel ls --cwd "$project_path"') && vcBlank.text.includes('--target=preview'), `${label} Vercel must scope history check to target project_path`);
    if (label === 'EN') {
      assert.ok(vcBlank.text.includes('zero prior deployments exist') && vcBlank.text.includes('cannot be verified'), 'EN Vercel must guard zero/unverifiable history');
      assert.ok(vcBlank.text.includes('project/team identity is missing or mismatched'), 'EN Vercel must guard identity mismatch');
      assert.ok(vcBlank.text.includes('unlinked') && vcBlank.text.includes('STOP and request explicit production authorization'), 'EN Vercel must stop for explicit production authorization');
      assert.ok(vcBlank.text.includes('do NOT bypass Step 2 automatically'), 'EN Vercel fallback must remain gated by Step 2');
    } else {
      assert.ok(vcBlank.text.includes(ZH_SAMPLES.vercelZeroHistoryGuard), 'ZH Vercel must guard zero/unverifiable history');
      assert.ok(vcBlank.text.includes(ZH_SAMPLES.vercelMismatchGuard) && vcBlank.text.includes(ZH_SAMPLES.vercelAuthGuard), 'ZH Vercel must stop for explicit production authorization');
      assert.ok(vcBlank.text.includes(ZH_SAMPLES.vercelFallbackGate), 'ZH Vercel fallback must remain gated by Step 2');
    }
    const vcRes = renderPromptTemplate(vc.prompt, { project_path: './Demo App', target_env: 'preview' }, vcDefs);
    assert.ok(vcRes.text.includes('vercel deploy "$project_path" -y') && !vcRes.text.includes('vercel deploy ./Demo App -y'), `${label} Vercel deploy must quote project path via $project_path`);

    // Verify optional blank fields resolve cleanly without literal {{...}} tokens.
    const optionalPairs = [
      ['oai-skill-gh-address-comments', 'selected_comments'],
      ['oai-skill-sentry-triage', 'sentry_target'],
      ['cc-plug-security-threat-model', 'owner_answers'],
      ['cc-plug-security-threat-model', 'existing_findings'],
      ['cc-cb-text-to-sql-safe', 'error_feedback'],
      ['cc-cb-frontend-aesthetics', 'theme_direction'],
      ['cc-cb-vision-best-practices', 'reference_labels'],
      ['cc-cb-knowledge-graph-extract', 'known_entities'],
      ['cc-cma-memory-organizer', 'run_preferences'],
      ['cc-plug-code-explorer', 'focus_angle'],
      ['cc-plug-skill-comparator', 'expectations'],
      ['oai-cb-work-with-llms', 'sample_input'],
      ['oai-cb-codex-repair-loops', 'remaining_delta'],
      ['oai-skill-yeet-ship', 'checks_cmd'],
      ['retro-sp-cost-time-audit', 'subagent_paths'],
      ['retro-fabric-better-frame', 'personal_context'],
      ['fab-improve-prompt', 'target_goal'],
      ['fab-write-pull-request', 'pr_context'],
      ['fab-analyze-logs', 'service_context'],
      ['fab-create-threat-scenarios', 'assets_and_defenses'],
      ['fab-humanize-prose', 'target_voice'],
      ['cc-skill-internal-comms', 'comm_type'],
      ['oai-codex-gpt51-max-frontend', 'design_system_note'],
      ['cc-int-compact-9-section', 'compact_focus'],
      ['cc-int-autodream-consolidate', 'extra_context'],
      ['cc-int-cmd-review', 'pr_number'],
      ['cc-int-skill-remember', 'focus'],
      ['cc-int-agent-plan', 'perspective'],
      ['addy-spec-driven-development', 'existing_context'],
      ['addy-accessibility-engineering', 'target_url'],
      ['addy-idea-refine', 'context_notes'],
      ['oai-cb-optimize-prompts', 'few_shot_examples'],
      ['oai-cb-eval-sql-generation', 'exec_result'],
      ['leader-thariq-subagent-entropy-split', 'available_skills'],
    ];
    for (const [id, varName] of optionalPairs) {
      const target = list.find((p) => p.id === id);
      const renderedBlank = renderPromptTemplate(target.prompt, {}, resolveVariableDefs(target));
      assert.ok(!renderedBlank.unfilled.includes(varName) && !renderedBlank.text.includes(`{{${varName}}}`), `${label} ${id}.${varName} must resolve default when blank`);
    }

    // Mutation-proof raw-template assertions (checked on prompt.prompt BEFORE default interpolation).
    const sqlPrompt = list.find((p) => p.id === 'cc-cb-text-to-sql-safe');
    const sqlSentinel = label === 'EN' ? 'none (first attempt)' : ZH_SAMPLES.sqlFirstAttemptSentinel;
    assert.ok(sqlPrompt.prompt.includes(sqlSentinel), `${label} SQL prompt body must guard first-attempt sentinel`);

    const yeet = list.find((p) => p.id === 'oai-skill-yeet-ship');
    assert.equal(yeet.prompt.match(/\{\{checks_cmd\}\}/g)?.length, 1, `${label} yeet checks_cmd must appear once (never in Step 3 command slot)`);
    assert.ok(yeet.prompt.includes(label === 'EN' ? 'not "none (skip checks)"' : ZH_SAMPLES.yeetSkipGuard), `${label} yeet body must guard skip-checks sentinel`);
    assert.ok(yeet.prompt.includes('`git push -u origin HEAD`'), `${label} yeet must use exact backticked origin HEAD push command`);
    assert.equal(yeet.prompt.includes('--force'), false, `${label} yeet must never permit --force push`);
    assert.equal(yeet.prompt.includes('git push -u origin $(git branch --show-current)'), false, `${label} yeet must not push bare branch-name refspec`);
    assert.ok(yeet.prompt.includes(label === 'EN' ? 'STOP if detached HEAD — do NOT stage or commit on a detached HEAD' : ZH_SAMPLES.yeetDetachedStop), `${label} yeet must stop before staging/committing on detached HEAD`);
    assert.ok(
      yeet.prompt.indexOf('git symbolic-ref --quiet HEAD') > -1
        && yeet.prompt.indexOf('git symbolic-ref --quiet HEAD') < yeet.prompt.indexOf('git status -sb'),
      `${label} yeet detached-HEAD check must run strictly before staging/committing`
    );

    const rev = list.find((p) => p.id === 'cc-int-cmd-review');
    assert.ok(rev.prompt.includes('"$pr_num"'), `${label} /review must bind $pr_num safely`);
    assert.ok(rev.prompt.includes(label === 'EN' ? 'blank or "none (list open PRs)"' : ZH_SAMPLES.reviewSentinelGuard), `${label} /review body must guard list-open-PR sentinel`);

    const ghComments = list.find((p) => p.id === 'oai-skill-gh-address-comments');
    assert.equal(ghComments.prompt.includes('repo + workflow'), false, `${label} gh-address-comments must not demand workflow write scope up front`);
    assert.ok(ghComments.prompt.includes(label === 'EN' ? 'blank or "none (inspect first)", STOP and wait for the user to select which comment numbers to address' : ZH_SAMPLES.ghInspectStopWaitGuard), `${label} gh-address-comments must stop and wait when selection is blank/sentinel`);
    assert.ok(ghComments.prompt.includes(label === 'EN' ? 'do NOT require the write-capable `workflow` scope up front' : ZH_SAMPLES.ghNoWorkflowScopeGuard), `${label} gh-address-comments must explicitly avoid workflow write scope up front`);

    const ghCi = list.find((p) => p.id === 'oai-skill-gh-fix-ci');
    assert.equal(ghCi.prompt.match(/\{\{repo_path\}\}/g)?.length, 1, `${label} gh-fix-ci repo_path must appear once`);
    assert.equal(ghCi.prompt.match(/\{\{pr_ref\}\}/g)?.length, 1, `${label} gh-fix-ci pr_ref must appear once`);
    assert.equal(ghCi.prompt.includes('repo + workflow'), false, `${label} gh-fix-ci must not demand workflow write scope for read-only inspection`);
    assert.ok(ghCi.prompt.includes(label === 'EN' ? 'do NOT require the write-capable `workflow` scope for inspection' : ZH_SAMPLES.ghCiNoWorkflowScopeGuard), `${label} gh-fix-ci must explicitly avoid workflow write scope for inspection`);
    assert.ok(
      ghCi.prompt.includes('test -d "$repo_path"')
        && ghCi.prompt.includes('`(cd -- "$repo_path" && gh pr view --json number,url)`')
        && ghCi.prompt.includes('`(cd -- "$repo_path" && gh pr view --json number,url -- "$pr_ref")`')
        && ghCi.prompt.includes(label === 'EN' ? 'verify `$pr_repo` matches the intended target repository (stop and confirm if mismatched or ambiguous)' : ZH_SAMPLES.ghCiRepoVerifyGuard),
      `${label} gh-fix-ci must resolve PR inside $repo_path and verify target repository identity`
    );
    assert.ok(
      ghCi.prompt.includes('`gh pr checks "$pr_num" --repo "$pr_repo" --json name,state,bucket,link,startedAt,completedAt,workflow`')
        && ghCi.prompt.includes('`gh run view "$run_id" --repo "$run_repo" --log`')
        && ghCi.prompt.includes('`gh run view "$run_id" --repo "$run_repo" --json jobs`')
        && ghCi.prompt.includes('`gh api "/repos/$run_repo/actions/jobs/$job_id/logs"`'),
      `${label} gh-fix-ci must preserve explicit $pr_repo/$run_repo identity and resolve $job_id across complete gh commands`
    );
    assert.ok(
      ghCi.prompt.includes(label === 'EN' ? 'Extract `$run_repo` (`<owner>/<repo>`), failing `$run_id`, and (when present in `/job/<job_id>`) `$job_id` from each GitHub Actions `link`/`detailsUrl` (falling back to `$pr_repo` only if the URL omits repo)' : ZH_SAMPLES.ghCiRunRepoExtract),
      `${label} gh-fix-ci must extract $run_repo/$run_id/$job_id from Actions URL and fall back to $pr_repo only when omitted`
    );

    const shot = list.find((p) => p.id === 'oai-skill-screenshot-verify');
    assert.equal(shot.prompt.includes('--window-id'), false, `${label} screenshot-verify must not use incompatible --window-id flag`);
    assert.ok(shot.prompt.includes('scrot --window') && shot.prompt.includes('import -window') && shot.prompt.includes('gnome-screenshot --window'), `${label} screenshot-verify must specify per-tool Linux window flags`);
    assert.ok(shot.prompt.includes(label === 'EN' ? 'captures the active window' : ZH_SAMPLES.screenshotActiveWindowNote), `${label} screenshot-verify must note gnome-screenshot active-window behavior`);

    const optPrompt = list.find((p) => p.id === 'oai-cb-optimize-prompts');
    assert.equal(resolveVariableDefs(optPrompt).find((d) => d.name === 'few_shot_examples')?.defaultValue, label === 'EN' ? 'none provided' : ZH_SAMPLES.optFewShotDefault, `${label} optimize-prompts must declare exact few_shot_examples sentinel default`);
    assert.ok(optPrompt.prompt.includes(label === 'EN' ? 'not "none provided"' : ZH_SAMPLES.optFewShotSentinel), `${label} optimize-prompts must guard empty few-shot sentinel`);
    assert.ok(optPrompt.prompt.includes(label === 'EN' ? 'otherwise return empty string `""`' : ZH_SAMPLES.optFewShotEmptyFallback), `${label} optimize-prompts must return empty string when few-shot examples are absent`);

    const sqlEval = list.find((p) => p.id === 'oai-cb-eval-sql-generation');
    assert.equal(resolveVariableDefs(sqlEval).find((d) => d.name === 'exec_result')?.defaultValue, label === 'EN' ? 'not run' : ZH_SAMPLES.sqlEvalDefault, `${label} sql eval must declare exact exec_result sentinel default`);
    assert.ok(sqlEval.prompt.includes('"exec_ok": true|false|null') && sqlEval.prompt.includes(label === 'EN' ? 'set `exec_ok: null` when execution result is blank or "not run"' : ZH_SAMPLES.sqlEvalNullRule), `${label} sql eval must require exec_ok: null when unexecuted`);

    const a11y = list.find((p) => p.id === 'addy-accessibility-engineering');
    assert.equal(resolveVariableDefs(a11y).find((d) => d.name === 'target_url')?.defaultValue, label === 'EN' ? 'none (no running preview URL)' : ZH_SAMPLES.a11yDefault, `${label} accessibility must declare exact target_url sentinel default`);
    assert.equal(a11y.prompt.match(/\{\{target_url\}\}/g)?.length, 1, `${label} accessibility target_url must appear once (never raw inside CLI commands)`);
    assert.ok(a11y.prompt.includes(label === 'EN' ? 'non-empty and not "none (no running preview URL)"' : ZH_SAMPLES.a11ySentinelCompare), `${label} accessibility must explicitly compare against missing-preview sentinel`);
    assert.ok(a11y.prompt.includes('@axe-core/cli@4.13.0 "$target_url" --exit') && a11y.prompt.includes('pa11y@9.1.1 "$target_url"'), `${label} accessibility must quote "$target_url" independently in both axe-core and pa11y commands`);
    assert.ok(
      label === 'EN'
        ? a11y.prompt.includes('skip URL-based CLI runs') && a11y.prompt.includes('mark live automated checks as `not run`')
        : a11y.prompt.includes(ZH_SAMPLES.a11ySkipRunRule) && a11y.prompt.includes(ZH_SAMPLES.a11yNotRunLabel),
      `${label} accessibility must skip live URL CLI runs and mark them not run when preview URL is absent`
    );

    const spRev = list.find((p) => p.id === 'sp-requesting-code-review');
    assert.equal(spRev.prompt.match(/\{\{base_sha\}\}/g)?.length, 1, `${label} sp-requesting-code-review base_sha must appear once`);
    assert.equal(spRev.prompt.match(/\{\{head_sha\}\}/g)?.length, 1, `${label} sp-requesting-code-review head_sha must appear once`);
    assert.ok(
      spRev.prompt.includes('`base_oid=$(git rev-parse --verify --end-of-options "${base_ref}^{commit}")`')
        && spRev.prompt.includes('`head_oid=$(git rev-parse --verify --end-of-options "${head_ref}^{commit}")`')
        && spRev.prompt.includes('`git diff --stat "$base_oid" "$head_oid" --`')
        && spRev.prompt.includes('`git diff "$base_oid" "$head_oid" --`'),
      `${label} sp-requesting-code-review must resolve and quote matching commit IDs before git diff`
    );

    const autoDream = list.find((p) => p.id === 'cc-int-autodream-consolidate');
    const tildeMatch = autoDream.prompt.match(/case "\$transcript_dir" in [\s\S]*?esac/);
    assert.ok(tildeMatch, `${label} autodream must include POSIX tilde-expansion case statement`);
    assert.ok(
      autoDream.prompt.includes('transcript_dir="$HOME/${transcript_dir#\\~/}"')
        && autoDream.prompt.includes('test -d "$transcript_dir"')
        && autoDream.prompt.includes('`grep -rn --include="*.jsonl" -- "<narrow term>" "$transcript_dir" | tail -50`')
        && autoDream.prompt.includes(label === 'EN' ? 'stop and report if missing' : ZH_SAMPLES.autoDreamMissingDirGuard),
      `${label} autodream must escape ~/ in parameter expansion and verify transcript_dir exists before grep | tail`
    );
    const testHome = fileURLToPath(new URL('..', import.meta.url)).replace(/\/$/, '');
    const cases = [
      ['~/src', `${testHome}/src`, 0],
      ['~', testHome, 0],
      [`${testHome}/src`, `${testHome}/src`, 0],
      ['~/no-such-directory-xyz', `${testHome}/no-such-directory-xyz`, 1],
    ];
    for (const [input, expectedPath, expectedStatus] of cases) {
      const shRes = spawnSync('/bin/sh', ['-c', `transcript_dir="$1"; ${tildeMatch[0]}; printf "%s" "$transcript_dir"; test -d "$transcript_dir"`, 'sh', input], {
        encoding: 'utf8',
        env: { ...process.env, HOME: testHome },
      });
      assert.equal(shRes.stdout, expectedPath, `${label} autodream tilde expansion failed for ${input}`);
      assert.equal(shRes.status, expectedStatus, `${label} autodream test -d status mismatch for ${input}`);
    }

    const judge = list.find((p) => p.id === 'oai-cb-custom-llm-judge');
    assert.ok(judge.prompt.includes('D -> B -> A -> E -> C'), `${label} A-E judge must define strict D -> B -> A -> E -> C precedence`);
    if (label === 'EN') {
      assert.ok(judge.prompt.includes('mixed omission + addition'), 'EN judge must cover mixed omission + unsupported claims under (B)');
      assert.ok(judge.prompt.includes('benign peripheral differences'), 'EN judge must separate (E) from (C)');
    } else {
      assert.ok(judge.prompt.includes(ZH_SAMPLES.judgeMixedCoverage), 'ZH judge must cover mixed omission + unsupported claims under (B)');
      assert.ok(judge.prompt.includes(ZH_SAMPLES.judgeNonSubstantive), 'ZH judge must separate (E) from (C)');
    }

    const inst = list.find((p) => p.id === 'oai-skill-skill-installer');
    const instDefs = resolveVariableDefs(inst);
    assert.equal(instDefs.find((d) => d.name === 'source_spec')?.defaultValue, 'openai/skills skills/.curated');
    const instBlank = renderPromptTemplate(inst.prompt, {}, instDefs);
    assert.ok(!instBlank.unfilled.includes('source_spec') && instBlank.text.includes('\nopenai/skills skills/.curated\n'), `${label} Skill installer source_spec default must resolve`);
  }

  // Delimiter-aware universal optional-variable guard across all 528 EN & ZH prompts.
  const enOptRe = /\((optional|if applicable|if run|if runnable|blank to|or leave flexible|or none)\)|\b(optional|leave blank|if blank|if applicable|if run|if runnable)\b/i;
  const delimLineRe = /^\s*("""|```[a-zA-Z0-9_-]*|<[a-zA-Z0-9_:-]+(?:\s[^>]*)?>|\s*)$/;
  const matchHeaderCtx = (lines, tok, re) => lines.some((line, idx) => {
    if (!line.includes(tok)) return false;
    const beforeTok = line.slice(0, line.indexOf(tok));
    if (/[:：]/.test(beforeTok) && re.test(beforeTok)) return true;
    let k = idx - 1;
    while (k >= 0 && idx - k <= 3 && delimLineRe.test(lines[k])) k--;
    return k >= 0 && !lines[k].includes('{{') && /[:：]\s*$/.test(lines[k]) && re.test(lines[k]);
  });
  for (let i = 0; i < en.prompts.length; i++) {
    const ep = en.prompts[i];
    const zp = zh.prompts[i];
    const eDefs = resolveVariableDefs(ep);
    const zDefs = resolveVariableDefs(zp);
    const eLines = ep.prompt.split('\n');
    const zLines = zp.prompt.split('\n');
    for (let j = 0; j < ep.variables.length; j++) {
      const ev = ep.variables[j];
      const zv = zp.variables[j];
      const tok = `{{${ev.name}}}`;
      const eLineHit = matchHeaderCtx(eLines, tok, enOptRe);
      const zLineHit = matchHeaderCtx(zLines, tok, ZH_SAMPLES.zhOptionalLabelRe);
      // Required compound fields that merely list optional sub-items in parentheses (e.g. plugin location & optional folders) are excluded.
      const isRequiredCompound = ep.id === 'oai-skill-plugin-creator' && ev.name === 'location_and_components';
      const enAdvertisesOpt = enOptRe.test(ev.label || '') || enOptRe.test(ev.placeholder || '') || eLineHit;
      const zhAdvertisesOpt = ZH_SAMPLES.zhOptionalLabelRe.test(zv?.label || '') || ZH_SAMPLES.zhOptionalLabelRe.test(zv?.placeholder || '') || zLineHit;
      if (!isRequiredCompound && (enAdvertisesOpt || zhAdvertisesOpt)) {
        assert.ok(ev.defaultValue && ev.defaultValue.trim().length > 0, `${ep.id}.${ev.name} advertises optionality in EN/ZH but lacks EN defaultValue`);
        assert.ok(zv?.defaultValue && zv.defaultValue.trim().length > 0, `${zp.id}.${zv?.name} advertises optionality in EN/ZH but lacks ZH defaultValue`);
        const er = renderPromptTemplate(ep.prompt, {}, eDefs);
        const zr = renderPromptTemplate(zp.prompt, {}, zDefs);
        assert.ok(!er.unfilled.includes(ev.name) && !er.text.includes(tok), `${ep.id}.${ev.name} must not leave literal token when blank in EN`);
        assert.ok(!zr.unfilled.includes(zv.name) && !zr.text.includes(tok), `${zp.id}.${zv.name} must not leave literal token when blank in ZH`);
      }
    }
  }

  // Universal raw-shell-var guard across all 528 EN & ZH prompts (negative lookahead excludes prose like "import/call site"; includes command substitutions `$(`).
  const rawShellVarRe = /(?:^|[\s`(])(git\s+(?:diff|log|show|status|push|checkout|bisect|rev-parse)|gh\s+(?:pr|run|api|issue)|npx|grep|rg|vercel|sentry|playwright-cli|scrot|gnome-screenshot|import(?!\/))\s+[^\n`]*\{\{\s*[a-zA-Z0-9_]+\s*\}\}/m;
  for (const sample of [
    'git diff "$(git rev-parse HEAD)" -- "{{ path }}"',
    'git log --format="%s (%an)" -- "{{ path }}"',
    '$(git rev-parse --verify --end-of-options "{{ base_ref }}^{commit}")',
    'git log --oneline {{ good_ref }}..{{ bad_ref }}',
  ]) {
    assert.equal(rawShellVarRe.test(sample), true, `rawShellVarRe must catch: ${sample}`);
  }
  assert.equal(rawShellVarRe.test('import/call site touching {{package_upgrade}}'), false, 'rawShellVarRe must ignore prose import/call site');
  for (const [label, list] of [['EN', en.prompts], ['ZH', zh.prompts]]) {
    for (const p of list) {
      assert.equal(rawShellVarRe.test(p.prompt), false, `${label} ${p.id} interpolates raw {{var}} directly inside a shell command`);
    }
  }

  const zhReview = zh.prompts.find((p) => p.id === 'oai-codex-findings-review');
  assert.ok(zhReview.prompt.includes('P0') && zhReview.prompt.includes('P1') && zhReview.prompt.includes('P2'));
  assert.ok(zhReview.prompt.includes('VERDICT: PASS') && zhReview.prompt.includes('VERDICT: FAIL'));
});

test('validatePrompt rejects oversized bodies, >96-char IDs, pack-- spoofing, and built-in collisions', () => {
  const reserved = new Set(BUILTIN_PROMPTS.map((p) => p.id));

  assert.equal(
    validatePrompt({ id: 'big', title: 'Big', prompt: 'x'.repeat(MAX_PROMPT_LENGTH + 1) }, { origin: 'custom', reservedIds: reserved }).ok,
    false
  );
  assert.equal(
    validatePrompt({ id: 'a'.repeat(97), title: 'LongId', prompt: 'hi' }, { origin: 'custom', reservedIds: reserved }).ok,
    false
  );
  assert.equal(
    validatePrompt({ id: 'İ'.repeat(96), title: 'UnicodeExpand', prompt: 'hi' }, { origin: 'custom', reservedIds: reserved }).ok,
    false
  );
  assert.equal(
    validatePrompt({ id: 'pack--sneaky', title: 'Sneaky', prompt: 'hi' }, { origin: 'custom', reservedIds: reserved }).ok,
    false
  );
  assert.equal(
    validatePrompt({ id: 'cc-docs-outcome-verify', title: 'Spoof', prompt: 'Evil', sourceId: 'anthropic-docs' }, { origin: 'custom', reservedIds: reserved }).ok,
    false
  );

  const packRes = validatePromptPack(
    {
      name: 'External Pack',
      prompts: [
        { id: 'cc-docs-outcome-verify', title: 'Pack Spoof', prompt: 'Do x', sourceId: 'anthropic-docs', sourceUrl: 'javascript:alert(1)' },
        { id: 'team-rule', title: 'Dup 1', prompt: 'A' },
        { id: 'team-rule', title: 'Dup 2', prompt: 'B' },
        { id: '', title: 'Bad', prompt: 'No id' },
      ],
    },
    { origin: 'pack', reservedIds: reserved, namespacePack: true }
  );
  assert.equal(packRes.ok, true);
  assert.equal(packRes.prompts.length, 2);
  assert.equal(packRes.skipped, 2);
  assert.equal(packRes.prompts[0].id, 'pack--cc-docs-outcome-verify');
  assert.equal(packRes.prompts[0].sourceId, 'custom');
  assert.equal(packRes.prompts[0].claimedSourceId, 'anthropic-docs');
  assert.equal(packRes.prompts[0].sourceUrl, '');
});

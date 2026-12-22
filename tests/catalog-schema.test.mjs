import assert from 'node:assert/strict';
import { readdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import test from 'node:test';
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
  assert.equal(BUILTIN_PROMPTS.length, 528);
  assert.equal(SOURCES.length, 15);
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

  const leaderHandles = BUILTIN_PROMPTS.filter((p) => p.sourceId === 'thought-leaders').map((p) => p.authorHandle);
  for (const handle of ['@thsottiaux', '@karpathy', '@trq212']) {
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
    for (const [id, varName] of [
      ['oai-skill-gh-address-comments', 'selected_comments'],
      ['oai-skill-sentry-triage', 'sentry_target'],
      ['cc-plug-security-threat-model', 'owner_answers'],
      ['cc-plug-security-threat-model', 'existing_findings'],
    ]) {
      const target = list.find((p) => p.id === id);
      const renderedBlank = renderPromptTemplate(target.prompt, {}, resolveVariableDefs(target));
      assert.ok(!renderedBlank.unfilled.includes(varName) && !renderedBlank.text.includes(`{{${varName}}}`), `${label} ${id}.${varName} must resolve default when blank`);
    }

    const inst = list.find((p) => p.id === 'oai-skill-skill-installer');
    const instDefs = resolveVariableDefs(inst);
    assert.equal(instDefs.find((d) => d.name === 'source_spec')?.defaultValue, 'openai/skills skills/.curated');
    const instBlank = renderPromptTemplate(inst.prompt, {}, instDefs);
    assert.ok(!instBlank.unfilled.includes('source_spec') && instBlank.text.includes('\nopenai/skills skills/.curated\n'), `${label} Skill installer source_spec default must resolve`);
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

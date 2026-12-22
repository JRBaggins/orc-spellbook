import assert from 'node:assert/strict';
import test from 'node:test';
import { BUILTIN_PROMPTS, CATEGORIES, SOURCES, getLocalizedCatalog } from '../src/data/catalog.mjs';
import { MAX_PROMPT_LENGTH, SCENARIO_IDS, SOURCE_IDS, validatePrompt, validatePromptPack } from '../src/data/schema.mjs';
import { extractVariables } from '../src/core/templates.mjs';

test('built-in catalog covers all 8 curated source groups (including Li Jigang) and 7 scenarios', () => {
  const expectedSources = [
    'anthropic-docs',
    'openai-docs',
    'claude-code-internals',
    'x-viral',
    'matt',
    'poteto',
    'thought-leaders',
    'li-jigang',
  ];
  assert.equal(BUILTIN_PROMPTS.length, 40);
  assert.equal(CATEGORIES.length, 7);
  assert.deepEqual(CATEGORIES.map((c) => c.id), SCENARIO_IDS);

  for (const src of expectedSources) {
    const count = BUILTIN_PROMPTS.filter((p) => p.sourceId === src).length;
    assert.ok(count >= 4, `Expected >=4 prompts for source ${src}, got ${count}`);
  }
  for (const cat of SCENARIO_IDS) {
    const count = BUILTIN_PROMPTS.filter((p) => p.category === cat).length;
    assert.ok(count >= 2, `Expected >=2 prompts for category ${cat}, got ${count}`);
  }
  const leaderHandles = BUILTIN_PROMPTS.filter((p) => p.sourceId === 'thought-leaders').map((p) => p.authorHandle);
  for (const handle of ['@thsottiaux', '@karpathy', '@trq212', '@viktoroddy']) {
    assert.ok(leaderHandles.includes(handle), `Missing verified handle: ${handle}`);
  }
  const ljgPrompts = BUILTIN_PROMPTS.filter((p) => p.sourceId === 'li-jigang');
  assert.equal(ljgPrompts.length, 5);
  assert.ok(ljgPrompts.every((p) => p.category === 'humanities-thinking' && p.prompt.includes('(defun ')));
});

test('every built-in prompt passes strict schema validation with unique IDs', () => {
  const ids = new Set();
  for (const raw of BUILTIN_PROMPTS) {
    assert.ok(!ids.has(raw.id), `Duplicate prompt id: ${raw.id}`);
    ids.add(raw.id);
    const res = validatePrompt(raw, { origin: 'builtin' });
    assert.equal(res.ok, true, `Validation failed for ${raw.id}: ${res.error}`);
    assert.ok(SOURCE_IDS.includes(res.prompt.sourceId));
    assert.ok(raw.whenToUse.length > 10, `${raw.id} missing whenToUse`);
    assert.ok(raw.avoidWhen.length > 10, `${raw.id} missing avoidWhen`);
    assert.ok(raw.anatomy.length >= 2, `${raw.id} needs >=2 anatomy items`);
    assert.ok(raw.bestModels.length >= 1, `${raw.id} needs bestModels`);
  }
});

test('localized zh-CN catalog overlays every built-in prompt and preserves variables & review PASS criteria', () => {
  const en = getLocalizedCatalog('en');
  const zh = getLocalizedCatalog('zh-CN');
  assert.equal(zh.prompts.length, en.prompts.length);

  for (let i = 0; i < en.prompts.length; i++) {
    const ep = en.prompts[i];
    const zp = zh.prompts[i];
    assert.equal(zp.id, ep.id);
    assert.match(zp.title, /[\u4e00-\u9fff]/, `${zp.id} title not localized`);
    assert.match(zp.summary, /[\u4e00-\u9fff]/, `${zp.id} summary not localized`);
    assert.deepEqual(extractVariables(zp.prompt).sort(), extractVariables(ep.prompt).sort(), `${zp.id} variable mismatch in zh-CN`);
  }

  const zhReview = zh.prompts.find((p) => p.id === 'oai-codex-findings-review');
  assert.ok(zhReview.prompt.includes('P0') && zhReview.prompt.includes('P1') && zhReview.prompt.includes('P2'));
  assert.ok(zhReview.prompt.includes('VERDICT: PASS') && zhReview.prompt.includes('VERDICT: FAIL'));
  assert.equal(SOURCES.length, 9);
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

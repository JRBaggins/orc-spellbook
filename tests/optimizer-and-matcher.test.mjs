import assert from 'node:assert/strict';
import test from 'node:test';
import { extractConcepts, matchRelatedPrompts } from '../src/core/matcher.mjs';
import {
  OPTIMIZATION_STYLES,
  buildLineDiff,
  computeGhostSuggestions,
  detectScenario,
  getDimensionClause,
  optimizePrompt,
  scorePrompt,
} from '../src/core/optimizer.mjs';
import { getLocalizedCatalog } from '../src/data/catalog.mjs';
import { ZH_SAMPLES } from './fixtures/bilingual-samples-zh.mjs';

test('scorePrompt handles 24k ASCII & newline-heavy inputs quickly and detects Lisp structure', () => {
  const weak = scorePrompt('fix the bug', { lang: 'en' });
  assert.ok(weak.total < 40);
  assert.ok(weak.missing.includes('verification'));

  const lisp = scorePrompt('(defun test-fn (x)\n  (format x))', { lang: 'en' });
  assert.equal(lisp.dimensions.find((d) => d.id === 'structure').passed, true);

  const t0 = performance.now();
  scorePrompt('a'.repeat(24_000), { lang: 'en' });
  const t1 = performance.now();
  scorePrompt(`a${'\n'.repeat(23_998)}b`, { lang: 'en' });
  const t2 = performance.now();
  const dotStart = performance.now();
  matchRelatedPrompts(`a${'.'.repeat(23_998)}b`, getLocalizedCatalog('en').prompts);
  const dotElapsed = performance.now() - dotStart;
  assert.ok(t1 - t0 < 40, `24k ASCII took ${(t1 - t0).toFixed(1)}ms`);
  assert.ok(t2 - t1 < 40, `24k newline input took ${(t2 - t1).toFixed(1)}ms`);
  assert.ok(dotElapsed < 50, `24k dot input took ${dotElapsed.toFixed(1)}ms`);
});

test('all 10 localized Li Jigang prompts classify as humanities and omit git-worktree boilerplate', () => {
  for (const lang of ['en', 'zh-CN']) {
    const prompts = getLocalizedCatalog(lang).prompts.filter((p) => p.sourceId === 'li-jigang');
    for (const p of prompts) {
      assert.equal(detectScenario(p.prompt), 'humanities', `${lang}:${p.id} misclassified`);
      for (const style of ['claude-xml', 'openai-structured', 'matt-grill', 'karpathy-surgical', 'poteto-evidence', 'lijigang-lisp']) {
        const opt = optimizePrompt(p.prompt, { style, lang });
        assert.ok(!opt.optimizedText.includes('dirty git worktree'), `${lang}:${p.id}:${style} leaked worktree rule`);
        assert.ok(!opt.optimizedText.includes(ZH_SAMPLES.dirtyWorktree), `${lang}:${p.id}:${style} leaked zh worktree rule`);
        assert.ok(!opt.optimizedText.includes('reading the repository'), `${lang}:${p.id}:${style} leaked repo rule`);
        assert.ok(!opt.optimizedText.includes(ZH_SAMPLES.readRepo), `${lang}:${p.id}:${style} leaked zh repo rule`);
        assert.ok(!opt.improvements.some((i) => ZH_SAMPLES.bogusImprovementRe.test(i.detail)), `${lang}:${p.id}:${style} bogus improvement`);
      }
    }
  }
  const hum = optimizePrompt('Write a metaphor about time', { style: 'openai-structured', lang: 'en' });
  assert.ok(!hum.improvements.some((i) => i.detail.includes('prefix caching')));
});

test('ASCII scenario detection and matcher strip trailing punctuation without false positives', () => {
  assert.notEqual(detectScenario('Build a CLI'), 'frontend');
  assert.equal(detectScenario('prefix cache layout'), 'harness');
  assert.equal(detectScenario('preview the page'), 'frontend');
  assert.equal(detectScenario(ZH_SAMPLES.humanitiesMetaphor), 'humanities');

  assert.equal(extractConcepts('price').size, 0);
  assert.ok(!extractConcepts('Build a REST API').has('frontend'));

  const catalog = getLocalizedCatalog('en').prompts;
  assert.equal(matchRelatedPrompts('price', catalog).length, 0);
  assert.ok(matchRelatedPrompts('review.', catalog).length >= 1);
  assert.ok(matchRelatedPrompts('PR.', catalog).length >= 1);
  assert.ok(matchRelatedPrompts('UI.', catalog).length >= 1);
});

test('repeated Tab ghost-text acceptance converges strictly upward (including zh frontend)', () => {
  for (const seed of [
    'Add an API. Minimal diff only. Confirm assumptions. Run tests.',
    ...ZH_SAMPLES.tabConvergenceSeeds,
    'fix the flaky websocket reconnect test',
  ]) {
    let draft = seed;
    for (let step = 0; step < 6; step++) {
      const before = scorePrompt(draft);
      const suggestions = computeGhostSuggestions(draft);
      if (suggestions.length === 0) break;
      draft = `${draft}${suggestions[0].suffix}`;
      const after = scorePrompt(draft);
      assert.ok(after.total > before.total, `Step ${step} did not advance score for "${seed}"`);
    }
    assert.equal(computeGhostSuggestions(draft).length, 0, `Did not converge for "${seed}"`);
  }

  const clause = getDimensionClause('structure', 'Add rate limiter', { lang: 'en' });
  assert.ok(scorePrompt(`Add rate limiter${clause}`).dimensions.find((d) => d.id === 'structure').passed);
});

test('optimizePrompt supports all 6 styles (incl. Li Jigang Lisp) and avoids fake improvements', () => {
  const perfect =
    '<goal>Fix race condition in src/worker.mjs</goal>\n<constraints>- Minimal diff only; preserve dirty worktree.</constraints>\n<alignment>Pause to confirm any ambiguous assumption before editing.</alignment>\n<verify>Run node --test tests/worker-contract.test.mjs and paste exact output.</verify>';
  const perfOpt = optimizePrompt(perfect, { style: 'claude-xml', lang: 'en' });
  assert.equal(perfOpt.scoreBefore, 100);
  assert.equal(perfOpt.scoreAfter, 100);
  assert.deepEqual(perfOpt.improvements, []);

  assert.equal(OPTIMIZATION_STYLES.length, 6);
  for (const s of OPTIMIZATION_STYLES) {
    const en = optimizePrompt('refactor the sidebar filter logic', { style: s.id, lang: 'en' });
    assert.ok(en.scoreAfter > en.scoreBefore, `${s.id} (en) failed to raise score`);
    assert.ok(en.diffLines.some((l) => l.type === 'added'));
    const zh = optimizePrompt(ZH_SAMPLES.refactorSidebar, { style: s.id, lang: 'zh-CN' });
    assert.ok(zh.scoreAfter > zh.scoreBefore, `${s.id} (zh) failed to raise score`);
  }

  const lisp = optimizePrompt('Explain prefix caching', { style: 'lijigang-lisp', lang: 'en' });
  assert.ok(lisp.optimizedText.includes('(defun execute-task'));
});

test('matchRelatedPrompts finds Li Jigang humanities and engineering prompts accurately', () => {
  const catalog = getLocalizedCatalog('en').prompts;
  const zhCatalog = getLocalizedCatalog('zh-CN').prompts;

  const ljgHits = matchRelatedPrompts(ZH_SAMPLES.queryLiJigangXinjie, zhCatalog, { limit: 5 });
  assert.equal(ljgHits[0].prompt.id, 'ljg-hanyu-xinjie');

  const feynmanHits = matchRelatedPrompts(ZH_SAMPLES.queryFeynmanMetaphor, zhCatalog, { limit: 5 });
  assert.ok(feynmanHits.some((h) => h.prompt.id === 'ljg-feynman-essence-card'));

  const potetoHits = matchRelatedPrompts(ZH_SAMPLES.queryPotetoPurge, zhCatalog, { limit: 5 });
  assert.equal(potetoHits[0].prompt.id, 'poteto-no-prose-purge');

  const reviewHits = matchRelatedPrompts('review this PR for security bugs with severity', catalog, { limit: 5 });
  assert.ok(reviewHits.some((h) => h.prompt.id === 'oai-codex-findings-review'));

  // Verify new sources (Addy Osmani, /insights, Claude Design, Liu Xiaopai) and WeakMap cache speed across 200+ prompts.
  const addyHits = matchRelatedPrompts('addy osmani spec driven accessibility', catalog, { limit: 5 });
  assert.ok(addyHits.some((h) => h.prompt.sourceId === 'addy-osmani'));

  const insightHits = matchRelatedPrompts('claude code insights session facets extraction', catalog, { limit: 5 });
  assert.ok(insightHits.some((h) => h.prompt.id === 'cc-int-insights-facets'));

  const designHits = matchRelatedPrompts('claude design html artifact design system tokens', catalog, { limit: 5 });
  assert.ok(designHits.some((h) => h.prompt.id.startsWith('cc-design-')));

  const lxpHits = matchRelatedPrompts('raphael creem saas starterkit seo', catalog, { limit: 5 });
  assert.ok(lxpHits.some((h) => h.prompt.sourceId === 'liu-xiaopai'));

  const ccCbHits = matchRelatedPrompts('claude cookbook prompt caching evals', catalog, { limit: 5 });
  assert.ok(ccCbHits.some((h) => h.prompt.sourceId === 'anthropic-cookbook'));

  const oaiCbHits = matchRelatedPrompts('openai cookbook gpt-5 exec plans', catalog, { limit: 5 });
  assert.ok(oaiCbHits.some((h) => h.prompt.sourceId === 'openai-cookbook'));

  const retroHits = matchRelatedPrompts(ZH_SAMPLES.queryRetroPostmortem, zhCatalog, { limit: 5 });
  assert.ok(retroHits.some((h) => h.prompt.sourceId === 'retro-reflection'));

  const spHits = matchRelatedPrompts('superpowers systematic debugging', catalog, { limit: 5 });
  assert.ok(spHits.some((h) => h.prompt.id === 'sp-systematic-debugging'));

  const fabHits = matchRelatedPrompts('fabric extract wisdom', catalog, { limit: 5 });
  assert.ok(fabHits.some((h) => h.prompt.id === 'fab-extract-wisdom'));
  assert.equal(matchRelatedPrompts('extract_wisdom', catalog, { limit: 5 })[0]?.prompt?.id, 'fab-extract-wisdom');
  assert.equal(matchRelatedPrompts('extract_wisdom', zhCatalog, { limit: 5 })[0]?.prompt?.id, 'fab-extract-wisdom');
  assert.ok(matchRelatedPrompts('extract wisdom', zhCatalog, { limit: 5 }).some((h) => h.prompt.id === 'fab-extract-wisdom'));

  matchRelatedPrompts('warmup query', catalog, { limit: 5 });
  const t0 = performance.now();
  matchRelatedPrompts('debug flaky auth test and review diff', catalog, { limit: 5 });
  const elapsed = performance.now() - t0;
  assert.ok(elapsed < 25, `Warm matchRelatedPrompts across ${catalog.length} prompts took ${elapsed.toFixed(1)}ms`);

  // Verify WeakMap cache invalidates when author, authorHandle, category, or sourceId mutate.
  const mutable = {
    id: 'mut-test',
    title: 'Alpha Helper',
    author: 'UnicornDev',
    authorHandle: '@unicorndev',
    summary: 'Simple helper',
    whenToUse: 'Testing',
    category: 'build-code',
    sourceId: 'custom',
    tags: ['alpha'],
    prompt: 'Run check',
  };
  assert.equal(matchRelatedPrompts('unicorndev', [mutable]).length, 1);
  mutable.author = 'OtherAuthor';
  mutable.authorHandle = '@other';
  assert.equal(matchRelatedPrompts('unicorndev', [mutable]).length, 0);
  assert.equal(matchRelatedPrompts('otherauthor', [mutable]).length, 1);
  mutable.category = 'frontend-ui';
  mutable.sourceId = 'addy-osmani';
  assert.equal(matchRelatedPrompts('addy', [mutable]).length, 1);

  // Delimiter edge case: moving NUL-separated boundary between title and author must invalidate cache.
  const delim = {
    id: 'delim-test',
    title: 'quartz\0zeta',
    author: 'beta',
    authorHandle: '',
    summary: '',
    whenToUse: '',
    category: 'build-code',
    sourceId: 'custom',
    tags: [],
    prompt: 'x',
  };
  const hitTitle = matchRelatedPrompts('zeta', [delim]);
  assert.equal(hitTitle.length, 1);
  delim.title = 'quartz';
  delim.author = 'zeta\0beta';
  const hitAuthor = matchRelatedPrompts('zeta', [delim]);
  assert.equal(hitAuthor.length, 1);
  assert.ok(hitTitle[0].score > hitAuthor[0].score, `Expected title score (${hitTitle[0].score}) > author score (${hitAuthor[0].score})`);
});

test('writing scenario omits git-worktree boilerplate, buildLineDiff handles reordered/duplicate lines & rotations, and matcher hits Poteto 100x & Karpathy wiki', () => {
  assert.equal(detectScenario('Write a quarterly report memo for executives'), 'writing');
  assert.equal(detectScenario('Write an article about frontend accessibility'), 'writing');
  assert.equal(detectScenario('Write a postmortem for the incident'), 'writing');
  assert.equal(detectScenario('Review this postmortem for factual errors'), 'review');
  assert.equal(detectScenario('Fix the newsletter signup crash'), 'debug');
  assert.equal(detectScenario('Implement an email parser'), 'general');
  assert.equal(detectScenario('Build a weekly report generator'), 'general');
  assert.equal(detectScenario('Write a weekly report generator'), 'general');
  assert.equal(detectScenario('Write an email validator'), 'general');
  assert.equal(detectScenario('Write an email client'), 'general');
  assert.equal(detectScenario('Write an email parser'), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.emailParserZh), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.emailSenderProgramZh), 'general');
  assert.equal(detectScenario('Write a program to send an email'), 'general');
  assert.equal(detectScenario('Write an email validation function'), 'general');
  assert.equal(detectScenario('Write a program that generates a weekly report'), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhGenWeeklyProgram), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhEmailSender), 'general');
  assert.equal(detectScenario('Write a report on server uptime'), 'writing');
  assert.equal(detectScenario('Write an article about parser performance'), 'writing');
  assert.equal(detectScenario('Write a memo about service reliability'), 'writing');
  assert.equal(detectScenario('Write an annual review for my manager'), 'writing');
  assert.equal(detectScenario('Write a weekly  review for my manager'), 'writing');
  assert.equal(detectScenario('Write a weekly report endpoint'), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhArticleAboutParser), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhArticleHowToParser), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhWeeklyExportScript), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhReportDbMigration), 'writing');
  assert.equal(detectScenario('Write a weekly report builder'), 'general');
  assert.equal(detectScenario('Write a weekly report engine'), 'general');
  assert.equal(detectScenario('Write a weekly report system'), 'general');
  assert.equal(detectScenario('Write an API to send a weekly report'), 'general');
  assert.equal(detectScenario('Write a REST API that generates quarterly reports'), 'general');
  assert.equal(detectScenario('Write a self-review for my manager'), 'writing');
  assert.equal(detectScenario('Draft a customer service email'), 'writing');
  assert.equal(detectScenario('Write a client email'), 'writing');
  assert.equal(detectScenario('Write a CLI tool newsletter'), 'writing');
  assert.equal(detectScenario('Write a server outage postmortem'), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhReportDbMigrationPlain), 'writing');
  assert.equal(detectScenario('Write code to generate a weekly report'), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteCodeWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteSnippetWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonCodeWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonScriptWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteGoScriptWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteSimpleTsCodeWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonOfCodeWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteGoWrittenScriptWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteTsCodeForWeeklyReport), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonCodeSummarizeWeekly), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteCodeWithPythonForWeekly), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteArticlePythonCodeStyle), 'writing');
  assert.equal(
    optimizePrompt(ZH_SAMPLES.zhWriteArticlePythonCodeStyle, { style: 'claude-xml', lang: 'zh-CN' }).optimizedText.includes(ZH_SAMPLES.dirtyWorktree),
    false
  );
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteArticlePythonScriptOpt), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteArticleHowToPythonWeekly), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteSummaryAboutPythonCode), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteBlogAboutCrawlerScript), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonScriptOptWeekly), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteCodeOptWeekly), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWriteCodeOptWeeklyFlow), 'general');
  assert.equal(detectScenario(ZH_SAMPLES.zhWritePythonScriptOptGuide), 'writing');
  for (const writingZh of [
    ZH_SAMPLES.zhWritePythonScriptOptGuide,
    ZH_SAMPLES.zhPleaseWriteCodeOptGuide,
    ZH_SAMPLES.zhWritePlainPythonScriptOptGuide,
    ZH_SAMPLES.zhWriteCodeOptAnalysisReport,
    ZH_SAMPLES.zhComposeCodeOptSummary,
    ZH_SAMPLES.zhWriteCodeOptRetroReport,
    ZH_SAMPLES.zhWriteCodeOptTutorial,
    ZH_SAMPLES.zhWriteCodeOptReportForSummary,
    ZH_SAMPLES.zhWriteCodeOptGuideForNewbies,
    ZH_SAMPLES.zhWriteCodeDeOptGuideNewbies,
    ZH_SAMPLES.zhWriteCodeOptGuideWithExamples,
    ZH_SAMPLES.zhWritePythonScriptUsageGuide,
    ZH_SAMPLES.zhWriteCodeOptBestPracticesGuide,
    ZH_SAMPLES.zhComposeCodeOptSummaryForTeam,
    ZH_SAMPLES.zhWriteCliToolUsageManual,
    ZH_SAMPLES.zhWriteSdkIntegrationDoc,
    ZH_SAMPLES.zhWriteApiCallGuideExamples,
    ZH_SAMPLES.zhWriteSysOpsManual,
    ZH_SAMPLES.zhWriteSysIncidentRetroReport,
    ZH_SAMPLES.zhWriteCustomerSatSurveyReport,
    ZH_SAMPLES.zhWriteWorkflowSpecDoc,
    ZH_SAMPLES.zhWriteApiChangeNoticeEmail,
    ZH_SAMPLES.zhShareNextWeekApiCallGuide,
    ZH_SAMPLES.zhWriteCodeOptGuideParenComma,
    ZH_SAMPLES.zhWriteCodeOptGuideAsciiComma,
    ZH_SAMPLES.zhWriteEmailNotifyCustomer,
    ZH_SAMPLES.zhWriteEmailInviteLaunch,
    ZH_SAMPLES.zhWritePyDataProcGuide,
    ZH_SAMPLES.zhWritePyDataAnalysisGuide,
    ZH_SAMPLES.zhWriteCodeOptGuidePyExample,
    ZH_SAMPLES.zhWriteCodeOptGuidePyReqExample,
    ZH_SAMPLES.zhPrepareWeeklyInclProgress,
    ZH_SAMPLES.zhMakeWeeklyContainProgress,
    ZH_SAMPLES.zhDraftEmailInclTracking,
    ZH_SAMPLES.zhWriteSysOpsManualParenComma,
  ]) {
    assert.equal(detectScenario(writingZh), 'writing', `expected writing scenario for: ${writingZh}`);
    for (const style of OPTIMIZATION_STYLES) {
      const guideOpt = optimizePrompt(writingZh, { style: style.id, lang: 'zh-CN' });
      assert.equal(guideOpt.optimizedText.includes(ZH_SAMPLES.dirtyWorktree), false, `${style.id} leaked worktree rule into: ${writingZh}`);
    }
  }
  for (const engZh of [
    ZH_SAMPLES.zhWriteToolGenCodeOptReport,
    ZH_SAMPLES.zhWriteCodeToGenAnalysisReport,
    ZH_SAMPLES.zhWriteFnSummarizeArticle,
    ZH_SAMPLES.zhWriteCodeOptApiPerfWeekly,
    ZH_SAMPLES.zhWriteJsFnGenDoc,
    ZH_SAMPLES.zhWriteJsFnAutoGenApiDoc,
    ZH_SAMPLES.zhWriteAutoGenApiDocCli,
    ZH_SAMPLES.zhWriteGenApiDocTool,
    ZH_SAMPLES.zhWriteFnToGenWeekly,
    ZH_SAMPLES.zhWriteJsAutoGenApiDoc,
    ZH_SAMPLES.zhUsePyWriteWeeklyBot,
    ZH_SAMPLES.zhWriteDocGenVsCodeExt,
    ZH_SAMPLES.zhWriteAutoGenDocWebpage,
    ZH_SAMPLES.zhWriteDocGenNpmPkg,
    ZH_SAMPLES.zhWriteEmailQueue,
    ZH_SAMPLES.zhUsePyWriteAutoGenApiDoc,
    ZH_SAMPLES.zhWriteEmailAnalysisTool,
    ZH_SAMPLES.zhWriteArticleAnalysisPlugin,
    ZH_SAMPLES.zhWriteServiceAutoSendEmail,
    ZH_SAMPLES.zhWriteApiGenWeekly,
    ZH_SAMPLES.zhWriteCronDailyEmail,
  ]) {
    assert.equal(detectScenario(engZh), 'general', `expected general engineering scenario for: ${engZh}`);
  }
  assert.equal(detectScenario('Write an email-sending service'), 'general');
  assert.equal(detectScenario('Write an email-parser'), 'general');
  assert.equal(detectScenario('Draft a client quarterly review'), 'writing');
  assert.equal(detectScenario('Write a client status update'), 'writing');
  assert.equal(detectScenario('Write a client-facing quarterly review'), 'writing');
  assert.equal(detectScenario('Write a developer-facing API guide'), 'writing');
  for (const writingDraft of [
    'Write a report on server uptime',
    'Write an article about parser performance',
    'Write a memo about service reliability',
    'Write an annual review for my manager',
    'Write a self-review for my manager',
    'Draft a customer service email',
    'Draft a client quarterly review',
    'Write a client status update',
    'Write a client-facing quarterly review',
    'Write a developer-facing API guide',
  ]) {
    const out = optimizePrompt(writingDraft, { style: 'claude-xml', lang: 'en' });
    assert.equal(out.optimizedText.includes('dirty git worktree'), false, `${writingDraft} leaked worktree rule`);
  }
  assert.equal(
    optimizePrompt(ZH_SAMPLES.zhArticleAboutParser, { style: 'claude-xml', lang: 'zh-CN' }).optimizedText.includes(ZH_SAMPLES.dirtyWorktree),
    false
  );
  assert.equal(
    optimizePrompt(ZH_SAMPLES.zhReportDbMigrationPlain, { style: 'claude-xml', lang: 'zh-CN' }).optimizedText.includes(ZH_SAMPLES.dirtyWorktree),
    false
  );
  assert.equal(detectScenario('Write a weekly review for my manager'), 'writing');
  assert.equal(detectScenario('Write a genuinely comprehensive and thoroughly researched article about the parser.'), 'writing');
  assert.equal(detectScenario('Write an essay about web APIs'), 'writing');
  assert.equal(detectScenario('Write an article about building a parser'), 'writing');
  assert.equal(detectScenario('Write an email to a client'), 'writing');
  assert.equal(detectScenario('Write an article introducing a parser'), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.articleIntroGeneratorZh), 'writing');
  assert.notEqual(detectScenario('Write a thread-safe cache'), 'writing');
  assert.notEqual(detectScenario('Write a thread pool to handle concurrent API requests'), 'writing');
  assert.equal(detectScenario(ZH_SAMPLES.writingDraftZh), 'writing');
  for (const style of OPTIMIZATION_STYLES) {
    const enOpt = optimizePrompt('Write a weekly summary memo for leadership', { style: style.id, lang: 'en' });
    assert.equal(enOpt.optimizedText.includes('dirty git worktree'), false, `${style.id} leaked worktree rule into writing`);
    assert.equal(enOpt.optimizedText.includes('Keep diffs surgical'), false, `${style.id} leaked surgical diff into writing`);
    assert.equal(enOpt.optimizedText.includes('reading the repository'), false, `${style.id} leaked repo rule into writing`);
    const zhOpt = optimizePrompt(ZH_SAMPLES.writingDraftZh, { style: style.id, lang: 'zh-CN' });
    assert.equal(zhOpt.optimizedText.includes(ZH_SAMPLES.dirtyWorktree), false, `${style.id} leaked zh worktree rule into writing`);
  }

  // Repeated Tab acceptance on writing prompt converges to 100 without coding boilerplate.
  let emailDraft = 'Write an email';
  for (let step = 0; step < 6; step++) {
    const sug = computeGhostSuggestions(emailDraft);
    if (sug.length === 0) break;
    emailDraft = `${emailDraft}${sug[0].suffix}`;
  }
  assert.equal(scorePrompt(emailDraft).total, 100);
  assert.equal(/surgical|files touched/i.test(emailDraft), false, `coding leakage in writing draft: ${emailDraft}`);

  const diff = buildLineDiff('line A\nline B', 'line A\nline C');
  assert.ok(diff.some((d) => d.type === 'removed' && d.text === 'line B'));
  assert.ok(diff.some((d) => d.type === 'added' && d.text === 'line C'));
  assert.ok(diff.some((d) => d.type === 'same' && d.text === 'line A'));

  // P2 #12: duplicate/reordered lines and 245-line single-line rotations stay minimal & accurate
  const dupDiff = buildLineDiff('A\nB\nB', 'B\nA');
  assert.ok(dupDiff.some((d) => d.type === 'removed' && d.text === 'B'), 'expected duplicate B removal');
  assert.ok(dupDiff.some((d) => d.type === 'removed' || d.type === 'added'), 'expected reorder edits');
  assert.equal(dupDiff.filter((d) => d.type === 'same').length, 1);

  const a245 = Array.from({ length: 245 }, (_, i) => `Line ${i}`);
  const b245 = [...a245.slice(1), a245[0]];
  const rotDiff = buildLineDiff(a245.join('\n'), b245.join('\n'));
  assert.equal(rotDiff.filter((d) => d.type === 'removed').length, 1);
  assert.equal(rotDiff.filter((d) => d.type === 'added').length, 1);
  assert.equal(rotDiff.filter((d) => d.type === 'same').length, 244);
  assert.equal(rotDiff.some((d) => d.type === 'truncated'), false);

  const catalog = getLocalizedCatalog('en').prompts;
  const zhCatalog = getLocalizedCatalog('zh-CN').prompts;
  assert.ok(matchRelatedPrompts('delusional 100x faster', catalog, { limit: 5 }).some((h) => h.prompt.id === 'poteto-x-delusional-100x-faster'));
  assert.ok(matchRelatedPrompts(ZH_SAMPLES.queryPotetoDelusional, zhCatalog, { limit: 5 }).some((h) => h.prompt.id === 'poteto-x-delusional-100x-faster'));
  assert.ok(matchRelatedPrompts('karpathy llm wiki obsidian', catalog, { limit: 5 }).some((h) => h.prompt.id === 'leader-karpathy-x-llm-wiki'));
  assert.ok(matchRelatedPrompts(ZH_SAMPLES.queryKarpathyWiki, zhCatalog, { limit: 5 }).some((h) => h.prompt.id === 'leader-karpathy-x-llm-wiki'));
  assert.ok(matchRelatedPrompts('antigravity swarm boost', catalog, { limit: 5 }).some((h) => h.prompt.sourceId === 'antigravity-docs'));
  assert.ok(matchRelatedPrompts(ZH_SAMPLES.queryAntigravityRulesZh, zhCatalog, { limit: 5 }).some((h) => h.prompt.id === 'agy-layered-rules-agents-md'));
  assert.ok(matchRelatedPrompts('boris coworker bitter lesson', catalog, { limit: 5 }).some((h) => h.prompt.authorHandle === '@bcherny'));
  assert.ok(matchRelatedPrompts(ZH_SAMPLES.queryBorisCoworkerZh, zhCatalog, { limit: 5 }).some((h) => h.prompt.authorHandle === '@bcherny'));
});

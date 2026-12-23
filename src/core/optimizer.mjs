// Instant deterministic 6-dimension prompt rubric scorer,
// inline Tab ghost-text completion engine, and multi-style structural optimizer.
import { OPTIMIZER_ZH } from './optimizer-i18n-zh.mjs';

export const OPTIMIZATION_STYLES = [
  { id: 'claude-xml', label: 'Claude XML' },
  { id: 'openai-structured', label: 'OpenAI Structured' },
  { id: 'karpathy-surgical', label: 'Karpathy Surgical' },
  { id: 'poteto-evidence', label: 'Poteto Evidence' },
  { id: 'matt-grill', label: 'Matt Grill-Me' },
  { id: 'lijigang-lisp', label: 'Li Jigang Lisp' },
];

export const DIMENSION_IDS = ['goal', 'context', 'constraints', 'verification', 'structure', 'alignment'];
export const MAX_DIFF_LINES = 400;

const DIMENSION_WEIGHTS = {
  goal: 20,
  context: 18,
  constraints: 16,
  verification: 22,
  structure: 12,
  alignment: 12,
};

const EN_META = {
  dimensions: {
    goal: { label: 'Goal', hint: 'Lead with a clear action verb and concrete deliverable.' },
    context: { label: 'Context', hint: 'Name target files, modules, stack, or error symptoms.' },
    constraints: { label: 'Constraints', hint: 'Specify minimal diff, non-goals, or safety boundaries.' },
    verification: { label: 'Verify', hint: 'Provide an executable test/build command or done criteria.' },
    structure: { label: 'Structure', hint: 'Use XML tags, headings, or numbered steps to separate sections.' },
    alignment: { label: 'Align', hint: 'Ask to confirm assumptions or restate scope before coding.' },
  },
  emptyStarters: [
    {
      id: 'surgical',
      label: 'Surgical Coding',
      text: 'Read the relevant files first, make only the minimal root-cause change without unrelated refactors, run the tests, and report the exact pass output.',
    },
    {
      id: 'interview',
      label: 'Grill-Me Alignment',
      text: 'Do not write code yet. Restate this task in your own words with minimal scope, then ask up to 3 sharp questions (with recommended defaults) before implementing.',
    },
    {
      id: 'structured',
      label: 'Structured XML',
      text: '<goal>\nDescribe the concrete outcome to achieve\n</goal>\n\n<constraints>\n- Minimal diff; avoid unrelated edits\n- No speculative abstractions\n</constraints>\n\n<verify>\nSpecify the exact test or build command to pass\n</verify>',
    },
  ],
  clauses: {
    surgical: {
      goal: 'Deliver a concrete, verifiable outcome.',
      context: 'Read the relevant source files and existing conventions before editing.',
      constraints: 'Keep the diff surgical and minimal; avoid drive-by refactors or speculative abstractions.',
      verification: 'Run the relevant test/build command and paste the exact output proving it passes; report failures faithfully.',
      structure: '\n<output>\n- Root cause / change\n- Files touched\n- Verification output\n</output>',
      alignment: 'If an assumption is ambiguous and changes the design, pause to confirm first.',
    },
    interview: {
      goal: 'Converge this into a clear, executable specification first.',
      context: 'Explore the repository to answer factual questions yourself instead of asking me.',
      constraints: 'Do not edit files until I approve, and explicitly list non-goals.',
      verification: 'End with an acceptance checklist and executable verification commands.',
      structure: '\n### Question Cadence\n1. Ask at most 2-3 targeted questions per turn.\n2. Mark your recommended default for each question.',
      alignment: 'Start by restating the problem, minimal scope, and non-scope in your own words (max 8 lines).',
    },
    structured: {
      goal: '\n### Goal\nProduce a concrete, verifiable outcome.',
      context: '\n### Context\nInspect target files, call paths, and existing helpers first.',
      constraints: '\n### Constraints\nMinimal diff; preserve uncommitted edits; no unrequested abstractions.',
      verification: '\n### Verify\nRun tests, typecheck, or build and report exact command output.',
      structure: '\n### Output\n1. Changes & rationale\n2. Verification command & output\n3. Residual risks',
      alignment: '\n### Alignment\nSurface any misconception or ambiguity immediately instead of guessing.',
    },
  },
  scenarios: {
    debug: {
      verification: 'Prove the root cause with evidence and add a regression test that fails before and passes after the fix.',
      constraints: 'Fix the root cause only; do not suppress checks or widen timeouts. Pause and report after 3 consecutive failed attempts.',
    },
    refactor: {
      verification: 'Preserve external behavior, keep all tests green, and report net lines removed.',
      constraints: 'Remove only provably safe bloat, dead code, and redundant comments; keep boundary validation intact.',
    },
    frontend: {
      verification: 'Check both 420px sidebar and 1400px desktop viewports in Light and Dark themes for zero overflow and zero console errors.',
      constraints: 'Avoid generic purple-on-white AI templates; enforce crisp typography, hairline borders, tabular-nums, and restrained motion.',
    },
    plan: {
      verification: 'Finish with vertical slice tickets and executable acceptance commands before writing code.',
      alignment: 'Walk the design tree branch by branch (2-3 questions per turn) with recommended defaults.',
    },
    review: {
      structure: '\n### Review Output\n1. Lead directly with Findings ordered by severity (P0/P1/P2/P3) with exact file:line and failure scenarios.\n2. End with VERDICT: PASS or VERDICT: FAIL.',
      constraints: 'Stay strictly read-only; do not edit files. Note residual risks when no defects are found.',
    },
    harness: {
      constraints: 'Isolate static instructions from dynamic session data behind a strict cache boundary; prefer positive literal rules.',
      verification: 'Include 3 eval cases (normal, edge, adversarial) to verify prompt reliability.',
    },
    humanities: {
      context: 'Ground imagery and distinctions in real usage, etymology, or lived experience; do not fabricate quotes.',
      constraints: 'Avoid jargon and empty platitudes; keep prose concise with vivid concrete imagery.',
      constraintsList: [
        'Avoid jargon and empty platitudes; use vivid concrete imagery.',
        'Preserve conceptual accuracy instead of oversimplifying into clichés.',
      ],
      alignment: 'If a concept admits multiple angles, state the sharpest single lens you chose first.',
      verification: 'Verify the output includes a one-line essence, a plain-speech analogy, and where the analogy breaks.',
      structure: '\n### Structure\n- Essence\n- Image / Story\n- Insight\n- Analogy Boundary',
    },
    writing: {
      context: 'Anchor every claim in concrete facts, data, or source notes supplied; flag any missing evidence instead of fabricating stats.',
      constraints: 'Write crisply for the target audience; avoid corporate filler, buzzwords, and unsupported superlatives.',
      constraintsList: [
        'Write crisply for the target audience; avoid filler and empty buzzwords.',
        'Anchor every metric or claim in real supplied context; never invent citations.',
      ],
      alignment: 'Before drafting, confirm audience, core takeaway, and target length if ambiguous.',
      verification: 'Verify the draft opens with the main takeaway, supports each point with concrete specifics, and ends with clear next actions.',
      structure: '\n### Structure\n- Key Takeaway\n- Supporting Evidence\n- Decisions / Risks\n- Next Actions',
    },
  },
  styles: {
    'claude-xml': {
      label: 'Claude XML',
      improvements: {
        structure: 'Separated objective, context, constraints, and verification with explicit XML tags.',
        context: 'Added a grounded-context step so conclusions stay anchored in real evidence.',
        constraints: 'Added concise scenario-matched constraint boundaries.',
        verification: 'Added a scenario-matched verification gate before finishing.',
        alignment: 'Added an explicit check to surface ambiguities instead of guessing.',
      },
    },
    'openai-structured': {
      label: 'OpenAI Structured',
      improvements: {
        structure: 'Separated objective, context, constraints, and verification with clear section headings.',
        context: 'Added a grounded-context instruction so claims stay anchored in reality.',
        constraints: 'Added concise scenario-matched constraint boundaries.',
        verification: 'Added a scenario-matched verification gate before finishing.',
        alignment: 'Added an upfront alignment step to clarify assumptions or the chosen angle.',
      },
    },
    'karpathy-surgical': {
      label: 'Karpathy Surgical',
      improvements: {
        alignment: 'Added Think Before Coding to stop silent assumptions.',
        constraints: 'Added Simplicity First and concise scenario-matched boundaries.',
        verification: 'Added Goal-Driven Execution with scenario-matched checks.',
        context: 'Grounded output in observed context rather than guesses.',
        structure: 'Organized into the canonical 4-pillar guardrail layout.',
      },
    },
    'poteto-evidence': {
      label: 'Poteto Evidence',
      improvements: {
        alignment: 'Added in-your-own-words restatement before proceeding.',
        constraints: 'Added concise anti-bloat constraint boundaries.',
        verification: 'Added a scenario-matched verification standard before closing.',
        context: 'Directed grounding in real context before synthesizing.',
        structure: 'Tightened closeout into a compact reviewer-ready summary.',
      },
    },
    'matt-grill': {
      label: 'Matt Grill-Me',
      improvements: {
        alignment: 'Forced targeted branch-by-branch questioning before jumping to output.',
        context: 'Required grounding in real context instead of asking obvious questions.',
        constraints: 'Held output until shared clarity is reached.',
        verification: 'Ended with a clear distilled checklist and review criteria.',
        structure: 'Capped cadence at 2-3 questions per turn with recommended defaults.',
      },
    },
    'lijigang-lisp': {
      label: 'Li Jigang Lisp',
      improvements: {
        structure: 'Structured intent, constraints, and output pipeline as modular Lisp defun/let forms.',
        context: 'Bound input context explicitly as a function stage before execution.',
        constraints: 'Encoded scope and anti-bloat boundaries as crisp inline rules.',
        verification: 'Added an explicit verification check before closing.',
        alignment: 'Added an upfront ambiguity-check step inside the pipeline.',
      },
    },
  },
  labels: {
    goalHeader: 'Objective',
    contextHeader: 'Context & Scope',
    constraintsHeader: 'Constraints',
    verifyHeader: 'Verification Gate',
    alignHeader: 'Pre-Flight Alignment',
    requestBlock: 'Original Request',
    outputHeader: 'Closeout Format',
  },
  defaultContext: 'Read the relevant files, existing tests, and reuse existing helpers first before deciding the minimal edit. Do not guess unread code.',
  defaultConstraints: {
    surgical: 'Keep diffs surgical and minimal; do not refactor or reformat unrelated files.',
    simplicity: 'Prefer simple, readable code; do not add speculative abstractions or unrequested config knobs.',
    worktree: 'Preserve any uncommitted changes in a dirty git worktree; never run destructive git commands.',
  },
  defaultVerify: 'Run the relevant tests, typecheck, or build command and paste exact output; state clearly if any check could not run.',
  defaultAlign: 'If an assumption is ambiguous or based on a misconception, state it concisely with a recommended default before editing.',
  defaultOutput: 'Compact closeout: (1) Change & root cause, (2) Files touched, (3) Verification command & output, (4) Residual risks.',
  defaultGrillSteps: [
    'Walk down the design tree resolving dependencies and edge cases, 2-3 questions per turn.',
    'Mark your recommended default for each question to minimize friction.',
    'If a question can be answered by reading the repository, inspect the repo instead of asking me.',
    'Do NOT edit code yet. Finish with a concise spec checklist and executable acceptance commands.',
  ],
  humanitiesGrillSteps: [
    'Probe hidden premises and conceptual tensions branch by branch, 2-3 sharp questions per turn.',
    'Mark your preferred angle for each question to reduce friction.',
    'Restate my thesis charitably first so we never argue against a straw man.',
    'Hold off on drafting the final card until aligned; end with a one-line essence, imagery notes, and boundary checklist.',
  ],
  writingGrillSteps: [
    'Confirm target audience, core takeaway, tone, and length cap first (2-3 crisp questions per turn).',
    'Mark your recommended default for each question to reduce friction.',
    'Flag any missing facts, metrics, or source evidence before drafting instead of inventing stats.',
    'Align on an outline and key supporting points before writing the full piece.',
  ],
};

function hasCjk(text) {
  return /[\u4e00-\u9fff]/.test(String(text || ''));
}

export function resolveOptimizerLang(draft, fallbackLang = 'en') {
  const s = String(draft || '').trim();
  if (s && hasCjk(s)) return 'zh-CN';
  if (s && /[a-zA-Z]{3,}/.test(s) && !hasCjk(s)) return 'en';
  return String(fallbackLang || '').toLowerCase().startsWith('zh') ? 'zh-CN' : 'en';
}

function getPack(lang) {
  return String(lang || '').toLowerCase().startsWith('zh') ? OPTIMIZER_ZH : EN_META;
}

// Strict word-boundary checks for ASCII terms; substring checks strictly for CJK phrases.
// Prioritize explicit humanities/Lisp-DSL cues before engineering fallbacks so Li Jigang prompts classify accurately.
const ARTIFACT_SUFFIX_EN = '(?:parser|generator|builder|validator|formatter|serializer|deserializer|compiler|transpiler|linter|client|server|sender|receiver|service|worker|handler|script|pipeline|queue|cron|bot|scraper|crawler|engine|tool|app|application|utility|helper|mailer|exporter|importer|notifier|dispatcher|processor|automation|workflow|system|library|module|class|function|program|endpoint|webhook|middleware|database|migration|schema|cli|sdk|daemon|plugin|extension|package|api)';
const ENGINEERING_BUILD_EN = /\b(?:implement|build|builder|code|develop|program|parser|generator|compiler|transpiler|linter|formatter|validator|serializer|deserializer|client|server|sender|receiver|scraper|crawler|sdk|cli|api|endpoint|service|worker|handler|webhook|middleware|database|migration|pipeline|script|cron|queue|schema|library|module|package|function|class|bot|daemon|plugin|extension|engine|system|tool|app|application|utility|helper|mailer|exporter|importer|notifier|dispatcher|processor|automation|workflow)\b/i;
const ENGINEERING_BUILD_ZH = /(实现|构建|开发|编写.{0,12}(程序|脚本|工具|服务|客户端|发送|解析|生成|校验|接口|模块|系统)|解析器|生成器|编译器|校验器|格式化|客户端|服务端|发送器|转换器|处理器|抓取器|自动化|工具|应用|软件|接口|服务|脚本|定时任务|队列|中间件|数据库|迁移|模块|函数|类|程序|爬虫|插件|扩展|机器人|网页|命令|(?:npm|pip|python|go|node|依赖|软件|安装|工具|程序|扩展|开发|源码)\s*包|系统)/i;
const WRITING_NOUN_GUARD_EN = '(?:blog|post|article|essay|memo|report|postmortem|retrospective|pitch|proposal|prd|slides|deck|copywriting|tweet|thread|newsletter|email|summary|outline|review|about|on|of|for|regarding|concerning|explaining|covering|describing|comparing|summarizing|introducing|into|with|from)';
const WRITING_CODE_OBJ_EN = new RegExp(`\\b(?:write|draft|compose|author)\\s+(?:(?:a|an|the)\\s+)?(?:(?!${WRITING_NOUN_GUARD_EN}(?!-)\\b)[a-z0-9_-]+\\s+){0,2}(?:code|program|script|tool|app|application|utility|function|method|class|module|library|package|service|worker|handler|bot|cli|sdk|plugin|extension|parser|generator|builder|validator|formatter|client|server|sender|mailer|pipeline|cron|api|endpoint|webhook|middleware|migration|schema|daemon|engine|system)\\b(?!-(?:facing|ready|specific|friendly|side|centric|centered|visible|focused|approved)\\b)(?!(?:\\s+(?!(?:to|for|that|which|with|from|into|of|on|in|and|or)\\b)[a-z0-9_-]+)?(?:\\s+|-)(?:emails?|memos?|reports?|articles?|blogs?|essays?|newsletters?|summar(?:y|ies)|outlines?|repl(?:y|ies)|responses?|messages?|letters?|proposals?|pitch(?:es)?|prds?|decks?|slides?|postmortems?|retrospectives?|tweets?|threads?|reviews?|updates?|guides?)\\b)`, 'i');
const ZH_DOC_DELIVERABLE = '(?:分析报告|调研报告|复盘报告|产品方案|演讲稿?|公众号|小红书|周报|月报|复盘|总结|汇报|邮件|文章|博客|文案|提纲|报告|推文|简历|教程|指南|笔记|手册|文档)';
const ZH_DOC_END_RE = new RegExp(`${ZH_DOC_DELIVERABLE}$`);
const ZH_ENGINEERING_HEAD_RE = /(?:代码|程序|脚本|函数|方法|类|模块|接口|服务|客户端|服务端|发送器|解析器|生成器|校验器|转换器|处理器|抓取器|工具|插件|扩展|机器人|网页|页面|站点|应用|软件|系统|引擎|队列|任务|定时任务|命令|命令行|工作流|流水线|流程|爬虫|中间件|组件|库|(?:(?:npm|pip|python|go|node|依赖|软件|安装|工具|程序|扩展|开发|源码)\s*包)|\b(?:cli|sdk|api|bot|script|tool|app|service|worker|plugin|extension|package|library|module|page|web|queue|cron|command|job|daemon|parser|generator|function|class|program|code)\b)$/i;
const ZH_DOC_LEAD_VERBS = '(?:介绍|讲解|说明|分析|总结|探讨|分享|梳理|记录|通知|邀请|告知|回复|感谢|致歉|提醒|汇报|沟通|跟进|确认|安排|阐述|对比|评测|向|给|用来|用于)';
const ZH_EXPLICIT_DOC_LEAD_RE = new RegExp(`^(?:一份|一篇|一封|几份|几篇)${ZH_DOC_DELIVERABLE}${ZH_DOC_LEAD_VERBS}`);
const ZH_BARE_DOC_LEAD_RE = new RegExp(`^${ZH_DOC_DELIVERABLE}${ZH_DOC_LEAD_VERBS}`);
const ZH_EXPLICIT_DOC_WRAPPER_RE = new RegExp(`^(?:一份|一篇|一封|几份|几篇)[^,，。！？；\\n]{0,40}${ZH_DOC_DELIVERABLE}$`);
const ZH_OUTER_DOC_WRAPPER_RE = new RegExp(`^(?:一段)(?:关于|针对|围绕|有关|介绍|讲解|说明)[^,，。！？；\\n]{0,36}${ZH_DOC_DELIVERABLE}$`);
const ZH_TOPIC_COMPOUND_RE = /(?:数据|文本|图像|日志|异常|错误|并发|性能|安全|请求|信号|事件)(?:处理|分析|采集|转换|校验|提取|渲染)$/;
const ZH_CODE_EXEC_ACTOR = '(?:代码|程序|脚本|函数|方法|工具|解析器|生成器|插件|扩展|机器人|爬虫|客户端|服务端|发送器|服务|接口|定时任务|队列|中间件|应用|命令行|模块|系统|页面|网页|组件|界面|\\b(?:javascript|js|typescript|ts|python|golang|go|rust|java|bash|shell|node(?:\\.js)?|c\\+\\+|php|ruby|sql|swift|kotlin|cli|sdk|api|bot|script|tool|service|worker|plugin|parser|generator|function)\\b)';
const ZH_CODE_EXEC_RE = new RegExp(`${ZH_CODE_EXEC_ACTOR}[^,，。！？；\\n]{0,20}?(?:(?:并|来|去|用于|用来|自动|每天|每日|每周|每月|定时|定期|实时|批量|异步|可以|能够)?(?:生成|解析|发送|导出|导入|汇总|推送|抓取|采集|校验|转换|读取|处理|提取|渲染|写入|输出|构建|编译|展示|显示)|(?:总结|分析)(?!报告)(?=[\\u4e00-\\u9fffA-Za-z0-9]))`, 'i');
const ZH_GEN_ARTIFACT_RE = new RegExp(`(?:写|编写|开发|实现|构建|做)[^,，。！？；\\n]{0,24}(?:生成|解析|导出|发送|汇总|推送|采集|处理)[^,，。！？；\\n]{0,16}${ZH_DOC_DELIVERABLE}的`);

function analyzeZhWriting(s) {
  const cleanInput = s.replace(/[（(][^）)\n]{0,60}[）)]/g, '');
  const sentences = cleanInput.split(/[,，。！？；\n]/);
  let matchedSentence = '';
  let verbMatch = null;
  for (const part of sentences) {
    const m = part.match(/(?:^|[^编])(?:写|起草|撰写|润色|整理|拟(?=一[封份篇段]))(.{1,120})$/);
    if (m) {
      matchedSentence = part;
      verbMatch = m;
      break;
    }
  }
  if (!verbMatch) {
    return { isWritingHead: false, blockWritingFallback: ZH_GEN_ARTIFACT_RE.test(cleanInput) };
  }
  let clause = verbMatch[1].trim();
  if (!ZH_DOC_END_RE.test(clause)) {
    clause = clause.replace(/(?:\s*(?:[-—–]+|[:：])\s*[^,，。！？；\n]{0,24}|(?:给|面向|发给)[^,，。！？；\n]{1,14})$/, '').trim();
  }
  if (ZH_EXPLICIT_DOC_LEAD_RE.test(clause)) {
    return { isWritingHead: true, blockWritingFallback: false };
  }
  if (ZH_ENGINEERING_HEAD_RE.test(clause)) {
    return { isWritingHead: false, blockWritingFallback: true };
  }
  if (ZH_BARE_DOC_LEAD_RE.test(clause)) {
    return { isWritingHead: true, blockWritingFallback: false };
  }
  if (!ZH_DOC_END_RE.test(clause)) {
    return { isWritingHead: false, blockWritingFallback: true };
  }
  if (ZH_EXPLICIT_DOC_WRAPPER_RE.test(clause) || ZH_OUTER_DOC_WRAPPER_RE.test(clause)) {
    return { isWritingHead: true, blockWritingFallback: false };
  }
  const prefixBeforeFinalDoc = clause.replace(ZH_DOC_END_RE, '').trim();
  if (ZH_CODE_EXEC_RE.test(matchedSentence)) {
    if (
      /如何[^,，。！？；\n]{0,24}的$/.test(prefixBeforeFinalDoc) ||
      (ZH_TOPIC_COMPOUND_RE.test(prefixBeforeFinalDoc) && !/(?:自动|用来|用于|来|去|并)/.test(prefixBeforeFinalDoc))
    ) {
      return { isWritingHead: true, blockWritingFallback: false };
    }
    return { isWritingHead: false, blockWritingFallback: true };
  }
  return { isWritingHead: true, blockWritingFallback: false };
}
const PERIODIC_REVIEW_EN = /\b(?:weekly|monthly|quarterly|annual|year[- ]end|performance|peer|self|status|executive)[\s-]+review\b/gi;
const CODE_REVIEW_EN = /\b(?:code\s+review|pr\s+review|audit|critique|red[- ]team|redteam|findings|pr\s+diff)\b/i;

const SCENARIO_PATTERNS = [
  { id: 'humanities', en: /\(defun\s|\b(?:lisp|metaphor|humanities|socratic|feynman|etymology|philosophy|xinjie|lijigang|reinterpret-word|word-card)\b/i, zh: /(李继刚|汉语新解|问题之锤|说人话|费曼|方法论大师|人文|隐喻|苏格拉底|词根|词卡|微故事)/ },
  { id: 'review', en: /\breview\b/i, zh: /(审查|评审|红队|审计)/ },
  {
    id: 'writing',
    en: new RegExp(`\\b(?:write|draft|compose|author|edit|rewrite|polish)\\b.{0,90}\\b(?:blog(?:\\s+post)?|article|essay|memo|postmortem|retrospective|pitch|proposal|prd|slides|deck|copywriting|tweet|(?:x|twitter|social)\\s+thread|newsletter|email|summary|outline|guide|(?:weekly|quarterly|monthly|annual|year[- ]end|executive|status|performance|peer|self)[\\s-]+(?:report|memo|summary|update|review)|report)\\b(?!(?:[\\s-]+(?:(?!(?:to|for|about|on|of|in|with|from|into|introducing|explaining|covering|describing|comparing|summarizing)\\b)[a-z0-9_-]+[\\s-]+)?${ARTIFACT_SUFFIX_EN}\\b))`, 'i'),
    zh: null,
  },
  { id: 'debug', en: /\b(?:debug|fix|bug|bugs|error|errors|crash|fail|failing|flaky|race|incident|stack\s+trace)\b/i, zh: /(报错|修复|调试|排障|崩溃|故障|偶发)/ },
  { id: 'refactor', en: /\b(?:refactor|cleanup|clean\s+up|simplify|slop|bloat|no-prose|purge|dead\s+code)\b/i, zh: /(重构|清理|简化|瘦身|冗余|小作文)/ },
  { id: 'harness', en: /\b(?:system\s+prompt|claude\.md|agents\.md|cursorrules|prefix\s+cache|cache|caching|xml|json\s+schema|meta-prompt|prompt)\b/i, zh: /(提示词|缓存|规则)/ },
  { id: 'frontend', en: /\b(?:ui|ux|css|html|frontend|page|layout|sidebar|theme|dark\s+mode|animation|playwright|responsive)\b/i, zh: /(前端|界面|页面|排版|样式|视觉|侧栏|主题|截图)/ },
  { id: 'plan', en: /\b(?:plan|spec|architect|architecture|design|interview|grill|grill-me|ticket|tickets|roadmap)\b/i, zh: /(规划|方案|架构|设计|规格|访谈|拷问)/ },
  { id: 'general', en: ENGINEERING_BUILD_EN, zh: ENGINEERING_BUILD_ZH },
  { id: 'writing', en: /\b(?:blog|article|essay|email|memo|report|postmortem|retrospective|summary|outline|pitch|proposal|prd|slides|deck|copywriting|tweet|(?:x|twitter|social)\s+thread|newsletter|weekly|quarterly)\b/i, zh: /(周报|月报|复盘|总结|汇报|演讲|邮件|文章|公众号|文案|提纲|调研|分析报告|产品方案|推文|小红书|简历|指南)/ },
];

export function detectScenario(draft) {
  const s = String(draft || '');
  const isEnCodeObj = WRITING_CODE_OBJ_EN.test(s);
  const zhInfo = analyzeZhWriting(s);
  for (const row of SCENARIO_PATTERNS) {
    if (row.id === 'review') {
      if (CODE_REVIEW_EN.test(s) || row.en.test(s.replace(PERIODIC_REVIEW_EN, ' ')) || row.zh.test(s)) return 'review';
      continue;
    }
    if (row.id === 'writing') {
      if (row.zh === null) {
        if (zhInfo.isWritingHead) return 'writing';
        if (!isEnCodeObj && row.en.test(s)) return 'writing';
        continue;
      }
      if (!isEnCodeObj && !zhInfo.blockWritingFallback && (row.en.test(s) || row.zh.test(s))) return 'writing';
      continue;
    }
    if (row.en.test(s) || row.zh.test(s)) return row.id;
  }
  return 'general';
}

// Fast linear-time path/file detector avoiding catastrophic backtracking on long ASCII runs.
const FAST_PATH_RE = /(?:^|[\s"'`(])(?:[a-z0-9_.-]{1,40}\/[a-z0-9_./-]{1,80}|[a-z0-9_-]{1,40}\.(?:js|mjs|ts|tsx|jsx|py|go|rs|json|md|css|html|sql|yaml|yml))(?=$|[\s"'`),:;])/i;

const RUBRIC_CHECKS = {
  goal: (s) =>
    s.length >= 6 &&
    (/\b(?:build|create|add|implement|fix|debug|refactor|clean|review|audit|design|plan|write|optimize|migrate|update|explain|summarize|draft|convert|map|analyze|verify|check|remove|strip|deliver|converge|produce)\b/i.test(s) ||
      /(构建|实现|增加|新增|修复|调试|排查|重构|清理|审查|评审|设计|规划|优化|迁移|更新|解释|总结|起草|分析|验证|删除|精简|产出|收敛|写|改|做|查)/.test(s)),
  context: (s) => {
    // Fast length shortcut avoids regex scanning on huge uninterrupted inputs.
    if (s.length >= 120) return true;
    return (
      FAST_PATH_RE.test(s) ||
      /`[^`\n]{1,100}`/.test(s) ||
      /\b(?:repo|repository|codebase|module|endpoint|api|component|function|stack|error|log|diff|branch|file|files|table|schema|source)\b/i.test(s) ||
      /(仓库|文件|模块|接口|组件|函数|报错|日志|目录|项目|代码|数据库|分支|源码)/.test(s)
    );
  },
  constraints: (s) =>
    /\b(?:minimal|surgical|only|must\s+not|do\s+not|don't|never|avoid|without|no\s+refactor|non-goal|non-goals|scope|limit|budget|safe|preserve|dirty|boundary|simple|simplicity|read-only|no\s+speculative|no\s+unrequested)\b/i.test(s) ||
    /(最小|外科|仅|只改|不要|禁止|避免|严禁|不碰|非目标|范围|上限|安全|保留|简单|只读|约束|限制)/.test(s),
  verification: (s) =>
    /\b(?:verify|verification|test|tests|npm\s+test|node\s+--test|pytest|cargo\s+test|lint|typecheck|build|assert|exit\s+code|evidence|proof|output|screenshot|overflow|benchmark|metric|done\s+when|acceptance|pass|fail|passes|green)\b/i.test(s) ||
    /(验证|验收|测试|构建|单测|证据|输出|截图|溢出|指标|通过|失败|门禁|自检|退出码|回归)/.test(s),
  structure: (s) =>
    /<[a-z][a-z0-9_-]*>[\s\S]*?<\/[a-z][a-z0-9_-]*>/i.test(s) ||
    /\(defun\s+[^\s()]+\s*\(/i.test(s) ||
    /^#{1,4}[ \t]+\S/m.test(s) ||
    /"""|```/.test(s) ||
    (s.match(/^[ \t]*(?:[-*]|\d+[.)])[ \t]+\S/gm) || []).length >= 2,
  alignment: (s) =>
    /\b(?:assumption|assumptions|ambiguous|ambiguity|clarify|confirm|interview|question|questions|in\s+your\s+own\s+words|restate|before\s+editing|before\s+writing|pause|approve|approval|misconception|default|defaults)\b/i.test(s) ||
    /(假设|歧义|澄清|确认|访谈|提问|复述|动手前|改前|写代码前|暂停|批准|误解|默认|先问|对齐)/.test(s),
};

/**
 * Scores a prompt across 6 engineering quality dimensions (0..100).
 */
export function scorePrompt(draft, { lang = 'en' } = {}) {
  const text = String(draft ?? '').trim();
  const effectiveLang = resolveOptimizerLang(text, lang);
  const pack = getPack(effectiveLang);

  let total = 0;
  const dimensions = DIMENSION_IDS.map((id) => {
    const passed = text.length > 0 ? Boolean(RUBRIC_CHECKS[id](text)) : false;
    const weight = DIMENSION_WEIGHTS[id];
    if (passed) total += weight;
    return {
      id,
      label: pack.dimensions[id].label,
      hint: pack.dimensions[id].hint,
      passed,
      weight,
    };
  });

  return {
    total: Math.min(100, Math.round(total)),
    lang: effectiveLang,
    scenario: detectScenario(text),
    dimensions,
    missing: dimensions.filter((d) => !d.passed).map((d) => d.id),
  };
}

/**
 * Returns the tail insertion clause for a single missing rubric dimension.
 */
export function getDimensionClause(dimensionId, draft = '', { lang = 'en' } = {}) {
  const effectiveLang = resolveOptimizerLang(draft, lang);
  const pack = getPack(effectiveLang);
  const scenario = detectScenario(draft);
  const scenarioOverride = pack.scenarios[scenario]?.[dimensionId];
  const base = scenarioOverride || pack.clauses.surgical[dimensionId] || '';
  if (!base) return '';
  const trimmed = String(draft ?? '');
  if (!trimmed.trim()) return base;
  if (base.startsWith('\n')) return base;
  const needsGap = !/[\s\n]$/.test(trimmed);
  return `${needsGap ? ' ' : ''}${base}`;
}

/**
 * Computes up to 3 instant ghost-text continuation suggestions for the inline Tab composer.
 * Every emitted suggestion genuinely satisfies at least one missing rubric dimension so
 * repeated Tab acceptance strictly increases score and converges to [].
 */
export function computeGhostSuggestions(draft, { lang = 'en' } = {}) {
  const raw = String(draft ?? '');
  const trimmed = raw.trim();
  const effectiveLang = resolveOptimizerLang(trimmed, lang);
  const pack = getPack(effectiveLang);

  if (!trimmed) {
    return pack.emptyStarters.map((s) => ({
      id: s.id,
      label: s.label,
      suffix: s.text,
      isStarter: true,
      lang: effectiveLang,
    }));
  }

  const rubric = scorePrompt(trimmed, { lang: effectiveLang });
  const missing = rubric.missing;
  if (missing.length === 0) return [];

  const scenario = rubric.scenario;
  const scenarioOverrides = pack.scenarios[scenario] || {};
  const needsLeadingSpace = !/[\s\n]$/.test(raw);
  const endPunct = /[.!?。！？;；:\n]$/.test(trimmed);
  const inlineSep = needsLeadingSpace ? (endPunct ? ' ' : effectiveLang === 'zh-CN' ? '。' : '. ') : '';

  const priorityOrder = ['constraints', 'verification', 'alignment', 'context', 'structure', 'goal'];
  const orderedMissing = priorityOrder.filter((id) => missing.includes(id));

  const formatPiece = (piece, isFirst, wantsBlock) => {
    if (!piece) return '';
    if (piece.startsWith('\n') || wantsBlock) {
      const clean = piece.replace(/^\n+/, '');
      return isFirst ? `\n${clean}` : `\n${clean}`;
    }
    return isFirst ? `${inlineSep}${piece}` : `${effectiveLang === 'zh-CN' ? '' : ' '}${piece}`;
  };

  const buildSuffix = (variantId) => {
    const table = pack.clauses[variantId] || pack.clauses.surgical;
    if (variantId === 'structured') {
      const picks = orderedMissing.slice(0, 3);
      const parts = picks.map((id) => (scenarioOverrides[id] || table[id] || '').replace(/^\n+/, '')).filter(Boolean);
      if (parts.length === 0) return '';
      return `\n${parts.join('\n')}`;
    }

    const pickedIds =
      variantId === 'interview'
        ? ['alignment', 'context', 'constraints', 'verification', 'structure'].filter((id) => missing.includes(id)).slice(0, 2)
        : orderedMissing.slice(0, 2);

    let out = '';
    for (let i = 0; i < pickedIds.length; i++) {
      const id = pickedIds[i];
      const rawPiece = scenarioOverrides[id] || table[id] || '';
      if (!rawPiece) continue;
      if (trimmed.includes(rawPiece.trim())) continue;
      out += formatPiece(rawPiece, out.length === 0, rawPiece.startsWith('\n'));
    }
    if (out.length === 0 && orderedMissing.length > 0) {
      return '';
    }
    return out;
  };

  const variants = [
    { id: 'surgical', label: effectiveLang === 'zh-CN' ? '极简验证' : 'Surgical' },
    { id: 'interview', label: effectiveLang === 'zh-CN' ? '对齐访谈' : 'Interview' },
    { id: 'structured', label: effectiveLang === 'zh-CN' ? '结构分块' : 'Structured' },
  ];

  const out = [];
  const seen = new Set();
  for (const v of variants) {
    const suffix = buildSuffix(v.id);
    if (!suffix || seen.has(suffix)) continue;
    // Guarantee acceptance strictly satisfies at least one missing dimension.
    const nextRubric = scorePrompt(`${raw}${suffix}`, { lang: effectiveLang });
    if (nextRubric.missing.length >= missing.length) continue;
    seen.add(suffix);
    out.push({
      id: v.id,
      label: v.label,
      suffix,
      isStarter: false,
      lang: effectiveLang,
    });
  }
  if (out.length === 0 && orderedMissing.length > 0) {
    // Fallback block guarantee using scenario overrides so non-coding drafts stay clean.
    const fbLines = orderedMissing.slice(0, 2).map((id) => {
      const c = scenarioOverrides[id] || pack.clauses.surgical[id] || '';
      const clean = c.replace(/^\n+/, '');
      if (id === 'structure' && /^###\s/.test(clean)) return clean;
      return `- ${clean.replace(/\n+/g, ' ')}`;
    });
    const fbSuffix = fbLines.some((l) => /^###\s/.test(l))
      ? `\n${fbLines.join('\n')}`
      : `\n### ${pack.labels.constraintsHeader}\n${fbLines.join('\n')}`;
    const nextRubric = scorePrompt(`${raw}${fbSuffix}`, { lang: effectiveLang });
    if (nextRubric.missing.length < missing.length) {
      out.push({
        id: 'surgical',
        label: effectiveLang === 'zh-CN' ? '极简验证' : 'Surgical',
        suffix: fbSuffix,
        isStarter: false,
        lang: effectiveLang,
      });
    }
  }
  return out;
}

export function buildLineDiff(beforeText, afterText) {
  const a = String(beforeText || '').split('\n').map((l) => l.trimEnd());
  const b = String(afterText || '').split('\n').map((l) => l.trimEnd());
  const pushLine = (out, type, text) => {
    if (out.length >= MAX_DIFF_LINES) {
      out.push({ type: 'truncated', text: '... (diff truncated)' });
      return false;
    }
    out.push({ type, text });
    return true;
  };

  let start = 0;
  while (start < a.length && start < b.length && a[start] === b[start]) start++;
  let endA = a.length;
  let endB = b.length;
  while (endA > start && endB > start && a[endA - 1] === b[endB - 1]) {
    endA--;
    endB--;
  }

  const diff = [];
  for (let i = 0; i < start; i++) {
    if (!pushLine(diff, 'same', a[i])) return diff;
  }

  const midA = a.slice(start, endA);
  const midB = b.slice(start, endB);
  const m = midA.length;
  const n = midB.length;

  if (m === 0 && n === 0) {
    // Shared prefix/suffix already matched the entire input.
  } else {
    const maxD = Math.min(m + n, 256);
    const offset = maxD;
    const v = new Int32Array(2 * maxD + 1);
    const trace = [];
    let foundD = -1;

    for (let d = 0; d <= maxD; d++) {
      trace.push(new Int32Array(v));
      for (let k = -d; k <= d; k += 2) {
        let x;
        if (k === -d || (k !== d && v[offset + k - 1] < v[offset + k + 1])) {
          x = v[offset + k + 1];
        } else {
          x = v[offset + k - 1] + 1;
        }
        let y = x - k;
        while (x < m && y < n && midA[x] === midB[y]) {
          x++;
          y++;
        }
        v[offset + k] = x;
        if (x >= m && y >= n) {
          foundD = d;
          break;
        }
      }
      if (foundD >= 0) break;
    }

    if (foundD >= 0) {
      const edits = [];
      let x = m;
      let y = n;
      for (let d = foundD; d > 0; d--) {
        const prevV = trace[d];
        const k = x - y;
        let prevK;
        if (k === -d || (k !== d && prevV[offset + k - 1] < prevV[offset + k + 1])) {
          prevK = k + 1;
        } else {
          prevK = k - 1;
        }
        const prevX = prevV[offset + prevK];
        const prevY = prevX - prevK;
        while (x > prevX && y > prevY) {
          edits.push({ type: 'same', text: midA[x - 1] });
          x--;
          y--;
        }
        if (x === prevX) {
          edits.push({ type: 'added', text: midB[y - 1] });
          y--;
        } else {
          edits.push({ type: 'removed', text: midA[x - 1] });
          x--;
        }
      }
      while (x > 0 && y > 0) {
        edits.push({ type: 'same', text: midA[x - 1] });
        x--;
        y--;
      }
      while (x > 0) edits.push({ type: 'removed', text: midA[--x] });
      while (y > 0) edits.push({ type: 'added', text: midB[--y] });
      edits.reverse();
      for (const e of edits) {
        if (!pushLine(diff, e.type, e.text)) return diff;
      }
    } else {
      for (let i = 0; i < m; i++) {
        if (!pushLine(diff, 'removed', midA[i])) return diff;
      }
      for (let j = 0; j < n; j++) {
        if (!pushLine(diff, 'added', midB[j])) return diff;
      }
    }
  }

  for (let i = endA; i < a.length; i++) {
    if (!pushLine(diff, 'same', a[i])) return diff;
  }
  return diff;
}

/**
 * Optimizes a draft prompt into one of 6 best-practice frameworks using named
 * constraint references so scenario overrides never drop or shift guardrails.
 */
export function optimizePrompt(draft, { style = 'claude-xml', lang = 'en' } = {}) {
  const text = String(draft ?? '').trim();
  const effectiveLang = resolveOptimizerLang(text, lang);
  const pack = getPack(effectiveLang);
  const safeStyle = OPTIMIZATION_STYLES.some((s) => s.id === style) ? style : 'claude-xml';
  const before = scorePrompt(text, { lang: effectiveLang });

  if (!text) {
    return {
      style: safeStyle,
      styleLabel: pack.styles[safeStyle].label,
      lang: effectiveLang,
      scenario: 'general',
      scoreBefore: 0,
      scoreAfter: 0,
      dimensionsBefore: before.dimensions,
      dimensionsAfter: before.dimensions,
      optimizedText: '',
      improvements: [],
      diffLines: [],
    };
  }

  const scenario = before.scenario;
  const scOverrides = pack.scenarios[scenario] || {};
  const dc = pack.defaultConstraints;
  const contextLine = scOverrides.context || pack.defaultContext;
  const constraintList = Array.isArray(scOverrides.constraintsList)
    ? [...scOverrides.constraintsList]
    : [
        ...(scOverrides.constraints ? [scOverrides.constraints] : []),
        dc.surgical,
        dc.simplicity,
        dc.worktree,
      ];
  const verifyLine = scOverrides.verification || pack.defaultVerify;
  const alignLine = scOverrides.alignment || pack.defaultAlign;
  const outputLine = scOverrides.structure ? scOverrides.structure.replace(/^\n+/, '') : pack.defaultOutput;

  let optimizedText = '';
  const L = pack.labels;

  if (safeStyle === 'claude-xml') {
    optimizedText = [
      `<goal>`,
      text,
      `</goal>`,
      ``,
      `<context>`,
      contextLine,
      `</context>`,
      ``,
      `<constraints>`,
      ...constraintList.map((c) => `- ${c}`),
      `</constraints>`,
      ``,
      `<alignment>`,
      alignLine,
      `</alignment>`,
      ``,
      `<verify>`,
      verifyLine,
      `</verify>`,
      ``,
      `<output>`,
      outputLine,
      `</output>`,
    ].join('\n');
  } else if (safeStyle === 'openai-structured') {
    optimizedText = [
      `### ${L.goalHeader}`,
      text,
      ``,
      `### ${L.contextHeader}`,
      contextLine,
      ``,
      `### ${L.constraintsHeader}`,
      ...constraintList.map((c) => `- ${c}`),
      ``,
      `### ${L.alignHeader}`,
      alignLine,
      ``,
      `### ${L.verifyHeader}`,
      verifyLine,
      ``,
      `### ${L.outputHeader}`,
      outputLine,
    ].join('\n');
  } else if (safeStyle === 'karpathy-surgical') {
    const extraConstraint = scOverrides.constraints ? `\n5. **Scenario Guardrail**: ${scOverrides.constraints}` : '';
    optimizedText = [
      `# ${L.goalHeader}`,
      text,
      ``,
      `# Karpathy 4-Pillar Guardrails`,
      `1. **Think Before Coding**: ${alignLine}`,
      `2. **Simplicity First**: ${constraintList[0] || dc.simplicity}`,
      `3. **Surgical Changes**: ${scenario === 'humanities' || scenario === 'writing' ? (constraintList[1] || constraintList[0]) : `${dc.surgical} ${dc.worktree}`}`,
      `4. **Goal-Driven Execution**: ${verifyLine}${extraConstraint}`,
      ``,
      `# ${L.contextHeader}`,
      contextLine,
    ].join('\n');
  } else if (safeStyle === 'poteto-evidence') {
    optimizedText = [
      `## poteto-mode`,
      text,
      ``,
      `### ${L.alignHeader} (in-your-own-words)`,
      effectiveLang === 'zh-CN'
        ? `先用你自己的话（8 行内）复述真问题、核心范围与明确不碰区；有歧义先停下确认。`
        : `Restate the real problem, minimal scope, and explicit non-scope in your own words (max 8 lines); pause on ambiguity.`,
      ``,
      `### ${L.contextHeader}`,
      contextLine,
      ``,
      `### ${L.constraintsHeader}`,
      ...constraintList.map((c) => `- ${c}`),
      ``,
      `### ${L.verifyHeader}`,
      verifyLine,
      ``,
      `### ${L.outputHeader}`,
      outputLine,
    ].join('\n');
  } else if (safeStyle === 'lijigang-lisp') {
    const safeQuoted = JSON.stringify(text);
    const constraintsList = constraintList.map((c) => `                        ${JSON.stringify(c)}`).join('\n');
    optimizedText = [
      `;; ${effectiveLang === 'zh-CN' ? '李继刚 Lisp 风格结构化提示词' : 'Li Jigang Lisp-DSL structured prompt'}`,
      `(defun execute-task (request)`,
      `  (let* ((goal        request)`,
      `         (context     ${JSON.stringify(contextLine)})`,
      `         (constraints (list`,
      constraintsList,
      `                      ))`,
      `         (alignment   ${JSON.stringify(alignLine)})`,
      `         (verify      ${JSON.stringify(verifyLine)}))`,
      `    (output :compact ${JSON.stringify(outputLine)})))`,
      ``,
      `(execute-task ${safeQuoted})`,
    ].join('\n');
  } else {
    const grillSteps = scenario === 'humanities'
      ? pack.humanitiesGrillSteps
      : scenario === 'writing'
        ? (pack.writingGrillSteps || pack.humanitiesGrillSteps)
        : pack.defaultGrillSteps;
    optimizedText = [
      `### ${L.requestBlock}`,
      text,
      ``,
      `### ${L.alignHeader} (/grill-me)`,
      ...grillSteps.map((step, i) => `${i + 1}. ${step}`),
      ``,
      `### ${L.contextHeader}`,
      contextLine,
      ``,
      `### ${L.verifyHeader}`,
      verifyLine,
    ].join('\n');
  }

  const after = scorePrompt(optimizedText, { lang: effectiveLang });
  const styleImp = pack.styles[safeStyle].improvements;
  const improvements = [];
  for (const id of DIMENSION_IDS) {
    const beforePassed = before.dimensions.find((d) => d.id === id)?.passed;
    const afterPassed = after.dimensions.find((d) => d.id === id)?.passed;
    if (!beforePassed && afterPassed && styleImp[id]) {
      improvements.push({ id, label: pack.dimensions[id].label, detail: styleImp[id] });
    }
  }

  return {
    style: safeStyle,
    styleLabel: pack.styles[safeStyle].label,
    lang: effectiveLang,
    scenario,
    scoreBefore: before.total,
    scoreAfter: after.total,
    dimensionsBefore: before.dimensions,
    dimensionsAfter: after.dimensions,
    optimizedText,
    improvements,
    diffLines: buildLineDiff(text, optimizedText),
  };
}

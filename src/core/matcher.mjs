// Bilingual (English + Simplified Chinese) BM25 + concept-boost prompt matcher.
// Uses token/word-boundary matching for ASCII terms and substring matching only for CJK phrases.

const STOP_WORDS = new Set([
  'a', 'an', 'the', 'and', 'or', 'but', 'if', 'then', 'else', 'for', 'to', 'of', 'in', 'on', 'at', 'by',
  'with', 'from', 'as', 'is', 'are', 'was', 'were', 'be', 'been', 'being', 'this', 'that', 'these', 'those',
  'it', 'its', 'my', 'your', 'our', 'we', 'i', 'me', 'you', 'can', 'will', 'would', 'should', 'could',
  'please', 'help', 'want', 'need', 'make', 'do', 'does', 'did', 'not', 'no', 'all', 'any', 'some',
]);

// Canonical engineering intent synonym clusters (bilingual EN + ZH).
const SYNONYM_GROUPS = [
  { concept: 'plan', terms: ['plan', 'spec', 'design', 'architecture', 'architect', 'rfc', 'interview', 'grill', 'ticket', 'roadmap', '规划', '方案', '架构', '设计', '规格', '访谈', '拆解', '工单', '拷问'] },
  { concept: 'build', terms: ['build', 'implement', 'feature', 'code', 'write', 'create', 'add', 'tdd', 'test-driven', '实现', '开发', '新增', '编写', '编码', '功能', '单测'] },
  { concept: 'debug', terms: ['debug', 'fix', 'bug', 'error', 'fail', 'failing', 'crash', 'flaky', 'race', 'incident', 'trace', 'root', 'cause', 'why', '报错', '排障', '修复', '调试', '故障', '偶发', '竞态', '根因', '崩溃', '失败'] },
  { concept: 'verify', terms: ['verify', 'verification', 'test', 'check', 'proof', 'evidence', 'assert', 'ci', 'lint', 'gate', 'critic', 'gauntlet', 'invariant', 'invariants', 'property-test', '验证', '验收', '测试', '检查', '证据', '闭环', '门禁', '盲审', '不变量', '属性测试'] },
  { concept: 'review', terms: ['review', 'audit', 'critique', 'red-team', 'redteam', 'steelman', 'pr', 'diff', 'findings', '审查', '评审', '红队', '审计', '批评', '挑刺'] },
  { concept: 'refactor', terms: ['refactor', 'clean', 'cleanup', 'simplify', 'slop', 'bloat', 'prose', 'dead', 'minimal', 'surgical', 'delete', '重构', '清理', '简化', '瘦身', '冗余', '删除', '小作文', '负资产', '极简'] },
  { concept: 'frontend', terms: ['ui', 'ux', 'frontend', 'page', 'css', 'layout', 'editorial', 'visual', 'screenshot', 'playwright', 'responsive', 'theme', 'dark', 'light', 'animation', 'motion', 'component', 'panel', 'sidebar', 'claude-design', 'design-system', 'tokens', 'wcag', '前端', '界面', '页面', '样式', '排版', '审美', '视觉', '截图', '响应式', '侧栏', '动效', '组件', '主题', '设计系统'] },
  { concept: 'harness', terms: ['prompt', 'system', 'claude.md', 'agents.md', 'cursorrules', 'cache', 'caching', 'prefix', 'xml', 'json', 'schema', 'model', 'opus', 'sonnet', 'haiku', 'codex', 'effort', 'counterweight', 'safety', 'blast', 'insights', 'facets', 'autodream', 'compact', '提示词', '系统提示词', '缓存', '结构化', '多模型', '配重', '安全', '规则', '上下文', '省token', '复盘', '压缩'] },
  { concept: 'poteto', terms: ['poteto', 'petto', 'potato', 'pstack', 'noodle', 'no-prose', 'in-your-own-words', 'poteto-mode', 'delusional', '100x', '土豆姐', '土豆', '复述', '百倍', '大胆', '妄想'] },
  { concept: 'karpathy', terms: ['karpathy', 'autoresearch', 'surgical', 'simplicity', 'pillar', 'benchmark', 'metric', 'llm-wiki', 'microgpt', 'ramble', '实验', '指标', '爬山', '知识库', '口述'] },
  { concept: 'matt', terms: ['matt', 'pocock', 'shumer', 'grill-me', 'tracer', 'gauntlet', 'meta-prompt', '曳光弹', '元提示词'] },
  { concept: 'thariq', terms: ['thariq', 'trq212', 'implementation-notes', 'notes', 'artifact', '决策日志', '工件'] },
  { concept: 'tibo', terms: ['tibo', 'thsottiaux', 'taste', 'scaffolding', '品味', '脚手架'] },
  { concept: 'addy', terms: ['addy', 'osmani', 'addyosmani', 'chrome', 'webperf', 'a11y', 'spec-driven', 'doubt-driven', 'accessibility', 'comprehension-debt', '无障碍', '性能审计', '理解债'] },
  { concept: 'humanities', terms: ['humanities', 'lisp', 'metaphor', 'socratic', 'feynman', 'etymology', 'philosophy', 'essay', 'writing', 'story', 'card', 'svg', '新解', '人文', '隐喻', '苏格拉底', '费曼', '说人话', '方法论', '卡片', '写作', '本质', '词根', '故事'] },
  { concept: 'li-jigang', terms: ['lijigang', 'li-jigang', 'xinjie', 'hanyu', '李继刚', '汉语新解', '问题之锤', '说人话', '方法论大师'] },
  { concept: 'liu-xiaopai', terms: ['liuxiaopai', 'xiaopai', 'raphael', 'indie', 'saas', 'seo', 'creem', 'starterkit', '刘小排', '出海', '独立开发', '一人公司', '落地页'] },
  { concept: 'retro', terms: ['retro', 'retrospective', 'postmortem', 'debrief', 'reflection', 'mistakes', 'blindspots', 'grai', '复盘', '反思', '事后复盘', '周复盘', '月复盘', '项目复盘', '故障复盘', '总结', '盲区'] },
  { concept: 'cookbook', terms: ['cookbook', 'tutorial', 'course', 'eval', 'evals', 'grader', 'rubric', 'rag', 'embeddings', 'mcp', '教程', '评测', '评估', '打分'] },
  { concept: 'community-patterns', terms: ['fabric', 'superpowers', 'miessler', 'obra', 'brainstorming', 'wisdom', '模式库', '智慧提取'] },
  { concept: 'antigravity', terms: ['antigravity', 'agy', 'gemini-neon', 'gemini-helium', 'orchestrator', 'boost', 'swarm', 'run-workflow', 'agents.md', 'gemini.md', 'learn', 'rules', '分层规则', '五模式', '动态工作流'] },
  { concept: 'boris', terms: ['boris', 'cherny', 'bcherny', 'coworker', 'bitter-lesson', 'elegance', 'schedule', '同事流', '苦涩的教训', '删脚手架', '减法', '追求优雅', '验证大于提示词'] },
];

const ASCII_TERM_TO_CONCEPTS = new Map();
const CJK_TERMS = [];

function addAsciiConcept(term, concept) {
  let list = ASCII_TERM_TO_CONCEPTS.get(term);
  if (!list) {
    list = [];
    ASCII_TERM_TO_CONCEPTS.set(term, list);
  }
  if (!list.includes(concept)) list.push(concept);
}

for (const group of SYNONYM_GROUPS) {
  for (const rawTerm of group.terms) {
    const term = rawTerm.toLowerCase();
    if (/[\u4e00-\u9fff]/.test(term)) {
      CJK_TERMS.push({ term, concept: group.concept });
    } else {
      addAsciiConcept(term, group.concept);
    }
  }
}

const CJK_RUN_RE = /[\u4e00-\u9fff]+/g;
const LATIN_WORD_RE = /[a-z0-9][a-z0-9._+-]*/g;
const ASCII_PHRASE_CONCEPTS = [...ASCII_TERM_TO_CONCEPTS.entries()].filter(([term]) => term.includes('-'));

export function tokenize(text) {
  const s = String(text ?? '').toLowerCase();
  const tokens = [];

  LATIN_WORD_RE.lastIndex = 0;
  let m;
  while ((m = LATIN_WORD_RE.exec(s)) !== null) {
    // Linear boundary trim (e.g. "review." -> "review") avoiding quadratic backtracking on dot runs.
    const raw = m[0];
    let start = 0;
    let end = raw.length;
    while (start < end && (raw[start] === '.' || raw[start] === '_' || raw[start] === '+' || raw[start] === '-')) start++;
    while (end > start && (raw[end - 1] === '.' || raw[end - 1] === '_' || raw[end - 1] === '+' || raw[end - 1] === '-')) end--;
    const w = raw.slice(start, end);
    if (w.length < 2 && w !== 'x') continue;
    if (STOP_WORDS.has(w)) continue;
    tokens.push(w);
  }

  CJK_RUN_RE.lastIndex = 0;
  while ((m = CJK_RUN_RE.exec(s)) !== null) {
    const run = m[0];
    if (run.length <= 2) {
      tokens.push(run);
    } else {
      for (let i = 0; i < run.length - 1; i++) {
        tokens.push(run.slice(i, i + 2));
      }
      for (const { term } of CJK_TERMS) {
        if (term.length >= 3 && run.includes(term)) {
          tokens.push(term);
        }
      }
    }
  }

  return tokens;
}

function escapeRegExp(s) {
  return s.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

export function extractConcepts(text) {
  const lower = String(text ?? '').toLowerCase();
  const concepts = new Set();

  // Exact token match for ASCII words (prevents "pr" matching "price" or "ui" matching "build").
  for (const tok of tokenize(lower)) {
    const hit = ASCII_TERM_TO_CONCEPTS.get(tok);
    if (hit) {
      for (const c of hit) concepts.add(c);
    }
    // Split hyphen/underscore sub-parts cleanly only on exact word boundaries.
    if (tok.includes('-') || tok.includes('_')) {
      for (const part of tok.split(/[-_]/)) {
        const subHit = ASCII_TERM_TO_CONCEPTS.get(part);
        if (subHit) {
          for (const c of subHit) concepts.add(c);
        }
      }
    }
  }

  // Word-boundary check for hyphenated multi-token ASCII terms like "red-team".
  for (const [term, list] of ASCII_PHRASE_CONCEPTS) {
    const re = new RegExp(`(?<![a-z0-9])${escapeRegExp(term)}(?![a-z0-9])`);
    if (re.test(lower)) {
      for (const c of list) concepts.add(c);
    }
  }

  // Substring match strictly for CJK terms.
  for (const { term, concept } of CJK_TERMS) {
    if (lower.includes(term)) concepts.add(concept);
  }

  return concepts;
}

function buildDocText(p) {
  return [
    p.title,
    p.author,
    p.authorHandle,
    p.summary,
    p.whenToUse,
    Array.isArray(p.tags) ? p.tags.join(' ') : '',
    p.category,
    p.sourceId,
  ]
    .filter(Boolean)
    .join(' ');
}

function inferPreferredCategories(concepts) {
  const cats = new Set();
  if (concepts.has('plan')) cats.add('plan-spec');
  if (concepts.has('build')) cats.add('build-code');
  if (concepts.has('debug') || concepts.has('verify') || concepts.has('review')) cats.add('debug-verify');
  if (concepts.has('refactor')) cats.add('refactor-clean');
  if (concepts.has('frontend')) cats.add('frontend-ui');
  if (concepts.has('harness')) cats.add('system-harness');
  if (concepts.has('humanities') || concepts.has('li-jigang') || concepts.has('retro')) cats.add('humanities-thinking');
  return cats;
}

const PROMPT_DOC_CACHE = new WeakMap();

function getCachedPromptDoc(p) {
  const sig = JSON.stringify([
    p.title || '',
    p.author || '',
    p.authorHandle || '',
    p.summary || '',
    p.whenToUse || '',
    p.category || '',
    p.sourceId || '',
    p.prompt?.length || 0,
    Array.isArray(p.tags) ? p.tags : [],
  ]);
  const cached = p && typeof p === 'object' ? PROMPT_DOC_CACHE.get(p) : null;
  if (cached && cached.sig === sig) return cached.doc;
  const raw = buildDocText(p);
  const titleTokens = new Set(tokenize(p.title || ''));
  const tagTokens = new Set(tokenize(Array.isArray(p.tags) ? p.tags.join(' ') : ''));
  const tokens = tokenize(raw);
  const tf = new Map();
  for (const tok of tokens) tf.set(tok, (tf.get(tok) || 0) + 1);
  const concepts = extractConcepts(raw);
  const doc = { prompt: p, tf, len: Math.max(1, tokens.length), titleTokens, tagTokens, concepts };
  if (p && typeof p === 'object') PROMPT_DOC_CACHE.set(p, { sig, doc });
  return doc;
}

/**
 * Matches a user draft against the prompt catalog.
 * Returns top `limit` entries sorted by relevance descending:
 *   [{ prompt, score, matchedTerms, matchedConcepts }]
 */
export function matchRelatedPrompts(draft, prompts = [], { limit = 5 } = {}) {
  const queryText = String(draft ?? '').trim();
  if (!queryText || !Array.isArray(prompts) || prompts.length === 0) return [];

  const qTokens = [...new Set(tokenize(queryText))];
  const qConcepts = extractConcepts(queryText);
  if (qTokens.length === 0 && qConcepts.size === 0) return [];

  const docs = prompts.map((p) => getCachedPromptDoc(p));

  const N = docs.length;
  const avgLen = docs.reduce((s, d) => s + d.len, 0) / Math.max(1, N);
  const df = new Map();
  for (const tok of qTokens) {
    let count = 0;
    for (const d of docs) {
      if (d.tf.has(tok)) count++;
    }
    df.set(tok, count);
  }

  const k1 = 1.2;
  const b = 0.7;
  const preferredCats = inferPreferredCategories(qConcepts);

  const scored = [];
  for (const d of docs) {
    let score = 0;
    const matchedTerms = [];
    const matchedConcepts = [];

    for (const tok of qTokens) {
      const f = d.tf.get(tok) || 0;
      if (f === 0) continue;
      const docFreq = df.get(tok) || 1;
      const idf = Math.log(1 + (N - docFreq + 0.5) / (docFreq + 0.5));
      const tfNorm = (f * (k1 + 1)) / (f + k1 * (1 - b + (b * d.len) / avgLen));
      let weight = idf * tfNorm;
      if (d.titleTokens.has(tok)) weight *= 1.6;
      else if (d.tagTokens.has(tok)) weight *= 1.35;
      score += weight;
      if (matchedTerms.length < 4) matchedTerms.push(tok);
    }

    for (const c of qConcepts) {
      if (d.concepts.has(c)) {
        score += 1.45;
        matchedConcepts.push(c);
      }
    }

    if (preferredCats.has(d.prompt.category) && (matchedTerms.length > 0 || matchedConcepts.length > 0)) {
      score += 0.9;
    }

    if (score > 0.25 && (matchedTerms.length > 0 || matchedConcepts.length > 0)) {
      scored.push({
        prompt: d.prompt,
        rawScore: score,
        matchedTerms,
        matchedConcepts: matchedConcepts.slice(0, 4),
      });
    }
  }

  scored.sort((a, b) => b.rawScore - a.rawScore || a.prompt.id.localeCompare(b.prompt.id));
  const top = scored.slice(0, Math.max(1, limit));
  const maxRaw = top[0]?.rawScore || 1;

  return top.map((item) => ({
    prompt: item.prompt,
    score: Math.max(18, Math.min(99, Math.round((item.rawScore / Math.max(maxRaw, 2.2)) * 96))),
    matchedTerms: item.matchedTerms,
    matchedConcepts: item.matchedConcepts,
  }));
}

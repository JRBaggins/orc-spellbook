// Curated Prompt Atlas built-in catalog (228 primary-source prompts across 10 curated source groups & 7 scenarios).
// All identifiers, comments, and default copy remain English-only.
// Simplified Chinese overlays live exclusively in ./catalog-i18n-zh.mjs and ./catalog/zh/*.mjs.
import { ANTHROPIC_DOCS_PROMPTS } from './catalog/anthropic-docs.mjs';
import { OPENAI_DOCS_PROMPTS } from './catalog/openai-docs.mjs';
import { CLAUDE_CODE_INTERNALS_PROMPTS } from './catalog/claude-code-internals.mjs';
import { ADDY_OSMANI_PROMPTS } from './catalog/addy-osmani.mjs';
import { MATT_PROMPTS } from './catalog/matt.mjs';
import { POTETO_PROMPTS } from './catalog/poteto.mjs';
import { THOUGHT_LEADERS_PROMPTS } from './catalog/thought-leaders.mjs';
import { X_VIRAL_PROMPTS } from './catalog/x-viral.mjs';
import { LI_JIGANG_PROMPTS } from './catalog/li-jigang.mjs';
import { LIU_XIAOPAI_PROMPTS } from './catalog/liu-xiaopai.mjs';
import { ZH_CATALOG } from './catalog-i18n-zh.mjs';

export const CATALOG_VERSION = '2026.12.2';
export const CATALOG_UPDATED_AT = '2026-12-22';

export const CATEGORIES = [
  {
    id: 'plan-spec',
    label: 'Plan & Spec',
    shortLabel: 'Plan',
    description: 'Clarify ambiguity, align requirements, and slice specs before editing code.',
  },
  {
    id: 'build-code',
    label: 'Build & Implement',
    shortLabel: 'Build',
    description: 'Ship features cleanly with outcome-first prompts, TDD rails, and minimal diffs.',
  },
  {
    id: 'debug-verify',
    label: 'Debug & Verify',
    shortLabel: 'Debug',
    description: 'Trace root causes, run independent checks, and require hard evidence.',
  },
  {
    id: 'refactor-clean',
    label: 'Refactor & Hygiene',
    shortLabel: 'Refactor',
    description: 'Cut bloat, purge stale prose, and migrate rules into deterministic gates.',
  },
  {
    id: 'frontend-ui',
    label: 'Frontend & UI Craft',
    shortLabel: 'UI Craft',
    description: 'Design intentional interfaces and verify visual quality directly in a browser.',
  },
  {
    id: 'system-harness',
    label: 'System & Harness',
    shortLabel: 'Harness',
    description: 'Author cache-optimal system prompts, CLAUDE.md/AGENTS.md, and multi-model guardrails.',
  },
  {
    id: 'humanities-thinking',
    label: 'Humanities & Thinking',
    shortLabel: 'Humanities',
    description: 'Lisp-DSL literary reinterpretation, Socratic inquiry, plain-speech metaphors, and distilled mental models.',
  },
];

export const SOURCES = [
  {
    id: 'anthropic-docs',
    label: 'Claude Code Docs & Skills',
    shortLabel: 'Claude Docs',
    description: 'Official Anthropic prompting guides and anthropics/skills repository workflows.',
  },
  {
    id: 'openai-docs',
    label: 'OpenAI & Codex Source',
    shortLabel: 'OpenAI Codex',
    description: 'Official OpenAI guidance and Codex CLI Rust repository prompt templates.',
  },
  {
    id: 'claude-code-internals',
    label: 'CC Internals & Claude Design',
    shortLabel: 'CC Internals',
    description: 'Claude Code source prompts (/insights, compaction, autoDream, bundled skills) and Claude Design reverse-engineered specs.',
  },
  {
    id: 'addy-osmani',
    label: 'Addy Osmani (@addyosmani)',
    shortLabel: 'Addy Osmani',
    description: 'Production engineering skills, anti-rationalization tables, and loop engineering from addyosmani/agent-skills.',
  },
  {
    id: 'matt',
    label: 'Matt Pocock & Shumer',
    shortLabel: 'Matt',
    description: 'Workflow skills from mattpocock/skills plus Matt Shumer unslop and autonomous research prompts.',
  },
  {
    id: 'poteto',
    label: 'Poteto (@poteto)',
    shortLabel: 'Poteto',
    description: 'Lauren Tan workflows and principles from pstack and poteto/noodle.',
  },
  {
    id: 'thought-leaders',
    label: 'Tibo · Karpathy · Thariq',
    shortLabel: 'Leaders',
    description: 'Playbooks from Tibo Sottiaux, Andrej Karpathy, and Thariq Shihipar.',
  },
  {
    id: 'x-viral',
    label: 'X / Community Viral',
    shortLabel: 'X Viral',
    description: 'Battle-tested reasoning, debugging, security, and critique prompts widely shared on X.',
  },
  {
    id: 'li-jigang',
    label: 'Li Jigang (Lisp DSL)',
    shortLabel: 'Li Jigang',
    description: 'Humanities-driven Lisp-DSL prompts from lijigang/write-prompt.',
  },
  {
    id: 'liu-xiaopai',
    label: 'Liu Xiaopai (Idea-To-Business)',
    shortLabel: 'Liu Xiaopai',
    description: 'Solo-founder SaaS starter rules, SEO, billing hardening, and parallel Claude Code workflows.',
  },
  {
    id: 'custom',
    label: 'Custom & Imported',
    shortLabel: 'Custom',
    description: 'User-authored prompts and external JSON prompt packs.',
  },
];

export const BUILTIN_PROMPTS = [
  ...ANTHROPIC_DOCS_PROMPTS,
  ...OPENAI_DOCS_PROMPTS,
  ...CLAUDE_CODE_INTERNALS_PROMPTS,
  ...ADDY_OSMANI_PROMPTS,
  ...MATT_PROMPTS,
  ...POTETO_PROMPTS,
  ...THOUGHT_LEADERS_PROMPTS,
  ...X_VIRAL_PROMPTS,
  ...LI_JIGANG_PROMPTS,
  ...LIU_XIAOPAI_PROMPTS,
];

function normalizeVarOverrideMap(rawVars) {
  if (!rawVars) return {};
  if (Array.isArray(rawVars)) {
    const map = {};
    for (const item of rawVars) {
      if (item?.name) map[item.name] = item;
    }
    return map;
  }
  return rawVars;
}

/**
 * Returns localized view of categories, sources, and built-in prompts.
 * English strings come directly from ./catalog/*.mjs; zh-CN overlays apply strictly from ./catalog-i18n-zh.mjs.
 */
export function getLocalizedCatalog(lang = 'en') {
  const isZh = String(lang || '').toLowerCase().startsWith('zh');
  if (!isZh) {
    return {
      version: CATALOG_VERSION,
      updatedAt: CATALOG_UPDATED_AT,
      categories: CATEGORIES.map((c) => ({ ...c })),
      sources: SOURCES.map((s) => ({ ...s })),
      prompts: BUILTIN_PROMPTS.map((p) => ({
        ...p,
        variables: p.variables.map((v) => ({ ...v })),
        anatomy: p.anatomy.map((a) => ({ ...a })),
        bestModels: [...p.bestModels],
        tags: [...p.tags],
      })),
    };
  }

  const zhCats = ZH_CATALOG.categories || {};
  const zhSrcs = ZH_CATALOG.sources || {};
  const zhPrompts = ZH_CATALOG.prompts || {};

  return {
    version: CATALOG_VERSION,
    updatedAt: CATALOG_UPDATED_AT,
    categories: CATEGORIES.map((c) => ({ ...c, ...(zhCats[c.id] || {}) })),
    sources: SOURCES.map((s) => ({ ...s, ...(zhSrcs[s.id] || {}) })),
    prompts: BUILTIN_PROMPTS.map((p) => {
      const ov = zhPrompts[p.id];
      if (!ov) return { ...p };
      const varOverrides = normalizeVarOverrideMap(ov.variables);
      return {
        ...p,
        title: ov.title || p.title,
        summary: ov.summary || p.summary,
        whenToUse: ov.whenToUse || p.whenToUse,
        avoidWhen: ov.avoidWhen || p.avoidWhen,
        prompt: ov.prompt || p.prompt,
        originNote: ov.originNote || p.originNote,
        variables: p.variables.map((v) => ({
          ...v,
          ...(varOverrides[v.name] || {}),
        })),
        anatomy: Array.isArray(ov.anatomy) ? ov.anatomy.map((a) => ({ ...a })) : p.anatomy.map((a) => ({ ...a })),
        bestModels: [...p.bestModels],
        tags: Array.isArray(ov.tags) ? [...p.tags, ...ov.tags.filter((t) => !p.tags.includes(t))] : [...p.tags],
      };
    }),
  };
}

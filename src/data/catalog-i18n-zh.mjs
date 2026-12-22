// Simplified Chinese localization overlays for the Prompt Atlas built-in catalog.
// Isolated localization resource per project language policy.
import { ANTHROPIC_DOCS_ZH } from './catalog/zh/anthropic-docs.mjs';
import { OPENAI_DOCS_ZH } from './catalog/zh/openai-docs.mjs';
import { CLAUDE_CODE_INTERNALS_ZH } from './catalog/zh/claude-code-internals.mjs';
import { ADDY_OSMANI_ZH } from './catalog/zh/addy-osmani.mjs';
import { MATT_ZH } from './catalog/zh/matt.mjs';
import { POTETO_ZH } from './catalog/zh/poteto.mjs';
import { THOUGHT_LEADERS_ZH } from './catalog/zh/thought-leaders.mjs';
import { X_VIRAL_ZH } from './catalog/zh/x-viral.mjs';
import { LI_JIGANG_ZH } from './catalog/zh/li-jigang.mjs';
import { LIU_XIAOPAI_ZH } from './catalog/zh/liu-xiaopai.mjs';

export const ZH_CATALOG = {
  categories: {
    'plan-spec': {
      label: '规划与规格',
      shortLabel: '规划',
      description: '写代码前澄清模糊点、对齐边界并拆分可执行规格。',
    },
    'build-code': {
      label: '实现与编码',
      shortLabel: '编码',
      description: '用结果导向、TDD 护栏和最小 diff 高质量交付功能。',
    },
    'debug-verify': {
      label: '排障与验证',
      shortLabel: '排障',
      description: '定位根因、引入独立校验，并用硬证据闭环验收。',
    },
    'refactor-clean': {
      label: '重构与减负',
      shortLabel: '重构',
      description: '清除冗余代码与过时文档，将硬规则迁入 CI/Lint。',
    },
    'frontend-ui': {
      label: '前端与审美',
      shortLabel: 'UI',
      description: '打造有辨识度的界面，并驱动浏览器完成视觉自检。',
    },
    'system-harness': {
      label: '系统与 Harness',
      shortLabel: 'Harness',
      description: '编写缓存友好的系统提示词、CLAUDE.md 与多模型配重。',
    },
    'humanities-thinking': {
      label: '人文与思考',
      shortLabel: '人文',
      description: 'Lisp 风格新解、苏格拉底追问、说人话隐喻与本质提炼卡片。',
    },
  },
  sources: {
    'anthropic-docs': {
      label: 'Claude Code 官方与 Skills',
      shortLabel: 'Claude 官方',
      description: 'Anthropic 官方 Prompt 指南与 anthropics/skills 官方技能库。',
    },
    'openai-docs': {
      label: 'OpenAI & Codex 源码',
      shortLabel: 'OpenAI Codex',
      description: 'OpenAI 官方指南与 Codex CLI Rust 仓库内置系统提示词模板。',
    },
    'claude-code-internals': {
      label: 'CC 源码与 Claude Design',
      shortLabel: 'CC 源码',
      description: 'Claude Code 源码（/insights、压缩、autoDream、内置技能）与 Claude Design 逆向规范。',
    },
    'addy-osmani': {
      label: 'Addy Osmani (@addyosmani)',
      shortLabel: 'Addy',
      description: '源自 addyosmani/agent-skills 的工程技能链、反合理化护栏与闭环验证。',
    },
    matt: {
      label: 'Matt Pocock & Shumer',
      shortLabel: 'Matt',
      description: 'mattpocock/skills 完整工作流与 Matt Shumer unslop / 自主研究范式。',
    },
    poteto: {
      label: 'Poteto 土豆姐 (@poteto)',
      shortLabel: '土豆姐',
      description: 'Lauren Tan 在 pstack 与 poteto/noodle 中的极简证据流与核心原则。',
    },
    'thought-leaders': {
      label: 'Tibo · Karpathy · Thariq',
      shortLabel: '大神合集',
      description: 'Tibo Sottiaux、Andrej Karpathy 与 Thariq Shihipar 的代表性工作流。',
    },
    'x-viral': {
      label: 'X 社区高赞实践',
      shortLabel: 'X 爆款',
      description: 'X 工程社区高频传播的推理、排障、安全审计与架构减负提示词。',
    },
    'li-jigang': {
      label: '李继刚 (Lisp 风格)',
      shortLabel: '李继刚',
      description: '源自 lijigang/write-prompt 的全部 Lisp-DSL 人文洞察与表达范式。',
    },
    'liu-xiaopai': {
      label: '刘小排 (Idea-To-Business)',
      shortLabel: '刘小排',
      description: '独立开发者出海 SaaS 脚手架规则、SEO、支付加固与多终端并行 Claude Code 实战。',
    },
    custom: {
      label: '自定义与导入包',
      shortLabel: '自定义',
      description: '用户自建提示词与通过 JSON 词包持续导入的内容。',
    },
  },
  prompts: {
    ...ANTHROPIC_DOCS_ZH,
    ...OPENAI_DOCS_ZH,
    ...CLAUDE_CODE_INTERNALS_ZH,
    ...ADDY_OSMANI_ZH,
    ...MATT_ZH,
    ...POTETO_ZH,
    ...THOUGHT_LEADERS_ZH,
    ...X_VIRAL_ZH,
    ...LI_JIGANG_ZH,
    ...LIU_XIAOPAI_ZH,
  },
};

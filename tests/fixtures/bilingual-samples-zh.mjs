// Designated Simplified Chinese NLP test fixtures for bilingual optimizer & matcher suites.
export const ZH_SAMPLES = {
  dirtyWorktree: '脏工作树',
  readRepo: '阅读仓库',
  bogusImprovementRe: /dirty-worktree|command output|脏工作树/,
  humanitiesMetaphor: '用李继刚的方式写一段人文隐喻',
  tabConvergenceSeeds: [
    '增加接口。最小改动。先确认假设。运行测试。',
    '### Goal\n实现页面，确认假设并测试文件',
  ],
  refactorSidebar: '帮我优化侧栏筛选逻辑',
  queryLiJigangXinjie: '李继刚 汉语新解',
  queryFeynmanMetaphor: '用隐喻说人话解释复杂概念',
  queryPotetoPurge: '用土豆姐的方法清理仓库里过时的 markdown 小作文',
  queryRetroPostmortem: '复盘 故障 postmortem 盲区',
  zhRealtimeLangDefault: '简体中文',
  zhLongCtxRelianceDefault: '仅限外部文档',
  vercelZeroHistoryGuard: '无历史部署或无法确认部署记录',
  vercelAuthGuard: '必须停下并先取得明确的生产发布授权',
  vercelMismatchGuard: '未关联、项目/团队身份缺失或不一致',
  vercelFallbackGate: '严禁自动绕过第 2 步',
  legacyZhSearchTerms: ['缓存优化', '盲审循环', '提示词优化'],
};

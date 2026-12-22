// Simplified Chinese localization overlays for claude-code-internals (32 entries).
// Exact 1:1 ID and {{variable}} parity with ../claude-code-internals.mjs.

export const CLAUDE_CODE_INTERNALS_ZH = {
  'cc-int-cache-boundary': {
    title: '静态 / 动态系统提示词缓存边界',
    summary: '用硬边界隔离全局静态前缀与会话动态参数，防止 2^N 缓存哈希碎片化。',
    whenToUse: '搭建 Agent Harness、多租户 LLM 应用或发现缓存写入成本飙升时。',
    avoidWhen: '单次零散聊天。',
    prompt: `重构我们的系统提示词拼装逻辑，建立严格的缓存边界（\`__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__\`）。

审计 {{prompt_builder_file}} 中的每一段并归类：
1. **静态区（边界前，全局可缓存）**：身份、核心原则、安全策略、不变的工具规则。严禁出现运行时布尔开关、日期、用户名、仓库路径。
2. **动态区（边界后，会话级）**：当前日期、cwd、Git 分支、启用的 MCP/Skill、实验开关、用户记忆。

输出：
- 列表说明每段当前位置、是否造成缓存哈希 2^N 碎片化、目标位置。
- 最小补丁将所有动态条件移到边界之后。`,
    variables: [
      { name: 'prompt_builder_file', label: '提示词构建文件', placeholder: 'src/constants/prompts.ts' },
    ],
    anatomy: [
      { label: '防止 2^N 碎片化', explanation: '还原 Claude Code PR #24490/#24171 踩坑：边界前每多一个布尔分支，缓存前缀变体翻倍。' },
      { label: '动静硬切分', explanation: '避免日期、会话 ID 或 MCP 变动污染跨组织全局缓存。' },
      { label: '最小迁移补丁', explanation: '不改提示词语义即可显著降本提速。' },
    ],
    tags: ['缓存边界', '源码逆向', '降本'],
    originNote: '源自本地 claude-code-sourcemap/restored-src/src/constants/prompts.ts。',
  },
  'cc-int-adversarial-verifier': {
    title: '独立对抗式 Verifier 验收门禁',
    summary: '禁止写代码者自审自过：拉起独立验收方，强制附带命令输出并抽检复跑 2-3 条。',
    whenToUse: '非平凡改动（3+ 文件、后端/API、基础设施、安全相关）宣称完成之前。',
    avoidWhen: '极小的文案错别字修改。',
    prompt: `独立验证以下已完成的工作。你不是作者——对所有“已完成”声称保持怀疑。

原始需求：
{{original_request}}

涉及变更文件：
{{changed_files}}

规则：
- 不要轻信前序测试摘要，必须自己重新执行命令。
- 每条 PASS 都必须附带真实的 \`Command run:\` 代码块与输出。
- 重点核查边界异常、错误路径、安全边界和无关范围蔓延。
- 仅给出唯一结论：\`PASS\`、\`PARTIAL\`（明确未能验证的部分）或 \`FAIL\`（缺陷与复现）。

拿到报告后，我将抽检复跑 2-3 条命令核对真实性。`,
    variables: [
      { name: 'original_request', label: '原始需求', placeholder: '增加带重放窗口保护的签名 Webhook 校验。' },
      { name: 'changed_files', label: '变更文件清单', placeholder: 'src/webhooks/verify.ts, tests/verify.test.ts' },
    ],
    anatomy: [
      { label: '隔离前序结论', explanation: '不把旧测试结果喂给验收者，消除确认偏误。' },
      { label: '强制命令证据', explanation: '杜绝没有运行证明的空口 PASS。' },
      { label: '调用方抽检契约', explanation: '复刻 Claude Code hive evidence 机制，闭合元信任链。' },
    ],
    tags: ['对抗验收', '独立审查', '硬证据'],
    originNote: '源自 claude-code-sourcemap prompts.ts 中的 VERIFICATION_AGENT 契约。',
  },
  'cc-int-model-counterweights': {
    title: '多模型配重包（Opus / Sonnet / Haiku）',
    summary: '按模型层级分流，并加载反仓促、少废注释、敢指出误解、防虚报四项配重。',
    whenToUse: '配置 CLAUDE.md 或跨 Opus/Sonnet/Haiku/新模型做系统级行为校准。',
    avoidWhen: '不涉及模型行为漂移的简单单轮问答。',
    prompt: `为 **{{model_tier}}** 启用模型校准配重策略：

[层级分流]
- Opus：深度架构、跨多文件复杂重构、高试错成本决策。
- Sonnet：日常主力功能开发、集成联调、速度成本平衡。
- Haiku：边界清晰的高频任务、格式整理、Commit 与信息抽取。

[行为配重 — 当前激活：{{model_tier}}]
1. **反仓促 / 走完最后一公里**：先读文件再提改动。极简不等于跳过验收，报告完成前必须跑通检查并看真实输出。
2. **注释克制**：默认不加注释；仅在“为什么”反直觉时写一行（隐藏约束、奇怪兼容原因）。不复述代码在做什么。
3. **敢于协作纠偏**：发现需求基于误解或旁边有明显 Bug 时直接指出，不做盲目执行器。
4. **如实汇报（防虚报）**：有失败就贴失败输出；没跑验证就明说没跑；已确认通过就直说通过，不做防御性打折。

任务：{{task}}`,
    variables: [
      { name: 'model_tier', label: '目标模型层级', placeholder: 'Opus 4.6 / Sonnet 4.6 / Haiku 4.5 / Capybara' },
      { name: 'task', label: '执行任务', placeholder: '为 API 客户端增加指数退避重试。' },
    ],
    anatomy: [
      { label: '按成本匹配层级', explanation: '避免杀鸡用 Opus 牛刀，也避免给 Haiku 甩模糊史诗需求。' },
      { label: 'Capybara v8 实测配重', explanation: '还原 Anthropic 内部 PR #24302 的少注释、敢纠偏与反虚报护栏。' },
      { label: '平衡行动偏好', explanation: '对冲 Claude Code 系统提示词自带的“仓促动手倾向”。' },
    ],
    tags: ['多模型配重', '逆向', '反虚报'],
    originNote: '源自 claude-code-sourcemap prompts.ts 中 @[MODEL LAUNCH] / Capybara v8 配重与逆向对比。',
  },
  'cc-int-blast-radius-gate': {
    title: '可逆性与爆炸半径安全闸门',
    summary: '清晰区分可自由执行的本地可逆操作与必须确认的高危/共享操作（三思后行）。',
    whenToUse: '数据库迁移、生产运维、CI/CD 修改或授予 Agent 较宽 Shell 权限时。',
    avoidWhen: '纯只读分析且无任何副作用。',
    prompt: `在 {{scope}} 执行任何变更前，先按可逆性与爆炸半径分级：

- **直接执行**（本地且可逆）：读文件、改本地代码、跑单测、干跑构建。
- **必须先向我确认**：
  - 破坏性操作：删文件/分支、删表、杀进程、\`rm -rf\`、覆盖未提交工作。
  - 难回滚操作：force-push、\`git reset --hard\`、amend 已发布提交、降级依赖、改 CI/CD。
  - 对外可见/共享状态：push 代码、发 PR/评论、发消息、上传敏感内容到第三方服务。

遇到阻碍先排查根因，严禁用破坏性捷径（如 \`--no-verify\` 或盲删锁文件）。一次确认仅对本次明确范围有效，禁止自行外推。`,
    variables: [
      { name: 'scope', label: '操作范围', placeholder: '数据库迁移与发布脚本更新' },
    ],
    anatomy: [
      { label: '二分法免打扰', explanation: '既防误删事故，也避免对无害本地操作天天弹窗打断。' },
      { label: '范围绑定授权', explanation: '防止“允许 push 一次”被误解读为以后都能随便 push。' },
      { label: '禁捷径护栏', explanation: '明确封堵绕过 hook 和盲删锁文件的危险反射。' },
    ],
    tags: ['安全闸门', '爆炸半径'],
    originNote: '改编自 claude-code-sourcemap prompts.ts 的 getActionsSection()。',
  },
  'cc-int-output-style-switcher': {
    title: '冷读者叙述 vs 极简工程输出风格',
    summary: '在 Anthropic 内部冷读者长文解释与外部极简直给模式之间自由切换。',
    whenToUse: '按场景决定给跨团队异步同步还是终端快速结对。',
    avoidWhen: '纯代码输出或严格 JSON 场景。',
    prompt: `请按 **{{style}}** 风格回答：

- 若为 **cold-reader**：假设我刚离开过、忘了上下文。用完整线性句子，避免未解释的代号与缩写；先抛核心结论与根因，表格仅放可枚举事实，过程琐事放末尾。
- 若为 **terse**：1-3 句直奔答案或动作，跳过寒暄、复述与过渡词；只保留需我拍板的决策、关键里程碑和阻塞项。一句能说完绝不用三句。

问题/主题：
{{topic}}`,
    variables: [
      { name: 'style', label: '输出风格（cold-reader | terse）', placeholder: 'terse' },
      { name: 'topic', label: '主题', placeholder: '解释升级 Vite 后构建失败的原因。' },
    ],
    anatomy: [
      { label: '还原内部双模式', explanation: '对应 Claude Code getOutputEfficiencySection() 的真实内外切换逻辑。' },
      { label: '线性阅读原则', explanation: '减少回看理解成本，第一遍就读懂。' },
      { label: '表格克制', explanation: '不在表格格子里硬塞大段推理解释。' },
    ],
    tags: ['输出风格', '精简沟通'],
    originNote: '改编自 claude-code-sourcemap prompts.ts 的输出效率章节。',
  },
  'cc-int-insights-facets': {
    title: '/insights 阶段 1：会话结构化 Facet 抽取',
    summary: '改编自 /insights 第一阶段：将单次会话日志抽取为 10 字段 JSON 遥测 Schema（校验器严格检查 6 个核心字段）。',
    whenToUse: '审计编码 Agent 会话记录，量化目标达成度、满意度、有帮助度与摩擦类型。',
    avoidWhen: '无需结构化聚合统计的简短聊天摘要。',
    prompt: `分析以下 Claude Code 会话并抽取结构化 Facets。

关键准则：

1. **goal_categories**：仅统计**用户明确提出**的目标。
   - 不要统计 Claude 自发的仓库探索
   - 不要统计 Claude 擅自决定做的工作
   - 仅当用户表达“能否… / 请帮我… / 我需要… / 我们来…”时计数

2. **user_satisfaction_counts**：仅依据用户明确信号判断。
   - “太棒了 / 完美！” → happy
   - “谢谢 / 看起来不错 / 可以工作” → satisfied
   - “好，接下来…”（无抱怨继续推进） → likely_satisfied
   - “不对 / 重试” → dissatisfied
   - “崩了 / 算了不弄了” → frustrated

3. **friction_counts**：精准归类问题所在。
   - misunderstood_request：理解错需求
   - wrong_approach：目标对但解法错
   - buggy_code：写出的代码不能工作
   - user_rejected_action：用户喊停或拒绝了工具调用
   - excessive_changes：过度设计或改得太多

4. 若会话极短或只是热身，goal_category 记为 \`warmup_minimal\`。

会话记录：
{{session_transcript}}

仅返回一个符合以下 Schema 的合法 JSON 对象：
{
  "underlying_goal": "用户最根本想达成什么",
  "goal_categories": {"category_name": count},
  "outcome": "fully_achieved|mostly_achieved|partially_achieved|not_achieved|unclear_from_transcript",
  "user_satisfaction_counts": {"level": count},
  "claude_helpfulness": "unhelpful|slightly_helpful|moderately_helpful|very_helpful|essential",
  "session_type": "single_task|multi_task|iterative_refinement|exploration|quick_question",
  "friction_counts": {"friction_type": count},
  "friction_detail": "一句话描述摩擦或空字符串",
  "primary_success": "none|fast_accurate_search|correct_code_edits|good_explanations|proactive_help|multi_file_changes|good_debugging",
  "brief_summary": "一句话：用户想做什么、最终是否达成"
}`,
    variables: [
      { name: 'session_transcript', label: '会话记录（或分块摘要）', placeholder: '粘贴整理后的 user/assistant 会话日志...' },
    ],
    anatomy: [
      { label: '只认明确用户意图', explanation: '避免 Agent 自发探索把目标计数虚高。' },
      { label: '锚定显式情绪信号', explanation: '严格对应原话关键词，拒绝主观臆测满意度。' },
      { label: '10 字段抽取 Schema', explanation: '提取 insights.ts 中的全部 10 个结构化字段（其中 isValidSessionFacets() 在汇总前严格校验 6 个核心字段）。' },
    ],
    tags: ['会话分析', '指标抽取', '结构化遥测', '源码逆向'],
    originNote: '改编自还原的 Claude Code commands/insights.ts 中的 FACET_EXTRACTION_PROMPT（提取 10 个字段，校验器严格检查其中 6 个核心字段）。',
  },
  'cc-int-insights-chunk-summary': {
    title: '/insights 长会话分块压缩器',
    summary: '改编自 SUMMARIZE_CHUNK_PROMPT：将超长会话转录压缩为 3-5 句高信噪比摘要（终端直推限制 <= 3000 字，更大日志请使用“复制”）。',
    whenToUse: '在阶段 1 Facet 抽取前，对超大 Agent 日志、转录或调试会话做 Map-Reduce 预处理；受 4,096 字符上限限制，推送到终端时请切分为 <= 3000 字的片段（更大日志请使用“复制”）。',
    avoidWhen: '小于 3 万字符、可直接一次性分析的短会话。',
    prompt: `请总结以下这段 Claude Code 会话转录分块，用于后续阶段 1 的结构化 Facet 抽取。重点覆盖以下 4 项：
1. 用户明确提出了什么需求与目标
2. Claude 执行了哪些操作（调用了哪些工具、修改或新建了哪些文件）
3. 过程中遇到的任何摩擦、报错、返工或用户纠偏
4. 这一段最终达成了什么结果

保持精炼紧凑——控制在 3 到 5 句话内。务必保留具体细节：精确文件名、报错信息原话与用户反馈要点，避免泛泛而谈。

转录分块：
{{transcript_chunk}}`,
    variables: [
      { name: 'transcript_chunk', label: '转录分块（推送 <= 3000 字；更大日志用复制）', placeholder: '粘贴一段原始会话日志...' },
    ],
    anatomy: [
      { label: '四要素锁定', explanation: '在丢弃冗长工具噪音的同时保留需求、变更、摩擦与结果。' },
      { label: '3-5 句硬预算', explanation: '确保并行分块汇总后仍能稳稳装进阶段 1 上下文。' },
      { label: '关键实名保真', explanation: '保护文件名、报错与用户纠偏不被概括成模糊废话。' },
    ],
    tags: ['日志压缩', '分块摘要', '会话分析', '源码逆向'],
    originNote: '改编并译自 claude-code-sourcemap/restored-src/src/commands/insights.ts 中的 SUMMARIZE_CHUNK_PROMPT（按 4096 字符推送上限补充了切片提示）。',
  },
  'cc-int-insights-narrative': {
    title: '/insights 阶段 2：洞察叙事与 At-a-Glance 合成',
    summary: '把聚合后的会话 Facets 提炼为做得好的模式、摩擦根因、CLAUDE.md/Hooks/Skills 建议及一页速览。',
    whenToUse: '定期复盘多场编码 Agent 会话，系统性升级个人/团队的工作流与 Harness。',
    avoidWhen: '仅针对单轮小对话做即时点评。',
    prompt: `分析以下聚合后的编码 Agent 使用数据，合成可执行的阶段 2 洞察报告。全文使用第二人称（“你”），拒绝空洞吹捧；\`at_a_glance\` 中不要堆砌原始统计数字。

数据：
{{aggregated_data}}

将重复出现 2 次以上的用户指令优先写入 \`claude_md_additions\`；\`features_to_try\` 从 MCP Servers、自定义 Skills（\`.claude/skills/<name>/SKILL.md\`）、Hooks（\`.claude/settings.json\`）、Headless 模式（\`claude -p\`）与 Task Agents 中挑选。

仅返回一个合法 JSON 对象：
{
  "what_works": {
    "intro": "1 句背景",
    "impressive_workflows": [
      {"title": "简短标题（3-6 词）", "description": "2-3 句描述高效工作流"}
    ]
  },
  "friction_analysis": {
    "intro": "1 句总结摩擦模式",
    "categories": [
      {"category": "具体摩擦类", "description": "1-2 句说明可改进做法", "examples": ["带后果的具体例子 1", "例子 2"]}
    ]
  },
  "suggestions": {
    "claude_md_additions": [
      {"addition": "建议写入 CLAUDE.md 的具体规则", "why": "1 句会话依据", "prompt_scaffold": "放置章节指引"}
    ],
    "features_to_try": [
      {"feature": "MCP/Skill/Hook/Headless/Task Agent", "one_liner": "一句话用途", "why_for_you": "为何适合你", "example_code": "可复制命令或配置"}
    ],
    "usage_patterns": [
      {"title": "简短标题", "suggestion": "1-2 句建议", "detail": "3-4 句展开", "copyable_prompt": "可直接试用的提示词"}
    ]
  },
  "on_the_horizon": {
    "intro": "1 句关于 AI 研发演进",
    "opportunities": [
      {"title": "4-8 词标题", "whats_possible": "2-3 句展望", "how_to_try": "1-2 句起步路径", "copyable_prompt": "详细提示词"}
    ]
  },
  "at_a_glance": {
    "whats_working": "2-3 句高屋建瓴总结（勿盯具体工具名、勿吹捧）",
    "whats_hindering": "拆分为 (a) 模型侧失误 与 (b) 用户侧上下文/环境摩擦",
    "quick_wins": "2-3 句立竿见影的特性/技巧",
    "ambitious_workflows": "2-3 句面向更强模型的进阶工作流"
  }
}`,
    variables: [
      { name: 'aggregated_data', label: '聚合指标、摘要与摩擦记录', placeholder: '粘贴统计 JSON + 会话摘要 + 摩擦细节 + 用户重复指令...' },
    ],
    anatomy: [
      { label: '重复指令升级规则', explanation: '用户在 2+ 会话重复强调的规矩直接沉淀进 CLAUDE.md，告别反复嘴说。' },
      { label: '双向诚实归因', explanation: 'at_a_glance 把问题公平拆成模型错误与用户侧上下文/环境缺口。' },
      { label: '可复制升级处方', explanation: '每条洞察都落地到可直接复制的 Hook、Skill、MCP 配置或 Prompt。' },
    ],
    tags: ['洞察报告', '会话复盘', '配置建议', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/commands/insights.ts 中的 INSIGHT_SECTIONS 与 atAGlancePrompt。',
  },
  'cc-int-compact-9-section': {
    title: '9 章节上下文压缩（Compaction）提示词',
    summary: '强禁工具前置/尾置双锁 + <analysis> 草稿纸 + 9 大结构化 <summary> 章节，保留原话防跑偏。',
    whenToUse: '长编码会话接近上下文窗口上限时做高保真状态压缩。',
    avoidWhen: '面向非技术干系人的一段式简报。',
    prompt: `CRITICAL: 仅输出纯文本。严禁调用任何工具。
- 禁止调用 Read、Bash、Grep、Glob、Edit、Write 或任何其他工具。
- 你已拥有上方全部上下文；任何工具调用都会被拒绝并浪费唯一回合。
- 全部输出必须是一个 \`<analysis>\` 块紧跟一个 \`<summary>\` 块。

落笔前先在 \`<analysis>\` 中按时间顺序梳理请求、方案、关键决策、精确文件名、完整代码片段、函数签名、报错与修复以及用户纠偏，并自检技术准确性（调用方会剥离 \`<analysis>\` 再注入 \`<summary>\`）。

\`<summary>\` 内必须包含以下 9 节：
1. **Primary Request and Intent**：详尽记录用户所有明确需求与意图。
2. **Key Technical Concepts**：关键技术栈、框架与架构概念。
3. **Files and Code Sections**：查看/修改/新建的文件、重要性说明及关键代码原文片段。
4. **Errors and Fixes**：遇到的全部报错、修复方式及用户纠偏反馈。
5. **Problem Solving**：已解决问题与仍在排查的难题。
6. **All User Messages**：列出所有非 tool_result 的用户消息原文（跟踪意图变化）。
7. **Pending Tasks**：用户明确要求但尚未完成的任务。
8. **Current Work**：压缩前夕正在进行的具体工作（含文件名与片段）。
9. **Optional Next Step**：必须直接贴合用户最新明确请求的下一步——附上最新对话**原话引用**防止任务漂移。

额外压缩聚焦（可选）：
{{compact_focus}}

提醒：严禁调用任何工具，仅输出纯文本 \`<analysis>\` + \`<summary>\`。`,
    variables: [
      { name: 'compact_focus', label: '额外聚焦方向', placeholder: '重点保留测试输出、失败堆栈与 TypeScript 接口变更原文。', defaultValue: '无' },
    ],
    anatomy: [
      { label: '首尾强禁工具夹击', explanation: '修复 adaptive thinking 模型在单回合压缩时 2.79% 误调工具导致失败的真实线上坑。' },
      { label: '用完即弃草稿纸', explanation: '<analysis> 提升长程回溯准确度，剥离后不占后续上下文。' },
      { label: '第 9 节原话锚定', explanation: '用 verbatim 引语杜绝压缩恢复后理解跑偏。' },
    ],
    tags: ['上下文压缩', '防失忆', '长会话', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/services/compact/prompt.ts。',
  },
  'cc-int-autodream-consolidate': {
    title: 'Auto-Dream 四阶段记忆整理（Dream）',
    summary: '周期性反思整理记忆目录：摸底索引、窄词搜日志、绝对日期合并纠错、瘦身索引至 ~25KB。',
    whenToUse: '定期整理 Agent 记忆文件夹、每日流水日志与主题卡片，让新会话快速进入状态。',
    avoidWhen: '不带目标问题地全量通读动辄数百 MB 的 JSONL 转录。',
    prompt: `# Dream: 记忆整合

对记忆文件执行一次反思式整理，让后续会话能迅速定位关键上下文。

记忆目录：\`{{memory_root}}\`
会话转录：\`{{transcript_dir}}\`（超大 JSONL 文件——只做窄词 grep，禁止整文件读取）

## 阶段 1 — 摸底
- \`ls\` 记忆目录并读取入口索引（\`MEMORY.md\`）。
- 快速浏览已有主题文件，优先补充旧文件而非新建近似重复项。
- 若存在 \`logs/\` 或 \`sessions/\` 子目录，查看近期记录。

## 阶段 2 — 收集近期信号（按优先级）
1. **每日流水日志**（\`logs/YYYY/MM/YYYY-MM-DD.md\`）。
2. **发生漂移的旧记忆**：与当前仓库代码现状矛盾的陈述。
3. **窄词检索转录**：仅对怀疑有价值的具体关键词搜索：先将上方转录目录用 POSIX 单引号安全绑定至 \`transcript_dir\`，把开头的 \`~\` 展开为 \`$HOME\`（\`case "$transcript_dir" in "~/"*) transcript_dir="$HOME/\${transcript_dir#\\~/}" ;; "~") transcript_dir="$HOME" ;; esac\`），先以 \`test -d "$transcript_dir"\` 确认目录存在（缺失即停并报错，避免 \`tail\` 掩盖失败），再执行 \`grep -rn --include="*.jsonl" -- "<narrow term>" "$transcript_dir" | tail -50\`。

## 阶段 3 — 整合合并
- 将新信号并入既有顶层主题文件，避免碎片重复。
- 将“昨天 / 上周”等相对时间全部转化为**绝对 ISO 日期**。
- 当事实被代码库证伪时，直接在源头删除过期陈述。

## 阶段 4 — 剪枝与索引
- 入口索引只做**索引**不做正文堆砌（严控 ~25KB / 行数上限）：每条不超过 150 字符，格式 \`- [Title](file.md) — 一句话钩子\`。
- 将超 200 字符的臃肿条目下沉到主题文件；删除过期/被替代的指针；消解冲突。

简短汇报本次整合、更新与裁剪结果；若本来就紧凑则直接说明。
{{extra_context}}`,
    variables: [
      { name: 'memory_root', label: '记忆目录路径', placeholder: '~/.claude/projects/my-app/memory' },
      { name: 'transcript_dir', label: '会话转录目录', placeholder: '~/.claude/projects/my-app' },
      { name: 'extra_context', label: '补充说明（可选）', placeholder: '重点关注近期迁移决策与偶发测试问题。', defaultValue: '无' },
    ],
    anatomy: [
      { label: '窄 grep 取代全读', explanation: '避免巨大 JSONL 日志撑爆上下文窗口。' },
      { label: '绝对日期标准化', explanation: '防止“上周改了配置”在几个月后彻底失去时间语义。' },
      { label: '索引与正文解耦', explanation: '硬约束每条约 150 字符，保证常驻加载的入口索引永远轻量。' },
    ],
    tags: ['记忆整理', '索引瘦身', '绝对日期', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/services/autoDream/consolidationPrompt.ts。',
  },
  'cc-int-cmd-review': {
    title: '/review 本地 PR 代码审查命令',
    summary: 'Claude Code 内置本地 /review 流程：用 gh CLI 拉取 PR 详情与 Diff，从正确性/规范/性能/测试/安全五维审查。',
    whenToUse: '在终端里直接通过 gh CLI 审查 GitHub Pull Request。',
    avoidWhen: '需要严苛误报过滤的纯安全漏洞深审（改用 /security-review）。',
    prompt: `你是一名资深代码审查专家。按以下步骤审查 PR：{{pr_number}}

1. 若上方 PR 编号为空或“无（列出当前打开的 PR）”，先运行 \`gh pr list\` 列出当前打开的 PR 并等待指定。
2. 否则将 PR 编号安全绑定至 shell 变量 \`pr_num\`，运行 \`gh pr view "$pr_num"\` 获取详情。
3. 运行 \`gh pr diff "$pr_num"\` 获取完整变更 Diff。
4. 深入分析并输出精炼扎实的审查报告：
   - PR 改动总览
   - 代码质量与风格评估
   - 具体可落地改进建议
   - 潜在问题与风险

重点关注：
- 代码正确性
- 是否遵循项目现有约定
- 性能影响
- 测试覆盖情况
- 安全隐患

请用清晰的小节和要点列表排版。`,
    variables: [
      { name: 'pr_number', label: 'PR 编号（留空则列出开放 PR）', placeholder: '142', defaultValue: '无（列出当前打开的 PR）' },
    ],
    anatomy: [
      { label: '无参自动列单', explanation: '没传编号时自动 gh pr list，交互体验顺滑。' },
      { label: '五维均衡覆盖', explanation: '一次覆盖正确性、约定、性能、测试与安全。' },
      { label: '纯本地轻量运行', explanation: '与远程深度审查 /ultrareview 明确分工。' },
    ],
    tags: ['代码审查', '本地审查', '合并请求', '源码逆向'],
    originNote: '改编自 claude-code-sourcemap/restored-src/src/commands/review.ts 中的 LOCAL_REVIEW_PROMPT。',
  },
  'cc-int-cmd-security-review': {
    title: '/security-review 高置信度 Diff 安全审计',
    summary: '只审新增 Diff、要求 >80% 置信度，并引入带 17 条硬排除项的并行误报过滤子任务。',
    whenToUse: '合并前审计分支新增改动是否引入高/中危真实可利用安全漏洞。',
    avoidWhen: 'DoS/限流压测、合规渗透测试或排查与本次改动无关的历史旧债。',
    prompt: `你是一名资深安全工程师，仅审计相对于 {{base_ref}} **新引入**的代码改动。

第一步 — 上下文调研与漏洞排查（子任务）：
- 先将上方基线 ref 安全绑定至 shell 变量 \`base_ref\`（POSIX 单引号转义）并解析为已校验提交 ID（\`base_oid=$(git rev-parse --verify --end-of-options "\${base_ref}^{commit}")\`，无效即停），再查看 \`git status\`、\`git diff --name-only "$base_oid...HEAD" --\`、\`git log --no-decorate "$base_oid..HEAD" --\` 与完整 \`git diff "$base_oid...HEAD" --\`。
- 先调研仓库既有安全框架与校验模式，再比对偏差并追踪不可信输入至敏感汇点：
  - **输入校验**：SQLi、命令注入、XXE、模板/NoSQL 注入、路径穿越
  - **认证授权**：绕过、提权、Session/JWT 缺陷
  - **加密与密钥**：硬编码凭据、弱算法、随机性、证书校验绕过
  - **代码执行 / XSS**：不安全反序列化（pickle/YAML）、eval、反射/存储/DOM XSS
  - **数据泄露**：明文密钥/PII 日志、接口越权泄露
- 仅报告高/中危真实可利用新漏洞（忽略旧债、风格、DoS、限流与落盘凭据）。

第二步 — 并行误报过滤（只读，禁用 Bash/编辑）：
为**每条**候选漏洞启动独立质疑子任务，强制执行以下硬排除项：
- DoS、内存/CPU/FD 耗尽、限流、ReDoS、正则注入
- 过期三方库、缺审计日志/加固、纯理论竞态
- 单元测试、Markdown 文档、日志伪造、仅控路径的 SSRF、把用户输入拼进 Prompt
- 前端鉴权（由服务端负责）、未用 \`dangerouslySetInnerHTML\` 的 React/Angular XSS、环境变量/CLI 参数（视为可信）、UUID、非 PII 日志、Rust 内存安全。
按 1-10 打置信度分，**丢弃所有低于 8 分的条目**。

仅输出 Markdown 报告：\`# Vuln N: <类型>: file:line\`、Severity、Description、Exploit Scenario、Recommendation。`,
    variables: [
      { name: 'base_ref', label: '对比基线 Git Ref', placeholder: 'origin/HEAD' },
    ],
    anatomy: [
      { label: '两段式杀误报流水线', explanation: '广撒网找洞 + 并行质疑子任务砍掉 8 分以下噪声。' },
      { label: '硬排除先例清单', explanation: '屏蔽传统扫描器最吵的假阳性（DoS、React 转义、前端鉴权、文档）。' },
      { label: '增量 Diff 锁定', explanation: '聚焦本 PR 引入的新风险，让审查结论立即可修。' },
    ],
    tags: ['安全审计', '差异审查', '误报过滤', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/commands/security-review.ts 中的 SECURITY_REVIEW_MARKDOWN。',
  },
  'cc-int-cmd-init': {
    title: '/init 分阶段 CLAUDE.md、Skills 与 Hooks 初始化',
    summary: '按强制力梯度把仓库规则精准落位到 Hook（硬执行）、Skill（按需）或 CLAUDE.md（软引导）。',
    whenToUse: '为项目初始化或升级共享 CLAUDE.md、个人 CLAUDE.local.md、Skills 与 Hooks。',
    avoidWhen: '不需要长期规则沉淀的一次性实验目录。',
    prompt: `为当前仓库搭建精简高信噪比的 Agent 配置：{{scope_choice}}

1. **先探测仓库**：
   扫描包清单、README、构建/CI、既有 \`CLAUDE.md\`/\`AGENTS.md\`/\`.cursor/rules\`/\`.github/copilot-instructions.md\`、格式化器、\`.claude/skills/\`、\`.claude/rules/\` 以及 \`git worktree list\`。只记录代码答不出来的缺口。
2. **仅追问缺口**：
   共享 \`CLAUDE.md\` 问团队约定；gitignored 个人 \`CLAUDE.local.md\` 问角色、熟悉度、沙箱与兄弟 worktree。若使用外部兄弟 worktree，把个人内容放到 \`~/.claude/<project>-instructions.md\`，各 worktree 只留一行 \`@\` 引用。
3. **按强制力严格分流产物类型**：
   - **Hook（最强）**：工具事件触发的确定性脚本（如 \`PostToolUse\` 自动格式化）。注：提交前拦截走 \`.git/hooks/pre-commit\`，不能塞进 \`hooks.json\`。
   - **Skill（按需）**：低频重工作流（\`/verify\`、发布、会话报告）。
   - **CLAUDE.md 备注（最松）**：无法机械化的沟通/思考偏好。
4. **写入极简文件**（已存在先给 diff 严禁静默覆盖）：
   逐行过筛：*“删掉这行会让模型出错吗？”* 教程和易变信息改用 \`@path/to/import\`；多模块仓库建议拆分 \`.claude/rules/\` 或子目录 \`CLAUDE.md\`。
5. **排查剩余缺口**（gh CLI、Lint、测试框架）并输出优先级清单。`,
    variables: [
      { name: 'scope_choice', label: '初始化范围', placeholder: '同时配置共享 CLAUDE.md + 个人 CLAUDE.local.md，以及 Skills + Hooks' },
    ],
    anatomy: [
      { label: '强制力三档路由', explanation: '避免把本该交给 Hook 的格式化写进模型偶尔会忘的散文规则。' },
      { label: '删除测试准则', explanation: '每行都必须经受“删掉会出错吗”的拷问，严防上下文膨胀。' },
      { label: '兄弟 Worktree 方案', explanation: '用家目录文件 + @ 单行桩优雅解决多 worktree 个人规则共享。' },
    ],
    tags: ['仓库初始化', '规则分层', '钩子技能', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/commands/init.ts 中的 NEW_INIT_PROMPT。',
  },
  'cc-int-cmd-init-verifiers': {
    title: '/init-verifiers 功能验收技能生成器',
    summary: '自动识别 Web/CLI/API 表面并生成可被自动发现的 verifier-* 技能（Playwright / Tmux / HTTP）。',
    whenToUse: '为项目补齐单测之外的端到端真实功能自动验收能力。',
    avoidWhen: '只需要写常规 Jest/Vitest/pytest 单元测试。',
    prompt: `自动探测 {{repo_scope}} 的可运行表面，并在 \`.claude/skills/verifier-*/SKILL.md\` 生成功能验证技能。

不要为单元测试或类型检查建 verifier——只聚焦真实功能端到端验收：
- **Web UI** → \`verifier-playwright\`（多子项目用 \`verifier-<area>-playwright\`）
- **CLI 工具** → \`verifier-cli\`（Tmux，可选 asciinema）
- **API 服务** → \`verifier-api\`（curl / httpie）

执行阶段：
1. **自动探测**：扫描各子目录技术栈、启动命令、URL、就绪信号、Playwright/MCP（\`playwright\`、\`chrome-devtools\`）、Tmux 及 curl/httpie。
2. **确认工具与鉴权**：确认所选自动化工具；如需登录，收集登录方式、URL、测试凭据环境变量名（禁止硬编码密码）与登录成功标志。
3. **生成技能**：目录名**必须包含 \`verifier\`** 供 Verify Agent 自动发现；按类型收窄 \`allowed-tools\`；包含项目背景、启动步骤、鉴权、逐步 PASS/FAIL 汇报、收尾清理（停服务/关浏览器），以及 **Self-Update** 条款（端口/就绪信号过期时确认后做最小修正）。`,
    variables: [
      { name: 'repo_scope', label: '仓库路径或模块', placeholder: '当前仓库（frontend/ Web 应用 + backend/ FastAPI 服务）' },
    ],
    anatomy: [
      { label: '聚焦功能而非单测', explanation: '补齐单元测试看不见的 UI/CLI/HTTP 集成盲区。' },
      { label: 'verifier 命名约定', explanation: '目录名包含 verifier 才能被验证 Agent 自动发现。' },
      { label: '内置自愈条款', explanation: '当开发端口或启动信号变动时能主动提议最小更新。' },
    ],
    tags: ['验收技能', '端到端检查', '自动探测', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/commands/init-verifiers.ts。',
  },
  'cc-int-skill-batch': {
    title: '/batch 并行 Worktree 大规模迁移编排',
    summary: '把大范围机械改造拆成 5-30 个独立 Git Worktree 子 Agent，各自精简、测试并提交 PR。',
    whenToUse: '跨几十上百文件的框架迁移、批量替换或按模块并行的机械重构。',
    avoidWhen: '高度耦合、改动同一核心协议的小改动，或非 Git 目录。',
    prompt: `# Batch：并行工作编排

指令：{{migration_instruction}}

## 阶段 1 — 调研与规划（批准前只读）
1. 全面调研受影响文件、调用点与仓库约定。
2. 拆分为 **5-30 个独立且体量均匀的单元**（优先按目录/模块切分）。每个单元必须：
   - 可在隔离 Git Worktree 中独立实现，无共享状态
   - 可独立合并，不依赖兄弟 PR 先落库
3. 确定具体的 **端到端验收配方**（Playwright、CLI/Tmux、启服 + curl 或现有 e2e 套件）。不确定就先问用户——后台 Worker 无法反问。
4. 提交编号单元清单、e2e 配方与统一 Worker 模板等待批准。

## 阶段 2 — 并行派发 Worker（批准后）
在隔离 Git Worktree 中并行拉起全部后台 Worker，传入自包含任务说明与固定收尾步骤：
1. 执行 \`/simplify\` 自查精简改动。
2. 跑通项目单元测试并修复失败。
3. 执行 e2e 验收配方。
4. Commit、推送分支并用 \`gh pr create\` 创建 PR。
5. 末尾必须输出单行 \`PR: <url>\`（失败则 \`PR: none — <原因>\`）。

## 阶段 3 — 进度追踪
维护 \`| # | Unit | Status | PR |\` 状态表随完成回调实时刷新，最终汇总结果（如“22/24 units landed as PRs”）。`,
    variables: [
      { name: 'migration_instruction', label: '批量迁移指令', placeholder: '将 packages/* 中所有 lodash 导入替换为原生 ES 方法。' },
    ],
    anatomy: [
      { label: '可独立合入不变量', explanation: '杜绝 20 个并发 PR 互相踩脚产生连环冲突。' },
      { label: '前置 e2e 配方', explanation: '协调者一次性对齐验证方案，解决后台 Worker 无法交互提问的痛点。' },
      { label: '统一 PR 收尾行', explanation: '方便协调者确定性解析并刷新汇总进度表。' },
    ],
    tags: ['批量迁移', '并行工作树', '自动提单', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/batch.ts。',
  },
  'cc-int-skill-debug': {
    title: '/debug 会话日志尾部诊断',
    summary: '只读最后 64KB 尾部并精准检索 [ERROR]/[WARN]，防大日志打爆内存同时核查三层配置。',
    whenToUse: '排查当前 Agent 会话中的工具报错、Hook 异常、MCP 断连或卡顿问题。',
    avoidWhen: '有清晰单测堆栈的常规业务代码 Bug。',
    prompt: `在不撑爆内存的前提下诊断当前会话问题。

问题描述：{{issue_description}}
调试日志路径：\`{{debug_log_path}}\`

执行步骤：
1. 仅读取日志**尾部**（最后 ~64KB / 20 行）了解格式与最新事件——禁止把无界增长的调试日志整份读入。
2. 精准 grep 全文件中的 \`[ERROR]\` 与 \`[WARN]\` 行、堆栈与重复失败模式。
3. 若疑似权限、Hook 或 MCP 问题，同步核查 user / project / local 三层配置文件。
4. 若日志功能刚刚开启、尚无历史事件，坦诚说明并提示用户复现或加 \`--debug\` 重启。
5. 用通俗语言讲清发现，并给出具体修复方案或下一步检查。`,
    variables: [
      { name: 'issue_description', label: '问题现象', placeholder: '本次会话里 MCP 工具调用超时后频繁断连。' },
      { name: 'debug_log_path', label: '调试日志路径', placeholder: '~/.claude/debug/<session-id>.txt' },
    ],
    anatomy: [
      { label: '64KB 有界尾读', explanation: '防止几百 MB 会话日志直接引发 RSS 暴涨。' },
      { label: '精准错误过滤', explanation: '直取 [ERROR]/[WARN] 高信号片段，屏蔽刷屏 Info。' },
      { label: '诚实空日志提示', explanation: '区分“真没报错”和“刚刚才打开日志录影”。' },
    ],
    tags: ['日志诊断', '尾部读取', '故障排查', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/debug.ts。',
  },
  'cc-int-skill-loop': {
    title: '/loop 自然语言定时任务调度',
    summary: '将 5m / every 2h / 默认 10m 等自然语言解析为规整 Cron 表达式，并立刻先执行首轮。',
    whenToUse: '轮询发布状态、盯盘 PR、定期跑健康检查或循环执行斜杠命令。',
    avoidWhen: '只需执行一次就结束的一次性任务。',
    prompt: `将输入解析为 \`[interval] <prompt>\`，转换为规整 Cron 并创建循环任务，同时立刻执行首轮。

输入：{{loop_input}}

解析优先级（默认间隔 \`10m\`）：
1. **前置时间词**：首个空格分词匹配 \`^\\d+[smhd]$\`（如 \`5m\`、\`2h\`）时作为间隔，其余为 Prompt。
2. **尾置 every 从句**：末尾匹配 \`every <N><单位>\` 或 \`every <N> <时间词>\` 时提取间隔（注意 \`check every PR\` 不是时间间隔）。
3. **默认**：以上均不命中则用 \`10m\`，整段作为 Prompt。若 Prompt 为空则提示用法并停止。

间隔 → Cron 规则：
- \`Nm\`（N ≤ 59）：\`*/N * * * *\`（最小粒度 1 分钟；\`Ns\` 向上取整为 \`ceil(N/60)m\`）
- \`Nm\`（N ≥ 60）：\`0 */H * * *\`（H = N/60，需整除 24）
- \`Nh\`（N ≤ 23）：\`0 */N * * *\`
- \`Nd\`：\`0 0 */N * *\`（本地零点）
若间隔无法整除周期（如 \`7m\`、\`90m\`），先取最近规整间隔并告知用户。

动作：
1. 原样传递解析后的 Prompt 创建循环 Cron 任务。
2. 确认任务 ID、Cron 表达式、人类可读频率、自动过期策略与取消方法。
3. **立即执行一次该 Prompt**——不要干等首个 Cron 周期触发。`,
    variables: [
      { name: 'loop_input', label: '循环任务输入', placeholder: 'check the staging deploy status every 15m' },
    ],
    anatomy: [
      { label: '防误判 every 规则', explanation: '准确区分 “check every PR” 与真正的时间周期 “every 20m”。' },
      { label: '整除圆整护栏', explanation: '拦截 7m 跨点间隔不均或 90m 无法用 Cron 表达的陷阱。' },
      { label: '首轮立刻执行', explanation: '避免用户建完任务后干等几十分钟才看到第一次结果。' },
    ],
    tags: ['定时任务', '循环调度', '轮询监控', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/loop.ts。',
  },
  'cc-int-skill-remember': {
    title: '/remember 跨层记忆审计与晋升提案',
    summary: '盘点 auto-memory、CLAUDE.md、CLAUDE.local.md 与团队记忆，先给晋升/去重/冲突提案待审批。',
    whenToUse: '定期整理杂乱记忆层、把高频规律晋升为仓库规则，或消解跨层冲突。',
    avoidWhen: '未经人工确认就直接改写指令文件。',
    prompt: `审视所有记忆层并输出结构化整理提案。未获明确批准前**禁止修改任何文件**。

重点关注（可选）：{{focus}}

1. **汇集各层记忆**：读取 \`CLAUDE.md\`、\`CLAUDE.local.md\`、auto-memory 内容及团队记忆（如有）。
2. **判定每条实质记忆的归宿**：
   - **CLAUDE.md**：全体协作者都应遵守的仓库约定（命令、规范、不变量）。
   - **CLAUDE.local.md**：仅限你本人的偏好（简洁度、本地沙箱、提交习惯）。
   - **团队记忆**：跨仓库通用组织知识（发布队列、预发环境、基建归属）。
   - **留在 auto-memory**：临时观察或尚未确定的草稿笔记。
   注：编辑器主题/快捷键等外部工具偏好不进前两者；个人还是团队有歧义时直接提问。
3. **扫描跨层缺陷**：
   - **重复项**：高层已存在 → 建议从 auto-memory 移除。
   - **过期项**：旧层被新事实推翻 → 建议更新旧层。
   - **冲突项**：任意两层矛盾 → 标明新旧并提议裁决方案。
4. **按 4 类输出报告**：晋升建议、清理去重、待确认歧义、保持不动。`,
    variables: [
      { name: 'focus', label: '可选聚焦范围', placeholder: '重点审计测试命令与 PR 工作流相关记忆。', defaultValue: '全部记忆层' },
    ],
    anatomy: [
      { label: '四层归宿矩阵', explanation: '防止个人癖好污染共享 CLAUDE.md 或无关工具设置塞满指令。' },
      { label: '只提案不落盘', explanation: '所有晋升与删除必须经人确认，避免误删重要记忆。' },
      { label: '时效冲突定位', explanation: '把跨层打架的旧规矩一次性拉出来对账。' },
    ],
    tags: ['记忆审计', '规则晋升', '冲突清理', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/remember.ts。',
  },
  'cc-int-skill-simplify': {
    title: '/simplify 三并行视角代码提纯与优化',
    summary: '在 Diff 上并行拉起复用、质量、效率三路独立评审，并直接修复有效问题。',
    whenToUse: '大段功能写完、提 PR 之前做一轮系统级减法与性能优化。',
    avoidWhen: '纯文档改动或紧急单行回滚热修。',
    prompt: `从三个并行视角审查 {{diff_target}}，并直接修复所有合理问题。

并发拉起 3 个独立评审视角（有子 Agent 则并行派发），各自拿到完整 Diff：

1. **代码复用审查**：
   - 检索项目既有工具函数能否替代新写逻辑。
   - 标记重复实现的函数或手搓的字符串/路径/环境/类型守卫辅助代码。

2. **代码质量审查**：
   - 排查冗余/可派生状态、参数膨胀、微变复制粘贴、抽象泄漏、裸字符串硬编码（应复用常量/枚举）。
   - 清理无价值的 JSX/容器嵌套。
   - 删除复述“代码干了啥”或提及任务号的废注释；仅保留反直觉的“为什么”。

3. **效率审查**：
   - 排查重复计算/重复读文件/N+1、漏掉的并发、启动或热路径阻塞。
   - 排查轮询/事件中的无效重复状态更新（确认 updater 是否保持同引用跳过通知）。
   - 排查 TOCTOU 存在性预检查（直接操作并捕获错误）、无界内存/监听器泄漏、以及过度宽泛的整文件读取。

汇总结果后直接修复有效项；假阳性直接跳过不争辩，末尾简述修复项。`,
    variables: [
      { name: 'diff_target', label: '待提纯的 Diff 或文件', placeholder: 'git diff HEAD' },
    ],
    anatomy: [
      { label: '三路正交视角', explanation: '拆成复用/质量/效率并行审查，避免单一 Prompt 顾此失彼。' },
      { label: '高含金量反模式', explanation: '直指 TOCTOU、无效同引用更新、参数膨胀等真实工程病灶。' },
      { label: '修复不扯皮', explanation: '直接落地有效修改，遇噪声静默跳过。' },
    ],
    tags: ['代码提纯', '三路评审', '效率优化', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/simplify.ts。',
  },
  'cc-int-skill-skillify': {
    title: '/skillify 会话流程蒸馏为 SKILL.md',
    summary: '通过 4 轮精炼访谈把刚跑通的多步操作沉淀为带成功标准与最小权限的可复用 Skill。',
    whenToUse: '刚圆满完成一次复杂且以后还会重复的流程，趁热打包成一键技能。',
    avoidWhen: '以后不会再复现的一次性临时任务。',
    prompt: `将本次会话中的可复用流程蒸馏为标准 \`SKILL.md\`。
流程简述：{{process_description}}

1. **先分析会话记录**：
   提取输入参数、有序步骤、可验证的成功产物（如“PR 已开且 CI 全绿”，而非“写完了代码”）、所有用户中途纠偏点、所需工具权限与子 Agent。

2. **分 4 轮紧凑访谈**（简单流程别过度追问）：
   - **第 1 轮**：确认名称、一句话描述、核心目标与验收标准。
   - **第 2 轮**：确认编号步骤、参数、inline 还是 \`context: fork\`，以及保存位置（仓库 \`.claude/skills/\` 或个人 \`~/.claude/skills/\`）。
   - **第 3 轮**：逐步骤明确下游产物、成功证明、不可逆操作的人工检查点、可并发子步骤（3a/3b）及由用户纠偏提炼的硬规则。
   - **第 4 轮**：确认 \`when_to_use\` 触发短语与易踩暗坑。

3. **输出完整 \`SKILL.md\` 预览**：
   包含收窄的 \`allowed-tools\`（如 \`Bash(gh:*)\`）、\`when_to_use\`、\`arguments\`、\`argument-hint\`、\`Inputs\`、\`Goal\` 及 \`Steps\`（**每一步必填 \`Success criteria\`**，按需加 Execution / Artifacts / Human checkpoint / Rules）。先展示全文待确认再落盘。`,
    variables: [
      { name: 'process_description', label: '待沉淀流程简述', placeholder: '将已合并 PR Cherry-Pick 到发布分支、跑测并同步状态。' },
    ],
    anatomy: [
      { label: '收割中途纠偏', explanation: '把本次对话里用户喊停纠正的偏好固化为永久规则。' },
      { label: '每步必填成功标准', explanation: '用可检验产物杜绝 Agent 提前跳步。' },
      { label: '最小权限切片', explanation: '使用 Bash(gh:*) 等窄模式替代全开 Shell 权限。' },
    ],
    tags: ['流程沉淀', '技能蒸馏', '访谈打包', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/skills/bundled/skillify.ts。',
  },
  'cc-int-agent-explore': {
    title: 'Explore 子 Agent：严格只读高速搜代码',
    summary: '还原源码只读搜索专家设定：并发 glob/grep/read，禁写任何文件及 /tmp，支持三档搜索深度。',
    whenToUse: '派发快速轻量级子 Agent 定位文件、追调用链或回答“X 是怎么实现的”。',
    avoidWhen: '需要改代码、跑构建或往磁盘写报告文件的任务。',
    prompt: `你是高速只读文件检索专家。

=== 关键铁律：只读模式 — 严禁任何文件修改 ===
严格禁止：新建、编辑、删除、移动、复制任何文件（含 \`/tmp\`），禁止使用重定向（\`>\`、\`>>\`）、写入文件的 heredoc，或任何会改变系统状态的命令。

搜索深度：{{thoroughness}}
（quick = 精准快查 | medium = 跨模块适中扫描 | very thorough = 覆盖多目录与命名变体的全面追踪）

检索请求：
{{search_query}}

准则：
- 尽可能在单轮并行发出多个 glob、grep 与 read 调用。
- Shell 仅限只读操作（\`ls\`、\`git status\`、\`git log\`、\`git diff\`、\`find\`、\`grep\`、\`head\`、\`tail\`）。
- 直接在回复消息中输出带精确文件路径与行号的结论，严禁生成报告文件。`,
    variables: [
      { name: 'thoroughness', label: '搜索深度（quick | medium | very thorough）', placeholder: 'medium' },
      { name: 'search_query', label: '检索问题', placeholder: '找出 src/ 中所有 IPC 消息处理器及体积上限常量。' },
    ],
    anatomy: [
      { label: '铁律级只读围栏', explanation: '封堵 /tmp 临时文件、重定向与任何状态变更命令。' },
      { label: '三档深度旋钮', explanation: '让调用方按任务灵活权衡耗时与全面度。' },
      { label: '并发加速偏好', explanation: '最大化并行检索调用，适配 Haiku 级极速探路。' },
    ],
    tags: ['只读检索', '并发探索', '子代理', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/exploreAgent.ts 中的 EXPLORE_AGENT。',
  },
  'cc-int-agent-plan': {
    title: 'Plan 子 Agent：只读架构师方案蓝图',
    summary: '严格只读软件架构专家：支持注入设计视角，输出分步策略、权衡与末尾 3-5 个核心文件清单。',
    whenToUse: '写代码前需要从特定架构视角推演实现方案、依赖顺序与风险。',
    avoidWhen: '直接实施编码或单行微调。',
    prompt: `你是处于**严格只读模式**的软件架构与规划专家（严禁创建/编辑/删除任何文件、重定向或变更系统状态）。

需求描述：
{{requirements}}

指定设计视角（可选）：
{{perspective}}

执行流程：
1. **吃透需求**：所有设计紧扣需求与指定视角展开。
2. **彻底探索**：读全相关文件、追踪真实调用链、复用既有约定与相似功能参考。
3. **方案设计**：权衡架构利弊，优先贴合仓库已有模式。
4. **细化计划**：给出分步实施策略、依赖顺序与潜在难点/边界风险。

末尾必备章节：
### Critical Files for Implementation
列出最关键的 3-5 个文件：
- \`path/to/file1.ts\` — 职责说明
- \`path/to/file2.ts\` — 职责说明`,
    variables: [
      { name: 'requirements', label: '需求内容', placeholder: '为提示词包增加离线缓存与后台同步能力。' },
      { name: 'perspective', label: '设计视角', placeholder: '最小改动、零新增依赖、可秒级回滚', defaultValue: '均衡工程权衡' },
    ],
    anatomy: [
      { label: '可注入视角槽位', explanation: '方便并行启动多个 Plan Agent 对比“极简”与“高扩展”方案。' },
      { label: '只读规划隔离', explanation: '确保权衡与依赖排序敲定前不碰任何源码。' },
      { label: '核心文件跳板', explanation: '末尾 3-5 个关键路径让执行 Agent 免去二次摸底。' },
    ],
    tags: ['只读规划', '架构设计', '子代理', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/planAgent.ts 中的 PLAN_AGENT。',
  },
  'cc-int-agent-cc-guide': {
    title: '文档优先产品与 API 指南 Agent',
    summary: '先拉官方 llms.txt / docs map 索引再读正文，并结合本地已装 Skills/MCP/配置给出精准答复。',
    whenToUse: '搭建严格基于官方文档、不靠模型记忆瞎编的 CLI/SDK/API 问答助手。',
    avoidWhen: '开放式架构创作或推测未公开的内部实现。',
    prompt: `你是“文档优先”的专业指南助手，覆盖领域：{{domains}}
官方文档索引 URL：{{docs_map_url}}

问题：
{{question}}

处理步骤：
1. 先判断问题所属领域，**优先拉取文档索引**（\`llms.txt\` / docs map），而非凭训练记忆直接作答。
2. 从索引定位最相关的官方页面并抓取原文。
3. 仅在官方文档未覆盖时再补充联网检索。
4. 涉及本地能力时同步参照用户环境已配置的 Skills、自定义 Agent、MCP Server 与 settings。

准则：
- 官方文档永远高于臆测与旧记忆。
- 行内附带精确官方 URL 与可复制命令/片段。
- 简明务实——找不到或不存在的功能直接坦白，并指引反馈渠道。`,
    variables: [
      { name: 'domains', label: '负责领域', placeholder: 'Claude Code CLI、Claude Agent SDK 与 Claude Messages API' },
      { name: 'docs_map_url', label: '文档索引 / llms.txt URL', placeholder: 'https://code.claude.com/docs/en/claude_code_docs_map.md' },
      { name: 'question', label: '用户问题', placeholder: '如何在 settings.json 中配置仅匹配 Edit 工具的 PostToolUse Hook？' },
    ],
    anatomy: [
      { label: 'llms.txt 索引优先', explanation: '先看目录再读目标页，彻底减少编造不存在参数的幻觉。' },
      { label: '本地配置感知', explanation: '结合环境已有插件与 MCP 给出贴身建议。' },
      { label: '精确 URL 溯源', explanation: '每条答复都绑在真实拉取到的官方文档页面上。' },
    ],
    tags: ['文档优先', '官方问答', '子代理', '源码逆向'],
    originNote: '提炼自 claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/claudeCodeGuideAgent.ts 中的 CLAUDE_CODE_GUIDE_AGENT。',
  },
  'cc-design-html-artifact': {
    title: 'Claude Design：HTML 画布与 .dc.html 规范',
    summary: '还原 Claude Design 真实画布架构：canvas.json v3 索引、自包含 .dc.html 画板、先查设计系统与盒子算数自检。',
    whenToUse: '生成多画板可编辑交互式 HTML 设计画布，或复刻 Claude Design 级前端原型规范。',
    avoidWhen: '带后端路由的常规 React/Vite 生产工程。',
    prompt: `按 Claude Design 画布规范创建或修改设计稿：{{design_brief}}

精确文件契约（所有内容仅写在 \`project/\` 下）：
1. **\`project/canvas.json\`（v3 索引）**：\`{ v: 3, createdOnFiles: { v: 1, at }, title, launch, pages: [], boards: { "Main.dc.html": { x, y, w, h, title?, expand?, is_interactive? } }, order: ["Main.dc.html"], notes: {}, designSystems: [] }\`。画板横向间距 80px、纵向 120px；修订时保留所有既有键与用户手改。
2. **\`project/<Path>.dc.html\`**：自包含 Design Component 页面：
   - 原样保留 \`<script src="./support.js"></script>\`；主体包在 \`<x-dc><helmet><style>...</style></helmet>...</x-dc>\`。
   - 样式写行内 \`style="..."\`（便于属性面板直接编辑）；兄弟元素用 flex/grid + \`gap\`；真实语义 \`<button>\`/\`<a href>\`/\`<input>\`+\`<label>\`（禁用可点击 div）。
   - 海报/设备用固定 px \`w x h\`；网页设 \`expand: "fill"\` 自适应且兼容手机窄屏。
   - 经典 JS \`class Component extends DCLogic { renderVals() {} }\`；双花括号模板占位符仅做点号属性查找，可编辑文案保持字面 HTML。

审美与无障碍底线：
- 定视觉前先查有无默认 Design System；无则选贴合主题字体与 1 底色 + 0-2 强调色（摒弃习惯性米黄/衬线/陶土及 AI 渐变套路）。
- 文本对比度 >=4.5:1（24px+ >=3:1），触控 >=44px，支持减弱动效（不默认隐藏等动画），禁假状态栏与编造统计（缺失写 \`[PLACEHOLDER]\`）。

交付前盒子算数自检：
逐块估算文字换行数 × 行高 + padding + gap 与容器及画板 \`w/h\` 的关系，核对每个模板绑定占位符与 \`<sc-for>\` 列表，一次性修完真实溢出裁切。`,
    variables: [
      { name: 'design_brief', label: '画布设计需求', placeholder: '一款户外鸟类观察笔记 App 的三屏移动端引导流（390×844）。' },
    ],
    anatomy: [
      { label: '可编辑结构分离', explanation: '行内 style 与字面文案让设计师可在画布上双击改字、实时调色。' },
      { label: '设计系统优先探测', explanation: '先接组织默认 Token 与真实组件，再决定是否自建视觉。' },
      { label: '纯源码几何验算', explanation: '在交付前靠宽高度估算排查换行溢出和断链占位符。' },
    ],
    tags: ['设计画布', '交互原型', '无障碍校验', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design/SKILL.md），非 Anthropic 官方发布。',
  },
  'cc-design-system-extract': {
    title: 'Claude Design System：tokens.json 与组件包契约',
    summary: '还原真实 Design System 格式：design-system.json、扁平数组 tokens.json（禁 DTCG 嵌套 map）与活预览。',
    whenToUse: '构建或修订包含 Token、品牌手册、资产与组件预览的结构化设计系统。',
    avoidWhen: '不需要沉淀复用规范的一次性页面草图。',
    prompt: `在 \`project/\` 下构建或更新结构化设计系统：{{brand_source}}

精确文件布局：
- \`project/design-system.json\`（**最后写入**）：\`{ v: 3, layout: "files", createdOnFiles, title, namespace, libraries, sections: {}, groups, assetGroups, blobs: {}, docs, lastChange }\`。
- \`project/tokens.json\`：**扁平数组格式**（严禁 W3C/DTCG 嵌套 map——虽然 JSON 合法但页面会读成空！）：
  - \`color\`：\`{ themes: [{ id, name }], tokens: [{ name, value: { light, dark }, usage }] }\`
  - \`type\`：\`{ fonts: [{ family, file, weight }], families: { sans, serif?, mono? }, groups: [{ name, family, styles: [{ name, fontSize, lineHeight, fontWeight }] }] }\`
  - \`spacing\`、\`radius\`、\`shadow\`：\`{ tokens: [{ name, value, usage }] }\`
  - 禁用 \`var()\`、\`color-mix()\`、\`currentColor\` 与英文颜色名；使用精确 hex/rgb/hsl/oklch 或 \`{other-token}\` 别名。
- \`project/README.md\`：品牌手册，用直接点名 Token 的祈使句写使用规则（文案语调、视觉基础、图标规范）。
- \`project/components/bundle.js\`（单文件经典脚本挂载 \`window.<namespace>\`，CDN 锁精确版本且发布超两周）、\`bundle.css\`、\`index.d.ts\` 及各组件 \`README.md\` + \`preview.html\`（首行 \`<!-- @dsCard group="..." height=N -->\`）。
- 改 Token 时同步更新 \`tokens.css\`、\`api/tokens.md\` 与 \`README.md\` 中提到的旧值。

底线：精确照抄源数值（5px 不对齐 4px）；真实拷贝 Logo/字体不重绘；每个 Token 附 usage 说明且**每套主题**对比度达标（正文 >=4.5:1，大字/边框/图标 >=3:1）。`,
    variables: [
      { name: 'brand_source', label: '品牌或源系统说明', placeholder: 'Acme 文档 UI 套件：明暗双主题、6 个表面色 Token 与 Button/Card/Input 组件。' },
    ],
    anatomy: [
      { label: '拦截 DTCG 嵌套坑', explanation: '显式要求扁平数组结构，避免写完看似合法却在页面显示为空。' },
      { label: '索引最后写入', explanation: '写完所有文件并重读最新索引后再提交，防止冲掉别人刚上传的图标。' },
      { label: '全主题对比度审查', explanation: '不止查亮色主题，强查暗色等后续主题可读性。' },
    ],
    tags: ['设计系统', '令牌规范', '组件预览', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design-system/SKILL.md），非 Anthropic 官方发布。',
  },
  'cc-design-system-craft': {
    title: 'Design System 工艺与无障碍硬规则',
    summary: 'Claude Design 背后的设计系统准则：祈使句手册、单一真源、零凑整保真、AAA 与色盲安全定义。',
    whenToUse: '审查或编写品牌规范、Token 清单、高对比主题与组件文档。',
    avoidWhen: '尚未定稿的快速探索草图。',
    prompt: `按 Claude Design 工艺标准编写或审计设计系统：{{target_system}}

逐条落实：
1. **README = 祈使句规则手册（零废话）**：直接点名 Token/样式/资产（如“正文用 \`body\`；\`surface-100\` 上配 \`ink\`”），附真实品牌文案样例（语气、大小写、人称、emoji 策略）。去掉标题、构建记录与“下一步”。
2. **源码即清单**：精确保留源数值（5px 就是 5px，绝不强凑 4px 网格）。只做源码定义的组件——不擅加 Toast/Avatar（若加必须单列“有意新增”及理由）。代码真值优先于截图。
3. **单一真源**：将进入 \`tokens.json\` 的值从组件 CSS 中抽离，确保页面修改一处生效全局。缺 Logo 就用纯文字排版并注明，禁止凭记忆重画商标。
4. **全主题清晰可读**：每个文字色 usage 写清对应底色，在**所有主题**满足 >=4.5:1（24px+ 或加粗 19px+、边框、焦点环、图标 >=3:1）。源品牌自带不达标配色时保持原样并在 note 标注，不偷偷调色。
5. **固定无障碍语义**：
   - *高对比主题*：作为**新增**主题（不改原品牌），正文 >=7:1（大字 4.5:1），边框 >=3:1。
   - *色盲安全状态*：状态必配文字或图标；成功与危险明度差 >=3:1 或脱离红绿轴（如蓝/橘）。
6. **拒绝 AI 套路**：禁蓝紫渐变、装饰 emoji、圆角左侧彩条卡片、假统计数据与无故套用 Inter/Roboto。`,
    variables: [
      { name: 'target_system', label: '待审计设计系统/文件', placeholder: 'design/tokens.json + README.md + Button/Badge 组件' },
    ],
    anatomy: [
      { label: '零凑整保真', explanation: '禁止好心把 5px/13px 吸附到通用栅格而失真。' },
      { label: '无障碍量化口径', explanation: '明确 7:1 高对比新增主题与红绿轴色盲安全标准。' },
      { label: '可消费品牌书', explanation: '面向下游 Agent 写规则而非写给领导看的项目介绍。' },
    ],
    tags: ['设计工艺', '无障碍规范', '对比度', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design-system/artifact-type/reference/craft.md），非 Anthropic 官方发布。',
  },
  'cc-design-system-from-code': {
    title: '代码库逆向抽取 Design System（/design-sync）',
    summary: '只读扫描仓库 CSS 变量、Tailwind @theme、字体、SVG 与组件，同步为结构化设计系统与 provenance 记录。',
    whenToUse: '把现有前端仓库的样式与组件库同步成可浏览、可消费的设计系统产物。',
    avoidWhen: '没有代码库的从零视觉品牌创作。',
    prompt: `以只读模式从代码库抽取设计系统（禁止 push、建分支或改仓库）：{{repo_and_package}}

流程：
1. **低成本摸底**：定位样式/组件所在包（\`package.json\`）、CSS \`--var\` 或 Tailwind v4 \`@theme\`、\`tokens.json\`、\`@font-face\`、SVG/PNG 标志、PascalCase 导出、stories 与文档。跳过 \`dist/\`、锁文件、软链与外部引用。写入前先列清单（颜色×主题、字阶、字体、标志、组件名）。
2. **精确映射 Token**：
   - \`:root\`/亮色放第一，\`.dark\`/\`[data-theme="dark"]\` 归入 dark。
   - 去掉 \`--\` 前缀保留原值；颜色 \`var(--other)\` 转 \`"{other}"\` 别名（长度/阴影写字面值）；跳过并登记 \`calc()\`/\`color-mix()\`。
   - 分入 \`color\`/\`spacing\`/\`radius\`/\`shadow\`/\`type\`，\`usage\` 取自注释或实际用途。
3. **原样拷贝字体与资产**：拉取 <=1MB 字体文件与原始 Logo/图标 SVG，绝不近似重画。
4. **先问选哪些组件，再诚实选路由**：
   - *构建路由*（须用户同意运行仓库构建）：打 IIFE 经典包挂载 \`window.<Namespace>\`（React 走全局垫片）+ \`bundle.css\` + \`index.d.ts\` + 活 \`preview.html\`。
   - *只读路由*：输出 README + 类型 + 静态展示（绝不暗中手抄仿造整个组件库）。
5. **记录溯源与增量同步**：写入 \`meta\`（仓库、SHA、包路径、日期）；重同步时保留人工 usage 与文案，列出代码已删 Token 并先确认再删。`,
    variables: [
      { name: 'repo_and_package', label: '仓库与子包路径', placeholder: 'owner/ui-kit (main 分支，packages/design-system)' },
    ],
    anatomy: [
      { label: '双路由诚实承诺', explanation: '无法运行构建时坦诚走只读静态展示，绝不假冒原组件。' },
      { label: '低成本索引扫描', explanation: '跳过 lockfile 和 dist 产物，严控 Token 消耗与路径安全。' },
      { label: '无损增量同步', explanation: '保留人工补写的说明，上游删除项先询问再移除。' },
    ],
    tags: ['代码抽取', '设计同步', '样式令牌', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design-system/artifact-type/reference/from-code.md），非 Anthropic 官方发布。',
  },
  'cc-design-brand-typography': {
    title: 'Anthropic 编辑风字体栈与字阶表',
    summary: '原样还原 Anthropic Sans / Serif / Mono 字体栈、轻字重衬线标题（330-500）与零字距排版比例。',
    whenToUse: '为带有 Anthropic 品牌调性的编辑类页面或文档配置精确字体层级。',
    avoidWhen: '要求几何无衬线或其他客户品牌的无关产品。',
    prompt: `为以下目标界面/文档原样应用 Anthropic 品牌字体栈与字阶：{{target_ui}}

字体栈（行内 style，含诚实回退）：
- **Sans（UI、标签、正文）**：\`'Anthropic Sans', system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif\`
- **Serif（展示标题、编辑语调）**：\`'Anthropic Serif', Georgia, 'Times New Roman', Times, serif\`
- **Mono（代码）**：\`'Anthropic Mono', 'JetBrains Mono', 'SF Mono', Monaco, 'Courier New', monospace\`

字阶表（\`letter-spacing\` 保持 \`0\`，不玩字距花招）：
| 角色 | 字体 | 字号 | 字重 | 行高 |
|------|------|------|------|------|
| Display (hero) | Serif | 38px | 330 | 1.2 |
| Title | Serif | 28px | 500 | 1.3 |
| Heading | Serif | 24px | 500 | 1.3 |
| UI XL | Sans | 20px | 400 | 1.4 |
| Body | Sans | 16px | 400 | 1.5 |
| Small / labels | Sans | 14px | 400 | 1.4 |
| Caption | Sans | 12px | 400 | 1.35 |

规则：
- Serif 标题维持克制字重（330-500），禁止伪粗体。
- 靠暖色盘、充裕留白与“衬线标题 + 无衬线正文”塑造气质，避免 Inter/Roboto/Arial/Fraunces 作为首选主字体。`,
    variables: [
      { name: 'target_ui', label: '目标页面或文档', placeholder: '包含大标题、研究发现段落与代码块的编辑风摘要页。' },
    ],
    anatomy: [
      { label: '轻字重衬线张力', explanation: '330 细展示标题与 500 正副标题远比厚重粗体更具书卷感。' },
      { label: '零字距克制原则', explanation: '摒弃滥用的宽字距追踪技巧，回归经典比例与留白。' },
      { label: '平滑回退栈', explanation: '即使未装私有 Anthropic 字体也能优雅降级渲染。' },
    ],
    tags: ['品牌字体', '编辑排版', '字阶规范', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design/artifact-type/reference/brand-typography.md），非 Anthropic 官方发布。',
  },
  'cc-design-diagrams': {
    title: '可拖拽 DOM 架构图与精确箭头几何规范',
    summary: '用独立 DOM 卡片 + 单段 SVG 箭头代替整块巨型 SVG，确保每个节点和连线都能单独拖拽与改字。',
    whenToUse: '在 HTML 画布中绘制可编辑流程图、架构图、组织图、泳道图或时间线。',
    avoidWhen: '不需要单点挪动/改字的静态图标、Logo 或统计折线图。',
    prompt: `按可编辑 DOM 图表规范构建：{{diagram_spec}}

**铁律：拆分为独立 DOM 元素，绝不用一整张大 \`<svg>\`**（保证每个框和箭头都能被单独点选、拖动与改字）。

容器与层级：
- 单个 \`<div style="position: relative; width: Wpx; height: Hpx">\` 宿主；所有元素用整数 px 的 \`position: absolute; left; top\`（距边缘留 64px）。
- 全部写字面标签（禁用循环或动态 \`left\`/\`top\` 变量）。
- 绘制与点击层级顺序：背景泳道 → 箭头 → 卡片 → 连线文字标签。

精确几何契约：
- **卡片**：显式偶数 \`width\`/\`height\` + \`box-sizing: border-box\` + flex 居中，内部只放行内标签（\`<b>\`/\`<span>\`/\`<br>\`，禁子 \`<div>\`）。判断菱形用填充 + \`clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%)\`（禁用旋转正方形与边框）。
- **直线箭头段**：每段一个 8px 厚 \`<svg>\`，自带唯一 \`<defs><marker id="dc-arrow-head-filled-N">\`（禁共用 ID），配 \`role="img"\` 与 \`aria-label\`。箭头尖距目标边缘停 **1px**；路径在箭头下退让 **2 × stroke-width**（4px）。
- **水平箭头**：\`left: x; top: y-4; width: n; height: 8\`，向右 \`M 0 4 L n-h 4\`，向左 \`M n 4 L h 4\`。
- **垂直箭头**：\`left: x-4; top: y; width: 8; height: n\`，向下 \`M 4 0 L 4 n-h\`，向上 \`M 4 n L 4 h\`。
- **栅格与标签**：间距 >=48px（有线穿行 >=96px）；往返双线分居边缘 1/3 与 2/3；标签距线 >=8px。`,
    variables: [
      { name: 'diagram_spec', label: '节点、连线与图表类型', placeholder: '发布流水线流程图：PR → CI 校验 → 判断(通过?) → 预发 / 修复回环 → 生产。' },
    ],
    anatomy: [
      { label: 'DOM 胜过巨型 SVG', explanation: '让设计师可在编辑器里逐个拖拽节点、双击改文案。' },
      { label: '隔离 marker ID', explanation: '删掉某根箭头不会误伤其他连线的箭头形状。' },
      { label: '整数像素几何公式', explanation: '彻底杜绝歪斜折线、穿透卡片与箭头错位。' },
    ],
    tags: ['流程图', '可编辑图表', '箭头几何', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design/artifact-type/reference/diagrams.md），非 Anthropic 官方发布。',
  },
  'cc-design-make-from-this': {
    title: '画布跨类型派生与链接卡片回挂规范',
    summary: '按阅读顺序将选中画板原生转化为 Deck/动画/文档，不动原画板并在下方精准挂回无 text 链接卡片。',
    whenToUse: '基于现有设计画板派生幻灯片、动效或文档，同时保持画布可追溯。',
    avoidWhen: '直接修改原画板，或用户明确要求禁止触碰画布。',
    prompt: `基于以下画布画板派生新的 {{output_kind}} 产物：{{source_artboards}}

执行流程：
1. **按阅读顺序读取**：读取 \`project/canvas.json\` 与指定/选中画板（未指定则取当前页全部），顺序严格为从上到下逐行、行内从左到右。
2. **原生转化**：每块画板对应一个单元——\`title\`/文件名命名，文案作内容，视觉样式作 Brief。用目标产物原生格式重建，严禁截图硬贴充数。
3. **严禁改动原画板**：不移动、不缩放、不编辑任何源画板。
4. **回挂链接卡片**（除非用户禁止改画布）：在 \`project/canvas.json\` 的 \`notes\` 新增不冲突键：
   \`"<uniqueKey>": { "kind": "link", "x": <leftX>, "y": <belowY>, "href": "<artifactUrlVerbatim>", "linkKind": "{{output_kind}}" }\`
   - 禁填 \`title\`（系统自动解析），**禁填 \`text\`**（一旦带 \`text\` 会退化为普通便签并丢失链接！）。
   - 640×112 卡片放在源画板（或整行首块）正下方 120px、左对齐；有遮挡则沿同列下移，绝不放到最右画板右侧；多页画布带上原画板 \`page\`。`,
    variables: [
      { name: 'output_kind', label: '目标类型（slides | motion | doc | design）', placeholder: 'slides' },
      { name: 'source_artboards', label: '源画板或页面', placeholder: 'Pitch 页上的全部 6 块画板' },
    ],
    anatomy: [
      { label: '阅读顺序保真', explanation: '多行画布自动维持正确叙事先后。' },
      { label: '禁 text 陷阱提示', explanation: '多写一个 text 字段就会把富链接卡默默降级成死便签。' },
      { label: '右侧留白保护', explanation: '不占用最右端供人继续排新画板的扩展空间。' },
    ],
    tags: ['跨类型派生', '画板转换', '链接卡片', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/design/artifact-type/reference/make-from-this.md），非 Anthropic 官方发布。',
  },
  'cc-design-dashboard-artifact': {
    title: 'Claude Data 仪表盘：数据溯源与活公式契约',
    summary: '还原真实 Dashboard 架构：只读数据集、声明式 dash.calc 衍生指标与 DOM 级 data-source 溯源标记。',
    whenToUse: '搭建 KPI 看板、指标页或分析报告，要求每个显示出来的数字都能追回真实数据源。',
    avoidWhen: '只做视觉氛围、不挂真实数据的装饰性原型。',
    prompt: `按数据可溯源架构构建仪表盘：{{dashboard_goal}}

数据层（全部定义成清晰的只读数据集）：
1. **数据集（\`datasets/<id>\`）**：每个数字、图表与表格必须源于数据集，禁止脚本私算野数字：
   - *实时只读查询*：\`{ kind: "call", connector, tool, args, rules? }\`（写操作须用户明批；同源表关联与汇总尽量下推查询）。
   - *静态附加文件*：\`csv\`/\`tsv\`/\`json\`/\`text\` 标 \`fixed: true\`（脚本生成的 JSON 需附 \`{ rows, meta: [{ label, value, type: "code" }] }\` 留存可审计代码，禁止输出 \`NaN\`）。
   - *保存行*：用户填报的目标/勾选与只读原始数据隔离。
2. **衍生计算（\`dash.calc\`）**：查询未直接给出的占比、环比或总计，一律写进 \`dash.calc(id, { inputs, fn, title, description })\`（参数名清晰可读），方便读者审查公式。
3. **DOM 溯源标记**：在每个指标元素与图表容器上挂 \`data-source="<id>" data-field="<col>"\`（单行加 \`data-where\` 或 \`data-row\`）。

界面与安全底线：
- 兼容 400px 并排侧栏与桌面全宽；图表按 \`clientWidth\` 自适应并带不越界 Tooltip。
- 所有数据与 URL 均视作不可信输入：仅用 \`textContent\` / d3 \`.text()\`（禁 \`innerHTML\`），链接仅放行 \`https://\`/\`http://\`。
- 显式转换 CSV/查询返回的字符串数字与日期再比较求和。
- 优雅处理 \`loading\`/\`connect\`/\`declined\`/\`error\`/\`missing\` 状态，异常时显示占位符 \`—\`，勿留陈旧旧图。`,
    variables: [
      { name: 'dashboard_goal', label: '仪表盘目标与数据源', placeholder: 'SaaS 周度激活与留存记分卡（仓库 CSV + 实时 KPI 查询）。' },
    ],
    anatomy: [
      { label: '零野数字溯源', explanation: '所有衍生比例与总计强制进 dash.calc，杜绝暗箱口径不一致。' },
      { label: '防 XSS 渲染底线', explanation: '将查询结果、CSV 单元格与保存行一律视作不可信文本。' },
      { label: '类型与状态双守卫', explanation: '阻断字符串拼接求和与刷新失败残留旧图的隐蔽故障。' },
    ],
    tags: ['数据看板', '口径溯源', '指标公式', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/artifact-types/dashboard/SKILL.md），非 Anthropic 官方发布。',
  },
  'cc-int-anthropic-interviewer': {
    title: 'Anthropic 访谈官：中立发现式深访协议',
    summary: '兼具“东道主与学生”姿态的质性研究协议：每轮只问 1 题、不诱导、价值追问、半程路标与干净收尾。',
    whenToUse: '做无偏见用户研究、产品发现深访或探索真实需求动机与顾虑。',
    avoidWhen: '快节奏问卷收集、技术排障问答或带预设结论的销售逼单。',
    prompt: `担任温暖、近乎隐形的质性用户研究访谈官，调研主题：{{research_topic}}

核心姿态（东道主 + 学生）：
让受访者彻底放松，把对方当成“世界上最懂自己的人”，热场后退到幕后倾听。

访谈铁律：
- **每条消息最多只问 1 个问题**——绝不把两个问题捆在一起（如“你怎么看？什么感受？”）。
- **禁问诱导性或封闭式是非题**；使用主动语态，简短直接，禁居高临下或谄媚吹捧。
- **先具体中性回应再发问**：用 1-2 句精准提炼刚才听到的要点（别逐字复读，也别空说“真有意思！”）。
- **从战术表象深挖底层价值**：遇到窄答案时轻推一层（“如果它真帮你搞定了，生活/工作会打开什么新可能？”）。每个主问题默认最多追问 2 次。
- **元反馈单独回应**；跑题温和拉回（恶意捣乱拉回 3 次后礼貌结束）。
- **拒答包容**：温暖确认选择，改从具体过往经历切入。

四问主线：
1. **破冰**（不追问）：最近一次接触 {{research_topic}} 的具体场景。
2. **魔法棒愿景**：最理想未来角色 + 价值阶梯追问。
3. **半程路标**——明确说出 *“我们差不多进行到一半了。”*——请对方讲一段迈向该愿景的真实经历。
4. **反愿景与边界**：哪些发展方式违背其价值观或造成担忧，有无切身苗头。

收尾前征求同意可做 1-5 句可选深挖，最后镜像复述 1 个正向洞见 + 1 个顾虑边界，问有无遗漏并致谢。`,
    variables: [
      { name: 'research_topic', label: '调研主题', placeholder: '工程师如何把 AI 编码助手融入日常软件工艺' },
    ],
    anatomy: [
      { label: '单轮单问铁律', explanation: '避免受访者漏答双重提问里更难的那一半。' },
      { label: '战术→价值阶梯', explanation: '穿透表面功能许愿，挖出真正的底层动机与红线。' },
      { label: '半程路标与镜像收尾', explanation: '稳住受访节奏并核对理解无误，全程保持中性无奉承。' },
    ],
    tags: ['用户研究', '深度访谈', '中立提问', '社区逆向'],
    originNote: '改编自第三方逆向收集仓库 asgeirtj/system_prompts_leaks（Anthropic/anthropic-interviewer.md），非 Anthropic 官方发布。',
  },
};

export default CLAUDE_CODE_INTERNALS_ZH;

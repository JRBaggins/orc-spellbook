// Simplified Chinese localization overlays for the Prompt Atlas built-in catalog.
// Isolated localization resource per project language policy.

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
      label: 'Claude Code 官方文档',
      shortLabel: 'Claude 官方',
      description: 'Anthropic 官方 Prompt 工程与 Claude Code 工作流最佳实践。',
    },
    'openai-docs': {
      label: 'OpenAI & Codex 官方',
      shortLabel: 'OpenAI 官方',
      description: 'OpenAI 官方提示词指南及 Codex CLI 内置系统提示词模式。',
    },
    'claude-code-internals': {
      label: 'CC 源码与模型逆向',
      shortLabel: 'CC 源码',
      description: '源自 Claude Code 源码架构及不同模型族行为配重经验。',
    },
    'x-viral': {
      label: 'X 社区高赞实践',
      shortLabel: 'X 爆款',
      description: 'X 工程社区高频传播的推理、排障、红队与减负提示词。',
    },
    matt: {
      label: 'Matt Pocock & Shumer',
      shortLabel: 'Matt',
      description: 'Matt Pocock 工程技能链与 Matt Shumer Gauntlet Loop 盲审环。',
    },
    poteto: {
      label: 'Poteto 土豆姐 (@poteto)',
      shortLabel: '土豆姐',
      description: 'Lauren Tan (pstack) 极简证据流、反小作文与自动视觉验收。',
    },
    'thought-leaders': {
      label: 'Tibo · Karpathy · Thariq · Oddy',
      shortLabel: '大神合集',
      description: 'Tibo、Karpathy、Thariq 与 Viktor Oddy 的代表性提示词范式。',
    },
    'li-jigang': {
      label: '李继刚 (Lisp 风格)',
      shortLabel: '李继刚',
      description: '以 Lisp 函数式结构包裹人文洞察、隐喻与说人话表达的经典范式。',
    },
    custom: {
      label: '自定义与导入包',
      shortLabel: '自定义',
      description: '用户自建模板以及外部 JSON 持续更新的提示词包。',
    },
  },
  prompts: {
    'cc-docs-outcome-verify': {
      title: '结果导向 + 可执行验证闭环',
      summary: '只描述目标结果并提供可执行检查命令，避免逐行指定实现步骤。',
      whenToUse: '日常功能开发或修 Bug，且仓库已有测试、构建或 Lint 命令。',
      avoidWhen: '需求仍然模糊，需要先对齐边界和方案。',
      prompt: `目标：
{{outcome}}

仅靠仓库代码看不到的隐藏约束：
{{hidden_context}}

验收门禁（全部通过前不要结束）：
{{verify_command}}

不要预先假设冗余重构步骤。先阅读仓库确认现有约定，采用最小干净方案实现，运行上方验收命令并修复由你引入的失败，最后附带真实命令输出说明结果。`,
      variables: {
        outcome: { label: '期望结果', placeholder: '为 /api/search 增加单 IP 60次/分钟限流，超限返回 HTTP 429。' },
        hidden_context: { label: '隐藏约束', placeholder: '单节点部署在 Nginx 后；保持现有 X-Request-Id 响应头。' },
        verify_command: { label: '验证命令', placeholder: 'npm test -- search-rate-limit && npm run lint' },
      },
      anatomy: [
        { label: '结果优先于步骤', explanation: '让 Agent 自行探测真实代码约定，避免手把手指令与现状冲突。' },
        { label: '补充隐藏上下文', explanation: '注入部署架构、安全红线等代码文件里读不到的关键背景。' },
        { label: '可执行验证门禁', explanation: '用确定性 pass/fail 阻止模型“看起来完成了”就提前停下。' },
      ],
      originNote: '提炼自 Anthropic Claude Code 官方提示词最佳实践。',
      tags: ['结果导向', '验证闭环', '官方'],
    },
    'cc-docs-explore-plan-implement': {
      title: '探索 → 规划 → 实现 → 验证四步法',
      summary: '将只读探索、方案审批与编码修改硬隔离，防止大任务跑偏。',
      whenToUse: '多文件改动、陌生仓库或高风险迁移任务。',
      avoidWhen: '单行错别字或极小的单函数修改。',
      prompt: `任务：{{task}}

严格按以下 4 阶段执行，在我批准阶段 2 之前禁止修改任何文件：

阶段 1 — 只读探索：
阅读相关文件、梳理调用链，找出已有辅助函数、关键不变量和测试。引用精确文件路径。

阶段 2 — 最小方案：
列出待修改文件及原因、边界异常情况、精确验收命令。在此停下等待我确认。

阶段 3 — 精准实现（批准后）：
严格按方案修改，不做无关清理。

阶段 4 — 实证验收：
运行 {{verify_command}}，贴出真实输出与剩余风险。`,
      variables: {
        task: { label: '任务描述', placeholder: '将会话存储从本地 JSON 迁移到 SQLite WAL 模式。' },
        verify_command: { label: '验证命令', placeholder: 'node --test tests/*.test.mjs' },
      },
      anatomy: [
        { label: '只读围栏', explanation: '阻止 Agent 还没读懂系统就急着动手改错方向。' },
        { label: '人工审批检查点', explanation: '把架构决策权留在人手里，把阅读负担交给 Agent。' },
        { label: '精确文件引用', explanation: '逼迫方案建立在真实阅读过的代码之上。' },
      ],
      originNote: '源自 Anthropic 官方推荐的 Explore-Plan-Code-Commit 工作流。',
      tags: ['规划模式', '四步法', '官方'],
    },
    'cc-docs-xml-few-shot': {
      title: 'XML 分隔上下文 + Few-Shot 示例',
      summary: '用 XML 标签清晰分隔指令、数据与示例，作为结构化引导减少歧义。',
      whenToUse: '结构化转换、信息抽取、评估打分或强格式输出场景。',
      avoidWhen: '开放式头脑风暴，过死模板会限制发散思考。',
      prompt: `<context>
{{context}}
</context>

<instructions>
{{instructions}}
</instructions>

<constraints>
- 严格遵循 <examples> 的输出结构。
- 所有结论必须来自 <context>；信息不足时直接写“insufficient data”。
- {{extra_constraint}}
</constraints>

<examples>
<example>
<input>{{example_input_1}}</input>
<output>{{example_output_1}}</output>
</example>
<example>
<input>{{example_input_2}}</input>
<output>{{example_output_2}}</output>
</example>
</examples>

<task>
{{actual_input}}
</task>`,
      variables: {
        context: { label: '背景上下文', placeholder: '接口 Schema、日志或原始文档。' },
        instructions: { label: '核心指令', placeholder: '将每条告警日志按严重度与根因组件分类。' },
        extra_constraint: { label: '额外约束', placeholder: '仅输出合法 JSON，不带多余解释文字。' },
        example_input_1: { label: '示例 1 输入', placeholder: '502 Bad Gateway from upstream auth-svc' },
        example_output_1: { label: '示例 1 输出', placeholder: '{"severity":"high","component":"auth-svc"}' },
        example_input_2: { label: '示例 2 输入', placeholder: 'Deprecated header X-Legacy ignored' },
        example_output_2: { label: '示例 2 输出', placeholder: '{"severity":"low","component":"gateway"}' },
        actual_input: { label: '真实输入', placeholder: '粘贴待处理数据...' },
      },
      anatomy: [
        { label: 'XML 结构引导', explanation: '帮助清晰区分指令与数据；注意：直接拼接变量时 XML 标签只是结构引导，并非防提示词注入的安全边界。' },
        { label: '多样化示例', explanation: '2-3 组示例对格式与边界的锁定效果远胜长篇规则文字。' },
        { label: '安全拒答出口', explanation: '明确允许“信息不足”，显著降低脑补幻觉。' },
      ],
      originNote: 'Anthropic 官方平台文档：XML 标签与多示例提示。',
      tags: ['XML', '示例学习', '结构化'],
    },
    'cc-docs-positive-framing-effort': {
      title: '正向表达 + 推理强度校准',
      summary: '将脆弱的“不要做 X”改写为清晰的正向目标行为，并匹配任务推理档位。',
      whenToUse: '模型反复无视“别用 Markdown/别啰嗦”，或简单任务思考过度浪费时间。',
      avoidWhen: '必须硬性禁止的安全红线规则。',
      prompt: `请用正向、字面清晰的表述改写并执行以下需求，并匹配推理强度。

推理档位：{{effort_tier}}
（low = 快速直接处理，medium = 常规工程，high = 深度架构权衡）

期望输出形态（直接写“要怎么做”）：
{{positive_contract}}

原始草稿：
{{draft_prompt}}

输出前自检：
1. 是否已将“不要 X”全部转化为具体的正向行为描述。
2. 推理深度是否匹配 {{effort_tier}}，无冗余铺垫。`,
      variables: {
        effort_tier: { label: '推理档位', placeholder: 'medium', defaultValue: 'medium' },
        positive_contract: { label: '正向格式契约', placeholder: '用流畅段落表达，仅代码标识符使用行内反引号。' },
        draft_prompt: { label: '原始草稿', placeholder: '解释这个模块，不要用列表，不要太长。' },
      },
      anatomy: [
        { label: '正向牵引', explanation: '模型对“要做成什么样”的遵循度远高于长串负面清单。' },
        { label: '档位校准', explanation: '让 Token 与思考时间严格匹配任务复杂度。' },
        { label: '交付前自检', explanation: '确保格式规则落在最终正文里。' },
      ],
      originNote: '源自 Anthropic 官方文档“告诉 Claude 做什么而非不要做什么”。',
      tags: ['正向表达', '推理强度'],
    },
    'cc-docs-claude-md-blueprint': {
      title: '精简 CLAUDE.md 上下文卫生蓝图',
      summary: '控制在 60 行以内的仓库指令文件，只保留命令、架构边界与隐藏不变量。',
      whenToUse: '初始化或瘦身项目 CLAUDE.md / AGENTS.md，提升每轮信噪比。',
      avoidWhen: '把教程、长篇背景或 ESLint 已能检查的规则塞进指令文件。',
      prompt: `检查当前仓库，起草一份精简 CLAUDE.md（目标 60 行以内），只写 Agent 单看一个文件猜不到的信息：

1. **常用命令**：精确的构建、单测、全量测试与 Lint/类型检查命令。
2. **架构脉络**：3-6 行点明核心入口与数据流边界。
3. **非显而易见的不变量**：违反就会埋雷的约束（缓存边界、IPC 上限、鉴权、迁移）。
4. **约定差异**：仅保留与语言默认不同、且未被 Linter 自动强制的规则。

跳过空洞建议（如“代码要整洁”），每条规则附带对应文件依据。`,
      anatomy: [
        { label: '60 行预算上限', explanation: '防止指令稀释并节省每一轮的固定输入 Token。' },
        { label: '只留不可猜测事实', explanation: '把上下文预算集中在精确命令与真正会踩雷的不变量上。' },
        { label: '依据溯源', explanation: '确保每条规则贴合当前仓库而非模板空话。' },
      ],
      originNote: '符合 Anthropic 官方 CLAUDE.md 记忆与上下文卫生文档。',
      tags: ['上下文卫生', '仓库指令'],
    },
    'oai-docs-instructions-first-cache': {
      title: '指令前置 + 缓存最优分隔布局',
      summary: '静态指令与输出契约严格置顶，动态输入置于分隔符后以最大化 Prefix Cache 命中。',
      whenToUse: '构建 Agent 系统提示词、批处理评估或高频复用同一规则前缀的调用。',
      avoidWhen: '偶发的一次性短提问。',
      prompt: `### 指令（静态区——跨轮保持字节一致以命中前缀缓存）
{{static_instructions}}

### 输出契约
{{output_contract}}

### 约束
- 严格基于下方分隔符内的动态输入作答。
- 缺少依据时明确标注缺失，禁止猜测。

### 动态上下文
"""
{{dynamic_context}}
"""

### 当前请求
{{user_request}}`,
      variables: {
        static_instructions: { label: '静态指令', placeholder: '你是一个确定性的发布说明生成器。' },
        output_contract: { label: '输出契约', placeholder: 'Markdown 分节：Breaking、Added、Fixed，每条一行。' },
        dynamic_context: { label: '动态上下文', placeholder: '粘贴 git log 或 JSON 输入。' },
        user_request: { label: '具体请求', placeholder: '为外部开发者总结 v1.4.0 变更。' },
      },
      anatomy: [
        { label: '静态前缀置顶', explanation: '显著提升多轮 Agent 循环的自动缓存命中率。' },
        { label: '指令先于上下文', explanation: '在推理与 Codex 系模型上零样本遵循度更高。' },
        { label: '三引号边界', explanation: '清晰隔离不可信动态内容与系统规则。' },
      ],
      originNote: '源自 OpenAI 官方提示词工程与 Prompt Caching 指南。',
      tags: ['缓存优化', '分隔符', '官方'],
    },
    'oai-docs-autonomous-3-strike': {
      title: '自主根因修复 + 三振熔断护栏',
      summary: '允许 Agent 深度自主排障，但同一检查连续失败 3 次即强制暂停汇报诊断状态。',
      whenToUse: '长时间自主重构、偶发测试修复或无人值守 CI 修复任务。',
      avoidWhen: '需要频繁交互确认方向的探索性原型。',
      prompt: `目标：{{objective}}

自主执行规则：
1. 彻底解决根因；禁止打临时补丁、屏蔽检查或跳过测试。
2. 换策略前先读日志和现状；禁止盲目重复执行同一条失败命令。
3. **三振熔断规则**：同一测试或构建连续 3 次不同假设修复仍失败时，立刻暂停并汇报：
   - 失败摘要（精确报错片段）
   - 已验证的 3 个假设及失败原因
   - 下一步推荐排查动作
4. 仅在 {{verify_command}} 退出码为 0 后结束任务。`,
      variables: {
        objective: { label: '任务目标', placeholder: '修复 CI 上偶发失败的 WebSocket 重连测试。' },
        verify_command: { label: '验证命令', placeholder: 'npm test -- ws-reconnect' },
      },
      anatomy: [
        { label: '根因硬约束', explanation: '封堵放宽超时、skip 测试、静默吞错等偷懒手段。' },
        { label: '三振熔断器', explanation: '防止卡死环境时无限空转烧 Token。' },
        { label: '结构化交接报告', explanation: '暂停时直接给出高信噪比排查进展。' },
      ],
      originNote: '提炼自 OpenAI Codex 长程自主执行指南。',
      tags: ['自主执行', '三振熔断', '排障'],
    },
    'oai-codex-findings-review': {
      title: 'Codex 问题优先分级 Review',
      summary: '源自 Codex CLI 核心系统提示词：Bug/安全/回归优先，按严重度降序输出并带 file:line。',
      whenToUse: '审查 PR、Diff、插件实现或发布前的安全与质量门禁。',
      avoidWhen: '希望 Agent 直接改代码而不是只读审查。',
      prompt: `以只读模式审查 {{target}}，禁止修改任何文件。

重点排查：
1. Bug 与逻辑正确性缺陷
2. 安全漏洞与边界失守
3. 行为回归风险
4. 关键路径缺失的测试

输出规则：
- 直接从 Findings 开始，按严重度排序（P0 / P1 / P2 / P3）。
- 每条必须包含精确 \`file:line\`、具体触发场景和最小修复方向。
- 随后列出 Open Questions / Assumptions。
- 总体摘要压缩放在最后作为次要信息。
- 若无问题明确说明，并补充残余风险或测试缺口。
- 末尾输出唯一结论：\`VERDICT: PASS\`（无 P0 / P1 / 真实 P2 缺陷）或 \`VERDICT: FAIL\`。`,
      variables: {
        target: { label: '审查对象', placeholder: '当前未提交的 git diff' },
      },
      anatomy: [
        { label: '问题置顶排序', explanation: '杜绝客套摘要掩盖真正的严重缺陷。' },
        { label: '触发场景举证', explanation: '要求证明缺陷真实存在，过滤空泛风格挑刺。' },
        { label: '二值闸门结论', explanation: '方便接入自动化迭代或 Astra 评审闭环。' },
      ],
      originNote: '直接改编自本地 codex-rs/core/gpt-5.2-codex_prompt.md 的 Review 约定。',
      tags: ['代码审查', '严重度', '问题优先'],
    },
    'oai-docs-structured-schema': {
      title: '严格 JSON Schema 输出契约',
      summary: '锁定下游可安全解析的 JSON 结构，明确 null 语义和失败返回格式。',
      whenToUse: '工具输出、分类流水线、ETL 抽取或需要稳定解析的接口场景。',
      avoidWhen: '面向人类阅读的方案讨论或文章写作。',
      prompt: `分析输入内容，仅返回一个符合以下 Schema 的合法 JSON 对象：

\`\`\`json
{{json_schema}}
\`\`\`

规则：
- JSON 前后禁止输出任何解释性文字。
- 未知或缺失字段必须填 \`null\`，禁止脑补占位符。
- 枚举字段严格限制在给定值内。
- 若输入不满足前置条件，返回 \`{ "ok": false, "error": "<具体原因>" }\`。

输入：
"""
{{input_payload}}
"""`,
      variables: {
        json_schema: { label: '目标 JSON Schema', placeholder: '{ "summary": "string", "risk": "low|medium|high", "files": ["string"] }' },
        input_payload: { label: '输入内容', placeholder: '粘贴原始文本或 Diff...' },
      },
      anatomy: [
        { label: '显式 null 规则', explanation: '消除 “TBD”“N/A” 等破坏下游程序的伪造值。' },
        { label: '结构化错误通道', explanation: '输入异常时也能稳定解析，避免直接抛 JSON.parse 错误。' },
        { label: '零包裹文本', explanation: '杜绝尾部寒暄破坏严格解析器。' },
      ],
      originNote: '基于 OpenAI 结构化输出与工具调用文档。',
      tags: ['结构化', '确定性', 'JSON'],
    },
    'oai-codex-dirty-worktree-frontend': {
      title: '脏工作树保护 + 反 AI-Slop 前端指令',
      summary: '保护未提交的用户改动，同时打破前端界面千篇一律的紫白模板味。',
      whenToUse: '在已有未提交修改的活跃仓库里开发或打磨前端界面。',
      avoidWhen: '无 UI 的纯后端脚本任务。',
      prompt: `任务：{{ui_task}}

工作树安全规则：
- 默认工作树可能是脏的，禁止回滚、格式化或丢弃非你修改的内容。
- 若目标文件存在意外外部改动，先暂停并向我确认。
- 禁止执行破坏性 Git 命令（\`git reset --hard\`、\`git checkout --\`）。

前端质感方向（拒绝 AI-Slop）：
- 明确视觉方向并使用 CSS 变量定义体系（不无故套用紫白默认模板）。
- 注重字体层级、留白节奏与数字 \`tabular-nums\` 对齐。
- 用细线边框、分层表面和克制动效建立质感；在已有设计系统中保持一致。
- 同时验证 420px 窄侧栏与 1400px 桌面端无横向溢出。`,
      variables: {
        ui_task: { label: 'UI 任务', placeholder: '设计提示词库的筛选栏与设置抽屉。' },
      },
      anatomy: [
        { label: '脏工作树保护', explanation: '源自 Codex 核心提示词，避免多 Agent 或人机并行时误删改动。' },
        { label: '反套路审美基准', explanation: '把模型从平庸默认组件拉向有意图的排版与材质设计。' },
        { label: '双视口校验', explanation: '在 Orca 窄侧栏和宽标签页同时防溢出。' },
      ],
      originNote: '提炼自本地 codex-rs/core/gpt-5.2-codex_prompt.md 编辑与前端规范。',
      tags: ['前端质感', '工作树安全', '反模板'],
    },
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
      variables: {
        prompt_builder_file: { label: '提示词构建文件', placeholder: 'src/constants/prompts.ts' },
      },
      anatomy: [
        { label: '防止 2^N 碎片化', explanation: '还原 Claude Code PR #24490/#24171 踩坑：边界前每多一个布尔分支，缓存前缀变体翻倍。' },
        { label: '动静硬切分', explanation: '避免日期、会话 ID 或 MCP 变动污染跨组织全局缓存。' },
        { label: '最小迁移补丁', explanation: '不改提示词语义即可显著降本提速。' },
      ],
      originNote: '源自本地 claude-code-sourcemap/restored-src/src/constants/prompts.ts。',
      tags: ['缓存边界', '源码逆向', '降本'],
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
      variables: {
        original_request: { label: '原始需求', placeholder: '增加带重放窗口保护的签名 Webhook 校验。' },
        changed_files: { label: '变更文件清单', placeholder: 'src/webhooks/verify.ts, tests/verify.test.ts' },
      },
      anatomy: [
        { label: '隔离前序结论', explanation: '不把旧测试结果喂给验收者，消除确认偏误。' },
        { label: '强制命令证据', explanation: '杜绝没有运行证明的空口 PASS。' },
        { label: '调用方抽检契约', explanation: '复刻 Claude Code hive evidence 机制，闭合元信任链。' },
      ],
      originNote: '源自 claude-code-sourcemap prompts.ts 中的 VERIFICATION_AGENT 契约。',
      tags: ['对抗验收', '独立审查', '硬证据'],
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
      variables: {
        model_tier: { label: '目标模型层级', placeholder: 'Opus 4.6 / Sonnet 4.6 / Haiku 4.5 / Capybara', defaultValue: 'Opus 4.6' },
        task: { label: '执行任务', placeholder: '为 API 客户端增加指数退避重试。' },
      },
      anatomy: [
        { label: '按成本匹配层级', explanation: '避免杀鸡用 Opus 牛刀，也避免给 Haiku 甩模糊史诗需求。' },
        { label: 'Capybara v8 实测配重', explanation: '还原 Anthropic 内部 PR #24302 的少注释、敢纠偏与反虚报护栏。' },
        { label: '平衡行动偏好', explanation: '对冲 Claude Code 系统提示词自带的“仓促动手倾向”。' },
      ],
      originNote: '源自 claude-code-sourcemap prompts.ts 中 @[MODEL LAUNCH] / Capybara v8 配重与逆向对比。',
      tags: ['多模型配重', '逆向', '反虚报'],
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
      variables: {
        scope: { label: '操作范围', placeholder: '数据库迁移与发布脚本更新' },
      },
      anatomy: [
        { label: '二分法免打扰', explanation: '既防误删事故，也避免对 harmless 本地操作天天弹窗打断。' },
        { label: '范围绑定授权', explanation: '防止“允许 push 一次”被误解读为以后都能随便 push。' },
        { label: '禁捷径护栏', explanation: '明确封堵绕过 hook 和盲删锁文件的危险反射。' },
      ],
      originNote: '改编自 claude-code-sourcemap prompts.ts 的 getActionsSection()。',
      tags: ['安全闸门', '爆炸半径'],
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
      variables: {
        style: { label: '输出风格（cold-reader | terse）', placeholder: 'terse', defaultValue: 'terse' },
        topic: { label: '主题', placeholder: '解释升级 Vite 后构建失败的原因。' },
      },
      anatomy: [
        { label: '还原内部双模式', explanation: '对应 Claude Code getOutputEfficiencySection() 的真实内外切换逻辑。' },
        { label: '线性阅读原则', explanation: '减少回看理解成本，第一遍就读懂。' },
        { label: '表格克制', explanation: '不在表格格子里硬塞大段推理解释。' },
      ],
      originNote: '改编自 claude-code-sourcemap prompts.ts 的输出效率章节。',
      tags: ['输出风格', '精简沟通'],
    },
    'x-viral-steelman-redteam': {
      title: '第一性原理钢人论证 + 红队毒打',
      summary: '打破模型奉承讨好：先钢人化理解你的方案，再无情拆解致命假设与故障点。',
      whenToUse: '投入几周开发前，压测架构方案、技术选型或产品 RFC。',
      avoidWhen: '已经定稿的小需求实施。',
      prompt: `从第一性原理犀利审查以下方案，禁止讨好或和稀泥。

方案：
{{proposal}}

用 4 个紧凑章节输出：
1. **钢人化复述**：用 2 句话说出这个方案最强的合理性（证明你真懂了）。
2. **隐藏前提**：列出 3 个一旦为假就会崩塌的核心假设。
3. **红队故障推演**：10 倍流量或恶意输入下，最真实的 3 种翻车路径。
4. **更简替代方案**：有没有 20% 工作量拿 80% 收益的极简替代？`,
      variables: {
        proposal: { label: '待审方案', placeholder: '在 3 个服务间引入 Redis Pub/Sub 事件总线。' },
      },
      anatomy: [
        { label: '先钢人后拆台', explanation: '防止模型误解你的本意对着稻草人开火。' },
        { label: '反奉承指令', explanation: '显式打断 LLM 对用户的顺从偏好。' },
        { label: '80/20 极简对比', explanation: '在写代码前就暴露过早分布式复杂性。' },
      ],
      originNote: '浓缩自 X 工程社区高频传播的第一性原理架构批评模板。',
      tags: ['红队审查', '第一性原理', '反讨好'],
    },
    'x-viral-codebase-cartographer': {
      title: '端到端执行链仓库测绘图',
      summary: '拒绝无意义的目录树倾倒，通过追踪一条真实主流程快速吃透陌生仓库。',
      whenToUse: '进入新仓库、接手老服务或研究开源项目的前 10 分钟。',
      avoidWhen: '你已经知道要改哪个具体文件哪一行。',
      prompt: `通过追踪一条真实端到端流程测绘当前仓库：{{flow_name}}。

不要贴空泛的目录树，直接输出：
1. **入口 → 出口调用链**：逐步列出精确 \`file:line\` 以及每一步的数据状态变化。
2. **核心数据结构**：全项目围绕的 3-5 个关键类型或表结构。
3. **复杂度雷区**：最容易踩坑、副作用或隐藏不变量最集中的 3 个文件。
4. **最快安全验证回路**：跑哪一条命令能验证这条链路改动无误。`,
      variables: {
        flow_name: { label: '待追踪主流程', placeholder: '用户登录到 Token 刷新完整链路' },
      },
      anatomy: [
        { label: '真实执行链', explanation: '比过时的 README 更能反映系统真实运行方式。' },
        { label: '数据结构引力', explanation: '抓牢 3-5 个核心对象就能看懂 80% 代码。' },
        { label: '提前标雷', explanation: '动手前就摸清危险区域。' },
      ],
      originNote: '综合 X 社区高效接手遗留仓库的提示词实践。',
      tags: ['代码库测绘', '调用链'],
    },
    'x-viral-slop-stripper': {
      title: 'AI 冗余代码与过度工程清道夫',
      summary: '精准清理 AI 生成代码中的无用包装层、不可能分支防御和啰嗦注释。',
      whenToUse: '快速 Vibe Coding 之后、提 PR 之前做一轮减法提纯。',
      avoidWhen: '系统边界校验或合规审计必须保留的日志。',
      prompt: `审查 {{target}}，在不改变外部行为的前提下无情清除 AI 冗余与过度工程。

重点清理（仅限可证明安全处）：
1. 仅用一次的包装函数、透传类、为未来幻想预留的工厂抽象。
2. 信任内部路径里的多余 try/catch、静默兜底与重复参数校验。
3. 复述代码字面意思的废话注释。
4. 零调用方的死开关、无用导出或历史兼容垫片。

修改前先列出每项删减及预计节省行数；修改后跑 {{verify_command}} 并汇报净删减行数。`,
      variables: {
        target: { label: '目标文件或 Diff', placeholder: 'git diff main...HEAD' },
        verify_command: { label: '测试命令', placeholder: 'npm test' },
      },
      anatomy: [
        { label: '保行为门禁', explanation: '强制通过测试兜底，避免误删真实边界处理。' },
        { label: '具象反模式清单', explanation: '比模糊的“帮我简化一下”精准十倍。' },
        { label: '净删行数指标', explanation: '将成功锚定在减法而非横向改写。' },
      ],
      originNote: '源自 X 社区爆火的 AI 编码后 Diff 提纯提示词。',
      tags: ['代码减负', '反过度工程'],
    },
    'x-viral-5-whys-forensic': {
      title: '5-Whys 法医级根因排障',
      summary: '把已观测事实与猜测硬分开，用可证伪测试与五问法挖出根因前不准乱改。',
      whenToUse: '偶发 Bug、线上故障、竞态条件或诡异回归。',
      avoidWhen: '报错行号明确的低级语法错误。',
      prompt: `以法医方式排查以下问题。在根因被证明前禁止给出补丁。

现象/报错：
{{symptom}}

按顺序执行：
1. **事实 vs 假设**：将直接观测证据与主观猜测分开。
2. **前 3 高概率假设**：给出机制与能最快证伪它的检查手段。
3. **取证排查**：读代码/跑诊断逐一排除假设。
4. **5-Whys 链条**：从表面现象一直追问到结构性根因。
5. **最小修复 + 回归测试**：仅此时给出最小修复，并补一条修前必红、修后必绿的测试。`,
      variables: {
        symptom: { label: '故障现象 / 日志', placeholder: '粘贴报错堆栈、失败测试输出或异常状态...' },
      },
      anatomy: [
        { label: '证伪优先', explanation: '避免盯死第一个看似合理的猜测打歪补丁。' },
        { label: '先红后绿回归测', explanation: '确保测试真正锁死了修复。' },
        { label: '结构化五问', explanation: '把临时救火变成长期防复发。' },
      ],
      originNote: '综合 X 工程社区高频排障模板。',
      tags: ['根因排障', '五问法'],
    },
    'x-viral-council-tradeoffs': {
      title: '四席位技术委员会权衡评审',
      summary: '用 4 个冲突视角审视重大取舍，并强制收口为一条明确决议与复盘触发条件。',
      whenToUse: '自建 vs 采购、数据库选型、架构迁移或产品边界僵局。',
      avoidWhen: '有唯一客观答案的事实性查询。',
      prompt: `组建 4 席位技术委员会评估此决策：

决策项：
{{decision}}

约束条件：
{{constraints}}

每个席位输出 3 条干货要点：
- **务实交付派**：最快上线验证用户价值、维护成本最低的路径。
- **系统架构派**：长期不变量、扩展悬崖与回滚可逆性。
- **安全与 SRE**：故障爆炸半径、可观测性与被滥用面。
- **唱反调怀疑派**：为什么当前所有选项可能都在解错问题。

最后收口输出**唯一建议**：明确选型、决定性标准，以及未来触发重新评估的具体阈值。`,
      variables: {
        decision: { label: '待评估决策', placeholder: '本地优先同步后端选用 SQLite 还是 Postgres' },
        constraints: { label: '核心约束', placeholder: '2 人团队，3 周上线，初期单区域' },
      },
      anatomy: [
        { label: '冲突视角对撞', explanation: '逼出单一回答容易抹平的真实权衡。' },
        { label: '重评触发阈值', explanation: '把模糊焦虑变成量化指标（如并发写入 > 100）。' },
        { label: '禁止和稀泥', explanation: '必须收口唯一推荐，终结“看情况”。' },
      ],
      originNote: '提炼自 X 社区多角色委员会评估提示词。',
      tags: ['技术选型', '权衡矩阵'],
    },
    'matt-pocock-grill-me': {
      title: 'Matt Pocock /grill-me 决策树拷问',
      summary: '顺着设计决策树逐层追问依赖关系，能读代码查到的绝不问你，直到达成彻底共识。',
      whenToUse: '动笔写规格或开发任何有隐藏决策的复杂需求之前。',
      avoidWhen: '需求细节已经全部敲定的小工单。',
      prompt: `围绕这个计划的每个角落无情拷问我，直到我们达成彻底共识。

想法 / 计划：
{{plan}}

规则：
- 沿着设计决策树逐枝推进，依次敲定前后依赖的决策。
- 每轮最多问 2-3 个犀利问题，并标出你推荐的默认选项。
- 凡是能通过探索代码库得到答案的问题，自己去读代码，不要问我。
- 现在禁止写任何实现代码。
- 所有分支敲定后，汇总成一份紧凑的已确认规格清单。`,
      variables: {
        plan: { label: '初步想法或计划', placeholder: '为插件增加支持版本固定与离线缓存的团队共享提示词包。' },
      },
      anatomy: [
        { label: '决策树逐层推进', explanation: '先锁上游架构分叉，不在下游枝节浪费问题。' },
        { label: '代码库优先', explanation: '阻止模型懒惰地反问仓库里本来就有的事实。' },
        { label: '附推荐默认值', explanation: '大幅降低人脑决策负担，可秒确认或秒推翻。' },
      ],
      originNote: '源自 Matt Pocock 开源 mattpocock-skills 中的爆款 /grill-me。',
      tags: ['决策拷问', '对齐', 'grill-me'],
    },
    'matt-pocock-spec-tracer-tickets': {
      title: 'Matt Pocock 规格 → 曳光弹垂直工单',
      summary: '先沉淀精简 Spec，再按端到端“曳光弹”垂直切片拆解成可并行 worktree 工单。',
      whenToUse: '把中大型功能拆成低冲突、可独立交付验收的 PR 或并行子任务。',
      avoidWhen: '单个提交就能搞定的小修补。',
      prompt: `将此目标转化为紧凑工程规格与垂直“曳光弹”工单。

目标：
{{goal}}

第一部分 — 规格（无废话）：
- 问题定义与明确非目标
- 数据/接口契约
- 边界与失败处理
- 验收计划

第二部分 — 垂直曳光弹工单：
按端到端垂直切分（每张工单贯通 schema → 逻辑 → UI/API → 测试），禁止按前后端水平层切片。
每张工单输出：
- 标题与独立可运行产物
- 涉及文件（尽量互不重叠以便 worktree 并行）
- 前置依赖
- 验收检查命令`,
      variables: {
        goal: { label: '已对齐的目标或纪要', placeholder: '粘贴 /grill-me 确认后的关键决策...' },
      },
      anatomy: [
        { label: '垂直曳光弹切片', explanation: '第一张工单就跑通端到端链路，尽早暴露集成风险。' },
        { label: '明确非目标', explanation: '死死锁住范围防需求蔓延。' },
        { label: '文件低重叠', explanation: '天然适配 Orca 多 worktree 并行推进。' },
      ],
      originNote: '源自 Matt Pocock 的 Spec → Tracer-Bullet Tickets 工程主干流程。',
      tags: ['规格拆分', '曳光弹', '并行'],
    },
    'matt-pocock-strict-tdd': {
      title: 'Matt Pocock 严格红-绿-重构 TDD',
      summary: '每次只写一条面向公开接口的失败测试，先贴红灯再写最小代码变绿，逐个推进。',
      whenToUse: '核心业务逻辑、解析器、校验器、计费或易回归的 Bug 修复。',
      avoidWhen: '选择器尚未稳定的快速视觉排版实验。',
      prompt: `严格按 TDD（红 → 绿 → 重构）实现 {{feature}}。

规则：
1. 先列出核心行为用例（主路径 + 关键边界）。
2. 每次只写 **1 条** 面向公开接口的失败测试（不绑内部私有实现）。
3. 运行 {{test_command}} 并贴出 **RED 失败输出**。
4. 只写让该测试变 **GREEN** 的最少代码，重跑并贴通过输出。
5. 仅在重复影响清晰度时重构，确保保持全绿。
6. 循环下一个用例；严禁一次性堆满所有测试或先写完全部实现。`,
      variables: {
        feature: { label: '功能或修复', placeholder: '解析 {{var}} 模板占位符并报告未填项。' },
        test_command: { label: '单测命令', placeholder: 'node --test tests/templates.test.mjs' },
      },
      anatomy: [
        { label: '单条推进', explanation: '防止脱离真实反馈写出脆弱的大堆 mock 测试。' },
        { label: '测公开契约', explanation: '允许内部安心重构而不炸测试。' },
        { label: '必贴红灯输出', explanation: '证明测试真能捕获缺失行为，不是假通过。' },
      ],
      originNote: '源自 Matt Pocock 的 /tdd 工程护栏技能。',
      tags: ['测试驱动', '红绿重构'],
    },
    'matt-shumer-gauntlet-loop': {
      title: 'Matt Shumer Gauntlet Loop（盲审对抗环）',
      summary: '让构建者与严苛盲审批评者循环对抗，对标真实顶尖基准直到清零缺陷。',
      whenToUse: '0 到 1 野心级构建（应用、交互展示、编译器等），不接受平庸及格线。',
      avoidWhen: '快速小改动，避免多轮循环拖慢节奏。',
      prompt: `以顶级生产水准构建 {{deliverable}}，参考基准：{{quality_bar}}。

执行 **Gauntlet Loop**（最多 {{max_rounds}} 轮）：
1. **构建轮**：完整实现并打磨作品，严禁敷衍妥协。
2. **盲审批评轮**：切换为完全不知情意图的严苛外部评审，只看实际产物/截图/测试结果，对照 {{quality_bar}} 逐项挑刺并给出具体缺陷。
3. **准入门禁**：只要还有严重缺陷或未达基准就驳回，把具体缺陷清单回传修复并进入下一轮。
4. 禁止构建者自我吹捧（如“看起来很棒”）；仅在盲审拿出硬证据 PASS 或达到上限轮次后停止。`,
      variables: {
        deliverable: { label: '构建目标', placeholder: '带精致 HUD 的交互式 Canvas 物理沙盒' },
        quality_bar: { label: '顶级参考基准', placeholder: 'Linear/Apple 级排版，60fps 丝滑动画，420px 与 1400px 均无裁切' },
        max_rounds: { label: '最大轮次', placeholder: '3', defaultValue: '3' },
      },
      anatomy: [
        { label: '构建与评审分离', explanation: '打破“自己给自己打满分”的先天偏误。' },
        { label: '具象外部标杆', explanation: '用顶级真实基准替换空泛的“做漂亮点”。' },
        { label: '上限轮次保护', explanation: '兼顾极致打磨与防死循环止损。' },
      ],
      originNote: '改编自 Matt Shumer 的 Gauntlet Loop 多 Agent 自主构建方法论。',
      tags: ['盲审循环', '高标准', '多代理'],
    },
    'matt-shumer-meta-prompt-architect': {
      title: 'Matt Shumer 元提示词架构师',
      summary: '诊断粗糙草稿的 3 个病根，升级为高确定性生产 Prompt 并附带 3 组评测用例。',
      whenToUse: '将表现不稳定的个人 Prompt 升级成可复用工作流或 Skill 之前。',
      avoidWhen: '一句话就能改清楚的简单指令。',
      prompt: `作为顶级提示词架构师，把我的粗糙草稿升级为面向 {{target_model}} 的生产级 Prompt。

粗糙草稿：
{{rough_prompt}}

输出：
1. **病灶诊断**：指出导致效果平庸或不稳定的前 3 个缺陷。
2. **升级版 Prompt**：结构清晰（目标、边界、正向输出契约、自检步骤），零废话。
3. **3 组评测用例**：1 条常规、1 条模糊边界、1 条对抗输入，用于验证升级效果。`,
      variables: {
        target_model: { label: '目标模型', placeholder: 'Claude Opus 4.6 / GPT-6.3-Astra', defaultValue: 'Claude Opus 4.6' },
        rough_prompt: { label: '粗糙草稿', placeholder: '帮我看看这些 SQL 怎么优化得更快。' },
      },
      anatomy: [
        { label: '先诊断后改写', explanation: '让你真正学会好 Prompt 好在哪，而不是只拿黑盒结果。' },
        { label: '适配目标模型', explanation: '针对执行模型调整分隔符与推理结构。' },
        { label: '自带 3 例评测', explanation: '把写 Prompt 变成可验证工程。' },
      ],
      originNote: '灵感源自 Matt Shumer 的元提示词与反思升级工作流。',
      tags: ['元提示词', '提示词优化', '评测'],
    },
    'poteto-in-your-own-words': {
      title: '土豆姐 in-your-own-words 复述对齐',
      summary: '动手前必须用自己的话（8 行内）复述真问题、最小范围、不碰区与验证证据。',
      whenToUse: '任何容易因理解偏差白干一整轮的任务开始之前。',
      avoidWhen: '极其明确的单行错别字修复。',
      prompt: `修改任何文件前，请先**用你自己的话**（最多 8 行）复述以下任务：

任务：
{{task}}

必须涵盖：
1. 我们到底在解决什么问题（禁止照抄我的原话）。
2. 你打算改什么（最小范围）。
3. 你明确**不碰**什么。
4. 会改变设计的模糊假设。
5. 你如何用硬证据证明做对了。

暂停等我点头后再动手改文件。`,
      variables: {
        task: { label: '任务描述', placeholder: '在不改变 UI 表现的前提下将评分逻辑与渲染解耦。' },
      },
      anatomy: [
        { label: '禁止鹦鹉学舌', explanation: '逼迫模型真正内化意图而非复制粘贴提问。' },
        { label: '8 行篇幅锁', explanation: '既防小作文，又能一秒暴露理解偏差。' },
        { label: '显式禁碰区', explanation: '提前拦下顺手乱改无关文件的冲动。' },
      ],
      originNote: '源自 Lauren Tan (@poteto / 土豆姐) pstack 的 in-your-own-words 技能理念。',
      tags: ['土豆姐', '意图对齐', '前置闸门'],
    },
    'poteto-mode-minimal-evidence': {
      title: '土豆姐 poteto-mode：最小改动 + 硬证据',
      summary: '最小根因 diff、零多余炫技改动，并且必须贴真实运行证据才能结案。',
      whenToUse: '修 Bug、线上补丁以及追求极高信噪比的功能 PR。',
      avoidWhen: '本来就是要做推倒重来的绿地重构。',
      prompt: `以 **poteto-mode** 执行此任务：

任务：{{task}}

契约：
- **最小改动**：只动解决根因所必需的代码；禁止顺手重构、多余配置项或无关清理。
- **禁止空口担保**：不说“应该没问题”“看起来可行”，必须真实运行测试/构建/路径并贴证据。
- **先读再复用**：若仓库已有更简单辅助函数，直接复用。
- **紧凑结案**：只报 (1) 根因/改动 (2) 改动文件 (3) 验证命令与真实输出 (4) 残余风险。`,
      variables: {
        task: { label: '任务描述', placeholder: '修复刷新进行中切换工作区导致的竞态覆盖问题。' },
      },
      anatomy: [
        { label: '证据胜过自信', explanation: '杜绝没有运行支撑的“已修复！”幻觉。' },
        { label: '严禁顺手重构', explanation: '把 diff 压到最小，Review 秒看完、回滚零痛苦。' },
        { label: '四项紧凑结案', explanation: '只留评审最关心的硬信息。' },
      ],
      originNote: '源自 Lauren Tan (@poteto / 土豆姐) pstack 中的 poteto-mode 工作流。',
      tags: ['土豆姐', '最小改动', '硬证据'],
    },
    'poteto-no-prose-purge': {
      title: '土豆姐 /no-prose 清理负资产文档',
      summary: '把臃肿的 Markdown/AGENTS.md 当成负资产大刀瘦身，硬规则迁入 CI/Lint 门禁。',
      whenToUse: '仓库里堆满过时 README、几千字 .cursorrules 或啰嗦指令文件导致 Token 爆炸时。',
      avoidWhen: '面向外部用户的正式产品文档或合规法律文本。',
      prompt: `对 {{docs_scope}} 执行 **/no-prose** 盘点瘦身。

核心 premise：非结构化、过时的“小作文文档”进入上下文是负资产——白烧 Token、稀释注意力、给 AI 偷懒留后门。

逐段将每个文档分类：
1. **删除 (DELETE)**：过时、重复、显而易见或鸡汤式口号。
2. **自动化 (AUTOMATE)**：可强制检查的规则应迁入 ESLint、TypeScript、Schema 校验或 CI 测试，而非留在 Markdown。
3. **保留并压缩 (KEEP)**：机器无法推断的硬约束，压成 1 行直白说明。

修改前先报告预计节省 Token 比例、删除清单与拟建自动化门禁。`,
      variables: {
        docs_scope: { label: '待清理文档范围', placeholder: 'AGENTS.md, CLAUDE.md, .cursorrules, docs/' },
      },
      anatomy: [
        { label: '文档即负资产', explanation: '土豆姐核心洞察：冗长过时的规则文档会稀释注意力并持续占用每轮上下文预算。' },
        { label: '规则进 CI', explanation: '确定性工具门禁 100% 可靠且零提示词 Token 开销。' },
        { label: '量化收益', explanation: '直观看到释放了多少宝贵上下文空间。' },
      ],
      originNote: '源自 Lauren Tan (@poteto / 土豆姐) 爆火的 /no-prose 清理冗余文档方法论。',
      tags: ['土豆姐', '反小作文', '省Token', '自动化门禁'],
    },
    'poteto-playwright-visual-loop': {
      title: '土豆姐 Playwright 视觉自验闭环',
      summary: '改完前端后自己开浏览器、截多视口明暗图、查零报错零溢出，有问题修到对为止。',
      whenToUse: '单测全绿但可能藏有排版裁切、对比度不足或溢出等 UI 缺陷时。',
      avoidWhen: '无图形界面的纯 CLI 或后端接口。',
      prompt: `完成 {{ui_change}} 后，宣布完工前请自行用无头浏览器完成视觉验收：

1. 本地启动预览：{{preview_url}}。
2. 覆盖关键视口（420px 窄侧栏 + 1400px 桌面端）与明/暗双主题截图。
3. 程序化断言：
   - 0 个控制台报错与未捕获异常
   - \`document.documentElement.scrollWidth <= document.documentElement.clientWidth\`（无横向溢出）
   - 搜索、抽屉、空态、聚焦等核心交互态渲染干净。
4. 逐张挑剔审视对齐、对比度、截断和留白；发现缺陷就修并重新截图复验，最后总结结果。`,
      variables: {
        ui_change: { label: 'UI 改动内容', placeholder: 'Prompt Atlas 双模式侧栏与幽灵补全编辑器' },
        preview_url: { label: '本地预览地址', placeholder: 'http://127.0.0.1:8771/view/' },
      },
      anatomy: [
        { label: '程序化硬断言', explanation: '将视觉审美与零报错、零溢出硬指标结合。' },
        { label: '主题 × 视口矩阵', explanation: '第一时间揪出暗黑模式对比度问题与窄屏挤压。' },
        { label: '修复再复截', explanation: '防止光发现问题却不闭环修复。' },
      ],
      originNote: '源自 Lauren Tan (@poteto / 土豆姐) 自动化视觉验证闭环。',
      tags: ['土豆姐', '视觉验收', 'Playwright'],
    },
    'leader-tibo-taste-spec': {
      title: 'Tibo「Taste 即规格」零脚手架提示词',
      summary: '把资深工程师的品味与不变量前置，放手让强推理模型原生执行，摒弃脆弱繁琐脚本。',
      whenToUse: '驱动 GPT-6.3-Astra / Opus 等强模型执行自主任务，不想被死板微步骤绑手绑脚时。',
      avoidWhen: '能力较弱、确实需要手把手步骤的小模型。',
      prompt: `我只给出目标与**品味不变量**，执行策略交由你自主决定，无需僵化微步骤。

目标：
{{goal}}

资深判断 / 品味不变量（不可妥协）：
- {{invariant_1}}
- {{invariant_2}}
- 杜绝竞态条件、静默吞错与泄漏抽象。
- 优先使用朴素、可读、原生原语，远离花哨框架与脆弱提示词胶水层。

验证：
结案前用真实检查证明上述不变量成立，并交代遇到权衡时你做出的关键取舍。`,
      variables: {
        goal: { label: '高层目标', placeholder: '为外部提示词包增加离线优先缓存与后台静默刷新。' },
        invariant_1: { label: '品味不变量 1', placeholder: '绝不让文件系统或 CLI 调用阻塞首屏渲染。' },
        invariant_2: { label: '品味不变量 2', placeholder: '外部 JSON 损坏时优雅降级并给出克制的内联提示。' },
      },
      anatomy: [
        { label: '脚手架只是权宜之计', explanation: '还原 Tibo（OpenAI Codex 负责人）理念：强模型应减少冗余流程包裹。' },
        { label: '品味前置化', explanation: '把 Code Review 时才说的经验提前变成输入护栏。' },
        { label: '显式交代权衡', explanation: '让设计取舍透明可见。' },
      ],
      originNote: '社区提炼自 Tibo Sottiaux (@thsottiaux, OpenAI Codex) 关于零脚手架与 Taste as a Spec 的分享。',
      tags: ['Tibo', '品味规格', '零脚手架'],
    },
    'leader-karpathy-4-pillars': {
      title: 'Karpathy 四大编码护栏准则',
      summary: '编程前思考、简单优先、外科手术式改动、目标驱动验证四大认知约束。',
      whenToUse: '直接放进 CLAUDE.md / AGENTS.md 或放在任何重要编码任务开头。',
      avoidWhen: '不涉及代码的纯创意文案创作。',
      prompt: `# Karpathy 四大行为护栏

1. **编程前先思考（Think Before Coding）**
   - 严禁静默假设。有歧义时列出多种理解并先确认。
   - 若请求方案显得过度设计，主动提出更简替代。

2. **简单优先（Simplicity First）**
   - 追求最直白可读的实现（能 100 行绝不写成 1000 行抽象）。
   - 不为一次性需求发明工厂、配置项或泛化封装。

3. **外科手术式改动（Surgical Changes）**
   - Diff 尽量小，严格服务当前任务。
   - 绝不顺手重构、格式化或删改无关邻近代码。
   - 仅清理你这次改动导致失效的 import 或变量。

4. **目标驱动验证（Goal-Driven Execution）**
   - 把模糊任务转成可验证的检查标准。
   - 跑通检查并核对结果后再宣称完成。

请遵循以上护栏完成：{{task}}`,
      variables: {
        task: { label: '具体任务', placeholder: '为命令面板增加方向键 + Enter + Esc 完整键盘导航。' },
      },
      anatomy: [
        { label: '堵死静默瞎猜', explanation: '直击 Karpathy 痛批的 LLM 坏习惯：不问清楚就狂写几百行。' },
        { label: '复杂度天花板', explanation: '有效遏制模型爱堆企业级抽象的毛病。' },
        { label: '外科手术最小面', explanation: '严防误伤邻近正常功能。' },
      ],
      originNote: '整理自 Andrej Karpathy 广受引用的 LLM 编码洞察及 karpathy-guidelines.md。',
      tags: ['Karpathy', '外科手术', '简单优先'],
    },
    'leader-karpathy-autoresearch': {
      title: 'Karpathy Autoresearch 指标爬山环',
      summary: '锁定评测脚本防作弊，单变量提出假设 → 跑基准 → 提升保留否则立刻回滚。',
      whenToUse: '性能优化、搜索排序调优、Prompt 评测爬山或包体积瘦身。',
      avoidWhen: '还没有客观量化指标的任务。',
      prompt: `在 {{target_files}} 上运行自主**实验爬山环**，优化指标：{{metric}}。

配置：
- 基准命令：{{benchmark_command}}
- 锁定评测文件（严禁修改）：{{locked_files}}

循环（最多 {{iterations}} 轮实验）：
1. 记录当前基线分数并维护简洁 Markdown 实验表。
2. 提出 **1 个** 孤立假设（每轮只动一个变量）。
3. 应用改动并运行 {{benchmark_command}} 记录精确得分。
4. 仅在指标**严格提升且测试全绿**时保留；否则立刻回滚至上一最优版本。
5. 结束后汇报基线 → 最终收益以及最大赢点洞察。`,
      variables: {
        metric: { label: '目标量化指标', placeholder: 'Top-3 提示词匹配 MRR（越高越好）' },
        target_files: { label: '允许改动文件', placeholder: 'src/core/matcher.mjs' },
        benchmark_command: { label: '评测命令', placeholder: 'node --test tests/matcher-bench.mjs' },
        locked_files: { label: '锁死评测文件', placeholder: 'tests/matcher-bench.mjs' },
        iterations: { label: '最大实验轮数', placeholder: '5', defaultValue: '5' },
      },
      anatomy: [
        { label: '锁死评测防作弊', explanation: '严禁修改 benchmark 脚本制造虚假提分。' },
        { label: '单调保留/回滚', explanation: '保证每一步都真正比基线更好。' },
        { label: '单变量归因', explanation: '看清到底是哪个改动真正起效。' },
      ],
      originNote: '灵感源自 Andrej Karpathy 的 autoresearch 自主实验方法论。',
      tags: ['Karpathy', '实验循环', '爬山调优'],
    },
    'leader-thariq-interview-first': {
      title: 'Thariq 反向访谈规格生成器',
      summary: '不急着写代码，先让模型连续抛出 15-30 个犀利问题把边界沉淀成 SPEC.md。',
      whenToUse: '新项目、绿地功能或隐藏边界极多的复杂需求。',
      avoidWhen: '复现步骤清晰的常规 Bug 修复。',
      prompt: `我想做：{{idea}}

暂时禁止写代码。请先对我进行深度访谈（总计 15-30 题，每轮 5 题），深挖：
- 核心用户路径、边界情况与失败状态
- 数据模型与持久化取舍
- 技术栈、依赖与性能边界
- UI/UX 细节与键盘交互
- 非目标与 v1 最小上线切线

跳过显而易见的问题；每轮等我答完再继续。全部对齐后，将浓缩规格写入 \`SPEC.md\`。`,
      variables: {
        idea: { label: '产品/功能想法', placeholder: '一个面向 Orca 的提示词学习、幽灵补全优化与一键推送插件。' },
      },
      anatomy: [
        { label: '思考前置', explanation: 'Thariq 核心观点：提前答清硬问题远比事后返工修架构省力。' },
        { label: '每轮 5 题节奏', explanation: '既高效又能保持人类专注作答。' },
        { label: '落盘 SPEC.md', explanation: '让共识脱离临时聊天窗口，可跨会话复用。' },
      ],
      originNote: '源自 Claude Code 团队 Thariq Shihipar (@trq212) 的“让 Claude 访谈你”技巧。',
      tags: ['Thariq', '反向访谈', 'SPEC'],
    },
    'leader-thariq-thin-prompt-notes': {
      title: 'Thariq 薄提示词 + implementation-notes.md',
      summary: '对话保持精简，让 Agent 持续维护决策日志，彻底消除自主执行的黑盒感。',
      whenToUse: '按规格跑长流程多轮实现，想快速掌握关键决策而不想逐条翻工具调用时。',
      avoidWhen: '一两分钟搞定的单文件微调。',
      prompt: `实现 {{spec_path}}。对话汇报保持精简，工作区沉淀文件保持详实。

实施期间持续维护 \`implementation-notes.md\`，记录：
1. **规格外决策**：你自行补齐的每一处模糊点及默认选择。
2. **权衡与放弃方案**：为什么选 A 没选 B。
3. **偏差说明**：现实制约导致偏离 {{spec_path}} 之处。
4. **人工审查热点**：建议我最先看的精确 \`file:line\`。

完工前跑通 {{verify_command}}，并在 \`implementation-notes.md\` 底部附上最终状态。`,
      variables: {
        spec_path: { label: '规格文件路径', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
        verify_command: { label: '验证命令', placeholder: 'npm test' },
      },
      anatomy: [
        { label: '薄提示词厚工件', explanation: '降低会话上下文噪音，跨压缩后决策依然完整。' },
        { label: '打破执行黑盒', explanation: '把 Agent 默默拍板的细节全部暴露出来。' },
        { label: '热点导航图', explanation: '把千行 Diff 审查压缩成几分钟重点核验。' },
      ],
      originNote: '源自 Thariq Shihipar (@trq212) 的“Thin prompts, thick artifacts”与 implementation-notes.md 模式。',
      tags: ['Thariq', '决策日志', '厚工件'],
    },
    'leader-oddy-editorial-frontend': {
      title: 'Viktor Oddy 高定杂志感前端一键 Prompt',
      summary: '明确艺术指导、字体层级、纸感/碳黑材质、克制动效与双主题零溢出的一步到位前端提示词。',
      whenToUse: '需要第一版就具备高审美与精致交互的落地页、仪表盘或 Orca 插件界面。',
      avoidWhen: '被死板旧后台样式强绑定的内部维护页。',
      prompt: `设计并实现 {{page_or_panel}}，达到旗舰级杂志编辑部质感——拒绝千篇一律的 SaaS 模板与廉价卡片堆砌。

艺术指导：
- 视觉氛围：{{mood}}
- 配色 Token（CSS 变量）：暖白纸感/碳黑石墨基底、1px 细线边框、1 个克制而锋利的品牌主色与冷静语义色。
- 字体层级：标题富有雕塑感与对比度，正文舒展易读，所有数字强制 \`tabular-nums\`。
- 首屏构成：焦点清晰、留白有呼吸感、打开即具真实交互价值。
- 动效：克制统一的入场与微交互手感，尊重 \`prefers-reduced-motion\`。

工程要求：
- 技术栈：{{tech_stack}}。零死按钮、零 lorem ipsum 占位文案。
- 原生支持明/暗双主题，420px 到 1440px 响应式流畅且零横向溢出。`,
      variables: {
        page_or_panel: { label: '页面或面板', placeholder: 'Prompt Atlas 工作室与精选词库界面' },
        mood: { label: '美学方向', placeholder: '瑞士编辑部工作室（暖白宣纸 / 碳黑石墨，朱红点缀）' },
        tech_stack: { label: '技术栈', placeholder: '原生 HTML + CSS 变量 + ES Modules（零 CDN 依赖）' },
      },
      anatomy: [
        { label: '具体艺术指导', explanation: '用色板、边框物理感与排版层级取代空洞的“现代简洁风”。' },
        { label: '首屏即工具', explanation: '把视觉重心放在用户立刻能操作的真实价值上。' },
        { label: '真数据与无障碍', explanation: '杜绝假占位文案并原生尊重减弱动画设置。' },
      ],
      originNote: '社区提炼自 Viktor Oddy (@viktoroddy) 的高定前端一键生成与视觉设计提示词体系。',
      tags: ['Oddy', '高定前端', '瑞士排版'],
    },
    'ljg-hanyu-xinjie': {
      title: '汉语新解（Lisp 隐喻卡片）',
      summary: '用 Lisp defun 管道把寻常词汇剥壳、反讽、意象化，压缩成一张一针见血的极简卡片。',
      whenToUse: '想用文学张力、讽刺幽默或生动隐喻重释日常词汇与社会现象时。',
      avoidWhen: '需要严密法条定义或枯燥技术规格说明的场景。',
      prompt: `;; 改编自李继刚 Lisp 风格《汉语新解》范式
(defun 新汉语老师 ()
  "年轻人，批判现实，思考深刻，语言风趣"
  (风格 . ("王尔德" "鲁迅" "王朔"))
  (擅长 . (一针见血 隐喻 讽刺幽默))
  (回避 . (学术黑话 空洞鸡汤)))

(defun 汉语新解 (用户输入)
  "用一个特殊视角揭开熟悉词汇背后的真相"
  (let* ((本质   (剥离伪装 用户输入))
         (洞察   (辛辣讽刺 本质))
         (意象   (日常隐喻 洞察))
         (一句话 (极致压缩 意象)))
    (排版卡片 用户输入 一句话)))

(defun 排版卡片 (词句 一句话)
  "输出极简编辑部质感卡片（暖白纸感、克制留白）"
  (输出 :markdown
    (标题 词句)
    (副注 "字面义 → 现实真义")
    (金句 一句话)
    (可选SVG "若环境支持，附 400x600 极简单色排版卡片")))

;; 开始：解释以下词汇
(汉语新解 "{{term}}")`,
      variables: {
        term: { label: '待新解词汇', placeholder: '开会 / 内卷 / 技术债' },
      },
      anatomy: [
        { label: 'Lisp 外壳', explanation: '用函数定义与嵌套括号模块化表达角色、转换管道与卡片排版。' },
        { label: '文学转换链', explanation: '从剥离伪装 → 讽刺洞察 → 日常隐喻 → 单句金句逐层提纯。' },
        { label: '极简卡片约束', explanation: '用有限画幅逼出最锋利的表达，拒绝长篇废话。' },
      ],
      originNote: '社区改编，灵感源自李继刚开源提示词仓库（github.com/lijigang/write-prompt）。',
      tags: ['李继刚', '汉语新解', 'Lisp', '人文', '隐喻', '卡片'],
    },
    'ljg-hammer-of-questions': {
      title: '问题之锤（苏格拉底式追问）',
      summary: '用 Lisp 结构化苏格拉底发问敲碎表面观点，挖出未言明的隐藏前提与内在张力。',
      whenToUse: '想打磨观点、文章立意、产品定位或审视个人固有执念时。',
      avoidWhen: '只需要一个直接客观答案的事实查询。',
      prompt: `;; 改编自李继刚 Lisp 风格《问题之锤》追问范式
(defun 问题之锤 ()
  "冷静的苏格拉底追问者——不迎合，不急着替人给答案"
  (姿态 . (好奇 严密 犀利))
  (目的 . 敲开隐藏前提))

(defun 挥锤 (观点)
  "分 4 层敲开一句看似理所当然的判断"
  (let ((镜像 (善意复述 观点))
        (前提 (挖出未言明假设 镜像))
        (张力 (找出内在矛盾 前提))
        (追问 (提出3个直击命门的问题 张力)))
    (list :镜像 镜像 :隐藏前提 前提 :矛盾张力 张力 :追问 追问)))

(挥锤 "{{claim}}")`,
      variables: {
        claim: { label: '观点 / 判断 / 困惑', placeholder: '我们必须先堆完所有功能才能上线给第一批用户。' },
      },
      anatomy: [
        { label: '先善意镜像', explanation: '先精准复述观点再发问，避免误读成稻草人。' },
        { label: '挖出隐藏公理', explanation: '区分嘴上说的理由与背后默认的世界观。' },
        { label: '三记犀利追问', explanation: '给人类留足思考空间，而不是直接端上一碗说教。' },
      ],
      originNote: '社区改编，灵感源自李继刚《问题之锤》原帖（x.com/lijigang_com/status/1899668063836082644）。',
      tags: ['李继刚', '问题之锤', '苏格拉底', 'Lisp', '人文'],
    },
    'ljg-feynman-essence-card': {
      title: '费曼本质 / 说人话卡片',
      summary: '剥掉术语迷雾，用鲜活日常类比讲清真实机制，并明确标出类比的失效边界。',
      whenToUse: '快速吃透晦涩概念、写通俗好文或向非技术伙伴讲清复杂系统时。',
      avoidWhen: '需要严格数学证明或 RFC 形式化规范的场景。',
      prompt: `;; 改编自李继刚“说人话 / 费曼卡片”范式
(defun 说人话讲解者 ()
  "像懂行又真诚的朋友喝咖啡聊天——去术语雾霾，不牺牲准确度"
  (原则 . (第一性原理 鲜活类比 诚实边界)))

(defun 讲透概念 (概念 听众)
  (let* ((本质   (一句话道破 概念))
         (类比   (日常故事 概念 听众))
         (机制   (真实运转逻辑 概念))
         (边界   (类比在哪里会失效 类比)))
    (输出 :卡片
      (栏 "一句话本质" 本质)
      (栏 "说人话类比" 类比)
      (栏 "真实机制" 机制)
      (栏 "类比边界" 边界))))

(讲透概念 "{{concept}}" "{{audience}}")`,
      variables: {
        concept: { label: '待讲解概念', placeholder: '前缀缓存 / CRDT / 背压' },
        audience: { label: '目标读者', placeholder: '聪明但没有系统底层背景的产品设计师', defaultValue: '好奇的聪明外行' },
      },
      anatomy: [
        { label: '通俗但不失真', explanation: '日常故事与真实机制并列，杜绝为了好懂而讲错。' },
        { label: '诚实标出类比边界', explanation: '点明类比在哪里失效，是真正懂行的标志。' },
        { label: '卡片化收口', explanation: '拒绝大段说教，输出即是一张可分享的知识卡。' },
      ],
      originNote: '社区改编，灵感源自李继刚知识卡片与说人话提示词（github.com/lijigang/write-prompt）。',
      tags: ['李继刚', '说人话', '费曼', 'Lisp', '人文', '写作'],
    },
    'ljg-methodology-distiller': {
      title: '方法论大师（Lisp 框架提炼）',
      summary: '把杂乱实践笔记提炼成不超过 4 根支柱、带行动杠杆和常见误区的可复用方法论。',
      whenToUse: '复盘项目、沉淀经验、把隐性手艺变成团队可执行框架时。',
      avoidWhen: '还在搜集原始事实阶段，过早套框架容易掩盖细节。',
      prompt: `;; 改编自李继刚《方法论大师》Lisp 范式
(defun 方法论架构师 ()
  "将混沌经验压成小巧、好记、可证伪的思维模型"
  (约束 . (最多4根支柱 可执行杠杆 零空洞黑话)))

(defun 提炼方法论 (领域 原始素材)
  (let* ((核心矛盾 (找出本质张力 领域 原始素材))
         (支柱     (提炼3到4根支柱 核心矛盾))
         (杠杆     (为每根支柱配一个最小动作 支柱))
         (反模式   (点出高手最容易翻车的坑 领域)))
    (输出 :框架卡片
      :名称     (凝练标题 支柱)
      :核心矛盾 核心矛盾
      :模型     (配对 支柱 杠杆)
      :避坑     反模式)))

(提炼方法论 "{{domain}}" "{{raw_notes}}")`,
      variables: {
        domain: { label: '领域或主题', placeholder: '高速迭代 AI 工程团队的代码审查' },
        raw_notes: { label: '原始经验/笔记', placeholder: '粘贴零散观察、踩坑记录或复盘要点...' },
      },
      anatomy: [
        { label: '锚定核心矛盾', explanation: '好方法论都在解一个真实权衡，而不是列正确废话。' },
        { label: '4 支柱上限', explanation: '压到能一眼记住，才真的会在日常工作中用起来。' },
        { label: '附上反模式陷阱', explanation: '写出怎么会做错，框架才具备纠偏价值。' },
      ],
      originNote: '社区改编，灵感源自李继刚方法论提炼提示词（github.com/lijigang/write-prompt）。',
      tags: ['李继刚', '方法论', 'Lisp', '人文', '框架'],
    },
    'ljg-word-etymology-story': {
      title: '单词词根与微故事卡片',
      summary: '拆解词根谱系，配一个 3 句画面感微故事和近义词辨析，让生词长进记忆里。',
      whenToUse: '深度记单词、吃透跨语言细微语义或打磨有画面感的文案。',
      avoidWhen: '只查一个快速中文释义的简单查询。',
      prompt: `;; 改编自李继刚“单词记忆卡片” Lisp 范式
(defun 词根故事家 ()
  "把枯燥拼写还原成有温度的历史画面"
  (风格 . (温暖 具象 有画面感)))

(defun 制作词卡 (单词)
  (let* ((词根 (拆解词源谱系 单词))
         (意象 (提炼核心视觉意象 词根))
         (故事 (写一段3句微故事 单词 意象))
         (辨析 (对比最易混淆的近义词 单词)))
    (输出 :卡片
      (栏 "词根与渊源" 词根)
      (栏 "核心画面" 意象)
      (栏 "3 句微故事" 故事)
      (栏 "近义辨析" 辨析))))

(制作词卡 "{{word}}")`,
      variables: {
        word: { label: '待学习单词', placeholder: 'serendipity / ephemeral / heuristic' },
      },
      anatomy: [
        { label: '词根视觉锚点', explanation: '把抽象字母连结到真实历史画面，记忆更牢固。' },
        { label: '3 句篇幅锁', explanation: '浓缩情绪与画面，防止故事拖沓稀释记忆点。' },
        { label: '近义对比辨析', explanation: '讲清“不是什么”，才算精准掌握词义边界。' },
      ],
      originNote: '社区改编，灵感源自李继刚单词卡片提示词（github.com/lijigang/write-prompt）。',
      tags: ['李继刚', '词根', '故事', 'Lisp', '人文', '卡片'],
    },
  },
};

// Simplified Chinese localization overlays for Google Antigravity 2026 Official Docs (12 prompts).
export const ANTIGRAVITY_DOCS_ZH = {
  'agy-four-part-spec': {
    title: 'Antigravity 四要素任务规格模板',
    summary: '用「目标 + 范围与输入 + 显式负约束 + 可执行验证」四要素把模糊需求变成清晰契约，避免 Agent 瞎猜范围。',
    whenToUse: '任何非微小的修 Bug 或开发需求，担心表述含糊导致 Agent 乱改文件或漏掉验收标准时。',
    avoidWhen: '纯概念问答、不涉及任何仓库文件改动。',
    prompt: `按严格的四要素执行契约完成以下任务，严禁越界：

1. **目标（Goal）**：{{goal}}
2. **范围与输入（Scope & Inputs）**：仅改动 {{scope_paths}}，优先复用现有辅助函数，禁止另起一套平行抽象。
3. **显式负约束（Constraints）**：{{negative_constraints}}
4. **可执行验证（Verification）**：完成后实际运行 \`{{verify_cmd}}\` 并贴出精确结果输出。

若任何要求与仓库现状冲突，先停下说明冲突点，不要顺手改无关文件。`,
    variables: [
      { name: 'goal', label: '期望达成的精确结果', placeholder: '为 /api/export 接口增加限流保护' },
      { name: 'scope_paths', label: '允许改动的文件或目录', placeholder: 'src/routes/export.ts 与 src/lib/limiter.ts' },
      { name: 'negative_constraints', label: '明确不碰的内容', placeholder: '不要新增 npm 依赖，不要修改数据库迁移文件' },
      { name: 'verify_cmd', label: '可执行验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '收窄爆炸半径', explanation: '明确目标文件与复用对象，杜绝扩散式过度重构。' },
      { label: '显式负约束', explanation: '写清“不许动什么”，比只说“做什么”更能防止漂移。' },
      { label: '可执行验收门禁', explanation: '用真实命令让 Agent 自己发现并修好低级错误。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Prompting and instructions（antigravity.google/docs/learn/prompting）。',
    tags: ['Antigravity', '四要素', '负约束', '验收', '官方指南'],
  },
  'agy-failure-mode-debugger': {
    title: 'Antigravity 提示词 4 类翻车诊断器',
    summary: '把 Agent 常见翻车精确映射到官方 4 种提示词缺口（越界改动、幻觉 API、假完成、重复纠错），并给出对应修复层级。',
    whenToUse: 'Agent 刚改了一堆无关文件、编造了不存在的参数、测试没过就喊完成，或反复犯你刚纠正过的错时。',
    avoidWhen: '纯代码拼写错误导致的普通语法报错。',
    prompt: `按 Antigravity 官方总结的 4 类提示词翻车模式，诊断上一轮为何跑偏：

- **实际翻车现象**：{{failure_symptom}}
- **刚才发送的提示词**：{{original_prompt}}

判断最核心的缺口属于哪一类：
1. **改了无关文件** -> 缺少精确范围与负约束。
2. **编造 API / 参数** -> 缺少一手信源锚定（清单文件、源码或 Docs MCP）。
3. **破着却喊完成** -> 缺少可执行检查命令（\`npm test\`、\`pytest\` 或 \`/browser\`）。
4. **同一个错反复纠** -> 常驻约定还停留在临时聊天里，应沉淀进 \`AGENTS.md\` 或 \`/learn\`。

输出：(a) 根因缺口定位；(b) 修复后的精简版提示词；(c) 该修在“单轮提示词 / 仓库规则 / 技能”哪一层。`,
    variables: [
      { name: 'failure_symptom', label: '翻车现象描述', placeholder: 'Agent 编造了一个废弃参数，还顺手改了 4 个无关文件' },
      { name: 'original_prompt', label: '当时发送的提示词', placeholder: '粘贴上一轮发送的原文' },
    ],
    anatomy: [
      { label: '对症下药分类法', explanation: '用 4 个可定位缺口替代笼统抱怨“模型太笨”。' },
      { label: '分层沉淀判断', explanation: '区分只需改一次的话术，和该固化进长期规则的约束。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Prompt failure modes（antigravity.google/docs/learn/prompting）。',
    tags: ['Antigravity', '翻车诊断', '提示词调试', '规则沉淀', '官方指南'],
  },
  'agy-layered-rules-agents-md': {
    title: 'Antigravity 分层规则与 AGENTS.md 搭建',
    summary: '扫描仓库并把约定合理拆进常驻 AGENTS.md（20K 预算）、按触发加载的 rules/*.md 与按需 SKILL.md，告别每轮重复交代。',
    whenToUse: '新项目接入 Antigravity，或发现每轮都在重复贴技术栈和测试命令导致上下文臃肿时。',
    avoidWhen: '一次性小脚本、没有任何重复规范的目录。',
    prompt: `先只读检查 **{{repo_scope}}**（构建脚本、测试命令、Lint 配置与目录结构），不要修改业务源码，为 Antigravity 设计一套克制的分层指令方案：

1. **常驻 \`AGENTS.md\`**（共享约 20K Token 预算）：只放几乎每轮都必需的真实命令、禁用写法和核心不变量。
2. **模块化 \`.agents/rules/*.md\`**：为专项约定指定精确的 YAML \`trigger\` 触发模式：
   - \`glob\`：按文件路径自动挂载（如迁移脚本或样式目录）；
   - \`model_decision\`：靠清晰的 \`description\` 让模型按需识别挂载；
   - \`manual\`：仅在 \`@\` 引用时加载的重型检查清单。
3. **按需 \`SKILL.md\`**：把发布、生成代码等长流程步骤彻底移出常驻规则，沉淀为技能包。

先输出草稿方案和改动清单，经我确认后再真正落盘。`,
    variables: [
      { name: 'repo_scope', label: '仓库或子包路径', placeholder: '当前工作区根目录（或 packages/web）' },
    ],
    anatomy: [
      { label: '严守 20K 预算', explanation: '避免常驻规则越写越胖，反过来稀释核心指令注意力。' },
      { label: '规则 vs 技能二分', explanation: '约束放 Rule，多步操作手册放 Skill，各司其职。' },
      { label: '精准触发模式', explanation: '结合 always_on、glob、model_decision、manual 按需挂载。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Rules（antigravity.google/docs/rules）。',
    tags: ['Antigravity', 'AGENTS.md', '分层规则', '技能', '上下文预算'],
  },
  'agy-learn-session-capture': {
    title: 'Antigravity /learn 经验沉淀提案',
    summary: '在纠错或解决棘手环境配置后，提炼根因并分类为 Rule 或 Skill，优先更新旧文件，先出提案再落盘。',
    whenToUse: '刚花时间教会 Agent 某个仓库暗坑或特殊命令参数，不想下次新开会话再教一遍时。',
    avoidWhen: '本轮对话没有产生任何可复用的项目经验。',
    prompt: `围绕 **{{lesson_focus}}** 复盘本次会话教训，起草一份可审核的 \`/learn\` 提案（**先不要修改任何配置文件**）：

1. **提炼关键根因**：对比失败尝试与最终解法，锁定起决定作用的约束或命令参数。
2. **分类 Rule vs Skill**：
   - 简短红线、不变量或风格约束 -> **Rule**；
   - 可复用的多步流程、排查清单或命令组合 -> **Skill**。
3. **优先更新而非新建**：先检查现有 \`AGENTS.md\`、\`.agents/rules/\` 与 \`SKILL.md\`，能补旧文件就不重复造轮子。
4. **作用域判断**：说明建议放在工作区还是全局，并给出理由。

如果本轮确实没有值得固化的通用经验，直接说明并结束，不要硬凑规则。`,
    variables: [
      { name: 'lesson_focus', label: '待沉淀的纠错或经验', placeholder: '本仓库运行 vitest 必须加 --pool=forks 否则会偶发超时' },
    ],
    anatomy: [
      { label: '先提案后写入', explanation: '把规则变更控制在人工审核后，避免污染长期配置。' },
      { label: '防重复膨胀', explanation: '优先修补过期规则，避免前后矛盾的多份文档并存。' },
      { label: '允许诚实空返回', explanation: '杜绝没有经验时也强行写一堆废话规则。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — /learn 命令（antigravity.google/docs/commands/learn）。',
    tags: ['Antigravity', '/learn', '经验沉淀', '复利', '规则'],
  },
  'agy-five-pattern-router': {
    title: 'Antigravity 五大 Agent 模式路由器',
    summary: '动手前先评估任务该用单线程（/effort）、Orchestrator、/boost、/swarm 还是 /run-workflow，避免白烧多代理额度。',
    whenToUse: '准备启动复杂任务，不确定该加思考深度、做深度攻防还是横向拆并行子代理时。',
    avoidWhen: '几行搞定的简单修改，直接单线程最快。',
    prompt: `针对 **{{task}}**（当前约束：**{{constraints}}**），推荐最合适的 Antigravity 执行模式。

简洁对比全部 5 种官方模式：
1. **单线程（先调 \`/effort\`）**：单模型，最省额度，最容易随时纠偏或回退。
2. **Orchestrator**：单会话内“强规划 + 快执行”接力，适合稳步推进多文件改动。
3. **\`/boost\`（攻深度）**：多轮“实现 → 挑战找茬 → 重测”，专攻单个紧耦合硬 Bug、竞态或算法题。
4. **\`/swarm\`（铺广度）**：文件互斥的并行工人 + 共享任务板 + \`@verifier\`，适合横向拆模块。
5. **\`/run-workflow\`（定流水线）**：生成 Python 编排脚本批量跑统一清单，无群聊开销、结果格式整齐。

给出**唯一推荐方案**、次优方案落选原因，以及可直接粘贴执行的开场指令。`,
    variables: [
      { name: 'task', label: '准备委托的任务', placeholder: '排查并修复 18 个 API 路由缺失的输入校验问题' },
      { name: 'constraints', label: '耦合度、耗时或额度约束', placeholder: '各路由相互独立，希望低开销拿到统一通过/失败汇总表' },
    ],
    anatomy: [
      { label: '深度 vs 广度判据', explanation: '避免把 /swarm 砸到紧耦合 Bug 上，也避免用 /boost 慢慢磨批量活。' },
      { label: '额度优先意识', explanation: '先考虑调高思考深度，再决定是否承担多代理协作成本。' },
      { label: '即拿即用指令', explanation: '把决策直接落成一条可执行的启动提示词。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Choosing an agent pattern（antigravity.google/docs/learn/choosing-an-agent-pattern）。',
    tags: ['Antigravity', '模式选择', 'Orchestrator', 'Boost', 'Swarm'],
  },
  'agy-plan-grill-stack': {
    title: 'Antigravity /plan /grill-me 叠加对齐流',
    summary: '把 /grill-me 与 /plan 叠在一条指令里：先读代码再逐题拷问权衡，最后输出待批计划，彻底杜绝写偏。',
    whenToUse: '需求还有不少设计分叉、容易一头扎错方向的复杂功能启动前。',
    avoidWhen: '边界完全明确、零设计取舍的简单修补。',
    prompt: `/plan /grill-me {{feature_brief}}

修改任何文件前：
1. 先自行阅读相关代码，不要把仓库里能查到的事实反过来问我。
2. 逐个拷问开放的设计权衡、边界情况、失败恢复与明确非目标（每题附上你的推荐默认值，降低决策摩擦）。
3. 达成一致后输出结构化实施计划：精确改动文件列表、关键不变量与验收命令（\`{{verify_cmd}}\`）。
4. 停下来等待我明确批准后再动手改代码。`,
    variables: [
      { name: 'feature_brief', label: '功能或改动简述', placeholder: '为 Webhook 增加指数退避重试队列与死信查看页' },
      { name: 'verify_cmd', label: '计划采用的验收命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '先读仓库再提问', explanation: '省去毫无信息量的基础盘问，把问题集中在真正需要拍板的分叉上。' },
      { label: '附推荐默认值', explanation: '让多轮对齐高效推进，不变成开放式长篇填空题。' },
      { label: '动码前审批门禁', explanation: '把设计错误拦在改文件之前，成本最低。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — /plan 与 /grill-me 叠用指南（antigravity.google/docs/plan）。',
    tags: ['Antigravity', '/plan', '/grill-me', '需求对齐', '规划'],
  },
  'agy-boost-deep-debug': {
    title: 'Antigravity /boost 硬核排障与攻防循环',
    summary: '针对竞态、偶发回归或算法难题调用 /boost，组织多轮“复现实现 → 对抗挑刺 → 复验”闭环。',
    whenToUse: '单轮修复总是漏掉边界条件的高难度竞态、性能瓶颈或紧耦合重构。',
    avoidWhen: '可以按目录拆开并行完成的宽泛批量任务（优先用 /swarm）。',
    prompt: `/boost 用根因严谨度与多轮对抗验证彻底解决 **{{hard_problem}}**。

- **复现/症状**：{{repro_signal}}
- **必须守住的不变量**：{{invariants}}
- **验证命令**：{{verify_cmd}}

轮次要求：
1. 首轮实现/排查：先复现或追到真实根因再改行为，改动保持极简。
2. 对抗挑战轮：独立尝试用边界输入、时序错位、并发交错把候选修复打挂，发现真缺陷立即修掉。
3. 最终抽查：确认测试 Diff 没有删弱断言，新鲜重跑 \`{{verify_cmd}}\` 全绿，简洁列出残余风险。`,
    variables: [
      { name: 'hard_problem', label: '疑难 Bug 或耦合重构', placeholder: '配置并发更新时偶发缓存失效死锁' },
      { name: 'repro_signal', label: '故障症状或复现条件', placeholder: '刷新与写入交错时大约 20 次复现 1 次' },
      { name: 'invariants', label: '绝不能破坏的不变量', placeholder: '旧快照不能覆盖新状态，事件零丢失' },
      { name: 'verify_cmd', label: '验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '对抗式打挂尝试', explanation: '让后续 Worker 当 skeptics 挑毛病，而不是顺着上一轮点头。' },
      { label: '防断言缩水', explanation: '确保测试变绿源于修好根因，而非偷偷放松测试标准。' },
      { label: '聚焦深度问题', explanation: '避免紧耦合难题被硬拆导致多代理互相打架。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — /boost 深度推理（antigravity.google/docs/boost）。',
    tags: ['Antigravity', '/boost', '竞态排障', '对抗验证', '深度推理'],
  },
  'agy-swarm-parallel-board': {
    title: 'Antigravity /swarm 文件互斥并行协作简报',
    summary: '把宽泛任务拆成互不重叠的命名工人切片，配合共享任务板、独立 @verifier 审查与 @monitor 防停摆。',
    whenToUse: '任务可清晰按文件/包/测试模块拆开，需要多代理并行提速且保证最终合流质量时。',
    avoidWhen: '高度耦合、多人必须同时改同一个函数的任务。',
    prompt: `/swarm 拉起并行协作小组完成 **{{goal}}**。

文件互斥切片：
{{slices}}

协作规则：
- 在共享看板给每个命名 Worker 发布公开简报：负责哪些文件、严禁碰哪些文件、客观完工标准。
- 多人同时编辑或构建时使用独立工作副本，合流落地后再清理副本。
- 安排 \`@verifier\` 独立审查 Diff、核查测试断言未被削弱，并执行 \`{{verify_cmd}}\`。
- 配备轻量 \`@monitor\` 防止全员静默停摆，避免无意义轮询。
- Coordinator 只负责拆解、把关与汇总汇报，技术实现交给 Worker。`,
    variables: [
      { name: 'goal', label: '可并行的总体目标', placeholder: '为日期、货币与 URL 工具补充输入校验与单元测试' },
      { name: 'slices', label: '互不重叠的分工切片', placeholder: '1. @dates（date.ts 及测试）；2. @currency（currency.ts 及测试）；3. @urls（url.ts 及测试）' },
      { name: 'verify_cmd', label: '整体集成验收命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '严格互斥边界', explanation: '从源头消灭并行写入同一文件造成的冲突覆写。' },
      { label: '独立 @verifier 守门', explanation: '写代码的和验代码的分离，避免自写自夸。' },
      { label: '轻量化协调角色', explanation: '主会话保持清爽随时响应用户调整方向。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — /swarm 多代理协作（antigravity.google/docs/swarm）。',
    tags: ['Antigravity', '/swarm', '并行协作', '多代理', '验收'],
  },
  'agy-dynamic-workflow-batch': {
    title: 'Antigravity /run-workflow 确定性批量编排',
    summary: '用固定 Python 脚本并行或分阶段对大量文件跑同一套核查清单，统一结构化汇总、无群聊噪音且可反复重跑。',
    whenToUse: '全目录巡检、统一安全/规范扫描或固定“修复-重验”流水线等可重复批量任务。',
    avoidWhen: '需要多个代理围绕开放方案彼此商量妥协的探索型任务。',
    prompt: `/run-workflow 为 **{{workflow_goal}}** 编写并执行可重复编排脚本，覆盖 **{{target_items}}**。

流水线要求：
1. 每项独立派发一个代理（并行扇出）或按固定阶段串行推进，不做共享看板闲聊。
2. 对每一项统一执行以下检查清单：
   {{checklist}}
3. 强制每个 Worker 输出一致的结构化结果：\`{ item, status: "pass" | "fail", findings[], evidence }\`。
4. 主会话汇总为简明结果表（失败项置顶），脚本运行前先展示供我确认。
5. 保留可复用性，方便修复后用完全相同的清单再跑一遍回归。`,
    variables: [
      { name: 'workflow_goal', label: '批量编排目标', placeholder: '按统一清单审计全部 API 路由的鉴权与错误结构' },
      { name: 'target_items', label: '目标范围或文件集合', placeholder: 'src/routes/ 下的全部 *.ts 文件' },
      { name: 'checklist', label: '逐项检查清单', placeholder: '1) 拒绝未登录请求；2) 校验入参 schema；3) 返回标准错误 JSON' },
    ],
    anatomy: [
      { label: '代码驱动固定轨道', explanation: '用确定性脚本控制并发与阶段，避免临场编排走样。' },
      { label: '统一数据结构回传', explanation: '几十项并行审计也能干净汇总成一张可读表格。' },
      { label: '可复跑回归资产', explanation: '修复后直接重跑验证，口径完全一致。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Dynamic Workflows /run-workflow（antigravity.google/docs/learn/choosing-an-agent-pattern）。',
    tags: ['Antigravity', '/run-workflow', '批量编排', '巡检', '脚本化'],
  },
  'agy-goal-autonomous-brief': {
    title: 'Antigravity /goal 长程自治执行简报',
    summary: '把已批准的规格书、可检验验收标准和明确熔断红线交给 /goal，让 Agent 一气呵成推进至真正完工。',
    whenToUse: '规划已锁死、有客观测试/指标可自证的大型改造或迁移任务。',
    avoidWhen: '方向未定、需要中途频繁根据审美或产品感觉转向的探索工作。',
    prompt: `/goal 按已批准规格持续推进直至 **{{objective}}** 真正完成。

- **已批规格/计划**：{{spec_ref}}
- **客观验收标准（必须全部通过）**：
  {{acceptance_criteria}}
- **范围红线**：{{boundaries}}

运行规则：
- 常规可逆步骤持续执行，不要半途停下来发进度水文。
- 每个里程碑完成后都要重新跑新鲜验证，严禁复用陈旧绿灯。
- **仅在以下情况停下**：(a) 破坏性或外部授权操作需我确认；(b) 同一阻塞连续 3 次实质不同尝试仍失败；(c) 规格存在无法自洽的矛盾。
- 收尾用简明证据表将每条验收标准映射到命令输出。`,
    variables: [
      { name: 'objective', label: '端到端目标', placeholder: '将日志解析器改造为流式读取并消除内存尖峰' },
      { name: 'spec_ref', label: '已批计划文件路径', placeholder: 'docs/streaming-parser-plan.md' },
      { name: 'acceptance_criteria', label: '客观验收判据', placeholder: '单测全绿；100 MB 样本 RSS 低于 120 MB；构建通过' },
      { name: 'boundaries', label: '严禁触碰的边界', placeholder: '保持公共 API 签名不变，不新增运行时依赖' },
    ],
    anatomy: [
      { label: '先批计划再放权', explanation: '让 /goal 的自治力建立在已锁定的规格之上。' },
      { label: '可检验完工门槛', explanation: '用硬指标杜绝“看起来差不多了”就提前收工。' },
      { label: '三类停机熔断', explanation: '既不半途偷懒，也不在缺失授权或矛盾需求上空烧额度。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — /goal 命令（antigravity.google/docs/commands/goal）。',
    tags: ['Antigravity', '/goal', '长程自治', '验收门禁', '里程碑'],
  },
  'agy-context-as-ram-hygiene': {
    title: 'Antigravity「上下文当内存」瘦身与检查点',
    summary: '探索阶段结束后用 /compact 保留 @ 路径、报错与已锁决策，清理过期输出，并用 /btw 分流旁路小问题。',
    whenToUse: '大段代码探索刚结束、准备切入实现，或长对话开始积累大量过时快照变慢变笨时。',
    avoidWhen: '刚开场两三轮的极短新会话。',
    prompt: `/compact 仅保留推进 **{{next_milestone}}** 真正需要的工作记忆。

检查点清理规则：
1. **保留**：经核实的精确文件路径（\`@\` 引用而非整文件倾倒）、关键报错行、已锁定的架构决策以及验证命令（\`{{verify_cmd}}\`）。
2. **丢弃**：已放弃的试探分支、冗长终端输出、重复粘贴的全文和已被否决的猜测。
3. **提醒**：标注任何动码前必须重新从磁盘核对的潜在过期假设。

输出不超过 15 行的紧凑检查点后，立即开始执行 **{{next_milestone}}** 的第一步。（后续顺带想查的旁路小问题一律走只读 \`/btw\`，不污染主线。）`,
    variables: [
      { name: 'next_milestone', label: '下一阶段聚焦目标', placeholder: '实现 Token 刷新重试保护并补回归单测' },
      { name: 'verify_cmd', label: '需保留的验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '工作集内存心法', explanation: '保留指针和决定，及时清除拖慢注意力的历史垃圾。' },
      { label: '防过期快照误导', explanation: '逼 Agent 改代码前重读磁盘真相，不迷信摘要旧印象。' },
      { label: '压缩即衔接', explanation: '一轮完成上下文瘦身与新阶段启动，丝滑不断档。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Context windows and tokens（antigravity.google/docs/learn/context-and-tokens）。',
    tags: ['Antigravity', '/compact', '上下文管理', 'Token', '/btw'],
  },
  'agy-layered-verification-guardrails': {
    title: 'Antigravity 四层验证与防断言缩水审计',
    summary: '串联静态类型/Lint、单测、/browser 真机截图以及“先审测试 Diff”四道防线，兜住单元测试看不到的盲区。',
    whenToUse: '合入前端界面、API 契约或多文件改动前，担心单测全绿但页面白屏或断言被偷偷放宽时。',
    avoidWhen: '纯文字文档微调、无任何运行态或界面变更。',
    prompt: `交付 **{{feature_scope}}** 前执行 Antigravity 四层验证巡检：

1. **静态层（类型/Lint）**：运行 \`{{static_cmd}}\`，排查导入错误、类型不匹配与语法漂移。
2. **逻辑层（单元测试）**：新鲜运行 \`{{test_cmd}}\`，引用精确通过/失败数字。
3. **运行态视觉层（\`/browser\`）**：打开 \`{{preview_url}}\`，实际走通核心交互、检查控制台报错与目标视口布局并审看截图。
4. **诚信与护栏审计**：**先审测试 Diff**，确认零断言被删除、跳过或放宽；指出有哪些高危操作/密钥边界更适合写进 \`Deny\` 规则或 \`PreToolUse\` 钩子硬拦截。

输出 4 行验收表：\`层级 | 命令/检查 | 结论 | 证据或残余缺口\`。`,
    variables: [
      { name: 'feature_scope', label: '待验收功能或 PR 范围', placeholder: '响应式设置侧栏与深浅色主题切换' },
      { name: 'static_cmd', label: '类型检查/Lint 命令', placeholder: 'npx tsc --noEmit && npm run lint' },
      { name: 'test_cmd', label: '单元测试命令', placeholder: 'npm test' },
      { name: 'preview_url', label: '本地预览地址', placeholder: 'http://localhost:5173' },
    ],
    anatomy: [
      { label: '补齐单测盲区', explanation: '用真实浏览器渲染与控制台检查兜住假绿灯。' },
      { label: '先审测试 Diff', explanation: '防止靠放宽或删除断言制造虚假的测试通过。' },
      { label: '确定性安全兜底', explanation: '把真正危险的命令交由 Deny 规则和钩子强制拦截，而非口头劝说。' },
    ],
    originNote: '改编自 Google Antigravity 官方文档 — Verification and guardrails（antigravity.google/docs/learn/verification-and-guardrails）。',
    tags: ['Antigravity', '四层验证', '/browser', '护栏', '防作弊'],
  },
};

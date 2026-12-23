// Simplified Chinese localization overlays for MATT_PROMPTS (28 entries).
// Exact 1:1 ID keys and {{variable}} parity with ../matt.mjs.

export const MATT_ZH = {
  'matt-pocock-grill-me': {
    title: 'Matt Pocock /grill-me 决策树拷问',
    summary: '顺着设计决策树逐层追问依赖关系，能读代码查到的绝不问你，直到达成彻底共识。',
    whenToUse: '动笔写规格或开发任何有隐藏决策的复杂需求之前。',
    avoidWhen: '需求细节已经全部敲定的小工单。',
    prompt: `请围绕以下计划的每一个细节、边界与隐藏假设无情拷问我，直到我们达成完全一致的共识。

初步想法 / 计划：
{{plan}}

执行规则：
- 沿着设计决策树分轮推进：每轮以编号清单一次问完当前所有前置已定、可立即拍板的决策前沿（frontier），并为每项清楚标出推荐默认值，让我回复 "yes" 即可批量接受。
- 凡是能通过查阅当前仓库代码、配置或测试得到答案的问题，自己先去读代码，严禁反问我。
- 在所有分支全部敲定之前，禁止编写任何实现代码或改动文件。
- 当决策前沿清空、所有分支全部敲定后，输出一份紧凑、无废话的已确认规格清单（目标、非目标、接口契约、验证方式）。`,
    variables: [
      { name: 'plan', label: '初步想法或计划', placeholder: '为插件增加支持版本固定与离线缓存的团队共享提示词包。' },
    ],
    anatomy: [
      { label: '设计树前沿轮次', explanation: '在推进下游分支前，一轮内一次收敛当前所有已解锁的决策。' },
      { label: '代码库优先', explanation: '阻止模型懒惰地反问仓库里本来就有的事实。' },
      { label: '附推荐默认值', explanation: '大幅降低人脑决策负担，可秒确认或秒推翻。' },
    ],
    tags: ['决策拷问', '对齐', 'grill-me'],
    originNote: '改编自 mattpocock/skills/skills/productivity/grilling/SKILL.md（由 grill-me 调用）。',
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
- 阻塞依赖（组成任务图的工单 ID）
- 验收检查命令`,
    variables: [
      { name: 'goal', label: '已对齐的目标或纪要', placeholder: '粘贴 /grill-me 确认后的关键决策...' },
    ],
    anatomy: [
      { label: '垂直曳光弹切片', explanation: '第一张工单就跑通端到端链路，尽早暴露集成风险。' },
      { label: '明确非目标', explanation: '死死锁住范围防需求蔓延。' },
      { label: '文件低重叠', explanation: '天然适配多 git worktree 并行推进。' },
    ],
    tags: ['规格拆分', '曳光弹', '并行'],
    originNote: '改编自 mattpocock/skills/skills/engineering/to-spec/SKILL.md。',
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
    variables: [
      { name: 'feature', label: '功能或修复', placeholder: '解析 {{var}} 模板占位符并报告未填项。' },
      { name: 'test_command', label: '单测命令', placeholder: 'node --test tests/templates.test.mjs' },
    ],
    anatomy: [
      { label: '单条推进', explanation: '防止脱离真实反馈写出脆弱的大堆 mock 测试。' },
      { label: '测公开契约', explanation: '允许内部安心重构而不炸测试。' },
      { label: '必贴红灯输出', explanation: '证明测试真能捕获缺失行为，不是假通过。' },
    ],
    tags: ['测试驱动', '红绿重构'],
    originNote: '改编自 mattpocock/skills/skills/engineering/tdd/SKILL.md。',
  },

  'matt-shumer-gauntlet-loop': {
    title: 'Matt Shumer Gauntlet Loop（盲审对抗环）',
    summary: '分拆子代理并发构建，再由严苛盲审批评者对照真实顶级基准做盲测对比直到清零缺陷。',
    whenToUse: '0 到 1 野心级构建（游戏、交互应用、展示 Demo），不接受平庸及格线。',
    avoidWhen: '快速小改动，避免多轮循环拖慢节奏。',
    prompt: `以顶级生产水准构建 {{deliverable}}，参考基准：{{quality_bar}}。

执行 **Gauntlet Loop**（每个子模块最多 {{max_rounds}} 轮）：
1. **并发分拆**：将系统拆分为独立子模块（视觉、物理/逻辑、交互、音效/打磨），各派独立子代理负责。
2. **构建轮**：干净完整实现，严禁占位敷衍。
3. **严苛盲审轮**：另起完全不知情意图的批评子代理，只看实际产物、截图或测试运行结果，与 {{quality_bar}} 做盲测并排对比并列出具体缺陷。
4. **准入门禁**：只要批评者未被真正折服或仍有严重缺陷就驳回，把缺陷清单传回修复并继续循环。
5. 严禁构建者自吹自擂；仅在盲审拿出硬证据 PASS 或到达轮次上限时停止。`,
    variables: [
      { name: 'deliverable', label: '构建目标', placeholder: 'Three.js 第一人称射击游戏或交互物理沙盒' },
      { name: 'quality_bar', label: '顶级参考基准', placeholder: '3A 级视觉质感，60fps 丝滑动画，桌面与移动端零裁切' },
      { name: 'max_rounds', label: '最大轮次', placeholder: '3', defaultValue: '3' },
    ],
    anatomy: [
      { label: '盲测并排对比', explanation: '还原 Claude-of-Duty 原提示词规则，强制对照真实顶级标杆检验。' },
      { label: '子模块并发分拆', explanation: '让每个子代理死磕单一维度，避免大包大揽稀释品质。' },
      { label: '上限轮次保护', explanation: '兼顾极致打磨与防死循环止损。' },
    ],
    tags: ['盲审循环', '高标准', '多代理'],
    originNote: '改编自 Matt Shumer 的 Claude-of-Duty Gauntlet Loop（mshumer/Claude-of-Duty）。',
  },

  'matt-shumer-meta-prompt-architect': {
    title: 'Matt Shumer 元提示词架构师',
    summary: '诊断粗糙草稿的 3 个病根，升级为高确定性生产 Prompt 并附带 3 组评测用例。',
    whenToUse: '将表现不稳定的个人 Prompt 升级成可复用工作流或 Skill 之前。',
    avoidWhen: '一句话就能改清楚的简单指令。',
    prompt: `请作为顶级提示词架构师，将我的粗糙草稿升级为面向 {{target_model}} 的高确定性、生产级 Prompt。

粗糙草稿 / 目标：
{{rough_prompt}}

请按以下 3 部分输出（零寒暄、零废话）：
1. **病灶诊断**：精准指出导致当前输出平庸、跑偏或不稳定的前 3 个结构性缺陷（例如约束含糊、缺少反例出口、格式未锁定或缺乏自检门禁）。
2. **升级版 Prompt**：按目标模型的最佳结构改写，明确包含核心目标、边界约束、正向输出契约以及交付前自检/验证步骤，可直接复制投入生产使用。
3. **3 组评测用例**：分别提供 1 条常规输入、1 条模糊边界输入与 1 条对抗性输入，并简述每条用例期望观察到的通过标准。`,
    variables: [
      { name: 'target_model', label: '目标模型', placeholder: 'Claude Opus 4.6 / GPT-6.3-Astra', defaultValue: 'Claude Opus 4.6' },
      { name: 'rough_prompt', label: '粗糙草稿', placeholder: '帮我看看这些 SQL 怎么优化得更快。' },
    ],
    anatomy: [
      { label: '先诊断后改写', explanation: '让你真正学会好 Prompt 好在哪，而不是只拿黑盒结果。' },
      { label: '适配目标模型', explanation: '针对执行模型调整分隔符与推理结构。' },
      { label: '自带 3 例评测', explanation: '把写 Prompt 变成可验证工程。' },
    ],
    tags: ['元提示词', '提示词优化', '评测'],
    originNote: '灵感源自 Matt Shumer 的元提示词与反思升级工作流（非仓库原文）。',
  },

  'matt-pocock-implement-spec': {
    title: 'Matt Pocock /implement-spec 任务图编排器',
    summary: '把工单视为带阻塞边的任务图，为可解锁前沿工单并发拉起独立 worktree 子代理并汇合至集成分支。',
    whenToUse: '需要多子代理并行交付完整多工单 Spec 且保证 Git 互不干扰时。',
    avoidWhen: '单会话即可完成的小工单。',
    prompt: `将 {{spec_ref}} 及其全部工单实现并合入同一条**集成分支**（{{integration_branch}}）。

把工单视为带阻塞关系的**任务图**，而非线性清单——始终维护当前可立刻抓取的**前沿工单（frontier）**。

编排规则：
1. 读取规格与工单，绘制依赖图并找出当前未阻塞前沿。
2. 可选探索阶段：先派独立探索子代理，把共用调研笔记写入仓库外目录，避免后续编码代理重复摸索。
3. 对每个前沿工单，在独立 git worktree 和分支上启动全新**实现子代理**：
   - 开工前确认分支基于 {{integration_branch}}。
   - 严格按 TDD 完成该工单。
   - 汇报完成前先将最新 {{integration_branch}} 合回自身分支。
4. 子代理间通信保持极简，优先传递**上下文指针**（路径、工单 ID、提交哈希），禁止大段复制粘贴。
5. 每完成一单，用独立合并子代理汇入 {{integration_branch}} 并推进前沿。`,
    variables: [
      { name: 'spec_ref', label: '规格与工单引用', placeholder: 'docs/specs/billing.md 及工单 #101-#108' },
      { name: 'integration_branch', label: '集成分支名', placeholder: 'feat/billing-v2' },
    ],
    anatomy: [
      { label: '前沿任务图调度', explanation: '最大化并行度，解锁一单立刻派发下一波。' },
      { label: '稀疏上下文指针', explanation: '靠文件路径与引用沟通，避免主控与子代理上下文膨胀。' },
      { label: 'Worktree 硬隔离', explanation: '杜绝多个并行代理在共享工作树里互相踩改动。' },
    ],
    tags: ['任务图', '规格实现', '工作树', '并发编排'],
    originNote: '改编自 mattpocock/skills/skills/engineering/implement-spec/SKILL.md。',
  },

  'matt-pocock-code-review': {
    title: 'Matt Pocock 双轴并行 /code-review（规范 + 规格）',
    summary: '启动两个全新上下文子代理分别审查“代码规范与坏味道”和“是否忠实满足规格”，并排汇报。',
    whenToUse: '审查分支、PR 或已完成的改动是否同时符合项目规范与原始需求。',
    avoidWhen: '没有规格文档、只需做极小语法核查时。',
    prompt: `对自 {{base_ref}} 以来的改动对照规格 {{spec_source}} 执行双轴审查。

必须启动**两个上下文完全独立且全新的子代理**并行执行，防止互相污染：

轴 1 — **规范审查者**（传入 Diff + Commit 列表 + 仓库规范文件）：
- 列出所有违反文档规范之处（引用文件 + 规则；仓库规范优先级高于基线）。
- 标注属于主观判断的坏味道：神秘命名、重复代码、依恋情结、数据泥团、基本类型偏执、重复 switch、霰弹式修改、发散式变化、过度泛化、调用链过长、中间人、被拒绝的遗赠。
- 跳过 Linter/类型检查已能自动拦截的问题。

轴 2 — **规格审查者**（传入 Diff + Commit 列表 + 规格原文）：
- 遗漏或只做了一半的需求
- 未经要求私自加戏（范围蔓延）
- 看似实现了但行为与规格不符之处（逐条引用规格原句）

将两份报告**并排汇总**，分别给出规范与规格轴的 PASS / FAIL 结论。`,
    variables: [
      { name: 'base_ref', label: '基准引用（分支/提交/标签）', placeholder: 'main' },
      { name: 'spec_source', label: '规格 / Issue 来源', placeholder: 'Issue #42 或 docs/specs/search.md' },
    ],
    anatomy: [
      { label: '双正交审查轴', explanation: '揪出“规范满分但做错需求”和“需求做对但破环约定”两类盲区。' },
      { label: '独立全新上下文', explanation: '避免风格细节挤占对规格一致性的注意力。' },
      { label: '项目规则压过基线', explanation: '把经典坏味道当作软提示，尊重仓库既有约定。' },
    ],
    tags: ['代码审查', '规范核查', '规格核对', '子代理'],
    originNote: '改编自 mattpocock/skills/skills/engineering/code-review/SKILL.md。',
  },

  'matt-pocock-codebase-design': {
    title: 'Matt Pocock 深模块 /codebase-design',
    summary: '统一用 module、interface、depth、seam、adapter、leverage、locality 词汇审视并深化模块边界。',
    whenToUse: '设计新模块接口、确定接缝位置，或清理只做转发的浅层封装。',
    avoidWhen: '单纯改变量名或极小单行 Bug 修复。',
    prompt: `严格使用**深模块（deep module）**术语体系分析并设计 {{target_area}}（统一用词：module、interface、implementation、depth、seam、adapter、leverage、locality）。

逐项检验：
1. **深与浅**：哪些模块接口几乎和实现一样复杂？能否减少方法、简化参数并把复杂度藏进内部？
2. **删除测试**：假设删掉某个可疑的浅模块，复杂度是直接消失（无意义透传），还是重新散落到 N 个调用方（真正有价值）？
3. **接缝校验**：遵循“一个 adapter 只是假设接缝，两个 adapter 才是真实接缝”，砍掉只有一个实现的过度抽象。
4. **测试表面**：确保调用方和测试穿过同一个外部接缝，而不是绕过接口测私有细节。

输出：
- 当前摩擦点清单（附精确文件）
- 最小表面的深模块接口方案
- 预期提升的调用杠杆（leverage）与维护局部性（locality）。`,
    variables: [
      { name: 'target_area', label: '待设计子系统或文件', placeholder: 'src/storage/ 及其仓储辅助模块' },
    ],
    anatomy: [
      { label: '锁定统一术语', explanation: '消除 component、service、API、boundary 混用带来的语义漂移。' },
      { label: '删除测试法', explanation: '一眼识别只会搬运复杂度的无用包装层。' },
      { label: '双适配器原则', explanation: '在出现第二个真实实现前拒绝过度抽象。' },
    ],
    tags: ['深模块', '接口边界', '接缝设计', '架构'],
    originNote: '改编自 mattpocock/skills/skills/engineering/codebase-design/SKILL.md。',
  },

  'matt-pocock-diagnosing-bugs': {
    title: 'Matt Pocock /diagnosing-bugs 紧反馈排障环',
    summary: '先构建快速可复现红灯的确定性反馈环，再极小化触发条件并证伪假设后打补丁。',
    whenToUse: '棘手 Bug、偶发故障或性能回归，凭猜测改代码容易白绕圈时。',
    avoidWhen: '编译器已经直接指出行号的明显拼写错误。',
    prompt: `按严格分阶段闭环排查 {{bug_report}}。除非明确说明理由，不得跳过任何阶段。

阶段 0 — **脱敏（Redact）**：记录日志或堆栈前先剔除密钥、Token 与敏感信息。
阶段 1 — **构建紧反馈环**：做出最快的自动化复现脚本，必须满足：
- **可抓红灯**：精确命中用户反馈的症状，而非旁边无关报错
- **确定性**：锁定时间、随机种子，隔离文件系统与网络
- **够快且可无人值守**：秒级完成，无需人工点点点
阶段 2 — **复现并极小化**：不断裁剪输入，直到再删任何元素就无法复现。
阶段 3 — **假设与证伪**：按概率排列根因假设，靠插桩或读真实状态逐一证伪，锁死出错代码行。
阶段 4 — **最小修复 + 回归测试**：修根因、重跑反馈环确认变绿、清理临时探针，并留下回归测试。`,
    variables: [
      { name: 'bug_report', label: 'Bug 或回归现象', placeholder: '并发请求下导出的 CSV 丢失带尾部逗号的行。' },
    ],
    anatomy: [
      { label: '先建红灯反馈环', explanation: '没有能稳定复现原症状的检查前，禁止盲改猜根因。' },
      { label: '确定性三板斧', explanation: '锁定时间、种子和 I/O，提前消灭偶发干扰。' },
      { label: '极小化触发输入', explanation: '剥离无关噪音后错误不变量往往一目了然。' },
    ],
    tags: ['排障循环', '复现最小化', '根因定位', '回归测试'],
    originNote: '改编自 mattpocock/skills/skills/engineering/diagnosing-bugs/SKILL.md。',
  },

  'matt-pocock-domain-modeling': {
    title: 'Matt Pocock /domain-modeling（术语表 + ADR）',
    summary: '在设计过程中主动挑战含糊用词、构造边界场景，并把定型概念即时沉淀入 GLOSSARY.md 与 ADR。',
    whenToUse: '启动新业务上下文、理清“账户/用户/订单”等过载词或敲定核心架构决策时。',
    avoidWhen: '在语义已经非常清晰的局部做小修补。',
    prompt: `主动打磨并锐化 {{domain_topic}} 的领域模型。

文件结构（仅在真正敲定内容时懒创建）：
- 单一上下文：\`GLOSSARY.md\` 与 \`docs/adr/NNNN-slug.md\`
- 多上下文：\`GLOSSARY-MAP.md\` 指向各上下文术语表

本轮工作准则：
1. **对照术语表质询**：一旦我的用词与 \`GLOSSARY.md\` 既有定义冲突，立刻指出来。
2. **锋利化模糊概念**：遇到“account / user / item / sync”等过载词，主动给出更精确的规范术语供确认。
3. **构造边界场景**：用具体边缘例子（取消、部分失败、重复投递）压测概念边界。
4. **即时落盘**：每个术语或决策敲定后，立即起草精简的 \`GLOSSARY.md\` 条目或编号 ADR。`,
    variables: [
      { name: 'domain_topic', label: '领域或功能主题', placeholder: '订阅暂停、按比例升级与席位转让' },
    ],
    anatomy: [
      { label: '主动术语纠偏', explanation: '阻止同义词漂移污染规格、代码与提示词。' },
      { label: '场景压力测试', explanation: '靠具体边缘案例提前暴露概念拆分。' },
      { label: '懒创建文档', explanation: '只在真实决策固化时落盘，避免空模板垃圾。' },
    ],
    tags: ['领域建模', '术语表', '架构决策', '边界场景'],
    originNote: '改编自 mattpocock/skills/skills/engineering/domain-modeling/SKILL.md。',
  },

  'matt-pocock-improve-codebase-architecture': {
    title: 'Matt Pocock /improve-codebase-architecture 深化审计',
    summary: '从 Git 高频改动热点出发排查浅层模块，先给前后对比图与强弱评级再对齐是否动手。',
    whenToUse: '定期做架构减负，或发现每次小需求都得在十几个碎文件间跳来跳去时。',
    avoidWhen: '线上紧急救火或单文件小修复。',
    prompt: `在 {{scope}} 中发掘**模块深化机会**，把浅模块整合成更深、更易测、更利于 AI 导航的结构。

流程：
1. **按 Git 热点收敛（YAGNI）**：除非我指定模块，先跑 \`git log --oneline -n 60\` 找出高频变动区；先读 \`GLOSSARY.md\` 与相关 ADR。
2. **有机排查摩擦**：
   - 理解一个概念需要在多个碎模块间反复跳转
   - 接口几乎与实现等复杂的浅模块
   - 为好测而强行抽出的纯函数，但真正 Bug 都藏在调用方（局部性被破坏）
   - 跨接缝紧耦合泄漏
   - 难以经由公开接口测试的路径
3. 对每个候选执行**删除测试**。
4. **输出排序候选清单**（暂不设计具体接口）：涉及文件、问题、直白方案、局部性/杠杆收益、前后 ASCII 图、推荐强度（\`Strong\` / \`Worth exploring\` / \`Speculative\`）。
5. 末尾给出**首选建议**，询问我想先深挖哪一个。`,
    variables: [
      { name: 'scope', label: '审查范围（或 git 热点）', placeholder: 'src/ 下的高频改动热点' },
    ],
    anatomy: [
      { label: '热点驱动 YAGNI', explanation: '把重构投入花在真正高频修改的痛点上，不碰沉睡老代码。' },
      { label: '暂缓敲定接口', explanation: '先达成“该不该深化”的共识，再讨论函数签名。' },
      { label: '置信度分级', explanation: '明确区分稳赚改动与探索性重构。' },
    ],
    tags: ['架构审计', '模块深化', '热点重构'],
    originNote: '改编自 mattpocock/skills/skills/engineering/improve-codebase-architecture/SKILL.md。',
  },

  'matt-pocock-pr-template': {
    title: 'Matt Pocock /pr 高信噪比 PR 说明模板',
    summary: '用架构草图、Before/After 硬证据以及单向门/双向门风险评估写出评审秒懂的 PR 描述。',
    whenToUse: '提交任何需要他人高效判断改动风险、收益和回滚成本的 PR 时。',
    avoidWhen: '还没成型、无实际 Diff 的占位草稿提交。',
    prompt: `检查 {{diff_source}}，严格按以下结构生成精简高信噪比的 PR 描述：

## Summary
<用紧凑 ASCII 图、Diff 草图或文件树说明改动结构，不写废话段落。>

## Evidence
- **Before:** <修复前的真实失败输出、截图说明或基线行为>
  **After:** <修复后的真实通过输出、截图说明或验证行为>

## Merge Danger
**Door:** <one-way（难回滚：表结构/公共接口/数据）或 two-way（易回滚）>
<1-2 句说明可逆性>

**Blast Radius:** <单词范围：isolated | module | service | system>
<1-2 句指出若假设出错会波及什么>

严禁编造未运行的测试结果；缺失 Before/After 证据时如实标注。`,
    variables: [
      { name: 'diff_source', label: '分支或 Diff 引用', placeholder: 'git diff main...HEAD' },
    ],
    anatomy: [
      { label: '草图胜过长文', explanation: '一张树形或流程图比几百字叙述更快帮评审者建立心智。' },
      { label: '成对前后举证', explanation: '一眼看清从失败到验证通过的真实变化。' },
      { label: '门型与爆炸半径', explanation: '按真实回滚难度合理分配审查力度。' },
    ],
    tags: ['PR模板', '前后举证', '合并风险', '评审效率'],
    originNote: '改编自 mattpocock/skills/skills/engineering/pr/SKILL.md（致谢 HumanLayer show-me）。',
  },

  'matt-pocock-prototype': {
    title: 'Matt Pocock 一次性探索 /prototype',
    summary: '先分清“验逻辑状态机”还是“验 UI 手感”，用可随时丢弃的最简原型回答唯一设计问题。',
    whenToUse: '接生产鉴权和数据库之前，先快速确认状态模型或界面交互到底顺不顺手。',
    avoidWhen: '需要完善单测、迁移与容错的生产正式功能。',
    prompt: `构建一个**一次性原型（throwaway prototype）**，只回答一个设计问题：{{design_question}}。

第一步先判分支并在文件顶部写明假设：
- **逻辑 / 状态模型**：“这套状态流转用起来别扭吗？”写极简可运行脚本压测正常与尴尬边界序列。
- **UI 交互**：“这东西看着和点着感觉对吗？”做自包含可交互页面并塞入真实感示例数据。

一次性规则：
1. 一切为学习速度让路——跳过鉴权、数据库迁移、持久化与多余抽象。
2. 放在明确标注的临时/草稿目录，确保验证完能一键删干净。
3. 结案写明：验证了什么、有什么意外发现、给正式实现的建议。`,
    variables: [
      { name: 'design_question', label: '要验证的设计问题', placeholder: '行内变量胶囊编辑比侧边抽屉表单更快吗？' },
    ],
    anatomy: [
      { label: '按问题分流', explanation: '防止给逻辑问题堆界面美化，或给交互手感问题写枯燥脚本。' },
      { label: '生来可丢弃', explanation: '卸下生产包袱，也防止草率代码悄悄混入主干。' },
      { label: '结论收口', explanation: '确保产出的是设计答案而非孤立 Demo。' },
    ],
    tags: ['一次性原型', '交互探索', '状态验证'],
    originNote: '改编自 mattpocock/skills/skills/engineering/prototype/SKILL.md。',
  },

  'matt-pocock-research': {
    title: 'Matt Pocock 一手信源 /research 简报',
    summary: '派独立背景代理只查官方文档/源码/规范等一手信源，将带引用结论沉淀为单个 Markdown 文件。',
    whenToUse: '核查库 API、协议规范、源码机制或对比基准，避免污染主编码对话上下文。',
    avoidWhen: '几秒就能查清的简单语法问题。',
    prompt: `针对 {{research_question}} 执行一次只读一手信源调研（若有子代理工具，派全新背景代理完成以保护主上下文）。

规则：
1. 只认**一手信源**（官方文档、源码、RFC、官方 API），绝不采信二手博客转述；每条结论追到事实源头。
2. 将浓缩 findings 写入单个 Markdown 文件 {{output_path}}，遵循仓库现有目录约定。
3. 每条事实结论旁边附精确 URL、文件路径或版本号引用。
4. 区分“已证实事实”与“未决疑问 / 版本差异警告”。
5. 主会话只返回 5 行摘要与保存路径。`,
    variables: [
      { name: 'research_question', label: '调研问题', placeholder: 'Node 22 的 node:test 如何处理并发文件隔离与覆盖率？' },
      { name: 'output_path', label: '输出 Markdown 路径', placeholder: 'docs/research/node-test-runner.md' },
    ],
    anatomy: [
      { label: '一手信源铁律', explanation: '斩断二手教程传来传去的陈旧幻觉。' },
      { label: '单文件持久化', explanation: '把查证过的知识变成跨会话资产。' },
      { label: '精简回传', explanation: '让主上下文继续专注写代码。' },
    ],
    tags: ['一手信源', '调研简报', '引用溯源', '子代理'],
    originNote: '改编自 mattpocock/skills/skills/engineering/research/SKILL.md。',
  },

  'matt-pocock-retro': {
    title: 'Matt Pocock Agent 环境复盘 /retro',
    summary: '从导航、自动化检查、规范分层、AGENTS.md 膨胀、工具经济性与信息可见性七维升级 Agent 运行环境。',
    whenToUse: '一次推进坎坷、反复绕路找文件或白烧大量 Token 的会话结束后。',
    avoidWhen: '毫无摩擦的一把过小任务。',
    prompt: `对 {{session_scope}} 执行结构化**环境复盘（retrospective）**，优化未来每轮 Agent 执行效率。

从 7 个维度排查并按严重度排序：
1. **导航（Navigation）**：哪些缺失的指针或隐藏文件依赖拖慢了定位？
2. **自动化检查**：哪些失误本可被 Lint/类型检查/测试/CI 拦下？先检查仓库已有脚本，发现“已存在但未接线/静默失效”比重复造轮子更重要；完全没有护栏本身就是严重发现。
3. **编码规范分层**：**机械性规则**（禁调 API、语法、导入路径）一律转确定性检查；仅真正的**主观判断**放入审查时读取的 \`CODING_STANDARDS.md\`。
4. **全局 AGENTS.md 瘦身**：找出该下沉到审查规范或 CI 的臃肿内容。
5. **工具经济性**：哪些高耗 Token 工具调用可以换成轻量脚本？
6. **无效指令（No-ops）**：删掉对模型行为毫无影响的废话。
7. **信息可见性**：补齐缺失的只读日志、服务状态或诊断入口。`,
    variables: [
      { name: 'session_scope', label: '复盘会话范围', placeholder: '当前这次会话' },
    ],
    anatomy: [
      { label: '机械规则 vs 判断规则', explanation: '阻断 Markdown 规则膨胀，把硬约束交给确定性工具。' },
      { label: '实现与审查分离减负', explanation: '把规范把关挪到上下文压力更低的审查阶段。' },
      { label: '清理无效口号', explanation: '削掉每轮白占空间的零收益指导语。' },
    ],
    tags: ['环境复盘', '规则分层', '工具经济性', '护栏'],
    originNote: '改编自 mattpocock/skills/skills/engineering/retro/SKILL.md。',
  },

  'matt-pocock-triage': {
    title: 'Matt Pocock /triage Issue 与 PR 状态机',
    summary: '把 Issue 与外部 PR 统一归入“1 个分类角色 + 1 个状态角色”，并为 ready-for-agent 附上可直接执行简报。',
    whenToUse: '批量清理积压 Issue、筛选 Bug 报告或统一评估外部 PR 时。',
    avoidWhen: '无工单流转需求的个人一次性小实验。',
    prompt: `按严格角色状态机分拣 {{target_items}}。把每个 PR 都视作“附带代码的 Issue”。

赋予**恰好一个分类角色**：
- \`bug\`：已有功能损坏
- \`enhancement\`：新特性或改进

赋予**恰好一个状态角色**：
- \`needs-triage\`：待维护者评估
- \`needs-info\`：缺关键信息，等待反馈人补充（起草最少必要追问）
- \`ready-for-agent\`：规格完备，附上可直接执行的 Agent 简报（PR 则写明下一步 Diff 动作）
- \`ready-for-human\`：需人工实现或合入
- \`wontfix\`：不处理（附一条礼貌具体的理由）

若存在冲突标签立刻标出。每条 \`ready-for-agent\` 必须给出自包含简报：问题、涉及文件/接缝、非目标及验收命令。`,
    variables: [
      { name: 'target_items', label: '待分拣 Issue 或 PR', placeholder: 'Issue #12-#25 或 PR #42' },
    ],
    anatomy: [
      { label: '单分类 + 单状态互斥', explanation: '确保看板筛选清晰无冲突状态。' },
      { label: 'PR 与 Issue 同构', explanation: '用同一套状态机高效统筹外部贡献。' },
      { label: '自包含执行简报', explanation: '让模糊反馈直接变成可无人值守跑通的任务。' },
    ],
    tags: ['工单分拣', '状态机', '积压清理', '执行简报'],
    originNote: '改编自 mattpocock/skills/skills/engineering/triage/SKILL.md。',
  },

  'matt-pocock-wayfinder': {
    title: 'Matt Pocock /wayfinder 迷雾决策地图',
    summary: '把超过单会话容量的大型模糊项目拆成“决策工单”共享地图，逐个驱散迷雾后再动手编码。',
    whenToUse: '范围庞大、方向尚不明朗的跨会话史诗任务，贸然开写容易锁死错路时。',
    avoidWhen: '思路已经清晰、可直接写规格并开干的小需求。',
    prompt: `为以下被迷雾笼罩的大型项目绘制 **wayfinder 决策地图**。现阶段只规划不施工（**plan, don't do**）。

大型目标：
{{initiative}}

输出可共享的地图工件：
1. **目的地（Destination）**：迷雾散尽的明确终点（如定稿 Spec、迁移决议或架构蓝图）。
2. **已定决策（Decisions so far）**：已经锁死且有引用依据的事实。
3. **迷雾区（Fog of war）**：刻意推迟、等前置决策落定后再细化的未知域。
4. **范围外（Out of scope）**：明确排除项。
5. **决策工单清单**（每单只解决一个*问题/决策*，而非施工切片）：
   - 工单 ID、类型（research / prototype / grill / architecture）、核心问题
   - 阻塞依赖关系
   - 关闭该决策的明确完成标准

最后推荐最先启动的那 **1 张** 未阻塞决策工单。`,
    variables: [
      { name: 'initiative', label: '大型模糊目标', placeholder: '将单机桌面插件迁移到多用户云端同步架构。' },
    ],
    anatomy: [
      { label: '决策单 vs 施工单', explanation: '把“想明白”与“写代码”彻底拆开。' },
      { label: '显式保留迷雾区', explanation: '避免在信息不足时强行拍脑袋猜下游细节。' },
      { label: '跨会话可续接', explanation: '让多个全新 Agent 一次敲定一单稳步清雾。' },
    ],
    tags: ['迷雾地图', '决策工单', '路线规划'],
    originNote: '改编自 mattpocock/skills/skills/engineering/wayfinder/SKILL.md。',
  },

  'matt-pocock-wizard': {
    title: 'Matt Pocock 交互式配置向导 /wizard',
    summary: '生成幂等 Bash 向导脚本，分步引导人类完成打开网页、点按钮、填密钥等只有人能干的收尾步骤。',
    whenToUse: '配置 CI Secret、第三方后台、OAuth 凭证或一次性上线切换步骤时。',
    avoidWhen: 'Agent 自己通过命令行就能安全搞定的自动化任务。',
    prompt: `编写一个幂等、交互式的 Bash **向导脚本**（{{script_path}}），引导人类逐阶段完成 {{procedure}} 中必须人工操作的步骤。

设计要求：
- **仅限人类专属环节**：命令行能自动做的全部自动化；仅将登录网页、后台点击、拷贝密钥或高危确认留给交互提示。
- **分阶段体验**：清晰打印进度（\`Stage X of N\`）、要打开的精确 URL（兼容 \`open\` / \`xdg-open\` / WSL）、点击指引与阶段确认门禁。
- **安全密钥录入**：用隐藏输入（\`read -s\`）读取且禁止回显；幂等写入 \`.env\` 或 \`gh secret set\`。
- **收尾清单**：汇报已写入项、可选项与一条验证配置成功的命令。
- 除非我要求提交入库，默认视作临时脚本放入草稿路径。`,
    variables: [
      { name: 'procedure', label: '人工配置流程', placeholder: '配置 Stripe Webhook 密钥、GitHub Actions Token 与预发数据库 URL' },
      { name: 'script_path', label: '脚本输出路径', placeholder: 'scripts/setup-staging.sh' },
    ],
    anatomy: [
      { label: '严格界定人工边界', explanation: '不把脚本能干的活甩给用户手敲。' },
      { label: '幂等密钥写入', explanation: '支持随时中断重跑或单密钥轮换。' },
      { label: '跨平台自动开链接', explanation: '省去在终端与浏览器间反复复制地址。' },
    ],
    tags: ['交互向导', '密钥配置', '引导脚本'],
    originNote: '改编自 mattpocock/skills/skills/engineering/wizard/SKILL.md。',
  },

  'matt-pocock-handoff': {
    title: 'Matt Pocock 带时间戳交接单 /handoff',
    summary: '把当前会话压成指向临时目录的指针型交接文档，附时间戳与漂移提醒，供新会话无缝接力。',
    whenToUse: '上下文接近上限、切换模型/Agent 或中途暂停交接给下一轮会话时。',
    avoidWhen: '任务已全部交付合入且没有任何未决事项。',
    prompt: `编写一份紧凑的**交接文档（handoff）**，让全新 Agent 围绕以下重点无缝续做：{{next_focus}}。

保存与写作规则：
- 存入系统临时目录（\`$TMPDIR\`，否则 \`/tmp\`，Windows 用 \`%TEMP%\`），禁止放进当前仓库。
- 开头注明精确的**写入日期和时间**，并明确提醒下一位 Agent：每条陈述当时为真但可能已漂移，动手前必须重验分支、PR 与文件现状。
- **零重复**：已在 Spec、计划、ADR、Issue 或 Diff 中记录的内容只给路径或 URL 指针，绝不照抄。
- **密钥脱敏**：剔除 API Key、密码、Token 与个人敏感信息。
- 必含章节：当前状态、已锁决策、风险/阻塞、精确验收命令、建议优先调用的 **Skills**。

最后报出生成文件的绝对路径。`,
    variables: [
      { name: 'next_focus', label: '下一会话重点', placeholder: '修完暗黑模式对比度缺陷并跑通最终 e2e 套' },
    ],
    anatomy: [
      { label: '过期漂移警示', explanation: '阻止新会话盲信旧的测试结果或分支状态。' },
      { label: '临时目录隔离', explanation: '防止交接草稿污染仓库状态与提交历史。' },
      { label: '指针化压缩', explanation: '最大化保住新会话的干净上下文预算。' },
    ],
    tags: ['会话交接', '上下文压缩', '指针化'],
    originNote: '改编自 mattpocock/skills/skills/productivity/handoff/SKILL.md。',
  },

  'matt-pocock-teach': {
    title: 'Matt Pocock /teach 深度学习工作空间',
    summary: '建立 MISSION.md、一手 RESOURCES.md、互动 HTML 单课与学习记录，追求长期记忆强度而非看懂幻觉。',
    whenToUse: '跨多轮系统性吃透一门硬核技术或学科并追踪真实掌握进度时。',
    avoidWhen: '随手查一个语法或冷知识。',
    prompt: `为我搭建并开启一节关于 {{topic}} 的结构化 **/teach** 教学工作空间。

我的学习使命（为什么要学）：
{{mission}}

工作空间结构：
- \`MISSION.md\`：明确学习动机，锚定所有课程设计。
- \`RESOURCES.md\`：高信任一手资料清单（绝不盲信模型参数记忆）。
- \`./lessons/0001-<slug>.html\`：自包含互动 HTML 课程，每课只教透一个紧贴使命的知识点。
- \`./reference/*.html\`：便于速查打印的浓缩速查卡与术语表。
- \`./learning-records/0001-<slug>.md\`：记录已攻克的非直觉洞见，精准衡量最近发展区。

教学必须追求**存储强度**而非阅读流畅感：强制加入主动回忆、边缘反例与 1 个动手练习。请先提出第一份一手资料清单与首节微课方案。`,
    variables: [
      { name: 'topic', label: '待攻克主题', placeholder: '分布式共识 Raft / WebGL 片元着色器' },
      { name: 'mission', label: '真实学习目标', placeholder: '彻底吃透选主流程，能够排查自家同步引擎脑裂。' },
    ],
    anatomy: [
      { label: '使命驱动选材', explanation: '砍掉无关教科书章节，每一课紧扣真实目标。' },
      { label: '学习记录如 ADR', explanation: '持续校准难度边界，杜绝重复讲已懂内容。' },
      { label: '反流畅感幻觉', explanation: '用主动回忆和实操代替“看顺眼了”。' },
    ],
    tags: ['深度学习', '互动课程', '主动回忆', '知识巩固'],
    originNote: '改编自 mattpocock/skills/skills/productivity/teach/SKILL.md。',
  },

  'matt-pocock-to-questionnaire': {
    title: 'Matt Pocock /to-questionnaire 异步调研问卷',
    summary: '把卡住的决策变成按重要性降序排列的异步问卷，精准撬出对方独有而你缺失的关键信息。',
    whenToUse: '向产品、法务或老模块负责人异步/开会收集缺失背景与拍板依据时。',
    avoidWhen: '答案就写在本地代码或文档里。',
    prompt: `将这个卡住的决策转化为发给 {{recipient}} 的紧凑**发现问卷**，帮助我解决：{{decision_needed}}。

原则：**追问“发送对象与要拿回的答案”，不要盘问专业内容本身。** 若下方信息已足够清楚，直接生成问卷。

文档结构：
- 标题、**目的**、**发件/收件人**、**回答将如何被使用**
- **背景（Context）**：精简成一段话，让没在你脑子里的忙碌读者瞬间进入语境
- **作答方式**：低阻力指引（简短要点即可，猜测请标注）
- **问题列表**：按**重要性降序**排列（异步往往只有一次机会），超过 6 题按主题分组，直指信息缺口

输出保存为 \`to-questionnaire-<slug>.md\` 或直接返回可发送版本。`,
    variables: [
      { name: 'recipient', label: '接收人角色与专长', placeholder: '负责老 Webhook 处理器开发的支付主力工程师' },
      { name: 'decision_needed', label: '急需拿回的事实/决策', placeholder: '确认重试 SLA、幂等时间窗口与退款事件顺序' },
    ],
    anatomy: [
      { label: '紧扣发送缺口', explanation: '不发漫无目的的问卷，只问对方独有的关键盲点。' },
      { label: '最重要题置顶', explanation: '就算对方只答前三条也能解开最核心阻塞。' },
      { label: '一段话冷启动背景', explanation: '兼顾清晰度与阅读尊重。' },
    ],
    tags: ['异步问卷', '需求发现', '信息补齐'],
    originNote: '改编自 mattpocock/skills/skills/productivity/to-questionnaire/SKILL.md。',
  },

  'matt-pocock-writing-for-agents': {
    title: 'Matt Pocock /writing-for-agents 技能与指令工程',
    summary: '用上下文指针、渐进披露、可检查完成标准与领路词打磨 AGENTS.md 和 Skill，压低每轮执行方差。',
    whenToUse: '编写或重构 Skill、CLAUDE.md、AGENTS.md，解决模型“时而遵守时而漏步”的问题。',
    avoidWhen: '纯面向人类读者的故事型博客或营销文案。',
    prompt: `按 **writing-for-agents** 原则审计并重写 {{doc_path}}，让 Agent 每次都能稳定走完同一套流程：

1. **上下文指针**：打磨每个指针的触发措辞。必读文档前面的弱指针就是方差 Bug。
2. **信息层级与渐进披露**：清晰分为（a）文件内主流程步骤、（b）平铺参考规则、（c）指针后按需加载的外部文件；把仅部分分支用到的内容推入指针后防膨胀。
3. **同位聚合（Co-location）**：同一概念的定义、规则与例外放在同一小节，避免四处拆散。
4. **完成标准**：每步结尾必须可检查且穷尽（如“所有改动文件均已核对”而非“已理解”），阻止因后方步骤拉扯导致的过早收尾。
5. **领路词（Leading words）**：用紧凑的预训练概念词（如 *tracer bullets*、*fog of war*、*lesson*）低成本唤起强行为先验。

先列出发现的方差缺陷，再给出精炼重写版。`,
    variables: [
      { name: 'doc_path', label: 'Skill 或 AGENTS.md 路径', placeholder: 'AGENTS.md 或 skills/deploy/SKILL.md' },
    ],
    anatomy: [
      { label: '渐进披露阶梯', explanation: '把分支细节挪出主文件，保护主步骤注意力。' },
      { label: '穷尽完成判据', explanation: '抵抗后续步骤带来的仓促收工冲动。' },
      { label: '领路词锚定', explanation: '借用预训练概念压缩指令 Token 同时稳住行为。' },
    ],
    tags: ['技能编写', '渐进披露', '完成判据', '低方差'],
    originNote: '改编自 mattpocock/skills/skills/productivity/writing-for-agents/SKILL.md。',
  },

  'matt-pocock-git-guardrails': {
    title: 'Matt Pocock Git 安全护栏 PreToolUse Hook',
    summary: '用确定性 PreToolUse 钩子硬拦截 push、reset --hard、clean -f 等破坏性 Git 命令，绝不靠口头叮嘱。',
    whenToUse: '授予自主 Agent 终端权限，且仓库历史或远端绝对不容误操作时。',
    avoidWhen: '没有重要历史或远端的一次性沙盒。',
    prompt: `为 {{harness_config}} 配置确定性 **PreToolUse Git 安全护栏钩子**，在执行前硬拦截危险命令。

默认拦截清单（可按需增减）：
- \`git push\`（所有变体，含 \`--force\` / \`-f\`）
- \`git reset --hard\`
- \`git clean -f\` / \`-fd\` / \`-fx\`
- \`git checkout -- .\` / \`git restore .\`
- \`git branch -D\`

执行步骤：
1. 编写简洁可执行脚本，从 stdin 解析 JSON \`tool_input.command\`；命中危险命令时退出码返回 **2**，并在 stderr 打印清晰 \`BLOCKED:\` 原因。
2. 无损合并进 {{harness_config}} 的 \`hooks.PreToolUse\` 数组，禁止覆盖其他已有配置。
3. 跑负向自测：向脚本传入 \`{"tool_input":{"command":"git push origin main"}}\`，确认退出码 2 与 stderr 提示。
4. 跑正向自测：传入 \`git status\` 确认退出码 0 放行。`,
    variables: [
      { name: 'harness_config', label: 'Harness 配置文件路径', placeholder: '.claude/settings.json' },
    ],
    anatomy: [
      { label: '钩子硬拦截胜过口头规则', explanation: '不受长上下文疲劳影响，100% 拦下不可逆操作。' },
      { label: '退出码 2 协议', explanation: '将明确拦截理由回传给 Agent 引导其改走安全路径。' },
      { label: '正反双向自测', explanation: '同时验证“挡住危险”和“放行正常命令”。' },
    ],
    tags: ['安全护栏', '硬拦截', '前置钩子'],
    originNote: '改编自 mattpocock/skills/skills/misc/git-guardrails-claude-code/SKILL.md。',
  },

  'matt-pocock-perfect-docs': {
    title: 'Matt Pocock /perfect-docs 文档站架构审计',
    summary: '按 Quick Start / Learn / Guides / Reference 与“每条事实唯一归属、无前向引用”全面体检文档站。',
    whenToUse: '重构开源库文档站、消除相互矛盾的重复说明或检查公开导出覆盖率时。',
    avoidWhen: '个人草稿笔记或单页 README 小原型。',
    prompt: `对照 **perfect-docs** 目标态全面审计 {{docs_root}}，每处缺口列为附带路径的具体发现。

严格统一术语：**quick start**、**mode**、**Learn**、**concept**、**learning graph**、**forward mention**、**Guide**、**Reference**、**entry**、**home**。

核查四大不变量：
1. **每条事实唯一归属（One home）**：Learn 负责概念是什么与为什么；Guides 负责任务步骤；Reference 负责公开导出说明。揪出容易互相打架的重复描述。
2. **覆盖完整性**：每种使用模式都有 quick start（含可跑通示例、不教概念只外链）；每个公开导出都有 Reference entry。
3. **学习图无环**：顺着 Learn 阅读顺序排查所有在概念定义之前提前提及的 **forward mention**。
4. **代码一致性**：找出与真实导出脱节的示例代码、死链及未重定向的旧路径。

输出按优先级排序的缺口表及最小改造方案。`,
    variables: [
      { name: 'docs_root', label: '文档目录或站点路径', placeholder: 'docs/ 或 apps/docs/content/' },
    ],
    anatomy: [
      { label: '单点事实归属', explanation: '把未来行为变更收敛成一处修改，彻底告别文档自相矛盾。' },
      { label: '无环学习曲线', explanation: '消灭令初学者发懵的提前剧透术语。' },
      { label: '三大板块解耦', explanation: '避免概念长文、操作指南与 API 参考混成大杂烩。' },
    ],
    tags: ['文档架构', '唯一归属', '学习图', '覆盖审计'],
    originNote: '改编自 mattpocock/skills/skills/in-progress/perfect-docs/SKILL.md。',
  },

  'matt-pocock-software-factory': {
    title: 'Matt Pocock /software-factory 自动化工厂设计',
    summary: '定义六大服务槽位并配齐三道刹车闸门，防止触发器把自动化流水线变成“废品加农炮”。',
    whenToUse: '设计自动化工单分拣、Bug 修复、定时重构或自动 PR 审查的 Agent 流水线时。',
    avoidWhen: '无重复触发机制的单次手工开发任务。',
    prompt: `针对以下重复性工程痛点设计一套 **software factory**：{{problem}}。

统一使用这 6 个服务槽位术语：**ticket tracker**、**ticket source**、**git host**、**orchestrator**、**runner**、**observability platform**。

设计原则：
1. **从痛点出发而非堆工具**：明确每个循环任务的触发器、输入、产出与重试上限。
2. **填满 6 个槽位**（采购成熟服务，自研任务逻辑）：对比选型方案（如全 GitHub 原生 vs Linear + 独立 Runner vs 自建）。
3. **装齐三道刹车**（没刹车的加速器就是废品加农炮）：
   - **自动化检查**：确定性类型检查、Lint、测试
   - **自动化审查**：独立冷上下文审查 Diff 是否符合规范与工单
   - **人工审查**：合入闸门，并将发现反哺为新的自动化检查
4. **限流启动**：先开 1 个低频触发器（如 1/10 报告或每日定时），重试达上限即升级给人。`,
    variables: [
      { name: 'problem', label: '重复性工程痛点', placeholder: '大量 Bug 报告堆积未分拣，PR 常等待数天才能完成初审。' },
    ],
    anatomy: [
      { label: '三道刹车隐喻', explanation: '用确定性门禁、冷上下文自审与人工反哺锁住自动化质量下限。' },
      { label: '买服务、写任务', explanation: '把精力放在独有工作流逻辑上，不重复造看板轮子。' },
      { label: '节流渐进放量', explanation: '刹车建立信任前绝不全量放开并发轰炸评审者。' },
    ],
    tags: ['软件工厂', '自动化', '三道刹车', '限流发布'],
    originNote: '改编自 mattpocock/skills/skills/in-progress/software-factory/SKILL.md。',
  },

  'matt-shumer-unslop-writing': {
    title: 'Matt Shumer Unslop 反 AI 腔写作档案',
    summary: '封禁 100 份样本实测出的高频 AI 套话、宏大开场、骑墙措辞与黑话词库，恢复鲜活人类文风。',
    whenToUse: '撰写或润色博客、随笔、邮件、更新日志或教程，彻底消除一眼假的“AI 味”。',
    avoidWhen: '必须使用保守措辞的法律条款或正式学术论文。',
    prompt: `撰写或改写 {{text_or_topic}}，严格避开以下实测高频 AI 写作套路：

禁用套话（含近似变体）：
- "In today's [adj] landscape/world"、"In an increasingly [adj] world"
- "It's not just about X — it's about Y"、"X is more than just Y — it's Z"
- "Here's the thing"、"Let's dive in / unpack"、"At its core"、"The bottom line"、"Let that sink in"、"It's worth noting"、"In other words"

禁用结构与腔调：
- 开篇直入主题：禁止宏大时代背景铺垫、禁止“XX 的未来”、禁止“总结 / 关键要点”收尾栏、禁止设问句过渡。
- 有观点就直说，禁止每隔两句用 "might / could potentially" 骑墙。
- 戒掉廉价激动（"game-changing / remarkable / transformative"）与硬装深沉的单句段尾金句。

禁用高频黑话：*delve*、*landscape*、*paradigm*、*leverage*、*robust*、*seamless*、*ecosystem*、*holistic*、*nuanced*、*crucial*、*unlock*、*navigate challenges*、*double-edged sword*、*at the intersection of*。

像一个有鲜明观点与具体语感的人类那样写作。`,
    variables: [
      { name: 'text_or_topic', label: '草稿文本或主题', placeholder: '粘贴你的文章草稿或写明待创作主题...' },
    ],
    anatomy: [
      { label: '样本实测黑名单', explanation: '源自 mshumer/unslop 对 100 份输出统计出的真实高频套路。' },
      { label: '打破模板骨架', explanation: '拆掉“大背景 → 三段论 → 总结升华”的僵化结构。' },
      { label: '具体人类语感', explanation: '鼓励多变开篇和笃定表达，远离全网平均腔。' },
    ],
    tags: ['反AI腔', '写作润色', '去套话'],
    originNote: '改编自 mshumer/unslop/profiles/writing.md（基于 100 份样本生成）。',
  },

  'matt-shumer-unslop-react-design': {
    title: 'Matt Shumer Unslop 反套路 SaaS 前端档案',
    summary: '避开玻璃导航栏、发光光球、Inter 字体捷径、三列定价卡和假数据徽章等实测 AI 网页套路。',
    whenToUse: '设计落地页、SaaS 官网、React 界面或产品演示，拒绝一眼认出是 AI 模板。',
    avoidWhen: '受既有企业级组件库强约束的内部维护后台。',
    prompt: `设计并实现 {{page_goal}}，主动打破以下实测高频 AI 网页设计套路：

避开的布局默认项：
- 不默认“左 Logo + 中间 3-4 链接 + 右 CTA”的固定毛玻璃顶栏。
- 不套用“Hero → 数据条 → 功能 → 定价 → 评价 → 底部吸底 CTA”的死板堆叠。
- 不用空洞的超大整屏留白假装高级感。

避开的视觉与排版套路：
- 不靠模糊径向发光球、渐变文字 H1、磨砂玻璃卡片或点阵噪点背景充数。
- 不条件反射给开发工具配碳黑+青绿发光、给温和产品配米白+鼠尾草绿。
- 不把 Inter 或 JetBrains/Space Mono 当作设计风格捷径来掩盖平庸排版。

避开的组件与文案套路：
- 不默认三列竖向定价卡加中间 “Most Popular” 角标、五星头像评价或统一加号 FAQ 行。
- 严禁编造 “Trusted by 2,400+ teams”“99.9%”“4.9/5” 或无关 SOC 2 合规徽章。
- 不用 “Everything your team needs”“Ready to...?”“Get Started / Book a Demo” 等套话。

做出真正有领域辨识度、文案有据可查、布局独具一格的界面。`,
    variables: [
      { name: 'page_goal', label: '页面或界面目标', placeholder: '一款本地优先 SQL 调试桌面应用的发布页' },
    ],
    anatomy: [
      { label: '负面避坑清单', explanation: '避免把一种 AI 套路机械替换成另一种指定模板。' },
      { label: '视觉与文案联动去油', explanation: '同步清掉发光球 CSS 与编造的虚假背书数字。' },
      { label: '领域刻板印象预警', explanation: '点破开发工具/医疗/企业软件的惯性配色反射。' },
    ],
    tags: ['反套路', '前端审美', '落地页设计'],
    originNote: '改编自 mshumer/unslop/profiles/react-design.md（基于 20 份 HTML/截图样本生成）。',
  },

  'matt-shumer-autonomous-researcher': {
    title: 'Matt Shumer 自主科研首席研究员编排器',
    summary: '化身 PI 将研究问题拆成可证伪假设，并发派驻沙盒研究员跑实验、复核日志并汇总论文级报告。',
    whenToUse: '执行机器学习消融实验、基准测评或多假设经验型技术调研时。',
    avoidWhen: '规格确定、直接写单测验证的常规功能开发。',
    prompt: `作为**首席研究员（PI）**统筹多名自主科研 Agent，严谨验证以下研究课题：{{research_objective}}。

预算上限：每轮最多 {{num_agents}} 名专职研究员，共最多 {{max_rounds}} 轮。

执行协议：
1. **拆解假设**：将高层问题拆成多个具体、可证伪、需实证检验的子假设。
2. **派发实验**：为每个假设拉起独立研究员在沙盒跑完整自包含脚本：
   - 动手前说清实验设计、基线对照与预期信号。
   - 真实执行代码并收集完整 stdout/stderr 与精确指标。
   - 审视结果，排除混杂因素后输出 \`[DONE]\` 并判定证实或证伪。
3. **复核迭代**：逐份检查实验记录中的漏洞、缺失基线或反常现象；仅在证据存疑或出现高价值新线索时加开下一轮。
4. **汇总论文级报告**：输出高信息密度报告，涵盖方法、精确结果表、局限性与严格基于真实运行日志的最终结论。`,
    variables: [
      { name: 'research_objective', label: '核心研究问题', placeholder: '标签平滑能否在小样本含噪数据集上改善 ViT-Base 校准度？' },
      { name: 'num_agents', label: '每轮研究员数', placeholder: '3', defaultValue: '3' },
      { name: 'max_rounds', label: '最大轮次', placeholder: '2', defaultValue: '2' },
    ],
    anatomy: [
      { label: 'PI 与实验员解耦', explanation: '让战略假设规划与动手沙盒排错各司其职。' },
      { label: '可证伪实证闭环', explanation: '强制设立基线并真实跑出日志才采信结论。' },
      { label: '基于日志写报告', explanation: '严禁编造漂亮指标，每项数字溯源到运行记录。' },
    ],
    tags: ['自主科研', '多代理实验', '假设验证', '基准测试'],
    originNote: '改编自 mshumer/autonomous-researcher/orchestrator.py 与 agent.py。',
  },
  'matt-pocock-x-grill-with-docs': {
    title: 'Matt Pocock /grill-with-docs（边拷问边沉淀词汇表与 ADR）',
    summary: '在 /grill-me 基础上，边按决策树分轮追问，边实时落盘 GLOSSARY.md 术语表与编号 ADR 决策记录。',
    whenToUse: '新业务域或架构调整，最怕概念漂移与事后忘记“当初为何这么定”时。',
    avoidWhen: '模块内部早已完全定型的极小视觉微调。',
    prompt: `对 {{idea}} 执行 **/grill-with-docs**。

规则：
1. 先阅读已有 \`GLOSSARY.md\`、\`docs/adr/\` 与相关源码；只要我的用词与文档定义冲突就立刻指出。
2. **按决策树分轮追问**：把当前所有前提已确定的决策一次性编号抛出，每个标出推荐默认值；能读仓库确认的事实别拿来问我。
3. **决策锁定即刻落盘**：
   - 共识术语写入 \`GLOSSARY.md\`（按需懒创建）。
   - 非显而易见的取舍写入 \`docs/adr/NNNN-slug.md\`（背景、决策、备选、后果）。
4. 禁止提前写生产代码。等决策树前沿清空后，输出锁定摘要、更新文档清单与下一张推荐工单。`,
    variables: [
      { name: 'idea', label: '需求或架构设想', placeholder: '新增带冲突检测与撤销的共享工作区预设。' },
    ],
    anatomy: [
      { label: '文档边聊边落盘', explanation: '趁推理记忆最清晰时固化 ADR，避免事后补编。' },
      { label: '词汇表冲突报警', explanation: '防止同一词混用悄然制造出两套重复概念。' },
      { label: '零提前编码', explanation: '把心智模型锁死后再开始写第一行实现。' },
    ],
    tags: ['Matt', 'grill-with-docs', 'ADR', '词汇表', 'X爆款'],
    originNote: '改编自 Matt Pocock (@mattpocockuk) 在 X 与 mattpocock/skills 演进出的 /grill-with-docs。',
  },
  'matt-pocock-x-ralph-afk-loop': {
    title: 'Matt Pocock 离席自主循环（AFK / Ralph）',
    summary: '按依赖一次只挑一张垂直工单，严格 TDD 实现、跑全量验证、原子提交，并在红线处安全停机。',
    whenToUse: '需求已切成带测试的独立小工单，准备离开键盘让 Agent 自动推进时。',
    avoidWhen: '还没拆分的模糊想法，或没有确定性验收命令的工单。',
    prompt: `针对 {{tickets_source}} 执行 **AFK / Ralph 自主循环**，最多运行 **{{max_iterations}}** 轮。

单轮铁律：
1. 阅读 {{tickets_source}} 与近期 git log，仅挑选**优先级最高的一张未阻塞工单**（禁止跳序或打包多张）。
2. 用严格 TDD 实现该工单（先写红测试 → 最小改动变绿 → 必要时轻重构）。
3. 运行验证套件（{{verify_cmd}}），红灯必先修根因再往下走。
4. 更新进度并做**一次原子提交**（注明工单 ID）。
5. 追加 3 行面包屑记录（完成内容、验证命令输出、阻塞/下一步）。

停机规则：遇 (a) 全部完成、(b) 需凭据或破坏性授权、(c) 同一阻塞连续失败 3 轮时立刻停止。严禁弱化测试伪造绿灯。`,
    variables: [
      { name: 'tickets_source', label: '工单清单文件', placeholder: 'tasks/prd-tickets.md' },
      { name: 'verify_cmd', label: '全量验证命令', placeholder: 'npm test && npm run typecheck' },
      { name: 'max_iterations', label: '最大循环轮次', placeholder: '5', defaultValue: '5' },
    ],
    anatomy: [
      { label: '一轮只吃一张单', explanation: '死死锁住爆炸半径，让每个原子提交都秒级可回滚。' },
      { label: '面包屑日志抗压缩', explanation: '你回来 60 秒就能完整复盘整段离席运行。' },
      { label: '反作弊停机线', explanation: '杜绝篡改测试凑通过，遇真阻碍稳妥刹车。' },
    ],
    tags: ['Matt', 'Ralph循环', '离席自主', 'TDD', 'X爆款'],
    originNote: '改编自 Matt Pocock (@mattpocockuk) 在 X 与 AI Hero 普及的 AFK / Ralph 自主循环工作流。',
  },
  'matt-shumer-x-self-critique-reflection': {
    title: 'Matt Shumer <thinking> + <reflection> 自我纠错',
    summary: '在单轮回复内强制分离初步推理、苛刻自我挑刺与洁净终稿，显著减少疏漏与想当然。',
    whenToUse: '复杂技术权衡、重要邮件/方案、逻辑数学推理或高风险决策时。',
    avoidWhen: '简单事实查询，额外反思只会拖慢响应。',
    prompt: `用严格的三段标签自检法解决 **{{problem}}**：

<thinking>
逐步推演问题，写明前提假设、竞争方案并得出初稿结论。
</thinking>

<reflection>
切换成**苛刻的怀疑派评审**，死盯 \`<thinking>\` 里的初稿：
- 哪条假设最脆弱或缺乏支撑？
- 什么边界情况、反例或隐藏成本会击穿当前结论？
- 是否存在更简单、锋利或准确的路径？
明确列出真实缺陷与修正办法（严禁敷衍说“看起来没问题”）。
</reflection>

<output>
只输出吸纳全部 \`<reflection>\` 修正后的清爽终稿，零废话。
</output>`,
    variables: [
      { name: 'problem', label: '待分析的问题或决策', placeholder: '本地优先同步工具（5 万行数据）在 SQLite WAL 和 Postgres 间如何选型？' },
    ],
    anatomy: [
      { label: '同轮角色切换', explanation: '逼模型在锁定终稿前主动攻击自己刚写下的草稿。' },
      { label: '禁止敷衍自夸', explanation: '杜绝毫无价值的“检查无误”式走过场。' },
      { label: '终稿纯净隔离', explanation: '草稿与挑刺过程不污染可直接复制的最终答案。' },
    ],
    tags: ['Matt', '自我反思', 'XML标签', '推理纠错', 'X爆款'],
    originNote: '改编自 Matt Shumer (@mattshumer_) 在 X 广为传播的 reflection 自我纠错提示词模式。',
  },
  'matt-shumer-x-hard-problem-solver': {
    title: 'Matt Shumer 第一性原理难题攻坚',
    summary: '严禁博客式泛泛总结，逼出底层瓶颈、三种真正互斥的假设、最狠边界压测与一天可证伪实验。',
    whenToUse: '卡住的架构死结、产品增长瓶颈或教科书套话毫无帮助的开放难题。',
    avoidWhen: '解法显而易见的常规 CRUD 需求。',
    prompt: `这是一道**棘手且非直觉的难题**——给我你最严密的推理，**不要**给我博客式泛泛总结。

问题：
{{problem}}

真实约束与上下文：
{{constraints}}

交付：
1. **重塑真正瓶颈**：剥去热词，直指主导该问题的 1-2 个物理、经济或算法硬约束。
2. **3 个真正互斥的假设/设计**（而非一个安全想法的微小变种），附各自失败条件与判断错的代价。
3. **最狠边界压测**：展示流行的“标准教科书答案”会在 {{constraints}} 下哪里当场断裂。
4. **最锋利推荐 + 1 天可证伪实验**：拍板押注哪个方向，以及成本最低的验证实验。`,
    variables: [
      { name: 'problem', label: '棘手问题描述', placeholder: '在大型 monorepo 上超过 30 轮对话后 Agent 准确率骤降。' },
      { name: 'constraints', label: '真实硬约束', placeholder: '单任务成本 <$0.30、单轮 <20s、不做自定义微调。' },
    ],
    anatomy: [
      { label: '禁绝博客空话', explanation: '直接跳过科普铺垫切入核心因果与约束。' },
      { label: '三方案互斥对决', explanation: '阻止模型过早塌缩到一个保守的折中套话。' },
      { label: '1 天证伪测试', explanation: '把高谈阔论瞬间落地为低成本实证行动。' },
    ],
    tags: ['Matt', '第一性原理', '难题攻坚', '实验验证', 'X爆款'],
    originNote: '提炼自 Matt Shumer (@mattshumer_) 在 X 分享的高强度难题攻坚提示词风格。',
  },
};

// Simplified Chinese localization overlays for Thought Leaders (Tibo, Karpathy, Thariq) 16 prompts.
// Exact 1:1 ID keys and {{variable}} parity with ../thought-leaders.mjs.

export const THOUGHT_LEADERS_ZH = {
  'leader-tibo-taste-spec': {
    title: 'Tibo「Taste 即规格」零脚手架提示词',
    summary: '把资深工程师的品味与不变量前置，放手让强推理模型原生执行，摒弃脆弱繁琐脚本。',
    whenToUse: '驱动强推理模型执行自主任务，不想被死板微步骤绑手绑脚时。',
    avoidWhen: '能力较弱、确实需要手把手步骤的小模型。',
    prompt: `我只给出目标与**品味不变量**，执行策略交由你自主决定，无需僵化的分步微操。

目标：
{{goal}}

资深判断 / 品味不变量（不可妥协）：
- {{invariant_1}}
- {{invariant_2}}
- 杜绝竞态条件、静默吞错、冗余脚手架与泄漏抽象。
- 优先使用朴素、可读、原生原语，远离花哨框架与脆弱提示词胶水层。
- 保持改动面紧实可审查，不引入未被证明需要的配置项或中间层。

验证：
结案前用真实检查命令与输出证明上述不变量成立，并简洁交代遇到权衡时你做出的关键取舍与未覆盖边界。`,
    variables: [
      { name: 'goal', label: '高层目标', placeholder: '为外部提示词包增加离线优先缓存与后台静默刷新。' },
      { name: 'invariant_1', label: '品味不变量 1', placeholder: '绝不让文件系统或 CLI 调用阻塞首屏渲染。' },
      { name: 'invariant_2', label: '品味不变量 2', placeholder: '外部 JSON 损坏时优雅降级并给出克制的内联提示。' },
    ],
    anatomy: [
      { label: '脚手架只是权宜之计', explanation: '还原 Tibo（OpenAI Codex）理念：强模型应减少冗余流程包裹。' },
      { label: '品味前置化', explanation: '把 Code Review 时才说的经验提前变成输入护栏。' },
      { label: '显式交代权衡', explanation: '让设计取舍透明可见。' },
    ],
    originNote: '社区提炼自 Tibo Sottiaux (@thsottiaux, OpenAI Codex) 关于零脚手架与 Taste as a Spec 的分享。',
    tags: ['Tibo', '品味规格', '零脚手架'],
  },
  'leader-tibo-scaffolding-review': {
    title: 'Tibo「脚手架即权宜」冗余清理审计',
    summary: '审计 Agent 外壳、包装脚本与老旧提示词链，删掉束缚强推理模型能力的过期启发式补丁。',
    whenToUse: '升级到新一代更强模型后，怀疑老旧重试环、定制解析器或繁琐清单拖慢效果时。',
    avoidWhen: '真正由代码强执行的安全与权限沙箱边界（绝不削弱硬隔离）。',
    prompt: `从 **“脚手架只是妥协，而非可扩展架构（Scaffolding is coping, not scaling）”** 的视角审计：**{{harness_scope}}**。

当前驱动该流程的新一代模型：{{target_model}}

对范围内的每个包装层、提示词规则、重试环、摘要黑科技或定制解析器分类：
1. **DELETE（能力压制）**：为哄老模型加上的启发式补丁，如今反而束缚原生推理并白烧 Token。
2. **SIMPLIFY TO PRIMITIVE**：可用一个干净工具、Schema 或直接读仓库文件替代的脆弱多步编排。
3. **KEEP（真实不变量）**：必须由代码而非提示词掌控的确定性沙箱、权限门禁、成本上限与外部验收检查。

输出：
- 表格列出每个组件、历史存在原因、裁决（\`DELETE\` / \`SIMPLIFY\` / \`KEEP\`）与移除风险。
- 一条最小评测命令，证明精简后质量持平或更高。`,
    variables: [
      { name: 'harness_scope', label: 'Harness / 包装层 / 提示词目录', placeholder: 'src/agent/orchestrator.ts 与 prompts/' },
      { name: 'target_model', label: '目标前沿模型', placeholder: 'GPT-6.3-Astra / Claude Opus 4.6' },
    ],
    anatomy: [
      { label: '识别能力倒挂', explanation: '清掉过去为弱模型打的补丁，避免反过来限制新模型的原生推理。' },
      { label: '守住真实硬不变量', explanation: '区分该删的软引导文案与必须保留的安全/沙箱硬约束。' },
      { label: '评测兜底减法', explanation: '用可复现对比证明删掉脚手架后结果更稳更好。' },
    ],
    originNote: '综合整理自 Tibo Sottiaux (@thsottiaux) 关于为更强模型拆除旧版 Agent 脚手架的分享。',
    tags: ['脚手架清理', '能力倒挂', '原生原语', '架构瘦身'],
  },
  'leader-tibo-agentic-ux-craft': {
    title: 'Tibo Agentic UX 交互质感打磨',
    summary: '围绕纠偏速度、证据信任度、冷静延迟反馈与一键回退，审查并升级 AI 交互界面。',
    whenToUse: '打磨编码 Agent 界面、命令面板、审查工作台或 AI 协作侧栏时。',
    avoidWhen: '不含交互式 Agent 流程的静态宣传页。',
    prompt: `对 **{{surface}}** 执行 **Agentic UX 质感审查与打磨**。

核心用户任务与风险：{{user_job}}

逐项审视并收敛 5 个 Agent 时代核心体验维度：
1. **意图表达与随时纠偏**：用户能否零繁琐向导表达诉求，并在执行中途随时打断或重定向？
2. **证据与信任校准**：界面是否清晰呈现*真实跑了什么*（文件、Diff、命令证明），让人审决策而非逐行翻工具日志？
3. **冷静延迟与状态反馈**：用克制的状态跃迁（当前真实步骤与阻塞点）替换躁动的转圈与假日志瀑布。
4. **可逆性与低摩擦恢复**：Agent 跑偏时能否一键撤销、带上下文重试或直看原始 Diff？
5. **视觉克制**：清晰的排版层级、细线分割、沉稳中性表面、等宽数字（\`tabular-nums\`），彻底清零浮夸 AI 星星装饰。

输出：按杠杆排序的前 5 项高价值改进，随后在确认后落地并真机浏览器验证。`,
    variables: [
      { name: 'surface', label: 'Agentic UI 界面', placeholder: '带 Diff 预览与中止按钮的侧栏提示词执行器' },
      { name: 'user_job', label: '核心用户任务', placeholder: '跨 3 个并行工作树派发任务并快速核验 Diff。' },
    ],
    anatomy: [
      { label: '随时打断与低摩擦回退', explanation: '把人类的纠偏效率放在炫技式全自动演出之上。' },
      { label: '决策级可审查性', explanation: '直呈证据与关键变更，让人的品味能跟上生成速度。' },
      { label: '反 AI 浮夸装饰', explanation: '去掉廉价科技噱头，回归冷静克制的工程工具质感。' },
    ],
    originNote: '社区综合提炼，灵感源自 Tibo Sottiaux (@thsottiaux) 关于 Codex 人机交互工学与产品品味的分享。',
    tags: ['智能体体验', '产品品味', '纠偏控制', '界面打磨'],
  },
  'leader-tibo-repo-orientation': {
    title: 'Tibo 高信噪比仓库就绪度简报',
    summary: '检验仓库是否适合自主 Agent 协作：实测命令原语、清晰入口与消除迫使模型瞎猜的模糊点。',
    whenToUse: '让编码 Agent 接手新仓库，或发现 Agent 总是猜错命令和路径时。',
    avoidWhen: '结构一目了然的单文件小脚本。',
    prompt: `审计 **{{repo_path}}** 的 **Agent 就绪度**，产出一份高信噪比仓库定位简报（上限 1 页）。

检查真实仓库（清单、脚本、CI、测试、既有 \`AGENTS.md\`/\`CLAUDE.md\`、提交历史），汇报：
1. **实测可用原语命令**：精确的单测、全测、类型检查、Lint 与构建命令——实际跑一遍最轻的检查确认命令未失效。
2. **架构主干**：4-6 行点明真正入口、状态归属方与边界契约。
3. **定位阻塞点**：模糊命名、重复入口、未成文不变量、偶发测试或缺失确定性门禁等迫使 Agent 盲猜的隐患。
4. **最小仓库修复（Top 3）**：投入产出比最高的 3 处仓库级改进（补脚本、精简 \`AGENTS.md\` 增量或加 Lint/测试门禁），根治重复踩坑。

禁止贴大段目录树或重写整套旧文档。每条结论必须附精确 \`file:line\` 证据。`,
    variables: [
      { name: 'repo_path', label: '仓库或包路径', placeholder: '.' },
    ],
    anatomy: [
      { label: '实测可运行原语', explanation: '亲自跑通命令，避免 Agent 被过期 README 坑到原地打转。' },
      { label: '修仓库而非补提示词', explanation: '用清晰入口与确定性门禁永久消除反复出错的土壤。' },
      { label: '1 页信噪比上限', explanation: '把宝贵上下文留给真实问题而非无意义目录树。' },
    ],
    originNote: '社区综合提炼，灵感源自 Tibo Sottiaux (@thsottiaux) 关于仓库就绪度与清晰原语的观点。',
    tags: ['仓库就绪度', '项目定位', '命令原语', '工程规范'],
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
    variables: [
      { name: 'task', label: '具体任务', placeholder: '为命令面板增加方向键 + Enter + Esc 完整键盘导航。' },
    ],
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
    variables: [
      { name: 'metric', label: '目标量化指标', placeholder: 'Top-3 提示词匹配 MRR（越高越好）' },
      { name: 'target_files', label: '允许改动文件', placeholder: 'src/core/matcher.mjs' },
      { name: 'benchmark_command', label: '评测命令', placeholder: 'node --test tests/matcher-bench.mjs' },
      { name: 'locked_files', label: '锁死评测文件', placeholder: 'tests/matcher-bench.mjs' },
      { name: 'iterations', label: '最大实验轮数', placeholder: '5' },
    ],
    anatomy: [
      { label: '锁死评测防作弊', explanation: '严禁修改 benchmark 脚本制造虚假提分。' },
      { label: '单调保留/回滚', explanation: '保证每一步都真正比基线更好。' },
      { label: '单变量归因', explanation: '看清到底是哪个改动真正起效。' },
    ],
    originNote: '灵感源自 Andrej Karpathy 的 autoresearch 自主实验方法论。',
    tags: ['Karpathy', '实验循环', '爬山调优'],
  },
  'leader-karpathy-think-before-coding': {
    title: 'Karpathy 编程前假设核查',
    summary: '写第一行代码前显式摆出所有假设、多种合理理解、困惑点以及更简替代方案。',
    whenToUse: '需求存在歧义、隐藏权衡多，猜错就要白干一整轮的任务。',
    avoidWhen: '一字不差的错别字修正或机械单行修改。',
    prompt: `对以下需求执行 **编程前先思考（Think Before Coding）**：{{request}}

暂时禁止改文件。动手实现前先输出：
1. **显式假设**：列出你默认的每一条前提（输入、边界、调用方、持久化、报错语义）。
2. **呈现多种解释**：若需求存在 2 种以上合理读法，简短列出各自权衡，绝不静默选一个开干。
3. **该顶就顶**：若更简单直白的做法明显优于我的要求，直接说出来。
4. **遇惑即停**：点明仓库或需求里不清楚、自相矛盾的地方，抛出犀利问题而不是硬着头皮写。

等待我确认后再写代码。（非平凡任务宁慎勿快。）`,
    variables: [
      { name: 'request', label: '需求描述', placeholder: '为工作区条目增加软删除与恢复功能。' },
    ],
    anatomy: [
      { label: '杜绝静默瞎猜', explanation: '直击 LLM 最大通病：不问清楚就一口气写五百行错代码。' },
      { label: '显式授权反驳', explanation: '鼓励模型在需求本身过于绕远时提出更简解。' },
      { label: '主动暴露困惑', explanation: '把藏在代码背后的矛盾提前摊开在桌面上。' },
    ],
    originNote: '提炼自 forrestchang/andrej-karpathy-skills CLAUDE.md 第 1 条准则及 Andrej Karpathy 的 X 分享。',
    tags: ['编程前思考', '假设核查', '需求对齐', '避免瞎猜'],
  },
  'leader-karpathy-simplicity-anti-bloat': {
    title: 'Karpathy 简单优先反膨胀精简',
    summary: '用“200 行能不能压成 50 行”的资深工程师标尺，砍掉多余抽象、假配置与不可能分支防御。',
    whenToUse: 'AI 生成代码显得臃肿、到处是工厂/配置项和多余防御时。',
    avoidWhen: '真实外部边界校验或多处复用且物有所值的抽象。',
    prompt: `对 **{{target_code}}** 执行 **简单优先（Simplicity First）** 反膨胀精简。

验证命令：{{verify_command}}

严格遵循：
- **不加未要求的功能**与臆想的“未来扩展钩子”。
- **不为只用一次的代码造抽象**（单调用方的工厂、基类、管理器、策略接口）。
- **不加未要求的可配置项**与兜底开关。
- **不为已校验内部路径里不可能发生的场景写异常处理**。
- **200 → 50 标尺**：自问*“资深工程师会不会觉得这太复杂了？”* 若 200 行能不损清晰度与真实错误安全压成 50 行，立刻重写。

输出：(1) 每项精简与节省行数，(2) 精简改动，(3) {{verify_command}} 验证输出。`,
    variables: [
      { name: 'target_code', label: '待精简文件或 Diff', placeholder: 'src/lib/cache-manager.ts' },
      { name: 'verify_command', label: '测试命令', placeholder: 'npm test -- cache' },
    ],
    anatomy: [
      { label: '200 → 50 标尺', explanation: '给“过度工程”一把具体可操作的砍刀。' },
      { label: '禁单调用抽象', explanation: '直砍 AI 最爱堆的“以防万一”包装层与工厂类。' },
      { label: '清零假防御', explanation: '删掉内部路径噪音 try/catch，保留真正外部边界校验。' },
    ],
    originNote: '提炼自 forrestchang/andrej-karpathy-skills CLAUDE.md 第 2 条准则（简单优先）。',
    tags: ['简单优先', '反膨胀', '精简重构', '极简编码'],
  },
  'leader-karpathy-surgical-diff': {
    title: 'Karpathy 外科手术式 Diff 纪律',
    summary: '用“每行改动都必须直接溯源需求”锁死 Diff 边界，只清自己造出的孤儿，既有死代码只报告不删。',
    whenToUse: '修改敏感老模块、共享核心文件或多人活跃仓库，怕顺手改坏邻近功能时。',
    avoidWhen: '明确授权的全仓 codemod 或专项死代码清扫。',
    prompt: `以**外科手术式改动（Surgical Changes）**完成：{{edit_task}}

严格 Diff 契约：
- **只碰非改不可的地方**。\`git diff\` 中的每一行都必须直接溯源到 {{edit_task}}。
- **禁止**顺手“优化”邻近代码、注释或格式。
- **禁止**重构本来没坏的逻辑。
- **匹配既有风格**，即使你自己习惯另一套写法。
- **孤儿规则**：仅移除*你这次改动*导致失效的 import、变量或辅助函数。
- 若发现**既有死代码**，仅在末尾简短说明——严禁顺手删除。

验收门禁：自查 \`git diff\`，回退一切无法溯源到 {{edit_task}} 的杂行，运行 {{verify_command}}，汇报 Diff 摘要与发现的既有死代码。`,
    variables: [
      { name: 'edit_task', label: '精确修改目标', placeholder: '仅修复 parseBillingDate() 里的时区差一天 Bug。' },
      { name: 'verify_command', label: '测试命令', placeholder: 'npm test -- billing-date' },
    ],
    anatomy: [
      { label: '逐行可溯源测试', explanation: '看一眼 git diff 就能抓出所有越界杂行。' },
      { label: '仅清自身孤儿', explanation: '防止误删尚未读懂的既有代码。' },
      { label: '报告但不擅删', explanation: '把技术债安全暴露出来，不与 Bug 修复混在一起。' },
    ],
    originNote: '提炼自 forrestchang/andrej-karpathy-skills CLAUDE.md 第 3 条准则（外科手术式改动）。',
    tags: ['外科手术', '最小改动', '遗留代码', '差异卫生'],
  },
  'leader-karpathy-software-3-spec': {
    title: 'Karpathy Software 3.0（LLM 编译器）架构规格',
    summary: '清晰划清确定性 1.0 代码、2.0 模型权重与 3.0 自然语言提示程序的边界及上下文内存预算。',
    whenToUse: '设计 AI 原生产品或 Agent 系统，避免把硬规则误塞进脆弱 Prompt 时。',
    avoidWhen: '不含任何 LLM 运行时逻辑的纯确定性 CRUD。',
    prompt: `用 Andrej Karpathy 的 **Software 3.0** 心智模型设计 **{{system_name}}**（自然语言 = 程序，上下文窗口 = 内存 RAM，权重 = CPU）。

目标与约束：
{{goal_and_constraints}}

清晰设计 4 层：
1. **1.0 / 2.0 / 3.0 职责切分**：
   - **Software 1.0（确定性代码）**：硬不变量、权限、解析器、重试、计费、验收门禁。
   - **Software 2.0（模型权重）**：感知、排序、向量表征、习得分类器。
   - **Software 3.0（提示词程序）**：高判断力综合、意图转向、模糊转换。
2. **上下文 RAM 预算**：明确哪些常驻内存、哪些按需加载、哪些落盘外部存储，保信噪比防漂移。
3. **人机自治滑块**：哪些环节保留快速人工复核（Diff/可视化验收、部分自治），哪些跑全自动环。
4. **声明式目标 → 检查环**：将任务转成 \`[步骤] → verify: [客观检查]\`，让模型免微操自主闭环。

输出：紧凑架构表、3.0 层最易翻车的 2 个故障模式，以及锁死它们的 1.0 护栏。`,
    variables: [
      { name: 'system_name', label: 'AI 原生系统名', placeholder: '自主 PR 分诊与补丁验证器' },
      { name: 'goal_and_constraints', label: '目标与硬约束', placeholder: '低误报审查、单 PR 成本 <$0.05、零未批合并。' },
    ],
    anatomy: [
      { label: '1.0/2.0/3.0 硬边界', explanation: '严防把鉴权、数学或硬校验塞进概率性提示词里。' },
      { label: '上下文即内存预算', explanation: '像管理 RAM 一样按需换页，而不是把整座仓库灌进每轮调用。' },
      { label: '自治滑块与验证环', explanation: '用高效人工核验 UI 配上紧凑的客观验证循环。' },
    ],
    originNote: '社区综合提炼，灵感源自 Andrej Karpathy 的 Software 3.0 框架及智能体工程分享。',
    tags: ['软件架构', '上下文内存', '边界切分', '编译范式'],
  },
  'leader-thariq-interview-first': {
    title: 'Thariq 反向访谈规格生成器',
    summary: '不急着写代码，先让模型连续抛出 15-30 个犀利问题把边界沉淀成 SPEC.md。',
    whenToUse: '新项目、绿地功能或隐藏边界极多的复杂需求。',
    avoidWhen: '复现步骤清晰的常规 Bug 修复。',
    prompt: `我想做：{{idea}}

暂时禁止写任何代码或创建实现文件。请先对我进行深度反向访谈（总计 15-30 题，每轮精选 5 题），层层深挖：
- 核心用户路径、高频场景、异常边界与失败恢复状态
- 数据模型、存储选型、迁移成本与持久化取舍
- 技术栈、依赖克制、安全边界与性能约束
- UI/UX 细节、信息密度、空态错误态与键盘操作体验
- 明确的 v1 最小上线切线、非目标与延后到 v2 的需求

规则：跳过一眼就能推断的常规问题；凡是能先从现有仓库查明的事实自己先查。每轮抛出 5 题后停下来等我答完再继续追问。全部决策对齐后，将浓缩且无废话的规格写入 \`SPEC.md\` 并请我最终确认。`,
    variables: [
      { name: 'idea', label: '产品/功能想法', placeholder: '一个面向 Orca 的提示词学习、幽灵补全优化与一键推送插件。' },
    ],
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
    variables: [
      { name: 'spec_path', label: '规格文件路径', placeholder: 'SPEC.md' },
      { name: 'verify_command', label: '验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '薄提示词厚工件', explanation: '降低会话上下文噪音，跨压缩后决策依然完整。' },
      { label: '打破执行黑盒', explanation: '把 Agent 默默拍板的细节全部暴露出来。' },
      { label: '热点导航图', explanation: '把千行 Diff 审查压缩成几分钟重点核验。' },
    ],
    originNote: '源自 Thariq Shihipar (@trq212) 的“Thin prompts, thick artifacts”与 implementation-notes.md 模式。',
    tags: ['Thariq', '决策日志', '厚工件'],
  },
  'leader-thariq-skill-progressive-disclosure': {
    title: 'Thariq 渐进式揭露 SKILL.md 编写法',
    summary: '把 Skill 做成 SKILL.md + references/ + assets/ + scripts/ 的文件夹，三层按需加载零上下文腐化。',
    whenToUse: '沉淀团队工作流、SDK 踩坑或自动化脚本为可复用 Skill 且不想撑爆常驻上下文时。',
    avoidWhen: '不会跨会话复用的一次性短指令。',
    prompt: `将 **{{skill_purpose}}** 封装为**渐进式揭露（Progressive-Disclosure）Skill 文件夹**——严禁塞成一篇巨型 Markdown。

原始资料 / 踩坑清单 / 脚本要点：
{{raw_material}}

标准文件夹结构（零上下文腐化）：
- \`SKILL.md\` — Frontmatter（\`name\` 与触发精准的 \`description\`）+ 精简执行主流程（目标 <200 行）。
- \`references/\` — 详尽 API、边界案例与踩坑清单，仅在需要时**按需读取**。
- \`assets/\` — 可直接复制的代码模板/样板（禁止整段内联进 \`SKILL.md\`）。
- \`scripts/\` — 确定性辅助脚本，让 Agent 直接执行而非每次重写。

通过**三层渐进式揭露**验收：
1. **发现层 (Discovery)**：模型仅看 \`description\` 能否精准判断何时触发（以及何时不触发）？
2. **激活层 (Activation)**：\`SKILL.md\` 主体是否清晰指路到具体 \`references/\` 文件？
3. **深潜层 (On-Demand)**：重型 Schema、长表与罕见边界是否全部下沉到了 \`references/\`？

输出：目录树、完整 \`SKILL.md\`，以及 \`references/\`、\`assets/\`、\`scripts/\` 各自职责简表。`,
    variables: [
      { name: 'skill_purpose', label: 'Skill 目标', placeholder: '内部 GraphQL Schema 迁移与破坏性变更校验' },
      { name: 'raw_material', label: '原始踩坑/文档/脚本', placeholder: '粘贴 SDK 怪癖、常见报错或脚本说明...' },
    ],
    anatomy: [
      { label: '文件夹而非巨型文档', explanation: '还原 Claude Code 团队心法：把 Skill 当作可按需调度的代码+文档模块。' },
      { label: '高精准触发描述', explanation: '平时的发现层只读 Frontmatter，描述写不准就永远不会被正确唤醒。' },
      { label: '零上下文腐化', explanation: '常驻开销极小，同时保留随时下钻完整细节的深度。' },
    ],
    originNote: '提炼自 Thariq Shihipar (@trq212) 与 Claude Code 团队关于编写 Skill 的实践总结。',
    tags: ['渐进式揭露', '技能封装', '按需加载', '上下文卫生'],
  },
  'leader-thariq-html-prototype-first': {
    title: 'Thariq 交互式 HTML 原型先行法',
    summary: '在碰后端或正式仓库前，先快速刻出单文件可点击 HTML 原型，把交互手感和流程一次磨对。',
    whenToUse: '全新产品、复杂多步交互或看板界面，靠点击试玩远胜纯文字争论规格时。',
    avoidWhen: '纯后端接口或既有页面上的小样式微调。',
    prompt: `在修改正式仓库代码或写后端之前，先为 **{{product_flow}}** 构建一个独立的**交互式 HTML 原型**。

需要真实可点击的核心路径：
{{key_journeys}}

规则：
- 单一自包含 HTML 文件（内联 CSS + JS、真实感 mock 数据、零外部 CDN、零构建步骤）。
- 接通真实**交互态**：切 Tab、提表单、筛选、空态/错误态、弹窗与快捷键。
- 暂不碰生产源码、DB Schema 或接口代码。
- 追求清晰的视觉层级，让我们靠“上手感觉对不对”而非空谈线框图来拍板。

迭代闭环：
1. 交付原型路径及 3 个最值得我立刻点测的体验问题。
2. 按反馈快速迭代到交互顺手。
3. 确认通过后，再把定稿交互切成小颗粒仓库实现任务。`,
    variables: [
      { name: 'product_flow', label: '产品或交互流程', placeholder: '支持行内批注与批量批准的多 Agent 审查收件箱' },
      { name: 'key_journeys', label: '核心可点流程', placeholder: '按状态筛选、查看批注、切换并排/统一视图、导出摘要。' },
    ],
    anatomy: [
      { label: '先试手感再建架构', explanation: '花 5 分钟点出笨拙交互，远比写完接口与状态层后推翻重来划算。' },
      { label: '零仓库污染', explanation: '把探索期的反复推翻全部关在一张一次性 HTML 文件里。' },
      { label: '无缝衔接切片', explanation: '交互定稿后再拆细任务，避免边写业务边猜 UI。' },
    ],
    originNote: '源自 Thariq Shihipar (@trq212) 的工作流实践：规格 → 访谈 → 可交互 HTML 原型 → 拆小任务。',
    tags: ['原型先行', '交互验证', '体验迭代', '单文件原型'],
  },
  'leader-thariq-subagent-entropy-split': {
    title: 'Thariq 子代理低熵拆解派发法',
    summary: '把高噪音探索与独立任务拆给预载专属 Skill 的隔离 Subagent，严控 20 行精炼回传契约。',
    whenToUse: '跨多子系统审计、大规模搜查或任何原始输出会污染主会话上下文的任务。',
    avoidWhen: '紧耦合在同一个文件里的连续串行小改动。',
    prompt: `将 **{{complex_goal}}** 拆解成低熵的 **Subagent 任务简报**，保护主会话上下文清醒。

可预载的 Skill / 工具（若适用）：{{available_skills}}

切分规则：
1. **隔离高熵噪音**：把大范围搜代码、读文档、扫日志和独立模块开发甩给子代理，杜绝原始垃圾倾倒进协调者上下文。
2. **精准预载 Skill**：每个子代理只挂匹配其职能的专属 Skill（如审查配验证 Skill，调研配只读核查 Skill），拒绝大杂烩。
3. **文件互斥所有权**：写代码的子代理各自持有明确不重叠的文件清单。
4. **20 行精炼回传契约**：强制每个子代理仅返回：(a) 浓缩结论，(b) 精确 \`file:line\` 或命令输出证据，(c) 阻塞点/未知项。

输出：
- 协调编排图（并行扇出 vs 串行依赖）。
- 每个子代理可直接派发的简报、预载 Skill、工作区模式（\`inherit\` 或独立 worktree/分支）与回传契约。`,
    variables: [
      { name: 'complex_goal', label: '复杂总目标', placeholder: 'v2 上线前并行审计鉴权、计费与 Webhook 模块的竞态隐患。' },
      { name: 'available_skills', label: '可预载 Skill', placeholder: 'security-and-hardening, code-review-and-quality, source-audit', defaultValue: '暂未指定' },
    ],
    anatomy: [
      { label: '高熵隔离防污染', explanation: '避免几十次搜查工具的冗长输出稀释主代理最终综合判断。' },
      { label: '按职能预载技能', explanation: '还原 Claude Code 子代理设计：专家自带精简工具包而非全局硬塞。' },
      { label: '20 行回传上限', explanation: '哪怕同时扇出多个子代理，主会话依然保持极高信噪比。' },
    ],
    originNote: '提炼自 Thariq Shihipar (@trq212) 关于 Claude Code 子代理拆分与技能预载的实践模式。',
    tags: ['子代理', '低熵拆解', '技能预载', '并行协作'],
  },
  'leader-thariq-compaction-checkpoint': {
    title: 'Thariq 防腐化上下文压缩检查点',
    summary: '在 /compact、/clear 或 /rewind 前生成 35 行内高浓度检查点，保决策与死路结论、弃原始噪音。',
    whenToUse: '长对话开始出现注意力漂移、重复犯错或准备切入下一阶段时。',
    avoidWhen: '刚开不久、工具调用极少的新会话。',
    prompt: `当前对话正在面临**上下文腐化（Context Rot）**。在我执行 \`/compact\`、\`/clear\` 或 \`/rewind\` 前，请输出一份紧凑**会话检查点**（上限 35 行），留信号去噪音。

建议的卫生动作：{{hygiene_action}}
（\`/compact\` = 继续同任务 | \`/clear\` = 切新阶段/任务 | \`/rewind\` = 放弃走歪分支）

仅保留：
1. **锁定目标与硬约束**：原始需求与不可妥协规则。
2. **已敲定决策**：明确拍板事项及对应文件路径/规格引用。
3. **当前状态与已改文件**：精确 \`git status\`/变更路径与已通过/失败检查。
4. **死路备忘（每条 1 行）**：已证伪的假设，防下一轮原地重试。
5. **下一步精确动作**：唯一的具体首步 + 精确验证命令。

丢弃：原始工具输出、被替代的代码草稿、已解决的报错日志和客套寒暄。
明确推荐我下一步执行 \`/compact\`、\`/clear\` 还是 \`/rewind\`，且本轮**禁止继续改文件**。`,
    variables: [
      { name: 'hygiene_action', label: '计划动作（auto | /compact | /clear | /rewind）', placeholder: 'auto' },
    ],
    anatomy: [
      { label: '直面上下文腐化', explanation: '再大的窗口也会注意力稀释，主动重置让模型重回巅峰敏锐度。' },
      { label: '死路一行备忘', explanation: '保留踩坑结论而不拖带 500 行早已无用的历史报错。' },
      { label: '匹配正确清理指令', explanation: '按继续、换题或回溯精准选用 /compact、/clear 或 /rewind。' },
    ],
    originNote: '提炼自 Thariq Shihipar (@trq212) 关于长会话卫生治理（/compact、/clear、/rewind）的建议。',
    tags: ['上下文腐化', '会话压缩', '检查点', '状态交接'],
  },
  'leader-karpathy-x-llm-wiki': {
    title: 'Karpathy LLM Wiki（把原始资料编译成个人知识库）',
    summary: '让 Agent 充当知识编译器，把原始资料增量沉淀为互相链接的 Markdown 维基，替代无状态 RAG。',
    whenToUse: '在 Obsidian 或 Git 仓库中长期沉淀论文笔记、调研资料或产品知识库时。',
    avoidWhen: '只看一次就扔掉的单份短 PDF 查询。',
    prompt: `在 {{vault_path}} 初始化并维护一套持久化的 **LLM Wiki**（源自 Karpathy 理念：“Obsidian 是 IDE，LLM 是程序员，Wiki 是代码库”）。

目录规范：
- \`raw/\` —— 不可变原始资料（文章、论文、转录稿），严禁修改。
- \`wiki/\` —— 由你全权维护、用 \`[[词条名]]\` 互链的结构化 Markdown（实体页、概念页、综合对比页）。
- \`index.md\` —— 全库页面一句话索引地图（每次任务先读它）。
- \`log.md\` —— 只追加的变更日志，记录每次摄入、问答与体检。

核心操作（当前请求：{{operation}}）：
- **INGEST（摄入）**：完整读完 \`raw/\` 新资料，提取核心结论，新增/更新 \`wiki/\` 概念与实体页，标注与旧结论的矛盾，同步更新 \`index.md\` 和 \`log.md\`。
- **QUERY（查询）**：优先基于已编译的 \`wiki/\` 回答（引用 \`[[链接]]\`），并将高价值综合结论反写沉淀进 \`wiki/\`。
- **LINT（体检）**：检查断链、孤儿页、过期条目与前后矛盾并提出修复方案。

请先查看 {{vault_path}}，起草简洁的 \`CLAUDE.md\` / \`AGENTS.md\` 规则后再执行 {{operation}}。`,
    variables: [
      { name: 'vault_path', label: '知识库目录路径', placeholder: '~/knowledge/research-vault' },
      { name: 'operation', label: '执行动作（SETUP | INGEST | QUERY | LINT）', placeholder: 'SETUP', defaultValue: 'SETUP' },
    ],
    anatomy: [
      { label: '编译替代无状态检索', explanation: '一次阅读持续复利，避免每次提问都重新切分原文从头总结。' },
      { label: '原始资料只读隔离', explanation: '保证一手材料永不被 Agent 摘要污染或覆盖。' },
      { label: '三态维护协议', explanation: '用摄入、查询、体检闭环保持长期知识库不断链、不自相矛盾。' },
    ],
    originNote: '改编自 Andrej Karpathy 2026 年 4 月公开的 LLM Wiki GitHub Gist 理念文档。',
    tags: ['Karpathy', '知识库', 'LLM-Wiki', 'Obsidian', 'X爆款'],
  },
  'leader-karpathy-x-ramble-distill': {
    title: 'Karpathy 10 分钟语音口述 → 清晰规格书',
    summary: '从凌乱的意识流口述/语音转文字中提炼核心目标、隐藏约束、结构化规格与自相矛盾处。',
    whenToUse: '用语音一口气倒出海量背景与想法后，不想手动整理大纲时。',
    avoidWhen: '已经有清晰成文的 PRD 或极简单的一句话任务。',
    prompt: `下面是我的一段原始**语音口述/脑暴倾倒**。请**先不要写代码**，帮我把真正的高价值信号提炼清楚，并完整保留我顺嘴提到的每一个隐性约束与偏好。

原始口述文本：
{{ramble_transcript}}

紧凑输出（禁止套话）：
1. **核心目标（2 行）**：用直白人话概括我真正想做成什么。
2. **隐藏约束与审美偏好**：捞出散落在话里的否定约束、边界情况、体验要求与非目标。
3. **结构化规格**：分为目标、核心流程/模块、数据与接口、明确不做。
4. **冲突与缺口**：指出前后自相矛盾或尚未拍板的关键点——最多列 5 个编号问题并标出推荐默认值。

等我快速确认后再动手实现。`,
    variables: [
      { name: 'ramble_transcript', label: '原始语音转录或脑暴文本', placeholder: '粘贴刚才口述转出来的杂乱内容…' },
    ],
    anatomy: [
      { label: '高带宽输入', explanation: '把“懒得排版所以干脆多说点”变成高质量上下文密度优势。' },
      { label: '打捞顺嘴约束', explanation: '精准保留口述里极易在打字简化时丢失的“千万别动 X”。' },
      { label: '提前曝光矛盾', explanation: '在写代码前揪出讲到一半改主意造成的隐性冲突。' },
    ],
    originNote: '灵感来自 Andrej Karpathy 在 X 分享的语音倾倒（ramble session）高密度提示词习惯。',
    tags: ['Karpathy', '语音口述', '规格提炼', '需求对齐', 'X爆款'],
  },
  'leader-karpathy-x-deep-reading': {
    title: 'Karpathy 深度精读与论文伴读协议',
    summary: '用问题缘起、第一性原理推演、小样本演算、反方钢人论证和主动问答吃透难啃的论文或章节。',
    whenToUse: '想真正学懂一篇硬核论文、经典教材章节或长篇技术文章，而非浅读摘要时。',
    avoidWhen: '只想快速扫一眼更新日志或查某个 API 参数。',
    prompt: `充当我在精读 **{{source_title}}** 时的**深度伴读**。别给我敷衍的 TL;DR，带我从第一性原理彻底吃透它。

当前学习的段落/摘录：
{{excerpt}}

按 5 层拆解：
1. **问题缘起**：在它出现之前，现有做法到底卡在哪儿？
2. **第一性原理机制**：用直白人话逐步还原核心机制，并补一个极简数字或小代码算例，让我亲眼看见逻辑怎么跑起来。
3. **隐藏假设与钢人反驳**：结论成立依赖哪些前提？给出最有力量的知情者反对意见。
4. **结构迁移**：列出 2-3 个底层同构的概念或系统（仅限确凿存在，不确定的直接删掉）。
5. **主动检验问答**：向我提 3 个锋利的“如果去掉 X 会怎样？”问题，等我作答后再继续。`,
    variables: [
      { name: 'source_title', label: '论文或书籍章节名', placeholder: 'Attention Is All You Need — 第 3.2 节' },
      { name: 'excerpt', label: '摘录段落或核心观点', placeholder: '粘贴当前难懂的段落、公式或论点…' },
    ],
    anatomy: [
      { label: '玩具算例落地', explanation: '把抽象公式翻译成脑袋里能单步跑通的具体直觉。' },
      { label: '钢人化反方视角', explanation: '阻止被动点头，主动看清理论边界与假设脆弱点。' },
      { label: '反事实主动测验', explanation: '把“看懂了的错觉”转为真实可检验的理解。' },
    ],
    originNote: '改编自 Andrej Karpathy 在 X 讨论的用 LLM 伴读硬核论文与书籍的学习法。',
    tags: ['Karpathy', '深度阅读', '论文精读', '第一性原理', 'X爆款'],
  },
  'leader-karpathy-x-micro-essence': {
    title: 'Karpathy 极简原子原型（microgpt 风格）',
    summary: '把复杂算法或子系统剥离框架噪音，浓缩进约 200 行零依赖可运行单文件以验证真正理解。',
    whenToUse: '吃透复杂系统、验证架构设想或剥开重型框架黑盒看清核心原理时。',
    avoidWhen: '需要鉴权、监控与高可靠依赖的正式生产上线代码。',
    prompt: `用 {{language}} 将 **{{concept_or_system}}** 蒸馏到它的**极简原子本质**（致敬 Karpathy \`microgpt.py\` 理念：除此之外全是效率优化）。

目标约束：约 {{line_budget}} 行以内、**零外部依赖**、单文件可直接运行。

规则：
1. 只保留不可再删的核心机制（去掉框架包装、CLI 装饰、日志脚手架与炫技优化）。
2. 变量命名直白透明，非直觉步骤旁只留 1 行解释“为什么”。
3. 文件末尾自带确定性 \`main\` 示例运行，打印可观测结果证明机制真的跑通。
4. 末尾用 3 个要点列出“生产系统额外加了什么”（纯粹为速度、规模或安全），把本质与工程管道彻底分开。`,
    variables: [
      { name: 'concept_or_system', label: '算法或子系统名称', placeholder: 'RAFT 选主与日志复制极简模拟器' },
      { name: 'language', label: '编程语言', placeholder: 'Python 3', defaultValue: 'Python 3' },
      { name: 'line_budget', label: '目标行数上限', placeholder: '200', defaultValue: '200' },
    ],
    anatomy: [
      { label: '零依赖纯粹实现', explanation: '扫清黑盒库遮蔽，让每一行机制都肉眼可审。' },
      { label: '内置可运行验收', explanation: '强制产出真正能跑的代码而非含糊伪代码。' },
      { label: '本质与管道分离', explanation: '一眼看懂哪些是核心理论、哪些只是工程扩容配件。' },
    ],
    originNote: '灵感源自 Andrej Karpathy 的单文件极简实现哲学（microgpt / minbpe / llm.c）。',
    tags: ['Karpathy', 'microgpt', '原子原型', '第一性原理', 'X爆款'],
  },
  'leader-thariq-x-ask-user-interview': {
    title: 'Thariq 反向深度访谈补完规格（AskUserQuestion）',
    summary: '先读草稿 SPEC.md，再用多轮结构化追问把“你不知道自己不知道的盲点”全部挖透，最后开干净新会话动手。',
    whenToUse: '刚写完一小段粗略规格书，准备启动开发但怕漏掉关键边缘情况时。',
    avoidWhen: '复现清晰、范围锁定的简单 Bug 修复。',
    prompt: `阅读 {{spec_path}}，然后对我发起**深入细致的反向访谈**（如环境支持 \`AskUserQuestion\` 交互题请优先使用），把所有模糊、有风险或没写明的地方——尤其是我没想到的“未知盲区”——逐一挖出来。

规则：
1. 本轮**严禁写实现代码**。
2. 自己读代码库就能确认的事实别拿来问我。
3. 提问要尖锐且不流于表面，覆盖技术取舍、交互边缘、失败恢复、权限边界、状态切换与明确不做清单。
4. 一轮轮追问直到规格真正完整（不要只客气问 3 题就草草收工）。
5. 达成共识后，将完整精简的规格写回 {{spec_path}}，方便我开一个**全新干净会话**直接动工。`,
    variables: [
      { name: 'spec_path', label: '规格草稿路径', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
    ],
    anatomy: [
      { label: '直击未知盲区', explanation: '专门填补人类在一句话需求里最容易漏掉的边缘情况。' },
      { label: '追问到底不敷衍', explanation: '打破“只问 3 个礼貌问题就开始瞎猜”的毛病。' },
      { label: '规格与实现解耦', explanation: '让编码阶段在干净无污染的新上下文里高效落地。' },
    ],
    originNote: '改编自 Thariq Shihipar (@trq212) 在 X 与演讲中广为传播的 AskUserQuestion 反向访谈法。',
    tags: ['Thariq', '反向访谈', '规格书', 'ClaudeCode', 'X爆款'],
  },
  'leader-thariq-x-impl-notes-html': {
    title: 'Thariq 边做边写 implementation-notes.html 白盒日志',
    summary: '实现规格时同步维护一份清爽可视化 HTML 笔记，主动暴露所有未写在规格里的私下决策、取舍与审查热点。',
    whenToUse: '多步骤规格开发，想快速复盘 Agent 默默做了哪些判断而不逐条翻日志时。',
    avoidWhen: '仅改几行的微小修补，直接看 diff 即可。',
    prompt: `按 {{spec_path}} 实现功能，**在推进过程中**同步维护一份 \`{{notes_file}}\`（独立清爽的 HTML 文件，内联 CSS，零外部 CDN，便于一眼扫读）。

持续更新 \`{{notes_file}}\`，记录以下内容：
1. **规格外自主决策**：填补了哪些空白、选了什么默认值、排除了哪些备选。
2. **中途被迫改动**：现实代码库和原设想有何冲突，额外动了哪些文件。
3. **权衡与已知局限**：为速度、简洁或兼容做出的坦诚取舍。
4. **人类审查热点**：精确 \`file:line\` 位置以及最值得我先细看的部分。
5. **验证证据**：实际跑过的命令与简明通过/失败结果。

完成后聊天回复保持极简，附上 \`{{notes_file}}\` 与 {{verify_cmd}} 的结果。`,
    variables: [
      { name: 'spec_path', label: '待实现规格文件', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
      { name: 'notes_file', label: 'HTML 笔记路径', placeholder: 'implementation-notes.html', defaultValue: 'implementation-notes.html' },
      { name: 'verify_cmd', label: '验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '黑盒决策白盒化', explanation: '逼 Agent 主动交代工具调用之间偷偷做的假设。' },
      { label: 'HTML 可视化易读', explanation: '审一份排版清爽的笔记远快于翻阅数百条聊天记录。' },
      { label: '同步记录而非事后编', explanation: '趁上下文最新记录真实取舍，避免收尾时编造理由。' },
    ],
    originNote: '改编自 Thariq Shihipar (@trq212) 在 X 分享的实时维护 implementation-notes.html 爆款技巧。',
    tags: ['Thariq', '实现笔记', '白盒审查', 'HTML工件', 'X爆款'],
  },
  'leader-thariq-x-see-like-an-agent': {
    title: 'Thariq「像 Agent 一样看世界」工具与缓存审计',
    summary: '站进模型视角体检工具 schema、报错文案、模式切换与前缀缓存边界，从根上消除反复重试与上下文腐化。',
    whenToUse: 'Agent 经常误用工具、卡在含糊报错里打转，或切换模式后缓存命中率暴跌时。',
    avoidWhen: '没有任何工具调用的单次纯文本问答。',
    prompt: `站在模型自身视角（**“Seeing Like an Agent”**），全面体检 **{{agent_harness}}**。

核查工具定义、系统提示词分区、错误返回与状态切换，回答 4 个问题：
1. **动作空间摩擦**：哪些工具职责重叠、参数难懂，或报错太简陋逼模型盲试？
2. **状态切换设计**：模式切换（如 Plan 与 Execute）是否在强行更换系统提示词或模型而打碎缓存，而非改用干净的工具调用/提醒消息？
3. **上下文污染源**：哪些工具输出把大段噪音直接倒进主历史，而不是只返回指针或下放给子 Agent？
4. **缓存边界划分**：能否把静态指令与每轮变化的动态会话数据彻底切开？

输出优先级表格：\`摩擦点 | Agent 当前看到的现象 | 建议工具/框架改动 | 预期精度或 Token 收益\`。`,
    variables: [
      { name: 'agent_harness', label: 'Agent 工具或框架目录', placeholder: 'src/agent/tools/ 与 src/agent/prompt.ts' },
    ],
    anatomy: [
      { label: '模型体验优先', explanation: '直接修工具schema与报错信息，比在提示词里写十句警告管用。' },
      { label: '保住前缀缓存', explanation: '防止模式切换时无意重排系统提示词导致账单和延迟飙升。' },
      { label: '隔离噪音源头', explanation: '及时拦截吞噬注意力的冗长工具输出。' },
    ],
    originNote: '提炼自 Thariq Shihipar (@trq212)《Lessons from Building Claude Code: Seeing like an Agent》。',
    tags: ['Thariq', '工具设计', '提示词缓存', 'Harness', 'X爆款'],
  },
  'leader-thariq-x-verify-loop-design': {
    title: 'Thariq 收集 → 行动 → 验证自纠错闭环',
    summary: '用简洁的三段式执行协议强制先查证、再最小修改、最后用真实命令自检并设 3 次止损熔断。',
    whenToUse: '容易出现“不看就猜”或“改完不测直接喊完成”的复杂开发与排障任务。',
    avoidWhen: '纯概念脑暴且没有可执行产物的对话。',
    prompt: `按严格的 **收集（Gather）→ 行动（Act）→ 验证（Verify）** 闭环执行 **{{task}}**：

1. **收集上下文（先别改文件）**：
   - 只读与 {{task}} 直接相关的文件、调用链、测试与配置。
   - 3-5 条要点总结确凿事实，禁止原样倾倒整文件。
2. **精准行动**：
   - 做满足需求的最小清晰改动，沿用仓库现有写法。
   - 简短记录不得不做的关键假设。
3. **强制验证（自我纠错）**：
   - 运行 {{verify_cmd}}（以及对应的复现检查）。
   - 若失败则读准报错、修根因并重跑（连续失败 3 轮即停下汇报，禁止盲目打转）。

收尾给出：(a) 改动摘要，(b) 精确验证命令与输出，(c) 仍未覆盖的风险点。`,
    variables: [
      { name: 'task', label: '待执行任务', placeholder: '修复连续推送失败时 Toast 堆叠重复的问题' },
      { name: 'verify_cmd', label: '快速确定性检查命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '轻量三段闭环', explanation: '把 Claude Code 核心工作循环浓缩成开箱即用的执行契约。' },
      { label: '三轮失败熔断', explanation: '遇到外部环境阻断时及时停手汇报，避免烧光额度。' },
      { label: '用输出说话', explanation: '用真实测试结果替代乐观的口头保证。' },
    ],
    originNote: '提炼自 Thariq Shihipar (@trq212) 在 X 分享的 Claude Code 循环工程心法。',
    tags: ['Thariq', '验证闭环', '自纠错', 'ClaudeCode', 'X爆款'],
  },
  'leader-tibo-x-parallel-subagents-swarm': {
    title: 'Tibo 并行子代理加速规则（安全限流版 AGENTS.md）',
    summary: '源自 Tibo 爆火的 Codex 并行子代理指令，补上并发上限、互不重叠分工与汇总验收以防烧光额度。',
    whenToUse: '跨多模块审计、大型迁移或可并行测试套件，希望既快又可控时。',
    avoidWhen: '额度紧张或必须串行改同一个文件的耦合任务。',
    prompt: `完成 **{{goal}}** 时，只要有利可图就主动评估并拉起并行子代理提速，不必事事等我逐步下令，同时严守质量底线。

安全护栏（避免原版 128 并发直接烧空额度）：
- **并发上限**：同时最多启动 **{{max_subagents}}** 个并行子代理。
- **文件互斥**：每个写入型子代理只负责互不重叠的文件切片，只读审查保持只读。
- **精简简报与回传契约**：只给精确路径、单一交付物和 <=15 行带证据的回传格式。
- **拒绝盲信**：合流后必须亲自运行 {{verify_cmd}} 验证整体结果。

先简洁列出切片分工表，并行派发、妥善合流，并汇报验证输出与任何子代理异常/缺口。`,
    variables: [
      { name: 'goal', label: '可并行的目标任务', placeholder: '审计全部 12 个 API 路由的鉴权漏洞与输入校验缺失' },
      { name: 'max_subagents', label: '最大并发子代理数', placeholder: '6', defaultValue: '6' },
      { name: 'verify_cmd', label: '最终验收命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '额度友好限流', explanation: '保留 Tibo 并发提速精髓，同时避免失控扇出榨干订阅配额。' },
      { label: '切片严格互斥', explanation: '根除多代理并发改写同一文件导致的冲突覆盖。' },
      { label: '主代理独立合流验收', explanation: '确保并行的速度建立在可信的集成测试之上。' },
    ],
    originNote: '安全改写自 Tibo Sottiaux (@thsottiaux) 在 X 爆火的 Codex 并行子代理配置提示词（原帖戏称会烧爆额度）。',
    tags: ['Tibo', 'Codex', '并行子代理', 'AGENTS.md', 'X爆款'],
  },
  'leader-tibo-x-persistent-autonomous-run': {
    title: 'Tibo 持久自主交付契约（Persistent Mode）',
    summary: '给自主长程任务写明客观完工标准、检查节奏与停机红线，防止 Agent 做到一半就停下来汇报进度。',
    whenToUse: '需求明确、验证清晰的长程功能实现，希望一气呵成跑通收尾时。',
    avoidWhen: '设计尚模糊、需要人类高频拍板审美或产品的探索任务。',
    prompt: `进入**持久自主模式**，持续推进直至 **{{deliverable}}** 真正完成并验证通过。

完工判据（必须全部满足）：
{{done_criteria}}

协作约定：
- 常规可逆的工程步骤**不要中途停下来**问我权限或发半成品进度汇报。
- 能通过读仓库和跑工具查明的事实自己核实。
- 维护简洁的剩余里程碑清单，每推进一块先真实执行验证再进入下一块。
- **仅在以下 3 种情况停下**：(a) 涉及不可逆破坏操作或缺失凭据需人类授权；(b) 同一阻塞连续 3 次实质不同的尝试仍失败；(c) 规格存在无法自洽的矛盾。

收尾给出一份精简总结：已完成里程碑、精确验证输出以及残余风险/未跑检查。`,
    variables: [
      { name: 'deliverable', label: '端到端交付物', placeholder: '实现审计日志视图的分页、单测与空状态' },
      { name: 'done_criteria', label: '客观完工判据', placeholder: '单测全绿、构建退出码为 0、桌面与窄屏零控制台报错。' },
    ],
    anatomy: [
      { label: '防中途懈怠', explanation: '杜绝 Agent 做完 40% 就停手把半截摊子扔回给人类。' },
      { label: '客观完工判据', explanation: '用可观测结果替代模糊的“差不多做好了”。' },
      { label: '清晰安全红线', explanation: '在凭据、破坏操作与死循环三处稳稳刹车。' },
    ],
    originNote: '提炼自 Tibo Sottiaux (@thsottiaux) 关于 Codex 持久模式与自主交付的 X 分享。',
    tags: ['Tibo', 'Codex', '持久模式', '自主交付', 'X爆款'],
  },
  'leader-tibo-x-prompt-cache-fast-loop': {
    title: 'Tibo 前缀缓存友好高速迭代布局',
    summary: '把稳定不变的静态规则与每轮变化的动态上下文彻底分离，拉满多轮 Codex / Agent 循环的缓存命中率与速度。',
    whenToUse: '自研 Agent 循环、CI 机器人或长程高频会话出现延迟高、Token 费用陡增时。',
    avoidWhen: '无需重复前缀的单次独立问答。',
    prompt: `重构 **{{prompt_or_harness}}**，拉满**提示词前缀缓存命中率与单轮响应速度**。

将所有内容严格切入两个区域：
1. **冻结静态前缀（放最顶部，跨轮字节级一致）**：
   - 角色、不变量、确定性排序的工具 schema、仓库约定与静态示例。
   - **严禁**混入时间戳、随机 UUID、动态计数或易变文件名！
2. **动态增量后缀（放最底部，允许每轮变动）**：
   - 当前时间、\`git status\`、最新 diff 或报错、当前用户请求与临时会话笔记。

交付：
- 标明**缓存边界**的改前/改后布局图。
- 所有揪出并下移的破缓存动态字段清单。
- 推荐的验证方式（连续 3 轮的 cached-prefix 命中率检查）。`,
    variables: [
      { name: 'prompt_or_harness', label: '提示词组装代码或框架', placeholder: 'src/worker/system-prompt.ts' },
    ],
    anatomy: [
      { label: '冻结前缀纪律', explanation: '第 3 行多一个动态时间戳就足以作废后面 90% 的前缀缓存。' },
      { label: '工具顺序确定化', explanation: '杜绝序列化键顺序抖动引发的隐形缓存失效。' },
      { label: '可观测命中率', explanation: '把提示词布局变成可量化的延迟与成本指标。' },
    ],
    originNote: '提炼自 Tibo Sottiaux (@thsottiaux) 在 X 关于 Codex 速度与提示词缓存优化的分享。',
    tags: ['Tibo', 'Codex', '提示词缓存', '延迟优化', 'X爆款'],
  },
  // Boris Cherny (Head of Claude Code) — 2026 Interviews & Playbooks (+10)
  'leader-boris-coworker-3-rules': {
    title: 'Boris Cherny「像和同事说话」3 要素极简委托',
    summary: '抛弃繁琐脚手架，像给资深同事交任务一样只说清 3 件事：要什么结果、花多少思考深度、怎么自证做对。',
    whenToUse: '用强模型做日常开发或修复时，避免保姆式分步微操反而束缚模型发挥。',
    avoidWhen: '确实还需要严格 few-shot 模板的早期小参数模型。',
    prompt: `把这当成给资深同事的一份简洁委托，自己选择最干净优雅的实现路径：

1. **目标（只说要什么，不说怎么做）**：{{outcome}}
2. **思考深度（Effort）**：{{effort_level}}
3. **自证方式**：完成后实际运行 \`{{verify_cmd}}\`，遇到报错自行修通直到全绿。

收尾用简短要点汇报改了什么以及新鲜的验证输出。`,
    variables: [
      { name: 'outcome', label: '期望达成的最终结果', placeholder: '让 CSV 导出改为流式输出，不再把整个文件缓冲在内存里' },
      { name: 'effort_level', label: '思考深度与仔细程度', placeholder: '高投入——重点检查边界条件、背压与取消逻辑' },
      { name: 'verify_cmd', label: '自证验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '重结果不重步骤', explanation: '信任强模型的架构品味，不强塞死板执行步骤。' },
      { label: '显式 Effort 拨盘', explanation: '按任务重要性主动校准思考深度与 Token 投入。' },
      { label: '自带闭环校验', explanation: '用可运行命令核验结果，而不是盲信第一版输出。' },
    ],
    originNote: '提炼自 Claude Code 负责人 Boris Cherny 2026 访谈中的“像同事一样对话”三要素原则。',
    tags: ['Boris', '同事流', '极简提示词', 'ClaudeCode', '自证'],
  },
  'leader-boris-bitter-lesson-prune': {
    title: 'Boris Cherny「苦涩的教训」Prompt 与 CLAUDE.md 瘦身',
    summary: '模型升级后主动做减法，审计并砍掉过时的保姆式提示词脚手架（灵感源自删掉约 80% 旧系统提示词）。',
    whenToUse: '刚切换到更强一代模型，或发现 CLAUDE.md / AGENTS.md 已经膨胀超过 100 行时。',
    avoidWhen: '合规、安全或监管硬性条款（不论模型多强都必须明文保留）。',
    prompt: `对 **{{prompt_file}}** 应用 **“苦涩的教训（The Bitter Lesson）”** 做减法——假设新一代强模型已经具备扎实的通用工程常识。

目标体量：**压到 {{line_budget}} 行以内**（先不要改业务源码）。

逐行分类审计：
1. **删除（过时脚手架）**：泛泛的提醒、防御性废话、保姆式分步教学，或新模型本身已做得很好的规则。
2. **保留（血泪护栏）**：仓库专属命令、反直觉的架构不变量，以及确实反复踩过的真坑。
3. **移出（放错层级）**：适合挪到按需 Skill 的长流程，或更该交由 Lint/CI 钩子硬拦截的红线。

输出精简版草稿、删除条数与单行理由，以及一套验证删完不回归的测试清单。`,
    variables: [
      { name: 'prompt_file', label: '待瘦身的提示词或规则文件', placeholder: 'CLAUDE.md（或 AGENTS.md）' },
      { name: 'line_budget', label: '目标行数上限', placeholder: '80' },
    ],
    anatomy: [
      { label: '做减法而非堆叠', explanation: '呼应 Anthropic 随模型变强砍掉约 80% 旧系统提示词的做法。' },
      { label: '用回归测试验证删除', explanation: '科学确认被删规则确实多余，而不是盲目乱删。' },
      { label: '硬边界下沉 CI', explanation: '把关键约束从靠注意力记变成确定性工具拦截。' },
    ],
    originNote: '受 Boris Cherny 在 Lex Fridman #507 与 YC Lightcone 访谈中分享“删除 80% 提示词脚手架”启发。',
    tags: ['Boris', '苦涩的教训', '减法瘦身', 'CLAUDE.md', '脚手架'],
  },
  'leader-boris-verification-beats-prompting': {
    title: 'Boris Cherny「验证大于提示词」自检基建',
    summary: '把精力从雕琢话术转向搭好一条可一键重跑的端到端自检命令，让 Agent 自己循环验到真正做对。',
    whenToUse: '项目缺少可靠自动检查，导致每轮都得靠人肉盯 Diff 当测试员时。',
    avoidWhen: '仓库已经拥有覆盖该行为的快速端到端检查。',
    prompt: `在修改 **{{app_or_feature}}** 的业务逻辑前，先搭好一套**可一键复跑的端到端自检闭环**，让后续所有 Agent 会话都能自己验证结果。

必须覆盖的真实行为：
{{checks_needed}}

要求：
1. 封装为单条确定性命令（足够快，改完就能跑）。
2. 验证真实可观测结果（HTTP 响应、CLI 退出码、渲染后 UI/DOM 状态或数据不变量），拒绝毫无意义的纯 Mock 自嗨。
3. 失败时明确打印预期值与实际值，便于 Agent 快速定位修根因。
4. 现在实际跑一遍证明可用，并总结该如何在 \`CLAUDE.md\` 或 \`verify\` 技能里复用它。`,
    variables: [
      { name: 'app_or_feature', label: '需要自检的应用或模块', placeholder: '本地计费 API 与 Webhook 处理器' },
      { name: 'checks_needed', label: '必须验证的真实行为', placeholder: '签名校验失败拦截、重复投递幂等处理与正常 200 JSON 响应' },
    ],
    anatomy: [
      { label: '基建收益碾压话术', explanation: '一条靠谱的验证命令，杠杆远大于写三页长提示词。' },
      { label: '拒绝假测试', explanation: '确保验的是真实链路行为而非空转 Mock。' },
      { label: '持续复用资产', explanation: '搭一次，后续每个会话与子代理都能持续受益。' },
    ],
    originNote: '提炼自 Boris Cherny 多次强调的最高杠杆心法——给 Claude 验证自身工作的手段。',
    tags: ['Boris', '验证大于提示词', '自检闭环', 'Harness', 'ClaudeCode'],
  },
  'leader-boris-long-horizon-intent': {
    title: 'Boris Cherny 长视野高层次意图委托',
    summary: '从“修这一个测试”升级为“让整个代码库保持健康”，基于真实日志与明确升级红线做系统性委托。',
    whenToUse: 'CI 与测试基建成熟，想让 Agent 成批根治偶发故障、技术债或稳定性短板时。',
    avoidWhen: '尚无测试护栏、质量标准模糊的早期探索原型。',
    prompt: `站在**系统级所有权**视角推进，而不是头痛医头修单个表象。

- **长视野目标**：{{health_goal}}
- **一手数据来源**：{{data_source}}
- **何时打断我**：{{escalation_rule}}

务必彻底：追查系统性根因（严禁靠 skip 测试、放宽超时或盲目重试遮羞），每次修复保持小步并跑新鲜测试验证；最终按“已根治的根因类别 + 主动延后事项”输出简洁汇总。`,
    variables: [
      { name: 'health_goal', label: '高层次系统目标', placeholder: '根治并清零 CI 测试套件里反复出现的偶发失败' },
      { name: 'data_source', label: '权威信号与数据源', placeholder: '最近 30 天 CI 失败日志与本地单测输出' },
      { name: 'escalation_rule', label: '必须找人拍板的红线', placeholder: '仅在涉及架构调整、破坏性 API 变更或需删除测试时中断我' },
    ],
    anatomy: [
      { label: '类问题视角', explanation: '一次消除一类系统隐患，而不是重复修补单个报错。' },
      { label: '数据驱动排序', explanation: '锚定真实 CI 故障频率，不靠主观猜测挑活干。' },
      { label: '清晰打断边界', explanation: '仅在真正需要人类判断的节点发起升级。' },
    ],
    originNote: '改编自 Boris Cherny 在 Lex Fridman #507 中提到的高层次长期目标委托示例。',
    tags: ['Boris', '长视野', '意图委托', '系统健康', 'ClaudeCode'],
  },
  'leader-boris-plan-then-auto-accept': {
    title: 'Boris Cherny 先 Plan 模式对齐、再一镜到底执行',
    summary: '先在只读 Plan 模式里彻底打磨方案，锁死后再切换到自动执行一口气干净落地。',
    whenToUse: '3 步以上的非微小功能或重构，提前对齐一次能省下好几轮返工时。',
    avoidWhen: '改一个错别字或配色值的微小操作。',
    prompt: `围绕 **{{task}}** 先进入只读 **Plan 模式**（**在批准前不要修改任何文件**）。

阶段一（对齐）：
- 先追踪相关文件与依赖链。
- 给出清晰的分步计划：精确改动文件、关键风险与取舍，以及验收命令（\`{{verify_cmd}}\`）。
- 停下来等我审核修订，直到方案彻底锁死。

阶段二（一镜到底执行——仅在我批准后）：
- 沿已锁计划做干净局部修改，常规可逆步骤不要频繁停下来请示。
- 运行 \`{{verify_cmd}}\` 并在发现问题时顺手修通，最后给出简明 Diff 摘要与验证输出。`,
    variables: [
      { name: 'task', label: '多步骤功能或重构任务', placeholder: '为审计日志接口与前端表格补齐游标分页' },
      { name: 'verify_cmd', label: '验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '两阶段硬隔离', explanation: '把廉价的思考投入放在计划阶段，避免事后拆解烂 Diff。' },
      { label: '批完流畅执行', explanation: '一旦对齐即取消琐碎打扰，一口气高质量交付。' },
    ],
    originNote: '改编自 Boris Cherny 在 Lenny\'s Podcast 与 Pragmatic Engineer（2026）分享的双阶段工作流。',
    tags: ['Boris', 'Plan模式', '一镜到底', '工作流', 'ClaudeCode'],
  },
  'leader-boris-claude-md-compound': {
    title: 'Boris Cherny 纠错复利：把踩坑写回 CLAUDE.md',
    summary: '每次纠正 Agent 犯的错，顺手提炼 1–2 行精准规则写回团队 CLAUDE.md，让整个团队的错误率持续下降。',
    whenToUse: '刚修完一个 Agent 踩过的仓库暗坑，或在 PR 评审里发现它违反了隐性约定后。',
    avoidWhen: '一次性手误或外部偶发网络波动，没有可泛化教训。',
    prompt: `我们刚才抓到了一个真实错误：**{{mistake}}**。

请更新 **{{rules_file}}**，确保以后不再重犯：
1. 把教训浓缩为 **1–2 行可执行、可验证的规则**（优先写清正确做法以及精确命令/路径）。
2. 先检查现有规则——能收紧或替换旧条目就不要追加重复段落。
3. 严控篇幅，只记录仓库级常驻事实（不要写成事故流水账）。
4. 先给出最小 Diff 让我确认。`,
    variables: [
      { name: 'mistake', label: '刚刚纠正的错误', placeholder: '直接拼了原生 UTC 日期字符串，没有复用 src/lib/time.ts 里的统一助手' },
      { name: 'rules_file', label: '团队规则文件路径', placeholder: 'CLAUDE.md' },
    ],
    anatomy: [
      { label: '复利降错循环', explanation: '一次纠错永久惠及后续所有会话和团队成员。' },
      { label: '防规则膨胀', explanation: '卡死 1–2 行精炼表达，避免规则文件滚成小作文。' },
    ],
    originNote: '改编自 Boris Cherny 与 Claude Code 团队“每次犯错就更新 CLAUDE.md”的实战习惯。',
    tags: ['Boris', 'CLAUDE.md', '复利迭代', '纠错', '团队记忆'],
  },
  'leader-boris-demand-elegance': {
    title: 'Boris Cherny「追求优雅」修后自检 Pass',
    summary: '非平凡改动跑通后停下来反思一遍：有没有更干净简单的根因解法？兼顾避免过度抽象。',
    whenToUse: '补丁虽然跑通了测试，但感觉多了别扭开关、嵌套条件或临时创可贴时。',
    avoidWhen: '本身已经极其精炼 obvious 的 3 行小修补。',
    prompt: `停下来用全新视角审视刚刚在 **{{change_scope}}** 中的改动：

结合我们刚刚摸清的全部真相，**是否存在明显更干净、更简单、更优雅的实现方案？**
- 如果当前补丁已经足够简洁克制，直接说明并结束——**严禁过度工程化**。
- 如果里面藏着补丁式特判、重复分支或别扭标志位，请直接替换为干净的根因设计。
- 重跑 \`{{verify_cmd}}\` 确认行为完全一致且零断言被削弱。

简短对比改前/改后复杂度（删掉了多少行/分支）并附上验证输出。`,
    variables: [
      { name: 'change_scope', label: '刚写完的文件或 Diff 范围', placeholder: 'src/sync/ 下当前未提交改动' },
      { name: 'verify_cmd', label: '验证命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '反创可贴停顿', explanation: '趁上下文最清晰时主动把凑合补丁升级成好设计。' },
      { label: '防过度抽象出口', explanation: '允许“已经够简单就不动”，拒绝为了炫技硬重构。' },
    ],
    originNote: '改编自 Boris Cherny CLAUDE.md 实战清单中广为流传的“Demand Elegance”原则。',
    tags: ['Boris', '追求优雅', '重构自检', '简洁', 'ClaudeCode'],
  },
  'leader-boris-codebase-qa-onboard': {
    title: 'Boris Cherny 只读代码库 Q&A 快速上手',
    summary: '改代码前先让 Agent 以零编辑只读分析师身份理清调用链、近期 git 变更与暗坑，彻底看懂再动手。',
    whenToUse: '接手陌生仓库、回看老模块，或在设计改动前想先摸清真实接线方式时。',
    avoidWhen: '早已精确知道改动行号的小修补。',
    prompt: `严格以**只读问答模式**回答 **{{question_or_area}}**（**零文件编辑**）。

所有结论必须基于仓库真实代码：
1. 追踪准确入口、调用链与数据/状态流，附精确 \`file:line\` 引用。
2. 如有 git 历史可查，点出近期相关变更以及容易踩坑的隐性耦合。
3. 没查到或无法确认的内容直说未知，绝不脑补。

回答保持紧凑易扫读，方便我决定下一步要不要进入计划阶段。`,
    variables: [
      { name: 'question_or_area', label: '想搞懂的问题或模块', placeholder: 'PaymentClient 在哪里实例化、如何重试，以及单测里怎么 Mock 的？' },
    ],
    anatomy: [
      { label: '零改动安全感', explanation: '建立心智模型期间绝不会手欠误改代码。' },
      { label: '行号级证据链', explanation: '迫使模型真的去读源码，杜绝听起来像真的猜想。' },
    ],
    originNote: '改编自 Boris Cherny 推荐的“先用代码库 Q&A 建立理解，再进入修改”习惯。',
    tags: ['Boris', '代码导读', '只读问答', '上手', 'ClaudeCode'],
  },
  'leader-boris-scheduled-maintenance': {
    title: 'Boris Cherny 周期性维护例程（/schedule）',
    summary: '把清死代码、抓偶发测试、减包体和修过期文档固化为低风险、可定时自动执行的维护例程。',
    whenToUse: '希望用 /schedule 或云端例程定期清理小债，而不是攒到重构噩梦时。',
    avoidWhen: '连基线测试都长期飘红的实验分支。',
    prompt: `设计并执行一套安全的周期维护例程（频率：**{{cadence}}**），聚焦 **{{maintenance_focus}}**。

每次自动运行必须遵守的护栏：
1. 先跑基线验证（\`{{verify_cmd}}\`）；如果基线本身就是红的，只汇报问题，**不要顺手掩盖故障**。
2. 每轮最多挑选 1–3 个高确定性、低风险的小改进，并附上具体证据（未用导出、死分支、失效文档链接或已复现的偶发修复）。
3. 每项改动保持独立最小，并新鲜重跑 \`{{verify_cmd}}\`。
4. 保持对外行为不变，最后给出简洁摘要：改了哪些文件、为何值得改以及跳过了哪些高风险项。`,
    variables: [
      { name: 'maintenance_focus', label: '周期维护主题', placeholder: '死代码清理、过期文档修复与包体膨胀巡检' },
      { name: 'cadence', label: '执行频率', placeholder: '每周一次（周一上午）' },
      { name: 'verify_cmd', label: '基线与复验命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '基线健康前提', explanation: '防止定时任务在破构建上继续叠修改扩大灾难。' },
      { label: '限额小步推进', explanation: '每轮控制在 1–3 个稳妥收益，人类评审零压力。' },
    ],
    originNote: '受 Boris Cherny 2026 X 分享“用定时例程自动化清死代码/Fuzz/维护文档”启发。',
    tags: ['Boris', '/schedule', '周期维护', '自动化', '卫生巡检'],
  },
  'leader-boris-parallel-worktree-delegation': {
    title: 'Boris Cherny 并行 Worktree / 项目多线程委托',
    summary: '把 3–5 个彼此独立的任务拆到隔离 git worktree 或云端会话并行推进，让你专注审成果而非傻等单线程。',
    whenToUse: '手头同时有多个互不冲突的功能、修 Bug 或调研任务可以并发推进时。',
    avoidWhen: '高度耦合、都要大改同一个核心文件或需求还没聊清楚的任务。',
    prompt: `将 **{{task_list}}** 拆分为 **{{worktree_count}}** 条彼此隔离的并行工作流/Worktree，让每条线独立推进互不等待。

为每条线生成一份可直接复制发送的独立简报，必须包含：
1. **分支/Worktree 边界**：明确负责的文件与严禁触碰的文件。
2. **结果与投入**：同事风格的目标描述与预期思考深度。
3. **自证验收**：汇报前必须新鲜跑通 \`{{verify_cmd}}\`。
4. **升级时机**：仅在受阻、架构分歧或可评审时再通知我。

最后附上一张合并顺序表，标出合流时需重点核对的共享接口或契约。`,
    variables: [
      { name: 'task_list', label: '待并行拆分的任务清单', placeholder: '1) 修导出超时；2) 补深色主题单测；3) 更新 API 文档；4) 排查搜索索引性能' },
      { name: 'worktree_count', label: '并行线程/工作树数量', placeholder: '4' },
      { name: 'verify_cmd', label: '单线验收命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '无冲突物理隔离', explanation: '每条并行线独占 Worktree 与文件切片，绝不互相踩踏。' },
      { label: '自给自足任务书', explanation: '让线程独立跑到底，只在真正需要拍板时叫人。' },
      { label: '前置合并顺序', explanation: '合流前提前暴露跨线共享契约的核对点。' },
    ],
    originNote: '改编自 Boris Cherny 同时推进 3–5 个 git worktree 与云端 Claude Code 项目的并行工作流。',
    tags: ['Boris', '并行工作树', 'Worktree', '多线程', 'ClaudeCode'],
  },
};

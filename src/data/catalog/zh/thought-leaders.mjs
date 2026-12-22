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
};

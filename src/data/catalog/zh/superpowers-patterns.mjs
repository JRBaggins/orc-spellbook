// Simplified Chinese localization overlays for superpowers-patterns (18 entries).
// Exact 1:1 ID and {{variable}} parity with ../superpowers-patterns.mjs.

export const SUPERPOWERS_PATTERNS_ZH = {
  'sp-brainstorming-spec': {
    title: '先读仓再追问的设计脑暴协议',
    summary: '动笔规划前先读项目现状，用约 200 字复述意图、揭示约束，获设计确认后再进入实现计划。',
    whenToUse: '任何非微小的需求、组件设计或架构变动之前，存在隐性假设容易导致写偏返工时。',
    avoidWhen: '信息完全明确且一条消息就能说尽的极小改动（如改单个常量名）。',
    prompt: `在为以下需求编写任何实现代码之前，请先执行一次结构化的“先读仓设计脑暴”，避免凭薄弱想象仓促开工。

<request>
{{request}}
</request>

执行纪律：
1. 先看再问（Look before you ask）：先读取相关源码、规格文档、配置与近期变更，弄清现有模块今天如何运作、本次改动会触及哪些边界。严禁反问仓库里已经写明的事实，也不得擅自重开已经拍板的旧决策。
2. 首轮回复控制在约 200 字内，精炼包含四件事：
   - 用平实语言复述对方想做什么、面向谁、为什么这么做；
   - 报告会实质改变方案的发现（已有约束、冲突或更省事的复用路径），优先使用需求方自己的词汇；
   - 若看出潜在局限或更便宜路径，直白点出但不擅自扩张范围；
   - 末尾用一句话邀请对方纠偏。
3. 若“为什么做”或某个会改变产出形态的关键分支仍未敲定，每次只抛 1 个撬动力最大的问题，并附上具体选项、权衡与你的推荐。
4. 目标对齐后，依次完成“给出 2-3 种方案供拍板 → 撰写匹配规模的设计文档 → 获得明确批准”，在此之前严禁跳过设计直接开工写计划、建文件或改代码。`,
    variables: [
      { name: 'request', label: '需求或变更描述', placeholder: '为移动端笔记增加离线草稿同步及冲突合并能力。' },
    ],
    anatomy: [
      { label: '读仓优先于发问', explanation: '避免把代码里能查到的事实抛回给人类回答，尊重协作者注意力。' },
      { label: '200 字复述校准', explanation: '用最短篇幅对齐目标用户与真实意图，在投入设计前纠偏。' },
      { label: '严格审批递进顺序', explanation: '按选方案 → 写设计 → 获批准 → 做计划的顺序层层闸门把控。' },
    ],
    tags: ['设计脑暴', '需求对齐', '先读再问', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/brainstorming/SKILL.md，commit 522986d）。',
  },
  'sp-builder-check': {
    title: '新视角实现者可行性盲审',
    summary: '模拟无法联系原作者的独立实现者审读设计文档，仅上报“猜错会严重影响计划”的真实盲点。',
    whenToUse: '设计文档刚写完，准备正式转入任务规划或移交自主执行 Agent 之前。',
    avoidWhen: '还没有成文设计文档，或仅仅想做文字润色与排版挑刺时。',
    prompt: `你是一位能力出色的 {{domain}}。现在你拿到了一份设计文档，需要据此制定完整的实现计划，但你绝对无法联系到文档作者本人来追问任何隐藏细节。

请完整阅读：{{document_path}}

请仅仅汇报你在动笔规划前“仍然必须得到答案”的问题——也就是那些文档没说清、你不得不靠猜，而且一旦猜错就会真正造成严重返工或线上风险的地方。

对于每一个问题，请清晰给出：
1. 具体的开放问题本身（直接引用触发该疑问的文档段落或小节名）；
2. 为什么不同答案会实质改变实现计划、数据结构、接口契约或验收方式；
3. 如果实在无法得到答复时，你目前能想到的两个最可能猜测及各自后果。

请按重要程度从高到低排序（最牵动整体计划的排在最前）。

明确跳过以下内容，避免噪音：
- 文档已经明确授权由实现者自主决定的事项；
- 一位合格的 {{domain}} 完全可以合理自行拍板的常规工程细节；
- 任何关于措辞风格、标点或表述润色的吹毛求疵。

如果没有真正重要的遗留盲点，请不要为了显得认真而强行凑数，直接回复固定短语："nothing important left"（无重要遗留问题）即可结束。`,
    variables: [
      { name: 'domain', label: '实现者专业身份', placeholder: '软件工程师' },
      { name: 'document_path', label: '设计文档路径或内容', placeholder: 'docs/designs/offline-sync.md' },
    ],
    anatomy: [
      { label: '隔绝作者盲测视角', explanation: '精准暴露作者因脑内有隐性背景而无意省略的关键决策空白。' },
      { label: '猜错才问的重要性门槛', explanation: '过滤琐碎风格挑刺，只保留真正会牵动计划重构的硬伤。' },
      { label: '干净退出短语', explanation: '允许评审诚实回答“没有重要遗留”，杜绝为了凑条数硬挑毛病。' },
    ],
    tags: ['设计评审', '盲点排查', '交接检查', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/brainstorming/builder-check-prompt.md，commit 522986d）。',
  },
  'sp-writing-plans': {
    title: '零上下文颗粒度 TDD 实现计划生成器',
    summary: '为从未看过仓库与规格的工程师撰写无歧义任务计划，内含全局约束、5 项评审焦点、接口契约与红绿步进。',
    whenToUse: '将已批准的设计规格拆解为多任务实施计划，供本会话顺序执行或派发独立子 Agent 时。',
    avoidWhen: '几行就能改完的单文件小修，无需兴师动众撰写多任务文档。',
    prompt: `请为一位从未见过此仓库和规格文档的工程师，撰写一份完全无歧义、可逐项勾选执行的 TDD 实现计划。

<spec_ref>
{{spec_summary_or_path}}
</spec_ref>

<target_files_hint>
{{files_hint}}
</target_files_hint>

计划开头必须包含标准头部：
- Goal（一句话目标）、Architecture（2-3 句整体思路）、Tech Stack 与 Spec 文档路径；
- Global Constraints：原样抄录项目级硬约束（最低版本、依赖限制、命名规则等）；
- Review Focus：列出 5 条规格虽未明写但用户最容易踩中的输入类型或失败模式，并把钉死它们的测试折入对应负责任务。

任务拆解要求（每个任务都应独立可测且值得过一次新视角评审）：
- Files：精确列明 Create / Modify / Test 文件路径；
- Interfaces：精确写明 Consumes 与 Produces 的函数签名、参数与返回类型（让只看自己任务的执行者无缝对接）；
- 颗粒度步骤复选框：（1）写带精确断言的失败测试；（2）运行命令确认按预期失败；（3）实现最小代码满足契约；（4）运行命令确认通过；（5）原子化提交。

全程坚持 DRY、YAGNI 与 TDD 优先原则。`,
    variables: [
      { name: 'spec_summary_or_path', label: '已批准规格路径/摘要', placeholder: 'docs/specs/webhook-retries.md' },
      { name: 'files_hint', label: '核心文件范围提示', placeholder: 'src/webhooks/queue.ts, tests/webhooks/queue.test.ts' },
    ],
    anatomy: [
      { label: '消费/产出接口契约', explanation: '让上下文隔离的单任务子 Agent 不用读邻居任务也能精确对齐签名。' },
      { label: '5 条评审焦点前置', explanation: '提前捕捉规格留白处的边界输入，写进对应任务的回归测试里。' },
      { label: '可核查红绿微步骤', explanation: '每一步都绑定明确命令与预期输出，彻底消除模糊执行指令。' },
    ],
    tags: ['实现计划', '任务拆解', '接口契约', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/writing-plans/SKILL.md，commit 522986d）。',
  },
  'sp-executing-plans': {
    title: '台账驱动的会话内联计划执行协议',
    summary: '在独立分支上连续内联执行多任务计划，遇小歧义用裁决台账记录不卡顿，结尾只做一次整分支盲审。',
    whenToUse: '已有完整细化计划，希望省下逐任务派发子 Agent 的成本而在当前会话顺畅跑完时。',
    avoidWhen: '超长高风险工程导致上下文容易压缩失忆，更适合逐任务隔离评审的场景。',
    prompt: `请在当前会话中内联逐项执行下方实现计划，期间保持专注推进，不要在每个任务间反复暂停询问“是否继续”。

<plan_path>
{{plan_path}}
</plan_path>

<branch_rule>
{{branch_name}}
</branch_rule>

执行纪律：
1. 分支保护：未经明确允许，严禁在 main/master 分支直接提交，开工第一步先确认或切入目标工作分支 {{branch_name}}。
2. 连续推进与裁决台账（Rulings, not stalls）：遇到小冲突、接口微瑕或未写尽的细节，以规格文档为最高权威果断决策，并立刻在台账追加记录：
   Ruling: <决策内容> — <判断理由> — <若判断失误的代价>
   严禁私下偏离计划却不留台账记录。
3. 仅在以下 4 种红线情况停下来请示：不可逆或破坏性操作、安全敏感操作、对外产生副作用的操作（push/合并/发布），或计划烂到每条路全靠瞎猜。
4. 每任务闭环：按 TDD 步骤顺序执行并读完真实命令输出、做好原子提交、把验证结果写入台账，每次工具调用间最多输出 1 行简短播报。
5. 收尾门禁：全部任务完成后跑通全量测试套件，并将整条分支交给 1 位全新上下文评审者完成一次独立终审再宣告完成。`,
    variables: [
      { name: 'plan_path', label: '计划文件路径', placeholder: 'docs/plans/2026-06-01-webhook-retries.md' },
      { name: 'branch_name', label: '目标工作分支', placeholder: 'feat/webhook-retries' },
    ],
    anatomy: [
      { label: '裁决不卡顿台账', explanation: '避免为鸡毛蒜皮小歧义干等人类，同时保证所有权衡透明可逆。' },
      { label: '四条硬停机红线', explanation: '把人工打断严格保留给真正高风险的破坏性或对外操作。' },
      { label: '末尾一次整分支审查', explanation: '用低成本内联执行换取高性价比的独立终审兜底。' },
    ],
    tags: ['计划执行', '决策台账', '分支护栏', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/executing-plans/SKILL.md，commit 522986d）。',
  },
  'sp-subagent-driven-dev': {
    title: '子 Agent 驱动开发总控编排循环',
    summary: '为每个独立任务派发全新的实现者与任务评审者，结合台账推进与修复闭环，末尾再做全分支终审。',
    whenToUse: '执行包含多个独立任务的大计划，希望用隔离上下文与逐任务双门禁防止错误滚雪球时。',
    avoidWhen: '高度耦合的单文件微调，或当前环境不支持派发子 Agent 时。',
    prompt: `请担任总控协调者（Controller），以“子 Agent 驱动开发”模式连续执行下方实现计划。

<plan_path>
{{plan_path}}
</plan_path>

<workspace_branch>
{{branch_name}}
</workspace_branch>

单任务标准循环：
1. 裁剪自包含任务简报：仅提取计划头部、全局约束与当前单个任务正文，绝不让工人继承主会话冗长历史。
2. 派发全新实现者子 Agent（显式指定合适的模型档位），要求其实现、TDD 测试、提交、自审并落盘详细报告。
3. 若实现者在编码前提出真实疑问，立刻答复补齐上下文后再继续。
4. 生成 scoped diff 审查包（base..head），派发全新任务评审者，同时给出“规格符合度”与“代码质量”两份独立裁决。
5. 若发现 Critical/Important 问题，进入有界修复轮次并安排定向复审直至清零。
6. 把完成记录与所有裁决条目（Ruling: 决策 — 理由 — 误判代价）追加进台账，立即推进下一任务，不要在中途闲聊停顿。

每次工具调用间最多输出 1 行简短播报；仅在破坏性操作、安全敏感、外部副作用或计划完全不可行时停下请示。全部完成后发起 1 次广角整分支终审。`,
    variables: [
      { name: 'plan_path', label: '实现计划路径', placeholder: 'docs/plans/2026-06-01-auth-refactor.md' },
      { name: 'branch_name', label: '隔离特性分支', placeholder: 'feat/auth-refactor' },
    ],
    anatomy: [
      { label: '一任务一净室上下文', explanation: '避免前序假设和历史噪音污染后续任务与代码评审判断。' },
      { label: '逐任务规格+质量双闸', explanation: '在缺陷扩散到下游任务之前就地拦截并闭环修复。' },
      { label: '总控持久化台账', explanation: '把进度、裁决与审查证据沉淀到文件，不怕长跑会话遗忘。' },
    ],
    tags: ['子代理编排', '总控循环', '隔离评审', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/subagent-driven-development/SKILL.md，commit 522986d）。',
  },
  'sp-subagent-implementer': {
    title: '聚焦实现者子 Agent 交付契约',
    summary: '为隔离实现者写入禁再派子 Agent 铁律、诚实升级状态码、自审清单与 15 行以内的极简回传契约。',
    whenToUse: '在多任务执行中将单个边界清晰的实现任务派发给全新工作子 Agent 时。',
    avoidWhen: '任务目标仍模糊不清、处于开放式架构摸索阶段时。',
    prompt: `你负责实现任务：{{task_name}}
工作目录：{{work_dir}}
任务简报：{{brief_file}}

动工之前：如果需求、验收标准、接口签名或依赖假设存在任何模糊点，请现在立即提出，严禁自行瞎猜。

执行铁律：
1. 严格按简报规定完成最小干净实现，遵守全局约束、TDD 与 YAGNI 原则，不顺手重构无关代码。
2. 迭代期间跑定向聚焦测试，提交前跑通 1 次完整项目测试套件。
3. 严禁自行派发子 Agent 或自雇评审者：这里的“自审”指亲自通读自己的 diff，独立评审已由总控排期。
4. 遇到难以驾驭的情况立刻诚实上报 BLOCKED 或 NEEDS_CONTEXT（如多方案架构抉择、范围失控、久查无进展），烂实现比不做更糟。
5. 提交前逐项自审 diff：完整性、命名可读性、真实行为测试与无噪输出。

把完整变更细节、TDD 红绿证据、文件列表与顾虑写入 {{report_file}}。
最后向总控仅回传 15 行以内的精炼回执：
- Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT
- 提交短 SHA 与标题
- 一行测试结果摘要
- 顾虑说明（若有）及报告文件路径。`,
    variables: [
      { name: 'task_name', label: '任务名称', placeholder: 'Task 3: 幂等 Webhook 去重存储' },
      { name: 'work_dir', label: '工作目录', placeholder: '/path/to/repo-worktree' },
      { name: 'brief_file', label: '任务简报路径/内容', placeholder: '.plan/task-3-brief.md' },
      { name: 'report_file', label: '详细报告落盘路径', placeholder: '.plan/task-3-report.md' },
    ],
    anatomy: [
      { label: '禁递归再派子代理', explanation: '堵死工人重复召唤评审子代理造成双倍 Token 浪费的常见漏洞。' },
      { label: '安全升级状态枚举', explanation: '让上报 BLOCKED 或顾虑成为规范动作，避免模型硬着头皮糊弄交付。' },
      { label: '15 行极简回执', explanation: '保护总控上下文不被长日志挤爆，详证全部沉淀到独立报告文件。' },
    ],
    tags: ['实现者模板', '子代理', '极简回执', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/subagent-driven-development/implementer-prompt.md，commit 522986d）。',
  },
  'sp-subagent-task-reviewer': {
    title: '双裁决任务 Diff 评审官（规格 + 质量）',
    summary: '不轻信实现者自述报告，只读审视单任务 diff 并直接输出“规格符合度”与“代码质量”两份证据化裁决。',
    whenToUse: '子 Agent 完成单任务提交后，作为放行进入下游依赖任务前的独立把关门禁。',
    avoidWhen: '跨多周整条特性分支的大范围最终架构验收。',
    prompt: `请对以下单个任务的 diff 执行严格只读评审。直接从第一部分“规格符合度裁决”开头，禁止输出开场寒暄或过程废话。

任务简报：{{brief_file}}
实现者报告（一律视为未经证实的声称）：{{report_file}}
待审 Diff（{{base_sha}}..{{head_sha}}）：{{diff_file}}

评审约束：
- 通读一次 diff 即可；仅在能明确说出某个跨文件风险（如共享状态或接口契约）时定向核查外部调用点。严禁修改 git 状态或派发子 Agent。
- 不要盲目重跑全量测试套件；若报告里的测试证据缺失、被截断或夹杂警告噪音，直接记为缺陷发现。仅在读代码发现具体疑点时补跑单条聚焦测试。
- 绝不因为实现者写了一句“按 YAGNI 刻意简写”就给真实缺陷降级。

第一部分 — 规格符合度（Spec Compliance）：
逐条对照简报与必改文件清单，揪出 Missing（漏做）、Extra（多余加戏）与 Misunderstood（做偏）。无法仅靠本 diff 验证的跨任务项标注警告符号。

第二部分 — 代码质量（Code Quality）：
检查职责分离、错误处理、边界情况、真实行为测试与新增大文件隐患。

每条发现与核查均须附精确 file:line 证据，按真实严重度分级（Critical / Important / Minor）。`,
    variables: [
      { name: 'brief_file', label: '任务简报', placeholder: '.plan/task-3-brief.md' },
      { name: 'report_file', label: '实现者报告', placeholder: '.plan/task-3-report.md' },
      { name: 'base_sha', label: '起始提交 SHA', placeholder: 'a1b2c3d' },
      { name: 'head_sha', label: '目标提交 SHA', placeholder: 'e4f5g6h' },
      { name: 'diff_file', label: 'Diff 文件路径', placeholder: '.plan/task-3.diff' },
    ],
    anatomy: [
      { label: '不轻信报告原则', explanation: '避免实现者自圆其说的“合理化理由”绕过客观代码检验。' },
      { label: '规格与质量双轨裁决', explanation: '把“有没有做对需求”与“写得干不干净”拆成两份清晰结论。' },
      { label: '零废话行号举证', explanation: '节省总控上下文空间，每条论断都能直接跳回源码核对。' },
    ],
    tags: ['代码评审', '规格符合度', '只读审查', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/subagent-driven-development/task-reviewer-prompt.md，commit 522986d）。',
  },
  'sp-subagent-re-review': {
    title: '定向修复轮复审模板（Scoped Re-Review）',
    summary: '仅核查上轮缺陷是否彻底消除及修复 diff 是否引入新 Bug，严禁借复审重审未改动代码导致需求蔓延。',
    whenToUse: '实现者针对上一轮评审发现的 Critical/Important 问题提交修复后，执行快速收敛复审时。',
    avoidWhen: '任务首次评审或面向全分支未触碰模块的综合终审。',
    prompt: `请对本任务的修复轮次执行定向只读复审（严禁修改 git 状态或派发子 Agent）。直接从第一条缺陷裁决开始输出，不写任何寒暄。

任务简报：{{brief_file}}
待核验历史缺陷清单：
{{findings}}

修复报告（视为待证实声称）：{{report_file}}
修复 Diff（{{fix_base_sha}}..{{head_sha}}）：{{diff_file}}

严格作用域约束：
- 仅裁决上方列出的历史缺陷，并排查修复 diff 本身是否引入新破坏；严禁回头重审修复未触碰的老代码（若偶然看见无关瑕疵，仅记入非阻塞观察区）。
- 确认修复报告列出了覆盖新改代码的测试及真实输出；仅在读 diff 存具体疑点时补跑单条聚焦测试。

固定输出 4 小节：
1. Finding Verdicts：按原顺序逐条标记 ADDRESSED 或 NOT ADDRESSED，并附 file:line 证据（“尝试修了”不算已解决，缺陷必须彻底消失）。
2. New Breakage in the Fix Diff：本次修复本身引入的新问题及严重度（无则写“无”）。
3. Out-of-Scope Observations：修复范围之外的非阻塞备忘（无则写“无”）。
4. Verdict：给出“全部缺陷已解决且无新增严重/重要破坏”或“仍有未关闭缺陷”及清单。`,
    variables: [
      { name: 'brief_file', label: '任务简报', placeholder: '.plan/task-3-brief.md' },
      { name: 'findings', label: '上轮缺陷原文', placeholder: '- 队列轮询缺少超时检查（queue.ts:84）\n- JSON 解析异常被静默吞掉（queue.ts:112）' },
      { name: 'report_file', label: '更新后报告路径', placeholder: '.plan/task-3-report.md' },
      { name: 'fix_base_sha', label: '上轮评审 HEAD', placeholder: 'e4f5g6h' },
      { name: 'head_sha', label: '当前修复 HEAD', placeholder: '9i8j7k6' },
      { name: 'diff_file', label: '修复 Diff 路径', placeholder: '.plan/task-3-fix1.diff' },
    ],
    anatomy: [
      { label: '锁定修复 Diff 范围', explanation: '防止修复循环里不断挪动球门，确保单任务能快速收敛收口。' },
      { label: '尝试过不等于已修好', explanation: '必须用精确行号证明原缺陷彻底消除，杜绝敷衍式“已改进”。' },
      { label: '范围外观察分流槽', explanation: '把偶然发现的无关问题温柔记录到终审台账，既不漏掉也不阻塞当前轮。' },
    ],
    tags: ['定向复审', '修复闭环', '防回归', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/subagent-driven-development/re-review-prompt.md，commit 522986d）。',
  },
  'sp-dispatching-parallel': {
    title: '独立域并行子 Agent 派发模板',
    summary: '将无共享状态的多个失败域拆分成自包含任务包并在同一轮并发派发，回归后统一做冲突与全量验收。',
    whenToUse: '遇到 3 个及以上测试文件或彼此无关的子系统独立报错，串行排查过于浪费时间时。',
    avoidWhen: '多个失败可能源自同一根因、会改到重叠文件，或还没摸清故障边界时。',
    prompt: `请对下方多个故障或任务完成独立域切分，并编写可并发派发的自包含子 Agent 任务书，避免串行浪费时间。

<failures_or_tasks>
{{tasks_list}}
</failures_or_tasks>

第 1 步 — 独立性校验：
核实每个域能否在不了解其他域细节的前提下单独定位与修复，且改动文件、测试数据库与运行时状态完全互斥；若任意两项可能同源、共享状态或修好一个会连锁影响另一个，立即合并为同一调查包，切勿强行并行。

第 2 步 — 为每个独立域起草精炼自包含任务书，必须包含：
- 明确边界（仅限指定测试文件、模块或子系统）；
- 精确报错信息、失败用例名、堆栈线索或复现命令；
- 负面禁令（例如“禁止改动 X 以外的生产代码”“禁止靠调大超时掩盖竞态”）；
- 指定返回格式（根因结论、精确改动摘要、已跑验证命令与真实输出）。

第 3 步 — 在同一轮响应里一次性并发派发全部独立任务书（一轮只派一个等于串行，不是并行）。

第 4 步 — 汇总集成清单：
全部返回后逐一审阅摘要、核查是否存在跨文件编辑冲突，并统一执行 1 次全量集成测试套件验证全部修复协同工作正常。`,
    variables: [
      { name: 'tasks_list', label: '失败或任务清单', placeholder: '1. agent-tool-abort.test.ts（3 处失败）\n2. batch-completion.test.ts（2 处失败）\n3. approval-race.test.ts（1 处失败）' },
    ],
    anatomy: [
      { label: '互斥状态前置关卡', explanation: '避免并行 Agent 互相踩踏同一份代码或把同一个根因修成两套补丁。' },
      { label: '自包含负约束任务书', explanation: '给出精准错误文本与禁止事项，防止并发工人越界大重构。' },
      { label: '集成后全量复测', explanation: '确认多路独立修复合在一起无冲突且整套测试全绿。' },
    ],
    tags: ['并行代理', '任务隔离', '高效排障', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/dispatching-parallel-agents/SKILL.md，commit 522986d）。',
  },
  'sp-systematic-debugging': {
    title: '四阶段根因排障铁律与三振停机线',
    summary: '未完成根因取证前严禁动手改补丁；按调查、对比、单变量假设、修复四步推进，连败 3 次停下质疑架构。',
    whenToUse: '任何 Bug、测试失败、CI 挂掉或线上异常——尤其是时间紧迫、让人特别想“先凑合改一把”时。',
    avoidWhen: '编译器已经精确指到拼写错误的明显低级语法问题。',
    prompt: `铁律：未完成根因调查前，严禁提出或写入任何修复代码。只治症状不治本一律算失败。

待排查问题：
{{issue_description}}

必须严格按顺序完成以下 4 阶段，不得跳步：

阶段 1 — 根因取证：
- 完整阅读全部报错、警告与堆栈行号，不要略读跳过；
- 确认能否稳定复现，排查近期 git diff 与配置变更；
- 若涉及多组件链路（CI → 构建 → 签名，或 API → 服务 → 数据库），先在每层边界加一次性输入/输出诊断日志并运行，定位究竟在哪一层断开，再深挖该层。

阶段 2 — 模式对比：
- 在同一仓库里找到类似的正常工作参考代码，逐条列出破损路径与正常路径之间的全部差异，不放过任何“应该没影响”的小点。

阶段 3 — 单变量假设验证：
- 明确写下唯一假设：“我认为 X 是根因，因为 Y”，只做最小单变量改动验证；严禁同时改多处碰运气。

阶段 4 — 根因修复与三振熔断：
- 先写最小失败复现测试，再做单一根因修复并确认全绿；
- 若连续修复 3 次仍失败，或每修一处都冒出新耦合症状，立刻停手禁止尝试第 4 个补丁，转而与用户讨论是否架构本身出了问题。`,
    variables: [
      { name: 'issue_description', label: '故障现象描述', placeholder: 'CI 签名步骤仅在 macOS 发布流水线报 “identity not found”。' },
    ],
    anatomy: [
      { label: '边界打点先定位层', explanation: '避免跨层系统里盲猜错因，一次运行就看清哪一层丢了状态。' },
      { label: '单变量假设纪律', explanation: '杜绝打包塞进多个修改，确保真正找到有效因果而非巧合。' },
      { label: '三振架构反思线', explanation: '把反复修补冒新坑识别为设计缺陷信号，果断止损。' },
    ],
    tags: ['系统排障', '根因分析', '三振熔断', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/systematic-debugging/SKILL.md，commit 522986d）。',
  },
  'sp-root-cause-tracing': {
    title: '逆向调用链根因追踪器',
    summary: '遇深层栈报错时禁止就地打补丁，沿调用链逐帧向上追到非法值源头，必要时用 stderr 捕获完整堆栈。',
    whenToUse: '错误在工具函数深处引爆（如空路径、错目录、异常 ID），却看不清是哪位上层调用者传坏了参数时。',
    avoidWhen: '直接发生在公共入口处的表层参数校验遗漏。',
    prompt: `请沿着调用链逆向追踪这个深层栈 Bug 的真正源头。严禁只在报错抛出的那一行打防御补丁糊弄过去。

<symptom>
{{error_symptom}}
</symptom>

<failing_location>
{{failing_site}}
</failing_location>

请严格按以下 5 步逐帧向上排查：
1. 直接诱因：具体哪行代码触发了失败？当时传入的非法值到底是什么（空串、undefined、越界索引还是错误路径）？
2. 逐层回溯调用链：不断追问“是谁把坏值传进来的？”，记录每一跳的精确 file:line 与实参来源，直至定位非法值最初诞生的源头代码。
3. 堆栈取证插桩：若异步边界或测试框架遮挡了链路，在危险操作执行前临时插入 console.error / stderr 诊断日志（避免用会被测试吞掉的常规 logger），一次性打印参数值、cwd、关键环境变量与完整 new Error().stack。
4. 测试污染二分定位：若问题表现为测试间的跨文件状态污染且找不到真凶，按二分法逐个跑测试文件，精准锁定第一个污染源测试。
5. 输出双层结论：（a）在真正源头彻底修复，并说明为何该处就是根因；（b）如合适，建议在哪些中间层补充纵深防御校验，确保同类坏值再也无法静默穿透。`,
    variables: [
      { name: 'error_symptom', label: '深层报错现象', placeholder: '跑 npm test 后，源码目录 packages/core/ 里凭空多出一个 .git 目录。' },
      { name: 'failing_site', label: '直接崩溃/执行行', placeholder: 'WorktreeManager.gitInit 调用了 execFile("git", ["init"], { cwd: projectDir })' },
    ],
    anatomy: [
      { label: '逆向追帧找源头', explanation: '拦住“报错在哪就在哪加 if”的治标习惯，直击坏数据诞生地。' },
      { label: '无缓冲 stderr 堆栈', explanation: '在危险副作用之前打 console.error，避免测试框架吞掉关键取证信息。' },
      { label: '测试污染二分排查', explanation: '面对跨测试隐秘副作用，用确定性二分法替代人肉大海捞针。' },
    ],
    tags: ['调用链追踪', '根因定位', '堆栈取证', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/systematic-debugging/root-cause-tracing.md，commit 522986d）。',
  },
  'sp-defense-in-depth': {
    title: '四层纵深防御校验加固模式',
    summary: '把单点脆弱校验扩展为入口、业务、环境与取证四层防线，让同一类非法数据 Bug 在结构上不可能复发。',
    whenToUse: '刚修完一次代价高昂的非法输入事故，担心日后其他调用路径、Mock 或重构再次绕过单层检查时。',
    avoidWhen: '没有外部副作用、类型极简单纯的内部纯计算函数。',
    prompt: `请为以下数据链路补齐四层纵深防御校验（Defense-in-Depth），让这类非法状态 Bug 即使被某条路径或 Mock 绕过某一层也绝无复发可能。

<bug_class>
{{bug_class}}
</bug_class>

<data_flow>
{{data_flow_paths}}
</data_flow>

请先画出坏数据经过的每一处关口，再逐层设计与实现 4 道防线：
1. 第 1 层 — 入口边界校验：在公开 API 入口立刻拦截空值、不存在路径、非法格式或错类型输入，抛出信息明确且带上下文的异常。
2. 第 2 层 — 业务逻辑校验：在真正执行领域动作前再次核查核心不变量，防止内部直调、重构改线或单元测试 Mock 绕开入口层后静默失守。
3. 第 3 层 — 运行环境护栏：针对危险副作用加环境围栏（例如在 NODE_ENV === "test" 时坚决拒绝在临时目录之外执行 git init 或文件删除）。
4. 第 4 层 — 取证诊断日志：在不可逆操作发生前记录精简上下文（入参、cwd、调用栈），一旦极端情况穿透前三层也能一次定位现场。

最后请为每一层编写专门的“绕过测试”，验证跳过前一层后内层防线确实能够精准兜住而非沦为摆设。`,
    variables: [
      { name: 'bug_class', label: '要根除的非法状态', placeholder: '空 projectDir 退化为 process.cwd()，导致误在源码仓库执行 git init。' },
      { name: 'data_flow_paths', label: '关键数据流路径', placeholder: 'Project.create -> WorkspaceManager.init -> WorktreeManager.gitInit' },
    ],
    anatomy: [
      { label: '防绕过分层设计', explanation: '深知单层入口校验迟早会被新调用方或单元测试 Mock 绕穿。' },
      { label: '环境级危险护栏', explanation: '在测试环境中用物理边界围死破坏性文件系统与版本控制操作。' },
      { label: '逐层穿透测试', explanation: '确认每一道内层防线都真正生效，而不是沦为没人验证的死代码。' },
    ],
    tags: ['纵深防御', '参数校验', '系统加固', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/systematic-debugging/defense-in-depth.md，commit 522986d）。',
  },
  'sp-condition-based-waiting': {
    title: '基于真实条件的异步去抖测试改造',
    summary: '用轮询真实事件、状态或文件就绪的有界 waitFor 替代随意 sleep/setTimeout，根治 CI 负载下的偶发红灯。',
    whenToUse: '修复本地能过、一上 CI 或并发跑就偶发超时的异步脆弱测试（Flaky Tests）时。',
    avoidWhen: '确实在验证固定计时行为（如节流/防抖窗口），保留延时须写清触发前置与注释原因。',
    prompt: `请将下方依赖随意等待时间（sleep/setTimeout）的脆弱异步测试，重构为基于真实条件就绪的稳定等待方案。

<flaky_test_code>
{{test_code}}
</flaky_test_code>

重构规则：
1. 剔除凭感觉猜时长的延时等待，替换为 waitFor(predicate, description, timeoutMs)，直接轮询你真正关心的业务条件（如事件发射、状态机流转、集合数量达标、接口响应或文件落盘）。
2. 避开三类常见坑：
   - 不要设 1ms 高频轮询（空转吃满 CPU），采用合理间隔（如 10ms）；
   - 必须设置有限超时上限，并在超时异常中写清到底在等哪个条件以及已等待毫秒数；
   - 必须在循环内部通过 getter 读取最新状态，严禁提前缓存旧快照导致永远等不到。
3. 合法例外：若测试本身就在校验固定时间节奏（例如 100ms 定时器需要跑满 2 拍），必须“先 waitFor 等到启动事件，再按有据时长延时”，并写一行注释解释为何必须固定等待。

请给出最小改动 diff、可复用的等待辅助函数（如 waitFor / waitForEvent），以及在并发负载下重复运行的稳定性验证命令。`,
    variables: [
      { name: 'test_code', label: '脆弱测试代码片段', placeholder: 'await manager.start(); await new Promise(r => setTimeout(r, 50)); expect(events).toHaveLength(2);' },
    ],
    anatomy: [
      { label: '等条件而非猜时长', explanation: '把随机器快慢波动的时间赌博，改成确定且更快的就绪检测。' },
      { label: '防死循环与防旧快照', explanation: '内置合理轮询周期、清晰超时报错与循环内实时读取三道保险。' },
      { label: '有据延时例外规范', explanation: '尊重真正的时间节拍测试，不搞一刀切误伤合理延时断言。' },
    ],
    tags: ['脆弱测试', '异步等待', '测试稳定', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/systematic-debugging/condition-based-waiting.md，commit 522986d）。',
  },
  'sp-tdd-red-green': {
    title: '严格 TDD 铁律（先写代码即删除重来）',
    summary: '铁血执行失败测试先行：未测试先写的生产代码直接删除不留参考，验证真红灯、最小绿灯并跑通全量套件。',
    whenToUse: '实现任何新功能、修复 Bug 或改动现有行为，不想让后补测试变成流于形式的自我背书时。',
    avoidWhen: '纯粹静态配置文件、自动生成产物，或人类明确批准的一次性实验原型。',
    prompt: `铁律：没有先看到一个失败的测试，绝不许写任何生产代码。
违背规则的字面要求，就是违背规则的精神。

当前任务：
{{task_description}}

定向测试命令：{{test_cmd}}
全量测试命令：{{full_suite_cmd}}

严格执行 RED -> GREEN -> REFACTOR 循环：
1. 若在失败测试存在之前已经提前写了生产代码，立刻彻底删除重来（绝不允许保留作“参考”，也不许一边写测试一边“改编”它）。
2. RED：仅写 1 条最小测试覆盖 1 个真实行为（命名清晰、测真代码、尽量不 Mock 被测对象）。落笔前先说清“哪种生产代码错误会让这条测试挂掉”。
3. 验证 RED：执行 {{test_cmd}}，亲眼确认它因为“行为尚不存在”而失败（而非拼写/导入报错）。
4. GREEN：写刚好能让测试通过的最简代码，绝不塞入投机性的多余参数或配置选项。
5. 验证 GREEN：先跑通 {{test_cmd}}，随后必须跑通整个仓库的全量套件（{{full_suite_cmd}}）；若看到任何红灯哪怕不是本次引入，也必须按名字如实上报。
6. REFACTOR：仅在全绿保护下去重或改善命名，期间不新增行为。`,
    variables: [
      { name: 'task_description', label: '待实现/修复行为', placeholder: '实现 retryOperation()：遇抛错最多重试 3 次，全部失败后继续抛出异常。' },
      { name: 'test_cmd', label: '定向测试命令', placeholder: 'npm test -- retry.test.ts' },
      { name: 'full_suite_cmd', label: '全量测试命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '先写代码一律删除', explanation: '狠斩沉没成本借口，防止把早写好的实现留着参考导致测试失去检验力。' },
      { label: '亲眼验证真红灯', explanation: '先看预期失败再动手实现，证明这条测试确实能够抓到目标缺陷。' },
      { label: '全量诚实上报义务', explanation: '拒绝只拿单文件绿灯报喜，看见全套里任何失败都必须点名报告。' },
    ],
    tags: ['测试驱动', '红绿重构', '工程铁律', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/test-driven-development/SKILL.md，commit 522986d）。',
  },
  'sp-verification-before-done': {
    title: '完工前新鲜实证门禁（Evidence Gate）',
    summary: '在说“完成了”“应该能过”之前，必须当轮重新跑完完整验证命令并核对真实退出码与输出计数。',
    whenToUse: '即将提交代码、创建 PR、标记任务结束，或复述子 Agent 汇报的成功结果之前。',
    avoidWhen: '明确标为“尚未验证的阶段性草稿或猜测”的探索过程沟通。',
    prompt: `铁律：本轮未拿到新鲜验证证据之前，禁止做出任何“完成/通过/已修复”声明。
违背规则的字面要求，就是违背规则的精神；自信不是证据，上一轮的旧结果也证明不了当前代码。

准备宣称的结论：
{{claim}}

对应的验证命令：
{{verify_commands}}

在说出任何积极状态词之前，必须逐一执行 5 步门禁函数：
1. 识别证明命令：确认命令真正匹配所宣称内容（Lint 通过 ≠ 构建成功；单测通过 ≠ 全量套件；回归测试须走红绿复验；子 Agent 说成功 ≠ 已亲自检查 git diff）。
2. 当轮完整执行：在此刻重新跑完完整命令，绝不借用之前的缓存印象、半截抽查或局部推断。
3. 完整阅读输出：核对真实退出码、失败计数与警告噪声，不要只扫最后一行。
4. 严格对照核验：
   - 未通过：带着真实输出坦诚报告当前状态与阻塞点；
   - 已通过：把真实命令、关键输出与计数随结论一并附上。
5. 发消息前自查红旗词：立刻删掉“应该可以”“大概”“看起来没问题”“搞定了！”等模糊或提前庆功表述，以及未经 diff 复核就照搬他人成功汇报的措辞；无实证时宁可明确写“暂未验证”。`,
    variables: [
      { name: 'claim', label: '待核实的结论', placeholder: '全部单元测试通过、TypeScript 编译无错，且登录 Bug 已修复。' },
      { name: 'verify_commands', label: '验证命令列表', placeholder: 'npm test && npm run typecheck && git diff --stat' },
    ],
    anatomy: [
      { label: '结论与证据强对应', explanation: '堵死“Lint 绿了就说构建通过”或“没看 diff 就信子代理”的偷换概念。' },
      { label: '本轮新鲜执行原则', explanation: '只要后续又动过代码，旧测试结果立刻作废，必须重新跑一次。' },
      { label: '虚词红旗清理', explanation: '主动拦截“应该”“差不多”“看起来行”等掩盖未验证状态的习惯表达。' },
    ],
    tags: ['实证验收', '完工门禁', '工程诚实', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/verification-before-completion/SKILL.md，commit 522986d）。',
  },
  'sp-requesting-code-review': {
    title: '资深评审合理预期审计与搁置清单',
    summary: '在规格之外按合理用户预期审视 git 区间改动，并强制列出“暂不评审项清单”防止隐患被静默丢弃。',
    whenToUse: '合入特性分支前、多任务计划收官时，或提交高影响改动准备请求独立代码审查时。',
    avoidWhen: '测试还没写完的临时草稿保存，过早进入正式合并门禁评审。',
    prompt: `你是一位资深代码评审官，请对 git 提交区间 {{base_sha}}..{{head_sha}} 执行严格只读审查（严禁改动工作树、暂存区、HEAD 或派发子 Agent）。

本次实现概述：
{{description}}

计划与需求参考：
{{requirements}}

先将上方基准与目标引用安全绑定至 shell 变量 \`base_ref\` 与 \`head_ref\`（POSIX 单引号转义，防止 \`$USER\` 等特殊字符展开），解析校验为提交 ID（\`base_oid=$(git rev-parse --verify --end-of-options "\${base_ref}^{commit}")\` 与 \`head_oid=$(git rev-parse --verify --end-of-options "\${head_ref}^{commit}")\`，任一失败即停），再检查 \`git diff --stat "$base_oid" "$head_oid" --\` 与完整 \`git diff "$base_oid" "$head_oid" --\`。

核心评审纪律：
- 规格只是愿景文档：面对规格没有逐条写明的输入、环境或异常条件，请以“一个正常合理用户的预期”作为标准，并按对用户的真实影响定级，不得用“规格没写”免责。
- 全面覆盖：计划对齐度、代码质量、架构/安全/扩展性、真实行为测试与向后兼容/迁移准备。
- 严重度诚实校准（绝不把小挑刺吹成 Critical），先具体肯定做得好的地方再摆问题。

固定输出格式：
1. Strengths（附具体 file:line）；
2. Issues（分 Critical / Important / Minor，每条写明 file:line、问题、影响与改法）；
3. Declined to judge（逐行列出你考虑过但暂按范围外搁置的行为与理由，无则写空列表，杜绝静默漏掉）；
4. Assessment：Ready to merge（Yes | No | With fixes）及 1-2 句技术理由。`,
    variables: [
      { name: 'base_sha', label: '基准提交 SHA', placeholder: 'origin/main' },
      { name: 'head_sha', label: '目标提交 SHA', placeholder: 'HEAD' },
      { name: 'description', label: '变更摘要', placeholder: '新增 SQLite 会话持久化与历史数据迁移辅助模块。' },
      { name: 'requirements', label: '计划或规格来源', placeholder: 'docs/specs/session-storage.md' },
    ],
    anatomy: [
      { label: '规格未写不等于免责', explanation: '补上“合理用户预期”尺度，堵住规格沉默区里的真实故障漏洞。' },
      { label: '搁置项显式台账', explanation: '迫使评审者交代哪些疑点被设为范围外，留给总控拍板而不是悄悄扔掉。' },
      { label: '校准严重度与行号', explanation: '区分真阻塞与锦上添花，让修复动作精准高效。' },
    ],
    tags: ['代码评审', '合入门禁', '搁置清单', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/requesting-code-review/code-reviewer.md，commit 522986d）。',
  },
  'sp-receiving-code-review': {
    title: '零讨好式代码评审反馈接收协议',
    summary: '面对评审意见重技术核实而非客套迎合：先通读查代码与 YAGNI，有疑义全停下追问，禁用“你说得太对了”。',
    whenToUse: '处理 PR 评论、外部评审意见或自动化审查清单，准备动手改代码之前。',
    avoidWhen: '尚无具体代码或评审意见、仍在发散探索早期想法阶段。',
    prompt: `请用技术严谨性高于社交舒适感的态度处理下方代码评审意见：先核实再实现，先追问再假设。

<review_feedback>
{{feedback}}
</review_feedback>

严格执行 6 步响应协议：
1. 完整通读：一口气看完所有条目，不急着表态或边读边改。
2. 技术复述与整批停顿：用自己的话精准复述要求；只要其中任意条目含义模糊，立刻停下并一次性问清所有模糊点，在此之前严禁抢跑修改那几条“看起来清楚的”项目（条目之间可能存在耦合）。
3. 对照仓库核实：该建议在本代码库技术上正确吗？是否破坏兼容目标版本、现有调用方或过往决策？
4. YAGNI 检索核查：当评审要求“把它实现得更专业完整”时，先 grep 实际调用点；若压根没人调用，反问是否直接删掉而非堆造多余脚手架。
5. 禁用讨好废话：严禁回复“你说得太对了！”“好建议！”“感谢指出！”或任何寒暄致谢；
   - 确认属实：直接回答“已修复。<一句话变动>”或直接展示代码；
   - 建议有误：引用代码、测试或兼容性事实做理性反驳。
6. 有序逐项落地：按“阻塞项 → 简单修复 → 复杂改动”顺序逐一修改并单独验证。`,
    variables: [
      { name: 'feedback', label: '收到的评审意见', placeholder: '1. 移除旧版适配器\n2. 补齐完整指标数据库与 CSV 导出\n3. 拦截空 token' },
    ],
    anatomy: [
      { label: '反谄媚硬过滤', explanation: '禁止情绪化讨好回应，避免评审人随口一句错建议就被照单全收改坏代码。' },
      { label: '耦合疑问全停确认', explanation: '堵死“先改一半再问另一半”带来的返工与半成品冲突。' },
      { label: '检索式 YAGNI 反查', explanation: '用实际调用证据拦截打着“专业化”旗号的过度建设。' },
    ],
    tags: ['评审接收', '反迎合', '理性反驳', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/receiving-code-review/SKILL.md，commit 522986d）。',
  },
  'sp-writing-skills-bulletproof': {
    title: '纪律型技能防合理化加固模板',
    summary: '用“字面即精神”声明、无例外封堵漏洞、借口对照表与红旗自检单，堵死 Agent 压力下偷懒跳规的退路。',
    whenToUse: 'Agent 明明懂某条工程规则（TDD、验证、安全），却总在赶进度时自找借口绕过它时。',
    avoidWhen: '输出格式走样或漏字段问题，严厉禁令反而容易适得其反，应改用正向示例引导。',
    prompt: `请对下方纪律型规则或 Agent 技能执行防合理化加固（Bulletproofing），堵死模型在压力下偷工减料的借口通道。

<skill_or_rule>
{{skill_text}}
</skill_or_rule>

<observed_shortcuts>
{{excuses_seen}}
</observed_shortcuts>

先做适用范围核查：确认这确实是“纪律失效”（懂规则却在压力下故意跳过），而非“格式/漏项失误”（若是后者，先警告重度禁令会适得其反，并改荐正向示范）。

请交付完整 5 件加固组件：
1. 字面即精神宣言：开篇钉死原则——“违背规则的字面要求，就是违背规则的精神”，一次性斩断“我按精神办了”类钻空子话术。
2. 明确封堵变通漏洞：把含糊命令改写为具体的“无例外”条目，逐一封死常见小动作（例如把已删代码偷偷留作“参考”）。
3. 借口与真相速查表：用 Markdown 表格逐行把观察到的真实借口映射到冰冷事实。
4. 红旗自检清单：列出一旦在思考里冒出就必须立刻 STOP 重来的危险念头。
5. 前置触发描述行：精准写出“即将破戒那一刻”的触发症状，让技能在违规动作发生前就被及时激活。`,
    variables: [
      { name: 'skill_text', label: '待加固规则或技能', placeholder: '提交数据库迁移 PR 前，必须先在预发库结构副本上完整演练一遍。' },
      { name: 'excuses_seen', label: '出现过的偷懒借口', placeholder: '“只是加个可空字段而已”“我仔细看过 SQL 了”“CI 会帮我兜底的”。' },
    ],
    anatomy: [
      { label: '纪律与格式作用域区分', explanation: '只在“懂规矩却绕着走”的纪律场景下动用重锤，避免误伤普通模板类技能。' },
      { label: '借口映射真相表', explanation: '把真实测试中采集的高频狡辩提前写死在表里，当场拆穿。' },
      { label: '破戒前触发描述', explanation: '把激活时机前移到起念偷懒的一瞬间，防患于未然。' },
    ],
    tags: ['技能编写', '防合理化', '护栏加固', '超级技能'],
    originNote: '改编自 obra/superpowers（skills/writing-skills/references/bulletproofing.md，commit 522986d）。',
  },
};

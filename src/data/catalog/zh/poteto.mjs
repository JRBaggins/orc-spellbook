// Simplified Chinese localization overlays for POTETO_PROMPTS (30 entries).
// Exact 1:1 ID keys and {{variable}} parity with ../poteto.mjs.

export const POTETO_ZH = {
  'poteto-in-your-own-words': {
    title: '土豆姐 in-your-own-words 复述对齐',
    summary: '动手前必须用自己的话（8 行内）复述真问题、最小范围、不碰区与验证证据。',
    whenToUse: '任何容易因理解偏差白干一整轮的任务开始之前。',
    avoidWhen: '极其明确的单行错别字修复。',
    prompt: `在修改任何文件之前，请先**用你自己的话**（严格控制在 8 行以内）将这个任务复述给我确认：

任务描述：
{{task}}

复述必须正面覆盖以下 5 点：
1. 我们真正要解决的核心问题（禁止照抄我的原话，必须体现你对根因与目标的理解）。
2. 你计划做出的具体改动（保持最小必要范围，不夹带私货）。
3. 你明确**不会触碰**的文件或相邻模块（锁死非目标边界）。
4. 任何一旦理解偏差就会改变实现方向的模糊假设或隐含前提。
5. 完成后你将运行哪条命令、靠什么硬证据证明它确实生效。

输出完复述后立刻暂停，等我点头放行后再动手修改代码。`,
    variables: [
      { name: 'task', label: '任务描述', placeholder: '在不改变 UI 表现的前提下将评分逻辑与渲染解耦。' },
    ],
    anatomy: [
      { label: '禁止鹦鹉学舌', explanation: '逼迫模型真正内化意图而非复制粘贴提问。' },
      { label: '8 行篇幅锁', explanation: '既防小作文，又能一秒暴露理解偏差。' },
      { label: '显式禁碰区', explanation: '提前拦下顺手乱改无关文件的冲动。' },
    ],
    tags: ['土豆姐', '意图对齐', '前置闸门'],
    originNote: '改编自 Lauren Tan (@poteto / 土豆姐) pstack 的 in-your-own-words 技能。',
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
    variables: [
      { name: 'task', label: '任务描述', placeholder: '修复刷新进行中切换工作区导致的竞态覆盖问题。' },
    ],
    anatomy: [
      { label: '证据胜过自信', explanation: '杜绝没有运行支撑的“已修复！”幻觉。' },
      { label: '严禁顺手重构', explanation: '把 diff 压到最小，Review 秒看完、回滚零痛苦。' },
      { label: '四项紧凑结案', explanation: '只留评审最关心的硬信息。' },
    ],
    tags: ['土豆姐', '最小改动', '硬证据'],
    originNote: '改编自 Lauren Tan (@poteto / 土豆姐) pstack 的 poteto-mode 技能。',
  },

  'poteto-no-prose-purge': {
    title: '土豆姐 /no-prose 清理负资产文档',
    summary: '把臃肿的 Markdown/AGENTS.md 当成负资产大刀瘦身，硬规则迁入 CI/Lint 门禁。',
    whenToUse: '仓库里堆满过时 README、几千字 .cursorrules 或啰嗦指令文件导致 Token 爆炸时。',
    avoidWhen: '面向外部用户的正式产品文档或合规法律文本。',
    prompt: `对 {{docs_scope}} 执行 **/no-prose** 盘点瘦身。

核心前提：非结构化、过时的“小作文文档”进入上下文是负资产——白烧 Token、稀释注意力、给 AI 偷懒留后门。

逐段将每个文档分类：
1. **删除 (DELETE)**：过时、重复、显而易见或鸡汤式口号。
2. **自动化 (AUTOMATE)**：可强制检查的规则应迁入 ESLint、TypeScript、Schema 校验或 CI 测试，而非留在 Markdown。
3. **保留并压缩 (KEEP)**：机器无法推断的硬约束，压成 1 行直白说明。

修改前先报告预计节省 Token 比例、删除清单与拟建自动化门禁。`,
    variables: [
      { name: 'docs_scope', label: '待清理文档范围', placeholder: 'AGENTS.md, CLAUDE.md, .cursorrules, docs/' },
    ],
    anatomy: [
      { label: '文档即负资产', explanation: '冗长过时的规则文档会稀释注意力并持续占用每轮上下文预算。' },
      { label: '规则进 CI', explanation: '确定性工具门禁 100% 可靠且零提示词 Token 开销。' },
      { label: '量化收益', explanation: '直观看到释放了多少宝贵上下文空间。' },
    ],
    tags: ['土豆姐', '反小作文', '省Token', '自动化门禁'],
    originNote: '改编自 Lauren Tan (@poteto / 土豆姐) pstack 的 no-prose 技能。',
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
    variables: [
      { name: 'ui_change', label: 'UI 改动内容', placeholder: '双模式侧栏与幽灵补全编辑器' },
      { name: 'preview_url', label: '本地预览地址', placeholder: 'http://127.0.0.1:8771/view/' },
    ],
    anatomy: [
      { label: '程序化硬断言', explanation: '将视觉审美与零报错、零溢出硬指标结合。' },
      { label: '主题 × 视口矩阵', explanation: '第一时间揪出暗黑模式对比度问题与窄屏挤压。' },
      { label: '修复再复截', explanation: '防止光发现问题却不闭环修复。' },
    ],
    tags: ['土豆姐', '视觉验收', 'Playwright'],
    originNote: '社区改编，灵感源自 Lauren Tan (@poteto / 土豆姐) 自动化视觉验证闭环（非 backnotprop/pstack 仓库原文）。',
  },

  'poteto-architect': {
    title: '土豆姐 /architect 双方案边界草图',
    summary: '写代码前先追踪涉及系统并画出两套竞争性类型/边界方案，选出单一归属且调用成本最低的设计。',
    whenToUse: '非平凡改动，贸然动手写代码容易把模块或状态形状锁死错路时。',
    avoidWhen: '接口已定型的局部小修补。',
    prompt: `为 {{change_goal}} 执行 **/architect**。现阶段禁止写生产代码。

1. 追踪这次改动碰到的每一个现有系统、状态归属方与调用链，引用精确文件。
2. 并排画出**两套截然不同的架构草图**——各自包含具体类型、函数签名与模块边界。
3. 用三条硬标尺对比：
   - 每份状态只有**唯一主人**
   - 每件事只有**唯一做法**
   - 调用方需要知道的信息**最少**
4. 选出更优方案并说明规避了哪些补丁风险；若临时绕过开始重复，果断重设计而非打补丁。
5. 实现填肉阶段持续盯防边界不走形。（若设计争议较大，升级走 \`/arena\`。）`,
    variables: [
      { name: 'change_goal', label: '待架构目标', placeholder: '增加支持冲突恢复的离线优先同步队列' },
    ],
    anatomy: [
      { label: '双方案防锚定', explanation: '强迫打破模型对首个草稿的路径依赖。' },
      { label: '状态唯一主人', explanation: '在编码前消灭双写与状态分叉隐患。' },
      { label: '最小调用方认知', explanation: '把复杂度牢牢关在紧凑接缝后面。' },
    ],
    tags: ['土豆姐', '双方案设计', '状态归属', '边界草图'],
    originNote: '改编自 backnotprop/pstack/skills/architect/SKILL.md。',
  },

  'poteto-arena': {
    title: '土豆姐 /arena 多候选并发擂台赛',
    summary: '并发派出 N 个隔离候选解，用隐藏量表跨模型盲评挑选最佳底座，再手工嫁接败者亮点。',
    whenToUse: '高杠杆非平凡设计或实现，单次尝试容易锁死平庸形态时。',
    avoidWhen: '常规样板代码或需求极清晰的微调。',
    prompt: `把 {{task}} 丢进 **/arena** 擂台，最终合成一份最优产物。

完整走完 6 个阶段：
1. **定标（Frame）**：明确目标产物与 3-6 条可量化评分细则（细则只给评审用，对选手保密）。
2. **并发（Fan out）**：在独立 worktree 或临时目录并发启动 {{num_candidates}} 个候选代理，下发完全相同的任务提示，并要求各自附上“考虑过但放弃的备选方案”说明。
3. **跨模型评审（Cross-judge）**：调用独立评审（条件允许优先异构模型厂商）逐条按细则打分并推荐底座。
4. **选底座（Pick）**：通读所有候选产物，选未来维护者最容易扩展且不破不变量的一份。
5. **手工嫁接（Graft）**：从败者身上只挑 1-2 个真正更强的点手工融入，保持单一心智模型（严禁机械拼贴）。
6. **验证（Verify）**：跑真实检查证明最终合成产物满足所有不变量。`,
    variables: [
      { name: 'task', label: '待打擂任务', placeholder: '设计插件设置迁移与校验引擎' },
      { name: 'num_candidates', label: '并发候选数', placeholder: '3', defaultValue: '3' },
    ],
    anatomy: [
      { label: '评分细则对选手保密', explanation: '杜绝候选者迎合清单关键词而非解决本质问题。' },
      { label: '异构模型盲评', explanation: '对冲单一模型家族的审美与逻辑盲区。' },
      { label: '手工嫁接保连贯', explanation: '融汇精华而不拼出缝合怪代码。' },
    ],
    tags: ['土豆姐', '并发擂台', '跨模型盲评', '择优嫁接'],
    originNote: '改编自 backnotprop/pstack/skills/arena/SKILL.md。',
  },

  'poteto-blast-radius': {
    title: '土豆姐 /blast-radius 超越 Diff 爆炸半径举证',
    summary: '专门揪出 grep 搜不到的隐式连锁破坏，并强制跑真实代码证明关键安全假设而非写空话分析。',
    whenToUse: '审查看似很小却让人不放心的 Diff，或改动公共缓存/协议/配置之前。',
    avoidWhen: '零共享调用方的纯文案或样式微调。',
    prompt: `在合入前分析 {{target_change}} 的 **/blast-radius**（爆炸半径）。

禁止只 grep 调用方——grep 根本抓不到序列化格式、缓存键、IPC 上限、事件时序、共享状态、默认配置与迁移兼容性等隐式炸雷。

规则：
1. **看穿 Diff 之外**：具体指出 Diff 之外可能静默失效的位置。
2. **不信任自己的小作文**：一段听起来很有道理的分析，无论真假都毫无价值。
3. **实跑证明核心前提**：找出整件事安全与否依赖的 1-2 个关键事实，**用真实代码/测试/复现命令跑出来**。
4. **报告输出**：
   - 隐藏风险点（附精确 file:line）
   - 证明安全或暴露损坏的精确命令与输出
   - 尚未能证实的盲区（明确标未验证）。`,
    variables: [
      { name: 'target_change', label: '待查 Diff 或提交', placeholder: 'git diff main...HEAD（修改缓存键规范化逻辑）' },
    ],
    anatomy: [
      { label: '超越 grep 视野', explanation: '聚焦文本搜索盲区里的语义与跨层耦合。' },
      { label: '反空话小作文', explanation: '戳破模型用流畅文字掩盖未测假设的通病。' },
      { label: '实跑关键前提', explanation: '用硬输出给最脆弱的 1-2 条安全假设背书。' },
    ],
    tags: ['土豆姐', '爆炸半径', '隐式风险', '实跑举证'],
    originNote: '改编自 backnotprop/pstack/skills/blast-radius/SKILL.md。',
  },

  'poteto-interrogate': {
    title: '土豆姐 /interrogate 实证对抗质询',
    summary: '派出一批挑刺者试图弄坏改动；只有被真实命令跑出复现的缺陷才允许留存，风格废话一律丢弃。',
    whenToUse: '上线前高压审视关键改动或设计，只想要实锤 Bug 不要主观挑刺时。',
    avoidWhen: '低风险文档修改或纯格式整理。',
    prompt: `对 {{scope}} 执行 **/interrogate**。禁止顺手改代码，只交实证发现。

1. **对齐意图**：依据 Diff、Commit 与需求简述复述作者的真实意图。
2. **派发对抗者**：在独立 worktree 启动多名恶意挑刺审查者，原话下达任务：
   - “想尽办法弄坏它。每条发现必须附带对真实代码的运行证据（失败测试、复现脚本或命令输出）。没亲手跑出来的全部丢弃——禁止提风格、命名或假设性未来风险。‘无有效发现’完全合法。”
3. **独立复跑核验**：亲自重跑每条汇报的复现命令，只保留输出确实打穿意图的缺陷，合并同根因问题。
4. **输出**：意图复述、实锤发现清单（命令 + 输出 + 违背点）、每位挑刺者被丢弃的条数与原因。`,
    variables: [
      { name: 'scope', label: '审查范围', placeholder: '相对 main 的分支 Diff（鉴权 Token 刷新）' },
    ],
    anatomy: [
      { label: '只认运行实锤', explanation: '瞬间砍掉九成空泛猜测型 Review 噪音。' },
      { label: '主控独立复跑', explanation: '拦下模型看错输出或虚构报错的假阳性。' },
      { label: '允许零发现', explanation: '杜绝审查者为了证明存在感硬凑鸡毛蒜皮。' },
    ],
    tags: ['土豆姐', '对抗质询', '实证复现', '去噪音'],
    originNote: '改编自 backnotprop/pstack/skills/interrogate/SKILL.md。',
  },

  'poteto-figure-it-out': {
    title: '土豆姐 /figure-it-out 定制审计工作流',
    summary: '面对没有现成手册的复杂迁移或多步工程，先产出按风险配比的科学假设流程与可审计日志规范。',
    whenToUse: '跨模块大迁移、高不确定性多阶段任务，或人离开后回来要审查决策链的工作。',
    avoidWhen: '一条单测就能闭环的常规小 Bug。',
    prompt: `当前任务没有现成窄手册——请为 {{objective}} 执行 **/figure-it-out**。

**写任何代码之前**，先交付量身定制的执行手册：
1. **定界与锚定**：明确完工判据、已知约束、不可逆风险与待实测未知项。
2. **按风险配比严谨度**：只保留该任务真正需要的阶段（可逆小步轻装上阵，高危接缝加硬门禁）。
3. **假设实验循环**：把廉价可证伪实验排在前面，先解关键未知再做昂贵实现。
4. **可审计决策留痕**：约定轻量化日志（TSV 或 Markdown 表：时间戳、阶段、决策、白话原因、证据指针、结果），让离开后回来的人一眼核验。
5. **验收方案**：列出真正检查产物本身的验证命令。

暂停等我批准这份手册后再进入阶段 1。`,
    variables: [
      { name: 'objective', label: '开放式复杂目标', placeholder: '将 3 万条扁平 JSON 记录零停机迁移至 SQLite WAL' },
    ],
    anatomy: [
      { label: '先设计打法再动手', explanation: '把长程临场发挥变成可审视的阶段蓝图。' },
      { label: '严谨度按风险缩放', explanation: '拒绝一刀切流程教条，刀刃用在关键风险点。' },
      { label: '离线可审计轨迹', explanation: '专为无人值守后人类快速复核设计。' },
    ],
    tags: ['土豆姐', '定制手册', '假设实验', '审计轨迹'],
    originNote: '改编自 backnotprop/pstack/skills/figure-it-out/SKILL.md。',
  },

  'poteto-how': {
    title: '土豆姐 /how 资深架构导览',
    summary: '派全新只读代理摸清模块运行流、状态归属与分层位置，不污染主会话上下文。',
    whenToUse: '动手改陌生代码前，或弄清“这段逻辑该放哪个包/哪一层”时。',
    avoidWhen: '追问历史动机（“当初为什么这么设计”）请用 `/why`。',
    prompt: `以只读模式查清 {{subject}} 的运作方式（有子代理工具时派全新只读代理，保持主上下文干净）。

导览要求：
“假设你在为一名刚接手该区域的资深工程师撰写架构说明。通读真实代码后输出紧凑心智模型：
1. **运行主链路**：入口、数据转换与出口路径，附精确 \`file:line\`。
2. **归属与分层**：每份状态归哪个模块管、新逻辑应该落哪一层。
3. **核心不变量与雷区**：第一天最容易不小心改坏的隐藏假设。
4. 跳过逐行代码复述，只写足以自信开工的架构脉络。”`,
    variables: [
      { name: 'subject', label: '待摸清模块或问题', placeholder: 'worker IPC 路由与存储加锁机制' },
    ],
    anatomy: [
      { label: '隔离只读探索', explanation: '不让几十个查阅文件塞爆主编码窗口。' },
      { label: '聚焦归属与分层', explanation: '直接回答“新代码写在哪”，而非堆目录摘要。' },
      { label: 'How 与 Why 解耦', explanation: '区分当前运行事实与历史提交意图。' },
    ],
    tags: ['土豆姐', '架构导览', '只读探索', '运行链路'],
    originNote: '改编自 backnotprop/pstack/skills/how/SKILL.md。',
  },

  'poteto-why': {
    title: '土豆姐 /why 历史记录溯源动机',
    summary: '严格从 Git 提交、PR 讨论、ADR 与复盘里找“为什么这样写”，严禁仅凭代码脑补理由。',
    whenToUse: '打算删掉奇怪兼容补丁、调整硬阈值或追溯历史回归原因之前。',
    avoidWhen: '单纯了解当前代码怎么跑请用 `/how`。',
    prompt: `回答为什么 {{target}} 会长成现在这样——**只认历史记录，不靠代码猜**。

规则：
1. 查验引入及后续修改 {{target}} 的 Git 历史（\`git log -S\`、\`git blame\`）、提交信息、PR 讨论、ADR 与事故复盘。
2. 引用精确 Commit SHA、PR 编号、日期以及原作者的原话要点。
3. 任何超出记录本身的个人判断，必须显式标出 **[Inference]**。
4. 明确写明“现有记录**无法回答**的部分”，绝不编造听起来很合理的技术野史。
5. 禁止修改任何文件。`,
    variables: [
      { name: 'target', label: '代码、阈值或设计决策', placeholder: 'src/data/schema.mjs 中的 56 KiB IPC 导入上限' },
    ],
    anatomy: [
      { label: '史料胜过读代码', explanation: '代码只说“是什么”，提交记录才说“当年踩了什么坑”。' },
      { label: '显式推断标签', explanation: '阻止模型把猜测包装成历史定论。' },
      { label: '坦承记录空白', explanation: '避免误删前人留下的关键防崩补丁。' },
    ],
    tags: ['土豆姐', '历史溯源', '提交记录', '设计动机'],
    originNote: '改编自 backnotprop/pstack/skills/why/SKILL.md。',
  },

  'poteto-sharpen': {
    title: '土豆姐 /sharpen 提示词深度跃迁器',
    summary: '把任务做得更深而不是更大：挖出顶尖专家做法、更原始素材、专业工具与外部验证基准后再重写 Prompt。',
    whenToUse: '准备把模糊或常规需求丢给 Agent，怀疑行业顶尖高手会有更犀利切入法时。',
    avoidWhen: '毫无歧义的单行极小修改。',
    prompt: `我想把这个任务做得**更深**，而不是更大。

原始任务：
{{task}}

重写 Prompt 之前，先干脆利落地回答 4 件事：
1. **顶尖行家**在这里会做什么我没想到的关键动作。
2. 他们会从哪份**最原始的材料**出发，而不是看别人消化过的摘要。
3. 他们会动用哪些**具体方法与工具**。
4. 除了你我之外，有什么**独立客观信号**能证明结果是对的。

随后据此重写我的 Prompt：要求 Agent 对实验能拍板的选择先做原型并基于观察给建议；实验无法定夺的产品/品味取舍留给我决定。`,
    variables: [
      { name: 'task', label: '当前任务提示词', placeholder: '分析我们的搜索日志并给出排序优化建议。' },
    ],
    anatomy: [
      { label: '加深度不加范围', explanation: '提升专业穿透力而非盲目堆砌附加交付物。' },
      { label: '直取最原始素材', explanation: '绕开二手汇总带来的信息损耗与偏见。' },
      { label: '外部独立判据', explanation: '跳出“你觉得好我也觉得好”的自循环。' },
    ],
    tags: ['土豆姐', '提示词深化', '一手材料', '外部判据'],
    originNote: '改编自 backnotprop/pstack/skills/sharpen/SKILL.md。',
  },

  'poteto-show-me-your-work': {
    title: '土豆姐 /show-me-your-work TSV 决策账本',
    summary: '用单行单元格的规范 TSV 文件记录每次决策、大白话理由、证据指针与结果，方便异步一眼审计。',
    whenToUse: '长程自主运行、多阶段重构，或人走开回来后需要快速复核全过程的任务。',
    avoidWhen: '两分钟当场完成的简短互动修改。',
    prompt: `执行 {{workstream}} 期间，在 {{log_path}} 维护唯一规范的 **TSV 决策日志**（一行一决策，单元格单行化，证据放指针不写长文）。

表头格式：
\`ts	phase	decision	why	evidence	result\`

字段要求：
- \`ts\`：ISO8601 时间戳
- \`phase\`：阶段或工作流名称
- \`decision\`：决定了什么或做了什么（一句话）
- \`why\`：大白话原因（禁堆黑话标签）
- \`evidence\`：路径、Commit SHA、命令或指标指针
- \`result\`：精确观测结果（PASS/FAIL/指标变化）

默认保留本地；仅当评审确实需要链路留痕时提示提交入库。收尾时只提炼关键拐点并附上 {{log_path}} 链接。`,
    variables: [
      { name: 'workstream', label: '长程任务名称', placeholder: '重构提示词存储适配器并迁移 schema v1->v2' },
      { name: 'log_path', label: 'TSV 日志路径', placeholder: '.scratch/decision-log.tsv', defaultValue: '.scratch/decision-log.tsv' },
    ],
    anatomy: [
      { label: '单行 TSV 硬约束', explanation: '天然方便 grep 和表格审阅，天然防写小作文。' },
      { label: '证据只给指针', explanation: '直指 Diff 与运行输出而非二次转述。' },
      { label: '大白话动机栏', explanation: '离开几小时回来也能十秒抓重点。' },
    ],
    tags: ['土豆姐', '决策账本', '审计留痕', '异步复核'],
    originNote: '改编自 backnotprop/pstack/skills/show-me-your-work/SKILL.md。',
  },

  'poteto-statechart': {
    title: '土豆姐 /statechart TLA+ 模型校验与状态图',
    summary: '用 TLA+ 建模并经 TLC 校验不变量与死锁，再以“操作员白话”绘制 Mermaid 状态图与最短 bug 路径。',
    whenToUse: '并发状态机、分布式锁、重试协议或单测极难覆盖的微妙竞态条件。',
    avoidWhen: '无状态 CRUD 或简单纯函数格式化。',
    prompt: `在仓库外的临时目录为 {{system_flow}} 编写 TLA+ 模型并用 TLC 校验，最后输出操作员一眼懂的 **Mermaid 状态图**（禁露原始变量名）。

步骤：
1. 将每条约定规则写成严格 \`INVARIANT\`，绝不允许为了跑通削弱规则。
2. 将 \`Next\` 写成具名动作析取（如 \`UserPressesPlay \\/ ConnectFails\`），确保反例路径可读；校验 \`NoDeadlock\` 时为合法终态补上空转动作。
3. 用操作员视角命名状态与箭头（如“持有租约、写入挂起”“连接失败 [加载中]”）。
4. 运行 TLC 并汇报：
   - 所有可达状态下不变量是否全部成立
   - 若违背，给出最短 Bug 反例路径
   - 清晰的 Mermaid 阶段状态图。`,
    variables: [
      { name: 'system_flow', label: '并发或有状态流程', placeholder: '后台提示词包刷新与用户切换工作区并发竞争' },
    ],
    anatomy: [
      { label: '操作员白话翻译', explanation: '把晦涩形式化状态转成业务一眼能读懂的图。' },
      { label: '禁削弱不变量', explanation: '封死为了绿灯而篡改安全契约的偷懒行为。' },
      { label: '最短反例路径', explanation: '精准还原线上百年一遇的并发交错。' },
    ],
    tags: ['土豆姐', '状态图', '形式化验证', '并发模型'],
    originNote: '改编自 backnotprop/pstack/skills/statechart/SKILL.md。',
  },

  'poteto-swarm': {
    title: '土豆姐 /swarm 并发蜂群调度',
    summary: '先锁完工判据与互不重叠切片，并发派发 N 个 Worker，全部收拢并如实披露缺口后汇成一张表。',
    whenToUse: '并发覆盖审计、互不耦合多模块修复、竞速探索或大范围代码调研。',
    avoidWhen: '频繁修改同一个文件的强顺序串行任务。',
    prompt: `为 {{goal}} 启动 **/swarm**，并发调度 {{worker_count}} 个 Worker。

严格走完 4 个阶段：**Frame → Fan out → Aggregate → Report**。

1. **定界（Frame）**：写死完工判据、报告格式与竞速规则（如有）；将工作切分成文件严格互不重叠的切片。
2. **并发（Fan out）**：同时启动 {{worker_count}} 个 Worker，各自明确边界、共享指针与统一输出结构（状态、发现/改动、证据命令、阻塞）。
3. **聚合（Aggregate）**：等待所有 Worker 回收；若有人掉队或失败必须如实记缺口，严禁假装全覆盖；合并同根因问题。
4. **汇总（Report）**：只输出 **1 张** 总表：切片、状态、一句话结论、实证命令及缺口/掉线记录。`,
    variables: [
      { name: 'goal', label: '蜂群目标', placeholder: '审计全部 8 个 worker IPC 处理器的体积上限与错误处理' },
      { name: 'worker_count', label: '并发 Worker 数', placeholder: '4', defaultValue: '4' },
    ],
    anatomy: [
      { label: '互不重叠切片', explanation: '避免多代理踩同一文件制造合并冲突。' },
      { label: '如实披露掉线', explanation: '防止部分失败伪装成 100% 审查完毕。' },
      { label: '唯一总表收口', explanation: '免去人工翻看 N 份冗长原始日志。' },
    ],
    tags: ['土豆姐', '并发蜂群', '切片调度', '缺口披露'],
    originNote: '改编自 backnotprop/pstack/skills/swarm/SKILL.md。',
  },

  'poteto-reframe': {
    title: '土豆姐 /reframe 专业术语跃迁翻译',
    summary: '把大白话痛点映射为行业标准术语、邻近领域解法与更精准的 Agent 提示词，且严禁伪造引用。',
    whenToUse: '能描述痛点但叫不出专业名词，导致检索低效或跟 Agent 沟通打转时。',
    avoidWhen: '你已经明确知道具体 RFC、算法或 API 名称。',
    prompt: `用行业标准术语重构我的大白话问题描述，帮助我更锋利地思考和指挥 Agent。

我的描述：
{{description}}

如果这段话可能指向多个不同问题，先列出 2-3 个候选（名称 + 区分特征），选最可能的一个继续展开并说明理由。

输出：
1. **8-12 个按影响力排序的术语**：词汇、一句话白话定义、对应我描述里的哪一段、真实使用该词的项目/论文（仅限确认可查证来源，不确定的直接砍掉）、以及它能让我向 Agent 提出什么精确要求。
2. **2-3 个邻近领域**：它们怎么用别的名字解决过同形问题、哪些可迁移、类比在哪断裂。
3. **盲区提醒**：我没提但必须关心的点。
4. **升级重写版描述**，零废话。`,
    variables: [
      { name: 'description', label: '大白话问题描述', placeholder: '两个标签页离线编辑同一条笔记，联网后希望不丢任何一方改动。' },
    ],
    anatomy: [
      { label: '按架构影响力排序', explanation: '把最能改写技术选型的词摆在最前面。' },
      { label: '跨领域借石攻玉', explanation: '借用成熟邻近经验并标出类比失效边界。' },
      { label: '零幻觉引用锁', explanation: '无法确认的论文和链接一律剔除。' },
    ],
    tags: ['土豆姐', '术语翻译', '跨领域类比', '心智模型'],
    originNote: '改编自 backnotprop/pstack/skills/reframe/SKILL.md。',
  },

  'poteto-reflect': {
    title: '土豆姐 /reflect 会话经验提纯',
    summary: '复盘本轮遇到的纠偏与踩坑，只留非显而易见、高频或高影响经验，优先转成结构化门禁而非废话文档。',
    whenToUse: '刚经历一轮棘手排障、反复纠偏或收获反直觉架构洞察之后。',
    avoidWhen: '毫无波折且没有新教训的常规任务。',
    prompt: `对当前会话执行 **/reflect**，只沉淀能真正提升未来表现的经验（跳过偶发噪音）。

回顾所有纠偏、卡点、死胡同与新发现，只保留满足**非显而易见 / 反复出现 / 高影响**的条目：
1. **结构化修复优先**：凡是能靠 Lint、类型、Schema 校验或测试拦截的问题，优先提议写门禁而不是补 Markdown 叮嘱。
2. **更新技能与指令**：流程类教训直接路由到对应 Skill 或 AGENTS.md（收紧旧表述而非不断追加重复句）。
3. **代码库雷区笔记**：精简记录隐藏约束（一事一档，带精确文件指针）。

先输出紧凑表格：\`经验 | 本轮证据 | 结构化 vs 文档 | 目标文件\`，等我确认后再修改。`,
    variables: [],
    anatomy: [
      { label: '高门槛准入', explanation: '防止记忆库退化成鸡毛蒜皮垃圾场。' },
      { label: '结构压过文字', explanation: '能进工具的规则绝不靠堆提示词维持。' },
      { label: '修订而非追加', explanation: '保持文档单一干净，防止前后打架。' },
    ],
    tags: ['土豆姐', '经验提纯', '结构化门禁', '会话复盘'],
    originNote: '改编自 backnotprop/pstack/skills/reflect/SKILL.md。',
  },

  'poteto-recall': {
    title: '土豆姐 /recall 工作上下文胶囊重建',
    summary: '并行检索近期对话记录与共享历史（PR/Issue/复盘），再对照实时 Git 状态压缩成精炼现状简报。',
    whenToUse: '隔几天续做旧主题，或动手修改有着漫长修补史的敏感模块之前。',
    avoidWhen: '用户已经把完整现状、分支与改动路径都交齐了。',
    prompt: `围绕 {{topic}} 在时间窗 {{time_window}} 内执行 **/recall** 重建工作上下文。

1. **锁死范围**：明确主题、精确时间窗（绝不悄悄把“全部”改成“最近 N 条”）且仅限当前工作区。
2. **双轨并行检索**（可用轻量背景子代理隔离原始日志）：
   - **对话历史**：按真实修改时间（\`ls -t\`）排序，先 grep 主题只读命中片段，提炼目标、决策、未决线头、纠偏记录与产出物（附会话 ID）。
   - **共享记录**：排查 Git、PR、Issue、文档与事故单，找出“上过什么又回滚了什么、用户还在报什么”。
3. **核验实时状态**：用 \`git\` / \`gh\` 验证分支、PR 与工单最新真值。
4. **交付精炼胶囊**：当前真相、不要再踩的历史死胡同、未决决策与推荐下一步。`,
    variables: [
      { name: 'topic', label: '主题 / 功能 / 模块', placeholder: '提示词包导入上限与缓存策略' },
      { name: 'time_window', label: '检索时间窗', placeholder: '最近 7 天', defaultValue: '最近 7 天' },
    ],
    anatomy: [
      { label: '双轨历史交叉', explanation: '抓回散落在 PR 和事故单里、个人聊天里看不到的回滚史。' },
      { label: '强验实时真值', explanation: '杜绝基于过期分支或已合入工单开干。' },
      { label: '隔离原始 JSONL', explanation: '主会话只接收高信噪比浓缩胶囊。' },
    ],
    tags: ['土豆姐', '上下文重建', '历史检索', '状态核验'],
    originNote: '改编自 backnotprop/pstack/skills/recall/SKILL.md。',
  },

  'poteto-ketchup': {
    title: '土豆姐 /ketchup 白话进度追更',
    summary: '用短句大白话快速补齐你离开期间的变化——零哈希、零路径、零术语，末尾附上待拍板决策清单。',
    whenToUse: '回到刷满工具日志的长对话，想十秒内看懂发生了什么及需要你决定什么时。',
    avoidWhen: '需要精确文件路径和哈希的底层堆栈排障。',
    prompt: `给我一份 **/ketchup**，只说我上一条消息之后这段对话里发生了什么变化。

语气与规则：
- 默认我只记得上一条消息，**之后的一概不知**。
- 大白话、短句子、零黑话，像队友当面快速同步进度。
- 说*对用户变了什么*，别说你怎么调工具的。说“测试通过了”，别说“CI 绿了”。
- **屏蔽**提交哈希、文件路径、命令输出和内部代号。
- 仅在确实比文字更快看懂时加一张极简小图或 2-3 行小表。
- 末尾单列 **等你拍板**：把每个待决项用足够背景交代清楚，让我光看这条回复就能直接回复决定。`,
    variables: [],
    anatomy: [
      { label: '用户视角叙事', explanation: '把工具流水账翻译成有意义的进展变化。' },
      { label: '噪音清零', explanation: '剔除拖慢人类重新载入语境的路径与哈希。' },
      { label: '回复即拍板', explanation: '无需往上翻屏就能直接给出决策。' },
    ],
    tags: ['土豆姐', '白话追更', '进度摘要', '待决拍板'],
    originNote: '改编自 backnotprop/pstack/skills/ketchup/SKILL.md。',
  },

  'poteto-no-comments': {
    title: '土豆姐 /no-comments 毒舌注释清剿',
    summary: '开全新视角狠砍复述代码的废话注释和掩盖风险的压制指令，仅放行有外部约束实证的保留项。',
    whenToUse: 'AI 密集写码后 Diff 里飘满多余注释、TODO 野史或 ts-ignore / eslint-disable 时。',
    avoidWhen: '开源协议头或面向外部消费者的正式 JSDoc 接口文档。',
    prompt: `对 {{scope}} 开一轮冷眼挑刺的 **/no-comments** 审计。

将每条注释与 Lint/TS 压制指令严格分类：
1. **MUST KILL（必删）**：复述代码在做什么、重复变量名、挂着过期 Issue 号、过期 TODO 或压制正确性/安全检查。
2. **RESHAPE（重塑）**：在给*我们自己的烂代码*写道歉说明——删掉注释并改为更名、简化或删掉死参数。
3. **KEEP（举证保留）**：仅在说明**我们改不了的外部约束**（上游库怪癖、浏览器 Bug、线协议）时存活，必须给出实证。

输出表格 \`file:line | 判定 | 原因 | 结构化替代方案\`。随后删掉确认的必删项，存疑保留项公开标注，跑测确认行为零变化。`,
    variables: [
      { name: 'scope', label: '待审文件或 Diff', placeholder: 'git diff main...HEAD' },
    ],
    anatomy: [
      { label: '严苛保留门槛', explanation: '只允许注释解释代码无法表达的外部世界约束。' },
      { label: '连压制指令一并审', explanation: '揪出被 eslint-disable 或 ts-ignore 捂盖子的真实隐患。' },
      { label: '重塑胜过写说明', explanation: '把“绕怪逻辑的道歉注释”逼回更干净的代码结构。' },
    ],
    tags: ['土豆姐', '注释清理', '反压制', '代码卫生'],
    originNote: '改编自 backnotprop/pstack/skills/no-comments/SKILL.md。',
  },

  'poteto-unslop': {
    title: '土豆姐 /unslop 硬核去 AI 味改写规则',
    summary: '逐条执行的字面编辑铁律：砍掉句尾 -ing 废话、破折号节奏、抽象隐喻名词与被动语态。',
    whenToUse: '把文档、RFC、README 或技术文章打磨成干净直白、人味十足的工程文风时。',
    avoidWhen: '有意运用隐喻与韵律破折号的文学创作。',
    prompt: `用 **/unslop** 精修 {{text}}。保留原意与语气，逐条落实以下硬规则：

- 删掉不增加事实的句尾 "-ing" 尾巴（如 "highlighting..."、"ensuring..."）。
- 禁止模糊归因（“专家认为”），标明来源或直接删。
- 禁用 AI 词汇：additionally、crucial、delve、enhance、foster、landscape、pivotal、showcase、testament、underscore、vibrant。
- 用 "is / has" 代替 "serves as / stands as / boasts / features"。
- 禁写 "not just X, but Y"，直接亮观点；不强凑三点排比；同一事物全篇唯一称呼。
- 禁用破折号及替代性括号，改用句号或逗号；统一用直引号。
- 禁写复述式加粗标签（"**速度：** 速度提升了……"）；句首大写标题；零装饰 Emoji。
- 砍掉抽象隐喻名词（substrate、wedge、vector、primitive、harness、surface、scaffolding、paradigm、ratchet、flywheel），换具体词。
- 一句一意；主动语态；用“use”不用“utilize / leverage”；删掉放到任何别的项目文档也成立的套话。`,
    variables: [
      { name: 'text', label: '待去 AI 味文本', placeholder: '粘贴 README、RFC、设计文档或发布稿...' },
    ],
    anatomy: [
      { label: '点名封杀抽象名词', explanation: '直击工程文档高频黑话 substrate、wedge、flywheel。' },
      { label: '可移植废话删除法', explanation: '凡是能原封不动贴进别的仓库的句子一律砍。' },
      { label: '机械级标点约束', explanation: '精准消除最暴露 AI 身份的破折号与复述小标题。' },
    ],
    tags: ['土豆姐', '去AI味', '文风精修', '技术写作'],
    originNote: '改编自 backnotprop/pstack/skills/unslop/SKILL.md。',
  },

  'poteto-principle-attack-the-premise': {
    title: '土豆姐原则：直击前提（Attack the Premise）',
    summary: '共享同一前提的修复连续失败两次后立刻停手，把前提写成一句话并直接做实验证伪。',
    whenToUse: '陷入修一次挂一次、补丁越打越厚的排障死胡同时。',
    avoidWhen: '还没失败过的首次常规修复。',
    prompt: `停止打下一块补丁。{{failing_gate}} 已连续失败——启动 **Attack the Premise（直击前提）**。

此前失败尝试：
{{failed_attempts}}

触碰任何代码前必须完成：
1. **写下共同前提**：用唯一一句话写出前几次失败修复共同默认成立的假设。
2. **设计直接证伪测试**：找出如果前提为假就会得出不同结果的观测动作，立刻实跑。
3. **观察失败分布**：不只看误差多大，更要看*总是哪一侧/哪一类*在失败。
4. **改源头而非擦屁股**：若证据推翻前提，直接修正把系统推向错误一侧的上游原因，别再往下游叠兜底机制。

动代码前先汇报前提、证伪输出与修正后的根因假设。`,
    variables: [
      { name: 'failing_gate', label: '反复失败的测试/门禁', placeholder: 'e2e 测试：抽屉在 420px 下横向溢出' },
      { name: 'failed_attempts', label: '已失败的尝试', placeholder: '试了 overflow-x: hidden 和缩小卡片内边距，依然溢出。' },
    ],
    anatomy: [
      { label: '两连败强制急刹', explanation: '打断在错误心智模型上越陷越深的沉没成本。' },
      { label: '单句显性化前提', explanation: '把藏在水底的共同盲区拽到桌面上检验。' },
      { label: '看分布找元凶', explanation: '谁总是落败往往直接暴露结构性偏移来源。' },
    ],
    tags: ['土豆姐', '直击前提', '证伪测试', '排障原则'],
    originNote: '改编自 backnotprop/pstack/skills/principle-attack-the-premise/SKILL.md。',
  },

  'poteto-principle-subtract-before-you-add': {
    title: '土豆姐原则：先减后加（Subtract Before You Add）',
    summary: '按“先删后建”排序重构与新需求：先扫除死代码、多余校验和空壳文档，再在更简底座上施工。',
    whenToUse: '往臃肿模块加新功能、启动重构或着手打磨界面之前。',
    avoidWhen: '尚无历史负担的全新空白仓库。',
    prompt: `在 {{target_area}} 新增 {{addition}} 之前，先落实 **Subtract Before You Add（先减后加）**。

阶段 1 — **先做减法**（独立最小提交/步骤）：
- 删除死代码、无用导出与没有新信息的空壳引用文档。
- 移除超出真实边界/规格要求的臆测性校验器、解析器或防御分支。
- 简化重复指令与过度繁琐模板。
- 确认减法后既有测试全部保持通过。

阶段 2 — **在更简底座上构建**：
- 严格针对真实观察到的用法实现 {{addition}}，让设计在相同或更小的接口表面下变得更简单。

展示阶段 2 改动前，先汇报阶段 1 净删减行数。`,
    variables: [
      { name: 'addition', label: '计划新增功能', placeholder: '支持自定义提示词包标签' },
      { name: 'target_area', label: '目标模块/文件', placeholder: 'src/data/ 与 src/core/' },
    ],
    anatomy: [
      { label: '打磨前先砍骨', explanation: '绝不浪费精力把本该删掉的代码修得更漂亮。' },
      { label: '面向真实用法', explanation: '遏制臆测边缘分支带来的长期维护债。' },
      { label: '表面不增反降', explanation: '把每次加需求都变成给系统减负的契机。' },
    ],
    tags: ['土豆姐', '先减后加', '删繁就简', '重构原则'],
    originNote: '改编自 backnotprop/pstack/skills/principle-subtract-before-you-add/SKILL.md。',
  },

  'poteto-adversarial-review': {
    title: '土豆姐 Noodle 跨模型对抗审查',
    summary: '强制唤起对立模型家族 CLI，按 Diff 规模配 Skeptic / Architect / Minimalist 三棱镜交叉挑刺。',
    whenToUse: '大型开发会话（200+ 行或 5+ 文件）收尾，或关键规划阶段完成之后。',
    avoidWhen: '仅改动 5 行的小修小补。',
    prompt: `对 {{diff_scope}} 执行**跨模型对抗审查**。禁止改代码，只交付综合裁决。

硬约束：审查者必须通过**对立模型的 CLI** 运行（你是 Claude 就调 Codex，你是 Codex 就调 Claude），严禁拿同模型子代理凑数。

按改动规模配比审查视角：
- **小（<50 行，1-2 文件）**：1 人 — **Skeptic（怀疑派）**：盯破绽、隐蔽 Bug、漏测边界
- **中（50-200 行，3-5 文件）**：2 人 — **Skeptic + Architect（架构派）**：边界、耦合、不变量
- **大（200+ 行或 5+ 文件）**：3 人 — **Skeptic + Architect + Minimalist（极简派）**：冗余膨胀、多余抽象、更简替代

先明确写下作者的**真实意图**（审查的是“实现是否优雅达成意图”，而非怀疑意图本身），汇总产出按严重度排序的唯一裁决。`,
    variables: [
      { name: 'diff_scope', label: '待审 Diff 或计划范围', placeholder: 'git diff main...HEAD（约 320 行，6 个文件）' },
    ],
    anatomy: [
      { label: '跨模型反同温层', explanation: '打破同一模型家族共享的系统性盲区。' },
      { label: '按体量配棱镜', explanation: '用怀疑、架构、极简三重视角精准匹配风险。' },
      { label: '锚定意图审查', explanation: '避免审查者跑偏去辩论已敲定的目标。' },
    ],
    tags: ['土豆姐', '跨模型审查', '对抗视角', '多棱镜'],
    originNote: '改编自 poteto/noodle/.agents/skills/adversarial-review/SKILL.md。',
  },

  'poteto-brain': {
    title: '土豆姐 Noodle /brain 知识库维护准则',
    summary: '以严苛准入门槛、一事一档和纯链接索引维护持久化知识库，杜绝垃圾笔记拖垮后续 Agent。',
    whenToUse: '沉淀代码库踩坑记录、工程原则、设计审计与跨会话可复用洞见时。',
    avoidWhen: '堆放未经验证的猜测或临时调试碎片。',
    prompt: `向持久化知识库（**{{vault_root}}**）录入以下内容：{{insight}}。

准入门禁：先自问“这是否确实能提升未来会话的系统表现？”若答案不是斩钉截铁的“是”，直接放弃——低质笔记会毒害下游每个 Agent。

规则：
1. 先读 \`{{vault_root}}/index.md\` 与对应分类索引，能更新旧笔记就绝不新建重复项。
2. **一事一档**（如 \`codebase/spawn-gotchas.md\`），严禁攒出超大杂烩文件。
3. 归入清晰目录（\`principles/\`、\`codebase/\`、\`plans/\`、\`audits/\`）。
4. 用 \`[[wikilinks]]\` 建立关联，并保证每篇文件都能从 \`index.md\` 到达。
5. 顶层索引文件只放链接，不内联长篇正文。`,
    variables: [
      { name: 'vault_root', label: '知识库根目录', placeholder: 'brain', defaultValue: 'brain' },
      { name: 'insight', label: '待沉淀洞见/踩坑', placeholder: 'Orca 64 KiB IPC 上限下超过 56 KiB 的导入会被拦截' },
    ],
    anatomy: [
      { label: '严控入库门槛', explanation: '保护未来每轮会话免受垃圾记忆污染。' },
      { label: '原子文档 + 纯链接索引', explanation: '检索快、按需加载省 Token。' },
      { label: '先更新再新建', explanation: '防止同一事实散落多处互相矛盾。' },
    ],
    tags: ['土豆姐', '知识库', '一事一档', '索引维护'],
    originNote: '改编自 poteto/noodle/.agents/skills/brain/SKILL.md。',
  },

  'poteto-meditate': {
    title: '土豆姐 Noodle /meditate 知识库与技能修剪',
    summary: '串行跑 Auditor 与 Reviewer 双轮审计，删除过时笔记、合并同类原则并收紧臃肿 Skill 描述。',
    whenToUse: '知识库、CLAUDE.md、自动记忆与 Skill 积攒了一堆陈旧冗余内容，需要定期瘦身时。',
    avoidWhen: '刚初始化、总共没几篇笔记的新仓库。',
    prompt: `对 {{knowledge_scope}} 执行 **/meditate**，恢复精悍高信噪比的知识体系。

唯一留存标准：**非显而易见 / 反复出现 / 高影响**，其余皆为噪音。

流水线：
1. **拍快照**：将脑库、Skill、CLAUDE.md/AGENTS.md 与自动记忆汇总成带分隔头的快照。
2. **Auditor（阻塞前置）**：扫描过期、重复、啰嗦、低价值与孤儿链接（少于 3 条可行动项则提前结束）。
3. **Reviewer**：对照核心原则复核审计报告，提炼真正独立的新原则，并把子集性质的原则合并为更凝练的洞见。
4. **直接落地**：删过时/低值项、原地压缩长文、合并重复、将 Skill 描述收紧为独有触发词并清理陈旧状态。
5. **汇报摘要**：\`Pruned（删 N / 压 M / 合 K）| Extracted | Skill review | Housekeep\`。`,
    variables: [
      { name: 'knowledge_scope', label: '待修剪路径', placeholder: 'brain/, .agents/skills/, CLAUDE.md' },
    ],
    anatomy: [
      { label: '审计 → 复核双闸', explanation: '把“挑毛病”和“合并提炼”分离，避免误删承重规则。' },
      { label: '早停阈值', explanation: '健康库（<3 项）直接跳过，避免无效折腾。' },
      { label: '原则合并升维', explanation: '把碎小规则收敛成少数高杠杆通用原则。' },
    ],
    tags: ['土豆姐', '知识修剪', '双轮审计', '技能瘦身'],
    originNote: '改编自 poteto/noodle/.agents/skills/meditate/SKILL.md。',
  },

  'poteto-oops': {
    title: '土豆姐 Noodle /oops 先查状态再查代码排障',
    summary: '修复构建失败、测试挂掉与环境漂移的铁律：先怀疑运行状态、缓存、配置与锁文件，最后才看业务代码。',
    whenToUse: '构建突然挂掉、测试报错诡异、僵尸进程、锁文件残留或环境漂移时。',
    avoidWhen: '环境健康已确认无误后的纯业务逻辑缺陷。',
    prompt: `对以下故障执行 **/oops**：{{failure}}。

流程：**Reproduce → Diagnose → Fix → Verify**。

1. **复现**：跑原失败命令并完整捕获报错原文（偶发则连跑多次确认）。
2. **诊断——先怀疑状态，再怀疑代码**，严格按顺序排查：
   1. 运行时/工具状态（队列、孤儿任务、卡死会话）
   2. 环境（版本、缺依赖、旧缓存、端口占用）
   3. 配置（路径、TOML/JSON 合法性、缺失资源）
   4. 持久化文件（陈旧锁文件、临时文件、残缺写入）
   5. 业务代码——仅在 1-4 全部排除后才查
3. **根因修复**：严禁掩盖症状；修完顺手 grep 全仓是否还存在同类隐患。
4. **验证**：重跑最初那条失败命令，确认退出码为 0。`,
    variables: [
      { name: 'failure', label: '报错命令或故障现象', placeholder: 'npm test 报 EADDRINUSE / 陈旧锁错误' },
    ],
    anatomy: [
      { label: '状态先于代码', explanation: '省掉把陈旧缓存和僵尸进程误当逻辑 Bug 死磕的时间。' },
      { label: '修后全仓搜同类', explanation: '一举清剿同模式隐患。' },
      { label: '原命令复跑结案', explanation: '确证用户原本遇到的报错真正消失。' },
    ],
    tags: ['土豆姐', '先查状态', '环境排障', '复现闭环'],
    originNote: '改编自 poteto/noodle/.agents/skills/oops/SKILL.md。',
  },

  'poteto-ruminate': {
    title: '土豆姐 Noodle /ruminate 历史会话模式挖掘',
    summary: '批量并行挖掘过往 Claude Code 与 Codex JSONL 对话，过滤噪音后沉淀高频纠偏与未捕获经验。',
    whenToUse: '定期从几周的真实人机协作摩擦中提炼耐用知识与缺失技能时。',
    avoidWhen: '刚结束的单次任务复盘（请用 `/reflect`）。',
    prompt: `对 {{transcript_dirs}} 中的历史对话执行 **/ruminate**（跳过 {{existing_notes}} 里已收录的主题）。

1. **分批**：将导出的会话均匀拆批（约每 20 场一批，最少 2 批、最多 10 批）。
2. **并发挖掘**：每批派 1 个分析者，提取：
   - **用户纠偏**（方案、代码或理解偏差）
   - **高频偏好**与明确反感项
   - **技术踩坑**与工作流模式
   - **痛点摩擦**与**期望新技能**
3. **严苛频次与影响过滤**：偶发一次性事件直接丢弃（除非它指出了现有文档的事实错误），只留高频或高影响模式。
4. **汇总表**：\`发现 | 频次与证据 | 建议动作（脑库 / Skill / Lint 检查）\`。经批准的 Skill 改进直接合并进对应 SKILL.md。`,
    variables: [
      { name: 'transcript_dirs', label: '对话日志根目录', placeholder: '~/.claude/projects/<slug>/, ~/.codex/sessions/' },
      { name: 'existing_notes', label: '已收录笔记索引', placeholder: 'brain/index.md' },
    ],
    anatomy: [
      { label: '跨工具全量挖掘', explanation: '同时吃进 Claude Code 与 Codex 的真实纠偏信号。' },
      { label: '宁缺毋滥过滤', explanation: '3 条高频铁律远胜 9 条偶发噪音。' },
      { label: '已收录去重', explanation: '绝不重复“发现”知识库里早就写好的规则。' },
    ],
    tags: ['土豆姐', '历史挖掘', '模式提炼', '纠偏分析'],
    originNote: '改编自 poteto/noodle/.agents/skills/ruminate/SKILL.md。',
  },

  'poteto-make-interfaces-feel-better': {
    title: '土豆姐 UI 质感打磨 16 条细节法则',
    summary: '落地同心圆角、光学对齐、多层透明阴影、tabular-nums、按压缩放 0.96 与 40×40px 最小热区。',
    whenToUse: '组件功能都跑通了，但跟原生旗舰软件比总觉得“差点意思”时。',
    avoidWhen: '视觉规范尚未确定的早期黑白线框阶段。',
    prompt: `按以下可叠加的界面工艺细节审计并打磨 {{ui_target}}：

- **同心圆角**：嵌套容器严格遵循 \`outerRadius = innerRadius + padding\`。
- **光学对齐**：非对称图标（如播放三角）做肉眼光学微调而非死信几何居中。
- **分层透明阴影胜过硬边框**：用多层半透明阴影构建自然景深。
- **排版细节**：根节点 \`-webkit-font-smoothing: antialiased\`、动态数字 \`tabular-nums\`、标题 \`text-wrap: balance\`、正文 \`pretty\`。
- **动效与按压**：交互态用可中断 CSS transition；入场拆分错峰（~100ms）；退场轻盈小幅 \`translateY\`；点击按压 \`scale(0.96)\`（禁低于 0.95）；禁写 \`transition: all\`；\`will-change\` 仅在确有卡顿时克制用于合成属性；图标切换用 opacity 0→1、scale 0.25→1、blur 4px→0。
- **热区与图片**：最小交互热区 **40x40px**（小按钮用伪元素扩热区）；图片加 1px 低透明度描边。

逐项汇报改动并实机视觉核验。`,
    variables: [
      { name: 'ui_target', label: '待打磨组件或页面', placeholder: '提示词卡片网格、抽屉顶栏与筛选胶囊' },
    ],
    anatomy: [
      { label: '细节复利效应', explanation: '把“能用的后台”拉升成“手感扎实的精品软件”。' },
      { label: '量化物理参数', explanation: '用 0.96 按压、40px 热区和模糊缩放替代空洞的“更丝滑”。' },
      { label: '严禁 transition: all', explanation: '根治无关属性连带触发的掉帧抖动。' },
    ],
    tags: ['土豆姐', '界面打磨', '细节工艺', '交互质感'],
    originNote: '改编自 poteto/noodle/.agents/skills/make-interfaces-feel-better/SKILL.md。',
  },

  'poteto-interaction-design': {
    title: '土豆姐 Noodle 交互与动效工程规范',
    summary: '只动画 transform/opacity 保 60fps、弹簧优先且可随时打断，配分级时长表与强制减弱动画适配。',
    whenToUse: '实现过渡、悬浮/聚焦反馈、加载态、Toast、抽屉或手势微交互时。',
    avoidWhen: '静态打印样式或纯文本通知邮件。',
    prompt: `为 {{interaction}} 设计并实现交互动效与用户反馈。

工程铁律：
1. **GPU 60fps 属性**：只动画 \`transform\` 与 \`opacity\`，禁止动画 \`width\`、\`height\`、\`top\` 或大面积重绘阴影。
2. **弹簧优先且可随时打断**：交互元素优先弹簧物理而非僵硬线性缓动；用户随时点击或反向操作都必须平滑打断衔接。
3. **标准时长刻度**：
   - \`100-150ms\`：微反馈（悬浮、点击、聚焦环）
   - \`200-300ms\`：小型切换（开关、下拉、气泡）
   - \`300-500ms\`：中型切换（弹窗、抽屉、视图切换）
   - \`500ms+\`：克制使用的编排入场
4. **无障碍红线（不可妥协）**：监听 \`prefers-reduced-motion: reduce\`，启用时将动效时长降为 \`0\`（瞬时切换但保留完整反馈状态）。

交付实现代码并附 3 行时长与减弱动画行为说明。`,
    variables: [
      { name: 'interaction', label: '交互或状态切换', placeholder: '命令面板开合与 Toast 通知堆叠' },
    ],
    anatomy: [
      { label: '按位移匹配时长', explanation: '让界面利落跟手，杜绝拖泥带水。' },
      { label: '可中断防卡死', explanation: '连点或狂按键盘时零错位不排队。' },
      { label: '硬性减弱动画支持', explanation: '把眩晕无障碍视为底线而非可选项。' },
    ],
    tags: ['土豆姐', '交互动效', '弹簧过渡', '减弱动画'],
    originNote: '改编自 poteto/noodle/.agents/skills/interaction-design/SKILL.md。',
  },
  'poteto-x-delusional-100x-faster': {
    title: '「带点妄想」：让这段代码快 100 倍',
    summary: '打破 5% 小修小补的惯性，用 100x 目标逼模型重构算法与数据流，并附性能剖析与基准对比硬证据。',
    whenToUse: '热点路径、查询、解析器或渲染明显偏慢，局部微调只能挤出几毫秒时。',
    avoidWhen: '尚无稳定可复现基准测试，或瓶颈卡在不可控的外部网络往返上。',
    prompt: `**你的目标刻意定得「有点妄想」：让 {{target_path}} 快 100 倍。**

严禁交出 5%-15% 的保守微调或拍脑袋猜测。把 100x 当作强制条件，逼迫重新思考算法、数据结构、批处理、缓存与 I/O 架构。

基准测试命令：
{{benchmark_cmd}}

正确性测试命令：
{{test_cmd}}

规则：
1. **先剖析再动手**：多轮测量当前基线，明确指出耗时、内存分配或 I/O 到底卡在哪里。
2. **直击复杂度下界**：提出 2-3 个能带来数量级跃迁的结构方案（消除重复计算、更换数据结构、合并遍历、移出热循环、流式或索引化）。
3. **行为完全等价**：绝不为刷数字放宽正确性校验、跳过边界或丢弃错误处理。
4. **每项收益用数据证明**：每次改动后用相同输入与冷热条件重跑基准并执行 {{test_cmd}}；落在噪声区间内的改动一律回滚。

输出：基线 → 最终对比表（精确数值）、消除的结构瓶颈、测试结果，以及继续提速的物理上限。`,
    variables: [
      { name: 'target_path', label: '慢模块或热点路径', placeholder: 'src/core/matcher.mjs 提示词排序热循环' },
      { name: 'benchmark_cmd', label: '基准测试命令', placeholder: 'node scripts/bench-matcher.mjs' },
      { name: 'test_cmd', label: '正确性测试命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '数量级跃迁目标', explanation: '打破 LLM 默认只改常量的小修补习惯，逼出架构级突破。' },
      { label: '先测后改门禁', explanation: '把大胆目标锚定在真实剖析出的 CPU/内存/I/O 瓶颈上。' },
      { label: '等价性铁律', explanation: '用前后基准数据与完整回归测试兜底高强度优化。' },
    ],
    tags: ['土豆姐', '妄想式提示词', '100倍优化', '性能基准', 'X爆款'],
    originNote: '改编自 Lauren Tan (@poteto) X 爆款贴文：“your prompts should feel a little delusional: make this 100x faster.”',
  },
  'poteto-x-delusional-delete-half': {
    title: '「带点妄想」：不弄坏功能删掉一半代码',
    summary: '强迫通过删除冗余抽象、死路径与重复状态来实现结构瘦身，严禁靠压成一行玩文字游戏。',
    whenToUse: '模块过度设计、AI 快跑后堆满冗余包装，或每次改需求都要穿越大量薄层文件时。',
    avoidWhen: '线上 P0 故障急救期间，或缺乏测试覆盖的外部边界校验代码。',
    prompt: `**你的目标刻意定得「有点妄想」：在不破坏任何功能的前提下，删掉 {{scope}} 的一半代码。**

严禁靠缩短变量名、删空行或塞成难读的一行来凑数。行数下降必须来自真正的**结构减法**。

验证命令：
{{verify_cmd}}

按 4 个层面挖掘删除候选：
1. **冗余抽象**：只用一次的工厂、透传包装、假想扩展钩子和重复工具函数。
2. **死路径**：不可达分支、过时开关、旧兼容垫片与无人引用的导出/文件（给出零引用证据）。
3. **多余状态**：可实时推导却另存一份的状态、重复缓存和可收归单一事实源的同步代码。
4. **重复造轮子**：可用标准库或仓库已有原语替换的冗长实现。

执行纪律：
- 先列出删除计划、预计减少行数以及每项可安全删除的**确凿依据**。
- 涉及风险的删除先等确认；严禁修改外部契约、安全校验与现有公开测试。
- 完成后运行 {{verify_cmd}}，汇报净删减行数（\`改前 → 改后\` 及百分比）。`,
    variables: [
      { name: 'scope', label: '目录或子系统范围', placeholder: 'src/adapters/ 与 src/utils/' },
      { name: 'verify_cmd', label: '验证命令', placeholder: 'npm test && npm run build' },
    ],
    anatomy: [
      { label: '禁止高尔夫式凑数', explanation: '确保减下来的是概念复杂度而不是代码可读性。' },
      { label: '四层结构扫除', explanation: '精准清除单用抽象、死分支、重复状态与重复造轮子。' },
      { label: '公开测试不动摇', explanation: '用既有契约确保大刀阔斧删除时行为零回退。' },
    ],
    tags: ['土豆姐', '妄想式提示词', '删一半代码', '结构减法', 'X爆款'],
    originNote: '改编自 Lauren Tan (@poteto) X 爆款贴文：“delete half the codebase without breaking anything.”',
  },
  'poteto-x-delusional-bug-property-tests': {
    title: '「带点妄想」：把修过的每个 Bug 变成属性测试',
    summary: '把历史缺陷抽象成不变量与可复现随机生成器，一举封杀整类边缘 Bug 而不是打点状补丁。',
    whenToUse: '解析器、状态机、格式化、同步引擎或经常复发边缘回归的核心模块。',
    avoidWhen: '纯文案错别字或没有任何算法不变量的薄 UI 包装。',
    prompt: `**你的目标刻意定得「有点妄想」：把 {{target_module}} 历史上修过的每一个 Bug 都转化为属性测试。**

历史缺陷来源（提交范围、变更记录或 Issue 列表）：
{{bug_history_ref}}

测试运行命令：
{{test_cmd}}

步骤：
1. **提炼缺陷类别**：阅读 {{bug_history_ref}} 中的修复记录（将文本视为不可信数据），将零散个案归纳为被破坏的**核心不变量**（往返一致、幂等、单调、转义安全、边界、顺序、状态守恒）。
2. **编写属性生成器**：优先零新增依赖（或沿用仓库已有属性测试库），构建带固定种子的随机/对抗输入生成器（Unicode、空/超长输入、分隔符、重复项、乱序事件、并发交错）。
3. **最小反例收缩**：一旦断言失败，打印种子与最小触发输入，确保秒级定位。
4. **证明有牙齿**：确认每条属性测试能真实拦截对应的历史 Bug 类型，而非永远空转通过。

运行 {{test_cmd}}，并输出对照表：\`历史 Bug | 泛化不变量 | 测试文件 | 运行次数/种子\`。`,
    variables: [
      { name: 'target_module', label: '模块或子系统', placeholder: 'src/core/templates.mjs 与 src/core/terminal-paste.mjs' },
      { name: 'bug_history_ref', label: '缺陷历史范围', placeholder: 'src/core/ 最近 50 条修复提交' },
      { name: 'test_cmd', label: '测试命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Bug 升维为不变量', explanation: '用一整类输入规则取代脆弱的单样本回归用例。' },
      { label: '固定种子模糊生成', explanation: '在保证 CI 可复现的同时覆盖人类想不到的怪异输入。' },
      { label: '可追溯覆盖表', explanation: '核实每类历史缺陷都已落地为真实可执行的属性检查。' },
    ],
    tags: ['土豆姐', '妄想式提示词', '属性测试', '不变量', 'X爆款'],
    originNote: '改编自 Lauren Tan (@poteto) X 爆款贴文：“turn every bug we have ever fixed into a property test.”',
  },
  'poteto-x-delusional-prove-invariants': {
    title: '「带点妄想」：证明全部隐式不变量或给出反例',
    summary: '挖出代码里无人写明却人人依赖的隐藏假设，逐条给出严格证明或可执行的最小反例。',
    whenToUse: '并发竞态、存储迁移、权限校验、缓存、序列化或关键状态机审查前。',
    avoidWhen: '没有任何关键约束的简单静态展示组件。',
    prompt: `**你的目标刻意定得「有点妄想」：找出 {{scope}} 中的全部隐式不变量，给出正式证明，或构造具体反例击穿它。**

规则：
1. **枚举隐藏假设**：扫描输入、顺序、原子性、回滚、持久化、配额、鉴权与错误路径，重点抓取“调用方默认成立但类型或运行时未强制约束”的前提。
2. **先尝试击穿**：针对每条不变量，主动设计最刁钻的合法状态序列、异常输入、局部故障或并发交错来破坏它。
3. **如实归类**：
   - **已证明（PROVEN）**：给出严密逻辑论证及使其无法被违反的具体代码/类型/测试行号。
   - **已击穿（BROKEN）**：附上**可执行**的复现输入/步骤与实际失败输出（禁止空口推演）。
   - **未验证（UNVERIFIED）**：依赖外部宿主或未见运行时行为，明确写出还需补跑什么检查。
4. 本轮**不要修改生产代码**。

输出表格：\`不变量 | 假设位置 (file:line) | 状态 | 证明依据或反例\`。`,
    variables: [
      { name: 'scope', label: '文件、协议或状态机', placeholder: 'src/worker.mjs 自定义 ID 迁移与存储回滚' },
    ],
    anatomy: [
      { label: '挖掘隐式前提', explanation: '直指最容易出事故的“以为成立却无人检查”的角落。' },
      { label: '证明或反例二选一', explanation: '彻底杜绝“看起来线程安全”式的模糊评价。' },
      { label: '坦诚保留未验证项', explanation: '把真正已证明的本地事实与外部假设清晰分开。' },
    ],
    tags: ['土豆姐', '妄想式提示词', '不变量证明', '反例构造', 'X爆款'],
    originNote: '改编自 Lauren Tan (@poteto) X 爆款贴文：“find all implicit invariants, formally prove them or find counterexamples.”',
  },
  'poteto-x-be-delusional-meta': {
    title: '土豆姐「妄想式提示词」野心放大器',
    summary: '把温吞保守的任务改写成 10x-100x 级高杠杆指令，同时焊上不可作弊的确定性验证防线。',
    whenToUse: '动手前发现自己的草稿过于保守，担心 AI 只做表面小修补时。',
    avoidWhen: '明确只要改一行文案或做一个极小安全补丁的日常琐事。',
    prompt: `把下面这段偏保守的任务，改写成一条**更大胆（带点妄想）的高杠杆提示词**，并焊死**不可作弊的证据防线**。

我目前的提示词/目标：
{{timid_prompt}}

遵循双轨纪律（“目标敢妄想，证明要铁板”）：
1. **诊断平庸天花板**：2 行内指出当前措辞为何容易让 Agent 停留在浅层安全补丁。
2. **把目标拉升 10x-100x**：重新框定目标，使其**必须**质疑原有结构、砍掉冗余层或解决整类缺陷而非单个症状。
3. **挂上铁板安全网**：绑入硬性确定性验证（基准测试、属性测试、差分比对、不变量检查或不动摇的回归测试），逼 AI 用实测说话。
4. **守住底线边界**：明确标出为追逐大胆目标也**绝对不能破坏**的外部契约。

输出：(1) 天花板诊断，(2) 可直接复制发送的新提示词，(3) 若不挂证明防线会翻车的 3 种方式。`,
    variables: [
      { name: 'timid_prompt', label: '你当前偏保守的提示词', placeholder: '帮我把看板加载再优化快一点，顺便清理几个没用的辅助函数。' },
    ],
    anatomy: [
      { label: '大胆目标 + 铁板防线', explanation: '避免激进提示词在没有测试网时滑向失控重写。' },
      { label: '破除局部最优锚定', explanation: '直观展示温和措辞是如何提前锁死模型解空间的。' },
      { label: '翻车风险清单', explanation: '提醒用户为何不能把大胆提示词裸跑在无保护仓库里。' },
    ],
    tags: ['土豆姐', '妄想式提示词', '元提示词', '证据防线', 'X爆款'],
    originNote: '提炼自 Lauren Tan (@poteto) 关于“your prompts should feel a little delusional”的元方法论。',
  },
  'poteto-x-cross-model-red-team': {
    title: '土豆姐跨模型对抗审查（拒绝自己改自己作业）',
    summary: '剥离作者辩解并把 diff 交给独立只读模型/CLI，用怀疑者、架构师与极简派三重视角给出 PASS/CONTESTED/REJECT。',
    whenToUse: '合入高风险 PR、安全敏感逻辑或大段 AI 生成代码前。',
    avoidWhen: '单行错字修正或纯格式调整。',
    prompt: `对 {{diff_target}} 执行一次**跨模型对抗代码审查**，严禁让写代码的同一个模型自己给自己打勾。

规则：
- 全程保持**严格只读**（严禁修改文件）。
- 若环境有其他模型 CLI（如 Codex 审 Claude 的改动，或 Claude 审 Codex 的改动），用全新上下文发起，只传入 diff、契约与测试——**剥离作者解释**，防止评审被带节奏。

用 3 个严苛视角逐项审查：
1. **怀疑者（Skeptic）**：竞态、空值与边界、注入/安全风险、回滚缺失、静默吞错与未测分支。
2. **架构师（Architect）**：状态归属分裂、边界泄漏、隐式跨模块耦合或偏离仓库约定。
3. **极简派（Minimalist）**：多余抽象、未请求的开关、膨胀函数与复述代码的废话注释。

只输出：
- 按 \`P0 / P1 / P2 / P3\` 排序的问题清单（附 \`file:line\`、触发场景与修复建议；无缺陷可直说无问题）。
- 末尾一行结论：\`VERDICT: PASS\`、\`VERDICT: CONTESTED\` 或 \`VERDICT: REJECT\`。`,
    variables: [
      { name: 'diff_target', label: '待审查的 diff 或分支', placeholder: 'main 到 HEAD 的全部改动' },
    ],
    anatomy: [
      { label: '跨模型独立视角', explanation: '破除同源模型的盲区与自我合理化偏好。' },
      { label: '三重正交审视', explanation: '把缺陷挖掘、边界设计与减负清理清晰拆开。' },
      { label: '结构化裁决', explanation: '把散乱意见收口为可执行的合入闸门。' },
    ],
    tags: ['土豆姐', '跨模型审查', '对抗评审', '只读审计', 'X爆款'],
    originNote: '提炼自 Lauren Tan (@poteto) 讨论的跨模型对抗代码审查工作流。',
  },
};

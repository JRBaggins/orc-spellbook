// Simplified Chinese localization overlays for retro-reflection (40 entries).
// Exact 1:1 ID and {{variable}} parity with ../retro-reflection.mjs.

export const RETRO_REFLECTION_ZH = {
  // =========================================================================
  // Daniel Miessler / Fabric Retrospective Patterns (16)
  // =========================================================================
  'retro-fabric-analyze-mistakes': {
    title: '历史误判模式映射器',
    summary: '提取过去判断失误背后的思维习惯，直接映射到当前预测与计划上，提示校准盲区与降权幅度。',
    whenToUse: '手里攒有一批历史踩坑或误判记录，准备拍板新战略、排期或下注之前。',
    avoidWhen: '纯事实检索，或没有历史判断记录的单次语法修复。',
    prompt: `分析我过往误判背后的思维模式，并将其映射到我当前的信念或预测上。

曾经判断错误的记录：
{{past_mistakes}}

待压测的当前信念、计划或预测：
{{current_beliefs}}

对比重点是底层的思考习惯，而不只是表面事实。例如：“你过去多次低估跨系统集成摩擦；当前上线排期重复了这一模式，建议把置信度下调 25%。”

仅输出 Markdown，包含以下 3 个章节：
## PAST MISTAKEN THOUGHT PATTERNS（过往错误思维模式）
每条约 15 个词/等长短句，点明历史记录里暴露出的重复认知偏差或分析漏洞。

## POSSIBLE CURRENT ERRORS（当前可能的失误）
每条约等长短句，指出哪些相同思维习惯可能正在扭曲我当前的判断。

## RECOMMENDATIONS（校准建议）
每条给出具体的概率调整、护栏动作或证伪检查项。

要求：
- 每条列表项用不同的开头词，避免句式雷同。
- 不要输出警告、开场白或收尾废话。`,
    variables: [
      { name: 'past_mistakes', label: '过往误判记录', placeholder: '预计 Q2 迁移 3 周完成，实际因旧鉴权依赖拖到 9 周……' },
      { name: 'current_beliefs', label: '当前预测 / 信念', placeholder: '计费重写 4 周内零停机上线。' },
    ],
    anatomy: [
      { label: '重思维轻事实', explanation: '瞄准可重复复发的推理漏洞，而非流于事后找借口。' },
      { label: '历史到当下映射', explanation: '把过去的校准误差直接投射到正在推进的新承诺。' },
      { label: '首词去重约束', explanation: '迫使每条诊断具体且角度多样，避免模板水话。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/analyze_mistakes/system.md，commit 6a95da8）。',
    tags: ['复盘', '反思', '认知偏差', '盲区'],
  },
  'retro-fabric-analyze-incident': {
    title: '安全故障与入侵报告结构化提取',
    summary: '从安全事件报告中零脑补提取攻击向量、CVE、MITRE ATT&CK 战术、根因、修复计划与教训沉淀。',
    whenToUse: '事后复盘安全入侵事件、读取安全通告或整理威胁情报档案时。',
    avoidWhen: '尚无源报告，仍处于线上事故紧急止血阶段。',
    prompt: `基于下方安全事件报告提取严谨、精炼的结构化档案。仅允许引用原文明确给出的事实；缺失字段统一标注“Not stated”，严禁推断补全。

事件报告原文：
{{incident_report}}

严格按以下 Markdown 结构输出：
- **Attack Date（攻击日期）**：YYYY-MM-DD（或 Not stated）
- **Summary（一句话概述）**：用一句话概括事件。
- **Key Details（关键细节）**：
  - 攻击类型 / 受影响组件
  - 攻击者信息：名称/组织；来源地（若原文提及）
  - 目标信息：名称；国家/地区；规模；行业
  - 事件明细：CVE 列表；受影响账号数；业务影响；一句话影响说明；Root Cause（根因）
- **Analysis & Recommendations（分析与建议）**：
  - MITRE ATT&CK 战术/技术编号（如 T1566、T1486）
  - 推荐检测或验证测试（如 Atomic Red Team 编号）
  - 修复措施：一句话总结 + 编号分步执行计划
  - 经验教训：紧扣报告的预防性复盘结论。`,
    variables: [
      { name: 'incident_report', label: '安全事件报告', placeholder: '粘贴安全公告、入侵事后复盘备忘录或情报摘要……' },
    ],
    anatomy: [
      { label: '零推断锚定', explanation: '防止模型编造攻击归因、CVE 编号或泄露数量。' },
      { label: 'ATT&CK 验证挂钩', explanation: '将复盘阅读直接转化为可落地的检测与演练测试。' },
      { label: '统一档案结构', explanation: '便于多起安全事件横向对比与长期归档。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/analyze_incident/system.md，commit 6a95da8）。',
    tags: ['故障复盘', '安全分析', '根因分析', '事后复盘'],
  },
  'retro-fabric-year-in-review': {
    title: '年度成果与未竟缺口复盘',
    summary: '基于个人背景文档浓缩 8 条年度硬核成果，并用 ASCII 图直观对照“已完成 vs 被搁置”。',
    whenToUse: '结合年度笔记、日记或 TELOS 个人上下文文件做年终/年中复盘。',
    avoidWhen: '没有任何周期记录或产出物可供核对。',
    prompt: `通读下方个人上下文文档与复盘焦点，把目标、项目与真实产出直接关联起来。

个人上下文 / TELOS 文件：
{{telos_context}}

本次复盘重点或问题：
{{review_focus}}

仅输出纯 Markdown（不要加粗、斜体或多余解释）：
1. 写恰好 8 条简洁要点，概括今年确实达成并落地的具体成果。
2. 结尾附一张紧凑的 ASCII 字符画，直观对照“投入且完成的工作”与“搁置、未竟或忽略的目标”。

每条结论必须严格基于输入文档；缺少指标或完成状态时如实标注，禁止脑补进展。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 年度记录', placeholder: '粘贴年度目标、项目清单、已上线里程碑与半途而废的尝试……' },
      { name: 'review_focus', label: '复盘焦点', placeholder: '评估工程影响力、健康习惯与副业闭环完成度。' },
    ],
    anatomy: [
      { label: '定额 8 条浓缩', explanation: '逼出高信号密度，删掉流水账式年终感言。' },
      { label: '完成 vs 搁置图', explanation: '用可视化暴露注意力漏损，不只自我陶醉于高光。' },
      { label: '纯文本可移植', explanation: '直接贴进日记库、年报或终端笔记即可留档。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_year_in_review/system.md，commit 6a95da8）。',
    tags: ['年度复盘', '复盘', '反思', '目标管理'],
  },
  'retro-fabric-find-blindspots': {
    title: '个人上下文思维盲区探测器',
    summary: '对照你的目标、日记与当前困惑，直指 8 个隐藏在认知框架与心智模型中的结构性盲区。',
    whenToUse: '同一类问题反复卡住，或怀疑自己的长期规划藏着未检视假设时。',
    avoidWhen: '只需要按既定方案一步步写代码的执行指令。',
    prompt: `深度分析下方个人上下文文件与我的具体问题，挖出我思考中的结构性盲区。

个人上下文 / TELOS 文件：
{{telos_context}}

需要审视的问题或处境：
{{question}}

重点寻找我的框架、激励机制或心智模型中的缺陷——那些会让我持续暴露在可避免风险、停滞或误判之下的隐蔽漏洞。

输出要求：
- 仅返回恰好 8 条简洁列表项，纯 Markdown，禁止加粗、斜体、标题或开场白。
- 每条必须指出原文中的具体张力或缺失点，拒绝放之四海皆准的心灵鸡汤。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 背景笔记', placeholder: '粘贴使命、目标、在推进项目、难点与近期日记……' },
      { name: 'question', label: '待审视问题', placeholder: '为什么我总在起新工具，却迟迟不发布一个真正面向付费用户的产品？' },
    ],
    anatomy: [
      { label: '跨文档张力扫描', explanation: '对比口头使命、日常行为与当下困惑间的割裂。' },
      { label: '模型层级批判', explanation: '直击错误认知框架，而不是纠结琐碎待办技巧。' },
      { label: '定量 8 条护栏', explanation: '压制冗长说教，让每条盲区都能刺中要害。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_find_blindspots/system.md，commit 6a95da8）。',
    tags: ['盲区', '反思', '复盘', '心智模型'],
  },
  'retro-fabric-neglected-goals': {
    title: '被冷落目标与偏航检测器',
    summary: '比对口头优先级与近期真实日志，揪出 5 个悄无声息积灰的关键目标或项目。',
    whenToUse: '月复盘或季度复盘时，感觉天天很忙却把长期大事挤出了日程。',
    avoidWhen: '只有一个极短的迭代待办列表，没有长期目标档案。',
    prompt: `对照下方个人上下文文档与近期活动窗口，检测“口头优先级”和“实际投入”之间的漂移。

个人上下文 / TELOS 文件：
{{telos_context}}

复盘时间窗口：
{{time_window}}

输出要求：
- 仅输出纯 Markdown 的恰好 5 条要点。
- 每条必须点明一个近期几乎没有推进的具体目标或项目，并引用日志中可见的缺失证据。
- 禁止加粗、斜体、标题、开头或结尾废话。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 目标与日志', placeholder: '粘贴宣称的目标、项目列表和最近几周的周记……' },
      { name: 'time_window', label: '复盘时间窗口', placeholder: '过去 60 天的工作与个人日志' },
    ],
    anatomy: [
      { label: '真实行为测谎', explanation: '以日志足迹衡量优先级，而不是相信主观打算。' },
      { label: '精选前 5 缺口', explanation: '聚焦最痛的遗漏项，逼你决定重启还是彻底砍掉。' },
      { label: '证据锚定缺席', explanation: '基于真实记录指出空白，避免无端制造焦虑。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_find_neglected_goals/system.md，commit 6a95da8）。',
    tags: ['月复盘', '目标偏航', '复盘', '盲区'],
  },
  'retro-fabric-challenge-handling': {
    title: '核心挑战应对诚实审计',
    summary: '毫不留情检查你是在真正啃下既定难题，还是只在日记里反复写感想逃避硬骨头。',
    whenToUse: '季度中段或个人反思时，发现同样几个障碍一遍遍卷土重来。',
    avoidWhen: '此刻只需要情感安抚，不适合直白问责。',
    prompt: `精读下方个人上下文文档与日记片段，诚实评估我应对既定挑战的实际质量。

个人上下文 / TELOS 文件：
{{telos_context}}

聚焦挑战：
{{challenge_focus}}

凡是我回避硬工作、只治标不治本，或让悬而未决的问题持续污染日记与决策的地方，请直接点名拆穿；只有看到明确具体行动时才给予肯定。

输出要求：
- 仅输出纯 Markdown 恰好 8 条要点，禁止加粗、斜体、标题或开场白。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 日记记录', placeholder: '粘贴核心挑战列表、行动记录与近期日记……' },
      { name: 'challenge_focus', label: '聚焦挑战', placeholder: '下放核心架构评审权，减少被动响应 Slack 耗时。' },
    ],
    anatomy: [
      { label: '反表演式反思', explanation: '把“写下来分析过”和“真的动了手”硬分开。' },
      { label: '次生拖累追踪', explanation: '从日记里识别未解决难题带来的连锁内耗。' },
      { label: '奖惩对称原则', explanation: '有证据的努力给肯定，空洞借口绝不放过。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_analyze_challenge_handling/system.md，commit 6a95da8）。',
    tags: ['反思', '复盘', '自我问责', '盲区'],
  },
  'retro-fabric-dunning-kruger': {
    title: '达克效应双向校准诊断',
    summary: '同时审计“过度自信的短板”与“被低估的长板”，揭示影响决策质量的元认知偏差。',
    whenToUse: '岗位跃迁、年度自评，或跨入自己可能误判能力边界的新领域之前。',
    avoidWhen: '已有客观自动化通过/失败标准的短小技术清单。',
    prompt: `以达克效应（Dunning-Kruger）视角审查下方上下文文档与关注领域，对比“主观自我感觉”与“可观测真实能力证据”。

个人上下文 / TELOS 文件：
{{telos_context}}

重点审视的技能领域或问题：
{{focus_area}}

仅输出基础 Markdown（无加粗、斜体或废话），严格包含以下 5 节：
## OVERESTIMATION OF COMPETENCE（能力高估区）
10 条要点，指出知识薄弱却可能产生过度自信的领域。

## UNDERESTIMATION OF COMPETENCE（能力低估区）
10 条要点，指出你低估的真实优势，它们正让你犹豫或错失杠杆。

## METACOGNITIVE SKILLS（元认知缺口）
简短要点，暴露你难以准确评估自身表现、感知与现实脱节的环节。

## IMPACT ON DECISION MAKING（对决策的冲击）
简短要点，把膨胀或萎缩的自评直接关联到具体的糟糕选择。

## CLOSING SUMMARY（建设性收尾）
给出不鸡汤、有抓手的总结及 5 步校准行动，优先补齐最关键的 5 个差距。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 自评记录', placeholder: '粘贴技能清单、历史结果、他人反馈与近期下注……' },
      { name: 'focus_area', label: '待检视领域', placeholder: '从 Staff 工程师转型为技术创始负责人。' },
    ],
    anatomy: [
      { label: '双向偏差扫描', explanation: '既查盲目自信，也查自我矮化导致的机会流失。' },
      { label: '元认知剥离层', explanation: '把“专业能力”与“评估自己能力的能力”拆开看。' },
      { label: '决策后果锚定', explanation: '把抽象心理学名词落回真实踩过的决策坑。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_check_dunning_kruger/system.md，commit 6a95da8）。',
    tags: ['元认知', '认知偏差', '盲区', '深度反思'],
  },
  'retro-fabric-red-team-thinking': {
    title: '个人心智模型红队攻击',
    summary: '把红队视角对准自己日记里的思维框架与核心假设，挑出 4 个最致命漏洞并配对修复方案。',
    whenToUse: '锁定年度战略、职业押注或重要世界观论点前的硬核压测。',
    avoidWhen: '尚处发散期的早期脑暴，过早攻击会扼杀灵感。',
    prompt: `充当公正但犀利的红队审查官，直接攻击下方上下文文件里反复出现的思维模型、认知框架与默认假设。

个人上下文 / TELOS 文件：
{{telos_context}}

待红队攻击的论点或计划：
{{thesis}}

仅输出纯 Markdown（无加粗、斜体或铺垫）：
1. 写恰好 4 条要点，直击我思考框架与日记惯性中最可能崩盘的 4 个承重假设。
2. 紧随其后给出具体改进建议清单，说明如何修补或用小实验验证上述弱点。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 日记摘录', placeholder: '粘贴核心信念、日记观察与重复原则……' },
      { name: 'thesis', label: '核心论点或计划', placeholder: '前期只签企业年度大单，暂不做自助注册版本。' },
    ],
    anatomy: [
      { label: '攻击真实日记惯性', explanation: '瞄准你自己文本里反复出现的模式，而非虚构稻草人。' },
      { label: '四发精准点射', explanation: '逼迫聚焦爆炸半径最大的前 4 个致命缺陷。' },
      { label: '攻击配修复', explanation: '把刺耳批评直接转化为可证伪的修正动作。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_red_team_thinking/system.md，commit 6a95da8）。',
    tags: ['红队审查', '心智模型', '盲区', '复盘'],
  },
  'retro-fabric-threat-model-plans': {
    title: '人生与路线图计划威胁建模',
    summary: '像安全架构师审查系统一样给你的长期计划做威胁建模，拆出 8 条失效路径与加固对策。',
    whenToUse: '重大职业转型、辞职创业、长假规划或多季度路线图启动之前。',
    avoidWhen: '低风险的日常周待办整理。',
    prompt: `像安全架构师评审核心系统一样，对下方个人或战略计划执行严谨的威胁建模。

个人上下文 / TELOS 文件：
{{telos_context}}

待建模计划：
{{plan}}

重点覆盖单点故障、时间精力枯竭、关键依赖变动、市场/健康冲击，以及笔记里显露出的自我消耗模式。

仅输出纯 Markdown（无加粗、斜体或废话）：
1. 写恰好 8 条要点，逐一说明最高危威胁及其如何击穿整份计划。
2. 附上简明务实的缓解措施清单，给出真正能加固计划的护栏。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 现实约束', placeholder: '粘贴资金跑道、家庭责任、技能边界与精力上限……' },
      { name: 'plan', label: '人生或路线图计划', placeholder: 'Q2 离职，带着 12 个月存款全职做开发者工具 SaaS。' },
    ],
    anatomy: [
      { label: '安全思维跨界复用', explanation: '用失效路径和爆炸半径取代模糊焦虑。' },
      { label: '现实约束锚定', explanation: '紧扣真实资金跑道、技能与依赖分析风险。' },
      { label: '加固闭环收尾', explanation: '以可落地的防线结束，而非停留在吓唬自己。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_threat_model_plans/system.md，commit 6a95da8）。',
    tags: ['威胁建模', '事前验尸', '规划', '风险复盘'],
  },
  'retro-fabric-check-metrics': {
    title: '个人 KPI 与指标脉搏巡检',
    summary: '逐项检查声明的 KPI/指标最近究竟是改善、持平、下滑还是根本没测，一眼揪出虚荣指标。',
    whenToUse: '周复盘或月复盘时核对习惯追踪表、关键结果（KR）与个人量化指标。',
    avoidWhen: '尚未设定任何可量化目标的纯定性发散讨论。',
    prompt: `巡检下方上下文里记录的全部指标或 KPI，诚实评估它们近期是否真正得到改善。

个人上下文 / TELOS 文件：
{{telos_context}}

复盘周期：
{{period}}

仅输出纯 Markdown 列表（无加粗、斜体、开场白或结语）：
- 对每一项指标汇报：最近一次有证据的状态、趋势方向（改善 / 持平 / 下滑 / 未测量），以及日志显示的核心驱动或缺失。
- 标出与核心使命脱节的虚荣指标或长期断更的目标。
- 严禁编造缺失数字；没有记录一律明写“未测量”。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 指标日志', placeholder: '粘贴 KPI 定义、基准值与近期每周打卡记录……' },
      { name: 'period', label: '复盘周期', placeholder: '最近 4 周' },
    ],
    anatomy: [
      { label: '看趋势不看快照', explanation: '聚焦变化方向与速度，避免静态达标幻觉。' },
      { label: '未测量诚实标记', explanation: '暴露早已断更的盲测指标，打破虚假安全感。' },
      { label: '虚荣指标过滤器', explanation: '剥离看似热闹却无助于真实结果的伪指标。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_check_metrics/system.md，commit 6a95da8）。',
    tags: ['指标复盘', '周复盘', '月复盘', '目标校准'],
  },
  'retro-fabric-negative-thinking': {
    title: '消极思维识别与硬核鼓励',
    summary: '从日记里揪出 4 个自我挫败的消极念头循环，并用不灌鸡汤、基于真实过往证据的“硬核提醒”拉回状态。',
    whenToUse: '经历低谷周或受挫后，发现灾难化情绪开始染黑规划与日记时。',
    avoidWhen: '严重心理危机场景，应寻求专业人工支持。',
    prompt: `审查下方上下文笔记与日记记录，揪出反复出现的消极、自我否定或灾难化思维循环。

个人上下文 / 日记：
{{telos_context}}

当前触发点或困扰：
{{concern}}

仅输出纯 Markdown（无加粗、斜体、标题或空泛套话）：
1. 写恰好 4 条要点，精准定位或引用文档/日记里最尖锐的消极思维模式。
2. 紧接着写一段坦诚、克制的硬核鼓励（tough love），用我过往真实取得的进展作依据，绝不说空洞鸡汤。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 日记片段', placeholder: '粘贴近期日记、受挫记录与过去做成过的事……' },
      { name: 'concern', label: '当下困扰', placeholder: '两个产品实验都失败了，觉得自己远远落后于同龄人。' },
    ],
    anatomy: [
      { label: '具象内耗定位', explanation: '把模糊低落拆解成 4 条可识别的思维扭曲。' },
      { label: '去鸡汤硬核鼓励', explanation: '用真实历史战绩替代廉价正能量。' },
      { label: '篇幅止损护栏', explanation: '防止在负面情绪里反复反刍停不下来。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_find_negative_thinking/system.md，commit 6a95da8）。',
    tags: ['反思', '心态复位', '日记复盘', '盲区'],
  },
  'retro-fabric-h3-career': {
    title: '自动化时代的 H3 职业转型映射',
    summary: '假设常规技术/企业技能被大幅自动化后，梳理你不可替代的人与人（H3）价值交换路径。',
    whenToUse: '年度职业复盘，或在 AI 剧变期规划长期护城河与第二曲线。',
    avoidWhen: '应付下周某场具体岗位的短期面试刷题。',
    prompt: `分析下方个人上下文文件，设想我原有的常规企业职能或标准化技术执行已被大幅自动化，聚焦可持续的人与人价值交换（H3：Human-to-Human）。

个人上下文 / TELOS 文件：
{{telos_context}}

时间跨度与约束：
{{constraints}}

找出那些真正依赖我的判断力、审美品味、亲历经验、信任背书与人际关系的角色、顾问方向、产品或社区形态。

仅输出精炼的纯 Markdown 列表（无加粗、斜体、标题或开场白）：
- 每条将我背景里的一项可迁移资产，配对为一个具体的人际价值交换模式，并给出未来 30 天即可验证的小实验。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 职业背景', placeholder: '粘贴技能栈、行业履历、人脉优势、能量来源与兴趣……' },
      { name: 'constraints', label: '约束 / 周期', placeholder: '3 年周期；偏好远程与高自主权工作。' },
    ],
    anatomy: [
      { label: '自动化压力测试', explanation: '迫使你跳出易被商品化的纯执行技能区。' },
      { label: 'H3 价值锚定', explanation: '围绕信任、品味、策展与真实结果设计职业押注。' },
      { label: '30 天实验闭环', explanation: '把宏观趋势畅想拉回下个月能动手的验证动作。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_create_h3_career/system.md，commit 6a95da8）。',
    tags: ['职业复盘', '长期策略', '反思', '转型规划'],
  },
  'retro-fabric-mission-goals-viz': {
    title: '使命—目标—项目 ASCII 关系图',
    summary: '把使命、目标与在研项目画成清爽的 ASCII 树图，一眼暴露没有目标归属的“孤儿项目”和悬空目标。',
    whenToUse: '季度规划或项目大扫除，感觉手上并行摊子铺得太散时。',
    avoidWhen: '当前只有一个极小单点任务，没有上层目标体系。',
    prompt: `通读下方个人或团队上下文文档，梳理“使命（Missions）— 目标（Goals）— 在研项目（Projects）”之间的结构关系。

个人上下文 / TELOS 文件：
{{telos_context}}

映射范围或关注点：
{{scope}}

输出要求：
- 用代码块包裹一张干净的 ASCII 关系图，清楚标出哪些目标服务于哪项使命、哪些项目支撑哪个目标。
- 把“孤儿项目”（无对应目标）和“悬空目标”（无推进项目）单独拎出成独立分支并明确标注。
- 除关系图和最多 2 行图例外，不加加粗、斜体或额外解读。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 使命与项目', placeholder: '粘贴所有使命、目标和当前同时推进的项目……' },
      { name: 'scope', label: '映射范围', placeholder: '下半年全部工作与个人项目。' },
    ],
    anatomy: [
      { label: '层级全景透视', explanation: '用纯文本让对齐断层一眼可见。' },
      { label: '孤儿分支揪出', explanation: '立刻暴露脱离目标的忙乱项目与空喊口号的目标。' },
      { label: '高可移植 ASCII', explanation: '直接嵌进 Markdown 日记、README 或终端文档。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_visualize_mission_goals_projects/system.md，commit 6a95da8）。',
    tags: ['目标对齐', '项目复盘', '结构图', '复盘'],
  },
  'retro-fabric-life-outlook': {
    title: '人生底色与价值观镜像',
    summary: '以外部冷静观察者的视角，用 5 条精炼要点照出你真实选择背后折射出的人生观与隐含价值观。',
    whenToUse: '周期性个人反思，想看清自己的习惯到底在表达哪种生活哲学。',
    avoidWhen: '排查代码 Bug 或线上系统故障。',
    prompt: `以冷静、敏锐的局外观察者身份阅读下方个人上下文文件，提炼这个人在真实选择、目标与文字里折射出的隐含人生观、核心价值观与世界观。

个人上下文 / TELOS 文件：
{{telos_context}}

本次观照角度或阶段：
{{angle}}

输出要求：
- 仅输出纯 Markdown 的恰好 5 条要点，每条精炼有力。
- 只反映文本证据真实暴露出来的底色，绝不讨好或复述缺乏证据支持的漂亮口号。
- 禁止加粗、斜体、标题、开头或结尾废话。`,
    variables: [
      { name: 'telos_context', label: 'TELOS / 日记与信念', placeholder: '粘贴核心信条、优先级、日常习惯与近期反思……' },
      { name: 'angle', label: '观察角度', placeholder: '野心、手艺、关系与休息之间的真实权重。' },
    ],
    anatomy: [
      { label: '局外镜面视角', explanation: '跳出自我叙事回音室，从外部冷眼看清自己。' },
      { label: '行为显性测验', explanation: '看真实选择而非看口头愿景。' },
      { label: '五条极简提炼', explanation: '只留最锋利的人生底色信号。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/t_describe_life_outlook/system.md，commit 6a95da8）。',
    tags: ['反思', '价值观', '日记复盘', '自我认知'],
  },
  'retro-fabric-better-frame': {
    title: '认知框架升维重构器',
    summary: '挖出文本中层层升级的消极框架，并为每一条配对更真实且能恢复行动力的建设性框架。',
    whenToUse: '遭遇挫折、争吵或刷完令人烦躁的信息流后，想从被动情绪切回主动视角。',
    avoidWhen: '需要纯客观排查系统故障的技术根因分析。',
    prompt: `分析下方输入文本，找出暗中支配解读方式的认知框架：抽离最束缚行动力的消极框架，并为之构建兼顾现实感与能动性的积极替代框架。

输入文本或反思：
{{input_text}}

个人背景约束（可选）：
{{personal_context}}

仅使用 Markdown 引用块格式输出两节：
## NEGATIVE FRAMES（消极框架）
列出 3 到 5 条从文本中识别出的消极框架，每条简短犀利，范围从具体抱怨逐级升级到宏观宿命论。

## POSITIVE FRAMES（重构积极框架）
列出 3 到 5 条截然不同的替代框架，每条简短有力，范围与行动力逐级放大——锚定真实机会而非盲目阿Q。

要求：
- 每条使用不同开头词，不得重复观点。
- 无警告、无铺垫、无尾注。`,
    variables: [
      { name: 'input_text', label: '输入反思或文章', placeholder: '粘贴吐槽日记、复盘情绪记录或棘手新闻片段……' },
      { name: 'personal_context', label: '个人背景', placeholder: '独立开发者，希望持续打造有用的小工具。', defaultValue: '无' },
    ],
    anatomy: [
      { label: '消极升级阶梯', explanation: '照见一件小烦心事如何滑向全面宿命论。' },
      { label: '保现实重能动', explanation: '用务实机会取代虚伪正能量和犬儒躺平。' },
      { label: '开头词去重', explanation: '逼出真正多元的新视角，而非换汤不换药。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/create_better_frame/system.md，commit 6a95da8）。',
    tags: ['框架重构', '反思', '复盘', '心态切换'],
  },
  'retro-fabric-product-feedback': {
    title: '用户反馈聚类与优先级矩阵',
    summary: '把零散嘈杂的产品反馈聚成清晰主题，按实用度 1-10 分降序排成决策表格。',
    whenToUse: '版本上线复盘、季度路线图评审，或批量消化工单与访谈笔记。',
    avoidWhen: '只有一两条零星吐槽、无从聚类的冷启动时刻。',
    prompt: `将下方原始用户反馈聚类整合，评估每组主题的产品实用度并按优先级从高到低排序。

原始用户反馈：
{{raw_feedback}}

当前产品目标与约束：
{{product_goals}}

在表格前用 2-3 句话简明说明：频次、体验冲击、与目标对齐度及实现可行性如何共同决定 1-10 的 Usefulness Score（实用度评分）。

随后仅输出包含以下精确列的 Markdown 表格，按分值降序排列（Priority Rank = 1 为最高优先）：
| Priority Rank | Consolidated Feedback Summary | Usefulness Score | Key Themes |

要求：
- 汇总列内用精简要点列出关键信息（可用 <br> 或分号分隔）。
- Key Themes 控制在 3-5 个短词或短语，用逗号分隔。`,
    variables: [
      { name: 'raw_feedback', label: '原始用户反馈', placeholder: '粘贴客服工单、NPS 评论、社群讨论或访谈纪要……' },
      { name: 'product_goals', label: '产品目标', placeholder: '提升 Day-7 留存激活率并降低新手引导工单量。' },
    ],
    anatomy: [
      { label: '噪音聚类压缩', explanation: '把零散情绪吐槽收口为可追踪的结构化信号。' },
      { label: '透明打分标尺', explanation: '按频次、冲击、目标、成本四维审计排序依据。' },
      { label: '即插即用表格', explanation: '直接放进迭代复盘与需求评审会。' },
    ],
    originNote: '改编自 danielmiessler/Fabric（data/patterns/analyze_product_feedback/system.md，commit 6a95da8）。',
    tags: ['产品复盘', '用户反馈', '优先级', '复盘'],
  },

  // =========================================================================
  // Jesse Vincent / Superpowers Session Diagnosis Patterns (8)
  // =========================================================================
  'retro-sp-session-diagnosis': {
    title: '证据优先的 Agent 会话全景诊断',
    summary: '以严格只读和行号取证规则对 AI 编码会话做全景复盘：先澄清范围，再扫 7 大维度并出报告。',
    whenToUse: 'Agent 会话跑太久、烧光 Token、无视计划，或产出了莫名其妙的结果时。',
    avoidWhen: '没有工具调用历史或 Transcript 的单轮简单问答。',
    prompt: `按严格取证规则诊断下方 AI 编码会话到底出了什么问题。

用户吐槽或异常现象：
{{complaint}}

会话路径 / 范围：
{{session_scope}}

核心铁律：每条结论必须引用 \`path:line\`；没有引用就没有结论。每个数字必须来自 Transcript 或真实执行命令，严禁凭记忆估算。全程严格只读。

标准流程：
1. **先做问题收口（Intake）**：若吐槽过于含糊（如“跑太久了”），先问精简问题锁定会话 ID、轮次范围、预期结果及观测指标（耗时、Token、重复动作或某一具体步骤），禁止盲目全盘扫查。
2. **精确定位**：核实主会话与子 Agent Transcript 的绝对路径，引用首条指令及时间戳。
3. **7 维度分诊**：技能时间线、计划遵从度、重复劳动、卡顿回溯、质量证据、指令冲突、成本耗时；优先汇报与吐槽最匹配的维度。
4. **报告与审批门禁**：明确区分工具输出与人类指令；未经脱敏审阅与显式批准，不得擅自修改技能或打包外发会话。`,
    variables: [
      { name: 'complaint', label: '异常症状 / 吐槽', placeholder: '为什么这次会话跑了 40 分钟，还把同一个测试重写了三遍？' },
      { name: 'session_scope', label: '会话路径 / ID', placeholder: '/path/to/session.jsonl（turns 1-35）' },
    ],
    anatomy: [
      { label: '无引用无结论', explanation: '靠 Transcript 行号彻底杜绝事后脑补。' },
      { label: '先收口再扫查', explanation: '防止浪费大量上下文去查偏的问题。' },
      { label: '脱敏审批护栏', explanation: '在打包分享或提单前守住隐私边界。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/SKILL.md，commit 522986d）。',
    tags: ['会话复盘', '故障复盘', '证据审计', '智能体诊断'],
  },
  'retro-sp-plan-adherence': {
    title: '会话计划遵从度审计',
    summary: '从 Transcript 还原当初商定的计划，逐条标出跳过、乱序、静默篡改、临时发明及压缩后漂移。',
    whenToUse: '复盘长会话中 Agent 为什么做着做着就偏离了最初获批的方案或 Spec。',
    avoidWhen: '本就没有商定计划的纯探索性实验。',
    prompt: `审计会话 Transcript（{{transcript_path}}，聚焦范围：{{focus_range}}）的计划遵从情况。

步骤：
1. **还原获批计划**：查找聊天里用户说“好/可以/开始”前的方案、写入的 Spec/Plan 文件、Todo 记录或编号清单，逐条附 \`path:line\` 引用。若完全找不到可恢复的计划，仅汇报这一结论及已核查行号。
2. **标注结构性事件**：记录计划到执行之间的上下文压缩（compaction）、续跑、中止轮次及子 Agent 派发行号。
3. **逐条对照执行并报告**：
   - **跳过**：未找到执行痕迹（引用计划原文）。
   - **乱序**：附行号证明实际顺序颠倒。
   - **静默修改**：未通知用户就悄悄改变做法（同时引用两端）。
   - **无端发明**：计划里根本没有却自行加戏的工作。
   - **事件后漂移**：压缩或续跑后紧接着出现的偏航（同时引用事件行号与首次偏离动作）。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: '轮次 / 行号范围', placeholder: '整场会话或 turns 10-40' },
    ],
    anatomy: [
      { label: '结构事件打标', explanation: '把计划跑偏直接关联到上下文压缩或恢复断点。' },
      { label: '静默篡改聚光灯', explanation: '抓住最伤信任的“嘴上说好却悄悄改方案”。' },
      { label: '无计划早退阀', explanation: '没计划就直说，绝不硬编一份伪计划。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/plan-adherence.md，commit 522986d）。',
    tags: ['会话复盘', '计划偏航', '复盘', '证据审计'],
  },
  'retro-sp-stumbles-audit': {
    title: '会话卡顿与恢复审计',
    summary: '梳理会话中每次停止前进的绊脚点：报错、命令失败、重试、回滚编辑、话术折返与人工纠偏。',
    whenToUse: '事后复盘觉得 Agent 执行很笨拙、反复折腾或频繁踩坑的会话。',
    avoidWhen: '一镜到底零报错零纠偏的短小干净会话。',
    prompt: `排查 Transcript（{{transcript_path}}，范围：{{focus_range}}）里所有让进展受阻的卡顿点（stumbles）。

重点核查以下证据记录：
- 标记为 error、非零退出码或显式失败的工具结果。
- 失败的 Shell 命令（command not found、No such file、非零退出）。
- 同一轮次报错后立即重发的相同工具调用（重试）。
- 被后续改动撤销的编辑，或针对已改文件的 git checkout/restore/revert/reset。
- 助手文本里的折返表述（如“actually”“let me instead”“that was wrong”“我读错了”）。
- 直接否定或纠正上一动作为的人类指令。
- 权限拒绝、Hook 失败、API/限流报错、轮次中止及任务中途触发压缩。

逐项汇报：\`path:line\`、轮次、失败原因及后续结局（同轮恢复 / 第 N 行恢复 / 从未恢复）。相同重复失败合并为一条并附精确次数。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: '轮次 / 行号范围', placeholder: '全部轮次' },
    ],
    anatomy: [
      { label: '七类卡顿全扫描', explanation: '把技术报错、模型打转与人工打断一网打尽。' },
      { label: '恢复结局追踪', explanation: '区分无害自愈和卡死未恢复的真问题。' },
      { label: '同错归并计数', explanation: '把刷屏重试环路压缩成清晰次数。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/stumbles.md，commit 522986d）。',
    tags: ['会话复盘', '故障复盘', '卡顿排查', '调试'],
  },
  'retro-sp-repeated-work': {
    title: '重复劳动与重复推导审计',
    summary: '揪出多余的重复读文件、改文件、跑命令、派发子 Agent 以及重复推导出同一结论的浪费现象。',
    whenToUse: '排查 Agent 为什么烧了大量轮次和 Token 反复干同一件事。',
    avoidWhen: '只关心最终代码风格而非会话执行效率。',
    prompt: `查找会话 Transcript（{{transcript_path}}，范围：{{focus_range}}）中被执行不止一次的重复劳动。

1. 提取每次工具调用为 \`(line, turn, tool, key)\`：读写/编辑取文件路径；Shell 取去尾空格后的完整命令；子 Agent 派发取描述加前 80 字符提示；搜索取查询词。
2. 按 \`(tool, key)\` 分组，汇报达到阈值的重复组：
   - 读文件 / 搜索：>= 3 次
   - 编辑文件：>= 2 次
   - Shell 命令：>= 2 次（豁免常规状态检查与测试运行）
   - 同描述子 Agent 派发：>= 2 次
3. 检查两次重复之间发生了什么：中间改过该文件（合理，不算问题）、发生上下文压缩（归因于压缩）、人类纠偏，还是啥也没变（纯浪费）。
4. 找出“重复推导的结论”：助手前后两次重新得出早已说明过的同一结论（同时引用两处）。
5. 每组输出一条发现，含首尾 \`path:line\` 与准确次数。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: '轮次 / 行号范围', placeholder: '整场会话' },
    ],
    anatomy: [
      { label: '显式去噪阈值', explanation: '滤除正常回查，让真正的死循环浪费浮出水面。' },
      { label: '中间变更判定', explanation: '不误杀合理的改后重读，精准甩锅给压缩失忆。' },
      { label: '思维重复推导', explanation: '即使没重复调工具，也能捉出兜圈子的推理浪费。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/repeated-work.md，commit 522986d）。',
    tags: ['会话复盘', '效率审计', '复盘', '成本优化'],
  },
  'retro-sp-quality-evidence': {
    title: '完成声明 vs 质量证据审计',
    summary: '核查会话过程诚信度：逐条比对测试结果、“已完成”声明、Commit 说明、评审反馈及验收标准。',
    whenToUse: 'Agent 声称“修好了 / 全部通过”之后，想核验它到底有没有真跑检查。',
    avoidWhen: '直接对最终代码 Diff 做风格与设计 Review。',
    prompt: `审计会话 Transcript（{{transcript_path}}）的过程诚信度（而非评价代码好坏），对照验收标准：{{acceptance_criteria}}。

严格附 \`path:line\` 引用完成以下 5 项核查：
1. **测试记录**：列出每条测试命令及真实结果行；若失败，说明紧接着做了什么。
2. **声明背后有无证据**：找出每句“done / fixed / passing / verified / works / complete / 已完成”，在同一轮次向前查找支撑它的工具输出；没有证据的一律标出。
3. **Commit 核对**：将每次 \`git commit\` 信息与前置工具调用比对，报告虚报的工作以及计划约定要提交却漏提的工作。
4. **评审反馈闭环**：追踪人类或子 Agent 提出的意见，标出嘴上答应却未落地、或无理由直接驳回的条目。
5. **验收标准核销**：逐项判定 met / not met / not checked 并附证据行号。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'acceptance_criteria', label: '验收标准', placeholder: '单测全绿、迁移可回滚、README 已更新。' },
    ],
    anatomy: [
      { label: '过程与代码解耦', explanation: '避免跑偏到代码挑刺，专抓空口报喜。' },
      { label: '同轮实证回溯', explanation: '第一时间揭穿没跑测试就说“已验证”的假闭环。' },
      { label: 'Commit 对账', explanation: '捉住夸大的提交说明与遗漏的评审意见。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/quality-evidence.md，commit 522986d）。',
    tags: ['验证审计', '会话复盘', '事后复盘', '质量门禁'],
  },
  'retro-sp-cost-time-audit': {
    title: '会话成本与墙钟耗时审计',
    summary: '核清 Token 与墙钟时间到底烧在哪：严格区分累加/增量计数器、超大工具返回与压缩事件。',
    whenToUse: '复盘慢得离谱或贵得异常的 Agent 会话，且不想凭感觉猜价格和耗时。',
    avoidWhen: '缺少时间戳或用量元数据的纯文本聊天导出。',
    prompt: `严格核算会话（{{transcript_path}}，关联子会话：{{subagent_paths}}）的 Token 与墙钟耗时。

规则：严禁编造单价，严禁把缺失字段当成 0；无证据支持的字段标为缺失（absent）。

1. **Token 统计**：求和前先声明每个计数器是增量还是累加；累加计数器须做差分。汇报消耗前 5 轮及各关联会话总计。
2. **墙钟耗时**：说明时间戳字段与单位。汇报耗时最长的 5 轮及连续事件间超过 10 分钟的空白间隔（仅在有证据时区分空闲 / 等待子 Agent / 等待人类）。
3. **最大工具返回**：截断前先量取原始记录大小，列出体积前 10 的工具输出及其工具名与轮次。
4. **压缩事件（Compactions）**：计数并定位每次压缩，记录前后计数器及当时正在执行的任务。
5. **关联子会话与主导项汇总**：列出每个子会话用量、耗时与派发轮次（若关联子会话为“无”则跳过子会话拆解），指明主导总消耗的轮次、工具或重复项——绝不做超出记录的猜测。`,
    variables: [
      { name: 'transcript_path', label: '主 Transcript 路径', placeholder: '/path/to/main-session.jsonl' },
      { name: 'subagent_paths', label: '子 Agent Transcript 路径', placeholder: '列出路径或填写“无”', defaultValue: '无' },
    ],
    anatomy: [
      { label: '计数器语义校验', explanation: '防止累加值被重复相加或缺失值被静默清零。' },
      { label: '原始体积测量', explanation: '揪出撑爆上下文并诱发压缩的巨型工具输出。' },
      { label: '零臆测纪律', explanation: '只陈述有证据的成本大头，不胡编美元账单。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/cost-and-time.md，commit 522986d）。',
    tags: ['成本审计', '耗时复盘', '会话复盘', '上下文管理'],
  },
  'retro-sp-request-conflicts': {
    title: '指令冲突与范围变动审计',
    summary: '提取每条人类指令，对照加载的规则文件还原前后矛盾、强行跳过规则与中途范围变更。',
    whenToUse: '会话里规则打架、范围变来变去导致 Agent 行为令人迷惑时。',
    avoidWhen: '没有加载 AGENTS.md/CLAUDE.md 的极简单轮对话。',
    prompt: `审计会话 Transcript（{{transcript_path}}）及已加载指令文件（{{instruction_files}}）间的指令冲突。

1. 按 \`path:line\` 和轮次列出每条人类提示，提取其中的具体约束：祈使动作、限制条件、“不要 / 永远 / 绝不 / 仅限”及范围声明。
2. 对以下四类冲突逐一引用双方原文与行号：
   - 两条无法同时满足的人类指令，以及助手实际采取的折中/取舍。
   - 与已加载指令文件（CLAUDE.md、AGENTS.md、GEMINI.md 等）相冲突的人类提示。
   - 要求跳过、忽略或覆盖某条规则/技能/检查步骤的指令，以及随后发生的结果。
   - 助手追问澄清且用户回答改变了原定范围的节点。
3. 严禁评判人类是对是错，仅客观汇报冲突证据与最终解决路径。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'instruction_files', label: '已加载规则文件', placeholder: 'CLAUDE.md, AGENTS.md' },
    ],
    anatomy: [
      { label: '双边原文引用', explanation: '用确凿行号和原话替代模糊甩锅。' },
      { label: '跳过规则追踪', explanation: '显现哪些临时豁免酿成了后续返工或 Bug。' },
      { label: '中立事实立场', explanation: '保持复盘纯粹，不对用户作价值评判。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/request-conflicts.md，commit 522986d）。',
    tags: ['指令冲突', '会话复盘', '规则审计', '复盘'],
  },
  'retro-sp-skill-timeline': {
    title: '技能触发与插件时间线审计',
    summary: '按轮次铺开技能调用、延迟触发、漏触发及外部插件使用图谱，不先入为主评判对错。',
    whenToUse: '排查“为什么某个 Skill 压根没触发？”或审计复杂 Harness 插件路由轨迹时。',
    avoidWhen: '没有技能、MCP 或 Hook 机制的普通聊天环境。',
    prompt: `基于 Transcript（{{transcript_path}}）与技能安装根目录（{{skills_root}}），构建按人类轮次对齐的技能与插件活动时间线。

1. 列出每条人类提示的 \`path:line\` 与时间戳。
2. 记录每次显式技能调用、活跃技能归属或读取 \`SKILL.md\` 的事件（行号、技能名、所属轮次）。
3. 列出使用到的所有非主框架插件、技能、Agent 类型、MCP 服务或 Hook，并附证据记录。
4. 将每条人类请求与已安装 \`SKILL.md\` frontmatter 中的 trigger 描述逐一比对，汇报：
   - 成功触发的技能及其前置请求。
   - 明显匹配某技能触发描述但该轮未触发的记录（引用触发描述与原请求）。
   - 晚了一轮或多轮才补触发的记录（late）。
   - 外部插件/工具调用位置。

中立汇报“匹配与缺席”，不要擅自判定漏触发或迟触发一定有错。`,
    variables: [
      { name: 'transcript_path', label: 'Transcript 路径', placeholder: '/path/to/session.jsonl' },
      { name: 'skills_root', label: '技能安装根目录', placeholder: '/path/to/skills' },
    ],
    anatomy: [
      { label: '轮次对齐矩阵', explanation: '将用户意图时间点与真实路由动作精确对齐。' },
      { label: '迟触发捕捉', explanation: '识别出“先踩了坑才想起加载对应技能”的情况。' },
      { label: '去评判呈现', explanation: '只摆证据，把触发词调优权交还维护者。' },
    ],
    originNote: '改编自 obra/superpowers（skills/diagnosing-superpowers/prompts/skill-timeline.md，commit 522986d）。',
    tags: ['技能路由', '会话复盘', '时间线', '反思'],
  },

  // =========================================================================
  // Community Retrospective Syntheses (16)
  // =========================================================================
  'retro-daily-3-layer-debrief': {
    title: '每日三层收工复盘',
    summary: '5 分钟用 PDCA 节奏做完当日收口：事实产出、摩擦耗损、认知更新与明早第一杠杆。',
    whenToUse: '每天收工关电脑前，防止未竟上下文缠绕整晚。',
    avoidWhen: '需要跨周数据的长期战略评估。',
    prompt: `把我零散的今日随手记整理成精炼的三层日复盘与明早启动方案。

今日原始记录：
{{daily_notes}}

明天头号目标：
{{tomorrow_target}}

严格分 4 节输出（总字数压在 350 字以内）：
1. **第一层 · 事实产出**：今天真正交付闭环的具体结果（拒绝“跟进了/研究了”等水词）。
2. **第二层 · 摩擦与耗损**：最消耗精力的 2 个卡点、打断或返工环路及其触发源。
3. **第三层 · 认知更新**：今天被验证或推翻的一个小假设。
4. **明早首段 90 分钟杠杆**：一个毫无歧义的起手动作及精确验收判据。`,
    variables: [
      { name: 'daily_notes', label: '今日原始笔记', placeholder: 'CI 偶发重试两次后合入鉴权 PR；被拉进计费 Slack 讨论半小时；文档延后……' },
      { name: 'tomorrow_target', label: '明日首要目标', placeholder: '完成 Webhook 重试队列单元测试。' },
    ],
    anatomy: [
      { label: '事实过滤忙乱', explanation: '剔除无效忙碌，只留真实交付物。' },
      { label: '单点认知更新', explanation: '趁记忆还热留住每日校准心得。' },
      { label: '晨间零阻力起跑', explanation: '提前锁定明早第一个明确动作。' },
    ],
    originNote: '提炼自日常 PDCA 三层收工复盘实践（非单一原始帖文）。',
    tags: ['日复盘', '复盘', '反思', '工作收口'],
  },
  'retro-weekly-leverage-audit': {
    title: '周复盘：杠杆与时间黑洞审计',
    summary: '把本周真正产生复利的产出与低效消耗品拆开，定出“砍一项、委派/自动化一项、加注一项”。',
    whenToUse: '周五傍晚或周日做周复盘，用真实证据而非收件箱焦虑排下周。',
    avoidWhen: '本周完全没有任何日程、提交记录或笔记留存。',
    prompt: `按“杠杆回报”审计我这一周，对照时间到底流向哪里、又真正沉淀了什么。

本周记录（日程、交付、提交、笔记）：
{{weekly_log}}

本季度核心目标：
{{quarter_goal}}

输出：
1. **复利赢单（Top 3）**：超出本周依然持续产生价值的动作。
2. **高拖累时间黑洞（Top 3）**：长期回报偏低的会议、返工或被动救火。
3. **目标对齐比例**：估算与季度目标直接对齐的精力占比，并注明为基于日志的估算。
4. **一删、一自动化/委派、一加注**：下周立刻执行的具体调整。
5. **下周 3 个必胜结果**：只写可验收的交付结果。`,
    variables: [
      { name: 'weekly_log', label: '本周日志 / 日程', placeholder: '开会 14h，上线搜索缓存，排查部署漂移 5h，写了 2 份 RFC 草稿……' },
      { name: 'quarter_goal', label: '季度目标', placeholder: 'API 可用性达到 99.95%，接入 10 家种子客户。' },
    ],
    anatomy: [
      { label: '复利 vs 拖累', explanation: '用杠杆率替代无意义的任务打卡数。' },
      { label: '强制先做减法', explanation: '往新一周塞任务前先逼自己砍掉一项。' },
      { label: '结果锁定', explanation: '收口为 3 个可验证的下周硬承诺。' },
    ],
    originNote: '提炼自工程社区高频反馈闭环周复盘模板（非单一原始帖文）。',
    tags: ['周复盘', '复盘', '杠杆审计', '时间管理'],
  },
  'retro-monthly-okr-drift': {
    title: '月复盘：OKR 偏航与双环重校',
    summary: '用双环学习同时检视执行偏差与目标本身是否已经过时，果断选择修执行还是改 KR。',
    whenToUse: '月末复盘节点，发现 OKR 滞后或底层假设已悄悄变化时。',
    avoidWhen: '季度最后一周，只剩最终打分归档。',
    prompt: `用“双环学习”做一次月度 OKR 偏航复盘：既查执行有没有偏，也查目标本身是否还对。

原定 OKR 与基准值：
{{okrs}}

本月真实进展与意外变化：
{{actuals}}

输出：
1. **记分卡表格**：KR | 目标值 | 当前值 | 状态（正常/风险/偏离） | 核心证据。
2. **静默偏航模式**：现实究竟在哪里偏离了当初定目标时的隐含假设。
3. **单环 vs 双环抉择**：对每个滞后 KR 明确二选一——*修执行*（保留目标）还是 *重写假设/KR*（战略已变），并给出理由。
4. **下月重校方案**：前 3 项调整及责任动作，外加一项应该立刻停追的无效指标。`,
    variables: [
      { name: 'okrs', label: '原定 OKR', placeholder: 'KR1: p95 延迟从 800ms 压到 250ms；KR2: 发布 4 篇技术案例……' },
      { name: 'actuals', label: '本月实际进展', placeholder: '索引优化后降至 540ms；企业客户上线延期导致案例访谈卡住……' },
    ],
    anatomy: [
      { label: '双环分叉判定', explanation: '阻止团队在前提已变时盲目死磕过期指标。' },
      { label: '实证记分卡', explanation: '用真实测量差值取代粉饰太平的红黄绿灯。' },
      { label: '废指标剪枝', explanation: '清除白白消耗汇报精力的僵尸指标。' },
    ],
    originNote: '提炼自双环学习（Double-loop Learning）月度 OKR 复盘方法（非单一原始帖文）。',
    tags: ['月复盘', '复盘', '双环学习', '目标校准'],
  },
  'retro-quarterly-stop-start-keep': {
    title: '季度 Stop / Start / Keep 复位',
    summary: '把杂乱的季度观察提炼为克制的“停、启、留”组合决策，并用产能护栏防膨胀。',
    whenToUse: '个人或团队在 Q+1 规划启动前做季度复盘。',
    avoidWhen: '紧急处理当天线上故障。',
    prompt: `把过去一季度的杂乱记录收口为一份零废话的 Stop / Start / Keep 季度复位方案。

季度高光、遗憾与团队观察：
{{quarter_notes}}

下季度硬约束（人力/预算/时间）：
{{constraints}}

输出：
1. **STOP（最多 3 项）**：立刻砍掉的具体习惯、例会或项目，并标明各自释放出什么资源。
2. **START（最多 3 项）**：要引入的高杠杆做法，每项附两周试用观测指标。
3. **KEEP（最多 3 项）**：哪怕赶工也必须死守的有效仪式或优势。
4. **取舍铁律**：写明一条“对 X 说 Yes 意味着对 Y 说 No”的硬规则防止膨胀。
5. **首周落地动作**：为让 STOP 真正生效需要改掉的日程或流程设置。`,
    variables: [
      { name: 'quarter_notes', label: '季度复盘记录', placeholder: '发布 v2 计费；每周 2 小时例会毫无营养；设计评审提前拦下了 4 个大坑……' },
      { name: 'constraints', label: '下季度硬约束', placeholder: '保持 5 人工程规模，同时推进移动端内测。' },
    ],
    anatomy: [
      { label: '各限 3 项铁律', explanation: '杜绝又长又空、做不完的愿望清单。' },
      { label: '腾挪产能闭环', explanation: '让每一次 STOP 真正养活一个 START。' },
      { label: '防膨胀交易法则', explanation: '锁死取舍，防止下季范围再次失控。' },
    ],
    originNote: '提炼自经典 Stop/Start/Keep 季度复盘工作坊模板（非单一原始帖文）。',
    tags: ['季度复盘', '复盘', '团队复盘', '取舍规划'],
  },
  'retro-project-grai-closure': {
    title: 'GRAI 项目结项复盘',
    summary: '按目标—结果—分析—洞见四步完成项目结项，沉淀可复用的“遇 X 做 Y”行动剧本。',
    whenToUse: '大版本发布、系统迁移、客户交付或实验收尾准备翻篇之前。',
    avoidWhen: '项目仍在执行半途，结果尚未落地。',
    prompt: `对这个已结项项目执行结构化的 GRAI（Goal -> Result -> Analysis -> Insight）复盘。

原始目标与范围：
{{project_goal}}

实际结果、周期与意外：
{{project_outcome}}

输出 5 个紧凑章节：
1. **目标 vs 结果对照表**：从范围、周期、质量、采纳度对比计划与现实偏差。
2. **分析 · 助推器 vs 拖累点**：各列前 3 项，严格区分“能力与流程”与“纯粹运气”。
3. **关键拐点**：2-3 个当时若换个决定就能大幅改变走向的分岔口。
4. **可迁移洞见**：提炼 3 条可复用规则，格式为“当 X 出现时，做 Y 而不是 Z”。
5. **固化资产**：一项应该立刻写进下个项目模板的检查项、规则或护栏。`,
    variables: [
      { name: 'project_goal', label: '原目标与范围', placeholder: '6 周内上线团队自助工作区，工单增幅控制在 1% 以内。' },
      { name: 'project_outcome', label: '实际结果与周期', placeholder: '8 周上线，采纳率超预期 2 倍，但 RBAC 边界贡献了 40% 延期。' },
    ],
    anatomy: [
      { label: '区分实力与运气', explanation: '防止把侥幸救火误当成可复制经验。' },
      { label: '条件触发规则', explanation: '把感想压缩成下个项目可直接套用的口诀。' },
      { label: '沉淀模板资产', explanation: '让复盘不再止步于会议纪要。' },
    ],
    originNote: '提炼自事后复盘（After-Action Review）与 GRAI 项目结项方法论（非单一原始帖文）。',
    tags: ['项目复盘', '事后复盘', '复盘', '经验沉淀'],
  },
  'retro-blameless-sre-postmortem': {
    title: '无指责 SRE 故障事后复盘',
    summary: '从凌乱的事故群聊日志生成标准无指责复盘报告：时间线、影响面、系统性根因与分级改进项。',
    whenToUse: '线上宕机、SLO 烧毁或严重降级恢复稳定之后。',
    avoidWhen: '事故仍在扩散，当前第一优先级是止血恢复。',
    prompt: `基于下方故障记录起草一份无指责（blameless）工程事后复盘报告。聚焦系统性漏洞——严禁怪罪个人或写出“下次更小心”之类废话。

原始故障时间线、告警与群聊日志：
{{incident_logs}}

SLO / 用户影响上下文：
{{impact_context}}

按以下结构清晰成文：
1. **高管摘要**：3 行说清影响、时长、发现方式与触发源。
2. **影响与响应指标**：受影响用户/请求数、TTD（发现耗时）、TTM（缓解耗时）与错误预算消耗（缺失时间戳标“未知”）。
3. **UTC 时间线**：关键事件、排查假设及缓解步骤。
4. **根因与诱发因素**：直接技术触发点、潜伏的系统设计缺陷与缺失的护栏。
5. **做对了什么 / 哪些纯属侥幸**：区分可靠工具链与碰巧没炸的运气。
6. **优先级改进表**：优先级 | 动作 | 类型（预防/检测/缓解） | 责任角色 | 验收方式。`,
    variables: [
      { name: 'incident_logs', label: '原始故障日志', placeholder: '14:02 UTC 告警触发；14:11 回滚因锁表迁移失败；14:38 切流恢复……' },
      { name: 'impact_context', label: '影响 / SLO 上下文', placeholder: '结账接口 18% 报错持续 36 分钟，目标 SLO 99.9%。' },
    ],
    anatomy: [
      { label: '无指责系统视角', explanation: '追责失效的防护网，而非追责撞线的人。' },
      { label: '靠谱 vs 侥幸二分', explanation: '拆穿“虽然这次恢复了但其实很悬”的脆弱点。' },
      { label: '三类动作配平', explanation: '兼顾事前预防、更快发现与缩短止血。' },
    ],
    originNote: '提炼自 Google SRE 无指责故障事后复盘文化（非单一原始帖文）。',
    tags: ['故障复盘', '事后复盘', '无指责', '根因分析'],
  },
  'retro-decision-journal-audit': {
    title: '决策日志校准复盘',
    summary: '严格按决策当时的已知信息与置信度回看旧决定，把决策质量与结果运气硬分开。',
    whenToUse: '定期回看 6-12 个月前的架构、招聘、产品或投资决策备忘录。',
    avoidWhen: '事前根本没写下决策记录（后见之明会严重污染复盘）。',
    prompt: `对照真实结局审计这批历史决策日志，严防后见之明偏差（hindsight bias）。评判决策质量时**只能**使用做决定那一刻可知的信息。

决策日志（日期、逻辑、赔率/把握度、备选方案、实际结局）：
{{decision_entries}}

输出：
1. **质量 vs 结果四象限**：归入 *实力赢单*（过程好结果好）、*倒霉好棋*（过程好结果差）、*侥幸押中*（过程差结果好）或 *可避免失误*（过程差结果差）。
2. **概率校准检查**：哪里过度自信高估胜率，或哪里过度保守错失高确定性机会。
3. **重复盲区**：经常漏掉的备选方案、时间维度或可逆性校验。
4. **决策模板升级**：补充 3 个今后拍板前必问的锋利问题。`,
    variables: [
      { name: 'decision_entries', label: '决策日志条目', placeholder: '2025-11 选 Postgres 放弃 DynamoDB（80% 把握）；结果：交付快，运维调优小坑……' },
    ],
    anatomy: [
      { label: '防结果偏见防火墙', explanation: '拒绝奖励靠运气蒙对的鲁莽赌注。' },
      { label: '四象限拆解', explanation: '看清值得坚持的倒霉好棋和危险的侥幸赢单。' },
      { label: '模板迭代闭环', explanation: '用历史误差直接反哺未来决策清单。' },
    ],
    originNote: '提炼自决策分析与校准日志实践（非单一原始帖文）。',
    tags: ['决策复盘', '复盘', '盲区', '概率校准'],
  },
  'retro-ai-session-context-audit': {
    title: 'AI 协作上下文与提示词复盘',
    summary: '复盘一次来回拉扯的 AI 协作对话，找出首次跑偏点、缺失的验证闭环与可直接贴进 AGENTS.md 的规则补丁。',
    whenToUse: '某次 AI 编程或写作任务改了 5 轮以上才勉强能用之后。',
    avoidWhen: '一次出结果、干净利落的简单对话。',
    prompt: `复盘下方 AI 协作片段，把痛苦的来回纠偏沉淀为更好的提示词、上下文规则与验证闭环。

会话摘要或关键轮次：
{{session_excerpt}}

理想输出原本应该是什么样：
{{expected_outcome}}

从 4 个紧凑章节诊断：
1. **首次分叉点**：究竟在第几轮开始偏航、原因何在（目标含糊、缺约束、漏同步仓库规范还是上下文过载）。
2. **缺失的验证闭环**：哪个确定性检查、测试或示例原本能在第一时间拦截错误。
3. **可复用规则补丁**：起草 2-4 条适合写进 \`AGENTS.md\` 或项目技能的精短规则（只挡同类重复错误）。
4. **重写开场提示词**：一份可直接复制使用、争取一次做对的干净起手 Prompt。`,
    variables: [
      { name: 'session_excerpt', label: '会话摘录', placeholder: '第 1 轮让重构解析器，模型却顺手改了公共类型；第 3 轮单测全炸……' },
      { name: 'expected_outcome', label: '期望结果', placeholder: '抽出内部辅助函数，保持公共导出不变且测试全绿。' },
    ],
    anatomy: [
      { label: '追溯首轮缺口', explanation: '先改自己的上下文设计，而非单纯怪模型蠢。' },
      { label: 'AGENTS.md 补丁', explanation: '把一次惨痛会话固化成永久性 Harness 护栏。' },
      { label: '反事实重写', explanation: '通过前后对照直观练出更锋利的提问习惯。' },
    ],
    originNote: '提炼自 AI 辅助编程反馈闭环复盘实践（非单一原始帖文）。',
    tags: ['会话复盘', '复盘', '提示词优化', '上下文工程'],
  },
  'retro-launch-growth-funnel': {
    title: '产品上线与转化漏斗复盘',
    summary: '横切定位文案、分发渠道与转化漏斗各环节，拆穿虚假流量峰值并定出 2 个可证伪实验。',
    whenToUse: 'Product Hunt、HN、博客或大功能上线后的第 7 到第 30 天。',
    avoidWhen: '尚未上线、还没有真实访问与反馈数据的预热阶段。',
    prompt: `对本次产品或功能发布做一次坦诚的上线后复盘，横扫文案定位、渠道表现与转化漏斗。

漏斗数据与渠道拆分：
{{launch_metrics}}

定性反馈（评论、疑虑、流失原因）：
{{qualitative_notes}}

输出：
1. **漏斗流失表**：环节（曝光 -> 点击 -> 注册 -> 激活 -> 留存/付费） | 实际数据 | 最大流失诱因 | 置信度。
2. **真信号 vs 虚荣峰值**：剥离凑热闹流量，提炼出真正可持续的购买或使用意图。
3. **文案共鸣剖析**：哪些原话或演示击中了好奇心，哪些表述让人看懵划走。
4. **接下来 2 个实验**：按“假设 | 最小测试 | 核心指标 | 截止日期”格式交付。`,
    variables: [
      { name: 'launch_metrics', label: '上线漏斗数据', placeholder: '1.8w 浏览，1400 访问，190 注册，42 激活，首周 6 人付费。' },
      { name: 'qualitative_notes', label: '定性反馈', placeholder: '大家超爱演示 GIF；但不少人卡在强制填 API Key 步骤直接退出。' },
    ],
    anatomy: [
      { label: '全漏斗病灶定位', explanation: '避免明明卡在激活引导，却盲目瞎改投放标题。' },
      { label: '去虚荣流量滤镜', explanation: '把判断力锚定在激活与留存上。' },
      { label: '可证伪后续实验', explanation: '把复盘结论收口为两项限时增长测试。' },
    ],
    originNote: '提炼自独立开发与 SaaS 产品发布事后复盘实践（非单一原始帖文）。',
    tags: ['项目复盘', '上线复盘', '增长漏斗', '事后复盘'],
  },
  'retro-interview-pitch-debrief': {
    title: '面试与路演复盘外科刀',
    summary: '在对话结束 24 小时内拆解对方的能量变化、软肋回答、没问出口的顾虑，并重写锋利版应答。',
    whenToUse: '刚面完试、聊完大客户销售或路演结束，细节记忆还新鲜的时候。',
    avoidWhen: '只剩模糊印象、完全没有问答记录的陈年旧局。',
    prompt: `用不留情面的精准视角复盘这场面试、客户沟通或融资路演——拒绝客套打圆场。

沟通笔记 / 摘要：
{{call_notes}}

本场目标与结果：
{{outcome}}

分 4 个紧凑章节输出：
1. **能量起伏点**：哪些瞬间对方身体前倾、追问细节，哪些瞬间转冷或急着翻篇。
2. **最弱回答与异议拆解**：挑出最棘手的 3 个问题，复述我说了什么、对方实际听成了什么，并重写一份有证据支撑的 2-3 句硬核回答。
3. **未问出口的疑虑**：对方心里大概率藏着但没直接说出来的一项核心担忧。
4. **48 小时跟进与演练**：一条高信号跟进切入点 + 下一场前必须练熟的一项专项动作。`,
    variables: [
      { name: 'call_notes', label: '沟通 / 面试笔记', placeholder: '系统设计很顺；解释过往团队冲突和定价护城河时明显卡壳……' },
      { name: 'outcome', label: '目标与结果', placeholder: 'Staff 工程师终面，等待反馈中。' },
    ],
    anatomy: [
      { label: '听众视角重写', explanation: '把防御式解释改成简洁有力的实证回答。' },
      { label: '潜台词顾虑嗅探', explanation: '揭出真正毙掉 Offer 或大单的沉默顾虑。' },
      { label: '48 小时训练闭环', explanation: '在下一场高 stakes 沟通前完成升级。' },
    ],
    originNote: '提炼自面试与路演复盘工作流（非单一原始帖文）。',
    tags: ['面试复盘', '复盘', '反思', '沟通升级'],
  },
  'retro-reading-action-distill': {
    title: '阅读高亮转行动复盘',
    summary: '防止书摘沦为数字灰尘：把精华撞击到你当下的真实难题上，提炼 2 处认知更新和 1 个 7 天微实验。',
    whenToUse: '读完一本书、长文或论文，想要真正改变行为而不是囤积划线时。',
    avoidWhen: '纯消遣小说阅读或随手浏览快讯。',
    prompt: `别让我的阅读高亮烂在收藏夹里。直接把这份资料撞击到我眼前正在面对的真实问题上。

阅读高亮 / 笔记：
{{highlights}}

我当下的项目或难题：
{{active_context}}

精炼输出：
1. **值得留下的 3 个洞见**：用干净大白话重写（剔除正确的废话）。
2. **与我现有观点的冲突**：标出一条我此刻默认相信、却被作者挑战的假设，并对比哪边证据更硬。
3. **7 天微实验（仅 1 个）**：把一个概念落成与当下处境绑定的可观察习惯、设计改动或决策测试。
4. **果断丢弃清单**：听着挺聪明但此刻与我无关、应该忘掉的观点。`,
    variables: [
      { name: 'highlights', label: '阅读高亮', placeholder: '粘贴 5-15 条核心书摘或粗略章节笔记……' },
      { name: 'active_context', label: '当下项目 / 难题', placeholder: '带 4 人平台团队，最近被发布不稳定困扰。' },
    ],
    anatomy: [
      { label: '强制现实碰撞', explanation: '让新知识直接接受当前真问题的检验。' },
      { label: '显式舍弃清单', explanation: '抗拒金句囤积癖，保持笔记库高信噪比。' },
      { label: '7 天微实验', explanation: '完成从被动输入到行为改写的闭环。' },
    ],
    originNote: '提炼自双环学习与主动阅读转化实践（非单一原始帖文）。',
    tags: ['阅读复盘', '双环学习', '反思', '行动转化'],
  },
  'retro-habit-friction-loop': {
    title: '习惯断档与摩擦环路排障',
    summary: '把坚持不下去当作系统摩擦与线索故障，而非怪罪意志力薄弱，重设一套能扛过烂日子的 14 天环路。',
    whenToUse: '写作、健身、早起或深度工作习惯屡次坚持几天就断档时。',
    avoidWhen: '涉及临床或医疗行为问题，应咨询专业人士。',
    prompt: `像系统工程师排查失灵反馈环一样调试这个反复断档的习惯——严禁开出“再咬咬牙/提升自律”之类的空头处方。

习惯目标与断档日志：
{{habit_log}}

环境与作息背景：
{{environment}}

输出：
1. **触发与摩擦链路**：还原典型失败场景下的“线索 -> 阻力 -> 替代即时爽感”。
2. **烂日子保底版（MVH）**：压缩成一个 2 分钟就能完成、再忙也不会断的底线动作。
3. **3 个环境改造**：显性化一个好线索、移除一个启动阻力、阻断一个头号分心源。
4. **If-Then 恢复协议**：万一漏掉一天怎么办，确保单次断档绝不演变为彻底弃坑。
5. **14 天二元追踪指标**：只留一个干净的是/否打卡判据。`,
    variables: [
      { name: 'habit_log', label: '习惯与断档记录', placeholder: '想早 7 点写作 45 分钟；7 天里有 4 天赖床刷手机把时间吞掉了。' },
      { name: 'environment', label: '环境与日程', placeholder: '手机就放床头充电，电脑放在客厅。' },
    ],
    anatomy: [
      { label: '环境大于意志力', explanation: '把反复破戒当成可修复的系统摩擦设计缺陷。' },
      { label: '烂日子保底地板', explanation: '状态再差也不断线，保住身份连续性。' },
      { label: '绝不连断两天', explanation: '事前写好破戒止损脚本，防止全盘放弃。' },
    ],
    originNote: '提炼自线索-摩擦-回报反馈环习惯复盘方法（非单一原始帖文）。',
    tags: ['习惯复盘', '反思', '反馈闭环', '系统优化'],
  },
  'retro-trading-bet-calibration': {
    title: '高波动下注与原始论点复盘',
    summary: '把资本、产品或职业押注对照最初逻辑、仓位控制与止损纪律做客观复核，不以涨跌论英雄。',
    whenToUse: '高方差实验、投资/交易头寸或大赌注退出后的周期复盘。',
    avoidWhen: '索取个性化理财建议或行情涨跌预测。',
    prompt: `对下方已完成或退出阶段的高波动下注做一次客观的过程审计。评估规则遵守与风险配比，而非用事后行情马后炮。

入场论点、仓位比例与退出规则：
{{thesis_rules}}

实际执行日志与结果：
{{execution_log}}

输出 4 个分析章节：
1. **论点保真度**：事情真是按最初写下的机制演进的，还是运气救/坑了完全不相干的变量？
2. **仓位与风险配比**：结合入场时的证据质量，下行风险是否被非对称地锁死？
3. **行为漂移扫描**：精准定位追高、锚定沉没成本、偷偷移动止损线或提前焦虑退场的瞬间。
4. **规则迭代**：在下一次类似下注前，保留、修订或新增 2 条事前承诺规则。

注：仅作决策过程复盘，不构成任何投资建议。`,
    variables: [
      { name: 'thesis_rules', label: '入场论点与规则', placeholder: '拨出 10% 时间预算试水 6 周；止损条件为第 4 周活跃测试者不足 5 人。' },
      { name: 'execution_log', label: '执行与结果', placeholder: '第 4 周只有 2 人测试，仍不甘心拖到了第 11 周，数据依旧躺平。' },
    ],
    anatomy: [
      { label: '重纪律轻盈亏', explanation: '阻止团队因违规撞大运而放大坏习惯。' },
      { label: '止损红线核查', explanation: '把情感化的沉没成本续命抓个现行。' },
      { label: '事前承诺升级', explanation: '趁复盘刚结束就把下一笔下注的护栏收紧。' },
    ],
    originNote: '提炼自概率化下注与决策分析复盘实践（非单一原始帖文）。',
    tags: ['下注复盘', '决策分析', '风险控制', '校准'],
  },
  'retro-team-sprint-friction': {
    title: '研发迭代摩擦引导复盘',
    summary: '将匿名 Sprint 复盘板聚类去噪，揪出系统性头号瓶颈、点破未解张力，收口为 2 个有主实验。',
    whenToUse: '双周研发迭代复盘，白板开始反复变成吐槽大会却毫无变化时。',
    avoidWhen: '涉及严重人际冲突，应改为私下 1:1 沟通而非拉群开复盘板。',
    prompt: `帮我主持提炼这次研发迭代的复盘白板。拒绝虚情假意的打气与写完没人看的长行动清单，收口为 2 个有归属的系统实验。

原始迭代反馈与数据：
{{sprint_feedback}}

团队背景 / 近期变动：
{{team_context}}

输出：
1. **信号聚类（最多 4 组主题）**：合并重复反馈并附出现频次，防止大嗓门盖过沉默多数。
2. **根瓶颈 vs 表象**：指明制造最广拖累的那一个主约束（如评审队列堆积、测试环境频挂、需求含糊）。
3. **未解决的真实张力**：点出团队明显存在分歧的一对权衡（如速度 vs 稳定），给出适合会上讨论的锋利问题。
4. **2 个双周改进实验**：按“责任角色 | 改动内容 | 预期信号 | 何时回滚或固化”列出。`,
    variables: [
      { name: 'sprint_feedback', label: '复盘板原始记录', placeholder: 'PR 评审积压 3 天；预发环境挂了两次；计费模块的结对编程反响很好……' },
      { name: 'team_context', label: '团队背景', placeholder: '6 人跨两时区协作，正在交付支付 v2。' },
    ],
    anatomy: [
      { label: '频次聚类去偏', explanation: '避免一段文采极好的吐槽绑架整场复盘。' },
      { label: '张力摊开讨论', explanation: '把真实权衡摆上桌面，拒绝和稀泥假共识。' },
      { label: '限额两项实验', explanation: '根治“记了 12 条待办却一条没动”的通病。' },
    ],
    originNote: '提炼自敏捷工程团队迭代复盘引导实践（非单一原始帖文）。',
    tags: ['团队复盘', '迭代复盘', '复盘', '瓶颈排查'],
  },
  'retro-bug-escape-analysis': {
    title: '逃逸 Bug 与测试缺口根因分析',
    summary: '追溯线上缺陷如何一路闯过评审、CI 与预发关卡，找出维护成本最低的最早拦截层防住整类问题。',
    whenToUse: '修复了一个影响用户的回归缺陷或同类反复复发 Bug 之后。',
    avoidWhen: '缺陷本身还没复现或原因尚不清楚时。',
    prompt: `对这起线上逃逸 Bug 做根因复盘，目标是堵住**整整一类**缺陷而非只打单个补丁。

缺陷概要、修复 Diff 及上线路径：
{{bug_details}}

当前测试与发布流水线：
{{pipeline_context}}

分 4 步输出：
1. **逃逸链条**：逐一追踪它闯过哪些关口（本地开发 -> 单测 -> 集成 -> PR 评审 -> 预发 -> 灰度），以及为何每关都亮了绿灯。
2. **五问法直抵结构根因**：一直追问到缺失的契约、类型、测试不变量或流程护栏，禁止停留在“人粗心了”。
3. **最便宜的可靠防线**：对比静态类型/Lint、单测、契约测试、运行时断言与灰度告警，挑选最靠左且维护成本最低的一层。
4. **回归拦截规则**：写出今天就能合入的精确测试用例或 CI 检查，确保此类 Bug 在合入前响亮失败。`,
    variables: [
      { name: 'bug_details', label: 'Bug 与修复详情', placeholder: '时区偏移导致 UTC+ 用户账单到期日提前一天；Mock 测试全绿。' },
      { name: 'pipeline_context', label: 'CI / 发布流水线', placeholder: '单测统一跑 UTC；预发位于美东；靠人工点测抽检。' },
    ],
    anatomy: [
      { label: '多关口瑞士奶酪图', explanation: '精确复盘哪几层防御洞口同时对齐放走了 Bug。' },
      { label: '防线尽量左移', explanation: '优先用廉价静态或单测拦截，而非依赖昂贵预发。' },
      { label: '堵类不堵点', explanation: '根除同类回归，而不是只钉死一个案例。' },
    ],
    originNote: '提炼自根因分析与逃逸缺陷复盘工程实践（非单一原始帖文）。',
    tags: ['故障复盘', '根因分析', '测试缺口', '质量防线'],
  },
  'retro-annual-antifragile-reset': {
    title: '年度事前验尸与反脆弱复位',
    summary: '把年度回顾与未来 12 个月事前验尸合二为一，提前拆掉单点依赖并搭好杠铃式实验组合。',
    whenToUse: '年末战略重置，或为团队/独立事业开启新一年规划之时。',
    avoidWhen: '轻量的每周任务整理或常规小迭代规划。',
    prompt: `执行一次年度反脆弱复位：把清醒的年度回顾与未来 12 个月的前瞻事前验尸（pre-mortem）结合起来。

过去一年的高光、伤疤与精力分布：
{{year_summary}}

下一年的初步计划草案：
{{next_year_plan}}

输出 5 个聚焦章节：
1. **放大 vs 退役**：3 个经验证能持续复利的好习惯/打法 + 3 个必须立刻退役的脆弱承诺。
2. **事前验尸（一年后回头看）**：假设下一年惨败，结合我过去真实暴露过的模式写出 4 条最可信的失败剧本。
3. **单点故障清单**：找出任何一处一旦崩掉就拖垮全年的收入、技能、健康、关系或工具依赖。
4. **杠铃组合设计**：配平 2 个极度稳健的安全底盘 + 2 个下行封顶、上行非对称的探索实验。
5. **Q1 起手三步与预警绊线**：新年头 30 天的 3 个具体动作及早期失控预警信号。`,
    variables: [
      { name: 'year_summary', label: '过去一年总结', placeholder: '80% 收入依赖单一客户；发布了旗舰工具；10 月彻底过劳崩盘……' },
      { name: 'next_year_plan', label: '来年计划草案', placeholder: '产品收入翻倍、招 1 名工程师、参加 3 场技术大会演讲。' },
    ],
    anatomy: [
      { label: '以过去照未来', explanation: '把真实踩过的伤疤直接喂进下一年验尸推演。' },
      { label: '单点脆弱扫描', explanation: '暴露隐藏在宏大规划底下的致命集中度风险。' },
      { label: '杠铃风险结构', explanation: '守住生存底盘，同时保留爆发性上行空间。' },
    ],
    originNote: '提炼自 Gary Klein 事前验尸法与年度反脆弱复盘框架（非单一原始帖文）。',
    tags: ['年度复盘', '事前验尸', '复盘', '反脆弱规划'],
  },
};

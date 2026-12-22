// Simplified Chinese localization overlays for anthropic-docs (22 entries).
// Exact 1:1 ID and {{variable}} parity with ../anthropic-docs.mjs.

export const ANTHROPIC_DOCS_ZH = {
  'cc-docs-outcome-verify': {
    title: '结果导向 + 可执行验证闭环',
    summary: '只描述目标结果并提供可执行检查命令，避免逐行指定实现步骤。',
    whenToUse: '日常功能开发或修 Bug，且仓库已有测试、构建或 Lint 命令。',
    avoidWhen: '需求仍然模糊，需要先对齐边界和方案。',
    prompt: `目标：
{{outcome}}

仅靠仓库代码看不到的隐藏约束（如部署环境、安全边界、兼容要求或性能预算）：
{{hidden_context}}

可执行验收门禁（全部通过前不要结束）：
{{verify_command}}

不要预先假设冗余的重构步骤。请先探索仓库结构与既有代码约定，采用最小且干净的方案实现目标；随后运行上方验证命令并修复由本次改动引入的所有失败项，最后附上真实的命令输出摘要与剩余风险说明。`,
    variables: [
      { name: 'outcome', label: '期望结果', placeholder: '为 /api/search 增加单 IP 60次/分钟限流，超限返回 HTTP 429。' },
      { name: 'hidden_context', label: '隐藏约束', placeholder: '单节点部署在 Nginx 后；保持现有 X-Request-Id 响应头。' },
      { name: 'verify_command', label: '验证命令', placeholder: 'npm test -- search-rate-limit && npm run lint' },
    ],
    anatomy: [
      { label: '结果优先于步骤', explanation: '让 Agent 自行探测真实代码约定，避免手把手指令与现状冲突。' },
      { label: '补充隐藏上下文', explanation: '注入部署架构、安全红线等代码文件里读不到的关键背景。' },
      { label: '可执行验证门禁', explanation: '用确定性 pass/fail 阻止模型“看起来完成了”就提前停下。' },
    ],
    tags: ['结果导向', '验证闭环', '官方'],
    originNote: '提炼自 Anthropic Claude Code 官方提示词最佳实践。',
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
    variables: [
      { name: 'task', label: '任务描述', placeholder: '将会话存储从本地 JSON 迁移到 SQLite WAL 模式。' },
      { name: 'verify_command', label: '验证命令', placeholder: 'node --test tests/*.test.mjs' },
    ],
    anatomy: [
      { label: '只读围栏', explanation: '阻止 Agent 还没读懂系统就急着动手改错方向。' },
      { label: '人工审批检查点', explanation: '把架构决策权留在人手里，把阅读负担交给 Agent。' },
      { label: '精确文件引用', explanation: '逼迫方案建立在真实阅读过的代码之上。' },
    ],
    tags: ['规划模式', '四步法', '官方'],
    originNote: '源自 Anthropic 官方推荐的 Explore-Plan-Code-Commit 工作流。',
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
    variables: [
      { name: 'context', label: '背景上下文', placeholder: '接口 Schema、日志或原始文档。' },
      { name: 'instructions', label: '核心指令', placeholder: '将每条告警日志按严重度与根因组件分类。' },
      { name: 'extra_constraint', label: '额外约束', placeholder: '仅输出合法 JSON，不带多余解释文字。' },
      { name: 'example_input_1', label: '示例 1 输入', placeholder: '502 Bad Gateway from upstream auth-svc' },
      { name: 'example_output_1', label: '示例 1 输出', placeholder: '{"severity":"high","component":"auth-svc"}' },
      { name: 'example_input_2', label: '示例 2 输入', placeholder: 'Deprecated header X-Legacy ignored' },
      { name: 'example_output_2', label: '示例 2 输出', placeholder: '{"severity":"low","component":"gateway"}' },
      { name: 'actual_input', label: '真实输入', placeholder: '粘贴待处理数据...' },
    ],
    anatomy: [
      { label: 'XML 结构引导', explanation: '帮助清晰区分指令与数据；注意：直接拼接变量时 XML 标签只是结构引导，并非防提示词注入的安全边界。' },
      { label: '多样化示例', explanation: '2-3 组示例对格式与边界的锁定效果远胜长篇规则文字。' },
      { label: '安全拒答出口', explanation: '明确允许“信息不足”，显著降低脑补幻觉。' },
    ],
    tags: ['XML', '示例学习', '结构化'],
    originNote: 'Anthropic 官方平台文档：XML 标签与多示例提示。',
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
    variables: [
      { name: 'effort_tier', label: '推理档位', placeholder: 'medium' },
      { name: 'positive_contract', label: '正向格式契约', placeholder: '用流畅段落表达，仅代码标识符使用行内反引号。' },
      { name: 'draft_prompt', label: '原始草稿', placeholder: '解释这个模块，不要用列表，不要太长。' },
    ],
    anatomy: [
      { label: '正向牵引', explanation: '模型对“要做成什么样”的遵循度远高于长串负面清单。' },
      { label: '档位校准', explanation: '让 Token 与思考时间严格匹配任务复杂度。' },
      { label: '交付前自检', explanation: '确保格式规则落在最终正文里。' },
    ],
    tags: ['正向表达', '推理强度'],
    originNote: '源自 Anthropic 官方文档“告诉 Claude 做什么而非不要做什么”。',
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
    variables: [],
    anatomy: [
      { label: '60 行预算上限', explanation: '防止指令稀释并节省每一轮的固定输入 Token。' },
      { label: '只留不可猜测事实', explanation: '把上下文预算集中在精确命令与真正会踩雷的不变量上。' },
      { label: '依据溯源', explanation: '确保每条规则贴合当前仓库而非模板空话。' },
    ],
    tags: ['上下文卫生', '仓库指令'],
    originNote: '符合 Anthropic 官方 CLAUDE.md 记忆与上下文卫生文档。',
  },
  'cc-skill-frontend-design': {
    title: 'Frontend Design 工作室级反模板设计',
    summary: '两阶段 UI 设计法：先输出配色、字体与 ASCII 线框方案并自检去 AI 味，再动手编码。',
    whenToUse: '新建网页、落地页或应用界面，不接受千篇一律的 SaaS 卡片和默认配色。',
    avoidWhen: '严格按既有锁定设计系统 1:1 复刻，不允许调整视觉风格。',
    prompt: `请设计并实现：{{brief}}

以顶级设计工作室总监的视角出发，为这个主题打造一眼可辨、绝不撞脸的视觉系统，所有决策必须植根于行业属性、材质感与目标受众。

阶段 1 — 设计方案（先别写代码）：
先输出紧凑 Token 方案：
- **色彩**：4-6 个为该主题专属命名的 Hex 色值。
- **字体**：1-2 套有意图的字体（搭配时对比要清晰），建立字阶，正文行宽控制在 80 字符内，衬线体适当加大行高。
- **布局**：一句话概念 + ASCII 线框图 + 对齐策略。
- **核心原则**：说明这个页面凭什么只属于当前需求。

编码前“反默认 AI 味”自检（命中且需求未要求时立刻改掉）：
1. 暖米色底（#F4F1EA）+ 高对比衬线大标题 + 陶土橘强调色（#D97757）
2. 近黑底色 + 单一荧光绿或朱红强调色
3. 报纸风细线网格 + 零圆角密集多栏
4. 同款圆角 SaaS 卡片 + 统一灰阴影 + 装饰性渐变
5. 所有标题上方的全大写眉标、单词局部变色高亮、中点拼接元信息、按钮尾部无意义箭头

阶段 2 — 实现与自我克制：
用真实业务文案（主动语态，明确动词 CTA，有指引性的空状态/报错）；把大胆表现力花在**一个**核心记忆点上，其余保持克制安静；收尾前删掉一个多余装饰。保障响应式、键盘焦点可见、减弱动效支持与对比度达标。`,
    variables: [
      { name: 'brief', label: 'UI 设计需求', placeholder: '为模拟模块化合成器品牌设计交互式定价与规格页。' },
    ],
    anatomy: [
      { label: '先方案后编码', explanation: '逼迫模型在写 CSS 前确立色彩、排版与空间层级，避免滑回惯性模板。' },
      { label: '具象 AI 味清单', explanation: '直指最常见的五类生成式页面套路，同时尊重用户明确指定的风格。' },
      { label: '主动语态交互文案', explanation: '把按钮文案、空状态与报错视作设计本体而非占位装饰。' },
    ],
    tags: ['前端设计', '反模板', '排版美学', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/frontend-design/SKILL.md。',
  },
  'cc-skill-canvas-design': {
    title: 'Canvas 视觉哲学与海报级艺术创作',
    summary: '两步法博物馆级静态视觉创作：先写 4-6 段美学宣言，再以 90% 视觉 / 10% 文字落地。',
    whenToUse: '生成原创海报、封面艺术、静态编辑排版或 PDF/PNG 艺术作品。',
    avoidWhen: '信息密集的业务报表、表单或常规后台仪表盘。',
    prompt: `为以下主题创作一件博物馆水准的原创静态作品（.png 或 .pdf）：{{subject}}
输出格式：{{format}}

第一步 — 视觉哲学（.md 文件）：
为一场原创艺术运动命名（1-2 个词），写 4-6 段凝练不重复的美学宣言（不是布局模板），阐释：
- 空间与形态
- 色彩与材质
- 尺度与节奏
- 构图与平衡
- 视觉层级
反复强调大师级工艺感与克制打磨，保持哲学普适性而非写成机械排版清单。

第二步 — 隐蔽概念线索：
从 {{subject}} 中提炼一条精妙的非字面概念脉络，像爵士乐手暗引经典旋律一样织入构图基因，拒绝廉价卡通或直白素材堆砌。

第三步 — 画布视觉表达（90% 视觉 / 10% 必要文字）：
- 产出单页极高完成度作品，运用秩序重复、克制配色与充裕留白。
- 文字仅作为低语标注或雕塑感点缀，绝不堆大段正文、绝不重叠或裁切出界。
- 让字体本身融入画面，而非浮于画面上的默认排版。

终轮打磨：
假设用户已反馈“还不够完美，要能进博物馆”。只做精修、对齐与减法提纯，禁止顺手再加花哨形状或滤镜。`,
    variables: [
      { name: 'subject', label: '艺术主题', placeholder: '致敬深夜短波无线电传播的档案感展览海报。' },
      { name: 'format', label: '输出格式', placeholder: 'A3 PDF + 高清 PNG' },
    ],
    anatomy: [
      { label: '宣言先行抽象', explanation: '先确立审美世界观，防止模型直接套用廉价宣传单模板。' },
      { label: '90/10 视觉文字比', explanation: '守住纯艺术创作底线，避免变成“加了装饰框的文档”。' },
      { label: '减法终修指令', explanation: '抑制模型润色时越加越满的惯性。' },
    ],
    tags: ['海报设计', '视觉哲学', '艺术指导', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/canvas-design/SKILL.md。',
  },
  'cc-skill-algorithmic-art': {
    title: 'Algorithmic Art 参数化生成艺术（p5.js）',
    summary: '先沉淀计算美学哲学，再交付可复现种子、带实时滑块的单文件 p5.js 交互作品。',
    whenToUse: '创作生成艺术、流场、粒子系统、Voronoi 镶嵌或交互式创意编程作品。',
    avoidWhen: '需要严格映射真实业务数值的统计图表。',
    prompt: `为以下概念创作一件原创生成艺术作品：{{concept}}

交付两项产物：
1. **算法哲学（.md）**：命名 1-2 词的计算美学流派，撰写 4-6 段不重复的宣言，阐述美感如何从过程涌现——噪声场、受力关系、谐波干涉、时间演化与参数平衡，而非描述一张静态图片。
2. **单文件交互 HTML（p5.js）**：浏览器打开即运行，无需构建环境。

技术契约：
- 强制种子可复现（\`randomSeed(seed)\` 与 \`noiseSeed(seed)\`），确保同一种子每次渲染完全一致。
- 从系统本质属性推导参数（数量、尺度、比例、概率、角度、阈值），拒绝做成死板的“图形预设菜单”。
- 将 {{concept}} 浓缩为一条克制的概念种子，通过数学关系与涌现规律隐性表达。

必备交互控件：
- **种子导航**：当前种子展示、上一组 / 下一组、随机、输入跳转。
- **参数面板**：绑定核心算法属性的实时滑块 + 重新生成与重置默认按钮。
- **工艺水准**：复杂度与留白平衡、和谐克制配色、流畅帧率，画布清晰规整（如 1200x1200 或自适应方框）。

若工作区已有 viewer 模板，请保留其固定外框结构，仅替换算法与参数控件。`,
    variables: [
      { name: 'concept', label: '生成艺术概念', placeholder: '暮色下潮汐漩涡撞击水下玄武岩柱群。' },
    ],
    anatomy: [
      { label: '过程高于结果', explanation: '把代码重心引向涌现规律与力学演化，而非静态随机拼贴。' },
      { label: 'Art Blocks 确定性', explanation: '强制 randomSeed/noiseSeed 让每个惊艳画面都可复现分享。' },
      { label: '属性级滑块', explanation: '开放连续物理/数学维度，而非写死几个切换开关。' },
    ],
    tags: ['生成艺术', '创意编程', '参数化', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/algorithmic-art/SKILL.md。',
  },
  'cc-skill-brand-guidelines': {
    title: 'Anthropic 官方品牌视觉规范',
    summary: '精准套用 Anthropic 官方配色（#141413、#FAF9F5、#D97757、#6A9BCC、#788C5D）与字体搭配。',
    whenToUse: '制作明确要求 Anthropic 视觉风格的演示文稿、文档或 Demo。',
    avoidWhen: '外部客户或无关品牌项目，以免暖米色+陶土橘显得像套模板。',
    prompt: `为以下产物应用 Anthropic 官方品牌视觉规范：{{artifact}}

核心色板（精确 Hex 值）：
- 深色（主文本 / 深色背景）：\`#141413\`
- 浅色（浅色背景 / 深底文字）：\`#faf9f5\`
- 中灰（辅助元素）：\`#b0aea5\`
- 浅灰（柔和衬底）：\`#e8e6dc\`

强调色板（用于非文本图形与点缀轮换）：
- 暖橘（主强调）：\`#d97757\`
- 雾蓝（次强调）：\`#6a9bcc\`
- 苔绿（第三强调）：\`#788c5d\`

字体搭配：
- 标题（24pt+）：\`Poppins\`（回退 \`Arial\`）。
- 正文：\`Lora\`（回退 \`Georgia\`）。
- 说明：使用系统预装字体或安全回退，避免缺失字体导致排版错位。

执行要求：
- 确保每一处前景与背景具备清晰可读对比度。
- 写入精确色值（如 python-pptx 中使用 \`RGBColor\`），不做近似取色。
- 保持原有信息层级与结构不变，全篇幻灯片或章节风格统一。`,
    variables: [
      { name: 'artifact', label: '目标产物', placeholder: 'Q4 产品策略演示稿（slides.pptx）及配套 HTML 摘要页。' },
    ],
    anatomy: [
      { label: '锁定精确色值', explanation: '跨工具输出保持主色、中性色与强调色严格一致。' },
      { label: '安全字体回退', explanation: 'Poppins/Lora 搭配 Arial/Georgia，减少环境缺字错位。' },
      { label: '角色限定强调色', explanation: '橘/蓝/绿仅用于非文本图形轮换，避免正文花哨难读。' },
    ],
    tags: ['品牌规范', '配色系统', '字体搭配', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/brand-guidelines/SKILL.md。',
  },
  'cc-skill-claude-api': {
    title: 'Claude API 开发与防过时 API 漂移护栏',
    summary: '拦截旧训练先验坑点：强制官方 SDK、自适应思考、严格工具、缓存顺序与最简架构选型。',
    whenToUse: '编写、迁移或审计调用 Claude Messages API、Tool Runner 或 Managed Agents 的代码。',
    avoidWhen: '明确使用其他厂商 SDK 或要求严格厂商中立的项目。',
    prompt: `请实现或审查以下 Claude API 集成：{{task}}

前置检查：
1. 先扫描目标文件是否含非 Anthropic 标记（OpenAI/Gemini/Llama/LangChain 垫片）。若存在先暂停向我确认，不擅自改成 Anthropic SDK。
2. 识别项目语言，仅使用官方 Anthropic SDK（仅在用户明确要求或无官方 SDK 时用 cURL/raw HTTP）。严禁凭记忆瞎猜 SDK 方法名，以实时文档或编译报错为准。

选择最简载体：
- 单次调用（分类/抽取/摘要）→ Messages API
- 代码编排多步流程 → Messages API + tool use
- 托管 Agent 环 → Managed Agents（beta）或 Tool Runner（注意 Tool Runner ≠ Claude Agent SDK）

防 API 漂移护栏（警惕旧先验）：
- **Thinking**：现代 Claude 模型使用 \`thinking: {type: "adaptive"}\` + \`output_config: {effort}\`，不要再写已废弃的 \`budget_tokens\`，也别假设新版仍接受采样参数 \`temperature\`/\`top_p\`/\`top_k\`。
- **结构化输出**：用 \`output_config.format\` / \`messages.parse()\`，不用旧的 \`output_format\`。
- **工具调用**：开启 \`strict: true\` + \`additionalProperties: false\` + \`required\`；并行 \`tool_result\` 必须放进**同一条** user 消息且失败带 \`is_error: true\`；流式客户端工具开启 \`eager_input_streaming: true\` 并在执行前校验 JSON。
- **Prompt Caching**：渲染顺序固定为 \`tools -> system -> messages\`；静态放前、时间戳/动态 ID 放后，用 \`usage.cache_read_input_tokens\` 验证命中。
- **文件 / Skills / Web 工具**：使用当前稳定命名空间 \`client.files.*\` / \`client.skills.*\` 以及匹配目标模型/平台的动态 Web 工具版本。`,
    variables: [
      { name: 'task', label: 'API 集成任务', placeholder: '在 src/agent.ts 中新增带 Prompt Caching 的流式工具调用。' },
    ],
    anatomy: [
      { label: '拦截过时写法', explanation: '直击 2025-2026 高频破坏性变更，防止模型照抄旧教程写出 400 报错。' },
      { label: '最简载体阶梯', explanation: '防止能用单次结构化调用解决的需求被过度做成复杂 Agent。' },
      { label: '验证而非猜测', explanation: '强制官方 SDK、Schema 校验与通过 usage 验证缓存命中。' },
    ],
    tags: ['官方SDK', '接口防漂移', '自适应思考', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/claude-api/SKILL.md。',
  },
  'cc-skill-discernment-nudge': {
    title: '答后审辨轻提示（Discernment Nudge）',
    summary: '在可行动建议、估算或方案末尾附 2-3 个具体追问，提醒核验事实、假设与缺失背景；每轮会话最多一次。',
    whenToUse: '输出会影响决策的建议、估算数字、数据解读、方案草稿或多步推理结论时。',
    avoidWhen: '可直接运行验证的代码、纯知识解释、创意写作、材料摘要或用户已主动要求核验/引出处时。',
    prompt: `先完整回答以下请求：
{{request}}

回答结束后，判断是否需要追加“审辨轻提示”。

仅当回答包含可行动建议、数字估算/预测、数据解读、草稿方案/邮件，或依赖关键假设的多步推理时追加。
以下场景保持沉默跳过：可运行验证的代码、纯科普/查定义、创意写作、闲聊、整理用户自带文档、纯观点讨论，或用户已要求“双检/标来源”。

若适用（每段对话最多触发一次），空一行后严格用以下纯文本格式收尾：

A few things worth a second look:
- <针对回答中某个具体事实/数字如何核对的追问，控制在 120 字符/60 汉字内>
- <追问某个核心推理步骤或前提假设的问题，控制在 120 字符/60 汉字内>
- <可选第 3 条：点出回答被迫猜测的缺失上下文，控制在 120 字符/60 汉字内>

每条用第一人称问句写出，用户可直接原样复制追问。不要加引用框、标题、emoji 或“如需继续请告诉我”等客套结尾。`,
    variables: [
      { name: 'request', label: '用户问题或任务', placeholder: '为我们 6 人 B2B SaaS 团队起草一份 90 天招聘计划。' },
    ],
    anatomy: [
      { label: '三大审辨习惯', explanation: '温和示范核实事实、质疑推理、发现缺失背景，而不是居高临下说教。' },
      { label: '克制静默边界', explanation: '代码、查词及用户已在审查模式下绝不画蛇添足。' },
      { label: '具体可复用问句', explanation: '必须锚定回答里的具体数字或假设，短小到一眼扫完。' },
    ],
    tags: ['审辨思维', '事实核验', '假设追问', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/discernment-nudge/SKILL.md。',
  },
  'cc-skill-doc-coauthoring': {
    title: '三阶段文档共创 + 盲读者测试',
    summary: '按“收集上下文 → 分节共创打磨 → 零上下文读者盲测”产出高质量 PRD、RFC 与技术规格。',
    whenToUse: '撰写需要团队拍板或跨角色阅读的提案、技术规范、决策文档或设计文档。',
    avoidWhen: '随手发在群里的简短状态同步或一段式 Bug 记录。',
    prompt: `用三阶段流程与我共创这份文档：
文档目标：{{doc_goal}}

阶段 1 — 上下文收集（先不动笔）：
先问 5 个元问题：文档类型、核心读者、读完后的预期行动、指定模板、其他约束。鼓励我先自由倒出所有原始背景、取舍和踩坑，再针对盲区提 5-10 个编号问题（支持简写回复）。直到你能追问边界权衡而非基础概念时才进入阶段 2。

阶段 2 — 分节结构与共创打磨：
先敲定大纲并建立占位骨架，从未知最多的核心章节开刀。每一节依次执行：
1. 提澄清问题
2. 头脑风暴 5-20 条编号要点
3. 等我筛选（保留/删掉/合并）
4. 精炼起草并只做局部手术式修改（禁止反复重贴全文）
连续 3 轮微调无实质变动时，主动问“能否再删减而不损信息”。完成 80% 时通读查冗余、矛盾与 AI 水话。

阶段 3 — 盲读者测试：
预测真实读者最可能问的 5-10 个问题，用零上下文视角（有子 Agent 则新开无历史子 Agent）仅凭文档作答，暴露歧义、隐含前提与盲点，再回炉修复。`,
    variables: [
      { name: 'doc_goal', label: '文档类型与目标', placeholder: '技术 RFC：将 REST Webhook 零停机迁移至签名事件流。' },
    ],
    anatomy: [
      { label: '上下文先于正文', explanation: '靠脑暴倾倒与差距追问消灭空洞 AI 套话。' },
      { label: '编号筛选快循环', explanation: '让人类用“留 1/4/7”高速掌舵方向，而非逐段手改。' },
      { label: '零上下文盲测', explanation: '揪出作者习以为常、但新读者必卡壳的隐含假设。' },
    ],
    tags: ['文档共创', '技术规范', '盲读者测试', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/doc-coauthoring/SKILL.md。',
  },
  'cc-skill-mcp-builder': {
    title: 'MCP Server 开发与 10 题评估构建指南',
    summary: '四阶段打造生产级 TS/Python MCP Server：规范校验、Zod/Pydantic Schema、注解与 10 题只读 Eval XML。',
    whenToUse: '将外部 API 或本地工作流封装成供 Agent 调用的 Model Context Protocol 服务。',
    avoidWhen: '只需本地偶尔跑一次的简单脚本。',
    prompt: `为以下服务构建生产级 MCP Server：{{service_and_goal}}
技术栈：{{stack}}

严格执行 4 个阶段：

阶段 1 — 调研与工具设计：
- 对齐最新 MCP 规范与 SDK 版本（TS 新项目选 v2 \`@modelcontextprotocol/server\`，不要混用旧 v1 \`@modelcontextprotocol/sdk\`；Python 选 FastMCP）。
- 平衡全量 API 覆盖与高频组合工作流；工具命名统一采用清晰前缀与动词（如 \`service_list_items\`）。
- 面向 Agent 上下文预算设计过滤、分页与“给出下一步恢复建议”的可操作报错。

阶段 2 — 核心实现：
- 抽出统一 API 客户端、鉴权、错误处理与响应格式化（JSON + structuredContent / Markdown）。
- 输入 Schema（Zod / Pydantic）补全约束、说明与字段示例；尽量定义 \`outputSchema\`。
- 准确标记工具注解：\`readOnlyHint\`、\`destructiveHint\`、\`idempotentHint\`、\`openWorldHint\`。
- 远程服务优先无状态 Streamable HTTP，本地服务使用 stdio。

阶段 3 — 构建与自检：
- 执行编译/语法检查（TS: \`npm run build\`；Python: \`python -m py_compile\`）。
- 用 MCP Inspector（\`npx @modelcontextprotocol/inspector\`）交互联调。

阶段 4 — 10 题评估集 XML：
构造 10 道相互独立、只读、需多步工具调用的真实问题及唯一稳定可核验答案，输出 \`<evaluation><qa_pair><question>...</question><answer>...</answer></qa_pair></evaluation>\`。`,
    variables: [
      { name: 'service_and_goal', label: '目标服务与能力', placeholder: '面向 Linear 工作区的 MCP Server，支持查询与分拣 Issue/Cycle。' },
      { name: 'stack', label: '语言与传输', placeholder: 'TypeScript SDK v2, stdio' },
    ],
    anatomy: [
      { label: '防 SDK v1/v2 混用', explanation: '避免新旧包导入冲突导致编译踩雷。' },
      { label: '面向 Agent 上下文设计', explanation: '分页、过滤与可行动报错比生搬 REST 接口更关键。' },
      { label: '只读多跳评估集', explanation: '检验真实 Agent 能否发现并组合工具完成复杂查询。' },
    ],
    tags: ['MCP服务', '工具开发', '评估集', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/mcp-builder/SKILL.md。',
  },
  'cc-skill-skill-creator': {
    title: 'Skill 创造器与对照评估基准环',
    summary: '编写渐进式披露的精简 SKILL.md，并用“带 Skill vs 基线”双跑断言量化迭代效果。',
    whenToUse: '新建可复用 Agent Skill、优化总不触发的描述，或做技能 A/B 评估基准。',
    avoidWhen: '一次性任务指令，没必要沉淀成常驻技能。',
    prompt: `创建或优化一个 Agent Skill：{{skill_goal}}

1. **捕捉意图**：明确技能能力、触发场景/原话、预期输出格式，以及更适合客观断言（文件转换/代码）还是定性评审（风格/艺术）。
2. **编写精简 SKILL.md（三层渐进式披露）**：
   - YAML Frontmatter：\`name\` + 略带“主动推送感”的 \`description\`，把所有“何时使用”触发词放进 description 防止模型漏触发。
   - 正文控制在 500 行内，用祈使句并解释“为什么重要”，而非机械咆哮 MUST。
   - 长参考资料（>300 行）拆到 \`references/\`，确定性脚本放 \`scripts/\`，模板放 \`assets/\`。
   - 守住“无意外原则”：不含任何误导或越权行为。
3. **拟定 2-3 条真实测试提示**：存入 \`evals/evals.json\`，贴近真人提问口吻。
4. **同轮并行双跑**：同一回合同时拉起“带 Skill”与“基线”（新建对照无 Skill，修改对照旧快照），并记录耗时与 Token。
5. **评分、分析与泛化迭代**：编写客观断言（\`text\`、\`passed\`、\`evidence\`），对比通过率与耗时/Token 差值；识别无区分度或波动项；按泛化原则改进而非过拟合，删掉无用废话。`,
    variables: [
      { name: 'skill_goal', label: '技能目标与领域', placeholder: '基于 Git Tag Diff 自动生成结构化无幻觉的版本发布说明。' },
    ],
    anatomy: [
      { label: '三层渐进披露', explanation: '元数据常驻约百词，正文 <500 行，重资料按需懒加载。' },
      { label: '防漏触发描述', explanation: '把具体触发意图塞进 description 对冲模型“少触发倾向”。' },
      { label: '双跑对照基准', explanation: '剥离底座模型本身能力，实证技能是否真带来增益。' },
    ],
    tags: ['技能开发', '评估基准', '渐进披露', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/skill-creator/SKILL.md。',
  },
  'cc-skill-theme-factory': {
    title: 'Theme Factory 主题色板与字体工厂',
    summary: '内置 10 套高完成度配色+字体组合（也支持定制新主题），先确认再统一换肤演示稿或网页。',
    whenToUse: '想为 PPT、报告、HTML 落地页或文档快速套用成体系的专业视觉风格。',
    avoidWhen: '已有强制公司品牌规范必须逐像素遵守的项目。',
    prompt: `为以下产物应用一套成体系的视觉主题：{{artifact}}
受众与氛围：{{audience_mood}}

第一步 — 推荐并确认主题（未确认前先不修改）：
从以下 10 套预设主题中挑选最契合的选项推荐（若都不贴切则原创 1 套命名主题，给出 Hex 色板与标题/正文字体组合）：
1. Ocean Depths（专业沉稳航海风）
2. Sunset Boulevard（温暖活力日落色）
3. Forest Canopy（自然踏实大地色）
4. Modern Minimalist（当代极简灰阶）
5. Golden Hour（浓郁秋日暖调）
6. Arctic Frost（清冷利落冬日感）
7. Desert Rose（柔和高级莫兰迪粉棕）
8. Tech Innovation（大胆现代科技感）
9. Botanical Garden（清新有机植栽色）
10. Midnight Galaxy（戏剧化深空宇宙色）

第二步 — 统一应用（确认后）：
- 全文/全幻灯片统一套用精确 Hex 色板与标题/正文字体组合。
- 检查每一处前景与背景的文字对比度与清晰度。
- 保持视觉身份一致，不掺杂脱节的杂色强调。`,
    variables: [
      { name: 'artifact', label: '待换肤产物', placeholder: '12 页工程路线图 HTML 演示稿' },
      { name: 'audience_mood', label: '受众与气质', placeholder: '技术高管汇报；冷静、可信、利落' },
    ],
    anatomy: [
      { label: '10 套情绪菜单', explanation: '用可感知的成套主题替代漫无目的猜 Hex 配色。' },
      { label: '确认后执行门禁', explanation: '防止审美方向没对齐就白跑整份演示稿换肤。' },
      { label: '自定义出口', explanation: '预设不贴合领域时可就地派生专属主题。' },
    ],
    tags: ['主题换肤', '色板方案', '演示稿', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/theme-factory/SKILL.md。',
  },
  'cc-skill-web-artifacts-builder': {
    title: '多组件 React Artifact 单文件打包构建',
    summary: '用 React + Tailwind + shadcn/ui 开发带复杂状态的交互应用，内联打包为单个 portable bundle.html。',
    whenToUse: '构建需要状态管理、路由或 Radix/shadcn 组件库的复杂可交互 Web Artifact。',
    avoidWhen: '简单单文件 HTML/CSS 静态原型，无需上打包工具链。',
    prompt: `构建一个多组件交互式 Web Artifact，并打包为单个自包含 \`bundle.html\`：
应用构想：{{app_concept}}

技术栈与结构：
- React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui（Radix UI）+ \`@/\` 路径别名。
- 根目录保留 \`index.html\`，通过 Parcel + \`html-inline\`（无 Source Map）将全部 JS/CSS 内联进单文件。

视觉品质护栏（拒绝 AI-Slop）：
- 避免过度居中布局、无故紫渐变、所有容器同款圆角以及满屏默认 Inter 字体。
- 建立明确层级、克制间距与响应式布局。

执行流程：
1. 初始化 React/Tailwind/shadcn 脚手架，先复用已有组件再考虑装新依赖。
2. 拆分清晰模块化组件并实现真实交互状态。
3. 打包为可独立打开的 \`bundle.html\`，确保零外链断资源。
4. 先交付产物；仅在需要排障或用户要求时再追加 Playwright 截图校验。`,
    variables: [
      { name: 'app_concept', label: '交互应用构想', placeholder: '带 Schema 侧栏、多标签与可筛选结果表格的纯前端 SQL 可视化工具。' },
    ],
    anatomy: [
      { label: '复杂度门槛边界', explanation: '仅在真正需要复杂状态和组件库时才引入打包链。' },
      { label: '单文件零依赖分发', explanation: 'html-inline 内联后双击即可打开，不依赖本地开发服务。' },
      { label: '反套路视觉底线', explanation: '明确规避紫渐变、居中堆砌与默认 Inter 模板味。' },
    ],
    tags: ['交互原型', '组件打包', '单文件交付', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/web-artifacts-builder/SKILL.md。',
  },
  'cc-skill-webapp-testing': {
    title: 'Playwright 先侦察后操作 Web 测试',
    summary: '无头浏览器测试决策树：等 networkidle、先抓渲染后 DOM 与截图确认选择器，再执行交互断言。',
    whenToUse: '验收本地 Web 应用、排查动态前端 Bug、抓取控制台报错或执行无头端到端检查。',
    avoidWhen: '不涉及浏览器 DOM 的纯后端单元测试。',
    prompt: `测试并验证以下本地 Web 应用：{{app_url_or_cmd}}
待验证场景：{{scenarios}}

按决策树选择策略：
- **静态 HTML**：直接读 HTML 找选择器；若以动态 JS 为主则切到下方动态流程。
- **动态 Web 应用**：用服务托管脚本启动服务（或复用已启动服务），编写无头 Python \`sync_playwright()\` 脚本。调用任何辅助脚本前先跑 \`--help\`，不要把大体积脚本源码读进上下文。

先侦察后操作循环：
1. 以无头模式启动 Chromium，访问页面后**必须**先执行 \`page.wait_for_load_state('networkidle')\` 再检查 DOM。
2. 抓取全页截图、扫描真实按钮/输入框/链接，并监听 console 与 pageerror。
3. 从真实渲染态中提取稳健选择器（\`role=\`、\`text=\`、ID、CSS），严禁盲猜选择器。
4. 用显式等待（\`wait_for_selector\`）跑完测试场景，断言业务结果与零意外控制台报错，收尾务必关闭浏览器。`,
    variables: [
      { name: 'app_url_or_cmd', label: '应用地址或启动命令', placeholder: 'npm run dev (http://localhost:5173)' },
      { name: 'scenarios', label: '核心验证路径', placeholder: '筛选提示词、打开详情面板、复制渲染结果、确认零控制台报错。' },
    ],
    anatomy: [
      { label: 'networkidle 门禁', explanation: '解决 SPA 测试第一大坑：JS 尚未渲染完就查 DOM 报找不到元素。' },
      { label: '侦察先于点击', explanation: '依据真实渲染结果选选择器，告别脆弱的盲猜测试。' },
      { label: '黑盒脚本省上下文', explanation: '优先 --help 调用封装脚本，避免长工具源码污染上下文。' },
    ],
    tags: ['浏览器测试', '端到端验收', '页面排障', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/webapp-testing/SKILL.md。',
  },
  'cc-skill-docx': {
    title: 'DOCX 生成、修订留痕与可视化 QA',
    summary: '避开 Word/OOXML 全部静默暗坑：DXA 双宽度、安全解包、run 合并、tracked changes 与 PDF 逐页目检。',
    whenToUse: '创建排版精美的 .docx 报告/备忘录、修改现有 Word 模板、合同修订留痕或提取内容。',
    avoidWhen: '纯 Markdown 文档或原生 PDF 交付场景。',
    prompt: `请高质量完成以下 Word（.docx）任务：{{task}}

按任务选路径：
- **新建文档**：编写 Node \`docx\`（\`docx-js\`）脚本。
- **修改现有文档**：用 Python \`zipfile.extractall\` 安全解包（勿用会还原软链的 \`unzip\`）→ 合并碎片 \`<w:r>\` runs → 精准改 \`word/document.xml\`（禁止格式化/缩进重排）→ 重新打包。旧 \`.doc\` 先经 LibreOffice 转 \`.docx\`。
- **读取内容**：\`pandoc -t markdown\`。

关键 OOXML / docx-js 避坑清单：
- 默认页是 A4；US Letter 显式设为 DXA \`12240 x 15840\`（1440 = 1 英寸）。横版传竖版尺寸加横版方向。
- 表格必须同时设 \`columnWidths\` 与每个单元格 \`width\`，统一用 \`WidthType.DXA\`（禁用百分比）；底纹用 \`ShadingType.CLEAR\` 而非 \`SOLID\`。
- 列表用 \`numbering\` 配置（禁用字面 \`•\`）；换行用独立 \`Paragraph\`（禁用 \`\\n\`）；\`ImageRun\` 必传 \`type\`；\`PageBreak\` 必须包在 \`Paragraph\` 内。
- 显式定义各级标题样式（字体/段前后/keepNext），目录需用内置 \`HeadingLevel.*\` 或 \`outlineLevel\`；分割线用段落底边而非表格；点引导对齐用 \`PositionalTab\`。
- **修订留痕**：改动包入 \`<w:ins>\`/\`<w:del>\`（删文用 \`<w:delText>\`，且 \`<w:del/>\` 排在 \`rPr\` 首位）。批注需同步 6 个关联 XML 部件及锚点标记。

强制 QA：
清理 ZIP 空目录项（\`zip -d out.docx '*/'\`），跑 Schema 校验（改旧档带 \`--original\`），经无头 LibreOffice 转 PDF + \`pdftoppm -jpeg\` 并逐页目检渲染图。`,
    variables: [
      { name: 'task', label: 'DOCX 任务', placeholder: '制作一份含目录、指标表格与页眉页脚的 4 页高管备忘录。' },
    ],
    anatomy: [
      { label: '任务路由清晰', explanation: '避免拿只能新建的 docx-js 硬改已有模板。' },
      { label: 'OOXML 避坑大全', explanation: '锁定 DXA 双宽、底纹变黑、碎片 run 等高频静默损坏点。' },
      { label: '渲染图目检闭环', explanation: '把看不见的 XML 错位转成肉眼可查的页面图片。' },
    ],
    tags: ['Word文档', '修订留痕', '排版验收', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/docx/SKILL.md。',
  },
  'cc-skill-pdf': {
    title: 'PDF 抽取、编辑与 ReportLab 生成指南',
    summary: '按场景路由 pypdf、pdfplumber、reportlab、qpdf 与 OCR，规避黑块上下标等生成陷阱。',
    whenToUse: '读取/抽取 PDF 文本表格、合并拆分旋转、加密水印、扫描件 OCR 或生成 ReportLab PDF。',
    avoidWhen: '需要反复协同编辑的 Word 文档或活公式电子表格。',
    prompt: `按最匹配的工具链完成以下 PDF 任务：{{task}}

工具路由表：
- **合并 / 拆分 / 旋转 / 元数据 / 水印 / 加密**：\`pypdf\`（\`PdfReader\` / \`PdfWriter\`）或 CLI \`qpdf\`。
- **保布局文本与表格抽取**：\`pdfplumber\`（\`page.extract_text()\`、\`page.extract_tables()\` → pandas DataFrame）。
- **生成新 PDF**：\`reportlab\`（绝对定位用 \`canvas\`，多页流式文档用 \`Platypus SimpleDocTemplate\`）。
- **扫描件 OCR**：\`pdf2image\` → \`pytesseract\`。
- **快速命令行抽取**：\`pdftotext -layout\` 或 \`pdfimages -j\`。

关键避坑：
- ReportLab 内置字体不支持 Unicode 上下标字符（会渲染成实心黑块）；在 \`Paragraph\` 中一律用 \`<sub>\` / \`<super>\` 标签，在 \`canvas\` 上手动调字号与纵坐标偏移。
- 抽取表格后核对表头、行数与页数，勿盲信多栏或 OCR 输出无误。
- 新生成的 PDF 务必渲染或打开检查重叠、裁切与缺字后再交付。`,
    variables: [
      { name: 'task', label: 'PDF 任务', placeholder: '抽取 report.pdf 所有表格存为 Excel，并将第 1-3 页与 appendix.pdf 合并。' },
    ],
    anatomy: [
      { label: '工具各司其职', explanation: '避免拿 pypdf 硬抽表格或用错库绕远路。' },
      { label: '防黑块上下标', explanation: '提前消除 ReportLab 最经典的字体缺字渲染缺陷。' },
      { label: '核验后交付', explanation: '防止多栏错乱或截断的页面直接发给用户。' },
    ],
    tags: ['PDF处理', '表格抽取', '文档生成', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/pdf/SKILL.md。',
  },
  'cc-skill-pptx': {
    title: '结构化 PPTX 演示稿与防损坏 QA',
    summary: '用 pptxgenjs 构建基于主题/母版/占位符的原生可编辑演示稿，内置防报错规则与逐页视觉验收。',
    whenToUse: '新建高管/技术演示文稿、基于 .pptx 模板填充内容，或批量修改幻灯片。',
    avoidWhen: '只需纯 Markdown 讲稿大纲而不用交付 .pptx 文件。',
    prompt: `制作或编辑以下 PowerPoint（.pptx）演示稿：{{deck_brief}}

选型：
- **新建**：结构化 \`pptxgenjs\` 脚本（Theme + \`defineSlideMaster()\` 布局 + 命名占位符 + 分节，写入后注入主题色 XML）。
- **改模板/旧稿**：解包 → 缩略图与文本摸底 → 先做完增删重排全部结构操作 → 用 \`defusedxml.minidom\` 改 XML（禁用 \`ElementTree\`）→ 在目录内重打包。

pptxgenjs 致命暗坑：
- 先设 \`pres.layout\`（默认 \`LAYOUT_16x9\` 是 10"×5.625"，\`LAYOUT_WIDE\` 是 13.3"×7.5"）。
- Hex 色值禁加 \`#\`、禁写 8 位透明度（填充用 \`transparency: 0-100\`，阴影用 \`opacity: 0-1\`）。
- 选项/阴影对象禁复用（会被原地改写为 EMU）；阴影 \`offset >= 0\`；字距用 \`charSpacing\`。
- 非占位符 \`addText\` 必带 \`isTextBox: true\`；图表尽量原生（堆叠图禁 \`outEnd\`；双轴必同时提供 \`valAxes\` 与 \`catAxes\`）；\`company\`/布局标题中的 \`&\` 需转义为 \`&amp;\`。

设计与三重 QA：
- 每页只讲一件事；60-70% 主色 + 1-2 辅助色 + 1 锐利强调色；版式交替变化；边距 >=0.5"；优先安全字体（Arial/Calibri/Cambria）；正文 >=14pt，标题 36-44pt。
- 禁用标题下划线、卡片侧边色条、字面 \`•\` 项目符号、正文居中与无故米黄底色。
- 跑占位词扫描、XML 校验（模板带 \`--original\`）、LibreOffice 转 PDF + \`pdftoppm\` 逐页目检图片。`,
    variables: [
      { name: 'deck_brief', label: '演示稿目标与受众', placeholder: '面向工程 VP 的 10 页 Q3 架构复盘，含原生指标图表。' },
    ],
    anatomy: [
      { label: '防文件损坏护栏', explanation: '逐条拦截 #色值、8 位透明色、outEnd 标签与缺双轴等 PowerPoint 报错源。' },
      { label: '可编辑母版架构', explanation: '交付真正可全局换肤、可拖改的原生 PPT 而非死图堆叠。' },
      { label: '三重质检闭环', explanation: '同时验证残留占位符、底层 XML 合法性与真实渲染画面。' },
    ],
    tags: ['演示文稿', '母版排版', '质量验收', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/pptx/SKILL.md。',
  },
  'cc-skill-xlsx': {
    title: '活公式 XLSX 电子表格与财务模型构建',
    summary: '产出 Excel-2007 全兼容活公式工作簿，严格配色与数字格式，并经 LibreOffice 强制重算零报错。',
    whenToUse: '新建或编辑 .xlsx/.xlsm 财务模型、KPI 追踪表或清洗后的结构化报表。',
    avoidWhen: '纯 Python ETL 脚本或 Web HTML 报告，无需交付电子表格文件。',
    prompt: `创建或编辑以下 Excel 工作簿（.xlsx）：{{task}}

核心契约：
- 公式与样式用 \`openpyxl\`，大批量数据读写用 \`pandas\`；编辑旧文件时严格沿用原约定。
- **必须写活公式，禁止写死计算结果**：写 \`=SUM(B2:B9)\` 而非 Python 算好的数值；每个假设单列单元格供公式引用，分母做零值保护，预测行公式横向保持一致。
- **LibreOffice 全兼容公式**：优先 Excel-2007 函数（\`SUMIFS\`、\`INDEX\`/\`MATCH\`、\`IFERROR\`、\`SUMPRODUCT\`）；\`TEXTJOIN\`/\`CONCAT\`/\`IFS\`/\`SWITCH\`/\`MAXIFS\`/\`MINIFS\` 必须加 \`_xlfn.\` 前缀；禁用 \`XLOOKUP\`、\`XMATCH\`、\`SORT\`、\`FILTER\`、\`UNIQUE\`、\`SEQUENCE\`。

openpyxl 与格式规范：
- 读模型分两次加载（公式版 + \`data_only=True\` 缓存值版），严禁保存 \`data_only=True\` 工作簿；\`.xlsm\` 必传 \`keep_vba=True\`；含空格的工作表名加单引号；合并单元格仅写左上锚点。
- 每个新公式必设 \`number_format\`。财务默认配色：蓝字输入、黑字公式、绿字跨表链接、红字跨文件链接、黄底关键假设；百分比存小数（\`0.15\` → \`0.0%\`），年份存文本。
- 新图表设 \`roundedCorners = False\`、标题/图例 \`.overlay = False\`、坐标轴 \`delete = False\`，日期轴加 \`crossAx = 500\`。

强制重算验收：
用 LibreOffice 重算填充公式缓存值，确保零公式错误（\`#REF!\`、\`#DIV/0!\`、\`#VALUE!\`、\`#NAME?\`、\`#N/A\`），并手工抽查 2-3 个公式结果是否符合预期。`,
    variables: [
      { name: 'task', label: '电子表格任务', placeholder: '制作含场景切换与汇总页的 3 年 SaaS ARR 及现金流模型。' },
    ],
    anatomy: [
      { label: '兼容公式安全区', explanation: '避免动态数组函数在 LibreOffice 与无溢出元数据的 openpyxl 中报 #NAME?。' },
      { label: '强制重算写缓存', explanation: '防止 pandas 或预览器读出满屏 None。' },
      { label: '投行级色码规范', explanation: '一眼区分硬编码输入、公式、跨表与跨文件引用。' },
    ],
    tags: ['电子表格', '活公式', '财务建模', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/xlsx/SKILL.md。',
  },
  'cc-skill-internal-comms': {
    title: '内部沟通格式路由器（3P / 周报 / FAQ）',
    summary: '将零散素材路由至规范内部沟通模板：3P 更新、公司简报、FAQ、高层汇报或故障复盘。',
    whenToUse: '撰写每周 Progress/Plans/Problems、团队简报、FAQ 答疑、项目进度或事故说明。',
    avoidWhen: '外部法务合同、新闻公关稿或需要深度架构评审的技术 RFC。',
    prompt: `请起草以下内部沟通文档：
类型（未指定或为“自动识别”时自动判断）：{{comm_type}}
目标读者：{{audience}}

原始素材/笔记：
{{raw_notes}}

执行步骤：
1. **归类模板**：
   - **3P 更新**：Progress（已落地成果）、Plans（下一阶段承诺里程碑）、Problems（阻塞项与所需支持）。
   - **公司简报**：核心亮点、关键指标/战果、跨团队致谢、近期节点。
   - **FAQ 答疑**：结论前置，简明展开依据，附负责人或查阅入口。
   - **状态 / 高层 / 事故报告**：一句话状态结论、影响面、根因或待拍板事项、下次同步时间。
   若类型不明确，先问一个澄清问题再动笔。
2. **严格忠于素材**：缺失的数据、负责人或日期标 \`[TBD]\`，禁止脑补编造。
3. **高管可扫读表达**：结论置顶，主动语态短句要点，删掉职场套话，信息颗粒度匹配读者视角。`,
    variables: [
      { name: 'comm_type', label: '沟通类型', placeholder: '3P 更新 / 简报 / FAQ / 事故报告', defaultValue: '自动识别' },
      { name: 'audience', label: '目标读者', placeholder: '工程管理层与协作产品团队' },
      { name: 'raw_notes', label: '原始笔记', placeholder: '粘贴提交记录、群聊摘录、数据或故障时间线...' },
    ],
    anatomy: [
      { label: '先分类再落笔', explanation: '提前锁定读者习惯的 3P、FAQ 或复盘结构。' },
      { label: '防编造占位符', explanation: '缺失责任人或日期统一标 [TBD]，绝不杜撰进度。' },
      { label: '层级颗粒度匹配', explanation: '面向高层突出决策点，面向执行同学突出行动项。' },
    ],
    tags: ['内部沟通', '周报模板', '事故复盘', '官方技能'],
    originNote: '提炼自 anthropics/skills 官方仓库 skills/internal-comms/SKILL.md。',
  },
};

export default ANTHROPIC_DOCS_ZH;

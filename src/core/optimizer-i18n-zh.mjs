// Simplified Chinese localization strings for the deterministic prompt optimizer & ghost-text engine.
// Isolated localization resource per project language policy.

export const OPTIMIZER_ZH = {
  dimensions: {
    goal: { label: '目标', hint: '先用动词明确产出结果（如：实现、修复、审查、重构）。' },
    context: { label: '上下文', hint: '指明目标文件、模块、报错或技术栈范围。' },
    constraints: { label: '边界约束', hint: '声明最小 diff、禁止顺手重构、非目标或安全边界。' },
    verification: { label: '验证证据', hint: '附带精确测试/构建命令或可观测的完成标准。' },
    structure: { label: '结构分隔', hint: '使用 XML 标签、标题或编号清单隔离规则与输入。' },
    alignment: { label: '前置对齐', hint: '遇到模糊假设先提问/复述确认，避免闷头写错。' },
  },
  emptyStarters: [
    {
      id: 'surgical',
      label: '外科手术式编码',
      text: '先阅读相关文件并确认根因，仅做解决任务所需的最小改动，不顺手重构无关代码。完成后运行对应测试并贴出真实通过输出。',
    },
    {
      id: 'interview',
      label: '对齐访谈 /grill-me',
      text: '先不要写代码。用你自己的话复述需求与最小改动范围，并就关键边界与模糊假设最多问我 3 个问题（标注推荐默认值），等我确认后再实现。',
    },
    {
      id: 'structured',
      label: '结构化 XML 模板',
      text: '<goal>\n清晰描述要实现的结果\n</goal>\n\n<constraints>\n- 最小 diff，不改无关文件\n- 禁止引入未经请求的抽象\n</constraints>\n\n<verify>\n列出完成后必须跑通的测试或构建命令\n</verify>',
    },
  ],
  clauses: {
    surgical: {
      goal: '明确产出可直接验证的结果。',
      context: '先阅读相关源码与现有约定，再决定最小修改位置。',
      constraints: '保持外科手术式最小 diff，禁止顺手重构或删除无关代码。',
      verification: '完成后运行相关测试/构建命令并贴出真实输出证明通过；若失败如实汇报原因。',
      structure: '\n<output>\n- Root cause / change\n- Files touched\n- Verification output\n</output>',
      alignment: '如存在会改变方案的模糊假设，动手前先简短确认。',
    },
    interview: {
      goal: '先把目标收敛为清晰可执行规格。',
      context: '能通过阅读仓库确认的事实请自行查看，不要反问我。',
      constraints: '在我批准前禁止修改任何文件，并明确列出非目标。',
      verification: '最后给出每条决策对应的可执行验收命令。',
      structure: '\n### 提问节奏\n1. 每轮最多提 2-3 个高价值问题。\n2. 每个问题标出推荐默认选项。',
      alignment: '动手前先用自己的话（8 行内）复述真问题、范围与不碰区。',
    },
    structured: {
      goal: '\n目标：产出可直接验收的结果。',
      context: '\n上下文：先核实目标文件、调用链与已有辅助函数。',
      constraints: '\n约束：最小改动，严禁破坏未提交修改，不加投机性抽象。',
      verification: '\n验证：跑通测试/类型检查/构建并附精确命令行输出。',
      structure: '\n### 输出\n1. 改动与依据\n2. 验证命令与输出\n3. 残余风险',
      alignment: '\n对齐：发现需求误解或隐藏冲突时立即指出，不要静默瞎猜。',
    },
  },
  scenarios: {
    debug: {
      verification: '先给出可证伪根因的证据并补一条修前必红、修后必绿的回归测试，最后跑通验证输出。',
      constraints: '只修根因，禁止用放宽超时、skip 测试或静默 catch 掩盖问题；同一检查连续失败 3 次即暂停汇报。',
    },
    refactor: {
      verification: '确保外部行为不变，运行测试全绿并汇报净删减行数。',
      constraints: '仅移除可证明安全的多余包装、死代码与废话注释，不触碰外部边界校验。',
    },
    frontend: {
      verification: '同时核验 420px 窄侧栏与 1400px 桌面端、明暗双主题零横向溢出与零控制台报错。',
      constraints: '避免通用紫白 AI 模板风，保持字体层级、细线边框、tabular-nums 与克制动效。',
    },
    plan: {
      verification: '以带可执行验收命令的垂直切片清单收口，不要提前写实现代码。',
      alignment: '顺着设计决策树逐层确认关键依赖，每轮 2-3 题并给出推荐默认值。',
    },
    review: {
      structure: '### 审查输出\n1. 直接从 Findings 开始按 P0/P1/P2/P3 排序，附精确 file:line 与触发场景。\n2. 末尾输出 VERDICT: PASS 或 VERDICT: FAIL。',
      constraints: '保持只读模式，严禁修改文件；无问题时明确说明残余风险。',
    },
    harness: {
      constraints: '将静态规则与动态会话数据清晰区分在缓存边界两侧，优先使用正向清晰指令。',
      verification: '附带常规、边界、对抗 3 组评测用例验证提示词稳定性。',
    },
    humanities: {
      context: '从概念的日常语境、词源或真实处境出发，不要凭空编造引用。',
      constraints: '避免学术黑话与空洞鸡汤，用具体生活意象与克制篇幅表达本质。',
      constraintsList: [
        '避免学术黑话与空洞鸡汤，用具体生活意象表达本质。',
        '保留真实语义张力，不为好懂而扭曲概念边界。',
      ],
      alignment: '若主题有多种切入角度，先简短点出最锋利的一条主线。',
      verification: '自检是否具备一句话本质、鲜活类比以及类比失效边界。',
      structure: '\n### 结构\n- 本质\n- 意象或故事\n- 现实洞察\n- 边界',
    },
    writing: {
      context: '严格基于提供的事实、数据或素材展开，缺失的数据明确标注，严禁编造数字或引用。',
      constraints: '面向目标读者直奔主题，剔除套话、官话和空洞形容词。',
      constraintsList: [
        '面向目标读者直奔主题，剔除套话、官话与空洞形容词。',
        '所有论断附带具体事实或案例支撑，不虚构来源与指标。',
      ],
      alignment: '如受众、核心结论或篇幅尚不明确，动笔前先用 2-3 个短问题确认。',
      verification: '自检开头是否给出结论、每段是否有具体依据、结尾是否有清晰行动项。',
      structure: '\n### 结构\n- 核心结论\n- 关键依据\n- 风险与取舍\n- 下一步行动',
    },
  },
  styles: {
    'claude-xml': {
      label: 'Claude XML',
      improvements: {
        structure: '用 XML 标签清晰分隔目标、上下文、约束与验证章节。',
        context: '补充语境聚焦要求，确保结论建立在真实依据之上。',
        constraints: '加入贴合当前场景的精简约束边界。',
        verification: '附带贴合当前场景的验证与自检标准。',
        alignment: '增加歧义与切入角确认提示，减少静默瞎猜。',
      },
    },
    'openai-structured': {
      label: 'OpenAI 结构化',
      improvements: {
        structure: '用清晰标题分隔目标、上下文、约束与验证章节。',
        context: '补充上下文与“基于事实、禁止猜测”约束。',
        constraints: '加入贴合当前场景的精简约束边界。',
        verification: '附带贴合当前场景的验证与自检标准。',
        alignment: '增加前置对齐步骤，先确认模糊前提或主切入角。',
      },
    },
    'karpathy-surgical': {
      label: 'Karpathy 外科手术',
      improvements: {
        alignment: '强化 Think Before Coding，先确认模糊前提。',
        constraints: '加入 Simplicity First 与贴合场景的克制约束。',
        verification: '强化 Goal-Driven Execution，以明确标准闭环。',
        context: '要求基于真实语境与已知信息后再收口。',
        structure: '按四大准则清晰分层。',
      },
    },
    'poteto-evidence': {
      label: '土豆姐证据流',
      improvements: {
        alignment: '前置 in-your-own-words 复述对齐，防止方向跑偏。',
        constraints: '加入克制极简约束，剔除多余废话。',
        verification: '附带贴合当前场景的核验与自检标准。',
        context: '要求先核实上下文依据再输出结论。',
        structure: '收口为紧凑可核查的结构化汇报。',
      },
    },
    'matt-grill': {
      label: 'Matt 访谈拷问',
      improvements: {
        alignment: '强制先逐层追问关键前提，再给出最终结论。',
        context: '要求基于真实语境探索，不问显而易见的废话。',
        constraints: '在共识达成前保持追问与对齐状态。',
        verification: '收口输出可核查清单与检验标准。',
        structure: '限定每轮 2-3 题并标注推荐默认值，降低决策疲劳。',
      },
    },
    'lijigang-lisp': {
      label: '李继刚 Lisp',
      improvements: {
        structure: '用 Lisp defun/let 函数式结构组织意图、约束与输出管道。',
        context: '将输入语境显式绑定为函数参数与前置上下文检查。',
        constraints: '以内联规则列表约束范围、避免多余废话与黑话。',
        verification: '附上验收门禁与可核查输出要求。',
        alignment: '要求在执行前先用自己的话复述并确认歧义。',
      },
    },
  },
  labels: {
    goalHeader: '目标',
    contextHeader: '上下文与范围',
    constraintsHeader: '约束边界',
    verifyHeader: '验证门禁',
    alignHeader: '前置对齐',
    requestBlock: '原始需求',
    outputHeader: '交付格式',
  },
  defaultContext: '先阅读相关文件、现有测试并优先复用已有辅助函数，再确定最小修改方案。不要臆测未读代码。',
  defaultConstraints: {
    surgical: '仅做解决任务所需的最小改动（Surgical Changes），禁止顺手重构无关文件。',
    simplicity: '保持实现简单直白，不为一次性需求增加投机性抽象或冗余配置。',
    worktree: '若工作树已有未提交改动，严禁回滚或覆盖非你修改的内容。',
  },
  defaultVerify: '运行对应的测试、类型检查或构建命令，并附带真实命令输出；若无法验证须如实说明。',
  defaultAlign: '若存在会改变设计的模糊假设或误解，先简短指出并给出推荐默认选项，再动手实现。',
  defaultOutput: '紧凑总结：(1) 改动与根因 (2) 涉及文件 (3) 验证命令及输出 (4) 残余风险。',
  defaultGrillSteps: [
    '沿着设计决策树逐层追问依赖关系与边界异常，每轮最多 2-3 个问题。',
    '每个问题标注你推荐的默认选项，降低确认成本。',
    '能通过阅读仓库直接回答的问题请自行探索，不要反问我。',
    '达成共识前禁止修改任何代码；结束后汇总为精简规格与验收命令清单。',
  ],
  humanitiesGrillSteps: [
    '顺着核心概念逐层追问隐藏前提与语义张力，每轮最多 2-3 个犀利问题。',
    '每个问题标注你倾向的切入角度，降低思考启动成本。',
    '先善意复述我的本意，避免把观点曲解成稻草人。',
    '先不要急着端出成品；共识达成后收敛为一句话本质、意象草图与边界清单。',
  ],
  writingGrillSteps: [
    '先确认目标读者、核心结论、语气偏好与篇幅上限，每轮最多 2-3 个短问题。',
    '每个问题标出推荐默认值，降低决策成本。',
    '先点出素材里还缺哪些关键事实或数据，不要凭空补编。',
    '对齐后再输出提纲与关键论据清单，确认无误再起草全文。',
  ],
};

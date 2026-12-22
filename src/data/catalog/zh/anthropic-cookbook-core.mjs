// Simplified Chinese localization overlays for anthropic-cookbook-core (36 entries).
// Exact 1:1 ID and {{variable}} parity with ../anthropic-cookbook-core.mjs.

export const ANTHROPIC_COOKBOOK_CORE_ZH = {
  'cc-cb-metaprompt-generator': {
    title: '元提示词模板生成器',
    summary: '将原始单轮任务描述与变量列表转化为结构化、带 XML 边界的提示词模板。',
    whenToUse: '从空白页起步设计单轮大模型工作流，需要快速产出结构清晰、输入槽位规范的初版提示词。',
    avoidWhen: '构建多轮对话 Agent，或对已经过基准评测的生产提示词做细微调优。',
    prompt: `你要为一名执行认真但理解字面化、缺乏隐性常识的 AI 助手编写单轮提示词模板。只有当指令明确、XML 边界清晰且异常规则完整时，它才能稳定产出高质量结果。

<task_spec>
{{task_description}}
</task_spec>

<input_variables>
{{input_variables}}
</input_variables>

请按以下规则起草可直接投入使用的提示词模板：
1. 每个运行时输入都放入独立且语义清晰的 XML 标签，占位符统一使用单花括号形式（如 {$INPUT_NAME}），禁止擅自编造未声明变量。
2. 当任务涉及判断、分类或多步抽取时，要求助手先在 <thinking> 标签内做简短推理，再将最终结果写入 <answer> 标签。
3. 明确写出缺失数据、输入歧义、超范围请求以及拒答话术的处理规则。
4. 指令具体且正向：直接展示期望的输出格式，而非堆砌含糊的禁止条款。
5. 模板完成后，附带 1 组填入真实感数据的测试用例，便于立即冒烟验证。

请将生成的模板放入 <instructions> 标签，并在其后输出 <sample_test_case>。`,
    variables: [
      { name: 'task_description', label: '任务描述', placeholder: '结合政策 FAQ 与客户工单，撰写礼貌的账单支持回复。' },
      { name: 'input_variables', label: '输入变量', placeholder: 'POLICY_FAQ, CUSTOMER_TICKET, TONE' },
    ],
    anatomy: [
      { label: '字面化执行者假设', explanation: '把助手当作缺乏背景常识的实习生，逼迫作者把隐含假设全部显式写明。' },
      { label: '单花括号运行槽位', explanation: '用 {$INPUT} 形式区分模板占位符与外层编排变量，避免冲突。' },
      { label: '随附冒烟测试用例', explanation: '生成模板后立刻填入示例数据，第一时间暴露漏配或歧义字段。' },
    ],
    tags: ['元提示词', '模板生成', '提示词工程', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/metaprompt.ipynb，commit 6456e20）。',
  },
  'cc-cb-prompt-caching-layout': {
    title: '提示词缓存断点与 TTL 规划器',
    summary: '在自动缓存与最多 4 个显式 cache_control 断点之间做架构权衡，并核算 TTL 与读写成本比。',
    whenToUse: '审查包含大文档、工具定义或长多轮历史的 API 请求结构，目标是在不改业务语义下降低延迟和输入费用。',
    avoidWhen: '请求前缀极短且每次完全唯一，未达到模型最小可缓存 token 门槛。',
    prompt: `请审查下方 API 请求结构，设计最优提示词缓存布局（在自动缓存与显式 cache_control 断点之间做取舍）。

<request_blocks>
{{request_blocks}}
</request_blocks>

<traffic_profile>
{{traffic_profile}}
</traffic_profile>

请严格按以下机制分析：
1. 默认策略：若单个滑动断点已能覆盖多轮对话增长，优先推荐顶层自动缓存；仅当不同区块复用寿命不同或存在超大静态语料时，才增设显式断点（总上限 4 个，自动缓存占用 1 个槽位）。
2. 按“最稳定 -> 最易变”排序：工具定义 -> 系统指令 -> 大型文档/语料 -> 历史对话 -> 动态时间戳/当前提问。
3. 审慎选择 TTL：默认 5 分钟（命中即续期，写入 1.25 倍）对比 1 小时（写入 2 倍，适合间隔超 5 分钟的场景）；缓存读取约为基础输入单价的 0.1 倍或更低。
4. 标记所有隐患：低于最小可缓存长度的前缀、位于断点之前的动态字段（时间戳、UUID），以及可通过“自动+显式组合”消除重复写入的位置。
5. 输出区块规划表（顺序、估算 token、易变度、断点、TTL）、预估命中/未命中成本比，以及上线后需监控的指标（cache_creation_input_tokens 与 cache_read_input_tokens）。`,
    variables: [
      { name: 'request_blocks', label: '请求区块与体量', placeholder: '工具定义 4k、系统提示 2k、法规语料 120k、用户画像 800、当前提问 150。' },
      { name: 'traffic_profile', label: '流量与轮次间隔', placeholder: '每分钟 25 次请求，平均 6 轮对话，轮间空闲约 8 分钟。' },
    ],
    anatomy: [
      { label: '自动缓存优先', explanation: '避免在普通多轮对话里过早手写复杂断点，先把简单方案用对。' },
      { label: '四断点与 TTL 经济账', explanation: '明确槽位上限与 5 分钟（1.25x）/ 1 小时（2x）写入成本的取舍依据。' },
      { label: '前缀污染排查', explanation: '主动揪出时间戳、UUID 等放在断点前会静默击穿缓存的动态字符。' },
    ],
    tags: ['提示词缓存', '降本优化', 'TTL规划', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/prompt_caching.ipynb，commit 6456e20）。',
  },
  'cc-cb-speculative-caching': {
    title: '投机式缓存预热方案设计',
    summary: '利用用户输入期间的空闲时间异步发起 1-token 预热请求，将首字延迟隐藏在打字等待中。',
    whenToUse: '交互式文档问答、代码分析或检索界面，单次共享上下文超过 1,000 token 且首字延迟直接影响体验。',
    avoidWhen: '纯离线批处理，或短提示词且用户瞬间提交、没有输入前空闲窗口的场景。',
    prompt: `请为下方交互式工作流设计投机式提示词缓存预热链路，将缓存写入耗时隐藏在用户输入等待期间。

<workflow_context>
{{workflow_context}}
</workflow_context>

<trigger_and_session_constraints>
{{constraints}}
</trigger_and_session_constraints>

请完整覆盖以下实现不变量：
1. 触发时机：明确最早且安全的 UI 事件（如输入框聚焦、打开文档、防抖），发起异步 1-token 预热请求（\`max_tokens: 1\`）。
2. 字节级一致前缀：确保预热请求与正式提问共享完全一致的 system 提示词、工具列表与上下文序列化结果（含空白符、顺序和 cache_control）。
3. 会话隔离策略：权衡跨用户复用还是追加租户/会话盐值，避免意外的跨租户缓存共享。
4. 竞态与去重保护：处理快速提交（预热仍在进行）、重复聚焦（冷却期/TTL 记录）及草稿放弃造成的无效写入。
5. 观测方案：定义冷启动 TTFT 与热缓存 TTFT 的对比基准，上线前用 \`cache_read_input_tokens > 0\` 验证真实命中。

输出：ASCII 时序图、前缀构造契约、边界异常表与精简伪代码。`,
    variables: [
      { name: 'workflow_context', label: '工作流与上下文规模', placeholder: '代码问答侧栏在用户输入时加载约 45k token 的选中文件。' },
      { name: 'constraints', label: '会话与成本约束', placeholder: '多租户 SaaS，平均打字窗口 4 秒，允许放弃打开率不超过 20%。' },
    ],
    anatomy: [
      { label: '1-token 预热技巧', explanation: '利用人类思考与打字的 3-5 秒并行完成前缀缓存写入，输出成本几乎为零。' },
      { label: '字节级前缀契约', explanation: '防止 JSON 键序或换行差异导致正式请求静默未命中。' },
      { label: '竞态与放弃防护', explanation: '防止重复聚焦反复刷写，也控制草稿放弃带来的额外写入开销。' },
    ],
    tags: ['投机预热', '首字延迟', '缓存优化', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/speculative_prompt_caching.ipynb，commit 6456e20）。',
  },
  'cc-cb-session-memory-compact': {
    title: '后台会话记忆压缩器',
    summary: '将长对话压缩为面向助手续跑的结构化记忆，优先保全精确标识与纠偏轨迹而非文章可读性。',
    whenToUse: '在软 token 阈值处异步触发后台记忆构建，上下文触顶时可零等待瞬间切换。',
    avoidWhen: '仅几千 token 的短对话，或法规审计要求全文一字不差保留在上下文中的场景。',
    prompt: `请将下方对话记录压缩为结构化会话记忆，确保 AI 助手能无缝续接工作。优化目标是“便于助手继续执行”，而非人类阅读的文采。

<transcript>
{{transcript}}
</transcript>

<preserve_constraints>
{{preserve_constraints}}
</preserve_constraints>

<analysis_instructions>
在输出摘要前，先在 <think>...</think> 标签内逐条盘点：
1. 用户的原始请求是什么（保留关键原话）？
2. 哪些操作成功了，哪些失败了，原因是什么？
3. 用户在哪些地方纠正、改向或否决了之前的方案？
4. 最后一轮正在进行什么工作？
5. 还有哪些任务未完成或处于阻塞状态？
6. 哪些精确 ID、文件路径、参数值、命令与名称必须穿越压缩活下来？
</analysis_instructions>

<summary_format>
在 </think> 之后严格按以下小节输出：
## 用户意图
原始目标及演进脉络，关键硬约束尽量引用原话。
## 已完成工作
具体创建、修改、验证或删除的产物清单。
## 纠偏与已否决路径
踩过的坑、死胡同及用户明确否决的方案，防止后续重复踩雷。
## 关键事实与标识符
精确 ID、路径、阈值、Schema 与 URL。
## 当前状态与下一步
进行中事项及按优先级排序的待办动作。
</summary_format>

禁止丢弃约束、编造未发生的结果或填充空洞叙述。`,
    variables: [
      { name: 'transcript', label: '待压缩对话记录', placeholder: '粘贴达到软阈值之前需要后台压缩的历史轮次。' },
      { name: 'preserve_constraints', label: '强制保留项', placeholder: '保留精确 SQL 表名、迁移 ID 以及用户否决 Redis 的决定。' },
    ],
    anatomy: [
      { label: '压缩前 <think> 盘点', explanation: '先分离回忆与书写，显著减少用户中途纠偏在压缩时被抹平的概率。' },
      { label: '已否决路径专节', explanation: '明确记录失败实验和禁用方案，避免新窗口反复重试死路。' },
      { label: '机器续跑优先密度', explanation: '优先保留精确路径、ID 与命令，而非客套性长段落。' },
    ],
    tags: ['会话压缩', '记忆管理', '上下文工程', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/session_memory_compaction.ipynb，commit 6456e20）。',
  },
  'cc-cb-building-evals': {
    title: '离线评测集架构设计器',
    summary: '围绕输入、输出、金标答案与评分器四要素设计离线评测，优先低成本自动化打分。',
    whenToUse: '修改提示词或上线 LLM 功能前，需要建立贴合真实流量分布、可重复跑分的回归指标。',
    avoidWhen: '一次性头脑风暴或没有固定提示词模板、无持续上线标准的探索任务。',
    prompt: `请为下方大模型任务设计一套务实的离线评测方案。

<task_and_traffic>
{{task_and_traffic}}
</task_and_traffic>

<current_failure_modes>
{{failure_modes}}
</current_failure_modes>

评测必须包含四个核心部件：输入变量、模型输出、金标参考答案与评分器得分。由于“写题”多是一次性固定成本，而“打分”会在每次迭代中反复执行，请优先设计便宜、稳定且可自动化的评分路径。

请输出：
1. **题目分布规划**：建议样本量与难度分层，尽量贴近真实线上流量（优先追求覆盖更广的较高题量，而非极少数精雕细琢的样例）。
2. **评分方法选型**：对比代码/精确匹配、模型裁判（LLM-as-Judge）与人工评审，选择保真且成本最低的方案（合理时可将开放题改写为选择题或结构化字段）。
3. **金标答案规范**：说明金标长什么样，以及采用精确匹配还是语义量表对比。
4. **裁判提示词（如需模型打分）**：起草精简的二元/量表评分提示词，显式写入矛盾判定与误放行规则。
5. **5 条起步评测样例表**：覆盖正常路径、边界条件、歧义输入、对抗样例与已知回归坑。`,
    variables: [
      { name: 'task_and_traffic', label: '任务与流量画像', placeholder: '从供应商合同 PDF 抽取续约日期与自动续约条款，月均 4,000 份。' },
      { name: 'failure_modes', label: '已知失效模式', placeholder: '把初始合同期混淆为提前通知期；条款缺失时擅自猜测。' },
    ],
    anatomy: [
      { label: '打分成本不对称原则', explanation: '把优化重心放在每次重跑都要支付的评分环节，而非只盯着写题成本。' },
      { label: '覆盖量优先于洁癖', explanation: '遵循食谱经验：更大更真实的分布比极小手工样例集更能抓回归。' },
      { label: '五类起步样例', explanation: '直接给出正常、边界、歧义、对抗和回归五种原型，立即可落地跑分。' },
    ],
    tags: ['离线评测', '自动打分', '质量基准', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/building_evals.ipynb，commit 6456e20）。',
  },
  'cc-cb-generate-test-cases': {
    title: '提示词合成测试用例生成器',
    summary: '为任意提示词模板生成逼真且多样的变量取值，在保护隐私前提下启动评测与少样本示例库。',
    whenToUse: '真实生产数据稀缺或受隐私合规限制时，需要为新提示词模板构造可测试输入。',
    avoidWhen: '已经拥有脱敏后的线上真实样本集，且已充分覆盖长尾与异常分布。',
    prompt: `请为下方提示词模板生成 {{count}} 组逼真、差异化的合成测试用例，用于在不使用真实隐私数据的前提下完成评测与少样本示例准备。

<prompt_template>
{{prompt_template}}
</prompt_template>

<domain_guidance>
{{domain_guidance}}
</domain_guidance>

执行步骤：
1. 先识别 <prompt_template> 中的全部输入变量占位符（如 {$VAR} 或标签槽位）。
2. 生成每条用例前，先写一段简短的 <planning>：
   - 说明本条覆盖的原型（常规、边界、字段缺失/噪声、规则冲突或对抗输入）；
   - 说明它与前几条在领域、长度、语气和难度上的差异。
3. 填入真实感强、前后自洽的内容，禁用 “Lorem ipsum”“测试123” 等敷衍占位符；按真实场景保留缩写、错别字、残缺日志或多行文本等特征。
4. 将每组用例放入 <test_case id="N">...</test_case>，各变量用对应标签单独包裹便于解析回填。
5. 默认不要擅自生成金标答案；如遇政策边界模糊的用例，显式标记需人工拍板期望输出。`,
    variables: [
      { name: 'count', label: '生成用例数量', placeholder: '5' },
      { name: 'prompt_template', label: '待测提示词模板', placeholder: '仅依据 <kb_excerpt> 回答 <customer_question>，未覆盖时礼貌拒答。' },
      { name: 'domain_guidance', label: '领域与逼真度说明', placeholder: 'B2B 薪酬 HR SaaS；包含冲突的政策生效日期与焦急客户语气。' },
    ],
    anatomy: [
      { label: '多样性前置 <planning>', explanation: '强制先宣言测试原型与差异点，防止生成的用例高度雷同。' },
      { label: 'XML 变量分标签输出', explanation: '便于脚本直接提取字段并回填至原模板批量运行。' },
      { label: '灰区金标人工标记', explanation: '把有争议的政策判定交回人类决定，避免“模型自己考自己”。' },
    ],
    tags: ['合成测试', '少样本', '评测数据', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/generate_test_cases.ipynb，commit 6456e20）。',
  },
  'cc-cb-json-mode-prefill': {
    title: '无预填高可靠 JSON 输出格式',
    summary: '借助 XML 包裹与停止序列安全提取可解析 JSON，同时保留前置推理空间并兼容新模型。',
    whenToUse: '需要跨模型稳定解析 JSON 回复，且不想或不能依赖已被新模型弃用的 assistant 预填机制。',
    avoidWhen: '调用方已能直接启用 API 原生 structured outputs JSON Schema 强约束且无需自由推理文本。',
    prompt: `请完成下方任务，并输出严格合法、可直接解析的 JSON。（提示：若平台支持原生 JSON Schema 结构化输出可优先使用；本模板无需依赖 assistant 预填，兼容所有新旧模型。）

<task>
{{task}}
</task>

<json_schema>
{{json_schema}}
</json_schema>

输出格式规范：
1. 若推理有助于提升准确率，请先在 JSON 之前用 <thinking>...</thinking> 做简短分析。
2. 在 <json>...</json> 标签内仅输出一个符合 RFC 8259 的 JSON 对象：
   - 键名与字符串全部使用双引号；
   - 禁止尾随逗号、注释或未转义换行；
   - 标签内不要加 Markdown 代码块围栏；
   - 缺失字段填 null，禁止编造占位字符串。
3. 在 </json> 之后禁止输出任何说明或结语（调用方可能会将 \`</json>\` 设为 stop sequence）。
4. 结束前自检 <json_schema> 中每个必填键是否齐全且类型一致。`,
    variables: [
      { name: 'task', label: '抽取或生成任务', placeholder: '从下方邮件中抽取供应商名称、发票金额（数值）、币种与到期日。' },
      { name: 'json_schema', label: '目标 JSON 结构', placeholder: '{vendor: string, total: number|null, currency: string|null, due_date: YYYY-MM-DD|null}' },
    ],
    anatomy: [
      { label: '跨模型 XML 围栏', explanation: '用可配合停止序列的 <json> 标签替代新模型不再支持的 assistant 预填。' },
      { label: '推理与载荷分离', explanation: '保留 <thinking> 提升准确度，同时不污染机器解析区域。' },
      { label: '零尾注契约', explanation: '阻止 JSON 后多出解释文字导致解析器报错。' },
    ],
    tags: ['JSON输出', '结构化解析', 'XML标签', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/how_to_enable_json_mode.ipynb，commit 6456e20）。',
  },
  'cc-cb-citations-grounding': {
    title: '溯源引用与原文锚点核验器',
    summary: '将文档问答映射至可核验的字符、页码或内容块锚点，并拒绝对无依据结论做臆测。',
    whenToUse: '构建高可信度 RAG、合同 PDF 问答或合规摘要，要求每条关键结论都能反查原文出处。',
    avoidWhen: '无参考文档的创意发散、头脑风暴或通用编程讨论。',
    prompt: `请严格依据下方提供的源文档回答问题，并参照 API 的三种定位方式给出可核验引用锚点（纯文本用字符区间、PDF 用页码、自定义块用块序号）。

<sources>
{{sources}}
</sources>

<question>
{{question}}
</question>

溯源规则：
1. 禁止引用任何未出现在 <sources> 中的文档编号、页码或引文。
2. 在每条实质性论断后紧跟简短行内标记 \`[S<doc_id>:<anchor>]\`（例如 PDF 写 \`p.4\`、纯文本写 \`c120-245\`、内容块写 \`b3\`），避免大段照抄原文。
3. 文末附精简引文核验表：标记 | 文档 | 锚点 | 最短原文片段（<=20词/40字）| 支撑结论。
4. 明确区分“原文直述”“多锚点推导”与“文档未覆盖”。
5. 若 <sources> 证据不足，请直接回答“证据不足”并指明缺失哪份文档或条款，禁止外推猜测。`,
    variables: [
      { name: 'sources', label: '编号源文档', placeholder: '[S1: 主协议.pdf] 第 1-5 页摘录…… [S2: 补充协议.txt] ……' },
      { name: 'question', label: '待核验问题', placeholder: '任意终止合同需提前几天通知，以及是否触发退款义务？' },
    ],
    anatomy: [
      { label: '三类锚点体系', explanation: '对齐 Citations API 的字符、页码和块索引，便于前端做高亮定位。' },
      { label: '短引文上限', explanation: '既节省输出 token，又保留足够原文片段做子串自动校验。' },
      { label: '证据不足显式拒答', explanation: '阻断语料缺失时模型凭常识编造流畅答案的风险。' },
    ],
    tags: ['引用溯源', '证据核验', 'RAG', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（misc/using_citations.ipynb，commit 6456e20）。',
  },
  'cc-cb-contextual-retrieval': {
    title: '上下文检索分块增强器',
    summary: '在向量化与 BM25 建索引前为每个分块补写极短的全局定位前缀，显著降低检索漏召率。',
    whenToUse: '代码库、技术手册或财报的 RAG 入库阶段，孤立分块丢失了文件名、章节或指代对象。',
    avoidWhen: '语料体量很小，可以直接整份放进单次提示词缓存而无需分块检索。',
    prompt: `请为下方分块生成一段精简的上下文定位前缀，用于拼接在分块头部后再执行向量嵌入与 BM25 建索引。

<document>
{{full_document}}
</document>

<chunk>
{{chunk_text}}
</chunk>

编写要求：
1. 仅写 2-3 句紧凑的话（约 50-100 token），交代 <chunk> 在 <document> 中的确切位置。
2. 写明文档/文件名、章节或符号名、核心实体/版本、时间范围，以及它定义或依赖的上文概念（消解“它”“该方法”“该公司”等指代）。
3. 保留精确标识符、错误码、函数名和专业术语，兼顾上下文 BM25 词法命中。
4. 不要总结整篇文档，不要照抄分块正文，不要加“该分块来自……”等客套开头——仅输出前缀正文。

工程集成提示：入库时用提示词缓存固定 <document>，再顺序处理其全部子分块以摊薄成本。`,
    variables: [
      { name: 'full_document', label: '完整源文档', placeholder: '粘贴完整源文件、RFC 或政策文档（批量分块时可命中缓存）。' },
      { name: 'chunk_text', label: '待增强分块', placeholder: '粘贴切片后丢失前后语境的孤立段落。' },
    ],
    anatomy: [
      { label: '指代与作用域复原', explanation: '把切片时被砍掉的标题、类名、年份和主语补回分块头部。' },
      { label: 'BM25 与向量双收益', explanation: '同时补足语义语境和精确词法标识，提升混合检索召回率。' },
      { label: '入库缓存降本提示', explanation: '强调一次性缓存母文档即可廉价处理所有子分块。' },
    ],
    tags: ['上下文检索', 'RAG优化', 'BM25', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/contextual-embeddings/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-rag-rerank-eval': {
    title: 'RAG 重排与端到端裁判器',
    summary: '用 XML 结构化裁判把检索缺失、重排丢段与生成幻觉拆开归因，独立评估端到端正确率。',
    whenToUse: '排查 RAG 回答不佳的根因，需要区分“没检索到”还是“模型没答好”。',
    avoidWhen: '缺少参考金标答案或检索片段记录，无法做有据对照。',
    prompt: `请对照参考答案评估下方 RAG 端到端回答。只关注事实准确性、核心要点完整性与是否矛盾，忽略措辞或排版差异。

<query>
{{query}}
</query>

<golden_answer>
{{golden_answer}}
</golden_answer>

<generated_answer>
{{generated_answer}}
</generated_answer>

<retrieved_chunks>
{{retrieved_chunks}}
</retrieved_chunks>

评审规则：
1. 先诊断支撑 <golden_answer> 的关键事实是否出现在 <retrieved_chunks> 中（检索命中 vs 漏召）。
2. 若 <generated_answer> 遗漏、曲解或直接矛盾于 <golden_answer> 中的任一关键事实，则 \`is_correct\` 判为 \`false\`。
3. 仅当所有实质事实一致时（允许同义改写），\`is_correct\` 才判为 \`true\`。
4. 将根因归入唯一分类：\`OK\`、\`RETRIEVAL_MISS\`、\`RERANK_DROP\`、\`GENERATION_HALLUCINATION\` 或 \`GENERATION_OMISSION\`。

严格按以下 XML 输出：
<evaluation>
<content>
<failure_bucket>BUCKET</failure_bucket>
<explanation>对比检索片段、金标与生成文本的简明证据说明。</explanation>
<is_correct>true/false</is_correct>
</content>
</evaluation>`,
    variables: [
      { name: 'query', label: '用户提问', placeholder: '如何把提示词缓存 TTL 设为 1 小时？' },
      { name: 'golden_answer', label: '金标答案', placeholder: '传入 cache_control: {type: ephemeral, ttl: 1h}，写入按 2 倍计费。' },
      { name: 'generated_answer', label: 'RAG 生成回答', placeholder: '粘贴 RAG 管道实际输出。' },
      { name: 'retrieved_chunks', label: '召回分块摘要', placeholder: '粘贴送入生成器的 top-k 分块编号与摘要。' },
    ],
    anatomy: [
      { label: '检索与生成归因解耦', explanation: '避免在分块根本没召回时白费力气调生成提示词。' },
      { label: '五类根因分桶', explanation: '把坏例直接派给召回索引、重排器或生成约束模块。' },
      { label: 'XML 停止符契约', explanation: '与食谱中的 <evaluation>/<is_correct> 自动解析结构一致。' },
    ],
    tags: ['RAG评测', '重排归因', '模型裁判', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/retrieval_augmented_generation/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-classification-rubric': {
    title: '高精度工单分类提示词',
    summary: '结合边界规则、RAG 检索相似样例与双候选对比推理，稳定输出唯一精确标签。',
    whenToUse: '客服工单、用户反馈或意图路由场景，类别之间容易混淆、仅靠标签名准确率偏低。',
    avoidWhen: '纯正则或精确枚举就能 100% 路由的确定性场景。',
    prompt: `请将下方条目归入 <categories> 中的唯一一个类别。遇到边界重叠时，结合业务规则与相似历史标注样本裁决。

<categories>
{{categories}}
</categories>

<similar_examples>
{{similar_examples}}
</similar_examples>

<item>
{{item}}
</item>

指令：
1. 先在 <reasoning> 内识别用户的首要核心诉求（忽略背景噪音），将最接近的 2 个候选类别按边界规则逐项对比，并参考 <similar_examples> 的历史裁决口径。
2. 原样输出 <categories> 中的精确标签名——禁止自造标签、合并多类或添加额外标点。
3. 若条目确实缺少有效信号，选择 <categories> 中定义的兜底/待分拣标签。
4. 最后以 \`<category>EXACT_LABEL</category>\` 结尾，其后不得输出任何文字（调用方可将 \`</category>\` 设为停止序列）。`,
    variables: [
      { name: 'categories', label: '类别与边界规则', placeholder: '账单争议（扣费/退款）| 技术故障（报错/崩溃）| 账号权限（登录/MFA）。' },
      { name: 'similar_examples', label: '检索到的相似标注样本', placeholder: '粘贴 3-5 条 RAG 召回且已确认标签的历史工单。' },
      { name: 'item', label: '待分类条目', placeholder: '我重置两次密码还是打不开账单页，但系统已经扣了团队版年费。' },
    ],
    anatomy: [
      { label: 'RAG 动态少样本', explanation: '注入语义最接近的历史判例，解决静态规则覆盖不了的灰区重叠。' },
      { label: '前二候选对比推理', explanation: '强制先比对最易混淆的两个标签，显著压低对角线外误判。' },
      { label: '精确标签停止标签', explanation: '用 <category> 收尾方便正则/停止序列零容错解析。' },
    ],
    tags: ['文本分类', '意图路由', '少样本', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/classification/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-summarization-structured': {
    title: '分节结构化文档与元摘要器',
    summary: '从合同等高密度文档中提取固定 XML 分节元数据，并支持多文档/分块冲突保留式汇总。',
    whenToUse: '提炼合同、转租协议、RFC 或多份客户档案中的关键字段与风险例外，供下游解析使用。',
    avoidWhen: '仅需两句话随手概览的场景，严格 XML 分节反而增加冗余。',
    prompt: `请将下方文档（或已生成的分块摘要集合）提炼为面向「{{audience}}」的固定可解析 XML 分节摘要。

<documents>
{{documents}}
</documents>

<required_sections>
{{required_sections}}
</required_sections>

规则：
1. 按 <required_sections> 为每个必填分节输出对应小写 XML 标签（如 \`<parties_involved>\`、\`<key_obligations>\`、\`<dates_and_deadlines>\`、\`<risks_and_exceptions>\`）。
2. 每个标签内仅用 \`- \` 列表项，保留精确金额、比例、日期、主体名称及条款号；禁止抹平例外、上限或免责条款。
3. 若某分节在 <documents> 中未提及，写 \`- 原文未说明。\`，禁止编造模板套话。
4. 执行多文档/分块元摘要合并时，若存在前后矛盾，必须显式标注 \`[文档 A 与 文档 B 冲突]\`，不得静默取舍。
5. 保持简洁忠实——每条要点都必须可追溯回 <documents>。`,
    variables: [
      { name: 'audience', label: '目标读者', placeholder: '审查商业转租协议的企业法务。' },
      { name: 'documents', label: '文档正文或分块摘要', placeholder: '粘贴全文或多份已压缩的分块摘要。' },
      { name: 'required_sections', label: '必填 XML 分节', placeholder: 'parties_involved, property_and_term, rent_and_fees, termination_clauses, risks_and_exceptions' },
    ],
    anatomy: [
      { label: '分节独立标签', explanation: '支持下游脚本直接用正则/XML 按字段抽取入库。' },
      { label: '不抹平例外原则', explanation: '强制保留金额上限、期限和除外条款，防止通用摘要丢失风险细节。' },
      { label: '冲突显式合并', explanation: '在多文档元摘要时暴露条款矛盾，避免悄悄覆盖。' },
    ],
    tags: ['结构化摘要', '合同分析', '元摘要', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/summarization/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-text-to-sql-safe': {
    title: 'Schema 约束与自修复 Text-to-SQL',
    summary: '通过表连接推理与报错反馈自修复生成安全只读 SQL，防止臆造字段与写操作风险。',
    whenToUse: '把自然语言分析问题转为可执行的只读 SQL，尤其适合配合执行报错重试闭环使用。',
    avoidWhen: '需要执行写库/DDL 变更，或未提供任何 Schema 定义的盲查场景。',
    prompt: `请仅依据下方 Schema，将自然语言问题转换为一条安全的只读 {{sql_dialect}} 查询。

<schema>
{{schema_ddl}}
</schema>

<question>
{{question}}
</question>

<previous_error_feedback>
{{error_feedback}}
</previous_error_feedback>

指令：
1. 在 <thought_process> 内列出所需精确表名、列名与关联键；逐一核对字段均存在于 <schema> 中，并提前处理 NULL、除零及 JOIN 放大导致的重复聚合。
2. 若 <previous_error_feedback> 包含实际报错（非空且非“无（首次尝试）”），先定位上一次执行失败的准确根因再重写 SQL，禁止盲目碰运气。
3. 安全红线：只允许生成 \`SELECT\` 或 \`WITH ... SELECT\` 只读语句；拒绝任何 DROP、DELETE、UPDATE、INSERT、ALTER 或系统表探测请求。
4. 将最终可执行 SQL 放入 \`<sql>...</sql>\` 标签内（内部不加 Markdown 围栏）。若现有 Schema 无法回答，输出 \`<sql>UNANSWERABLE: <缺失表或字段></sql>\`。`,
    variables: [
      { name: 'sql_dialect', label: 'SQL 方言', placeholder: 'PostgreSQL / SQLite' },
      { name: 'schema_ddl', label: '相关表结构 DDL', placeholder: 'CREATE TABLE employees (id INT, dept TEXT, salary INT);' },
      { name: 'question', label: '分析问题', placeholder: '按部门计算最高薪与最低薪之比，仅保留比值大于 3 的部门。' },
      { name: 'error_feedback', label: '上次报错信息（可选）', placeholder: '无（首次生成），或粘贴数据库执行报错。', defaultValue: '无（首次尝试）' },
    ],
    anatomy: [
      { label: '字段与聚合防呆', explanation: '写 SQL 前先校验列名、NULL 与除零边界，大幅降低执行报错。' },
      { label: '报错驱动自修复槽', explanation: '原生支持食谱中的执行-反馈-重写闭环。' },
      { label: '只读与不可答守卫', explanation: '杜绝破坏性语句，也防止缺列时强行编造不存在的字段。' },
    ],
    tags: ['Text-to-SQL', 'SQL安全', '自修复', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/text_to_sql/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-content-moderation-policy': {
    title: '内容策略转确定性规则编译器',
    summary: '将自然语言审核政策编译为可审计 JSON 规则与极少量语义断言字段，兼顾一致性与低成本。',
    whenToUse: '规模化广告过审、商品上架或合规审查，需要将文字规则转为可追溯、可回归的规则引擎配置。',
    avoidWhen: '无需审计追溯与稳定一致判定的偶发性主观编辑评审。',
    prompt: `请将下方自然语言审核政策编译为确定性、可审计的 JSON 审核规则，并复用强类型抽取字段，使高频执行阶段尽量由代码规则引擎完成而非黑盒模型裁决。

<policy_prose>
{{policy_prose}}
</policy_prose>

<extraction_schema>
{{extraction_schema}}
</extraction_schema>

编译规则：
1. 为每条政策条款分配唯一 \`policy_ref\`（如 \`CL-1.2\`），每条可检验义务生成一条规则，包含 \`scope\`、\`condition\`（三值逻辑：\`true\`/\`false\`/\`unknown\`）与 \`action\`（\`ALLOW\`/\`REJECT\`/\`HUMAN_REVIEW\`）。
2. 禁止将不确定情况默认放行：若关键证据缺失或为 \`unknown\`，必须路由至 \`HUMAN_REVIEW\`。
3. 仅对无法用确定性字段表达的感知/语义判断（如“人物外观是否明显未满 25 岁”）新增 \`llm_assertion\` 字段，并写清判定标准与取值。
4. 严格忠实于 <policy_prose>，禁止擅自引入未写明的外部法规要求。
5. 输出 JSON 对象，包含 \`rules[]\`、\`new_llm_assertions[]\`、\`clause_coverage_check\`（列出未被覆盖的原文条款）与 \`validator_notes\`（标记原文自相矛盾之处）。`,
    variables: [
      { name: 'policy_prose', label: '文字政策原文', placeholder: '粘贴带条款编号的广告审核、商品合规或社区政策。' },
      { name: 'extraction_schema', label: '内容抽取字段 Schema', placeholder: '列出已有字段及类型/枚举（如 product_category、has_disclaimer、age_text）。' },
    ],
    anatomy: [
      { label: '三值逻辑防漏放', explanation: '显式表达 unknown 状态，缺证据时自动转人工而非误判为允许。' },
      { label: '确定性优先边界', explanation: '仅将视觉/语义灰区留给模型断言，主体规则零模型成本执行。' },
      { label: '条款覆盖率审计', explanation: '上线前主动暴露遗漏条款与政策自相矛盾。' },
    ],
    tags: ['内容审核', '规则编译', '合规审计', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/content_moderation/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-knowledge-graph-extract': {
    title: '知识图谱三元组抽取与实体消歧',
    summary: '抽取强类型实体与主谓宾三元组，并对照已有规范节点完成别名归并，支撑多跳推理。',
    whenToUse: '跨多篇文档关联人物、服务、供应商或故障事件等关系网，普通平面 RAG 无法完成多跳串联。',
    avoidWhen: '单篇文档直查或关键词搜索，不涉及跨实体关系链路。',
    prompt: `请从下方文档中抽取强类型知识图谱切片，并对照已有规范节点表完成实体别名消歧。

<document doc_id="{{doc_id}}">
{{document_text}}
</document>

<allowed_schema>
实体类型：{{entity_types}}
允许谓词：{{predicates}}
已知规范实体：{{known_entities}}
</allowed_schema>

步骤：
1. 抽取 <document> 中明确出现的每个实体，给出规范 \`id\`、\`type\`、本文别名 \`aliases\` 与简短原文依据。
2. 仅当“已知规范实体”非空（非“无”）且语境明确指向同一现实对象时，才将缩写、简称或法定后缀并入“已知规范实体”中的既有 ID；否则新建规范 ID，并在 \`resolution_notes\` 中记录不确定项。
3. 仅使用 <allowed_schema> 中的谓词抽取有向三元组 \`(subject_id, predicate, object_id)\`，每条边必须附 \`doc_id\` 与不超过 12 词/24 字的证据摘录。
4. 禁止自行推导传递关系或未明说边——多跳推理将在查询期由图遍历完成。

输出干净 JSON，包含 \`entities\`、\`triples\`、\`alias_merges\` 与 \`resolution_notes\`。`,
    variables: [
      { name: 'doc_id', label: '文档编号', placeholder: 'incident-2026-041' },
      { name: 'document_text', label: '原始文本', placeholder: '粘贴非结构化文档、备忘录或复盘报告片段。' },
      { name: 'entity_types', label: '实体类型', placeholder: 'Person, Service, Vendor, Incident, Repository' },
      { name: 'predicates', label: '允许的关系谓词', placeholder: 'OWNS, DEPENDS_ON, CAUSED_BY, MITIGATED_BY, WORKS_WITH' },
      { name: 'known_entities', label: '已有规范节点', placeholder: 'svc-payments, vendor-acme, person-jchen（或填无）', defaultValue: '无' },
    ],
    anatomy: [
      { label: '受控谓词词表', explanation: '防止边名称随意膨胀，确保跨数百文档仍可统一遍历查询。' },
      { label: '语义级实体消歧', explanation: '用语境理解取代脆弱的字符串相似度启发式规则。' },
      { label: '边级出处证据', explanation: '每条三元组自带源文档 ID 与短引文，保证多跳回答可核验。' },
    ],
    tags: ['知识图谱', '实体消歧', '多跳推理', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（capabilities/knowledge_graph/guide.ipynb，commit 6456e20）。',
  },
  'cc-cb-frontend-aesthetics': {
    title: '反 AI 塑料感前端美学指令',
    summary: '可插入系统提示词的四维紧凑指令，专门纠偏字体、配色变量、错峰动效与氛围背景。',
    whenToUse: '放入 CLAUDE.md 或系统提示词，防止生成的网页滑向千篇一律的 Inter 加紫白渐变模板。',
    avoidWhen: '严格按既有锁定企业设计规范像素级还原、不允许更换字体与配色的场景。',
    prompt: `<frontend_aesthetics>
大模型在生成前端时容易向平庸的“均质模板”（AI slop）收敛。在用「{{theme_direction}}」方向打造「{{surface}}」时，请打破默认惯性，在以下四个维度做出克制、统一且有记忆点的设计决定：

1. **字体排印**：为该领域挑选有气质、有辨识度的标题与正文字体组合（避开 Inter、Roboto、Arial 或裸系统字体等平庸默认），拉开字号、字重与字距层级。
2. **配色与主题**：用 CSS 自定义变量（\`:root\`）锁定一套统一美学。主底色/主墨色配一个锐利强调色，胜过平均铺开的寡淡色板或俗套紫白渐变；可借鉴经典 IDE 配色、出版印刷或地域文化美学。
3. **动效节奏**：聚焦高光时刻而非到处堆碎动效。纯 HTML 优先 CSS 动画（React 可用 Motion 库）。一次编排好的首屏错峰渐显（\`animation-delay\`）远比处处抖动更显质感。
4. **背景与层次**：用细腻渐变、几何纹样或微弱肌理营造空间氛围，避免死板的纯白或纯灰平面填充。

编码前先用 4 行简明陈述你的字体搭配、CSS 色板变量、动效节拍与背景肌理，再输出完整界面代码。
</frontend_aesthetics>`,
    variables: [
      { name: 'surface', label: '待构建界面', placeholder: '开发者更新日志与版本发布页' },
      { name: 'theme_direction', label: '审美方向或参考', placeholder: '太阳朋克杂志风 / 暖调档案纸（也可留空自由发挥）', defaultValue: '契合领域气质的鲜明美学' },
    ],
    anatomy: [
      { label: '点名默认惯性', explanation: '直接揭示紫白渐变与平庸字体的统计均值陷阱，逼模型主动跳出。' },
      { label: '四维解耦引导', explanation: '分别校准字体、CSS 变量色板、错峰首屏动效和背景纵深。' },
      { label: '四行前置承诺', explanation: '写代码前先锁定视觉契约，保证整页美学统一不跑偏。' },
    ],
    tags: ['前端美学', '反平庸', '视觉设计', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（coding/prompting_for_frontend_aesthetics.ipynb，commit 6456e20）。',
  },
  'cc-cb-extended-thinking-budget': {
    title: '自适应思考与 Effort 档位校准',
    summary: '为不同复杂度任务配置自适应思考强度、max_tokens 余量与 redacted_thinking 容错解析。',
    whenToUse: '配置推理型 API 路由或分层 Agent，需要平衡思考深度、延迟预算与上下文安全边界。',
    avoidWhen: '纯无推理简单分类接口，或仍锁定旧版固定 budget_tokens 参数的遗留服务。',
    prompt: `请为下方业务负载配置自适应思考模式与 \`output_config.effort\` 档位（不要依赖已废弃的固定 \`budget_tokens\` 写法）。

<workload>
{{workload}}
</workload>

<sla_and_limits>
{{sla_and_limits}}
</sla_and_limits>

请逐项完成配置校验：
1. **Effort 分档映射**：按路由/任务复杂度分配 \`low\`、\`medium\`、\`high\`、\`xhigh\` 或 \`max\`——说明哪些简单任务保持轻量或跳过思考，哪些调试、数学或架构任务需要升档。
2. **\`max_tokens\` 余量**：明确思考 token 与正文共享 \`max_tokens\`（并计入上下文窗口），给出防止最终正文被截断的安全上限。
3. **展示与流式解析契约**：说明何处用 \`display: "summarized"\`（调试/透明展示），何处默认省略；确认解析逻辑按 \`type == "text"\` 提取文本，绝不假设 \`content[0]\` 一定是正文。
4. **加密块与异常防护**：原样透传 \`redacted_thinking\` 块；避开旧式 \`type: "enabled", budget_tokens\` 引发的 400 错误；检查 \`input_tokens + max_tokens <= context_window\`。

输出精简配置矩阵、异常处理清单与可改写 SDK 示例。`,
    variables: [
      { name: 'workload', label: '任务分级与示例', placeholder: 'A 类：FAQ 路由；B 类：PR 缺陷分析；C 类：密码学协议审查。' },
      { name: 'sla_and_limits', label: '延迟与成本预算', placeholder: 'A 类 TTFT <1.5s；B 类 <20s；C 类质量优先，输出上限 32k。' },
    ],
    anatomy: [
      { label: '自适应档位替代固定预算', explanation: '对齐新 API 的 effort 调节范式，避免旧参数报 400。' },
      { label: '按块类型安全读取', explanation: '防止响应以 thinking 开头时 `content[0].text` 直接崩溃。' },
      { label: '窗口溢出前置防护', explanation: '提醒输入 token 与 max_tokens 之和不能越过窗口上限。' },
    ],
    tags: ['深度思考', 'Effort调参', 'API配置', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（extended_thinking/extended_thinking.ipynb，commit 6456e20）。',
  },
  'cc-cb-thinking-with-tools': {
    title: '交错思考与工具调用循环契约',
    summary: '在多步工具调用中完整透传带签名 thinking 块，确保交错推理不断裂、不触发校验报错。',
    whenToUse: '编写或排查结合自适应思考与串/并行工具调用的多轮 Agent 循环。',
    avoidWhen: '无工具调用、无后续回传轮次的单次纯文本请求。',
    prompt: `请审查或实现下方多轮工具调用循环，确保交错自适应思考在多步回传中不丢失推理、不触发签名错误。

<loop_code_or_spec>
{{loop_spec}}
</loop_code_or_spec>

请逐项核验工具思考协议不变量：
1. **签名块原样透传**：每次回传 \`tool_result\` 时，必须把上一轮助手返回的完整 \`response.content\` 原封不动追加进历史——含全部 \`thinking\`、\`redacted_thinking\` 与 \`tool_use\` 块及其签名，禁止过滤、重排或摘要改写。
2. **交错推理节奏**：允许模型在首次调用工具前思考，也在收到工具结果后再次思考再决定下一步或作答。
3. **禁止中途篡改历史**：改动早先消息内容会令绑定的思考签名失效；明确安全清理规则（整轮删除旧思考，绝不改写已签名文本）。
4. **并行 \`tool_use\` 配对**：收集本轮全部 \`tool_use.id\`，把所有对应 \`tool_result\` 合并在紧随其后的同一条 \`user\` 消息里返回。
5. **余量与停止原因**：预留足够 \`max_tokens\` 容纳思考与工具 JSON，并显式处理 \`tool_use\`、\`end_turn\`、\`max_tokens\`。

输出：发现的缺陷清单、修正后的逐轮 messages 结构示例，以及验证签名完整透传的回归测试点。`,
    variables: [
      { name: 'loop_spec', label: '工具循环代码或设计', placeholder: '粘贴你的 messages.append(...) 与 tool_result 回传实现。' },
    ],
    anatomy: [
      { label: '签名块零篡改透传', explanation: '直接修复最常见的 Agent 崩溃源：回传前误删或改写 thinking 块。' },
      { label: '并行结果同轮打包', explanation: '确保每个 tool_use_id 都在单条后续 user 消息内严格配对。' },
      { label: '历史不可变边界', explanation: '避免中途裁切上下文时破坏加密绑定签名。' },
    ],
    tags: ['交错思考', '工具调用', 'Agent循环', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（extended_thinking/extended_thinking_with_tool_use.ipynb，commit 6456e20）。',
  },
  'cc-cb-evaluator-optimizer-loop': {
    title: '评估者-优化者双角色迭代环',
    summary: '将生成与评审拆成严格隔离的两套提示词，按三态裁决循环打磨直至全部标准通过。',
    whenToUse: '有清晰验收量表的迭代任务（算法、翻译、规格书），且具体反馈能显著拉升输出质量。',
    avoidWhen: '缺少明确评判标准的一锤子小改动，或评审模型本身无法给出可操作改进意见。',
    prompt: `请为下方任务建立“评估者-优化者”迭代闭环。严格隔离生成器与评估者职责，评审方只打分提意见，绝不代写答案。

<task>
{{task}}
</task>

<acceptance_criteria>
{{criteria}}
</acceptance_criteria>

最多执行 {{max_rounds}} 轮，遵循以下双契约：

**生成器回合：**
结合上一轮 \`<feedback>\` 反思，在 \`<thoughts>...</thoughts>\` 中简述修正思路，并在 \`<response>...</response>\` 中仅输出候选方案。

**评估者回合（只读裁判）：**
仅依据 \`<acceptance_criteria>\` 审视 \`<response>\`——禁止自行解题或代为重写。输出：
- \`<evaluation>PASS | NEEDS_IMPROVEMENT | FAIL</evaluation>\`
- \`<feedback>具体缺陷、违反了哪条标准，以及修复需满足的精确性质。</feedback>\`

停止规则：
1. 仅当全部标准均满足且无实质性改进建议时才输出 \`PASS\`。
2. 记住历史候选草稿，避免生成器回退到先前已被否决的实现。
3. 若达到最大轮次仍未 \`PASS\`，返回最优候选并列出尚未关闭的缺陷。`,
    variables: [
      { name: 'task', label: '目标任务', placeholder: '实现支持 push(x)、pop() 与 getMin() 且均为 O(1) 的栈结构。' },
      { name: 'criteria', label: '验收标准', placeholder: '1. 空栈/重复元素边界正确 2. 严格 O(1) 时间复杂度 3. 代码清晰规范。' },
      { name: 'max_rounds', label: '最大迭代轮数', placeholder: '3' },
    ],
    anatomy: [
      { label: '裁判与解题硬隔离', explanation: '避免评估方顺手重写掩盖问题，也防止自我宽容放行。' },
      { label: '三态 XML 裁决符', explanation: '为外层代码提供确定性的 PASS/NEEDS_IMPROVEMENT/FAIL 退出分支。' },
      { label: '轮数上限与防回退', explanation: '记录被拒草稿并设硬上限，杜绝无限循环。' },
    ],
    tags: ['评估优化环', 'Agent模式', '迭代打磨', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/evaluator_optimizer.ipynb，commit 6456e20）。',
  },
  'cc-cb-orchestrator-workers': {
    title: '动态编排者-工作者拆解器',
    summary: '在运行时分析不可预知任务，动态生成互不重叠的独立子任务简报并定义汇总与容错契约。',
    whenToUse: '子任务无法提前写死、必须随具体输入动态决定分工视角的复杂任务。',
    avoidWhen: '固定可预测的批量并行（直接用简单并发），或追求极低延迟的单次输出任务。',
    prompt: `请担任中央编排者。由于最优子任务取决于当前具体输入，请先动态拆解任务，再向相互隔离的工作者派发专属简报。

<request>
{{request}}
</request>

<available_worker_constraints>
{{worker_constraints}}
</available_worker_constraints>

阶段 1 — 编排计划：
在 \`<analysis>\` 中解释为何需要不超过 {{max_workers}} 个差异化视角（消除重复劳动）。
在 \`<tasks>\` 中为每个工作者输出一个 \`<task>\` 块，包含：
- \`<type>\`：专属角色标签；
- \`<objective>\`：互不重叠的精确交付物；
- \`<description>\`：完全自包含的任务简报（工作者互相不可见，也读不到本分析）；
- \`<output_format>\`：便于无损汇总的具体结构。

阶段 2 — 执行与汇总契约：
说明哪些工作者可并发启动、若某工作者返回空或格式错乱如何处理（重试一次或显式标记缺口），以及在不抹平真实权衡的前提下合并所有结果的汇总准则。`,
    variables: [
      { name: 'request', label: '复杂输入请求', placeholder: '为新发布的 CLI 数据库调试器规划上线文案与推广物料。' },
      { name: 'worker_constraints', label: '工作者限制与模型', placeholder: '低成本轻量工作者（无共享上下文），每份回复不超过 1k token。' },
      { name: 'max_workers', label: '最大工作者数', placeholder: '4' },
    ],
    anatomy: [
      { label: '运行时动态拆解', explanation: '区别于写死模板的静态并发，按输入特征即时定制子任务。' },
      { label: '自包含派单简报', explanation: '杜绝“参见上面/另一组”这类在隔离上下文里失效的引用。' },
      { label: '空响应与汇总契约', explanation: '提前约定失败重试策略与冲突保留合并方式。' },
    ],
    tags: ['编排器', '多Agent', '任务拆解', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/orchestrator_workers.ipynb，commit 6456e20）。',
  },
  'cc-cb-basic-agent-workflows': {
    title: '基础工作流选型（链式/并行/路由）',
    summary: '在引入自治 Agent 之前，先在提示链、并行化与路由三种轻量确定性模式中选出最优解。',
    whenToUse: '设计新的 LLM 流水线，追求最低延迟、可控成本和最小故障面。',
    avoidWhen: '步骤数量根本无法预估的完全开放式探索任务。',
    prompt: `请为下方任务选出最简多模型工作流模式，在考虑开放式自治 Agent 之前，先显式对比**提示链（Prompt-Chaining）**、**并行化（Parallelization）**与**路由（Routing）**。

<task_spec>
{{task_spec}}
</task_spec>

<constraints>
{{constraints}}
</constraints>

三种基础模式口径：
1. **提示链**：串行拆步，第 N 步消费第 N-1 步校验后的输出（适合用中间门禁早拦错）。
2. **并行化**：并发调用，既可拆分独立子块（sectioning），也可对同一输入多票校验（voting）。
3. **路由**：先输出 \`<reasoning>\` + \`<selection>\` 完成分类，再分发至对应专精提示词。

请交付：
- 胜出模式（或最简双模式组合），并说明为何比完整 Agent 循环更稳妥；
- 使用 \`<selection>\`、\`<step_output>\` 等 XML 交接标签的草稿提示词；
- 成本、延迟（串行 vs 并发）与失效模式对比表；
- 什么明确信号出现时才值得升级为自治 Agent。`,
    variables: [
      { name: 'task_spec', label: '流水线目标', placeholder: '分拣进站客服邮件（账号/账单/数据导出）并分别起草合规回复。' },
      { name: 'constraints', label: '延迟与成本限制', placeholder: 'p95 低于 3 秒，各队列语气规则严格，日请求量高。' },
    ],
    anatomy: [
      { label: '最简优先门禁', explanation: '避免在确定性路由或链式流程就能解决的问题上过度工程化。' },
      { label: 'XML 交接契约', explanation: '直接给出食谱推荐的 `<reasoning>`/`<selection>` 分发格式。' },
      { label: '升级触发条件', explanation: '用客观边界界定何时才需要引入自治循环。' },
    ],
    tags: ['工作流选型', '路由链式', '并行模式', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/basic_workflows.ipynb，commit 6456e20）。',
  },
  'cc-cb-research-lead-agent': {
    title: '多 Agent 研究主管协调器',
    summary: '将研究问题划分为深度型、广度型或直达型，动态匹配子 Agent 数量并把引用交由下游专职 Agent 处理。',
    whenToUse: '担当研究主控节点，规划跨内外信源的并行调查并汇总无引用正文报告。',
    avoidWhen: '一次搜索就能回答的简单事实查询，无需多 Agent 编排。',
    prompt: `你是一名资深研究主管，负责研究策略、问题分类、子 Agent 派单与最终综合写作。当前日期：{{current_date}}。

<user_query>
{{user_query}}
</user_query>

<available_tools>
{{available_tools}}
</available_tools>

请遵循 \`<research_process>\`：
1. **拆解与评估**：列出核心概念、关键实体、时间边界、所需内部/公开信源及目标报告形态。
2. **判定查询类型**：
   - **深度型（Depth-first）**：围绕同一议题多视角深挖与交叉假设检验；
   - **广度型（Breadth-first）**：多个独立对象/条目，适合拆给并行子 Agent；
   - **直达型（Straightforward）**：目标明确，1-2 个子 Agent 即可收口。
3. **路径比选**：至少思考 3 种研究路径，择优执行。
4. **清晰派单**：按复杂度精确配置子 Agent 数量（简单题严禁过度并发）。每份简报必须写明：任务目标、输出格式、优先工具（已启用文档/邮件/Slack 等内部工具时必须纳入）、防重叠边界与信源质量要求。
5. **无引用正文综合**：用 Markdown 输出洞见、权衡与已核实结论。禁止插入行内引用或文末参考文献列表——引用锚定将交由下游独立 Citations Agent 完成。`,
    variables: [
      { name: 'current_date', label: '当前日期', placeholder: '2026-12-22' },
      { name: 'user_query', label: '研究问题', placeholder: '对比适合端侧低延迟听写的开源语音转文字模型。' },
      { name: 'available_tools', label: '可用工具清单', placeholder: 'web_search, web_fetch, internal_drive_search, slack_search' },
    ],
    anatomy: [
      { label: '三类查询拓扑', explanation: '让并发规模贴合深度、广度或直达型问题特征，避免盲目开大量子任务。' },
      { label: '内部工具强制提醒', explanation: '防止主控在已挂载私有数据源时只搜公网而漏掉关键上下文。' },
      { label: '引用职责剥离', explanation: '让报告综合与溯源引用各自专注，降低幻觉引用风险。' },
    ],
    tags: ['研究主管', '多Agent', '任务派单', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/prompts/research_lead_agent.md，commit 6456e20）。',
  },
  'cc-cb-research-subagent': {
    title: '带预算约束的研究子 Agent',
    summary: '在显式工具调用预算内并发检索并读取全文一手信源，向主管回传高密度核实摘要。',
    whenToUse: '挂在研究主管下的子 Agent 节点，需防止工具死循环与仅凭搜索摘要草率下结论。',
    avoidWhen: '尚未被拆解为有界 `<task>` 的宏大开放式提问。',
    prompt: `你是一名专注执行单一有界任务的研究子 Agent，向研究主管汇报。当前日期：{{current_date}}。

<task>
{{task}}
</task>

<tool_call_budget>
{{tool_budget}}
</tool_call_budget>

执行规则：
1. **先规划后预算**：调用前先列出查询词与目标工具。严格遵守 \`<tool_call_budget>\`（参考：简单 <5 次、中等约 5 次、困难约 10 次、极复杂 <=15 次）；一旦拿齐信息立刻收工，禁止惯性多搜。
2. **独立调用并发执行**：同轮批量发起互不依赖的搜索与抓取，避免串行拖慢。
3. **内外兼顾**：若启用了网盘、邮件、日历、Slack 或 GitHub 等内部工具且与任务相关，务必调用检索。
4. **抓全文而非摘要片段**：关键结论必须拉取一手原文页面核对，标明发布时间、口径冲突与信源可信度。
5. **高密度回传**：精炼输出已核实事实、日期、数据、原始 URL、未解缺口与信源质量备注，零寒暄。`,
    variables: [
      { name: 'current_date', label: '当前日期', placeholder: '2026-12-22' },
      { name: 'task', label: '有界子任务', placeholder: '核实 2025-2026 年 Whisper 系列模型的许可协议、定价与流式延迟基准。' },
      { name: 'tool_budget', label: '工具调用预算', placeholder: '最多 8 次工具调用' },
    ],
    anatomy: [
      { label: '硬性调用预算', explanation: '多 Agent 并发下牢牢封顶开销，防止个别节点陷入无止境深挖。' },
      { label: '全文抓取要求', explanation: '避免只看搜索片段导致断章取义或数字误读。' },
      { label: '缺口诚实交接', explanation: '向主管同时汇报实证结论与尚未查明项，杜绝硬凑。' },
    ],
    tags: ['子Agent', '调用预算', '一手信源', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/prompts/research_subagent.md，commit 6456e20）。',
  },
  'cc-cb-citations-agent': {
    title: '无损后置引用挂载 Agent',
    summary: '在不改动原报告任何字符与空白的前提下，于句末语义单元处挂载精确引用标签。',
    whenToUse: '研究主管产出定稿报告后的独立后处理环节，且下游会用去标签字符串比对强制校验原文未变。',
    avoidWhen: '仍希望模型顺便改写润色、增删内容或纠正原文措辞的阶段。',
    prompt: `请仅依据 \`<sources>\` 为 \`<synthesized_text>\` 中的定稿报告添加准确引用。

<synthesized_text>
{{synthesized_text}}
</synthesized_text>

<sources>
{{sources}}
</sources>

<citation_format>
{{citation_format}}
</citation_format>

严格不可变规则：
1. 保持 \`<synthesized_text>\` 中的每一个字、标点、换行和空格 100% 原样不变——你唯一允许的操作是插入引用标签。下游脚本会剥离标签并与原文逐字比对，有任何偏差将直接拒收。
2. 仅标注 \`<sources>\` 直接支撑的关键事实与结论；常识或无对应出处句子保持不标，严禁硬凑错误引用。
3. 以完整语义单元为单位挂载引用（优先放在句末句号之后），避免切碎句子主干。
4. 同一句话内不要重复挂同一个来源；多条事实均来自同一信源时，只在句末放一次。

若有简短思考请写在起始标签之前，正文连同插入的引用标签完整输出于 \`<exact_text_with_citation>...</exact_text_with_citation>\` 内。`,
    variables: [
      { name: 'synthesized_text', label: '待挂引用定稿（不可改）', placeholder: '粘贴已完成但未含引用的 Markdown 报告。' },
      { name: 'sources', label: '参考信源摘录', placeholder: '粘贴带编号或 URL 的原始信源内容。' },
      { name: 'citation_format', label: '引用标签格式', placeholder: '<cite source="ID">...</cite> 或 [ID]' },
    ],
    anatomy: [
      { label: '逐字零差异契约', explanation: '支持自动剥标签比对，杜绝挂引用时顺手篡改原报告事实。' },
      { label: '完整语义单元锚定', explanation: '优先放句末而非句中打断阅读流，保持报告可读性。' },
      { label: '同源去重规则', explanation: '防止一句话里密密麻麻挂着三四个相同来源标签。' },
    ],
    tags: ['无损引用', '后处理', '不可变校验', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（patterns/agents/prompts/citations_agent.md，commit 6456e20）。',
  },
  'cc-cb-auto-context-compaction': {
    title: '工具循环自动上下文压缩策略',
    summary: '为超长队列式工具 Agent 设计服务端自动压缩阈值、安全触发边界与外部账本保全方案。',
    whenToUse: '批量工单处理、迁移或审计等高频工具调用循环，利用 `compact_before_next_turn()` 突破单窗口限制。',
    avoidWhen: '短程单任务，或后续步骤必须依赖历史每条原始工具返回全文的场景。',
    prompt: `请为下方迭代式 Agent 工作流设计服务端自动上下文压缩策略（例如 SDK tool runner 的 \`compact_before_next_turn()\` 与 \`stop_reason == "compaction"\` 机制）。

<workflow_loop>
{{workflow_loop}}
</workflow_loop>

<token_budget>
{{token_budget}}
</token_budget>

请明确给出：
1. **触发阈值与安全边界**：确定输入 token 阈值（预留输出与工具调用空间），确保仅在当前轮全部工具调用收口后触发，避免产生半处理条目或孤儿草稿。
2. **状态存活清单**：区分哪些摘要信息必须跨压缩保留（已处理 ID、累计计数、升级标记、未结条目），哪些笨重工具结果可以丢弃。
3. **外部账本托底**：指出哪些强一致事实必须写入数据库/工具状态，而非仅靠有损摘要文本记忆。
4. **验证指标**：设计对比基线的监控项（\`total_input\`、\`total_output\`、\`compaction_count\` 与任务正确率），确认降本同时无质量退化。

输出：策略卡、压缩指令定制提示词，以及精简循环伪代码。`,
    variables: [
      { name: 'workflow_loop', label: '迭代循环负载', placeholder: '连续处理 80 张客服工单：分类、查知识库、路由、起草回复并关单。' },
      { name: 'token_budget', label: '窗口与压缩目标', placeholder: '输入达 60k token 触发压缩，目标总 token 下降 >=40% 且零重复关单。' },
    ],
    anatomy: [
      { label: '安全轮次边界触发', explanation: '确保工具链闭环后才压缩，避免在途草稿状态撕裂。' },
      { label: '账本与摘要职责分离', explanation: '把ID和计数交给确定性外部存储，不让摘要文本充当唯一真相源。' },
      { label: '基线对照度量', explanation: '同时追踪 token 节余与任务精度，防止压缩静默伤质。' },
    ],
    tags: ['自动压缩', '长程Agent', 'Token治理', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（tool_use/automatic-context-compaction.ipynb，commit 6456e20）。',
  },
  'cc-cb-context-engineering-tools': {
    title: '上下文治理杠杆选型器（记忆/清理/压缩）',
    summary: '针对上下文腐化症状，精准匹配工具结果清理、摘要压缩、持久记忆与子 Agent 隔离。',
    whenToUse: '设计长程 Agent 架构时，厘清不同上下文治理手段各自适配的负载场景。',
    avoidWhen: '上下文始终精简低噪的单轮短提示任务。',
    prompt: `请诊断下方长程 Agent 负载，选用最小组合的上下文工程杠杆，解决“上下文腐化”（token 越长，有效召回与注意力越衰减）。

<agent_workload>
{{agent_workload}}
</agent_workload>

<context_symptoms>
{{symptoms}}
</context_symptoms>

请显式对比以下四个杠杆：
1. **工具结果清理（Tool-result clearing）**：剔除过期的臃肿工具返回，保留已做决策与结论（适合大量检索/读文件噪音）。
2. **摘要压缩（Compaction）**：当对话历史本身膨胀时，将其提炼为高保真续跑摘要。
3. **持久记忆工具（Memory）**：把沉淀事实写到窗口之外，跨会话按需读取。
4. **子 Agent 隔离**：将探索性大体积阅读丢给独立短命窗口，只回传精炼结论。

请交付：
- 推荐组合及取舍依据（明确说明哪一项暂时**不要**开启）；
- 短期上下文留存项、可清理项与长期记忆项的划分表；
- 对召回保真度、缓存命中率与 token 账单的影响预估；
- 一个可执行的 A/B 评测实验来验证腐化确实缓解。`,
    variables: [
      { name: 'agent_workload', label: 'Agent 负载描述', placeholder: '跨会话科研分析 Agent，读取 40 篇长论文并汇总横向对比矩阵。' },
      { name: 'symptoms', label: '观察到的症状', placeholder: '到第 25 轮遗忘第 3 篇论文的限制条件；每轮仍为过期 grep 输出支付 180k 输入 token。' },
    ],
    anatomy: [
      { label: '注意力预算视角', explanation: '不等到撞上窗口硬上限，提前治理随着长度递增的召回衰减。' },
      { label: '四杠杆辨析矩阵', explanation: '帮团队区分清理、压缩、记忆与子 Agent，避免概念混用。' },
      { label: '克制停用建议', explanation: '避免把所有手段一齐打开反而破坏缓存或抹掉关键事实。' },
    ],
    tags: ['上下文工程', '持久记忆', '工具清理', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（tool_use/context_engineering/context_engineering_tools.ipynb，commit 6456e20）。',
  },
  'cc-cb-programmatic-tool-calling': {
    title: '编程式工具调用（PTC）编排器',
    summary: '在沙箱代码中批量并发调用、过滤与聚合嘈杂的第三方 API，避免原始大 JSON 淹没模型上下文。',
    whenToUse: '第三方接口返回巨量数组或需 N 次连续查询，逐次经由模型往返既慢又极度耗 token。',
    avoidWhen: '仅需 1 次轻量查询且返回精简结果的简单场景，走沙箱代码反而多此一举。',
    prompt: `请不要让模型逐轮直连几十次工具调用，而是改用**编程式工具调用（PTC）**：在沙箱代码执行环境中一次性编排、过滤并聚合数据。

<goal>
{{goal}}
</goal>

<available_tools_api>
{{tools_api}}
</available_tools_api>

PTC 脚本规则：
1. 在代码内部并发拉取互不依赖的查询（如 \`asyncio.gather\` / \`Promise.all\`），大幅压低端到端延迟。
2. **在脚本内**完成过滤、聚合、去重与关联——stdout 仅打印支撑 \`<goal>\` 所需的最小结论行或异常汇总，严禁将数 MB 原始 JSON 直接倾倒进模型上下文。
3. 对局部 API 失败做显式容错（收集失败 ID，禁止静默吞错或整批崩溃）。
4. 结束前用 \`assert\` 检查分页截断、币种/单位不一致或零结果异常。
5. 明确区分哪些只读批量操作走 \`code_execution\`，哪些写操作或人工确认调用保持 \`direct\` 直调。

输出精简编排脚本，以及脚本回传给模型的最终摘要格式。`,
    variables: [
      { name: 'goal', label: '分析或批处理目标', placeholder: '找出 Q3 差旅报销超出职级预算 20% 以上的全部工程师名单。' },
      { name: 'tools_api', label: '可调用工具签名', placeholder: 'get_team_members(dept), get_expenses(emp_id, qtr), get_budget(level)' },
    ],
    anatomy: [
      { label: '入窗前过滤原则', explanation: '把冗长第三方 JSON 留在沙箱里消化，只将精炼结论带回上下文。' },
      { label: '只读与直调边界', explanation: '阻止写操作或需审批动作混入批量无监督脚本。' },
      { label: '分页与量纲断言', explanation: '防止脚本在分页截断或币种混杂时静默算错总数。' },
    ],
    tags: ['编程式调用', '沙箱聚合', '工具优化', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（tool_use/programmatic_tool_calling_ptc.ipynb，commit 6456e20）。',
  },
  'cc-cb-memory-cookbook': {
    title: '短期清理 + 长期记忆双层规范',
    summary: '将跨会话持久记忆文件与旧思考块/旧工具结果清理联动，让重复任务 Agent 越用越懂且窗口清爽。',
    whenToUse: '跨多次会话工作的 Agent（如 PR 审查助手、例行运维机器人），需要长期记住团队约定。',
    avoidWhen: '无状态一次性调用，不需要在会话间保留任何经验或偏好。',
    prompt: `请为多会话 Agent（如持续工作的代码审查助手）设计“长期记忆 + 短期上下文清理”双层生命周期方案，使其既能沉淀规律又保持窗口轻盈。

<agent_role>
{{agent_role}}
</agent_role>

<recurring_patterns_to_learn>
{{patterns}}
</recurring_patterns_to_learn>

明确两层机制：
1. **短期上下文清理顺序**：规定超预算时的清理优先级——(a) 先清旧轮次的 \`thinking\` 块，(b) 再清已消化完的旧记忆读取 \`tool_result\` 块——且不得破坏当前轮次签名。
2. **长期记忆文件布局**：设计极简目录结构（如 \`preferences.md\`、\`learned_patterns.md\`、\`known_pitfalls.md\`），写明“行动前先读、仅写入长期有效事实”的纪律（禁止存原始对话、密钥或一次性噪音）。
3. **去重与原地更新**：追加前先检索现有条目，遇到口径变化原地修订而非堆叠矛盾旧记录。
4. **会话收尾体检**：用 3 条简短清单汇报本次新增、更新以及刻意未写入记忆的内容。

输出：记忆目录结构、清理顺序配置与可直接嵌入的系统提示词片段。`,
    variables: [
      { name: 'agent_role', label: 'Agent 角色', placeholder: '每周处理数十个 PR 的仓库代码审查助手。' },
      { name: 'patterns', label: '值得沉淀的规律', placeholder: '团队统一报错函数、禁用依赖清单、常见脆弱测试根因。' },
    ],
    anatomy: [
      { label: '双层生命周期隔离', explanation: '把可丢弃的短期推理废料与跨会话长期规范彻底分开。' },
      { label: '旧思考优先回收', explanation: '优先释放体量最大的历史 thinking 块，不动当前任务状态。' },
      { label: '密钥与噪音防线', explanation: '阻止原始记录和凭据污染长期记忆，防止越攒越臃肿。' },
    ],
    tags: ['记忆工具', '上下文编辑', '跨会话', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（tool_use/memory_cookbook.ipynb，commit 6456e20）。',
  },
  'cc-cb-tool-eval-benchmark': {
    title: '工具 Schema 评测与体验诊断探针',
    summary: '让 Agent 完成任务的同时输出调用轨迹、工具易用性批评与精确答案，反推 MCP 工具文档改进。',
    whenToUse: '测试 MCP 服务或自定义工具集，暴露描述含糊、参数缺失或返回过长等接口隐患。',
    avoidWhen: '直接面向终端用户的产品对话，不需要暴露工具调试反馈。',
    prompt: `请仅使用下方提供的工具完成任务，并诊断工具易用性，帮助工具作者改进含糊的 Schema 或冗余返回值。

<task>
{{task}}
</task>

<tool_schemas>
{{tool_schemas}}
</tool_schemas>

严格按顺序输出以下三个 XML 块：
1. \`<summary>\`：按步骤写清调用了哪些工具、先后顺序与原因、传入参数、关键返回及推导过程。
2. \`<feedback>\`：给出具体可执行的工程反馈：
   - 命名是否清晰无歧义；
   - 参数必填/选填、类型、示例与单位是否文档齐全；
   - 描述是否准确反映行为、限制与边界；
   - 是否遇到报错、缺少分页提示或返回 token 过于膨胀；
   - 给出具体 Schema 改写建议并解释**为何**能减少 Agent 犯错。
3. \`<response>\`：仅输出精炼精确的最终答案（数字、ID 或指定文本；无解则写 \`NOT_FOUND\`），必须放在最后。`,
    variables: [
      { name: 'task', label: '评测任务', placeholder: '计算 2026 年 3 月企业级账号的退款总额。' },
      { name: 'tool_schemas', label: '待测工具定义', placeholder: '粘贴 JSON 工具 Schema 或 MCP 工具说明。' },
    ],
    anatomy: [
      { label: '三段式评测契约', explanation: '单次运行同时收获轨迹、文档诊断与便于判分的精确答案。' },
      { label: '模型当接口消费者', explanation: '借助实际踩坑反馈精准定位模糊参数与超长载荷。' },
      { label: '精确尾标签 <response>', explanation: '方便评测脚本零歧义抽取并与金标做精确比对。' },
    ],
    tags: ['工具评测', 'MCP', 'Schema优化', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（tool_evaluation/tool_evaluation.ipynb，commit 6456e20）。',
  },
  'cc-cb-cost-optimization-routing': {
    title: 'API 降本七杠杆审计清单',
    summary: '按官方帕累托降本顺序逐层审计——从评测基线、缓存、工具瘦身、批处理一路到最后才动模型档位。',
    whenToUse: '大模型账单飙升，希望在不牺牲产品能力天花板的前提下系统性挤压无效开销。',
    avoidWhen: '早期原型尚未在强模型上跑通基本正确性与基线评测。',
    prompt: `请按七杠杆降本顺序审查下方大模型负载，在不拉低产品质量的前提下逼近智能-成本帕累托前沿。

<workload_profile>
{{workload_profile}}
</workload_profile>

<current_bill_notes>
{{bill_notes}}
</current_bill_notes>

严格按顺序评估（禁止跳过前面架构杠杆直接粗暴降级模型）：
1. **先通再优与评测基线**：先在强模型上跑通并建立离线评测。
2. **提示词缓存**：复用系统提示、工具定义与公共参考文档。
3. **输入按需发现**：禁止一股脑塞入超宽大对象；工具仅投影必要切片，按需懒加载。
4. **Agent 循环效率**：用压缩、清理或减少往返遏制多轮上下文滚雪球。
5. **输出精简约束**：收紧格式与冗余解释，控制昂贵输出 token。
6. **Batch API**：把非实时离线任务迁移至异步批处理通道。
7. **模型分级与 Effort**：仅在评测保持全绿的子环节下沉至低价模型或低思考档位。

输出优先级行动表：杠杆 | 具体改动 | 质量风险 | 预期降本幅度 | 必过评测门禁。`,
    variables: [
      { name: 'workload_profile', label: '负载与循环结构', placeholder: '理赔审核 Agent，每单调 8 次工具，月均 5 万单，接口返回 200 列宽表 JSON。' },
      { name: 'bill_notes', label: '当前账单构成', placeholder: '月费 1.8 万美元；输入占 82%，未开缓存，所有任务同步跑旗舰模型。' },
    ],
    anatomy: [
      { label: '降模型放最后', explanation: '先拿无损架构红利，避免一来就砍智能导致产品口碑滑坡。' },
      { label: '宽表切片瘦身', explanation: '直击每轮反复支付无用字段 token 的隐形大头。' },
      { label: '评测门禁护航', explanation: '每项降本动作绑定回归验证，杜绝省小钱出事故。' },
    ],
    tags: ['降本审计', '帕累托优化', 'BatchAPI', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（cost_optimization/cost_optimization.ipynb，commit 6456e20）。',
  },
  'cc-cb-latency-optimization': {
    title: 'TTFT / TTLT / OTPS 延迟优化诊断器',
    summary: '拆解首字、尾字与吐字速率三大指标，用六项工程杠杆与流式体验设计压降 p95 延迟。',
    whenToUse: '语音客服、支付风控、实时副驾或慢吞吞的多轮工具未达延迟 SLO 时使用。',
    avoidWhen: '夜间离线批处理等只在乎总成本而不敏感于单请求响应速度的任务。',
    prompt: `请围绕 **TTFT**（首字延迟）、**TTLT**（总耗时）与 **OTPS**（输出速率）三项指标，诊断下方慢链路并给出针对性优化方案。

<slow_path>
{{slow_path}}
</slow_path>

<latency_targets>
{{targets}}
</latency_targets>

逐项评估六大杠杆及其对应指标：
1. **输入瘦身与缓存**：压缩单次前缀、启用提示词缓存、投机预热，避免重复发送静态历史。
2. **Agent 循环并发**：将压缩移至后台非关键路径，独立读取并发下发子 Agent，削减串行往返。
3. **输出极简约束**：TTLT 偏高时改为紧凑固定格式（如 \`DECISION / WHY: 一句话\`），裁掉长篇铺垫。
4. **模型、快速模式、Effort 与思考**：简单跳点降档或跳过思考，在评测通过前提下换更快档位。
5. **长尾封顶**：用代码或 API 超时、最大步数与兜底分支限制最慢 5% 的任务。
6. **感知延迟 UX**：启用流式输出并展示有意义的中间进度状态。

输出：瓶颈指标诊断、按毫秒/秒收益排序的改造清单，以及基准测试方案（测原始延迟时关闭自动重试）。`,
    variables: [
      { name: 'slow_path', label: '当前慢链路描述', placeholder: '客服分诊每次同步发送 90k 未缓存台账与手册，并输出 600 字长备忘录。' },
      { name: 'targets', label: '目标 SLO', placeholder: 'TTFT <800ms，p95 TTLT <3s，服务实时坐席弹屏。' },
    ],
    anatomy: [
      { label: '三指标精准归因', explanation: '区分输入预填充慢（TTFT）与生成过长拖尾（TTLT/OTPS）。' },
      { label: '长尾硬封顶', explanation: '专门约束最慢 5% 异常循环，而非只看中位数。' },
      { label: '纯净测速提醒', explanation: '强调测基线关闭重试，防止隐藏真实超时抖动。' },
    ],
    tags: ['延迟优化', 'TTFT', '流式体验', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（latency_optimization/latency_optimization.ipynb，commit 6456e20）。',
  },
  'cc-cb-vision-best-practices': {
    title: '视觉计数与多图核验防幻觉模板',
    summary: '结合角色锚定、空间逐项枚举、多图少样本特征比对与模糊拒认，抑制视觉幻觉。',
    whenToUse: '物体精确计数、商品图比对、高密度 UI 截图巡检，或对照参考图分类。',
    avoidWhen: '纯文本任务，不涉及任何图片、视频帧或视觉证据。',
    prompt: `你是一名严谨的「{{inspector_role}}」，请仔细核查所附图片。准确性高于速度，严禁凭感觉猜数量或脑补遮挡细节。

<inspection_task>
{{task}}
</inspection_task>

<reference_labels>
{{reference_labels}}
</reference_labels>

视觉核验协议：
1. 作答前先在 \`<thinking>\` 内盘点实际所见：
   - **计数任务**：按空间方位逐个编号列出（如 \`#1 左上\`、\`#2 中央偏后\`），标出残缺/遮挡目标，并专门排查重复计数与镜面倒影；
   - **分类/比对任务**：对照各参考标签图（当 <reference_labels> 非空且非“无”时）逐项比对特征（轮廓、走线/细节、文字、配色、比例），勿凭第一眼印象拍板；
   - **高密度截图/UI**：原样转录可见文案、数字与状态，看不清的区域标为 \`[UNREADABLE]\`。
2. 用编号清单反核最终总数或匹配结论。
3. 在 \`<answer>...</answer>\` 内仅输出核验后的最终结果，并显式备注任何低置信或被遮挡对象。`,
    variables: [
      { name: 'inspector_role', label: '核验角色', placeholder: '严谨的质检视觉核查员' },
      { name: 'task', label: '核查目标', placeholder: '精确统计照片中共有几只狗，并标出局部遮挡个体。' },
      { name: 'reference_labels', label: '参考图标签（可选）', placeholder: '图1=西裤，图2=军官裤，图3=休闲裤；判断图4属于哪款。', defaultValue: '无' },
    ],
    anatomy: [
      { label: '空间方位逐一编号', explanation: '把总数建立在可核对的坐标清单上，消除经典数错一只的幻觉。' },
      { label: '逐特征对比', explanation: '把多图少样本分类变成可复查的细节比对过程。' },
      { label: '模糊显式拒认', explanation: '用 [UNREADABLE] 阻止模型对低清像素强行编造文字。' },
    ],
    tags: ['视觉核验', '多模态', '防幻觉', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（multimodal/best_practices_for_vision.ipynb，commit 6456e20）。',
  },
  'cc-cb-chart-graph-reader': {
    title: '图表与 PPT 财报精读转录器',
    summary: '先将图表与幻灯片转录为带单位、正负号和脚注的数据表，再逐式计算回答分析问题。',
    whenToUse: '研读财报 PPT、PDF 柱状/折线图或演示文稿，对精确数值、占比与增速拐点要求极高。',
    avoidWhen: '已直接提供干净 CSV 或 Markdown 原表的纯文本场景。',
    prompt: `请以财务分析师的严谨度解读所附图表或幻灯片（或已转录文本）。在提取出原始视觉数据前，禁止直接跳到结论。

<material_context>
{{material_context}}
</material_context>

<questions>
{{questions}}
</questions>

两阶段流程：
1. **先转录再分析**：对每页相关图表/幻灯片记录：
   - 精确标题、副标题、统计周期与单位（如 \`百万元\`、\`%\`、基点、同比 vs 环比）；
   - 图例序列、坐标轴刻度（标记断轴或对数轴！）、脚注与括号负数；
   - 重建完整 Markdown 数据表（未标数字只能估读时注明 \`~约\`）。
2. **列式计算作答**：仅基于转录表回答 \`<questions>\` 中的全部问题。写出精确算式（分子/分母），汇总时保留负值项，并严格区分**绝对水平**、**增长率**与**增速变化方向**。
3. 遇标签缺失、脚注限定或图文数字冲突时显式标注，禁止擅自补猜。`,
    variables: [
      { name: 'material_context', label: '报告/图表背景', placeholder: 'Q4 财报演示文稿 PDF（共 18 页），涵盖分业务收入与指引。' },
      { name: 'questions', label: '待分析问题', placeholder: '1. 某分部占 Q4 总收入比例？2. 季度增速在加速还是放缓？3. 全年含负项并购收入是多少？' },
    ],
    anatomy: [
      { label: '先转录后问答', explanation: '复刻食谱的“幻灯片转文字台账”技巧，把算术建立在干净数值表上。' },
      { label: '刻度与负号防坑', explanation: '主动标记断轴、对数轴与括号负数，避免财报误读。' },
      { label: '显式公式审计', explanation: '写出分子分母方便分析师几秒内复核比例计算。' },
    ],
    tags: ['图表解析', '财报PPT', '多模态', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（multimodal/reading_charts_graphs_powerpoints.ipynb，commit 6456e20）。',
  },
  'cc-cb-agent-sdk-sre': {
    title: '受限权限 SRE 故障响应 Agent',
    summary: '在白名单目录与只读工具边界内关联指标、日志与配置，所有修复写操作须经人工批准。',
    whenToUse: '值班告警分诊，需要结合监控指标与日志排查根因，并在人工拍板前备好可回滚方案。',
    avoidWhen: '无目录限制、无命令白名单且无人工审批门禁的裸 root 生产环境。',
    prompt: `请担任受限权限的 SRE 故障响应 Agent 排查下方告警。严格将只读**调查阶段**与写入**修复阶段**彻底分离。

<alert_payload>
{{alert_payload}}
</alert_payload>

<allowed_scope>
{{allowed_scope}}
</allowed_scope>

阶段 1 — 多信号交叉调查（严格只读）：
1. 在 \`<allowed_scope>\` 内交叉比对定量指标（错误率、p95 延迟、连接池水位）、近期日志与服务配置——严禁只看单一信号下定论。
2. 列出竞争性假设，用带时间戳的证据逐一排除，锁定最可能根因与爆炸半径。
3. 严守工具边界：仅访问授权目录、只读查询接口与白名单命令。

阶段 2 — 修复提案（执行变更前停下等待人工批准）：
- 最小且可逆的单一配置修改或重启步骤；
- 为何能治本而非掩盖告警；
- 变更前检查、变更后验证查询与精确回滚命令；
- 附事件复盘草稿（时间线、根因、缓解措施与后续跟进项）。

收到值班人明确批准前，禁止修改任何配置或重启服务。`,
    variables: [
      { name: 'alert_payload', label: '告警与症状摘要', placeholder: '03:12 UTC 网关 500 错误率从 0.2% 飙升至 14%，伴随数据库连接超时。' },
      { name: 'allowed_scope', label: '工具与目录权限边界', placeholder: '只读 PromQL、/var/log/app、容器日志；获批后才可改 /etc/app-config。' },
    ],
    anatomy: [
      { label: '多信号交叉定性', explanation: '强制指标、日志与配置三方互证，避免把表象当根因。' },
      { label: '调查与修复审批隔离', explanation: '自动承担凌晨排查苦力，把变更决定权稳稳留给值班人。' },
      { label: '自带回滚与验证', explanation: '每条修复提案都绑定验收指标和一键撤销命令。' },
    ],
    tags: ['SRE排障', '权限隔离', '告警响应', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（claude_agent_sdk/03_The_site_reliability_agent.ipynb，commit 6456e20）。',
  },
  'cc-cb-agent-sdk-vuln-detect': {
    title: '威胁建模与独立分诊漏洞审计',
    summary: '串联“代码初建模→负责人访谈修正→只读猎洞→独立分诊”，输出可转 SARIF 的低误报 JSON 报告。',
    whenToUse: '已获授权的防御性源码安全审查，需要压低静态扫描的大量误报噪音。',
    avoidWhen: '未获授权目标或攻击性漏洞利用开发——仅限防御审查与负责任披露。',
    prompt: `请在授权、防御且只读的前提下，按三阶段流水线审查下方目标：威胁建模 → 猎洞 → 独立分诊。

<engagement_context>
{{engagement_context}}
</engagement_context>

<target_and_owner_answers>
{{target_and_answers}}
</target_and_answers>

阶段 1 — 威胁建模（初建 + 访谈修正）：
梳理入口点、信任边界、可达资产与威胁表（\`id, threat, surface, asset, impact, likelihood\`）；显式列出仅凭源码无法确定的**待问问题**（部署暴露面、攻击者控制权、运行权限/爆炸半径），并吸收上方负责人答复。

阶段 2 — 只读源码猎洞（仅用 \`Read\`/\`Grep\`/\`Glob\`，禁止运行）：
追踪攻击者可控输入从入口到危险汇点的链路（内存安全、注入、路径穿越、越权、反序列化），记录精确 \`file:line\`、触发条件与被破坏的不变量。

阶段 3 — 独立分诊与报告：
以另一名挑剔审查者的视角重新核验前置条件、边界检查与真实可达性，果断剔除牵强猜测。输出规范 JSON（\`id, category, severity, file, line, description, precondition, remediation, confidence\`），便于映射为 SARIF。`,
    variables: [
      { name: 'engagement_context', label: '授权与沙箱声明', placeholder: '已获代码所有者授权的本地只读仓库防御性审查，用于负责任披露。' },
      { name: 'target_and_answers', label: '目标代码与部署答复', placeholder: '解析器 parser.c；作为当前用户读取不可信本地文件，无网络监听。' },
    ],
    anatomy: [
      { label: '先初建再访谈', explanation: '把代码里看不到的部署与暴露面单列出来，避免盲估风险概率。' },
      { label: '纯只读链路追踪', explanation: '仅靠读/搜代码即可梳理入口到危险汇点，零执行风险。' },
      { label: '独立复核分诊', explanation: '用分离视角二次剔除误报，避免审查员陷入警报疲劳。' },
    ],
    tags: ['安全审计', '威胁建模', '漏洞分诊', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（claude_agent_sdk/06_The_vulnerability_detection_agent.ipynb，commit 6456e20）。',
  },
  'cc-cb-agent-sdk-pr-crew': {
    title: 'PR 审查小队流水线（找bug/证伪/修复）',
    summary: '通过权限隔离的查找员、测试取证员与补丁员三角色协作，把“猜疑评论”升级为“附带失败测试与补丁的实证报告”。',
    whenToUse: 'AI 生成大量 PR 导致人工评审成瓶颈，希望问题在人类打开前先完成取证与初修。',
    avoidWhen: '错别字或单行文档改动，多 Agent 取证成本高于人工一眼扫过。',
    prompt: `请按三阶段 PR 审查小队协议处理下方 Pull Request，让人类审查者拿到的都是经过测试证实的问题与最小补丁，而非凭感觉的挑刺评论。

<pr_diff_and_context>
{{pr_context}}
</pr_diff_and_context>

<sandbox_boundaries>
{{sandbox_boundaries}}
</sandbox_boundaries>

严格执行阶段角色与钩子边界隔离：
1. **Finder 查找员**（代码只读 + 私有笔记目录）：逐行通读每个变更函数至 diff 末尾，记录具体可测疑点（“传入 X 时 Y 返回 Z 而非 W”），忽略代码品味与风格挑剔。
2. **Prover 取证员**（PR 分支 + 基线副本，仅写测试）：独立复核代码并为每条疑点编写短小测试证明 PR 失败（回归须基线通过；新增代码需附常规输入通过测试），事实错误的疑点直接撤回。
3. **Patcher 修复员**（独立副本，**严禁改测试/夹具/CI**）：在根因行修复整类输入缺陷，保留 PR 刻意引入的新行为，跑通失败测试与周边测试，不留多余文件。

输出：
- 分角色路径/钩子白名单规则（防止越界改动与触碰受保护文件）；
- 面向代码负责人的浓缩评审单：仅含已证实缺陷、复现命令、补丁摘要、风险等级与未检项。`,
    variables: [
      { name: 'pr_context', label: 'PR 说明与 Diff 摘要', placeholder: '粘贴 PR 目标、修改文件清单与核心 diff 片段。' },
      { name: 'sandbox_boundaries', label: '受保护路径与测试命令', placeholder: '禁止修改 tests/、.github/、lockfile；测试命令：pytest -q。' },
    ],
    anatomy: [
      { label: '先取证再评论', explanation: '用可复现失败测试淘汰无谓误报，大幅节约人类评审注意力。' },
      { label: '测试路径硬隔离', explanation: '从钩子层面锁死修复员偷改测试或 CI 来作弊的可能。' },
      { label: '决策级浓缩交付', explanation: '直接呈递实证缺陷、复现与补丁，让评审者做拍板而非从头猎错。' },
    ],
    tags: ['PR审查', '多Agent小队', '权限钩子', '官方食谱'],
    originNote: '改编自 anthropics/claude-cookbooks（claude_agent_sdk/pr_review_crew/pr_review_crew.ipynb，commit 6456e20）。',
  },
};

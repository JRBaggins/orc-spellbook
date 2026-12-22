// Simplified Chinese overlays for X / Community Viral catalog (16 entries).
// Exact 1:1 ID and {{variable}} parity with ../x-viral.mjs.

export const X_VIRAL_ZH = {
  'x-viral-steelman-redteam': {
    title: '第一性原理钢人论证 + 红队毒打',
    summary: '打破模型奉承讨好：先钢人化理解你的方案，再无情拆解致命假设与故障点。',
    whenToUse: '投入几周开发前，压测架构方案、技术选型或产品 RFC。',
    avoidWhen: '已经定稿的小需求实施。',
    prompt: `从第一性原理犀利审查以下方案，禁止讨好、客套或和稀泥。

待审方案：
{{proposal}}

用 4 个紧凑章节输出：
1. **钢人化复述**：用 2 句话说出这个方案最强的合理性（证明你真正理解了核心意图）。
2. **隐藏前提**：列出 3 个一旦为假整个设计就会崩塌的承重假设。
3. **红队故障推演**：在 10 倍流量或恶意输入下，线上最可能翻车的 3 条真实路径。
4. **更简替代方案**：有没有 20% 工作量即可拿走 80% 收益、复杂度减半的极简解？`,
    variables: [
      { name: 'proposal', label: '待审方案', placeholder: '在 3 个服务间引入 Redis Pub/Sub 事件总线。' },
    ],
    anatomy: [
      { label: '先钢人后拆台', explanation: '防止模型误解你的本意对着稻草人开火。' },
      { label: '反奉承指令', explanation: '显式打断 LLM 对用户的顺从偏好。' },
      { label: '80/20 极简对比', explanation: '在写代码前就暴露过早分布式复杂性。' },
    ],
    originNote: '浓缩自 X 工程社区高频传播的第一性原理架构批评模板（非单一官方原文）。',
    tags: ['红队审查', '第一性原理', '反讨好'],
  },
  'x-viral-codebase-cartographer': {
    title: '端到端执行链仓库测绘图',
    summary: '拒绝无意义的目录树倾倒，通过追踪一条真实主流程快速吃透陌生仓库。',
    whenToUse: '进入新仓库、接手老服务或研究开源项目的前 10 分钟。',
    avoidWhen: '你已经知道要改哪个具体文件哪一行。',
    prompt: `通过追踪一条真实端到端流程测绘当前仓库：{{flow_name}}。

禁止倾倒空泛的目录树，直接输出：
1. **入口 → 出口调用链**：逐步列出精确 \`file:line\` 引用，以及每一跳数据状态发生了什么变换。
2. **核心数据结构**：全项目围绕运转的 3-5 个关键类型或表结构。
3. **复杂度雷区**：最容易踩坑、副作用或隐藏不变量最集中的 3 个文件或模块。
4. **最快安全验证回路**：跑哪一条精确命令能验证这条链路改动无误。`,
    variables: [
      { name: 'flow_name', label: '待追踪主流程', placeholder: '用户登录到 Token 刷新完整链路' },
    ],
    anatomy: [
      { label: '真实执行链', explanation: '比过时的 README 更能反映系统真实运行方式。' },
      { label: '数据结构引力', explanation: '抓牢 3-5 个核心对象就能看懂 80% 代码。' },
      { label: '提前标雷', explanation: '动手前就摸清危险区域。' },
    ],
    originNote: '综合 X 社区高效接手遗留仓库的提示词实践（参考 C4 Model）。',
    tags: ['代码库测绘', '调用链'],
  },
  'x-viral-slop-stripper': {
    title: 'AI 冗余代码与过度工程清道夫',
    summary: '精准清理 AI 生成代码中的无用包装层、不可能分支防御和啰嗦注释。',
    whenToUse: '快速 Vibe Coding 之后、提 PR 之前做一轮减法提纯。',
    avoidWhen: '系统边界校验或合规审计必须保留的日志。',
    prompt: `审查 {{target}}，在不改变外部可观测行为的前提下无情清除 AI 冗余与过度工程。

重点清理（仅限可证明安全处）：
1. 仅用一次的包装函数、透传类、为未来幻想预留的工厂抽象。
2. 可信内部路径里的多余 try/catch、静默兜底与重复参数校验。
3. 复述代码字面意思的废话注释。
4. 零调用方的死开关、无用导出或历史兼容垫片。

修改前先列出每项删减及预计节省行数；应用修改后运行 {{verify_command}} 并汇报净删减行数。`,
    variables: [
      { name: 'target', label: '目标文件或 Diff', placeholder: 'git diff main...HEAD' },
      { name: 'verify_command', label: '测试命令', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: '保行为门禁', explanation: '强制通过测试兜底，避免误删真实边界处理。' },
      { label: '具象反模式清单', explanation: '比模糊的“帮我简化一下”精准十倍。' },
      { label: '净删行数指标', explanation: '将成功锚定在减法而非横向改写。' },
    ],
    originNote: '源自 X 社区爆火的 AI 编码后 Diff 提纯提示词（参考 Refactoring.guru）。',
    tags: ['代码减负', '反过度工程'],
  },
  'x-viral-5-whys-forensic': {
    title: '5-Whys 法医级根因排障',
    summary: '把已观测事实与猜测硬分开，用可证伪测试与五问法挖出根因前不准乱改。',
    whenToUse: '偶发 Bug、线上故障、竞态条件或诡异回归。',
    avoidWhen: '报错行号明确的低级语法错误。',
    prompt: `以法医方式排查以下问题。在根因被严格证明前，**禁止**提出修复补丁。

现象/报错堆栈：
{{symptom}}

按顺序执行：
1. **已知事实 vs 主观假设**：把直接观测到的证据与猜测硬分开。
2. **前 3 高概率假设**：给出故障机制及能最快证伪它的最小检查手段。
3. **取证排查**：读代码/跑诊断逐一排除假设。
4. **5-Whys 因果链**：从表面现象一直追问到结构性根因。
5. **最小修复 + 回归测试**：仅此时给出最小修复，并补一条修前必红、修后必绿的回归测试。`,
    variables: [
      { name: 'symptom', label: '故障现象 / 日志', placeholder: '粘贴报错堆栈、失败测试输出或异常状态...' },
    ],
    anatomy: [
      { label: '证伪优先', explanation: '避免盯死第一个看似合理的猜测打歪补丁。' },
      { label: '先红后绿回归测', explanation: '确保测试真正锁死了修复。' },
      { label: '结构化五问', explanation: '把临时救火变成长期防复发。' },
    ],
    originNote: '综合 X 工程社区高频排障模板（参考 Five Whys）。',
    tags: ['根因排障', '五问法'],
  },
  'x-viral-council-tradeoffs': {
    title: '四席位技术委员会权衡评审',
    summary: '用 4 个冲突视角审视重大取舍，并强制收口为一条明确决议与复盘触发条件。',
    whenToUse: '自建 vs 采购、数据库选型、架构迁移或产品边界僵局。',
    avoidWhen: '有唯一客观答案的事实性查询。',
    prompt: `组建 4 席位技术委员会评估此决策：

决策项：
{{decision}}

约束条件：
{{constraints}}

每个席位输出 3 条干货要点（拒绝空话）：
- **务实交付派**：最快上线验证用户价值、维护成本最低的路径。
- **系统架构派**：长期不变量、扩展悬崖与回滚可逆性。
- **安全与 SRE**：故障爆炸半径、可观测性与被滥用攻击面。
- **唱反调怀疑派**：为什么当前所有选项可能都在解错问题。

最后收口输出**唯一建议**：明确选型、决定性标准，以及未来触发重新评估的具体量化阈值。`,
    variables: [
      { name: 'decision', label: '待评估决策', placeholder: '本地优先同步后端选用 SQLite 还是 Postgres' },
      { name: 'constraints', label: '核心约束', placeholder: '2 人团队，3 周上线，初期单区域' },
    ],
    anatomy: [
      { label: '冲突视角对撞', explanation: '逼出单一回答容易抹平的真实权衡。' },
      { label: '重评触发阈值', explanation: '把模糊焦虑变成量化指标（如并发写入 > 100）。' },
      { label: '禁止和稀泥', explanation: '必须收口唯一推荐，终结“看情况”。' },
    ],
    originNote: '提炼自 X 社区多角色委员会评估提示词（参考六顶思考帽）。',
    tags: ['技术选型', '权衡矩阵'],
  },
  'x-viral-characterization-safety-net': {
    title: '特征测试安全网（重构前锁定现状）',
    summary: '动一行重构代码前，先把遗留模块的真实行为（连同怪癖）用测试死死锁住。',
    whenToUse: '重构无测试遗留代码、计费逻辑、复杂解析器或易碎老模块之前。',
    avoidWhen: '从零开发、目标行为尚未确定的全新功能。',
    prompt: `在修改任何业务源码**之前**，先为 {{target_module}} 建立**特征测试（Characterization Test）安全网**。

硬性规则：
- 本阶段**不要**顺手“修复”可疑怪癖；如实锁定代码当前实际行为（包括丑陋边界），并将可疑处单独标注为 \`TODO(verify-intent)\`。
- 从公开入口覆盖：常规输入、边界值（空、0、最大值、null/undefined）、错误分支及状态顺序交互。
- 避免 Mock 内部私有辅助函数；断言可观测返回值、状态变更与抛出异常。
- 本步严禁改动生产源码。

执行流程：
1. 阅读 {{target_module}} 并列出尚未覆盖的行为分支。
2. 按仓库惯例补充聚焦的特征测试。
3. 运行 {{test_command}} 确认全绿并输出分支覆盖清单。
4. 汇报发现的意外怪癖，等我确认真实意图后再开始重构。`,
    variables: [
      { name: 'target_module', label: '遗留模块路径', placeholder: 'src/billing/calculateTax.js' },
      { name: 'test_command', label: '测试命令', placeholder: 'node --test tests/calculateTax.test.js' },
    ],
    anatomy: [
      { label: '连怪癖一起锁定', explanation: '先记录当下运行时真相，防止重构悄悄改变隐式契约。' },
      { label: '零业务改动边界', explanation: '把织安全网与动手重构严格拆成两步。' },
      { label: '意图待核标记', explanation: '把潜伏 Bug 暴露给人类拍板，不误当成预期行为。' },
    ],
    originNote: '社区改编模板，广泛用于 AI 辅助遗留代码重构（源于 Michael Feathers 特征测试方法，非单一官方原文）。',
    tags: ['特征测试', '遗留重构', '安全网', '现状锁定'],
  },
  'x-viral-diff-first-bug-bisect': {
    title: 'Diff 优先回归排查与 Git Bisect',
    summary: '不盲翻全仓，先拉提交差异并编写自动二分脚本快速锁定首个引入 Bug 的提交。',
    whenToUse: '“上周还好好的”且手头有明确好版本/坏版本及可复现命令的回归问题。',
    avoidWhen: '从未正常跑通过的新功能开发Bug。',
    prompt: `采用 **Diff 优先** 策略定位此回归，不要盲目遍历整个仓库猜测。

故障现象：{{symptom}}
已知正常版本：{{good_ref}}
已知故障版本：{{bad_ref}}

按以下顺序执行：
1. 将上方引用安全绑定为 \`good_ref\` 与 \`bad_ref\`（POSIX 单引号转义），用 \`good_oid=$(git rev-parse --verify --end-of-options "\${good_ref}^{commit}")\` 和 \`bad_oid=$(git rev-parse --verify --end-of-options "\${bad_ref}^{commit}")\` 解析校验（任一失败即停），再只读查看 \`git log --oneline "$good_oid..$bad_oid" --\` 以及可疑的配置/依赖变更。
2. 构建快速、确定性的探测命令（退出码 0 = 正常，1 = 故障，125 = 跳过无法构建的中间提交）。
3. 仅在干净工作树或临时 worktree 中执行 \`git bisect\`（严禁干扰未提交改动），二分锁定首个出错提交。
4. **只读该提交的 Diff**，讲清精确破坏机制、触发条件及最小修复或回滚建议。

返回：首个坏提交哈希、致错代码片段（\`file:line\`）、根因说明与最小回归测试思路。`,
    variables: [
      { name: 'symptom', label: '回归现象', placeholder: '多页表格导出 PDF 时抛出 RangeError。' },
      { name: 'good_ref', label: '正常提交 / Tag', placeholder: 'v2.4.0' },
      { name: 'bad_ref', label: '故障提交 / Ref', placeholder: 'HEAD' },
    ],
    anatomy: [
      { label: '对数级缩小范围', explanation: '把几百个可疑提交压成 O(log N) 次确定性验证。' },
      { label: '125 跳过纪律', explanation: '干净越过无法编译的中间节点，不污染二分结果。' },
      { label: '保护脏工作树', explanation: '借助独立临时工作树防止误清本地进行中改动。' },
    ],
    originNote: '社区改编模板，提炼自 X 工程社区高频传播的 AI 回归二分定位实践（非单一官方原文）。',
    tags: ['回归排查', '二分定位', '差异优先', '故障溯源'],
  },
  'x-viral-api-breaking-change-audit': {
    title: 'API 契约破坏性变更审计器',
    summary: '对比新旧接口 Schema、类型、错误码与语义变化，上线前揪出静默破坏调用方的变更。',
    whenToUse: '合并 REST/GraphQL/RPC/SDK、CLI 参数或插件 IPC 协议改动之前。',
    avoidWhen: '没有任何外部调用方的纯粹内部私有函数重构。',
    prompt: `对比以下**旧版**与**新版**契约，排查所有可能破坏现有调用方的变更。

旧契约 / 引用：
{{old_contract}}

新契约 / 引用：
{{new_contract}}

同时检查线协议与行为语义兼容性：
1. 被删除或重命名的字段、路由、CLI 参数或枚举值。
2. 被收紧的输入校验（可选变必填、类型/范围收窄、新增正则）。
3. 输出结构、可空性、分页游标、排序保证或错误码变化。
4. 鉴权、限流、幂等性或默认值语义偏移。

按三档严重度输出清单：
- \`BREAKING\`（立即破坏既有调用方）
- \`RISKY\`（静默语义偏移或隐式假设收紧）
- \`SAFE\`（纯粹增量且向后兼容）

结尾给出推荐 SemVer 升级位（\`major\` / \`minor\` / \`patch\`）、破坏性变更弃用过渡路径及客户端兼容性测试用例。`,
    variables: [
      { name: 'old_contract', label: '旧契约（Schema / Ref）', placeholder: 'git show main:openapi.yaml' },
      { name: 'new_contract', label: '新契约（Schema / Ref）', placeholder: '当前工作树 openapi.yaml' },
    ],
    anatomy: [
      { label: '协议+语义双审', explanation: '揪出纯 JSON diff 工具根本发现不了的隐蔽行为破坏。' },
      { label: '三档风险分层', explanation: '清晰区分必炸变更、风险偏移与安全增量。' },
      { label: '附弃用过渡路径', explanation: '把硬断代拆解为可执行的新旧共存迁移方案。' },
    ],
    originNote: '社区改编模板，提炼自 X 工程社区分享的 API 契约审查清单（非单一官方原文）。',
    tags: ['接口审计', '破坏性变更', '版本兼容', '契约检查'],
  },
  'x-viral-sql-query-index-forensic': {
    title: 'SQL 慢查询与索引法医级优化',
    summary: '基于真实 EXPLAIN 执行计划定位全表扫描、行估算失真、组合索引错序与写放大陷阱。',
    whenToUse: '接口变慢、p99 延迟飙升、数据库 CPU 打满或上线前复核核心查询计划。',
    avoidWhen: '行数极少的小字典表（<1000 行），盲加索引反而增加写入开销。',
    prompt: `以法医方式分析以下慢查询；禁止脱离执行计划和选择度胡乱推荐索引。

SQL 查询：
\`\`\`sql
{{sql_query}}
\`\`\`

表结构与现有索引：
{{schema_and_indexes}}

EXPLAIN (ANALYZE, BUFFERS) 输出：
\`\`\`
{{explain_output}}
\`\`\`

请输出 4 部分：
1. **瓶颈定位**：结合真实行数与 Buffer 数据点出主耗时节点（全表扫描、嵌套循环放大、临时排序、回表或估算严重漂移）。
2. **查询改写（如适用）**：修复无法走索引的函数包裹、隐式类型转换、\`OR\` 陷阱或深分页 OFFSET 问题。
3. **最小索引方案**：明确复合列顺序（等值 → 范围 → 排序/覆盖），并交代写放大权衡与在线不锁表建索引命令。
4. **验证计划**：说明如何在真实数据量分布下验证提速且不引发锁等待。`,
    variables: [
      { name: 'sql_query', label: '慢 SQL 查询', placeholder: 'SELECT * FROM orders WHERE lower(email) = $1 ORDER BY created_at DESC LIMIT 20;' },
      { name: 'schema_and_indexes', label: '表结构与现有索引', placeholder: 'orders(id, email, status, created_at); idx_orders_email(email)' },
      { name: 'explain_output', label: 'EXPLAIN ANALYZE 输出', placeholder: '粘贴真实执行计划（尚未抓取可写“未抓取”）...' },
    ],
    anatomy: [
      { label: '实证绑定调优', explanation: '靠真实行数与 Buffer 说话，杜绝盲目堆垃圾索引。' },
      { label: '等值-范围-排序口诀', explanation: '把经典 B-Tree 复合索引设计准则直接嵌入诊断。' },
      { label: '写放大与锁表检查', explanation: '平衡查询提速与写入负担、线上 DDL 风险。' },
    ],
    originNote: '社区改编模板，提炼自 X 后端工程师分享的数据库执行计划与索引排障提示词（参考 PostgreSQL EXPLAIN 文档，非单一官方原文）。',
    tags: ['慢查询优化', '索引设计', '执行计划', '数据库调优'],
  },
  'x-viral-flamegraph-hypothesizer': {
    title: '火焰图性能瓶颈假设与实验器',
    summary: '把 CPU/内存火焰图热点栈转译成按收益上限排序的假设与低成本证伪微基准实验。',
    whenToUse: '高 CPU、内存泄漏、帧率掉帧或手头已有真实 Profile 抓取结果时。',
    avoidWhen: '没有任何测量数据就开始拍脑袋做微优化。',
    prompt: `像资深系统工程师一样解读这份性能 Profile，禁止凭直觉盲目优化。

业务场景与性能目标：{{workload_target}}

热点栈 / 火焰图摘录：
\`\`\`
{{profile_data}}
\`\`\`

输出 4 个紧凑章节：
1. **Self Time vs Inclusive Time 甄别**：把真正干重活的叶子函数与只是在等子调用/I/O 的无辜父调用分开。
2. **前 3 高收益假设（按理论天花板排序）**：指明具体机制（分配抖动、锁竞争、序列化、平方级循环、GC 压力、布局回流）、预计最高节省比例及置信度。
3. **证伪微实验**：重写架构前，用成本最低的 A/B 微基准或计数器快速证实/杀死每个假设。
4. **最小第一刀**：针对 #1 实测热点提出唯一外科手术级优化及防回归指标。`,
    variables: [
      { name: 'workload_target', label: '场景与目标 SLA', placeholder: '解析 50MB JSON 批处理；p95 从 2.4s 降至 <600ms' },
      { name: 'profile_data', label: '热点栈 / Profile 数据', placeholder: '粘贴 CPU/内存热点帧及 self%/total%...' },
    ],
    anatomy: [
      { label: '自耗时与总耗时分离', explanation: '防止错怪顶层调度函数而放过真正烧 CPU 的叶子调用。' },
      { label: '理论天花板估算', explanation: '避免花三天把占比仅 2% 的函数提速一倍。' },
      { label: '先实验后重写', explanation: '用低成本证伪替代拍脑袋大重构。' },
    ],
    originNote: '社区改编模板，基于 Brendan Gregg 火焰图性能分析方法论并在 X 社区广泛传播（非单一官方原文）。',
    tags: ['火焰图', '性能剖析', '瓶颈假设', '基准实验'],
  },
  'x-viral-stride-threat-model': {
    title: 'STRIDE 安全威胁建模审查',
    summary: '围绕信任边界系统排查全部 6 类 STRIDE 风险，落到具体攻击链与可自动化验证的防线。',
    whenToUse: '上线鉴权、Webhook、IPC 桥接、文件解析、多租户接口或 AI Agent 工具执行器前。',
    avoidWhen: '不触及输入、状态或信任边界的纯静态排版微调。',
    prompt: `针对以下系统或变更执行聚焦的 **STRIDE 威胁建模**。

系统/功能与核心资产：
{{system_description}}

信任边界与不可信输入：
{{trust_boundaries}}

第 1 步 — 数据流边界：列出参与方、入口、权限跃迁点与存储节点。
第 2 步 — 逐项扫描 6 类 STRIDE（剔除教科书空话，只写具体可利用路径）：
- **S**poofing 仿冒（身份/鉴权绕过、伪造令牌或来源头）
- **T**ampering 篡改（载荷/状态/IPC 篡改，SQL/路径/提示词注入）
- **R**epudiation 抵赖（敏感操作缺少防篡改审计日志）
- **I**nformation Disclosure 信息泄露（越权跨租户、秘密暴露、报错漏敏感栈）
- **D**enial of Service 拒绝服务（无界输入、正则 ReDoS、资源/队列打满）
- **E**levation of Privilege 权限提升（混淆代理、SSRF、批量赋值、作用域逃逸）

第 3 步 — 按「发生概率 × 破坏影响」排名前 3 修复项，每项给出具体防御措施及一条**证明攻击已被拦截**的安全测试。`,
    variables: [
      { name: 'system_description', label: '系统与核心资产', placeholder: '保存签名密钥的多租户 Webhook 接收服务。' },
      { name: 'trust_boundaries', label: '不可信输入与边界', placeholder: '外部 HTTP POST → 解析器 → 任务队列 → 内部 DB' },
    ],
    anatomy: [
      { label: '信任边界前置', explanation: '聚焦不可信字节真正跨越权限边界的危险节点。' },
      { label: '具体攻击链', explanation: '筛掉泛泛教科书套话，只保留真实可落地的威胁。' },
      { label: '可证防线测试', explanation: '把纸面修复变成能进 CI 的安全回归断言。' },
    ],
    originNote: '社区改编模板，提炼自 X 安全工程社区分享的 STRIDE 威胁建模审查提示词（参考 OWASP Threat Modeling，非单一官方原文）。',
    tags: ['安全审计', '威胁建模', '信任边界', '漏洞防范'],
  },
  'x-viral-zero-downtime-migration': {
    title: '零停机 Expand-Contract 渐进迁移',
    summary: '把高危数据库或契约改造拆成兼容 N-1/N 版本的扩张、双写、回填、校验、切流与收缩六阶段。',
    whenToUse: '大表拆列/改类型、加非空约束，或线上不停机切换存储与消息队列时。',
    avoidWhen: '可随时删库重建的本地开发库。',
    prompt: `为以下改造设计一套**零停机 Expand-Contract（扩张-收缩）迁移方案**：

迁移目标：
{{migration_goal}}

线上约束（数据规模、锁表容忍度、滚动发布窗口）：
{{constraints}}

保证每个发布阶段均同时兼容 **N-1 与 N 两代应用版本**：
1. **Expand（扩张）**：仅做增量加列/扩接口（不锁大表、不删旧列、安全默认或可空）。
2. **Dual-Write（双写）**：新写入同时维护新旧结构，明确幂等性与写失败策略。
3. **Backfill（回填）**：限流、可断点续跑的历史数据批处理脚本。
4. **Verify Parity（一致性校验）**：影子读或校验和比对，证明边界数据零漂移。
5. **Cutover（切流）**：用开关将读流量切至新结构，附精确秒级回滚命令。
6. **Contract（收缩）**：观察窗口结束后再清理旧写入与旧字段。

每一阶段明确列出：DDL/代码改动、锁表风险、可观测指标以及即时回滚路径。`,
    variables: [
      { name: 'migration_goal', label: '迁移目标', placeholder: '将 4000 万行 users 表的 full_name 拆分为 first_name 与 last_name。' },
      { name: 'constraints', label: '线上约束', placeholder: 'PostgreSQL 16；最大锁等待 2s；K8s 滚动发布' },
    ],
    anatomy: [
      { label: '双版本共存安全', explanation: '消除滚动发布期间新旧实例混跑引发的读写事故。' },
      { label: '一致性校验闸门', explanation: '在切流读取前兜底捕获静默回填漏数据。' },
      { label: '阶段级回滚路径', explanation: '每步都留退路，彻底告别一锤子买卖的大停机变更。' },
    ],
    originNote: '社区改编模板，源自 Expand-Contract（并行变更）零停机迁移工程实践（非单一官方原文）。',
    tags: ['零停机迁移', '数据库变更', '双写回填', '灰度切流'],
  },
  'x-viral-dependency-blast-radius': {
    title: '依赖升级爆炸半径审计',
    summary: '升级依赖前结合仓库真实调用点排查破坏变更、运行时/Peer 约束与传递依赖漂移。',
    whenToUse: '升级 Node/React/Vite/Rust 等主次版本依赖、修复 CVE 或解开框架版本锁死前。',
    avoidWhen: '不影响生产且 CI 全绿的 dev 依赖小补丁版本。',
    prompt: `在修改锁文件之前，先审计升级 {{package_upgrade}} 对本仓库的真实爆炸半径。

排查维度：
1. **运行时与 Peer 下限**：Node/Python/Rust 版本要求、Peer 依赖冲突与 ESM/CJS 双包陷阱。
2. **仓库真实调用点地图**：检索所有导入、配置项及调用 {{package_upgrade}} 的位置（精确 \`file:line\`）。
3. **过滤后的 Changelog 破坏矩阵**：仅对照**本仓库实际使用到的 API** 核查破坏性变更、弃用、默认值翻转与构建行为差异（忽略未用到的 API）。
4. **传递依赖与供应链风险**：标记主要传递依赖大版本跳变、原生二进制重编译、许可证或 postinstall 脚本变动。

交付物：
- 风险定级（\`low\` / \`medium\` / \`high\`）与具体依据。
- 分步升级方案（codemod、配置改动、独立可回滚提交）。
- 覆盖构建、运行与回滚的精确冒烟验证矩阵。`,
    variables: [
      { name: 'package_upgrade', label: '依赖包与版本跨度', placeholder: 'vite 5.x -> 6.x（含 @vitejs/plugin-vue）' },
    ],
    anatomy: [
      { label: '按调用点过滤日志', explanation: '屏蔽与仓库无关的更新噪音，只审真正命中的 API。' },
      { label: 'ESM/CJS 与 Peer 扫描', explanation: '提前拦住单靠类型检查发现不了的生态兼容雷。' },
      { label: '独立隔离提交', explanation: '不与业务改动混绑，异常时秒级回滚。' },
    ],
    originNote: '社区改编模板，提炼自 X 社区分享的依赖安全升级审查提示词（非单一官方原文）。',
    tags: ['依赖升级', '爆炸半径', '兼容审计', '供应链风险'],
  },
  'x-viral-minimal-repro-harness': {
    title: '最小可复现示例构建器（MRE）',
    summary: '剥离无关业务层，把复杂故障浓缩成 50 行以内、确定性可反复触发的独立脚本。',
    whenToUse: '排查复杂框架 Bug、向上游开源提 Issue，或把手动点复现转成秒级红绿调试环。',
    avoidWhen: '已经有一条 1 秒内稳定挂掉的单元测试。',
    prompt: `把这份 Bug 报告压缩成 **50 行以内、零无关业务依赖的独立最小可复现示例（MRE）**。

故障详情：
{{failure_details}}

硬性约束：
- 剥离鉴权、数据库、UI 外壳、真实网络与无关插件，仅保留能触发**完全相同报错**的最小输入 stub。
- 锁死非确定性（固定随机种子、伪时钟、明确版本号），保证每次运行稳定复现。
- 实际运行该独立脚本并贴出真实失败输出作为复现证据。
- 反向验证：指出改哪一行或切换哪个版本就能稳定变绿。

输出：
1. 可直接复制运行的独立文件/命令。
2. 实测失败输出 vs 预期输出。
3. **已排除无关因素清单**（证明哪些层级不是元凶）。`,
    variables: [
      { name: 'failure_details', label: '故障详情/上下文', placeholder: '流式分块切在 UTF-8 字符边界时 JSON.parse 报错或丢字段。' },
    ],
    anatomy: [
      { label: '50 行减法标尺', explanation: '倒逼逐层剔除无辜业务代码直到只剩故障核。' },
      { label: '确定性锁死', explanation: '把靠运气的手动复现变成稳定的红绿杠杆。' },
      { label: '排除清单', explanation: '帮上游维护者和队友免于重查无关模块。' },
    ],
    originNote: '社区改编模板，结合最小可复现示例工程规范与 AI 调试工作流（参考 Stack Overflow MRE 指南，非单一官方原文）。',
    tags: ['最小复现', '故障隔离', '确定性调试', '问题定位'],
  },
  'x-viral-flaky-test-quarantine': {
    title: '偶发测试（Flaky）隔离与确定性修复',
    summary: '严禁 sleep 和自动重试遮丑，从 6 大物理根源彻底根除 CI 偶发红灯并压测验证。',
    whenToUse: '本地全绿但 CI 偶尔抽风失败的测试，在有人伸手加 retry 插件之前。',
    avoidWhen: '100% 稳定必挂的常规功能 Bug。',
    prompt: `从根因彻底修复以下偶发失败测试；**严禁**放宽超时、盲插 \`sleep()\` 或包一层自动重试。

偶发测试与报错片段：
{{flaky_test}}

逐一审计 6 大典型偶发根源：
1. **时钟与定时器**：将真实等待替换为伪时钟或带超时上限的条件轮询。
2. **异步竞态与顺序**：正确 await 所有 Promise，消除脱离控制的异步回调与无序集合断言。
3. **共享可变状态**：为每条用例隔离临时目录、环境变量、模块单例、缓存与数据库记录。
4. **端口与句柄冲突**：绑定随机空闲端口 \`0\`，在 teardown 阶段可靠关闭句柄。
5. **随机性/时区/语言**：锁定随机种子、\`TZ=UTC\` 与 Locale。
6. **外部网络依赖**：在边界层替换为确定性测试夹具。

修复后跑压力循环（如连续 20-50 次外加并发 Worker）验证，对比汇报修复前后通过率。`,
    variables: [
      { name: 'flaky_test', label: '偶发测试路径与报错', placeholder: 'tests/ws-reconnect.test.mjs —— 约 1/8 概率报 ECONNRESET' },
    ],
    anatomy: [
      { label: '禁 sleep/重试遮丑', explanation: '封堵掩盖真实竞态并拖慢每次 CI 的权宜补丁。' },
      { label: '6 维根因清单', explanation: '系统覆盖工程里绝大多数非确定性物理来源。' },
      { label: 'N 次压测验收', explanation: '面对 10% 概率偶发 Bug，单次全绿毫无说服力。' },
    ],
    originNote: '社区改编模板，灵感源自 Google Testing Blog 偶发测试治理实践并在 X 社区传播（非单一官方原文）。',
    tags: ['偶发测试', '确定性修复', '持续集成', '并发竞态'],
  },
  'x-viral-rfc-premortem-simulator': {
    title: 'RFC 事前验尸（Pre-Mortem）模拟器',
    summary: '假设方案上线 6 个月后惨败，倒推 3 条因果翻车剧本、早期预警信号与本周低成本验证刺针。',
    whenToUse: '拍板重大 RFC、架构重写或跨季度平台迁移之前。',
    avoidWhen: '花半天试错成本更低的可逆小实验。',
    prompt: `对这份 RFC / 方案执行 **事前验尸模拟（Pre-Mortem）**。

请直接假定现在已经是**上线 6 个月后**，而且该项目**彻底翻车了**（被迫废弃、引发重大事故或严重超预算）。不要争辩“会不会失败”，直接假定已经失败并向今天倒推。

RFC / 计划概要：
{{rfc_summary}}

团队与业务约束：
{{context}}

输出 4 部分：
1. **3 份独立失败复盘剧本**（各覆盖技术扩展、组织/采用率、隐藏边界三类）：写出从今天决定到 6 个月后暴雷的完整因果链。
2. **静默预警信号**：每个剧本在上线第 2-4 周最早会露头的领先观测指标。
3. **止损红线与触发阈值**：给出触发暂停、转向或回滚的具体量化门槛。
4. **最便宜的风险证伪刺针**：本周内花 ≤2 天就能证伪最吓人风险的一个最小实验。`,
    variables: [
      { name: 'rfc_summary', label: 'RFC 或方案概要', placeholder: '将单体同步 Worker 拆分为 4 个基于 Kafka 的微服务。' },
      { name: 'context', label: '团队与业务约束', placeholder: '5 名工程师，1 名兼职 SRE，10 周后迎业务峰值' },
    ],
    anatomy: [
      { label: '前瞻后见心理学', explanation: '假定“已经失败”比空问“有没有风险”能逼出尖锐十倍的盲点。' },
      { label: '跨域故障覆盖', explanation: '同时暴露纯技术评审容易忽略的采纳率与组织摩擦风险。' },
      { label: '2 天最小验证刺针', explanation: '把焦虑变成低成本本周实验，避免几个月沉没成本。' },
    ],
    originNote: '社区改编模板，基于 Gary Klein 事前验尸方法并在 X 工程讨论中广为流传（非单一官方原文）。',
    tags: ['事前验尸', '风险评估', '方案推演', '止损阈值'],
  },
};

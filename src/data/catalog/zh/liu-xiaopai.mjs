// Simplified Chinese localization overlays for Liu Xiaopai prompts (14 entries).
// Exact 1:1 ID keys and {{variable}} names matching ../liu-xiaopai.mjs.

export const LIU_XIAOPAI_ZH = {
  'lxp-raphael-starter-rules': {
    title: 'Raphael Starter Kit CLAUDE.md / .cursorrules 蓝图',
    summary: '直接提炼自 Idea-To-Business/raphael-starterkit-v1 的 Next.js + Supabase + Creem 全栈规则模板。',
    whenToUse: '使用 Cursor 或 Claude Code 基于 Next.js App Router + Supabase + Creem 快速启动出海 SaaS MVP 时。',
    avoidWhen: '非 Web CLI 工具或技术栈完全不同的成熟大型仓库。',
    prompt: `请将以下项目规则作为 {{app_name}}（Next.js App Router + Supabase + Creem.io SaaS 启动套件）的唯一事实来源。

## 环境变量（.env.local）
- \`NEXT_PUBLIC_SUPABASE_URL\`、\`NEXT_PUBLIC_SUPABASE_ANON_KEY\`、\`SUPABASE_SERVICE_ROLE_KEY\`
- \`CREEM_API_KEY\`、\`CREEM_API_URL\`（开发 \`test-api.creem.io/v1\`，生产 \`api.creem.io\`）、\`CREEM_WEBHOOK_SECRET\`
- \`NEXT_PUBLIC_SITE_URL\`、\`CREEM_SUCCESS_URL\`

## 目录结构与编码规范
- 仅使用 TypeScript 函数组件与 Hooks；逻辑用 camelCase，组件用 PascalCase。
- Tailwind CSS + shadcn/ui 模式；通过主题提供者保持明/暗双主题兼容。
- 路由：\`app/(auth-pages)/\`、\`app/auth/callback/\`、\`app/dashboard/\`、\`app/api/webhooks/creem/\`。
- 工具层：\`utils/supabase/\`、\`utils/creem/\`、\`hooks/use-user.ts\`、\`hooks/use-subscription.ts\`、\`hooks/use-credits.ts\`、\`config/subscriptions.ts\`。

## 安全与支付不变量
- 表单使用 Server Actions，做好输入校验、\`try/catch\` 与 \`FormMessage\` 错误提示。
- 路由通过中间件保护，且在每个 API Route / Action 内二次校验用户会话。
- 处理 \`checkout.completed\`、\`subscription.active\`、\`subscription.paid\`、\`subscription.canceled\`、\`subscription.expired\`、\`subscription.trialing\` 前，必须基于原始请求体严格校验 Creem Webhook 签名。
- 严禁向客户端暴露 \`SUPABASE_SERVICE_ROLE_KEY\` 或任何私钥。

## 上线前必测清单
测试登录认证、受保护路由、表单校验、主题切换、移动端响应式、结账支付、订阅同步、Webhook 重放防护及积分扣减。

请遵循以上规则完成任务：
{{task}}`,
    variables: [
      { name: 'app_name', label: 'SaaS 产品名称', placeholder: 'SnapName AI' },
      { name: 'task', label: '待开发功能或改动', placeholder: '为 /dashboard 增加带服务端分页的积分流水表。' },
    ],
    anatomy: [
      { label: '还原真实仓库约定', explanation: '直接提炼自 raphael-starter.mdc 的环境变量、目录、Hooks 与 Creem 事件名。' },
      { label: '双层鉴权与验签安全', explanation: '补强服务端会话二次校验与原始请求体验签，杜绝 MVP 常见安全洞。' },
      { label: '端到端上线清单', explanation: '每次改动都对齐登录、主题、响应式、支付和积分完整闭环。' },
    ],
    originNote: '直接提炼自 Idea-To-Business/raphael-starterkit-v1/.cursor/rules/raphael-starter.mdc 与 README.md。',
    tags: ['刘小排', '启动套件', 'Next.js', 'Supabase', 'Creem'],
  },
  'lxp-idea-demand-validation': {
    title: 'Idea-To-Business 需求与关键词验证器',
    summary: '从搜索意图、付费触发点、SEO 切口和 48 小时可行性四个维度无情筛查独立 SaaS 创意。',
    whenToUse: '买域名或写第一行代码之前，验证任意微 SaaS 或 AI 工具想法时。',
    avoidWhen: '已有付费客户明确催单的成熟需求。',
    prompt: `请以挑剔的出海独立 SaaS 操盘手视角评估这个想法，写代码前先把它打透。

想法：{{idea}}
目标人群：{{audience}}
参考关键词/趋势信号：{{keywords}}

严格逐项拆解（禁止客套鼓励）：
1. **真实需求证据**：区分“火烧眉毛”的刚性高频痛点还是图新鲜的伪需求；列出用户掏钱前最可能搜的 5 个高意图长尾关键词。
2. **付费触发点**：为什么用户今天会掏信用卡，而不是直接白嫖 ChatGPT 或免费竞品？
3. **竞争与 SEO 切口**：点名头部老玩家、新域名还能打进去的弱 SERP 空位，以及 1 个锋利定位切口。
4. **48 小时验证方案**：用哪 1 个落地页 + 1 个核心动作在 48 小时内验证真实点击或付费订单？
5. **去留结论**：按 1-5 分给各维度打分，最后输出唯一裁决：\`GO\`、\`PIVOT\` 或 \`KILL\`，并点出最先该证伪的致命假设。`,
    variables: [
      { name: 'idea', label: '产品创意', placeholder: '可打印双语中文起名证书的 AI 生成器' },
      { name: 'audience', label: '目标付费人群', placeholder: '想取地道中文名的海外父母、外籍人士与创作者' },
      { name: 'keywords', label: '种子关键词/趋势', placeholder: 'chinese name generator, my name in chinese calligraphy' },
    ],
    anatomy: [
      { label: '反自嗨过滤器', explanation: '用真实搜索与付费动机取代创始人主观热情。' },
      { label: '写代码前先找流量', explanation: '贯彻 Idea-To-Business 方法：第一天就把 SEO 意图和构建难度绑定。' },
      { label: '明确 Go/Pivot/Kill', explanation: '逼出果断决策，终结漫长空想。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的 Idea-To-Business 需求验证工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', '需求验证', 'SEO', '出海'],
  },
  'lxp-mvp-48h-slicer': {
    title: '48 小时 SaaS MVP 极简砍刀手',
    summary: '把臃肿产品愿望单狠狠砍成 48 小时内能上线收钱的单条核心闭环。',
    whenToUse: '上线前需求不断膨胀，急需死锁“今天就发布”边界时。',
    avoidWhen: '需要多阶段合规审计的企业级大型采购项目。',
    prompt: `将下面这个产品愿景无情裁剪成基于 {{starter_stack}} 的 **48 小时可上线收钱 MVP**。

完整愿景：
{{vision}}

约束条件：
- 独立开发者配合 Claude Code / Cursor 推进。
- 第一天就必须跑通真实收款（订阅或积分包）。

严格输出 4 个章节：
1. **唯一核心闭环**：用不超过 4 句话描述完整路径（落地页 → 免费尝鲜 → 触发付费墙 → 付款 → 获得结果）。
2. **本期必做（最多 5 项）**：支撑该闭环所需的精确页面、API 路由与数据库表。
3. **v1 狠砍清单（禁止做）**：把团队空间、后台 CMS、炫酷报表、分销等需求全部踢进“收钱后再说”池并写一句理由。
4. **48 小时冲刺排期**：拆为 4 个时间块（0-6h、6-18h、18-36h、36-48h），每块附一条可验证完工检查。`,
    variables: [
      { name: 'starter_stack', label: '启动套件/技术栈', placeholder: 'Next.js App Router + Supabase + Creem.io' },
      { name: 'vision', label: '完整产品愿望单', placeholder: 'AI 职业照工作室，带团队空间、开放 API、自定义 LoRA 和分销门户。' },
    ],
    anatomy: [
      { label: '首日收款闭环', explanation: '确保 MVP 真在验证付费意愿，而不是搭一堆没人转化的免费功能。' },
      { label: '显式砍单列表', explanation: '明确写出不做什么，避免 AI 编码速度太快反而滑向过度工程。' },
      { label: '分时段验收点', explanation: '用硬时间块和检查项取代拖延无期的路线图。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的独立开发者极速 MVP 工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', 'MVP', '范围裁剪', '独立开发'],
  },
  'lxp-seo-landing-matrix': {
    title: '程序化 SEO 落地页矩阵生成器',
    summary: '规划反低质、无关键词内耗的 Next.js 程序化 SEO 页面矩阵，含 URL、元数据、Schema 与内链网。',
    whenToUse: '为 AI 工具或微 SaaS 按场景、格式或多语言放大自然搜索流量时。',
    avoidWhen: '只替换几个词、毫无差异化价值的垃圾门页。',
    prompt: `为 {{product}} 设计一套基于 Next.js App Router 的高质量 **程序化 SEO 落地页矩阵**。

核心种子词：{{seed_keyword}}
主要使用场景/人群：{{segments}}

输出以下 4 部分：
1. **URL 分类与集群表**：规划 12-20 个干净 slug 路由，按独立搜索意图分组（零关键词内耗）。每行给出：URL、主关键词、H1、独特价值模块与 CTA。
2. **反低质内容（Anti-Thin）蓝图**：明确每一页必须不同的动态数据、交互小工具、示例输出或 FAQ，让搜索引擎看到真实效用而非填空模板。
3. **Next.js 技术 SEO 规范**：精确给出 \`generateMetadata\`、canonical、OpenGraph、\`hreflang\` 方案以及 JSON-LD（\`SoftwareApplication\` + \`FAQPage\`）。
4. **内链拓扑图**：设计中心 Hub 页、长尾 Spoke 页与主工具之间的自然互链，杜绝堆砌。`,
    variables: [
      { name: 'product', label: '产品简介', placeholder: 'AI 图像与风格生成工作室' },
      { name: 'seed_keyword', label: '核心 SEO 种子词', placeholder: 'ai logo generator' },
      { name: 'segments', label: '场景 / 格式 / 人群', placeholder: '咖啡馆、播客封面、电竞战队、极简 SVG' },
    ],
    anatomy: [
      { label: '反低质内容门禁', explanation: '强制每页具备独特实用价值，避开程序化 SEO 的低质惩罚。' },
      { label: '消除关键词内耗', explanation: '先锁定一页一意图，再写 Next.js 动态路由模板。' },
      { label: '技术元数据直达代码', explanation: '把内容矩阵和 App Router 元数据、JSON-LD 一次配齐。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的出海 SaaS SEO 工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', 'SEO', '落地页矩阵', 'Next.js'],
  },
  'lxp-creem-webhook-billing': {
    title: 'Creem / Stripe Webhook 与积分包加固蓝图',
    summary: '加固 Next.js 支付回调：Buffer timingSafeEqual 验签、幂等防重发、服务端权威定价与原子积分账本。',
    whenToUse: '在 Supabase + Next.js SaaS 中接入或审计订阅与一次性积分包支付回调时。',
    avoidWhen: '不涉及收款的静态展示站或纯免费工具。',
    prompt: `请实现或审计 {{provider}} + Supabase 订阅及积分包的支付回调路由（{{webhook_path}}）。

必须完整处理以下事件：
- \`checkout.completed\`（区分 \`product_type === "credits"\` 积分包与订阅开通）
- \`subscription.active\`、\`subscription.paid\`、\`subscription.canceled\`、\`subscription.expired\`、\`subscription.trialing\`

5 条硬核加固不变量（缺一不可上线）：
1. **原始请求体验签**：先读取 \`await request.text()\`；用 \`CREEM_WEBHOOK_SECRET\`（或对应平台密钥）计算 HMAC-SHA256 十六进制摘要，并使用 Node \`crypto.timingSafeEqual\` 对比等长 Buffer（避免 JS XOR 循环或已解析 JSON）。
2. **严格幂等**：在带唯一约束的数据表或事务中记录已处理 event/order ID，确保回调重试绝不重复发积分。
3. **严格元数据校验**：缺失或非法的 \`user_id\`、非正数积分直接拒绝并记录结构化日志。
4. **服务端权威定价**：根据服务端 \`config/subscriptions.ts\` 中的 productId 决定发放积分数，严禁信任客户端传入数量。
5. **原子积分账本**：仅在服务端使用 \`SUPABASE_SERVICE_ROLE_KEY\`，通过单条 SQL RPC/事务同时写入流水并更新余额。

请输出加固后的路由补丁、幂等与原子积分 SQL 迁移脚本，以及 curl 重放测试命令。`,
    variables: [
      { name: 'webhook_path', label: 'Webhook 路由路径', placeholder: 'app/api/webhooks/creem/route.ts' },
      { name: 'provider', label: '支付平台', placeholder: 'Creem.io / Stripe' },
    ],
    anatomy: [
      { label: '直击真实模板隐患', explanation: '修复启动套件中 JS XOR 验签、缺幂等键与元数据未严格校验等生产级坑。' },
      { label: '服务端权威定价', explanation: '按服务端 productId 映射积分数，封死篡改 metadata 白嫖漏洞。' },
      { label: '原子 SQL 账本', explanation: '保证高并发回调重试下不会出现重复加分或余额竞争。' },
    ],
    originNote: '基于 Idea-To-Business/raphael-starterkit-v1 真实文件 app/api/webhooks/creem/route.ts 与 verify-signature.ts 加固提炼。',
    tags: ['刘小排', 'Creem', 'Webhook', '支付安全', 'Supabase'],
  },
  'lxp-parallel-cc-orchestrator': {
    title: '7×24 多终端并行 Claude Code 分发器',
    summary: '把待办拆成文件零重叠的 git worktree 泳道，让多个 Claude Code 终端全天候并行推进。',
    whenToUse: '同时开发多个互不耦合的功能、测试、迁移或多语言词典时。',
    avoidWhen: '必须同时修改同一个核心文件的强耦合改动。',
    prompt: `请充当我的并行调度官，把下方待办拆成 **{{lane_count}} 条零冲突 git worktree 泳道**，供多个 Claude Code 终端同时运行。

待办清单：
{{backlog}}

每条泳道请输出：
1. **分支与 worktree 命令**（\`git worktree add ../wt-<slug> -b feat/<slug>\`）
2. **专属文件归属**（必须与其他泳道零重叠；若有共享契约接口先列明）
3. **即拷即用启动提示词**（可直接粘进对应 Claude Code 终端）：
   - 精确目标与验收命令
   - “禁止触碰归属目录外文件”硬边界
   - 退出前的简要交接摘要格式
4. **合并顺序与集成冒烟命令**，确保我能在 15 分钟内干净审完并全部合入。

让我的角色保持在产品评审与合并闸门上。`,
    variables: [
      { name: 'lane_count', label: '并行终端数量', placeholder: '3' },
      { name: 'backlog', label: '待并行拆分的任务', placeholder: '1) Creem Webhook 幂等  2) /pricing FAQ 模块  3) zh/es 多语言词典' },
    ],
    anatomy: [
      { label: '文件零重叠切分', explanation: '从源头消灭 3-5 个并行终端合代码时的合并地狱。' },
      { label: '可直粘启动指令', explanation: '省去每个终端重复交代背景的摩擦。' },
      { label: '创始人退居总指挥', explanation: '把产能瓶颈从写代码转移到产品判断与快速验收。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的多终端并行 Claude Code 工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', 'Claude Code', '并行', 'Worktree'],
  },
  'lxp-token-for-time-batch': {
    title: '“用 Token 换时间”批处理自动化循环',
    summary: '把 20-200 个重复页面、翻译或调研任务改造成可断点续跑、带质检与晨间摘要的批处理流水线。',
    whenToUse: '批量生成 SEO 页面、多语言内容、素材或重复审计，想把人工从机械劳动里解放出来时。',
    avoidWhen: '五分钟就能交互搞定的一次性小任务。',
    prompt: `为下面这项重复性任务设计并执行 **“用 Token 换时间”批处理自动化循环**：

任务描述：{{job_description}}
输入源：{{input_source}}
输出目录：{{output_dir}}
停止/预算上限：{{budget_limit}}

循环设计规则：
1. **可续跑队列清单**：把全部任务写入 \`queue.json\` 并维护状态（\`pending | done | failed\`），中断后重启直接跳过已完成项，不浪费 Token。
2. **首件质检金标**：在跑第 2 条之前，先锁定输出格式与 1 条自动化校验脚本。
3. **小波次原子写入**：逐项或小批推进，每项独立落盘并记录校验结果。
4. **失败隔离**：单项重试 2 次仍失败则标为 \`failed\` 并记录报错原因，绝不卡死整批队列。
5. **晨间复盘简报**：生成 \`BATCH_REPORT.md\` 汇总成功/失败数、需人工抽检项及仅重跑失败项的命令。`,
    variables: [
      { name: 'job_description', label: '重复性任务', placeholder: '为 40 个落地页生成本地化 SEO 标题、描述与 FAQ' },
      { name: 'input_source', label: '输入文件/目录', placeholder: 'content/pages-manifest.json' },
      { name: 'output_dir', label: '输出目录', placeholder: 'content/generated/' },
      { name: 'budget_limit', label: '数量与止损上限', placeholder: '最多 40 条；校验失败超 5 条即暂停', defaultValue: '最多 25 条；失败率超 20% 立即暂停' },
    ],
    anatomy: [
      { label: '断点续跑队列', explanation: '避免长跑中途中断后重新烧一遍 Token。' },
      { label: '先验首件再放量', explanation: '用确定性校验器兜住批量产出下限。' },
      { label: '异常隔离 + 晨间简报', explanation: '早起喝杯咖啡只看例外项，不用盯屏幕刷日志。' },
    ],
    originNote: '社区综合整理自刘小排公开谈及的“用 Token 换时间”自动化风格（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', '批处理', '自动化', '效率'],
  },
  'lxp-competitor-wedge-teardown': {
    title: '竞品拆解与差异化切口雷达',
    summary: '横向拆穿头部竞品的定价、上手阻力、流量来源与用户差评，收口为 1 个可打穿的锋利切口。',
    whenToUse: '准备进入竞争激烈的 AI 赛道，避免做出毫无差异的同质化壳站时。',
    avoidWhen: '没有外部市场竞争的纯内部小工具。',
    prompt: `对 {{my_product}} 所处赛道进行无情 **竞品拆解**，找出唯一能打穿市场的切口。

待拆解竞品：{{competitors}}
目标市场：{{market}}

输出：
1. **横向对比表**：目标人群、核心卖点、免费额度、收费模式（订阅 vs 积分）、注册到出图/出结果步数、核心流量来源。
2. **差评痛点挖掘**：提炼 5 个最尖锐的高频抱怨（隐藏扣费、速度慢、成品假、缺本地化、数据锁定等）。
3. **唯一制胜切口**：只选 **1 个** 窄维度做到竞品的 3 倍好或快，拒绝面面俱到的平庸改良。
4. **首屏文案对撞**：写 2 组标题+副标题，精准打中竞品软肋但保持克制高级感。
5. **防抄袭壁垒**：说明巨头下个月想抄这个切口时，什么会拦住它。`,
    variables: [
      { name: 'my_product', label: '你的产品方向', placeholder: '面向 Etsy 个人卖家的极简 AI 商品影棚' },
      { name: 'competitors', label: '待对比竞品', placeholder: 'Photoroom, Flair.ai, Pebblely' },
      { name: 'market', label: '目标市场/区域', placeholder: '欧美英语与西语中小商家' },
    ],
    anatomy: [
      { label: '首次价值耗时视角', explanation: '上手摩擦力往往比深层功能清单更容易被独立开发者撕开缺口。' },
      { label: '死锁单一锋利切口', explanation: '杜绝五个平淡卖点互相稀释注意力。' },
      { label: '反抄袭压力测试', explanation: '区分真利基与巨头一周就能抄平的小功能。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的 Idea-To-Business 市场分析工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', '竞品拆解', '定位', 'SaaS'],
  },
  'lxp-saas-landing-copy': {
    title: '高转化出海 SaaS 落地页文案与 FAQ',
    summary: '按现代启动套件分区（首屏、信任条、步骤、定价、避坑 FAQ、CTA）输出地道无翻译腔的英文文案。',
    whenToUse: '为 Next.js SaaS 启动套件填充面向全球信用卡买家的首页文案时。',
    avoidWhen: '强调法务合规腔调的企业级 RFP 投标文档。',
    prompt: `请为现代启动套件首页（Hero、信任条、三步用法、特性网格、定价卡、异议终结 FAQ、底部 CTA）撰写地道英文落地页文案。

产品：{{product}}
核心买家与痛点：{{buyer_pain}}
核心差异化：{{differentiator}}
定价模式：{{pricing}}

文案硬要求：
- 写出母语级全球化英语，拒绝生硬翻译腔和空洞吹牛词（如 revolutionary、unleash、next-gen）。
- 首屏主标题控制在 9 个英文词以内直指结果；副标题不超过 22 词化解头号疑虑；主按钮带行动感与低风险提示（如 "Try free—no card"）。
- 三步流程突出“几秒拿到成果”。
- 6 条 FAQ 正面回应真实付款顾虑（退款、商用授权、积分是否过期、隐私、随时取消、免费与付费差异）。
- 直接以可粘进 Next.js 组件的 TypeScript/JSON 常量格式输出。`,
    variables: [
      { name: 'product', label: '产品名称与作用', placeholder: 'Raphael Name Studio — 双语中文起名与文化证书生成器' },
      { name: 'buyer_pain', label: '买家痛点', placeholder: '想要有真实文化底蕴而非机械字典直译的名字' },
      { name: 'differentiator', label: '核心优势', placeholder: '附典故解析、读音音频与可打印 PDF 证书' },
      { name: 'pricing', label: '定价结构', placeholder: '免费试用 3 次，之后 $9 积分包或 $11/$29 月付' },
    ],
    anatomy: [
      { label: '对齐启动套件槽位', explanation: '精确对应 raphael-starterkit-v1 README 中的首页模块。' },
      { label: '去 AI 吹牛腔', explanation: '封杀廉价夸张形容词，显著提升欧美用户掏卡信任度。' },
      { label: '组件即贴即用', explanation: '直接输出 TypeScript/JSON 常量，省掉二次排版搬运。' },
    ],
    originNote: '结合 Idea-To-Business/raphael-starterkit-v1 首页结构与出海落地页文案范式提炼。',
    tags: ['刘小排', '落地页', '英文文案', '转化率'],
  },
  'lxp-global-i18n-checklist': {
    title: 'Next.js 全球多语言 i18n 上线审计清单',
    summary: '覆盖路由、hreflang SEO、硬编码清扫、30% 文本膨胀、支付币种回跳和自动键齐平脚本。',
    whenToUse: '把单语种出海 SaaS 拓展至英/西/日/德/法/中等全球市场时。',
    avoidWhen: '仅服务单一国家且无多语种搜索需求的本地小工具。',
    prompt: `请审计或实现 Next.js App Router 的全球多语言国际化方案。
目标语言：{{locales}}
优先范围：{{scope}}

逐层核查并修复：
1. **路由与多语 SEO**：Locale 路由结构、\`alternates.languages\`（\`hreflang\`）、\`x-default\`、本地化 \`<title>\`/Meta/OG 与动态 \`sitemap.xml\`。
2. **硬编码清扫**：抽离所有 JSX 文本、aria-label、Toast、FormMessage、邮件和报错信息到强类型词典键，杜绝缺键静默回落成英文。
3. **格式化与布局耐受**：统一使用 \`Intl\` 处理日期、数字和货币；检查导航、按钮与定价卡在德/法语膨胀 30%（及阿拉伯语 RTL）时不裁切不溢出。
4. **认证与支付回跳**：确保 OAuth 回调、Creem/Stripe 成功页与收据文案跟随当前语言。
5. **自动齐平校验脚本**：输出一段快速 Node 脚本，校验各语种词典键 100% 齐平且插值占位符（\`{name}\` / \`%s\`）完全一致。`,
    variables: [
      { name: 'locales', label: '目标语种列表', placeholder: 'en, es, ja, de, zh-CN' },
      { name: 'scope', label: '待审计/迁移目录', placeholder: 'app/, components/home/, components/product/pricing/' },
    ],
    anatomy: [
      { label: 'SEO 与 UI 双齐平', explanation: '避免只翻译按钮文字却漏掉 hreflang、sitemap 和标题元数据。' },
      { label: '德法膨胀压力测试', explanation: '提前抓出英语放得下但德语撑爆导航栏的隐形破版。' },
      { label: '脚本化防漏键', explanation: '把多语言检查固化为确定性自动化门禁。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的多语言出海 SaaS 上线实践（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', 'i18n', '多语言', 'Next.js', 'SEO'],
  },
  'lxp-noncoder-error-triage': {
    title: '非程序员创始人白话根因排障',
    summary: '把天书般的 Next.js、Supabase、Vercel 或支付报错翻成人话、定位真根因、给最小安全修复与防复发规则。',
    whenToUse: '产品型或非科班创始人在部署、RLS 策略、CORS 或 Webhook 401 上卡住时。',
    avoidWhen: '需要读汇编排查的底层内核崩溃。',
    prompt: `我是一位偏产品型的独立创始人（非资深底层工程师）。修改文件前，先用平实人话帮我彻底搞懂这个报错。

报错/日志内容：
{{error_output}}

我刚才在做的操作：
{{user_action}}

按 5 段精简回复：
1. **白话翻译**：用 2 句无黑话的话加一个日常比喻讲清“到底坏在哪”。
2. **真根因（带证据）**：精准指出是哪行代码、环境变量、平台后台开关还是 SQL 策略导致。
3. **最安全最小修复**：给出最小改动（代码 Diff 或后台点击步骤）；严禁建议删库、清空 git 历史或关掉安全校验。
4. **验证方法**：1 条命令或 1 次点击证明问题彻底修好。
5. **写入防复发**：浓缩成 1 句话，方便我加进 \`CLAUDE.md\` 下次不再踩坑。`,
    variables: [
      { name: 'error_output', label: '报错信息或堆栈日志', placeholder: '粘贴终端、浏览器控制台、Vercel 或 Supabase 报错...' },
      { name: 'user_action', label: '触发报错的操作', placeholder: '部署到 Vercel 后点击“购买 6 积分”跳转 404。' },
    ],
    anatomy: [
      { label: '严禁恐慌式捷径', explanation: '封堵“直接关掉 RLS/跳过验签/重置数据库”等毁灭性馊主意。' },
      { label: '代码+后台双路径', explanation: '覆盖独立开发最常见的 Vercel/Supabase/Creem 控制台误配置。' },
      { label: '沉淀为 CLAUDE.md', explanation: '每踩一次坑就长一条永久记忆护栏。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的新手友好 AI 排障指导（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', '排障', '非程序员', 'Supabase', 'Vercel'],
  },
  'lxp-prelaunch-auth-smoke': {
    title: '上线前鉴权、Webhook 与正式环境冒烟审计',
    summary: '切换真实收款前全面排查中间件静默放行、漏保路由、RLS 与 Creem 测试/正式环境变量切换。',
    whenToUse: 'SaaS MVP 即将把测试卡模式切换成真实美元收款的前一刻。',
    avoidWhen: '尚无登录和支付逻辑的早期线框原型期。',
    prompt: `在将 {{app_url}} 切换为正式收款前，以只读模式执行 **上线前安全与冒烟审计**。

重点排查 4 项：
1. **中间件与受保护路由**（\`middleware.ts\`、\`utils/supabase/middleware.ts\`、\`app/api/**\`）：
   - 标出所有在缺少 Supabase 环境变量时通过 \`try/catch\` 静默放行的风险。
   - 核查除 \`/dashboard\` 外，\`/profile\`、设置页、历史记录及所有写操作 API 是否均验证了服务端会话。
2. **RLS 与私钥隔离**：
   - 确认 \`SUPABASE_SERVICE_ROLE_KEY\` 未被任何客户端组件引用，且每张用户表都启用 \`auth.uid()\` RLS 隔离。
3. **测试→正式切换核对**：
   - 确认 \`CREEM_API_URL\` 已从 \`test-api.creem.io/v1\` 切至正式 \`api.creem.io\`，正式商品 ID、\`CREEM_WEBHOOK_SECRET\` 与线上回调 \`https://<domain>/api/webhooks/creem\` 全部匹配且走 HTTPS。
4. **端到端冒烟清单**：注册登录、OAuth 回调、积分扣减、下单、回调重放、取消/过期同步及非法签名返回 401。

按严重度排序输出 Findings（\`P0 / P1 / P2\`，附 \`file:line\` 与最小修复方向），末尾给出唯一结论：\`VERDICT: GO\` 或 \`VERDICT: NO-GO\`。`,
    variables: [
      { name: 'app_url', label: '线上域名或仓库', placeholder: 'https://my-saas.com' },
    ],
    anatomy: [
      { label: '直击真实中间件缺口', explanation: '抓出启动套件中静默 fail-open 与漏保护 /profile 等隐蔽风险。' },
      { label: '固化 README 切换步', explanation: '把部署说明第 7-10 步转成硬审计项，防测试 URL 误带上线。' },
      { label: '二值发车闸门', explanation: 'GO / NO-GO 结论阻止带病接入真实信用卡付款。' },
    ],
    originNote: '基于 Idea-To-Business/raphael-starterkit-v1 的 middleware.ts、utils/supabase/middleware.ts 与 README 部署第 7-10 步提炼。',
    tags: ['刘小排', '上线审计', '鉴权', 'Creem', '安全'],
  },
  'lxp-pricing-credit-economics': {
    title: 'SaaS 订阅档位与 AI 积分毛利测算器',
    summary: '按“月付订阅 + 永不过期积分包”双轨模型测算 100% 满载毛利、手续费损耗与防薅羊毛限额。',
    whenToUse: '在 Creem/Stripe 创建收费商品前，防止重度用户打穿 API 成本毛利时。',
    avoidWhen: '零边际调用成本的纯静态内容产品。',
    prompt: `为 {{product}} 设计一套高毛利的 **月付订阅 + 一次性积分包** 双轨定价方案（参考 \`config/subscriptions.ts\` 结构）。

测算输入：
- 单次生成 AI/API 变动成本：{{unit_cost}}
- 免费试用额度：{{free_allowance}}
- 支付渠道手续费：{{processor_fee}}

请输出：
1. **3 档订阅（Starter / Pro / Scale）+ 3 档积分包（小/中/大）**：标明美元定价、额度、单积分均价，并按 **100% 满额用光（最坏情况）** 压测毛利率。
2. **防薅与止损护栏**：免费档 IP 限流、单日上限、超时退款与生成失败自动退还积分策略。
3. **价格锚点建议**：高亮哪一档作为默认推荐，并解释积分包如何吃下抗拒订阅的犹豫买家。
4. **TypeScript 配置代码**：可直接修改使用的 \`SUBSCRIPTION_TIERS\` 与 \`CREDITS_TIERS\` 数组。`,
    variables: [
      { name: 'product', label: 'AI 产品及核心动作', placeholder: 'AI 中文起名与 PDF 证书生成' },
      { name: 'unit_cost', label: '单次调用成本', placeholder: 'LLM $0.03 + TTS $0.01' },
      { name: 'free_allowance', label: '免费试用策略', placeholder: '注册送 3 积分 + IP 限流' },
      { name: 'processor_fee', label: '渠道手续费假设', placeholder: '每笔 3.9% + $0.40', defaultValue: '每笔 3.9% + $0.40' },
    ],
    anatomy: [
      { label: '满载最坏毛利底线', explanation: '拒绝乐观均值幻想，保证最猛的付费用户也能让你稳赚。' },
      { label: '订阅+积分双轮驱动', explanation: '沿用启动套件定价结构：订阅沉淀 MRR，积分包承接保守买家。' },
      { label: '绑定防刷规则', explanation: '把价格和 IP 限流、失败回退积分写进同一份契约。' },
    ],
    originNote: '结合 Idea-To-Business/raphael-starterkit-v1 的 config/subscriptions.ts 双轨结构与单位经济测算提炼。',
    tags: ['刘小排', '定价', '积分模型', '毛利测算'],
  },
  'lxp-indie-launch-distribution': {
    title: '独立产品 0→1 上线与冷启动分发手册',
    summary: '规划 14 天冷启动冲刺：AI 导航站、SEO 外链种子、X Build in Public 与 Reddit 反广告软帖。',
    whenToUse: 'MVP 与收款已经跑通，需要拿下前 100 名真实用户和前 10 笔付费订单时。',
    avoidWhen: '核心体验或结账链路尚未跑通。',
    prompt: `为我刚上线的独立 SaaS 制定一份务实的 **14 天 0→1 上线与分发冲刺手册**。

产品与一句话介绍：{{product_pitch}}
首批理想付费用户：{{first_buyer}}
每周可投入时间：{{hours_per_week}}

交付 4 部分：
1. **物料包（第 1-2 天）**：一句话卖点、60 字符短标语、3 张核心截图/动图清单与 20 秒演示脚本。
2. **按 ROI 排序的渠道矩阵（拒绝无脑群发）**：
   - AI/独立产品导航站（区分快速免费外链与高流量发布位）
   - X Build in Public 线程（拟 6 条真实故事大纲：痛点 → 构建 → 实证）
   - Reddit/垂类社区（给足干货的分享切入角度，防秒删封号）
   - SEO 种子页与竞品对比文
3. **14 天每日清单**：每天一个明确动作与量化目标（点击/注册/成交）。
4. **第 14 天复盘闸门**：盯住哪 2 个漏斗转化指标决定下一步改文案、改定价还是改核心生成质量。`,
    variables: [
      { name: 'product_pitch', label: '产品简介', placeholder: '15 秒把 Etsy 卖家手机拍图变成干净棚拍商品图' },
      { name: 'first_buyer', label: '首批目标付费用户', placeholder: '在 Etsy 和 Shopify 独立上架手作商品的个人店主' },
      { name: 'hours_per_week', label: '每周可投入时长', placeholder: '每周 10 小时（并行迭代产品）', defaultValue: '每周 10 小时' },
    ],
    anatomy: [
      { label: '重分发胜于空写代码', explanation: '契合 Idea-To-Business 核心原则：上线只是起点，分发才验证生意。' },
      { label: '社区反硬广策略', explanation: '用问题复盘和实测对比代替链接倾倒，避免吃封禁。' },
      { label: '第 14 天数据收口', explanation: '把流量表现直接回流到文案、定价或产品体验优化。' },
    ],
    originNote: '社区综合整理自刘小排公开分享的 Idea-To-Business 上线与增长工作流（附其官方启动套件仓库作为作者参考链接，非仓库原文文件）。',
    tags: ['刘小排', '冷启动', '分发', '出海增长'],
  },
};

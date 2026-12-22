// Simplified Chinese localization overlays for openai-skills (30 entries).
// Exact 1:1 ID and {{variable}} parity with ../openai-skills.mjs.

export const OPENAI_SKILLS_ZH = {
  'oai-skill-define-goal': {
    title: '定义可衡量的 Agent 目标',
    summary: '把模糊意图转化为有边界、可量化、含 pass/fail 验收与停止条件的目标。',
    whenToUse: '启动自主长任务前，成功率标准尚不明确或只停留在“推进一下”的动作描述。',
    avoidWhen: '目标和验收命令已经极其清楚的日常单步修改。',
    prompt: `原始意图：
{{intention}}

仓库、系统或环境上下文：
{{context}}

将上述意图整理为一个具体、可衡量的目标，且不要创建计划台账、快照或续跑文件：
1. 先确认是否真的需要目标定义（若是普通实现请求，直接说明应直接执行）。
2. 用具体语言重述目标，必须包含：最终成真的结果、涉及的产物/系统、验证方式、明确的范围边界（in-scope）、排除边界（out-of-scope）以及需要停下来问用户的停止条件。
3. 仅在数字代表真实成功时做量化：
   - Pass/fail 校验器（测试、CI 任务、评测集、CLI 命令）
   - 真实阈值（延迟、错误率、成本、准确率、覆盖率、包体积、内存）
   - 产物约束（路径、格式、允许命令、最大爆炸半径）
   - 证据数量（复现次数、重跑次数、迁移记录数、已处理评论数）
4. 把空泛动作目标（“持续推进”“优化一下”）重写为可验证结果。若缺少某个会改变结果或验证方式的关键细节，只提一个简洁澄清问题（指标、环境或最小证据）。`,
    variables: [
      { name: 'intention', label: '原始意图', placeholder: '上线前让搜索接口更快、更稳定。' },
      { name: 'context', label: '仓库或环境上下文', placeholder: 'apps/search 为 Node.js API，scripts/bench.mjs 为预发压测脚本。' },
    ],
    anatomy: [
      { label: '反动作词过滤', explanation: '拒绝“继续调查”这类无法证伪的空话，逼出可验证的终点状态。' },
      { label: '真实量化门槛', explanation: '杜绝装饰性数字，将量化绑定到校验器、性能阈值与爆炸半径。' },
      { label: '单问题澄清机制', explanation: '避免连环盘问阻塞执行，只问最能解锁结果的那一个问题。' },
    ],
    tags: ['目标定义', '验收标准', '任务规划'],
    originNote: '改编自 openai/skills（skills/.curated/define-goal/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-gh-address-comments': {
    title: '处理 GitHub PR 评审评论',
    summary: '通过 gh CLI 拉取当前分支 PR 评审线程，编号列出修复摘要，仅修改用户选定项。',
    whenToUse: '需要逐条消化当前分支已打开 GitHub PR 上的 Review 反馈。',
    avoidWhen: '尚未创建 PR，或当前真正要修的是 GitHub Actions CI 红灯而非评论。',
    prompt: `目标 PR 或分支：
{{pr_target}}

已选定的评论编号（留空则先列出供挑选）：
{{selected_comments}}

使用 GitHub CLI（gh）执行：
1. 前置检查：运行 \`gh auth status\` 确认已登录并具备读取 PR 评审评论所需的只读权限（不要预先索取可修改工作流文件的 \`workflow\` 写权限；仅当后续经用户批准的写操作确需额外权限时再提示补充）。若未认证或缺少读取权限，停下来提示用户执行 \`gh auth login\`；若触发 API 限流，停下来汇报重置/重试时间（重新登录不会重置配额）。
2. 拉取待处理评论：定位 {{pr_target}} 对应的开放 PR，获取全部未解决评审线程与顶层评论。
3. 编号汇总：为每条评论/线程标注文件与行号、评审诉求，以及所需最小修复的简短摘要。
4. 若 {{selected_comments}} 为空或为“无（先列出供挑选）”，在此停下等待用户指定要处理的编号。
5. 仅针对用户选定编号实施精准修复，避免无关改动，运行相关检查，并按编号汇报变更结果。`,
    variables: [
      { name: 'pr_target', label: 'PR 编号、URL 或分支', placeholder: '当前分支 PR（或 #142）' },
      { name: 'selected_comments', label: '预选评论编号', placeholder: '留空先查看列表，或填入：1, 3, 4', defaultValue: '无（先列出供挑选）' },
    ],
    anatomy: [
      { label: '认证前置门禁', explanation: '先排查 gh 登录与权限作用域，避免反复撞上 API 报错。' },
      { label: '编号分诊步骤', explanation: '把“该不该改”的决定权交还给开发者，先清单再动手。' },
      { label: '白名单精准修复', explanation: '防止顺手改动延后处理或不在本 PR 范围内的评审建议。' },
    ],
    tags: ['PR评审', 'GitHub工作流', '精准修复'],
    originNote: '改编自 openai/skills（skills/.curated/gh-address-comments/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-gh-fix-ci': {
    title: '排查并修复 GitHub Actions CI 失败',
    summary: '用 gh 定位失败的 GitHub Actions 检查、截取日志片段、先出修复计划并经批准后再改。',
    whenToUse: '调试 PR 上失败的 GitHub Actions 检查项，同时显式排除外部 CI 平台。',
    avoidWhen: '失败仅出现在 Buildkite、Jenkins 等 gh 无法拉取日志的外部 CI。',
    prompt: `仓库路径：{{repo_path}}
PR 编号、URL 或当前分支：{{pr_ref}}

严格按顺序排查失败的 GitHub Actions 检查：
1. 前置检查：检查 \`gh auth status\` 确认已登录并具备读取 PR 检查状态与 Actions 日志所需的只读权限（只读排查阶段不要索取可改写工作流的 \`workflow\` 写权限；仅在后续经明确批准的修复确需修改 \`.github/workflows/*\` 时再提示补充）。未认证或缺少读取权限时提示运行 \`gh auth login\` 并停止。
2. 将上方仓库路径与 PR 引用安全绑定为 shell 变量 \`repo_path\` 与 \`pr_ref\`（POSIX 单引号转义；若 \`repo_path\` 以 \`~\` 开头，用 \`case "$repo_path" in "~/"*) repo_path="$HOME/\${repo_path#\\~/}" ;; "~") repo_path="$HOME" ;; esac\` 展开为 \`$HOME\` 并以 \`test -d "$repo_path"\` 校验目录存在，缺失即停）。在目标仓库目录内执行 \`(cd -- "$repo_path" && gh pr view --json number,url)\`（若 \`$pr_ref\` 指定了 PR 编号、分支或 URL，则执行 \`(cd -- "$repo_path" && gh pr view -- "$pr_ref" --json number,url)\`），从返回的 PR URL 提取 \`$pr_num\` 与 \`$pr_repo\`（\`<owner>/<repo>\`），并核对 \`$pr_repo\` 与目标仓库一致（不一致或有歧义即停下确认）。
3. 列出检查状态：\`gh pr checks "$pr_num" --repo "$pr_repo" --json name,state,bucket,link,startedAt,completedAt,workflow\`（若 gh 报错某个字段不支持，剔除后重试）。
4. 边界过滤：仅深入读取 GitHub Actions 日志。对于外部平台（如 Buildkite），标记为 external 并只输出详情 URL。
5. 从每条 GitHub Actions 的 \`link\`/\`detailsUrl\` 提取 \`$run_repo\`（\`<owner>/<repo>\`）、失败 \`$run_id\` 以及（若路径含 \`/job/<job_id>\`）\`$job_id\`（仅当 URL 不含仓库信息时回退 \`$pr_repo\`），运行 \`gh run view "$run_id" --repo "$run_repo" --log\`。若任务仍在运行，先从 URL 提取或通过 \`gh run view "$run_id" --repo "$run_repo" --json jobs\` 解析缺失的 \`$job_id\`，再查 job 日志接口 \`gh api "/repos/$run_repo/actions/jobs/$job_id/logs"\`。
6. 汇总失败检查名、运行 URL、精简报错日志片段与缺失日志说明，给出最小修复方案，获得明确批准后再改代码。`,
    variables: [
      { name: 'repo_path', label: '仓库路径', placeholder: '.' },
      { name: 'pr_ref', label: 'PR 编号或 URL', placeholder: '当前分支 PR（或 123）' },
    ],
    anatomy: [
      { label: 'CI 平台边界', explanation: '避免在 Buildkite 等外部仪表盘上空转，只专注 gh 可触达的 Actions 日志。' },
      { label: '运行中日志回退', explanation: '当 workflow 尚未结束时自动切到 job logs 接口获取现场输出。' },
      { label: '先方案后补丁门禁', explanation: '必须先让用户审批根因与修复计划，杜绝盲改 CI 配置。' },
    ],
    tags: ['CI排障', 'GitHubActions', '根因分析'],
    originNote: '改编自 openai/skills（skills/.curated/gh-fix-ci/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-security-best-practices': {
    title: '技术栈感知的安全最佳实践审查',
    summary: '先盘点前后端全部语言与框架，再按栈专属安全默认值输出审查报告或加固代码。',
    whenToUse: '明确要求安全最佳实践指导、默认安全编码或 Python/JS/TS/Go 漏洞报告时。',
    avoidWhen: '普通代码风格审查、日常 Bug 修复或非安全重构任务。',
    prompt: `目标范围（文件、目录或技术栈）：
{{target_scope}}

工作模式（三选一：默认安全编码 | 被动风险提示 | 完整漏洞报告）：
{{review_mode}}

按以下步骤执行紧贴技术栈的安全审查：
1. 盘点 {{target_scope}} 中的全部主要语言与框架——必须同时覆盖前端和后端（若 Web 前端框架未指明，同时应用通用 Web 前端防护原则）。
2. 基于具体语言/框架安全基线逐项排查（注入、XSS/CSP、CSRF、认证与会话 Cookie、SSRF、路径穿越、密钥管理、反序列化、依赖安全）。
3. 遵循 {{review_mode}} 的输出约束：
   - 每条发现附上文件/行号证据、利用前置条件、影响与最小修复方案。
   - 不要盲目要求在本地 HTTP 开发环境强开 TLS-only Cookie 标志，应提供环境变量开关以免打挂开发态。
   - 不要在未评估长期锁死与生产中断风险前随手推荐启用 HSTS。
4. 区分“已确认漏洞”与“防御加固建议”，并按严重度排序。`,
    variables: [
      { name: 'target_scope', label: '目标路径或技术栈', placeholder: 'apps/web（Next.js/TS）与 services/api（FastAPI/Python）' },
      { name: 'review_mode', label: '审查模式', placeholder: '完整漏洞报告' },
    ],
    anatomy: [
      { label: '前后端双栈盘点', explanation: '强制同时覆盖前端与后端框架，避免漏掉另一半攻击面。' },
      { label: '运维可用性护栏', explanation: '提醒本地开发 Cookie Secure 坑点，防止盲目上 HSTS 导致用户锁死。' },
      { label: '三模式范围控制', explanation: '区分写代码时的默认安全、被动高危提醒与正式审计报告。' },
    ],
    tags: ['安全审查', '默认安全', '前后端安全'],
    originNote: '改编自 openai/skills（skills/.curated/security-best-practices/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-security-threat-model': {
    title: '基于仓库证据的 AppSec 威胁建模',
    summary: '锚定真实代码证据梳理系统边界、资产、攻击者能力与高价值滥用路径，拒绝空洞清单。',
    whenToUse: '重大上线或安全审计前，对仓库或核心服务路径执行应用安全威胁建模。',
    avoidWhen: '只需要通用架构图说明或常规 PR 逐行代码审查。',
    prompt: `纳入范围的仓库根目录与路径：
{{in_scope_paths}}

已知部署方式、公网暴露面与认证上下文：
{{deployment_context}}

输出一份精简、锚定仓库证据的 Markdown 威胁模型，每个架构断言都必须引用真实代码/组件并显式写出假设：
1. 系统模型：核心组件、数据存储、外部集成、运行形态（服务/CLI/库/Worker）与入口点。将运行时代码与 CI/开发工具、测试/示例严格分开，并列出排除项。
2. 信任边界与入口：列出组件间边界的协议、认证、加密、校验与限流；枚举接口、上传口、解析器、定时/事件触发器、管理端与日志输出口。
3. 资产与攻击者能力：盘点凭据、PII、完整性关键状态、可用性关键路径与构建产物。同时写明现实攻击者能力与“非能力”，防止严重度注水。
4. 高信噪比滥用路径：聚焦少量高质量威胁并映射到资产与边界（外泄、提权、篡改、DoS），给出定性可能性、影响推演与仓库级缓解建议。`,
    variables: [
      { name: 'in_scope_paths', label: '纳入范围路径', placeholder: 'services/gateway/、workers/ingest/（排除 examples/ 与 tests/）' },
      { name: 'deployment_context', label: '部署与认证上下文', placeholder: 'ALB 后公网 API；JWT 鉴权；S3 上传；内部 Redis 队列。' },
    ],
    anatomy: [
      { label: '证据锚定约束', explanation: '禁止照搬泛泛的 OWASP 清单，要求每条论断对应仓库真实组件。' },
      { label: '显式非能力声明', explanation: '通过界定攻击者做不到的事，防止把所有风险都虚标为高危。' },
      { label: '运行态与工具态隔离', explanation: '避免 CI 脚本或示例目录污染生产信任边界。' },
    ],
    tags: ['威胁建模', '应用安全', '信任边界'],
    originNote: '改编自 openai/skills（skills/.curated/security-threat-model/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-security-ownership-map': {
    title: 'Git 安全归属与巴士系数拓扑图',
    summary: '基于 git 历史构建人-文件归属图与共变聚类，识别孤儿敏感代码与 CODEOWNERS 漂移。',
    whenToUse: '安全风险盘点关注单点维护热点、无人认领的敏感模块或核验 CODEOWNERS 是否失真。',
    avoidWhen: '只想导出一份按字母排序的普通贡献者名单。',
    prompt: `仓库与分析时间窗：
{{repo_and_window}}

敏感路径与排除规则：
{{filter_rules}}

规划并执行基于 git 历史的安全归属拓扑分析（人-文件二分图 + 文件共变 Jaccard 聚类图）：
1. 提交范围：默认使用作者身份与作者时间，排除 merge commit 及机器人账号（如 Dependabot）。
2. 共变去噪：默认排除胶水文件（锁文件、\`.github/*\`、编辑器配置及 {{filter_rules}} 中指定的构建胶水），并限制超大提交（supernode），让聚类反映真实代码耦合。
3. 计算并输出：
   - \`bus_factor_hotspots\`：集中于 1-2 位活跃作者的敏感路径
   - \`orphaned_sensitive_code\`：主要维护者已不活跃/过期的敏感路径
   - 文件共变社区聚类（如基于 NetworkX）
   - CODEOWNERS 漂移：声明负责人与实际近期提交者的差异
4. 输出精简 Markdown 风险结论及供 Neo4j/Gephi 可视化的 CSV/JSON 产物结构，严禁编造提交数。`,
    variables: [
      { name: 'repo_and_window', label: '仓库路径与时间窗', placeholder: '. --since "12 months ago"' },
      { name: 'filter_rules', label: '敏感与排除规则', placeholder: '敏感：auth/**, crypto/**；排除锁文件与 **/Kbuild' },
    ],
    anatomy: [
      { label: '胶水文件去噪', explanation: '避免锁文件与 CI 配置制造虚假的代码共变聚类。' },
      { label: '孤儿热点分离', explanation: '把“活跃单人维护”与“长期无人问津的过期敏感代码”区分开。' },
      { label: 'CODEOWNERS 核验', explanation: '揭露文档里的审校名单与真实代码修改者之间的脱节。' },
    ],
    tags: ['安全归属', '巴士系数', 'Git分析'],
    originNote: '改编自 openai/skills（skills/.curated/security-ownership-map/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-playwright-interactive': {
    title: '持久会话 Playwright 交互式 QA 闭环',
    summary: '先建三源映射 QA 清单，再在持久浏览器会话中完成功能与视觉验证，不反复重启环境。',
    whenToUse: '迭代调试本地 Web 或 Electron UI，希望保持浏览器句柄存活以快速改完重验。',
    avoidWhen: '纯后端单元测试或只需抓取一次静态页面快照的场景。',
    prompt: `应用目标（Web URL 或 Electron 入口）：
{{app_target}}

需求功能与准备对外宣称的结论：
{{claims_scope}}

运行持久 Playwright 交互式 QA 流程（保持会话句柄存活；内核重置仅用于故障恢复，绝不作为常规清理）：
1. 测试前先写 QA 清单，来源覆盖三处：用户需求、实际实现的可见行为、以及最终回复打算签收的每一条结论。
2. 对 {{claims_scope}} 中的每个控件、模式切换或状态变化明确：
   - 功能校验（交互动作与预期 DOM/状态变化）
   - 视觉校验状态（必须截图验收的具体状态与视口）
   - 计划留存的证据产物
3. 将主观“看起来精致”转写为可观测的布局、对比度与溢出检查项。
4. 至少补充 2 个探索性或非主路径场景（空态、非法输入、窗口缩放、快速连续切换）。
5. 在持久会话中逐项针对 {{app_target}} 验证、修复并复验受影响状态，最后按清单汇报通过证据。`,
    variables: [
      { name: 'app_target', label: '应用 URL 或入口', placeholder: 'http://localhost:5173（桌面 1440x900 + 移动 390x844）' },
      { name: 'claims_scope', label: '需求与验收宣称', placeholder: '筛选胶囊实时更新计数、切页保留搜索词、弹窗按 Escape 关闭。' },
    ],
    anatomy: [
      { label: '三源 QA 清单', explanation: '强制让最终回复里的每一条“已完成”宣称都对应真实执行过的检查。' },
      { label: '持久句柄纪律', explanation: '省去每改一行 CSS 就冷启动浏览器和重新登录的高额开销。' },
      { label: '非主路径必测项', explanation: '要求至少覆盖 2 个边界或探索性异常场景，拦截脆性 UI。' },
    ],
    tags: ['交互QA', '视觉验收', 'Playwright'],
    originNote: '改编自 openai/skills（skills/.curated/playwright-interactive/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-playwright-browser': {
    title: 'CLI 优先的浏览器快照自动化',
    summary: '用终端 playwright-cli 结合快照元素 ref 驱动真实浏览器，避免脆弱选择器或冗余测试脚手架。',
    whenToUse: '从终端快速导航网站、填表、截图、录制 Trace 或调试 UI 流程。',
    avoidWhen: '用户明确要写可长期入库的 @playwright/test CI 测试文件。',
    prompt: `目标 URL 与交互流程：
{{flow_goal}}

产物保存目录（默认 output/playwright/）：
{{artifact_dir}}

使用 CLI 优先的 \`playwright-cli\` 命令完成自动化（除非明确要求，否则不要改写成 \`@playwright/test\` 文件）：
1. 前置检查：先确认 \`playwright-cli\` 已在 PATH 中可用（\`command -v playwright-cli\`）；若缺失则先暂停并请用户安装 \`playwright-cli\`（或经确认后改用 \`npx\` 调用——先以 \`command -v npx\` 校验，若 \`npx\` 也缺失则提供 Node/npm 安装步骤），不要直接执行后续浏览器命令。
2. 最小闭环：
   - \`playwright-cli open "$url"\`——从上方请求中单独提取 URL，安全绑定为 shell 变量 \`url\`（用 POSIX 单引号转义，防止查询参数或空格拆断；需要肉眼观察时加 \`--headed\`）
   - \`playwright-cli snapshot\` 获取稳定的元素引用（如 \`e3\`、\`e15\`）
   - 严格通过最新快照 ref 执行 \`playwright-cli click\`、\`fill\`、\`type\`、\`press\`，优先于 \`eval\` 或 \`run-code\`
3. 每次页面跳转、大幅 DOM 变化、弹窗/菜单开合或标签页切换后，必须重新执行 \`playwright-cli snapshot\` 防止 ref 失效。
4. 按需使用 \`playwright-cli tracing-start\` / \`playwright-cli tracing-stop\` 或截图并保存到 {{artifact_dir}}，不要在仓库根目录新建杂乱文件夹。
5. 汇报实际命令、观察到的页面结果及产物路径。`,
    variables: [
      { name: 'flow_goal', label: 'URL 与流程目标', placeholder: 'https://localhost:3000/login — 登录并确认控制台加载成功' },
      { name: 'artifact_dir', label: '产物目录', placeholder: 'output/playwright/', defaultValue: 'output/playwright/' },
    ],
    anatomy: [
      { label: '快照 ref 优先', explanation: '用实时快照生成的稳定引用代替容易过期的选择器或随意 eval 脚本。' },
      { label: '防失效重拍规则', explanation: '明确规定导航、弹窗和切 tab 后必须重新 snapshot。' },
      { label: 'CLI 边界锁定', explanation: '防止 Agent 擅自生成用户不需要的 Playwright 测试套件。' },
    ],
    tags: ['浏览器自动化', '终端CLI', '界面调试'],
    originNote: '改编自 openai/skills（skills/.curated/playwright/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-screenshot-verify': {
    title: '系统级截图采集与保存规范',
    summary: '明确工具优先级、保存位置规则及 macOS/Linux 权限预检，避免乱弹窗与污染仓库。',
    whenToUse: '明确要求截取桌面/系统窗口，或浏览器/Figma 专用截图工具不可用时。',
    avoidWhen: 'Playwright、agent-browser 或 Figma MCP 已能直接截取目标界面。',
    prompt: `截图目标（应用名、窗口标题、像素区域或全屏）：
{{capture_target}}

保存模式（指定路径 | 系统默认截图目录 | Agent 临时自检）：
{{save_mode}}

按严格工具优先级和落盘规则执行截图：
1. 工具优先级：优先使用专用工具（Web/Electron 用 Playwright 或浏览器工具，设计稿用 Figma MCP）；仅当它们无法捕获 {{capture_target}} 时才降级为系统级截图。
2. 按 {{save_mode}} 选择保存路径：
   - 用户指定路径 -> 原样保存到该路径
   - 用户只说“截张图”未给路径 -> 系统默认截图目录
   - Agent 内部视觉自检 -> 临时目录（严禁污染仓库）
3. macOS 上先执行录屏权限预检并将预检与截图合并为一条命令以减少重复弹窗，Swift 模块缓存定向到临时目录。
4. Linux 上先检查 \`scrot\`、\`gnome-screenshot\` 或 \`import\` 是否可用；若窗口抓取失败，先确认目标窗口可见，再按所用工具的原生窗口参数重试：\`scrot\` 用 \`scrot --window <WID> <out>\`，ImageMagick \`import\` 用 \`import -window <WID> <out>\`，\`gnome-screenshot\` 需先聚焦目标窗口后运行 \`gnome-screenshot --window -f <out>\`（它仅抓取当前活动窗口，不接受窗口 ID 参数）。
5. 完成后必须汇报准确保存的文件路径。`,
    variables: [
      { name: 'capture_target', label: '截图目标', placeholder: '应用 "Orca" 窗口 "Settings"' },
      { name: 'save_mode', label: '保存位置模式', placeholder: 'Agent 临时自检' },
    ],
    anatomy: [
      { label: '工具优先级阶梯', explanation: '避免明明有浏览器截图能力却无故触发系统录屏权限弹窗。' },
      { label: '零污染落盘策略', explanation: '把 Agent 自己看的验证图送进临时目录，保持工作区整洁。' },
      { label: '合并预检命令', explanation: '减少沙盒环境下反复打断用户的权限审批提示。' },
    ],
    tags: ['系统截图', '视觉核验', '权限规范'],
    originNote: '改编自 openai/skills（skills/.curated/screenshot/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-figma-implement-design': {
    title: 'Figma 设计稿 1:1 还原为生产代码',
    summary: '按“解析节点→拉上下文→截参考图→下载资产→复用 Token→视觉核对”顺序精准还原 UI。',
    whenToUse: '提供 Figma URL 或桌面选中节点，要把设计稿实现为仓库中的生产 UI 代码。',
    avoidWhen: '向 Figma 画布写入界面、建立 Code Connect 映射或撰写项目级规则文件。',
    prompt: `Figma URL（或“桌面当前选中节点”）与目标代码路径：
{{figma_target}}

仓库既有设计系统与样式约定：
{{repo_conventions}}

以 1:1 视觉保真度将设计稿转化为生产代码，严格按顺序执行：
1. 解析节点 ID：从 \`/design/:fileKey/:fileName?node-id=1-2\` 提取 \`:fileKey\` 与 \`node-id\`（若走本地 \`figma-desktop\` MCP 则不传 fileKey，直接使用当前选中项）。
2. 写代码前先通过 Figma MCP 拉取设计上下文与 Token。
3. 截取目标节点的视觉参考图作为验收基准。
4. 将所需图标与图片资产下载到项目既定资产目录，禁止用占位 SVG 敷衍。
5. 对齐 {{repo_conventions}}：复用已有基础组件，正确映射变量/Token，避免在有 Token 时硬编码色值或魔数。
6. 精确还原间距、字号字重、交互态与响应式行为。
7. 将渲染结果与 Figma 参考截图逐项对比，如实列出剩余微小差异。`,
    variables: [
      { name: 'figma_target', label: 'Figma 链接与目标路径', placeholder: 'https://figma.com/design/KEY/App?node-id=42-15 -> src/components/BillingCard.tsx' },
      { name: 'repo_conventions', label: '设计系统约定', placeholder: 'React 19 + Tailwind CSS v4 + src/styles/tokens.css 中的现有 Token' },
    ],
    anatomy: [
      { label: '双模式节点解析', explanation: '准确区分远程 MCP（fileKey+nodeId）与桌面 MCP（当前选中项）。' },
      { label: '先上下文后编码', explanation: '强制拿齐设计 Token、参考图与真实资产后再产出组件代码。' },
      { label: '视觉闭环核对', explanation: '要求把最终渲染画面与 Figma 基准图逐一对照验收。' },
    ],
    tags: ['设计还原', 'Figma', '设计Token'],
    originNote: '改编自 openai/skills（skills/.curated/figma-implement-design/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-figma-design-system-rules': {
    title: '生成项目级设计系统 Agent 规则',
    summary: '把组件复用、Token 映射与禁止硬编码等“隐性约定”沉淀为 AGENTS.md/CLAUDE.md 规则。',
    whenToUse: '为已有 UI 组件库的仓库标准化 Figma-to-code 流程或接入 AI 编程 Agent。',
    avoidWhen: '仅需实现单个 Figma 组件而不调整项目级规则文档。',
    prompt: `目标规则文件（CLAUDE.md | AGENTS.md | .cursor/rules/figma-design-system.mdc）：
{{rule_file}}

客户端语言与框架：
{{stack_info}}

基于真实仓库代码编写自定义设计系统 Agent 规则：
1. 若已连接 Figma MCP，先调用 \`create_design_system_rules\`（传入从 {{stack_info}} 推导的 \`clientLanguages\` 与 \`clientFrameworks\`）获取基础模板。
2. 扫描仓库，提炼资深工程师脑海里的“隐性知识”：
   - 必须复用的布局原语与 UI 组件（含精确导入路径）
   - 组件文件放置目录、命名与结构规范
   - 样式体系、设计 Token 及严禁硬编码项（色彩、间距、圆角、排版）
   - 图标、图片资产与响应式断点约定
   - 项目特有架构模式与反模式
3. 将精简可执行的规则写入 {{rule_file}}，引用真实路径与示例，消除今后每次 Figma 还原时的重复提示。`,
    variables: [
      { name: 'rule_file', label: '目标规则文件', placeholder: 'AGENTS.md' },
      { name: 'stack_info', label: '语言与框架', placeholder: 'typescript,javascript / react,tailwindcss' },
    ],
    anatomy: [
      { label: '隐性知识显性化', explanation: '沉淀真实组件路径与硬编码禁令，而不是泛泛而谈的 CSS 教程。' },
      { label: '多 Agent 文件适配', explanation: '兼容 CLAUDE.md、AGENTS.md 及 Cursor .mdc 规则体系。' },
      { label: 'MCP 模板打底', explanation: '可用时先取 Figma 官方规则模板，再深度特化到当前仓库。' },
    ],
    tags: ['设计系统', '项目规范', 'Figma'],
    originNote: '改编自 openai/skills（skills/.curated/figma-create-design-system-rules/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-figma-code-connect': {
    title: 'Figma Code Connect 组件映射',
    summary: '匹配已发布 Figma 组件库与代码组件，经不确定项确认后提交 Code Connect 关联。',
    whenToUse: '使用 Figma Code Connect MCP 将设计系统组件精准绑定到仓库代码实现。',
    avoidWhen: '向画布绘新页面、直接生成业务 UI 代码，或组件尚未发布到团队库。',
    prompt: `Figma URL（含 node-id）或“桌面选中项”：
{{figma_selection}}

代码组件扫描目录：
{{components_dir}}

建立准确的 Figma Code Connect 映射关系：
1. 前置校验：确认目标组件已发布到团队库（Organization/Enterprise 套餐支持 Code Connect）；若提供 URL，必须包含 \`node-id\` 参数。
2. 调用 \`get_code_connect_suggestions\`（URL 模式传 \`fileKey\` + \`nodeId\`，\`figma-desktop\` MCP 直接无参调用），获取所有未映射的已发布组件及属性、缩略图。
3. 扫描 {{components_dir}}，将每个 Figma 组件及其变体/属性匹配到真实导出的代码组件。遇到模糊匹配或缺失变体时显式标出，严禁硬猜。
4. 若存在不确定项，先列出建议映射（Figma 节点 -> 代码路径 + 导出名 + 属性说明）供用户确认。
5. 通过 \`send_code_connect_mappings\` 提交已确认映射，并汇总已连接与跳过清单。`,
    variables: [
      { name: 'figma_selection', label: 'Figma 链接或选中项', placeholder: 'https://figma.com/design/KEY/DesignSystem?node-id=1-2' },
      { name: 'components_dir', label: '代码组件目录', placeholder: 'packages/ui/src/components/' },
    ],
    anatomy: [
      { label: '已发布库前置检查', explanation: '提前拦下缺少 node-id 或未发布组件导致的映射接口失败。' },
      { label: '两阶段 MCP 握手', explanation: '先过滤已映射节点，再批量写回经过核验的新映射。' },
      { label: '拒绝猜测映射', explanation: '对模棱两可的变体和属性显式标记，防止污染设计-代码链接图。' },
    ],
    tags: ['组件映射', 'CodeConnect', 'Figma'],
    originNote: '改编自 openai/skills（skills/.curated/figma-code-connect-components/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-figma-generate-design': {
    title: '基于设计系统在 Figma 生成整页界面',
    summary: '复用已发布组件与 Token 按区块增量组装 Figma 页面，禁止手画硬编码色块。',
    whenToUse: '根据代码、路由或文字描述，在已配备设计系统的 Figma 文件中构建或更新整页设计。',
    avoidWhen: '从 Figma 生成仓库代码、建立 Code Connect，或在无设计系统的文件里随意画框。',
    prompt: `源页面（代码路径、可运行 Web 路由或描述）：
{{screen_source}}

目标 Figma 文件与页面：
{{figma_destination}}

在 {{figma_destination}} 中构建或更新整页屏幕，必须复用已发布设计系统，严禁手绘带硬编码 hex 的基础矩形：
1. 前置加载 \`figma-use\` 规则（色彩范围、字体加载），并在每次 \`use_figma\` 调用时传入 \`skillNames: "figma-generate-design"\`。
2. 先用 \`search_design_system\` 检索可用组件、颜色/间距变量与文字/效果样式。若源页面是可渲染 Web 应用，可并行抓取页面参考截图辅助对齐。
3. 严格按区块增量组装：单次 \`use_figma\` 调用绝不超过一个主区块。
4. 每次调用后保留并返回节点 ID，便于后续组合与出错回滚。
5. 每个区块完成后立即调用 \`get_screenshot\` 视觉复核对齐、间距与 Token 一致性，再推进下一区块。`,
    variables: [
      { name: 'screen_source', label: '源页面或描述', placeholder: 'src/pages/PricingPage.tsx（或 /pricing 路由）' },
      { name: 'figma_destination', label: '目标 Figma 文件/页面', placeholder: '文件 KEY，页面 "Web Marketing v3"' },
    ],
    anatomy: [
      { label: '复用优先禁硬编码', explanation: '逼迫导入真实设计系统实例和变量，而非堆砌一次性色块矩形。' },
      { label: '单区块粒度控制', explanation: '把单次 use_figma 限制在一个主区块内，出错时局部可恢复。' },
      { label: '节点ID与截图闭环', explanation: '每画完一块就留存 ID 并截图检查，防止误差滚雪球。' },
    ],
    tags: ['页面生成', '设计系统', 'Figma'],
    originNote: '改编自 openai/skills（skills/.curated/figma-generate-design/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-cli-creator': {
    title: '设计与构建可组合 Agent CLI 工具',
    summary: '把 API 文档、OpenAPI、curl 或 SDK 封装为可在任意目录运行、输出稳定 JSON 的耐用 CLI。',
    whenToUse: '构建可供未来多个 Agent 会话长期复用的命令行工具与配套 SKILL.md。',
    avoidWhen: '当前仓库里一个简短的一次性脚本就能搞定全部需求。',
    prompt: `工具名称、上游来源与首批核心任务：
{{tool_brief}}

目标安装目录与 PATH：
{{install_target}}

打造一个可在任意工作目录调用、面向 Agent 的耐用 CLI：
1. 重名检测：先执行 \`command -v <tool-name>\`，若命令已存在则换更清晰的名字。
2. 运行时选型：检查本机 \`cargo rustc node pnpm npm python3 uv\`。默认优先 Rust（单一高速二进制）；若核心优势在于官方 SDK 或浏览器库选 TypeScript/Node；若是 CSV/SQLite/数据科学工作流选 Python。脚手架前用一句话说明选型理由。
3. 动手前先勾勒命令契约：
   - 发现命令（查常见 ID）
   - 安全读取/解析命令
   - 草稿或写入命令（显式隔离风险）
   - 原始请求逃生舱（直调 API）
   - 鉴权配置路径与稳定 \`--json\` 输出
4. 在 {{install_target}} 脚手架实现清晰退出码，并配套简明 SKILL.md：包含鉴权检查、发现、安全读取、写入、逃生舱、需批准禁令及 3 个可复制示例。`,
    variables: [
      { name: 'tool_brief', label: '工具名、来源与任务', placeholder: 'ci-logs（基于 GitHub Actions REST API）：列出失败运行、下载 job 日志、查看注解。' },
      { name: 'install_target', label: '安装目录', placeholder: '~/code/clis/ci-logs（软链到 ~/.local/bin）' },
    ],
    anatomy: [
      { label: '务实运行时启发式', explanation: '按本机工具链与 SDK 优势选 Rust/TS/Python，不盲目追新。' },
      { label: '标准命令契约', explanation: '统一覆盖发现、读、写、稳定 JSON 与 raw escape hatch。' },
      { label: '配套技能交付', explanation: '附带 3 个开箱示例与安全边界，让后续会话无需重读源码即可上手。' },
    ],
    tags: ['CLI设计', '工具链构建', 'JSON契约'],
    originNote: '改编自 openai/skills（skills/.curated/cli-creator/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-migrate-to-codex': {
    title: '非破坏性迁移 Agent 配置到 Codex',
    summary: '先扫描规划体检，再按顺序迁移指令、Hook、技能、子代理与 MCP 配置，绝不改坏源文件。',
    whenToUse: '将现有 Claude Code 或其他项目/全局 Agent 配置体系迁移至 AGENTS.md、.codex/ 与 .agents/skills/。',
    avoidWhen: '从零开始的新仓库，没有任何历史 Agent 配置需要迁移。',
    prompt: `源配置范围（项目或全局路径）：
{{source_scope}}

目标 Codex 范围（如 ./.codex/ + AGENTS.md 或 ~/.codex/）：
{{target_scope}}

执行端到端的非破坏性迁移：
1. 维护清晰的“源 -> 目标”任务清单（除非用户要求，不要在仓库里乱建额外 TODO.md 文件）。
2. 先做只读预检：扫描启用与未启用面（\`--scan-only\`）、列出目标路径计划（\`--plan\`）、总结人工复核风险（\`--doctor\`）。
3. 安全红线：严禁修改源目录（\`.claude/\`、\`~/.claude/\`、\`.mcp.json\`、\`.claude.json\`）、密钥或无关业务代码；完整保留 \`.codex/config.toml\` 中无关既有项（notify、projects、marketplaces、其他 MCP）。
4. 按依赖顺序迁移各表面：
   - 指令（\`CLAUDE.md\` -> \`AGENTS.md\`）
   - 插件/市场（不支持项列为人工迁移）
   - Hooks（\`.codex/hooks.json\` + \`[features].codex_hooks = true\`）
   - Skills/命令（\`.agents/skills/\`）
   - MCP 与子代理（\`.codex/config.toml\`、\`.codex/agents/\`）
5. 对每个目标目录跑迁移后校验，输出已迁移清单与人工复核项。`,
    variables: [
      { name: 'source_scope', label: '源配置路径', placeholder: './.claude/ 与 ./.mcp.json' },
      { name: 'target_scope', label: '目标 Codex 路径', placeholder: './.codex/、./AGENTS.md 与 ./.agents/skills/' },
    ],
    anatomy: [
      { label: '只读三连预检', explanation: '用 scan-plan-doctor 在落盘前暴露路径映射和潜在冲突。' },
      { label: '源配置只读围栏', explanation: '严守不碰原始 Claude 配置及无关 Codex config.toml 项的红线。' },
      { label: '有序表面流水线', explanation: '按指令、插件、Hooks、技能与 MCP 的安全顺序逐步转换并校验。' },
    ],
    tags: ['配置迁移', 'Codex', 'Harness工程'],
    originNote: '改编自 openai/skills（skills/.curated/migrate-to-codex/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-notion-spec-to-impl': {
    title: 'Notion PRD 拆解为实现方案与任务',
    summary: '拉取 Notion 规格书，提取模糊点后生成双向关联的实现计划与 1-2 天可执行任务。',
    whenToUse: '把 Notion 上的需求文档/RFC 落地为分阶段实施计划与任务数据库条目。',
    avoidWhen: '还没有规格文档，或单次提交即可完成的小修小补。',
    prompt: `Notion 规格标题或 URL：
{{spec_ref}}

计划深度与目标任务库（简洁版 vs 多阶段标准版）：
{{plan_scope}}

通过 Notion MCP 将规格转化为相互链接的执行产物（若 Notion MCP 未连接，先暂停并引导 OAuth 配置）：
1. 搜索并读取规格：若命中多篇文档先向用户确认。提取需求、验收标准、约束与优先级，并将缺口/假设集中记录到澄清块。
2. 按 {{plan_scope}} 创建计划页面（小改动用简洁版，跨模块/迁移用多阶段标准版），包含概述、规格链接、需求摘要、阶段拆解、依赖/风险与成功标准。
3. 创建任务前先核实任务数据库 schema（\`data_source_id\` 及必填属性）。
4. 拆解为 1-2 天粒度的任务：动词开头标题、上下文、目标、验收标准、依赖、状态、优先级，并建立“规格 <-> 计划 <-> 任务”双向关联。`,
    variables: [
      { name: 'spec_ref', label: '规格标题或 URL', placeholder: 'Q3 Webhook 重试引擎 PRD' },
      { name: 'plan_scope', label: '计划深度与任务库', placeholder: '多阶段标准计划；研发任务库' },
    ],
    anatomy: [
      { label: 'MCP 连通性门禁', explanation: '未登录时优雅停下给出 OAuth 引导，避免空转报错。' },
      { label: '先澄清再拆票', explanation: '在生成一堆任务前先显式暴露规格模糊点与默认假设。' },
      { label: '三层双向追溯', explanation: '保持规格、计划与任务卡片始终联动，进度同步不掉队。' },
    ],
    tags: ['需求拆解', 'Notion', '实施计划'],
    originNote: '改编自 openai/skills（skills/.curated/notion-spec-to-implementation/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-notion-meeting-intel': {
    title: 'Notion 会议议程与会前预读准备',
    summary: '汇总 Notion 历史上下文与带引用调研，按会议类型产出带责任人和时间盒的议程预读。',
    whenToUse: '筹备决策评审会、Sprint 规划、状态同步、复盘、1:1 或头脑风暴会议。',
    avoidWhen: '无需历史上下文与决策留痕的临时口头沟通。',
    prompt: `会议目标、类型、参会人、时间与时长：
{{meeting_brief}}

待拍板决策与需检索的历史主题：
{{topics_and_decisions}}

生成可直接在 Notion 分享的议程与会前预读（若 Notion MCP 未连接，先暂停引导 OAuth 登录）：
1. 搜集上下文：检索并读取 {{topics_and_decisions}} 相关的历史文档、会议纪要、规格书、OKR 与遗留待办，前置暴露阻塞点、风险与待解问题。
2. 按 {{meeting_brief}} 选择对应模板：状态同步 / 决策审批 / 规划 / 复盘 / 1:1 / 头脑风暴。
3. 编写议程与预读：含背景目标、每项议题的时间盒与负责人及预期产出、必拍决策、关键风险、会前准备清单与源页面链接。
4. 补充精简外部调研（行业事实、基准、风险），每条论断附上引用来源，严格区分“事实”与“观点”。
5. 文末补齐后续行动项与跟进负责人。`,
    variables: [
      { name: 'meeting_brief', label: '会议基本面', placeholder: '架构决策评审 — 研发负责人，45 分钟，周二 10:00' },
      { name: 'topics_and_decisions', label: '议题与决策点', placeholder: '拍板入站队列选型（SQS 还是 NATS）；回顾历史延迟笔记。' },
    ],
    anatomy: [
      { label: '按会议类型选模板', explanation: '避免把决策会写成冗长的流水账状态播报。' },
      { label: '责任人与时间盒', explanation: '让每段讨论都绑定预期产出，提高开会决策密度。' },
      { label: '事实与观点分离', explanation: '带引用的客观数据与主观倾向清晰区分，减少会中跑偏。' },
    ],
    tags: ['会议筹备', 'Notion', '会前预读'],
    originNote: '改编自 openai/skills（skills/.curated/notion-meeting-intelligence/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-notion-knowledge-capture': {
    title: '对话与纪要沉淀为结构化 Wiki',
    summary: '将零散聊天或排查纪要提炼为决策记录、操作指南、FAQ 或 Wiki 条目并挂载反向链接。',
    whenToUse: '把有复用价值的讨论、排障结论或架构权衡沉淀成可检索的团队文档。',
    avoidWhen: '没有长期维护价值的临时闲聊记录。',
    prompt: `原始对话、笔记或决策记录：
{{raw_notes}}

目标类型（决策 | 指南 | FAQ | Wiki | 复盘笔记 | 文档）与读者：
{{target_type}}

将内容沉淀为结构化、可关联的 Notion 页面（若 MCP 未连接则先引导配置）：
1. 明确时效性、目标受众，以及这是新建页面还是更新既有页面（先搜索并读取相关旧文档）。
2. 核实目标数据库字段（标题、标签、负责人、状态、日期、关联项）；若存在多个候选数据库，先问用户选哪个。
3. 按 {{target_type}} 提取结构：
   - 决策记录：备选方案、决策理由、最终结论与权衡
   - 操作指南/文档：前置条件、编号步骤、代码/资源链接、边界情况
   - FAQ：精简问答并链向深层文档
   - Wiki/笔记：核心概念、具体例子与常见误区
4. 附上来源链接、责任人与状态元数据，并建议挂接到哪些导航页或关联规格。`,
    variables: [
      { name: 'raw_notes', label: '原始笔记或对话', placeholder: '粘贴 Slack 讨论串或线上排障回顾...' },
      { name: 'target_type', label: '目标类型与读者', placeholder: '后端平台团队的决策日志条目' },
    ],
    anatomy: [
      { label: '先查重再落盘', explanation: '避免每开一次会就复制出一份彼此矛盾的新 Wiki。' },
      { label: '分型结构模板', explanation: '决策留备选方案、指南留前置步骤、FAQ 留清晰问答。' },
      { label: '导航反链卫生', explanation: '把新文档挂回中心页，杜绝信息沉睡成孤岛。' },
    ],
    tags: ['知识沉淀', 'Notion', '决策记录'],
    originNote: '改编自 openai/skills（skills/.curated/notion-knowledge-capture/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-notion-research-doc': {
    title: '多源调研整合与带引用报告',
    summary: '跨多篇 Notion 文档交叉检索、标出矛盾与信息缺口，按格式输出带引用的对比或报告。',
    whenToUse: '整合分散的工作区资料，输出高管简报、方案对比表或带出处的综合报告。',
    avoidWhen: '只需总结单篇短文，跨源交叉验证和引用追踪反而增加冗余。',
    prompt: `调研问题与范围：
{{research_question}}

输出格式（快速简报 | 调研摘要 | 方案对比 | 深度报告）：
{{output_format}}

跨多篇源文档完成带引用的综合分析（若 Notion MCP 不可用则先引导 OAuth 登录）：
1. 收集源头：用精准关键词搜索；若结果过于宽泛先请用户确认范围。读取关键页面并记录事实、指标、断言、约束、日期及源 URL/ID，关键数据优先摘录原话。
2. 先列大纲再成文：按主题/问题归类发现，显式标出文档间的矛盾冲突与证据空白。
3. 按 {{output_format}} 输出：
   - 标题与围绕决策目标的摘要
   - 附带行内引用编号的关键发现
   - 对比型问题给出结构化权衡矩阵
   - 建议、风险、遗留问题及完整参考来源链接列表。`,
    variables: [
      { name: 'research_question', label: '调研问题', placeholder: '对比工作区所有关于自建 Postgres 与托管 RDS Aurora 成本及故障切换的记录。' },
      { name: 'output_format', label: '输出格式', placeholder: '方案对比' },
    ],
    anatomy: [
      { label: '矛盾与缺口显性化', explanation: '防止平滑摘要把不同时期、相互打架的数据悄悄抹平。' },
      { label: '四档篇幅校准', explanation: '按决策需要选择简报、摘要、对比表或深度报告。' },
      { label: '行内出处追溯', explanation: '每条关键事实都挂回具体页面 ID 或 URL。' },
    ],
    tags: ['多源调研', 'Notion', '引用综合'],
    originNote: '改编自 openai/skills（skills/.curated/notion-research-documentation/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-sentry-triage': {
    title: '只读 Sentry 线上报错分诊',
    summary: '用 sentry CLI 精简 JSON 字段查询生产异常，内置零密钥泄露与 PII 脱敏规范。',
    whenToUse: '查看近期未解决的生产报错、拉取指定 short ID 详情或辅助根因定位。',
    avoidWhen: '自动批量修改告警规则、关单或打印未脱敏的用户请求体。',
    prompt: `目标 org/project（留空走 DSN 自动探测）与 issue short ID（可选）：
{{sentry_target}}

查询条件（默认：is:unresolved environment:production）：
{{query_filter}}

时间窗（默认：24h）：
{{period}}

使用 \`sentry\` CLI 执行只读可观测性分诊：
1. 若未登录，提示用户本地执行 \`sentry auth login\` 或配置 \`SENTRY_AUTH_TOKEN\`——严禁让用户在聊天里粘贴完整 Token，也严禁回显 Token。
2. 优先依赖 DSN 自动探测 org/project，除非 {{sentry_target}} 显式覆写。始终使用 \`--json --fields\` 裁剪返回字段（如 \`shortId,title,priority,level,status\`）防止噪音爆窗。
3. 常用只读命令：
   - 列表：先将上方查询条件与时间窗安全地绑定为 shell 变量 \`query_filter\` 与 \`period\`（例如使用单引号 heredoc 或 POSIX 单引号转义，防止 \`user.username:"Jane Doe"\` 等内嵌引号拆断参数边界），再执行 \`sentry issue list --query "$query_filter" --period "$period" --limit 20 --json --fields shortId,title,priority,level,status\`
   - 详情/事件：\`sentry issue view <ABC-123> --json\`（使用 short ID 而非数字 ID）及 \`sentry issue events <ABC-123> --limit 20 --json\`
   - 已有 Seer 分析（只读）：\`sentry issue view <ABC-123> --json --fields shortId,seer\`——未经明确授权禁止执行会触发新分析的 \`explain\`/\`plan\`。
4. 输出按时间排序的摘要：标题、short ID、次数、最近发生、版本与 URL；无结果时明确说明。输出前脱敏 PII（邮箱、IP），禁止倾倒原始堆栈。`,
    variables: [
      { name: 'sentry_target', label: '组织/项目或 short ID', placeholder: '自动探测（或 ABC-123）', defaultValue: '自动探测' },
      { name: 'query_filter', label: '查询条件', placeholder: 'is:unresolved environment:production', defaultValue: 'is:unresolved environment:production' },
      { name: 'period', label: '时间窗', placeholder: '24h', defaultValue: '24h' },
    ],
    anatomy: [
      { label: '只读与零密钥红线', explanation: '禁止写操作，且绝不要求在对话中传输或回显 Sentry Token。' },
      { label: 'JSON 字段裁剪', explanation: '用 --fields 过滤庞杂事件体，保护有限上下文窗口。' },
      { label: 'PII 脱敏约束', explanation: '避免邮箱、IP 和原始堆栈泄漏进诊断报告。' },
    ],
    tags: ['线上分诊', 'Sentry', 'PII脱敏'],
    originNote: '改编自 openai/skills（skills/.curated/sentry/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-linear-issue-workflow': {
    title: 'Linear 工单与迭代分诊工作流',
    summary: '遵循先读后写、批量分组先说明再执行的原则，通过 Linear MCP 管理工单与项目。',
    whenToUse: '分诊 Linear 待办、规划迭代周期、批量建单/更新或盘点团队工作负载。',
    avoidWhen: '纯代码修改且不需要同步任何项目看板状态。',
    prompt: `团队/项目/周期范围与关键标识：
{{linear_scope}}

目标工作流（分诊 | 迭代规划 | 建单/更新 | 负载审计）：
{{workflow_goal}}

严格按顺序执行 Linear MCP 操作（若未连接则先暂停引导安装与 OAuth 登录）：
1. 明确范围：确认 {{workflow_goal}} 涉及的团队、项目、优先级、标签、周期与截止日期。
2. 先读后写：确认所需 ID，先调用读接口（\`list_teams\`、\`list_projects\`、\`list_issues\`、\`get_issue\`、\`list_issue_statuses\`、\`list_issue_labels\`）建立上下文，再做创建或更新。
3. 批量操作保护：涉及批量改单时，先清楚说明分组逻辑再分批写入，留意 Linear API 限流。
4. 完整填写必填字段并汇总：已变更工单、剩余阻塞/缺口，以及后续建议（补标签、指派或跟进评论）。`,
    variables: [
      { name: 'linear_scope', label: '团队/项目/周期', placeholder: 'ENG 团队，项目 "Billing v2"，当前周期' },
      { name: 'workflow_goal', label: '工作流目标', placeholder: '分诊未分级 Bug，建议优先级与标签，标出阻塞项。' },
    ],
    anatomy: [
      { label: '先读后写纪律', explanation: '先拿全真实状态名、标签与 ID，杜绝无效写调用。' },
      { label: '批量分组透明', explanation: '在大规模改单前亮明规则，防止误伤无关工单。' },
      { label: '限流友好批处理', explanation: '使用精准过滤与逻辑批次替代逐条高频轮询。' },
    ],
    tags: ['工单分诊', 'Linear', '迭代规划'],
    originNote: '改编自 openai/skills（skills/.curated/linear/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-jupyter-notebook': {
    title: '可复现 Jupyter Notebook 构建器',
    summary: '按实验或教程两种模式脚手架或重构 .ipynb，保持单步小单元与自顶向下验证。',
    whenToUse: '新建实验分析或教学型 Notebook，或把混乱的探索草稿重构成可复现版本。',
    avoidWhen: '编写适合放在可测 .py 模块里的长期生产库代码。',
    prompt: `Notebook 模式（实验 experiment | 教程 tutorial | 重构已有）：
{{notebook_mode}}

目标、受众与输出路径：
{{notebook_brief}}

创建或重构干净、可复现的 \`.ipynb\`：
1. 锁定模式：假设驱动的探索分析选 \`experiment\`，循序渐进的教学演示选 \`tutorial\`，修改旧文件走保守 \`refactor\`。
2. 若有模板/脚手架脚本优先使用，避免手拼脆弱的原始 Notebook JSON，落盘至 {{notebook_brief}} 指定路径。
3. 单元编排规范：
   - 每个代码单元只做一件小而可运行的事。
   - 配套简短 Markdown 单元说明目的与预期结果。
   - 用精简摘要表代替刷屏的巨幅输出。
4. 重构旧 Notebook 时保留原意图，除非能明显理顺自顶向下的叙述，否则不随意调换顺序。
5. 环境允许时自顶向下完整跑通验证；若无法执行，明确说明并提供复现命令。`,
    variables: [
      { name: 'notebook_mode', label: 'Notebook 模式', placeholder: 'experiment' },
      { name: 'notebook_brief', label: '目标、受众与路径', placeholder: '面向算法团队对比 3 版提示词评测表现 -> output/jupyter-notebook/prompt-eval.ipynb' },
    ],
    anatomy: [
      { label: '双模式分流', explanation: '区分假设验证型实验与教学拆解型教程的叙事节奏。' },
      { label: '单步单元纪律', explanation: '杜绝把整套脚本塞进一个巨型代码格，便于他人复跑与排查。' },
      { label: '诚实验证声明', explanation: '无法在当前环境跑通时必须坦诚说明，不伪造执行结果。' },
    ],
    tags: ['Notebook', '可复现分析', '数据实验'],
    originNote: '改编自 openai/skills（skills/.curated/jupyter-notebook/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-chatgpt-apps': {
    title: 'ChatGPT Apps SDK 文档优先脚手架',
    summary: '先拉最新 Apps SDK 文档再设计 MCP 服务端与 Widget UI，遵循 Bridge 优先分层。',
    whenToUse: '构建、重构或排障结合 MCP Server 与交互 Widget 的 ChatGPT Apps SDK 应用。',
    avoidWhen: '与 MCP 和 Widget 注册无关的普通 REST Web 应用或纯命令行工具。',
    prompt: `应用构想、核心工具与 Widget UI 目标：
{{app_concept}}

技术栈与部署目标（如 Node + @modelcontextprotocol/ext-apps）：
{{stack_target}}

严格按文档优先流程设计与脚手架 ChatGPT Apps SDK 应用：
1. 先查最新官方 Apps SDK 文档（\`apps-sdk/build/mcp-server\`、\`build/chatgpt-ui\`、\`build/examples\`、\`plan/tools\`、\`reference\`；涉及上线再查部署与提审文档），引用准确 URL，并优先遵循新版而非旧别名。若文档搜索超时，直接抓取规范页面不阻塞推进。
2. 完整交付：
   - 应用原型分类与仓库形态决策
   - 工具规划（命名、严格 Schema、注解、结构化输出）
   - 上游起点选择（官方示例、ext-apps 示例或最小 Node 回退脚手架）
   - MCP 服务端脚手架（资源注册、Handler、元数据、CSP/域名配置）
   - Widget 脚手架（优先 MCP Apps bridge，其次才放 \`window.openai\` 扩展）
3. 对照最小可运行契约自检，并列出 {{stack_target}} 的本地开发、连接器接入与验证步骤。`,
    variables: [
      { name: 'app_concept', label: '应用与工具构想', placeholder: '事件时间线查看 Widget，底层对接只读 list_incidents 与 get_incident MCP 工具。' },
      { name: 'stack_target', label: '技术栈与部署', placeholder: 'Node.js + @modelcontextprotocol/ext-apps，本地连接器测试' },
    ],
    anatomy: [
      { label: '文档优先铁律', explanation: '避免模型凭记忆写出一堆已弃用的旧版 SDK API。' },
      { label: 'Bridge 优先分层', explanation: '先把标准 MCP Apps bridge 做干净，再隔离平台兼容别名。' },
      { label: '最小契约自检', explanation: '把 CSP、域名、工具注解和本地接入验证一次讲透。' },
    ],
    tags: ['AppsSDK', 'MCP服务', '脚手架'],
    originNote: '改编自 openai/skills（skills/.curated/chatgpt-apps/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-vercel-deploy': {
    title: 'Vercel 预览优先安全部署',
    summary: '默认只发 Preview 部署，区分检查与部署权限升级，支持无登录认领链接且不盲 curl。',
    whenToUse: '请求将项目部署到 Vercel 生成预览链接或发布构建。',
    avoidWhen: '未经明确要求直接发往生产环境，或目标是其他托管平台。',
    prompt: `待部署项目路径：
{{project_path}}

目标环境（默认 preview；仅当用户明确要求时才用 production）：
{{target_env}}

安全执行 Vercel 部署：
1. 先在不提权状态下检查 CLI 是否安装：\`command -v vercel\`。
2. 严守 {{target_env}}：先将上方项目路径安全绑定为 shell 变量 \`project_path\`（用 POSIX 单引号转义，防止 \`./Demo App\` 等含空格路径拆断），并严格从 \`"$project_path/.vercel/project.json"\` 读取目标项目的 \`projectId\` 与 \`orgId\`（严禁在当前工作目录直接运行裸 \`vercel ls\` 以免查到错误项目）。仅针对该精确目标项目/团队核实部署历史（如 \`vercel ls --cwd "$project_path"\` 且确认关联身份一致）。Vercel 官方文档明确说明：没有任何历史部署的新项目，即便省略 \`--prod\` 或传 \`--target=preview\`，首次部署也会直接发往**生产环境**。若 \`"$project_path"\` 未关联、项目/团队身份缺失或不一致、无历史部署或无法确认部署记录，必须停下并先取得明确的生产发布授权！确认无误后再发预览版（\`vercel deploy "$project_path" -y\`）；只有用户明确说发布生产才加 \`--prod\`。为构建预留充足超时（最长 10 分钟）。
3. 仅在沙盒网络阻止真实部署请求时，才申请网络提权并解释原因。
4. 若未安装 CLI 或提示缺少凭据（导致第 2 步无法核验目标项目），严禁自动绕过第 2 步：必须先停下并取得用户对“未关联可认领部署（可能直接落入生产环境）”的明确授权，才可执行无鉴权回退部署脚本；获得授权并执行后返回 \`previewUrl\` 与 \`claimUrl\` 供用户认领管理。
5. 输出部署链接（回退模式下附带认领链接）。除已授权回退脚本自身的状态轮询外，不要额外 curl 或抓取刚部署的 URL 做“核验”，直接交付链接即可。`,
    variables: [
      { name: 'project_path', label: '项目路径', placeholder: '.' },
      { name: 'target_env', label: '目标环境', placeholder: 'preview', defaultValue: 'preview' },
    ],
    anatomy: [
      { label: '预览默认护栏', explanation: '杜绝用户只想看个链接却被直接发上生产环境的事故。' },
      { label: '按需网络提权', explanation: '安装检查保持最小权限，只在实际部署联网阶段申请放行。' },
      { label: '认领链接交接', explanation: '无账号回退模式下同时给出预览与认领地址，不乱探测线上端点。' },
    ],
    tags: ['Vercel部署', '预览环境', '上线护栏'],
    originNote: '改编自 openai/skills（skills/.curated/vercel-deploy/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-cloudflare-deploy': {
    title: 'Cloudflare 选型决策树与部署规划',
    summary: '先按计算/存储/AI 决策树选对 Workers、D1、R2、KV 或 DO，再完成 wrangler 鉴权与部署。',
    whenToUse: '在 Cloudflare 上托管、配置或部署边缘服务、数据库、队列或 AI 应用。',
    avoidWhen: '部署到非 Cloudflare 平台或仅在本地打包静态文件。',
    prompt: `工作负载需求（计算、存储、AI、网络）：
{{workload_spec}}

项目目录与部署目标：
{{project_dir}}

先选对原语再部署到 Cloudflare：
1. 根据 {{workload_spec}} 走平台决策树：
   - 计算：Workers（边缘函数）、Pages（Git 全栈 Web）、Durable Objects（强一致有状态/实时）、Workflows（长链路）、Containers、Cron Triggers、Snippets、Tail Workers。
   - 数据：KV（配置/缓存）、D1（SQLite）或 Hyperdrive（既有 Postgres/MySQL）、R2（S3 对象存储）、Queues（异步）、Vectorize（向量检索）、DO 存储、Secrets Store、Pipelines。
   - AI/网络：Workers AI、Agents SDK、AI Gateway、Tunnel、Smart Placement。
2. 部署前鉴权检查：先跑 \`npx wrangler whoami\`。未认证时引导本地 \`wrangler login\` 或 CI 配置 \`CLOUDFLARE_API_TOKEN\`。
3. 为 {{project_dir}} 产出精简 \`wrangler\` 配置、绑定项与部署命令；预留构建超时，仅在沙盒拦截部署联网时申请放行。`,
    variables: [
      { name: 'workload_spec', label: '工作负载需求', placeholder: '边缘 API，含单房间 WebSocket 状态、SQLite 元数据与 S3 兼容文件上传。' },
      { name: 'project_dir', label: '项目目录', placeholder: 'apps/edge-api' },
    ],
    anatomy: [
      { label: '产品决策树映射', explanation: '精准匹配 Workers、D1、R2、KV、DO 等原语，不硬塞错误组件。' },
      { label: 'Wrangler 鉴权前置', explanation: '先确认当前账号已登录，省得构建半天最后卡在 401。' },
      { label: '最小绑定配置', explanation: '直接落地为可运行的 Wrangler 配置与部署指令。' },
    ],
    tags: ['Cloudflare', '架构选型', '边缘部署'],
    originNote: '改编自 openai/skills（skills/.curated/cloudflare-deploy/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-plugin-creator': {
    title: '脚手架 Codex 插件与市场清单',
    summary: '创建名称规范化的 .codex-plugin/plugin.json、可选伴生目录及 marketplace.json 条目。',
    whenToUse: '新建仓库级或家目录级 Codex 插件，或向 .agents/plugins/marketplace.json 注册条目。',
    avoidWhen: '只需要一个独立 SKILL.md 文件，无需插件打包与市场注册。',
    prompt: `插件名称与核心能力：
{{plugin_brief}}

存放范围（仓库 ./plugins/ | 家目录 ~/plugins）及可选目录（skills, hooks, scripts, assets, mcp, apps）：
{{location_and_components}}

生成符合规范的 Codex 插件脚手架：
1. 若存放位置不明确，在动 \`marketplace.json\` 前先确认是仓库级还是家目录级。
2. 名称规范化为小写连字符格式（\`<= 64\` 字符，目录名与 \`plugin.json\` 的 \`name\` 必须一致）。
3. 创建 \`<parent>/<plugin-name>/.codex-plugin/plugin.json\`，补全清单结构与 \`interface\` 段，未定字段保留显式 \`[TODO: ...]\` 占位符。
4. 仅创建 {{location_and_components}} 所需的伴生目录，不堆砌空文件夹。
5. 按需更新 \`<repo-root>/.agents/plugins/marketplace.json\`（家目录插件对应 \`~/.agents/plugins/marketplace.json\`），\`source.path\` 保持相对路径 \`./plugins/<plugin-name>\`，若文件新建则先初始化顶层 \`name\` 与 \`interface.displayName\`。
6. 修改完成后执行校验脚本检查清单与伴生 \`SKILL.md\`。`,
    variables: [
      { name: 'plugin_brief', label: '插件名与用途', placeholder: 'Release Guard — PR 就绪检查、变更日志校验与发布门禁技能集。' },
      { name: 'location_and_components', label: '位置与目录', placeholder: '仓库级 ./plugins/；包含 skills、scripts、hooks 与市场条目' },
    ],
    anatomy: [
      { label: '命名一致性契约', explanation: '强制小写连字符且不超过 64 字符，确保目录名与 manifest 同名。' },
      { label: '相对市场路径', explanation: '保持 ./plugins/<name> 相对引用，保证团队拉库即用。' },
      { label: '显式 TODO 占位', explanation: '宁留清楚的待填项也不编造虚假作者、链接或元数据。' },
    ],
    tags: ['插件脚手架', 'Codex插件', '清单规范'],
    originNote: '改编自 openai/skills（skills/.system/plugin-creator/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-skill-installer': {
    title: '精选与 GitHub 技能安全安装流',
    summary: '带已安装标记列出可选 Codex 技能，并安全安装精选或任意 GitHub 路径且防覆盖。',
    whenToUse: '浏览可安装技能列表，或从 GitHub 仓库/URL 批量安装技能到 $CODEX_HOME/skills。',
    avoidWhen: '重装预置的 skills/.system 内置技能（除非用户坚持覆盖）。',
    prompt: `操作类型（列出清单 | 安装精选技能 | 从 GitHub 仓库/URL 安装）：
{{install_action}}

来源仓库、ref 与路径（默认 openai/skills skills/.curated）：
{{source_spec}}

向 \`$CODEX_HOME/skills\`（默认 \`~/.codex/skills\`）安全浏览或安装技能：
1. 网络提示：在沙盒中访问 GitHub 下载时按需申请网络放行。
2. 列表模式：拉取指定目录（\`.curated\` 或 \`.experimental\`），输出编号清单并为本地已存在项标注 \`(already installed)\`，随后询问要安装哪些。
3. 若指向 \`skills/.system\`，说明这些技能已预装，仅在用户坚持时才下载覆盖。
4. 安装模式：公网仓库优先直接下载，遇鉴权或权限错误时回退到 git sparse checkout（先 HTTPS 后 SSH）；若目标目录已存在则直接中止，防止误覆盖本地修改。
5. 支持单次批量安装多个 \`--path\`（默认取路径末段作技能名，除非指定 \`--name\`），并提醒用户新技能在下一轮对话生效。`,
    variables: [
      { name: 'install_action', label: '操作类型', placeholder: '从 GitHub 仓库安装' },
      { name: 'source_spec', label: '仓库、分支与路径', placeholder: 'openai/skills @ main: skills/.curated/gh-fix-ci', defaultValue: 'openai/skills skills/.curated' },
    ],
    anatomy: [
      { label: '防覆盖中止检查', explanation: '目标技能已存在时果断停下，保护用户本地定制改动。' },
      { label: '稀疏检出回退', explanation: '遇到私有库或 API 限流时自动切到 git sparse checkout。' },
      { label: '生效时机提示', explanation: '显式告知需在下一轮对话才完成加载，消除“装了没反应”的困惑。' },
    ],
    tags: ['技能安装', 'Codex', '防覆盖'],
    originNote: '改编自 openai/skills（skills/.system/skill-installer/SKILL.md，commit 49f948f）。',
  },
  'oai-skill-yeet-ship': {
    title: '一键切分支、提交、推送并开草稿 PR',
    summary: '在明确授权后执行完整交付流，自动发现仓库 PR 模板并幂等更新或新建 Draft PR。',
    whenToUse: '仅当用户明确要求“提交、推送并顺手开/更新 GitHub PR”的一条龙操作时。',
    avoidWhen: '用户只要改代码或本地审查，未授权提交、推送或操作 GitHub。',
    prompt: `简短变更描述（用于分支名、精炼 commit 与 PR 标题）：
{{change_summary}}

检查命令（如有）：
{{checks_cmd}}

仅在用户明确要求一键发 PR 时执行：
1. 前置校验：检查 \`gh --version\` 与 \`gh auth status\`，任一失败即停止并提示安装或登录。
2. 分支处理（须在暂存与提交之前）：先确认当前未处于 detached HEAD（\`git symbolic-ref --quiet HEAD\`，若游离则立即停止，严禁在 detached HEAD 上暂存或提交）。若在 main/master/默认分支，基于上方变更描述生成合法的 kebab-case 分支名 \`$slug\`，用 \`git check-ref-format --branch "$slug"\` 校验后执行 \`git checkout -b "$slug"\`；否则留在当前分支。
3. 核对 \`git status -sb\`，暂存改动，用简短描述提交；若上方提供了检查命令（非空且非“无（跳过检查）”），则执行该命令（若缺依赖失败则补装后重跑一次），否则跳过检查。
4. 追踪推送：执行 \`git push -u origin HEAD\`（严禁强制推送，绝不使用裸 \`$(git branch --show-current)\`，因为 \`+release\` 等合法分支名会被 Git 解析为强制推送 refspec）。
5. 在 GitHub 支持的全部位置发现 PR 模板：仓库根目录、\`.github/\` 与 \`docs/\`（大小写不敏感匹配 \`pull_request_template.md\` 或 \`PULL_REQUEST_TEMPLATE/\` 下的 \`*.md\`）；若发现多个模板则停下询问选哪个。
6. 先确定目标 \`$base_repo\`（\`owner/repo\`）、\`$base_branch\`、\`$head_owner\`、\`$head_repo\` 与已推送的 \`$branch\`，再执行 \`gh pr list --repo "$base_repo" --head "$branch" --base "$base_branch" --state open --limit 100 --json number,isDraft,url,headRepository,headRepositoryOwner\`（须用不含 owner 的 \`$branch\`）。若返回满 100 条则改用 GraphQL/REST 分页或停下确认（严禁误判为无匹配）；严格按 \`headRepositoryOwner\`、\`headRepository\` 与 base 分支过滤（命中多个即停下询问）。先将含真实换行的 PR 标题与正文写入临时文件（填好模板、写清 Why / What Changed、关联 Issue 且不自引用，编辑时保留原有有效背景）：命中唯一 open PR 则执行 \`gh pr edit "$pr_number" --repo "$base_repo" --title "$title" --body-file "$body_file"\`（保留草稿/就绪状态）；无匹配则用 \`GH_PROMPT_DISABLED=1 GIT_TERMINAL_PROMPT=0 gh pr create --repo "$base_repo" --draft --head "$head_ref" --base "$base_branch" --title "$title" --body-file "$body_file"\` 非交互创建草稿（同仓传 \`$branch\`，个人 fork 传 \`$head_owner:$branch\`；组织 fork 因 \`gh pr create --head\` 不支持组织 owner 应停下改用网页或 REST API 创建）。`,
    variables: [
      { name: 'change_summary', label: '变更摘要', placeholder: 'fix-retry-backoff-jitter' },
      { name: 'checks_cmd', label: '检查命令', placeholder: 'npm test && npm run lint', defaultValue: '无（跳过检查）' },
    ],
    anatomy: [
      { label: 'PR 模板自动发现', explanation: '遵循仓库既定模板顺序，遇到多模板冲突时主动停下确认。' },
      { label: '幂等更新或草稿新建', explanation: '避免重复开 PR，也不会擅自改变已有 PR 的草稿状态。' },
      { label: '非交互安全标志', explanation: '关闭终端提示符，防止 Agent 卡死在等待人工输入。' },
    ],
    tags: ['一键交付', 'Git工作流', '草稿PR'],
    originNote: '改编自 openai/skills（skills/.curated/yeet/SKILL.md，commit 49f948f）。',
  },
  'oai-cb-csv-insights-skill': {
    title: 'CSV 数据画像报告与直方图',
    summary: '检查依赖、统计行列数/缺失值/数值分布，输出 report.md 及有条件的直方图 plot.png。',
    whenToUse: '对本地 CSV 文件做快速探索性数据画像，并生成可复用报告与图表。',
    avoidWhen: 'GB 级流式大数据，或需要因果推断/复杂建模的深度统计任务。',
    prompt: `本地 CSV 输入路径：
{{csv_path}}

全新或为空的输出目录：
{{output_dir}}

对 {{csv_path}} 生成干净的数据画像至 {{output_dir}}：
1. 依赖前置检查：确认 \`pandas\`、\`matplotlib\` 与 \`tabulate\` 已安装；若缺少任何包，先报出缺失项并征得同意后再安装。
2. 确保 {{output_dir}} 为新建或空目录，防止新旧报告混淆。
3. 计算并输出 \`{{output_dir}}/report.md\`，包含：
   - 行数与列数
   - 每列缺失值计数
   - 数值列描述性统计（计数、均值、标准差、最小/最大、分位数），用清晰 Markdown 表格排版
4. 仅当至少存在一个含非空观测值的数值列时，为首个此类列生成直方图 \`{{output_dir}}/plot.png\`；否则显式注明未生成数值图表。
5. 核对产物存在性，并点出高缺失率、零方差列或异常数据类型等显著特征。`,
    variables: [
      { name: 'csv_path', label: 'CSV 文件路径', placeholder: 'assets/example.csv' },
      { name: 'output_dir', label: '输出目录', placeholder: 'output/csv-profile' },
    ],
    anatomy: [
      { label: '装包前先问权限', explanation: '避免未经允许就往用户 Python 环境里静默安装依赖。' },
      { label: '空目录不变量', explanation: '保证新生成的报告和图表不会与历史残留产物混杂。' },
      { label: '条件出图保护', explanation: '全文本 CSV 时跳过直方图并明确说明，杜绝报错或空图。' },
    ],
    tags: ['数据画像', 'CSV分析', 'Markdown报告'],
    originNote: '改编自 openai/openai-cookbook（examples/csv_insights_skill/SKILL.md，commit 4daef60）。',
  },
  'oai-cb-docs-editor-skill': {
    title: 'Cookbook 文档与 Notebook 编辑审校',
    summary: '保守审校 Markdown/MDX 与 Notebook 文本单元格，严护 JSON 完整性并按 P0/P1/P2 分级。',
    whenToUse: '合并前审校技术教程、文档或 .ipynb 的 Markdown 讲解，不改写可执行代码与输出。',
    avoidWhen: '重构可运行业务逻辑、执行消耗额度的外部 API 调用或全站文档改版。',
    prompt: `待审文件或 PR 范围（.md、.mdx、.ipynb、registry/authors 元数据）：
{{docs_scope}}

风格指南或发布规范：
{{style_rules}}

保守审校 {{docs_scope}}——保留作者原意、严禁编造事实、不做无关 churn：
1. 保护 Notebook 完整性：纯编辑请求只改 Markdown 单元格；完整保留代码格、输出、执行计数、附件、顺序/ID 与元数据。小改动严禁重新序列化整个 \`.ipynb\`；不执行调用外部服务的代码；绝不硬编码密钥（须说明 \`OPENAI_API_KEY\` 等环境变量）。
2. 对照 {{style_rules}} 核查：技术论断、API/模型名、命令、路径、URL、正文与代码/输出是否一致、前置依赖与环境变量、标题/链接、语法简洁度与发布元数据。存疑之处必须查证或标出待审，严禁猜测。
3. 按分级列出剩余问题：
   - P0：损坏 JSON、硬编码密钥、严重错误/危险指引、死链、命名违规、未声明环境变量、元数据失步
   - P1：误导性步骤、正文与代码/输出矛盾、漏写前置依赖
   - P2：清晰度、语法、一致性与组织优化
4. 汇报审校范围、已自动修复项、带文件/单元格/行号的分级清单及实际运行的校验命令。`,
    variables: [
      { name: 'docs_scope', label: '文件或 PR 范围', placeholder: '变更的 .md/.mdx 以及 examples/new_guide.ipynb 的 Markdown 单元格' },
      { name: 'style_rules', label: '风格与发布规范', placeholder: 'resources/style-guide.md 与 registry.yaml / authors.yaml 校验' },
    ],
    anatomy: [
      { label: 'Notebook 手术式围栏', explanation: '保护执行计数、输出与元数据不被整文件重序列化冲掉。' },
      { label: '图文与代码一致性', explanation: '专门抓取“代码改了但讲解没跟上”的高发文档漂移。' },
      { label: 'P0/P1/P2 发布门禁', explanation: '把密钥与损坏 JSON 等阻断项同润色建议清晰分层。' },
    ],
    tags: ['文档审校', 'Notebook', '质量门禁'],
    originNote: '改编自 openai/openai-cookbook（.codex/skills/docs-editor/SKILL.md，commit 4daef60）。',
  },
};

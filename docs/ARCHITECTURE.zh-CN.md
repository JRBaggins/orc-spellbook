# 技术架构与实现详解

[English](ARCHITECTURE.md) · **简体中文** | [← 返回 README](../README.zh-CN.md)

本文档详细介绍 `orc-spellbook` 如何组织 552 条双语提示词词库、在本地离线完成评分与结构化改写、通过双语 BM25 实现秒级语义匹配、安全清洗并推送文本到 Orca 终端，以及在严格的设置与进程边界内隔离可选的只读 AI CLI 调用。

---

## 1. 整体架构与进程边界

Orca 将 Spellbook 运行在两个相互隔离的平面中：

- **宿主 Webview（`view/*`）**：渲染右侧边栏面板（`view/index.html`）与独立 `.spellbook` 标签页（`view/editor.html`，`frame: "isolated"`）。它没有文件系统和子进程权限，只能通过类型化 IPC 桥（`window.orca.plugin.request` / `window.orca.plugin.on`）与后台通信。
- **可信 Worker（`src/worker.mjs`）**：运行在独立的 Node.js 宿主机进程中，负责分区存储（`spellbook.*`）、本地词包读取、工作区与终端安全校验、Orca 设置同步，以及按需启用的只读 AI CLI 子进程管理。

```mermaid
flowchart TD
    subgraph UI["宿主 Webview（零外部依赖）"]
        APP["#app — 撰写台、词库与固定详情栏"]
        OVL["#overlay-root — 5 层 inert 弹窗/抽屉栈"]
        ENG["纯 ESM 引擎（评分改写 / 检索 / 灰字状态机 / Diff）"]
    end

    subgraph IPC["Orca Panel IPC（响应 < 880 KiB / 事件 < 240 KiB）"]
        REQ["spellbook.* 请求处理器"]
        EVT["spellbook.targetsChanged / settingsChanged"]
    end

    subgraph WORKER["可信 Worker（src/worker.mjs）"]
        SET["只读设置同步（settingsGen）"]
        STORE["分区存储与 5 阶段崩溃安全迁移"]
        PACK["外部词包加载器（<= 2 MiB）"]
        TERM["目标同步与终端清洗器"]
        AI["可选只读 AI CLI 运行器（Claude / Codex）"]
    end

    APP --> ENG
    APP --> OVL
    APP --> REQ
    EVT --> APP

    REQ --> SET
    REQ --> STORE
    REQ --> PACK
    REQ --> TERM
    REQ --> AI
```

### 模块映射表

| 层级 | 路径 | 职责说明 |
| --- | --- | --- |
| 入口 | `src/worker.mjs` | 注册 `spellbook.*` IPC 与 `spellbook.summary` 命令，守卫 `880 KiB` / `240 KiB` IPC 上限，同步 Orca 设置（`settingsGen`、`pendingBroadcastGen`），更新状态栏与执行存储迁移。 |
| 核心（纯 ESM） | `src/core/optimizer.mjs` | 6 维评分器、双语场景分类器（含中文写作 vs 工程头词判别）、`Tab` 灰字补全引擎、6 风格改写器与 Myers 行级 Diff（`MAX_DIFF_LINES = 400`）。 |
| 核心（纯 ESM） | `src/core/optimizer-i18n-zh.mjs` | 评分维度、起手句与 6 种改写风格的简体中文文案与模板。 |
| 核心（纯 ESM） | `src/core/matcher.mjs` | 双语（EN + zh-CN）BM25（`k1 = 1.2`、`b = 0.7`）+ 概念加权语义匹配器。 |
| 核心（纯 ESM） | `src/core/templates.mjs` | 安全的 `{{variable}}` 占位符提取、默认值填充与模板渲染。 |
| 核心（纯 ESM） | `src/core/terminal-paste.mjs` | 剥离 ANSI/OSC/CSI/C1 控制序列、阻止 bracketed paste 逃逸、未确认 Shell 拍平单行与 `4,096` 字符推送上限。 |
| 数据层 | `src/data/schema.mjs` | 严格 Schema 校验、ID 归一化（`<= 96` 字符、保留 `pack--` 与内置 ID 命名空间）及各类体积/数量上限。 |
| 数据层 | `src/data/catalog.mjs` / `catalog-i18n-zh.mjs` | 聚合 14 个英文与 14 个中文子模块，输出冻结且记忆化的 552 条双语记录（`CATALOG_VERSION = '2026.12.4'`）。 |
| 数据层 | `src/data/catalog/*.mjs` 与 `zh/*.mjs` | 各来源独立词库模块，附带固定 GitHub commit SHA 原文链接与出处标注。 |
| 宿主机 I/O | `src/node/custom-pack-loader.mjs` | 加载本地 JSON 词包（`customPackPath`，最大 `2 MiB`），严格校验 Schema 并透传 `readFailed` 错误状态。 |
| 宿主机 I/O | `src/node/ai-polish.mjs` | 严格按需执行的只读本地 `claude` / `codex` CLI 运行器，带最小环境变量白名单、隔离 `TMPDIR`、有界输出读取（`256 KiB`）与硬超时/中止清理。 |
| 宿主机 I/O | `src/node/clipboard.mjs` | 仅在 Webview 剪贴板 API 不可用时启用的原生剪贴板兜底模块。 |
| Webview | `view/app.js`、`view/index.html`、`view/editor.html` | 双模控制器（`data-mode="panel"` / `"tab"`），局部 DOM 补丁更新、中文输入法保护、弹窗栈管理与 60 条渐进渲染。 |
| Webview | `view/ghost-editor.js` | 行内灰字纯状态机：光标末尾判定、IME 组词拦截、`Tab` 采纳、`Alt+[/]` 切换、`Esc` 隐藏及 `{ before, after }` 安全撤销。 |
| Webview | `view/highlighter.js`、`view/format.js`、`view/i18n.js`、`view/styles.css` | 防 XSS 转义、XML/Lisp/变量/注释语法高亮、严格中英键对齐字典，以及无 CDN 的 Magpie 风格 WCAG AA 样式系统。 |

---

## 2. 552 条双语词库、Schema 上限与崩溃安全迁移

### 词库结构与边界限制
- 内置词库共 **552 条**（含 `3` 条零变量开箱模板），覆盖 `14` 个来源分组与 `custom` 用户组，以及 `7` 大场景。
- `getLocalizedCatalog()` 将 `src/data/catalog/zh/*.mjs` 叠加到英文基座上，冻结记录并做记忆化缓存。
- `src/data/schema.mjs` 强制执行以下上限：
  - 单条提示词正文：`MAX_PROMPT_LENGTH = 24,000` 字符
  - 归一化 ID：`[a-z0-9._-]+`，最长 `96` 字符；内置 ID 与 `pack--` 前缀为保留命名空间
  - 自定义提示词上限：`MAX_CUSTOM_PROMPTS = 500` 条
  - 单键存储上限：`MAX_STORAGE_VALUE_BYTES = 240 KiB`（低于 Orca 的 `256 KiB` 限制）
  - 应用内 IPC 导入上限：`MAX_IPC_IMPORT_BYTES = 56 KiB`（低于 Orca 的 `64 KiB` 请求入参限制）
  - 外部本地 JSON 词包上限：`MAX_CUSTOM_PACK_BYTES = 2 MiB`

### 5 阶段持久化日志迁移（防止 ID 冲突丢数据）
当内置词库升级新增的 ID 与用户既有自定义提示词撞名时，`src/worker.mjs` 通过持久化日志键 `spellbook.migrationPending` 分 5 阶段完成安全迁移：

1. **阶段 0（前置守卫）**：先拦截未映射的 `pendingDelete`，避免误删存量记录。
2. **阶段 1（写日志）**：将 `{ map: { oldId: newId }, deleteOld: [oldId], ... }` 写入 `spellbook.migrationPending`。
3. **阶段 2 & 2.5（暂存与校验）**：以新键 `spellbook.custom.<newId>` 写入重映射副本并核对 `targetId`，支持在任意中断点从合法暂存副本或合法旧记录恢复。
4. **阶段 3（更新索引与收藏/历史）**：原子更新 `spellbook.customIndex`、`spellbook.favorites` 与 `spellbook.recents`，并通过逐 ID 的 `remappedIds` 防止重试时把内置条目重复改名。
5. **阶段 4（清理收尾）**：删除旧键并清除日志键；任何读写异常均 fail-closed 并透传告警，阻止静默导出不完整词包。

---

## 3. 评分模型、场景分类、`Tab` 状态机、Myers Diff 与 BM25 检索

### 6 维提示词评分（`src/core/optimizer.mjs`）

| 维度 | 权重 | 检测要点 |
| --- | --- | --- |
| `goal`（目标） | `20` | 明确动词 + 具体交付物 |
| `context`（上下文） | `18` | 文件路径、反引号标识符、仓库/模块/报错词（线性 `FAST_PATH_RE` 与 `>= 120` 字符快路径） |
| `constraints`（边界约束） | `16` | 最小改动、非目标、安全限制、只读边界 |
| `verification`（验证证据） | `22` | 可执行测试/构建/Lint 命令、退出码或验收标准 |
| `structure`（结构分隔） | `12` | XML 标签、Lisp `(defun ...)`、Markdown 标题、代码块或 `>= 2` 条列表 |
| `alignment`（前置对齐） | `12` | 动手前复述范围、确认假设或先提问澄清 |

### 双语场景分类与中文写作边界守卫
- `detectScenario()` 优先识别人文 / Lisp-DSL 特征（`humanities-thinking`），并在检查代码评审词前先剔除 `weekly review` / `self-review` 等周期总结短语。
- 中文侧通过结构化头词分析 `analyzeZhWriting()` 处理复杂表达：
  - 先剥离括号附注，再同时按中文 `，` 和 ASCII `,` 分句；
  - 在匹配文档引导动词前先由 `ZH_ENGINEERING_HEAD_RE` 拦住以`工具`/`插件`/`服务`/`接口`/`脚本`结尾的工程需求；
  - 将裸字包名收窄为显式复合词（如 `npm 包`、`Python 包`、`依赖包`），杜绝`包括`/`包含`误触发，避免写作和人文提示词混入 Git worktree 工程指令。

### 灰字补全收敛与 Myers Diff
- `computeGhostSuggestions()` 一次输出最多 3 个变体（`极简验证` / `访谈对齐` / `结构化`），每条都对应至少一个缺失维度，保证连续按 `Tab` 严格提分并最终收敛到 `100`。
- `buildLineDiff()` 采用 Myers 最小差异算法（上限 `MAX_DIFF_LINES = 400`），准确处理重复行、重排与大段单行轮换。

### 双语 BM25 + 概念加权检索（`src/core/matcher.mjs`）
- 英文词做线性时间尾部标点剥离，中文切分字符二元组与短语；
- 使用 BM25（`k1 = 1.2`、`b = 0.7`）叠加中英文概念词权重加成，让 `flaky test`、`100x faster`、`李继刚 汉语新解` 等查询都能秒级命中。

---

## 4. 安全推送到输入框与目标同步

- **文本清洗（`src/core/terminal-paste.mjs`）**：
  - 移除 ANSI/OSC/CSI/C1 控制序列并中和 bracketed paste 逃逸标记（`\x1b[201~`）。
  - 终端与启动 Agent 的单次负载严格限制在 `MAX_TERMINAL_TEXT_CHARS = 4,096` 字符。
  - 仅在已确认的编码 Agent TUI 上启用 bracketed paste；未确认的普通 Shell 在 `enter: false` 时安全拍平为单行。
  - 仅当用户显式点击 **推送并发送** 时才传 `enter: true`。
- **并发与跨工作区防护（`src/worker.mjs`）**：
  - 在请求抵达时捕获 `workspaceEpoch` 并校验单调递增的 `targetRefreshSeq`，杜绝切换工作区后旧回调错发。
  - 对 `terminal.focus`、`terminal.sendText`、`agent.launch`、`terminal.create` 严格校验宿主错误包络（`ok !== true` 或非空 `error`）。
  - 写入前强制要求 `focusRes.focused === true`；当目标在 Agent 与普通 Shell 之间切换时要求重新确认选择。
  - 无 PTY 终端时（如 Orca 原生结构化对话）自动复制文本并提供绑定当前工作区的 **`+ 终端`** 快捷按钮。

---

## 5. 可选只读 AI CLI 沙箱与 Option A 单一数据源设置

### Option A 设置模型
- **Orca 插件设置**是唯一写入入口（面板不调用 `settings.set`，仅展示只读状态徽章）。
- `aiSuggestCli` 与 `aiPolishCli` **完全独立**且默认均为 `'off'`。
- 每次调用前实时执行 `settings.get` 并 fail-closed（读取异常或返回非法结构时直接返回 `settings_read_failed`，绝不依赖陈旧授权缓存）。
- 通过单调递增的 `settingsGen` 与 `pendingBroadcastGen` 拦截滞后 `bootstrap` 快照，并在旧回调命中签名去重时保留更新的延迟广播。

### 精简权限 CLI 隔离（`src/node/ai-polish.mjs`）
- **输入隔离**：在 `trim` 之前强制校验原始长度上限（联想 `4,000` 字符、润色 `12,000` 字符）；实时联想仅允许附带最多 4 个**内置**词库标题（前后端双重白名单），并通过 stdin 的 `UNTRUSTED_INPUT_JSON` 与静态系统提示词隔离。
- **Claude CLI 参数**：`--tools '' --strict-mcp-config --mcp-config '{"mcpServers":{}}' --setting-sources user --settings '{"disableAllHooks":true}' --disable-slash-commands --no-session-persistence`（若组织策略下发了企业级 Hooks，仍可能按策略执行）。
- **Codex CLI 参数**：`--ignore-user-config --ignore-rules --sandbox read-only --skip-git-repo-check --ephemeral --no-subagents --disable hooks --disable apps --disable browser_use --disable computer_use --disable multi_agent_v2 -c mcp_servers={}`（只读沙箱禁止写入，读取可见性取决于宿主机策略）。
- **环境变量最小白名单**：Claude 仅透传 `ANTHROPIC_*` / `CLAUDE_CONFIG_DIR`，Codex 仅透传 `OPENAI_*` / `CODEX_HOME`，严禁跨厂商串漏密钥。
- **生命周期与缓存**：独立隔离 `TMPDIR`、联想 `14s` / 润色 `30s` 超时、`256 KiB` 有界输出读取、新输入或 `settings.onDidChange` 触发单飞中止、按 `(cli, style, lang, builtInTitles, draft)` 键控的 `40` 条 LRU 缓存，且绝不做跨厂商静默回退。

---

## 6. IPC 预算、离线 UI 与自动化测试矩阵

### IPC 与分页完整性
- Worker 严格控制单次响应 `< 880 KiB`（低于 Orca `1 MiB` 上限）、推送事件 `< 240 KiB`（低于 `256 KiB` 上限）。
- `spellbook.listPromptsPage` 返回 SHA-256 `revision` 摘要，多页导出时检测并发变动并安全中止，防止生成残缺词包。

### 离线 Magpie 风格 UI（`view/*`）
- 零外部 CDN；铂金浅色（`#f4f4f6`）与炭灰深色（`#1a1a1e`）双主题色板在 `prefers-color-scheme: dark` 与显式 `data-theme="dark"` 下完全一致，对比度均达 WCAG AA `>= 4.5:1`。
- 5 层 `#overlay-root` 叠加栈（`drawer`、`pack`、`editor`、`palette`、`confirm`），支持背景 `inert`、`body.overlay-open` 锁滚动、焦点圈定、仅关顶层 `Esc` 与关闭后恢复焦点。
- `.ghost-backdrop` 与 `.ghost-input` 共享完全一致的字体、内边距、行高和 `scrollbar-gutter: stable`，确保灰字补全像素级对齐并完整保护中文输入法选词过程。
- 词库默认按每批 `60` 条渐进渲染，552+ 条数据滑动流畅无卡顿。

### 自动化验证（`npm test` — 81 个隔离单测）
- `tests/catalog-schema.test.mjs` — 552 条 Schema、ID 去重、推送长度上限、固定来源链接、变量对齐、英文模块规则与中文覆盖率。
- `tests/optimizer-and-matcher.test.mjs` — 24k 字符性能、人文 Lisp 分类、中文写作/工程边界回归、连续 `Tab` 收敛、Myers Diff 往返与 BM25 相关性。
- `tests/view-helpers.test.mjs` — XSS 转义、灰字状态机、中英 i18n 键对齐、WCAG AA 对比度检查、ARIA 属性与 `view/app.js` 纯英文校验。
- `tests/controller-regressions.test.mjs` — 基于 `tests/helpers/mini-dom.mjs` 的零依赖控制器测试：弹窗焦点、分页恢复、词包漂移、原生聊天兜底、设置同步与 AI pending 切换。
- `tests/worker-contract.test.mjs` — 存储错误包络、5 阶段迁移容灾、工作区/焦点守卫、`pendingBroadcastGen` 竞态、只读设置栅栏与 IPC 预算。
- `tests/ai-cli-lifecycle.test.mjs` — 子进程正常返回、超时、中止、输出/文件溢出、进程树清理与隔离 `TMPDIR` 回收。

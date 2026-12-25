# orc-spellbook（Spellbook）

[English](README.md) · **简体中文**

一个为 [Orca](https://orca.dev) 打造的本地优先**提示词图书馆、行内 `Tab` 灵感优化器与一键推送工作台**——帮你学到行业里真正好用的提示词写法，把随手一句想法改写成清晰指令，并安全送进你的编码 Agent 输入框。

![Spellbook 封面预览](assets/cover.webp)

> **脱敏说明：** 本文档中的所有截图均使用 **100% 合成演示环境**（`open-relay` 演示工作区与模拟终端），不包含任何真实账号、邮箱、本地路径或私人会话数据。

---

## 这是干嘛的？（通俗介绍）

用 **Claude Code** 或 **Codex** 写代码时，提示词写得好不好，结果往往天差地别。但真正好用的范式分散在官方文档、GitHub Cookbook、逆向分析和大佬推文里；每次自己从零写出结构清晰的指令也很费神。

**Spellbook** 直接把「灵感书架」和「写作台」装进了 Orca：

- **574 条双语精选提示词，即查即学**：收录 15 大来源（Anthropic 官方文档与 Cookbook、OpenAI 与 Codex 源码、Google Antigravity 2026 官方指南、Claude Code 内部机制、Fabric、Superpowers、Addy Osmani、Matt Pocock & Shumer、Poteto 土豆姐、Karpathy、Thariq、Tibo、Boris Cherny、李继刚、刘小排以及 X 社区精选），中英文完整对齐，每条都标清**适用场景 / 不适用场景 / 为什么有效**，并附带直达原文的链接。
- **边写边给 `Tab` 灰字补全**：随手写一句大白话，顶部实时打出 6 维要素分（`目标`、`上下文`、`边界约束`、`验证证据`、`结构分隔`、`前置对齐`），按 `Tab` 即可采纳补全，按 `Alt+]` 还能在 3 种风格间切换。
- **6 种大师风格一键改写 + 相关范式推荐**：自动生成 `Claude XML`、`OpenAI 结构化`、`Karpathy 外科手术`、`Poteto 证据流`、`Matt 访谈拷问`、`李继刚 Lisp` 六种改写版本（支持 **净版 / Diff** 对比），右侧同步匹配最相关的词库范式。
- **一键复制、安全推送或启动新 Agent**：把填好变量的提示词直接推送到正在等待输入的 Claude Code / Codex / 终端输入框（自动清理危险控制字符，防止多行粘贴误触执行）；在原生聊天界面下也会自动复制，直接 `⌘V` 粘贴即可。

---

## 界面预览

### 完整词库视图 & 深色 Diff 对比

| 词库与固定详情栏（浅色） | 撰写台 Myers Diff 对比（深色） |
| --- | --- |
| ![Spellbook 浅色完整词库视图，展示 552 条提示词与右侧变量详情栏](assets/screenshot-light.webp) | ![Spellbook 深色撰写台，展示红绿 Diff 视图与相关范式推荐](assets/screenshot-dark.webp) |

### 侧滑学习抽屉、命令面板 & 中文窄边栏

| 480px 学习抽屉（浅色）与 `⌘K` 检索（深色） | 420px 右侧边栏（简体中文，浅色与深色） |
| --- | --- |
| ![480px 浅色 Lisp 语法学习抽屉与深色命令面板搜索](assets/screenshot-drawer.webp) | ![420px 简体中文右侧边栏，展示浅色词库与深色撰写页行内补全](assets/screenshot-zh.webp) |

---

## 怎么使用？

### 1. 安装与打开
- **从源码本地加载（开发调试）**：
  ```bash
  orca plugin dev load .
  # 核对申请权限后，按提示附上 --approve <fingerprint> 确认授权
  ```
- 安装后可通过点击底部状态栏 **`Spellbook`**、执行命令 **`Spellbook: Toggle Right Sidebar`**，或新建 `.spellbook` 标签页（**`New Spellbook Studio`**）打开宽屏双栏视图。

### 2. 日常三步用法
1. **逛词库、看原理、填变量**：切到 **词库**，按场景或来源圆点筛选（或随时按 `Cmd/Ctrl+K` 全局检索），点开任意卡片查看 **适用场景 / 不适用场景 / 为什么有效**，填入 `{{variable}}` 占位符，点 **原文 ↗** 直达原始文档或帖子。
2. **随手写、按 `Tab`、看改写**：切到 **撰写**，输入一句自然语言需求，按 `Tab` 补全缺失要素（`Alt+]` / `Alt+[` 切变体、`Esc` 隐藏、`Ctrl/Cmd+Z` 撤销），在 **结构化改写** 里切换 6 种风格与 **净版 / Diff**，也能直接把右侧 **相关范式** 合入草稿。
3. **一键推送或开启新会话**：在顶部目标栏选定等待输入的终端（绿点），点击 **推送到输入框**（只写入不回车）、**复制**、**推送并发送**（显式回车）或 **启动 Agent**（直接带提示词新开 Claude Code / Codex 会话）。

### 3. 常用快捷键

| 快捷键 | 作用 |
| --- | --- |
| `Tab` | 采纳当前行内灰字补全（兼容中文输入法，选词时不误触发） |
| `Alt+]` / `Alt+[` | 在 3 个补全变体间来回切换 |
| `Esc` | 隐藏当前补全，或关闭最上层弹窗/抽屉 |
| `Ctrl/Cmd+Z` | 撤销刚采纳的 `Tab` 补全（未继续编辑时生效） |
| `Cmd/Ctrl+K` | 任意界面唤起命令面板快速搜索 |

### 4. 插件设置（`orca-plugin.json`）

| 设置项 | 默认值 | 可选值 | 说明 |
| --- | --- | --- | --- |
| `language` | `auto` | `auto`、`zh-CN`、`en` | 界面与词库语言（`auto` 跟随 Orca）。 |
| `theme` | `auto` | `auto`、`light`、`dark` | 配色主题（`auto` 跟随系统/Orca）。 |
| `defaultStyle` | `claude-xml` | 6 种改写风格 | 撰写页默认选中的改写框架。 |
| `pasteMode` | `auto` | `auto`、`bracketed`、`single-line` | 多行文本推送到终端的方式。 |
| `aiSuggestCli` | `off` | `off`、`claude`、`codex` | 独立开关：按需启用本地只读 CLI 生成实时 `Tab` AI 联想。 |
| `aiPolishCli` | `off` | `off`、`claude`、`codex` | 独立开关：仅在手动点击「AI 深度润色」时调用本地只读 CLI。 |
| `customPackPath` | `""` | 本地文件路径 | 自动合并到词库的本地 JSON 词包（最大 `2 MiB`）。 |

> **AI 隐私默认策略**：`aiSuggestCli` 和 `aiPolishCli` 彼此**完全独立且默认都是 `off`**。只要你不主动在 **Orca 设置 → Spellbook** 里开启，没有任何草稿会离开你的电脑，也不会启动任何 AI 子进程。

### 5. 持续扩展自己的提示词
1. **应用内新建/编辑（`+ 新建` / `编辑` / `复制编辑`）**：支持在 Orca 插件存储中保存最多 `500` 条自定义提示词。
2. **JSON 词包导入/导出（`词包`）**：支持分页防漂移导出，以及应用内导入（最大 `56 KiB`）。
3. **本地团队词包文件（`customPackPath`）**：指向本地 JSON 文件（如 `~/prompts/team-pack.json`，最大 `2 MiB`）即可持续合并更新。

---

## 它是怎么做到的？（通俗版）

整个插件就在 **你的电脑本地** 运行，核心只有 4 步：

1. **内置离线词库**：全部 574 条中英文提示词都以结构化模块直接随插件打包，浏览、搜索、填变量、复制完全离线秒开，不需要连任何后端服务器。
2. **本地即时评分与改写**：输入草稿时，纯前端/本地引擎立刻检查 6 项好提示词的常见要素（目标、上下文、约束、验证、结构、对齐），用中英文关键词 + 概念加权算法实时找出相关范式，并生成结构化改写与行级 Diff。
3. **可选的本地只读 AI 增强**：只有当你在 Orca 设置里显式把 `aiSuggestCli` 或 `aiPolishCli` 改为 `claude` 或 `codex` 时，才会调用本机已安装的 CLI，并且会关闭工具、Hooks 与 MCP，把用户输入隔离成纯数据，不做跨厂商悄悄降级。
4. **安全推送防误操作**：推送到终端前会清洗掉危险转义/控制字符、在未确认的普通 Shell 上把多行内容拍平成单行、核对工作区和窗口焦点避免发错标签页，并且只有你明确点击「推送并发送」才会附带回车。

### 用到的技术一览

| 组成 | 使用的技术 | 为什么这么选 |
| --- | --- | --- |
| 后台数据助手 | **Node.js（ES Modules）** | Orca 内置运行时、零额外安装、严格隔离本地存储与 CLI 调用权限。 |
| 插件界面 | **原生 HTML + CSS + JavaScript（ESM）** | 零框架零 CDN、秒开易审计，自带符合 WCAG AA 对比度的浅/深色主题。 |
| 检索与改写引擎 | **双语 BM25 + 6 维评分 + Myers Diff** | 离线秒级匹配中英文提示词，改写过程透明可解释，Diff 差异最小化。 |
| 可选 AI 增强 | **隔离只读 Claude / Codex CLI** | 默认关闭；精简工具/Hooks/MCP 与环境变量白名单，降低外发与误执行风险。 |
| 自动化验证 | **Node `node:test` + `orca plugin` CLI** | 81 个零依赖隔离单测，配合清单、打包体积与权限自动校验。 |

> 想了解完整架构图、崩溃恢复迁移协议、BM25 与评分权重、CLI 只读沙箱参数、IPC 字节预算及安全边界？
> 请查看专门的技术文档：**[技术架构与实现详解](docs/ARCHITECTURE.zh-CN.md)**（[English](docs/ARCHITECTURE.md)）。

---

## 精选词库总览（574 条 · 15 大来源 × 7 大场景）

**来源（15 个内置 + 自定义）：**
`anthropic-docs`（22）· `anthropic-cookbook`（96）· `openai-docs`（28）· `openai-cookbook`（96）· `antigravity-docs`（12）· `claude-code-internals`（32）· `addy-osmani`（27）· `matt`（32）· `poteto`（36）· `thought-leaders`（37）· `x-viral`（40）· `retro-reflection`（40）· `community-patterns`（44）· `li-jigang`（18）· `liu-xiaopai`（14）· `custom`（用户新建与导入词包）

**场景（7 类）：**
`plan-spec`（99）· `build-code`（69）· `debug-verify`（124）· `refactor-clean`（48）· `frontend-ui`（37）· `system-harness`（127）· `humanities-thinking`（70）

## 隐私与安全亮点

- **离线界面、零遥测**：不引入任何外部 CDN 资源，不收集埋点数据。
- **绝不静默调用 AI**：两个 AI CLI 开关默认关闭、彼此独立，且绝不把你的自定义或词包提示词标题转发给外部 CLI。
- **终端与 XSS 防护**：过滤 ANSI/OSC/CSI 控制序列、限制单次推送 `4,096` 字符、全量 HTML 转义，并用 `workspaceEpoch` 防止切换工作区后误发。

## 本地开发

```bash
npm test                     # 运行 81 个零依赖单测
orca plugin types . --json   # 刷新 Orca TypeScript 类型定义
orca plugin validate . --json
orca plugin check . --json
npm run preview              # 浏览器预览独立界面：http://localhost:8771/view/index.html
```

## 协议

MIT — 见 [LICENSE](./LICENSE)。

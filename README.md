# orc-spellbook (Spellbook)

**English** · [简体中文](README.zh-CN.md)

A local-first **Prompt Library, Inline `Tab` Optimizer & 1-Click Push Studio** for [Orca](https://orca.dev) — built to help you learn from battle-tested prompts, turn rough ideas into clear instructions, and send them straight into your coding agents.

![Spellbook Studio cover preview](assets/cover.webp)

> **Privacy note:** Every screenshot in this README uses **100% synthetic demo context** (`open-relay` workspace and mock terminals) — zero real accounts, emails, local paths, or private logs.

---

## What Is This? (In Plain English)

When you work with AI coding agents like **Claude Code** or **Codex**, the quality of your prompt makes a huge difference. Yet great prompts are scattered across official docs, GitHub cookbooks, reverse-engineered notes, and social posts — and writing a well-structured prompt from scratch takes effort every time.

**Spellbook** puts both a reference shelf and a writing desk right inside Orca:

- **574 curated prompts you can actually learn from** — gathered from 15 trusted sources (Anthropic, OpenAI, Codex, Google Antigravity 2026, Claude Code internals, Fabric, Superpowers, Addy Osmani, Matt Pocock & Shumer, Poteto, Karpathy, Thariq, Tibo, Boris Cherny, Li Jigang, Liu Xiaopai, and X syntheses) with full English and Simplified Chinese parity, **When to Use / Avoid When / Why It Works** notes, and direct links back to every original source.
- **Inline `Tab` ghost-text while you type** — start with one plain sentence, see a live 6-dimension quality meter (`Goal`, `Context`, `Constraints`, `Verify`, `Structure`, `Align`), press `Tab` to accept calm inline completions, and cycle between 3 variants (`Alt+]`).
- **Instant 6-style rewrite & semantic matching** — preview your draft rewritten as `Claude XML`, `OpenAI Structured`, `Karpathy Surgical`, `Poteto Evidence`, `Matt Grill-Me`, or `Li Jigang Lisp` (with Clean and Diff views), while matching library patterns appear automatically on the side.
- **1-click Copy, Push to Input, or Launch Agent** — send rendered prompts straight into your waiting Claude Code, Codex CLI, or shell terminal (with safe sanitization so multi-line text never triggers accidental commands), or auto-copy cleanly when working in native chat.

---

## Screenshots

### Full-Tab Library & Dark-Mode Diff View

| Library + Docked Inspector (Light) | Studio Compose + Myers Diff (Dark) |
| --- | --- |
| ![Spellbook full-tab Library in light mode with docked variable inspector](assets/screenshot-light.webp) | ![Spellbook dark-mode Studio showing Myers Diff view and Matching Patterns](assets/screenshot-dark.webp) |

### Learning Drawer, Command Palette & Compact Chinese Sidebar

| 480px Learning Drawer (Light) & `⌘K` Palette (Dark) | 420px Right Sidebar (Simplified Chinese, Light & Dark) |
| --- | --- |
| ![480px Lisp-DSL Learning Drawer in light mode and dark Command Palette](assets/screenshot-drawer.webp) | ![420px Simplified Chinese right sidebar showing Library and Compose in light and dark themes](assets/screenshot-zh.webp) |

---

## How to Use

### 1. Install & Open
- **From source (local development)**:
  ```bash
  orca plugin dev load .
  # Review requested capabilities, then re-run with the printed --approve fingerprint
  ```
- Open Spellbook anytime by clicking **Spellbook** in Orca's status bar, running **Spellbook: Toggle Right Sidebar**, or creating a new `.spellbook` tab (**New Spellbook Studio**) for the spacious 2-column layout.

### 2. Three Everyday Workflows
1. **Browse, learn & fill variables**: Open **Library**, filter by scenario or source dot (or press `Cmd/Ctrl+K` from anywhere), inspect **When to Use / Avoid When / Why It Works**, fill in `{{variable}}` slots, and click the source link (`↗`) to jump straight to the original doc or post.
2. **Draft with `Tab` & rewrite**: Open **Studio**, type a rough request in plain English or Chinese, press `Tab` to fill missing essentials (`Alt+]` / `Alt+[` to switch styles, `Esc` to dismiss, `Ctrl/Cmd+Z` to undo an unmodified accept), inspect the **Structured Rewrite** (`Clean | Diff`), and pull in ideas from **Matching Patterns**.
3. **Push safely or start a fresh agent**: Pick a target terminal in the top bar (green dot = waiting for input), then click **Push to Input** (inserts without submitting), **Copy**, **Push & Submit** (explicitly sends `Enter`), or **Launch Agent** to start a new Claude Code / Codex session seeded with your prompt.

### 3. Keyboard Shortcuts

| Shortcut | Action |
| --- | --- |
| `Tab` | Accept the current inline ghost-text suggestion (IME-safe) |
| `Alt+]` / `Alt+[` | Cycle through the 3 suggestion variants |
| `Esc` | Dismiss the current suggestion or close the topmost overlay |
| `Ctrl/Cmd+Z` | Undo the most recent `Tab` accept (if unmodified) |
| `Cmd/Ctrl+K` | Open Command Palette search anywhere |

### 4. Plugin Settings (`orca-plugin.json`)

| Key | Default | Values | Purpose |
| --- | --- | --- | --- |
| `language` | `auto` | `auto`, `zh-CN`, `en` | UI and catalog language (`auto` follows Orca's locale). |
| `theme` | `auto` | `auto`, `light`, `dark` | Color palette (`auto` follows system/Orca appearance). |
| `defaultStyle` | `claude-xml` | 6 rewrite styles | Default framework selected in **Studio**. |
| `pasteMode` | `auto` | `auto`, `bracketed`, `single-line` | Multi-line insertion mode for **Push to Input**. |
| `aiSuggestCli` | `off` | `off`, `claude`, `codex` | Independent opt-in local read-only CLI for live `Tab` AI suggestions. |
| `aiPolishCli` | `off` | `off`, `claude`, `codex` | Independent opt-in local read-only CLI for manual **AI Deep Polish** clicks. |
| `customPackPath` | `""` | file path | Local JSON prompt pack file (up to `2 MiB`) merged into your library. |

> **AI privacy default:** Both `aiSuggestCli` and `aiPolishCli` are **completely independent and default to `off`**. Zero drafts leave your machine or spawn CLI processes unless you explicitly turn one on in **Settings → Spellbook**.

### 5. Adding Your Own Prompts
1. **In-app editor (`+ New` / `Edit` / `Duplicate`)**: Save up to `500` custom prompts inside Orca's plugin storage.
2. **JSON Packs (`Packs`)**: Export custom prompts with drift-safe pagination, or import packs up to `56 KiB` in-app.
3. **Local team file (`customPackPath`)**: Point to a local JSON file (e.g., `~/prompts/team-pack.json`, up to `2 MiB`) for continuous updates.

<details>
<summary>Example Prompt Pack JSON</summary>

```json
{
  "schemaVersion": 1,
  "name": "Team Prompt Pack",
  "prompts": [
    {
      "id": "team-pr-review",
      "title": "Minimal Risk PR Review",
      "sourceId": "custom",
      "author": "Platform Team",
      "category": "debug-verify",
      "difficulty": "intermediate",
      "tags": ["review", "regression"],
      "summary": "Review diffs for behavior regressions, missing tests, and unnecessary bloat.",
      "whenToUse": "Before merging medium-to-large pull requests.",
      "avoidWhen": "Early brainstorming drafts with no runnable code yet.",
      "variables": [
        { "name": "scope", "label": "PR / branch scope", "placeholder": "main..feature/auth" }
      ],
      "anatomy": [
        { "label": "Evidence Gate", "explanation": "Requires line citations and concrete repro steps." }
      ],
      "prompt": "Review {{scope}} for correctness, edge cases, and test gaps. Cite file:line for every finding."
    }
  ]
}
```
</details>

---

## How It Works (Plain Language)

Spellbook runs **locally inside Orca** in 4 straightforward steps:

1. **Everything ships offline**: All 574 English + Simplified Chinese prompts live right inside the plugin as clean, structured modules — searching, learning, and copying work instantly with zero internet connection.
2. **Instant local coaching**: As you type, a lightweight script checks your draft against 6 practical prompt essentials (`Goal`, `Context`, `Constraints`, `Verify`, `Structure`, `Align`), ranks matching library patterns using keyword + concept scoring, and builds a clean rewrite plus line-by-line Diff.
3. **Optional local AI boost (strictly opt-in)**: Only if you explicitly switch `aiSuggestCli` or `aiPolishCli` from `off` to `claude` or `codex` in Orca Settings, Spellbook runs that local CLI in reduced-surface read-only mode (tools/hooks/MCP disabled, isolated input, no cross-provider fallback).
4. **Safe delivery into your terminal**: Before inserting text, Spellbook strips dangerous control/escape sequences, flattens multi-line prompts on unconfirmed shells, verifies workspace/focus identity so nothing goes to the wrong tab, and only presses `Enter` when you explicitly click **Push & Submit**.

### Tech Stack at a Glance

| Piece | Technology | Why We Chose It |
| --- | --- | --- |
| Background worker | **Node.js (ES Modules)** | Built into Orca, zero install steps, isolates file/CLI access behind strict worker boundaries. |
| Plugin UI | **Vanilla HTML, CSS & JavaScript (ESM)** | Zero external frameworks or CDNs, instant startup, easy to audit, WCAG AA Light/Dark palettes. |
| Search & rewrite | **Bilingual BM25 + 6-dimension rubric + Myers Diff** | Instant offline EN/zh-CN matching, transparent prompt scoring, and exact minimal line diffs. |
| Optional AI mode | **Isolated read-only Claude / Codex CLI** | Off by default; runs with reduced tools/hooks/MCP and minimal per-provider env allowlists. |
| Verification | **Node `node:test` + `orca plugin` CLI** | 81 zero-dependency hermetic tests plus manifest, bundle, and capability checks. |

> Want the full architecture diagram, storage migration protocol, BM25 & scoring math, CLI sandbox flags, IPC size budgets, and security invariants?
> Read the dedicated technical doc: **[Technical Architecture & Implementation Details](docs/ARCHITECTURE.md)** ([简体中文](docs/ARCHITECTURE.zh-CN.md)).

---

## Curated Library Overview (574 Prompts · 15 Sources × 7 Scenarios)

**Sources (15 built-in + Custom):**
`anthropic-docs` (22) · `anthropic-cookbook` (96) · `openai-docs` (28) · `openai-cookbook` (96) · `antigravity-docs` (12) · `claude-code-internals` (32) · `addy-osmani` (27) · `matt` (32) · `poteto` (36) · `thought-leaders` (37) · `x-viral` (40) · `retro-reflection` (40) · `community-patterns` (44) · `li-jigang` (18) · `liu-xiaopai` (14) · `custom` (user-authored & imported packs)

**Scenarios (7):**
`plan-spec` (99) · `build-code` (69) · `debug-verify` (124) · `refactor-clean` (48) · `frontend-ui` (37) · `system-harness` (127) · `humanities-thinking` (70)

## Privacy & Security Highlights

- **Offline UI, zero telemetry**: No analytics, no external CDN fetches, no tracking cookies.
- **No silent AI calls**: Both AI CLI settings default to `off`, use independent opt-ins, and never leak custom/pack prompt titles to external CLIs.
- **Terminal & XSS safety**: Control/OSC/CSI stripping, `4,096`-char push cap, strict HTML escaping, and `workspaceEpoch` stale-target protection.

## Development

```bash
npm test                     # 81 hermetic node:test checks
orca plugin types . --json   # Refresh Orca TypeScript declarations
orca plugin validate . --json
orca plugin check . --json
npm run preview              # Preview standalone UI at http://localhost:8771/view/index.html
```

## License

MIT — see [LICENSE](./LICENSE).

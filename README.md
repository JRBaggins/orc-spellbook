# Prompt Atlas (`orc-prompt-atlas`)

**Prompt Atlas** is a local-first Orca plugin for learning, organizing, composing, and pushing battle-tested prompts directly into coding agents and terminals.

It ships with **552 curated prompts** across **14 source groups** and **7 scenarios** (combining direct documentation and pinned GitHub repository adaptations from Anthropic cookbooks/courses/official plugins, OpenAI cookbooks/skills, Codex, Fabric, Superpowers, clearly labeled third-party reverse-engineered references, retrospectives, and community syntheses including X shares from Poteto, Karpathy, Thariq, Tibo, Matt, and Addy, with full English and Simplified Chinese parity), an **opt-in live AI inline `Tab` ghost-text optimizer** (defaults to `off` with instant local suggestions and zero network calls until enabled), **semantic pattern matching**, a **6-style deterministic rewriter**, **continuous prompt pack updates**, and a **quiet, macOS-craft Magpie-inspired UI** that works seamlessly in both the 420px right sidebar panel and a full-tab `.promptatlas` studio.

---

## Key Features

### 1. Curated 552-Prompt Library (14 Sources × 7 Scenarios)

Built-in prompts combine direct adaptations from official docs and open repositories (with pinned commit SHA links where upstream `main`/`master` paths move), clearly labeled third-party reverse-engineered references (such as `asgeirtj/system_prompts_leaks`), and curated community syntheses. Most prompts include `{{variable}}` slots (3 are ready-to-use zero-variable templates), annotated with **When to Use / Avoid When / Why It Works / Source & Attribution** notes and direct jump links, kept strictly under Orca's `4,096`-character push ceiling, and maintained in full EN/zh-CN parity (`src/data/catalog/*.mjs` + `src/data/catalog/zh/*.mjs`).

**Source Groups (14 built-in + Custom):**
- **Claude Code Docs & Skills** (`anthropic-docs`, 22) — Official Anthropic prompting guides and `anthropics/skills` repository workflows.
- **Claude Cookbooks, Courses & Plugins** (`anthropic-cookbook`, 96) — Adaptations from `anthropics/claude-cookbooks` (`6456e20168`), `anthropics/courses` (`f4dbb137d7`), `anthropics/prompt-eng-interactive-tutorial` (`277b2b93f2`), `anthropics/claude-quickstarts` (`9089c6a3c9`), `anthropics/claude-code` (`efbf289785`), and `anthropics/claude-plugins-official` (`c9308d8f85`).
- **OpenAI & Codex Source** (`openai-docs`, 28) — OpenAI prompting adaptations (including a community 3-strike guardrail adaptation) and Codex CLI Rust repository templates pinned to commit `c38b2e9ba6`.
- **OpenAI Cookbook & Skills** (`openai-cookbook`, 96) — Adaptations from `openai/openai-cookbook` (`4daef60675` — GPT-5/4.1/o-series prompting guides, evals, Agents SDK, Codex workflows) and `openai/skills` (`49f948faa9`).
- **CC Internals & Claude Design** (`claude-code-internals`, 32) — Adaptations of Claude Code source prompts (including `/insights` facet extraction, chunk summary, narrative synthesis, 9-section compaction, Auto-Dream, bundled skills, built-in agents) and third-party reverse-engineered Claude Design specs (`asgeirtj/system_prompts_leaks`).
- **Addy Osmani (`@addyosmani`)** (`addy-osmani`, 27) — Production engineering skills, anti-rationalization tables, loop engineering from `addyosmani/agent-skills`, and X shares on comprehension debt, risk-tiered PR triage, and verification-first prompting.
- **Matt Pocock & Shumer** (`matt`, 32) — Full workflow skills from `mattpocock/skills` (including `/grill-with-docs` and AFK/Ralph loop) plus Matt Shumer `unslop`, `autonomous-researcher`, `Claude-of-Duty`, and reflection/first-principles X patterns.
- **Poteto (`@poteto`)** (`poteto`, 36) — Lauren Tan's workflows and core principles from `backnotprop/pstack`, `poteto/noodle`, and her viral "be a little delusional" X prompts (`100x faster`, `delete half`, `property tests`, `prove invariants`, cross-model red-team).
- **Tibo · Karpathy · Thariq** (`thought-leaders`, 27) — Playbooks and X shares from Tibo Sottiaux (bounded parallel subagents, persistent autonomous mode, cache layout), Andrej Karpathy (4 pillars, autoresearch, LLM Wiki, voice-ramble distill, deep reading, microgpt essence), and Thariq Shihipar (`AskUserQuestion` interview, `implementation-notes.html`, action-space audit, verify loop).
- **X / Community Viral** (`x-viral`, 40) — Battle-tested reasoning, writing, product, research, debugging, SQL forensics, threat-modeling, and architecture critique prompts widely shared on X.
- **Retrospectives & Reflection** (`retro-reflection`, 40) — Daily/weekly/monthly/quarterly/project/SRE postmortems, `danielmiessler/Fabric` (`6a95da89f3`) reflection patterns, and `obra/superpowers` (`522986dabe`) session-diagnosis audits.
- **Fabric & Superpowers** (`community-patterns`, 44) — Open-source engineering, spec, review, debugging, and analysis workflows adapted from `obra/superpowers` (`522986dabe`) and `danielmiessler/Fabric` (`6a95da89f3`).
- **Li Jigang (Lisp DSL)** (`li-jigang`, 18) — Complete Lisp-DSL humanities prompt suite distilled from `lijigang/write-prompt`.
- **Liu Xiaopai (Idea-To-Business)** (`liu-xiaopai`, 14) — Five patterns grounded in `raphael-starterkit-v1` (starter rules, Creem webhook billing, landing copy, auth smoke, subscription tiers) plus nine community syntheses of publicly shared Idea-To-Business and parallel Claude Code workflows.
- **Custom & Imported** (`custom`) — User-authored prompts and external JSON prompt packs.

**Scenarios (7):**
`plan-spec` · `build-code` · `debug-verify` · `refactor-clean` · `frontend-ui` · `system-harness` · `humanities-thinking`

### 2. Inline `Tab` Ghost-Text Composer & 6-Dimension Scorer

- **Zero-latency local suggestions**: As you type inside **Compose**, Prompt Atlas scores your draft across 6 dimensions (`Goal`, `Context`, `Constraints`, `Verify`, `Structure`, `Align`) and renders muted inline ghost-text completions.
- **Keyboard workflow (IME-safe)**:
  - `Tab` — accept the current ghost-text suggestion (supports undo via `Ctrl/Cmd+Z` when unmodified).
  - `Alt+]` / `Alt+[` — cycle through 3 distinct variants (`Surgical`, `Interview`, `Structured`).
  - `Esc` — dismiss the current suggestion.
  - `Cmd/Ctrl+K` — open the command palette anywhere (preserves unsaved editor overlays underneath).
- **6 Deterministic Rewrite Styles** with Clean & Diff views:
  1. `claude-xml` — XML-tagged goal/context/constraints/verify structure
  2. `openai-structured` — Structured markdown sections with alignment & output gates
  3. `karpathy-surgical` — Minimal-diff, root-cause-only engineering framing
  4. `poteto-evidence` — Evidence-first verification and terse reporting
  5. `matt-grill` — Spec alignment interview before editing code (with dedicated humanities variant)
  6. `lijigang-lisp` — Lisp-DSL structural framing for concept exploration & humanities writing

### 3. Semantic Pattern Matching

A bilingual BM25 + concept-boost matcher (`src/core/matcher.mjs`) surfaces matching library prompts in real time while you draft, with one-click **Inspect**, **Use in Draft**, or **Push to Input**.

### 4. Direct Copy, Push to Input, Push & Submit, and Launch Agent

- **Target Selector** shows live agents and terminals in the active workspace with safe status dots and workspace labels sized cleanly for typical repository names (with ellipsis fallback for unusually long names). When no PTY terminal is open (e.g., Orca native structured chat, which Host API 1.10 does not expose for direct composer typing), Push auto-copies the prompt for instant `⌘V` and offers a 1-click `+ Terminal` action.
- **Copy** copies rendered prompts via native clipboard with safe fallback.
- **Push to Input** inserts sanitized prompts without auto-submitting (uses bracketed paste only on confirmed coding-agent TUIs; flattens safely to a single line on unconfirmed shells). When no terminal is open, it copies cleanly with clear guidance.
- **Push & Submit** strictly sends `enter: true` only when explicitly clicked.
- **Launch Agent** opens a new Claude Code or Codex CLI agent session seeded with the active prompt (enforcing Orca's 4,096-character limit).

### 5. Opt-In Read-Only AI Ghost-Text & AI Deep Polish

Live Tab suggestions (`aiSuggestCli`) and manual Deep Polish (`aiPolishCli`) are **strictly independent settings that both default to `off`** — neither inherits the other, and zero drafts leave the machine or spawn CLI subprocesses until you explicitly opt in (so upgrading users who previously set `aiPolishCli` for manual Deep Polish are **never** silently opted into automatic live suggestions, and enabling `aiSuggestCli` never authorizes Deep Polish). When you opt in via the Studio selector / 1-click pill (`aiSuggestCli`) or **Settings → Prompt Atlas** (`aiSuggestCli` or `aiPolishCli`), Prompt Atlas sends your draft (and up to 4 **built-in** catalog pattern titles for ghost suggestions — strictly allowlisted on both UI and worker sides so custom or external pack titles are never forwarded) to the explicitly selected local CLI with no cross-provider fallback:
- strict style allowlist and explicit persona/greeting override so user memory style rules never bleed into raw prompt outputs;
- static suggestion system prompt with draft and built-in titles isolated under `UNTRUSTED_INPUT_JSON` on stdin;
- reduced-surface CLI flags: Claude runs with `--tools '' --strict-mcp-config --mcp-config '{"mcpServers":{}}' --setting-sources user --settings '{"disableAllHooks":true}' --disable-slash-commands --no-session-persistence` (note: organization-managed hooks can still execute if configured at the enterprise level); Codex runs with `--ignore-user-config --ignore-rules --sandbox read-only --skip-git-repo-check --ephemeral --no-subagents --disable hooks --disable apps --disable browser_use --disable computer_use --disable multi_agent_v2 -c mcp_servers={}` (read-only sandbox prevents writes, though OS read access depends on host sandbox policy);
- minimal per-CLI environment allowlist (`OPENAI_*` / `CODEX_HOME` for Codex, `ANTHROPIC_*` / `CLAUDE_CONFIG_DIR` for Claude; never cross-leaking provider keys or reading credential files);
- fail-closed worker-side live `settings.get` reads (strict plain-object validation; failed or malformed reads return `settings_read_failed` rather than authorizing AI on stale consent), `settings.onDidChange` cross-panel sync and abort on change, monotonic `settingsGen` propagated across bootstrap/events/IPC to reject late snapshots, serialized UI mode updates (blocking live sends while an opt-out write is in flight), and `expectedCli` verification on every AI IPC request;
- single-flight abort + LRU cache (keyed by CLI, style, lang, built-in titles, and draft; bypassed on manual Refresh), shared absolute deadlines across retries, local suggestions cleared and `Tab` acceptance blocked while `AI thinking…` is active (including across Library ↔ Studio switches), local fallback restored on error/offline, and honest `AI` vs `Local` badges;
- raw character-length caps enforced before trimming (`4,000` for suggestions, `12,000` for Deep Polish).

### 6. Dual-Mode Offline UI (Panel + Full-Tab Studio)

- **Right Sidebar Panel (`atlas`)**: Compact 420px layout with single-line scrollable filter rails, unified hairline-divided prompt list, and slide-over learning drawer.
- **Full-Tab Custom Editor (`atlas-tab`, `.promptatlas`)**: Isolated iframe studio with optically centered topbar switcher, 2-column compose + matching-patterns layout, and docked inspector.
- **Quiet macOS Craft Aesthetic**: Platinum light (`#f4f4f6`) and calm charcoal dark (`#1a1a1e`) palettes, WCAG AA `>= 4.5:1` contrast, 6px semantic source indicator dots, tactile keycaps, thin scrollbars, and **zero external CDN dependencies** (offline UI; optional provider-backed AI features run only when explicitly opted into `claude` or `codex`).

---

## Continuous Prompt Updates

Prompts can be expanded in three ways:

1. **In-App Editor (`+ New` / `Edit` / `Duplicate`)**: Create, edit, and delete custom prompts stored in Orca's partitioned plugin storage (up to `500` custom prompts; `240 KiB` per storage value).
2. **JSON Pack Import / Export (`Packs`)**: Export all custom prompts with multi-page SHA-256 revision drift protection, or import JSON packs up to `56 KiB` via Orca panel IPC.
3. **External Local Pack File (`customPackPath` setting)**: Point `customPackPath` (e.g., `~/prompts/team-pack.json`) to a local JSON file up to `2 MiB` to merge team prompts automatically.

### Prompt Pack JSON Schema (Example)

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

**Schema Limits (`src/data/schema.mjs`):**
- Max prompt body: `24,000` characters
- Max prompt ID: `96` characters (normalized `[a-z0-9._-]+`; built-in IDs and `pack--` prefix are reserved)
- Max external filesystem pack: `2 MiB` (`MAX_CUSTOM_PACK_BYTES`)
- Max in-app IPC import: `56 KiB` (`MAX_IPC_IMPORT_BYTES`)
- Max custom prompts stored: `500` (`MAX_CUSTOM_PROMPTS`)
- Max terminal/launch payload: `4,096` characters (`MAX_TERMINAL_TEXT_CHARS`)

---

## Settings (`orca-plugin.json`)

| Key | Default | Values | Description |
| --- | --- | --- | --- |
| `language` | `auto` | `auto`, `zh-CN`, `en` | UI and catalog language (`auto` follows Orca locale) |
| `theme` | `auto` | `auto`, `light`, `dark` | Color palette (`auto` follows system/Orca theme) |
| `defaultStyle` | `claude-xml` | `claude-xml`, `openai-structured`, `karpathy-surgical`, `poteto-evidence`, `matt-grill`, `lijigang-lisp` | Default rewrite framework in Studio |
| `pasteMode` | `auto` | `auto`, `bracketed`, `single-line` | Multi-line insertion mode for Push to Input |
| `aiPolishCli` | `off` | `off`, `claude`, `codex` | Opt-in local read-only AI CLI invoked only on manual AI Deep Polish click (no cross-provider fallback) |
| `aiSuggestCli` | `off` | `off`, `claude`, `codex` | Separate opt-in local read-only AI CLI for automatic live Tab suggestions while typing (no cross-provider fallback) |
| `customPackPath` | `""` | file path | Local JSON prompt pack merged into library |

---

## Capabilities & Security Model

Requested capabilities in `orca-plugin.json`:
- `workspace:read` / `workspace:write` — Detect workspace context and save `.promptatlas` / exported JSON files
- `agent:read` — List live coding agents and terminals in the active workspace
- `terminal:send` — Push sanitized prompts to selected inputs (strict `enter === true` for submission)
- `agent:launch` — Launch a new agent seeded with the active prompt
- `storage:own` — Persist partitioned custom prompts, favorites, and usage counters
- `settings:own` — Read and update plugin configuration (including explicit `aiPolishCli` opt-in/opt-out)

Hardening invariants:
- `workspaceEpoch` + monotonic `targetRefreshSeq` prevent stale cross-workspace pushes.
- `sanitizeTerminalText` strips ANSI/OSC/CSI/C1 control sequences, tabs, and bracketed-paste breakouts.
- Strict HTML escaping (`esc`) and safe syntax highlighting neutralize XSS inside sandboxed frames.
- `trusted-worker` executes local Node modules only; zero remote telemetry, zero external CDN fetches.

---

## Development & Orca CLI Commands

```bash
# Run unit tests (Node built-in test runner, zero dependencies)
npm test

# Generate Orca plugin type definitions
orca plugin types . --json

# Validate manifest and check bundle integrity
orca plugin validate . --json
orca plugin check . --json

# Inspect requested capabilities before loading
orca plugin inspect . --json

# Load into Orca for local development (review capabilities before approving)
orca plugin dev load .
```

To preview the standalone view locally in a browser:

```bash
npm run preview
# Open http://localhost:8771/view/index.html or http://localhost:8771/view/editor.html
```

---

## Project Layout

```text
orc-prompt-atlas/
├── assets/icon.png               # 256x256 Open Atlas Folio macOS squircle icon
├── orca-plugin.json              # Orca manifest v2 (panel + .promptatlas custom editor)
├── package.json
├── templates/studio.promptatlas  # Template for new Studio tab documents
├── src/
│   ├── worker.mjs                # Trusted worker entrypoint & IPC handlers
│   ├── core/                     # Optimizer, matcher, templates, terminal sanitizer
│   ├── data/                     # Schema, aggregators, 552-prompt modular catalog (catalog/*.mjs + catalog/zh/*.mjs)
│   └── node/                     # Custom pack loader, clipboard, optional AI polish CLI
├── view/                         # Zero-dependency offline HTML/CSS/JS frontend
└── tests/                        # Pure node:test unit & worker-contract suites
```

## License

MIT — see [LICENSE](./LICENSE).

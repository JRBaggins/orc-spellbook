# Technical Architecture & Implementation Details

**English** · [简体中文](ARCHITECTURE.zh-CN.md) | [← Back to README](../README.md)

This document explains how `orc-spellbook` organizes its 574-prompt bilingual catalog, scores and rewrites drafts offline, searches semantically with bilingual BM25, pushes sanitized prompts safely into Orca terminals, and isolates optional read-only AI CLI invocations under strict settings and IPC boundaries.

---

## 1. High-Level Architecture & Process Boundary

Orca runs Spellbook across two isolated execution surfaces:

- **Host Webview (`view/*`)**: Renders the compact right-sidebar panel (`view/index.html`) and the full-tab `.spellbook` custom editor (`view/editor.html`, `frame: "isolated"`). It has zero filesystem or subprocess access and talks to the worker solely through Orca's typed IPC bridge (`window.orca.plugin.request` / `window.orca.plugin.on`).
- **Trusted Worker (`src/worker.mjs`)**: Runs in a separate Node.js host process managing partitioned plugin storage (`spellbook.*`), local JSON pack loading, workspace/terminal safety checks, Orca Settings synchronization, and strictly opt-in read-only AI CLI subprocesses.

```mermaid
flowchart TD
    subgraph UI["Host Webview (Zero External Dependencies)"]
        APP["#app — Studio, Library & Docked Inspector"]
        OVL["#overlay-root — 5-Layer Inert Overlay Stack"]
        ENG["Pure ESM Engines (Optimizer / Matcher / Ghost / Diff)"]
    end

    subgraph IPC["Orca Panel IPC (< 880 KiB resp / < 240 KiB event)"]
        REQ["spellbook.* request handlers"]
        EVT["spellbook.targetsChanged / settingsChanged"]
    end

    subgraph WORKER["Trusted Worker (src/worker.mjs)"]
        SET["Read-Only Settings Sync (settingsGen)"]
        STORE["Partitioned Storage & 5-Phase Migration"]
        PACK["External Pack Loader (<= 2 MiB)"]
        TERM["Target Sync & Terminal Sanitizer"]
        AI["Opt-In AI CLI Runner (Claude / Codex)"]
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

### Module Map

| Layer | Path | Responsibility |
| --- | --- | --- |
| Entry | `src/worker.mjs` | Registers `spellbook.*` IPC handlers and `spellbook.summary`, enforces `880 KiB` / `240 KiB` IPC caps, syncs Orca Settings (`settingsGen`, `pendingBroadcastGen`), manages status bar and storage migration. |
| Core (pure ESM) | `src/core/optimizer.mjs` | 6-dimension rubric scorer, bilingual scenario classifier (including head-final Chinese writing vs engineering guard), Tab ghost-text completion engine, 6-style rewriter, and Myers line diff (`MAX_DIFF_LINES = 400`). |
| Core (pure ESM) | `src/core/optimizer-i18n-zh.mjs` | Simplified Chinese copy and scenario templates for the scorer, ghost starters, and 6 rewrite styles. |
| Core (pure ESM) | `src/core/matcher.mjs` | Bilingual (EN + zh-CN) BM25 (`k1 = 1.2`, `b = 0.7`) + concept-boost semantic prompt matcher. |
| Core (pure ESM) | `src/core/templates.mjs` | Safe `{{variable}}` placeholder extraction, default filling, and rendered-prompt assembly. |
| Core (pure ESM) | `src/core/terminal-paste.mjs` | Control/ANSI/OSC/CSI/C1 sanitization, bracketed-paste breakout prevention, unconfirmed-shell flattening, and `4,096`-char terminal payload cap. |
| Data | `src/data/schema.mjs` | Strict schema validation, ID normalization (`<= 96` chars, `pack--` & built-in collision guards), and storage/import caps. |
| Data | `src/data/catalog.mjs` / `catalog-i18n-zh.mjs` | Aggregates 15 EN + 15 ZH source groups into 574 frozen, memoized bilingual records (`CATALOG_VERSION = '2026.12.5'`). |
| Data | `src/data/catalog/*.mjs` & `zh/*.mjs` | Individual curated prompt modules with pinned upstream GitHub commit SHAs and attribution links. |
| Host I/O | `src/node/custom-pack-loader.mjs` | Reads optional local JSON prompt packs (`customPackPath`, up to `2 MiB`) with schema validation and explicit `readFailed` propagation. |
| Host I/O | `src/node/ai-polish.mjs` | Runs strictly opt-in, read-only local `claude` or `codex` CLI subprocesses with minimal env allowlists, isolated `TMPDIR`, bounded stdout/file reads (`256 KiB`), and hard abort/timeout cleanup. |
| Host I/O | `src/node/clipboard.mjs` | Native clipboard fallback helper invoked only when the webview clipboard API is unavailable. |
| Webview | `view/app.js`, `view/index.html`, `view/editor.html` | Dual-mode controller (`data-mode="panel"` / `"tab"`) with targeted DOM patching, IME guards, overlay stack, and progressive 60-item rendering. |
| Webview | `view/ghost-editor.js` | Pure state machine for ghost-text acceptance, caret-at-end gating, IME composition blocking, cycling (`Alt+[/]`), dismissal (`Esc`), and safe `{ before, after }` undo. |
| Webview | `view/highlighter.js`, `view/format.js`, `view/i18n.js`, `view/styles.css` | XSS-safe HTML escaping, syntax highlighter (XML / Lisp / `{{vars}}` / comments / code), strict EN/zh-CN key-parity dictionaries, and offline Magpie-inspired WCAG AA tokens. |

---

## 2. 574-Prompt Bilingual Catalog, Schema & Crash-Safe Migration

### Catalog Structure & Limits
- Built-in prompts (`574` total; `3` zero-variable templates) live across `15` source groups (`anthropic-docs`, `anthropic-cookbook`, `openai-docs`, `openai-cookbook`, `antigravity-docs`, `claude-code-internals`, `addy-osmani`, `matt`, `poteto`, `thought-leaders`, `x-viral`, `retro-reflection`, `community-patterns`, `li-jigang`, `liu-xiaopai`) plus `custom`, mapped across `7` scenarios (`plan-spec`, `build-code`, `debug-verify`, `refactor-clean`, `frontend-ui`, `system-harness`, `humanities-thinking`).
- `getLocalizedCatalog()` overlays Simplified Chinese metadata from `src/data/catalog/zh/*.mjs` onto the English base, freezes records, and memoizes results.
- Schema invariants enforced by `src/data/schema.mjs`:
  - `MAX_PROMPT_LENGTH = 24_000` characters per prompt body
  - Normalized prompt IDs: `[a-z0-9._-]+`, max `96` chars; built-in IDs and the `pack--` namespace are reserved
  - `MAX_CUSTOM_PROMPTS = 500` stored custom records
  - `MAX_STORAGE_VALUE_BYTES = 240 KiB` (strictly below Orca's `256 KiB` per-key storage ceiling)
  - `MAX_IPC_IMPORT_BYTES = 56 KiB` (strictly below Orca's `64 KiB` panel request input cap)
  - `MAX_CUSTOM_PACK_BYTES = 2 MiB` for external filesystem JSON packs (`customPackPath`)

### 5-Phase Durable-Journal Custom ID Migration
When a catalog upgrade introduces a new built-in ID that collides with an existing user-authored custom prompt, `src/worker.mjs` migrates the custom record safely using a durable journal (`spellbook.migrationPending`) so crashes or transient storage faults never lose data or double-remap favorites/recents:

1. **Phase 0 (Guard)**: Rejects any unmapped `pendingDelete` entry before touching live keys.
2. **Phase 1 (Journal)**: Persists `{ map: { oldId: newId }, deleteOld: [oldId], ... }` into `spellbook.migrationPending`.
3. **Phase 2 & 2.5 (Stage & Verify)**: Writes the remapped custom body under `spellbook.custom.<newId>`, verifies the staged record matches `targetId`, and handles interrupted recovery from either a valid staged copy or a valid legacy copy.
4. **Phase 3 (Re-index & Remap)**: Atomically updates `spellbook.customIndex`, `spellbook.favorites`, and `spellbook.recents` using per-ID `remappedIds` tracking so repeated retries never double-remap built-in items.
5. **Phase 4 (Cleanup)**: Removes legacy `spellbook.custom.<oldId>` keys and clears `spellbook.migrationPending`. Any read/write fault fails closed and surfaces an honest warning instead of allowing silent incomplete exports.

---

## 3. Scoring, Scenario Classifier, Inline Tab Engine, Myers Diff & BM25 Matcher

### 6-Dimension Rubric (`src/core/optimizer.mjs`)
Every draft is scored `0–100` across 6 weighted dimensions:

| Dimension | Weight | What It Detects |
| --- | --- | --- |
| `goal` | `20` | Clear action verb + concrete deliverable |
| `context` | `18` | File paths, backtick identifiers, repo/module/error terms (with linear-time `FAST_PATH_RE` and `>= 120`-char shortcut) |
| `constraints` | `16` | Minimal diff, non-goals, safety limits, read-only boundaries |
| `verification` | `22` | Executable test/build/lint commands, exit codes, acceptance criteria |
| `structure` | `12` | XML tags, Lisp `(defun ...)`, Markdown headings, fenced blocks, or `>= 2` list items |
| `alignment` | `12` | Confirming assumptions, restating scope, or interviewing before editing |

### Bilingual Scenario Classifier & Writing Guard
- `detectScenario()` prioritizes explicit humanities / Lisp-DSL cues (`humanities-thinking`) before engineering checks, strips periodic review phrases (`weekly review`, `self-review`) before checking code review keywords, and runs a structural head-final analyzer (`analyzeZhWriting`) on Chinese drafts:
  - Strips parenthetical notes before splitting clauses on both Chinese `，` and ASCII `,`.
  - Rejects engineering artifact head nouns (such as tool, plugin, service, API, or script) before matching document-lead verbs so requests like "write an email analysis tool" stay engineering while "write an email notifying a customer about shipping time" stay writing.
  - Requires explicit package compound modifiers so ordinary inclusion verbs ("including" / "containing" in Chinese) never trigger engineering classification, and avoids leaking Git worktree boilerplate into writing or humanities rewrites across all 6 styles.

### Ghost-Text `Tab` Convergence & Myers Line Diff
- `computeGhostSuggestions()` emits up to 3 variants (`Surgical`, `Interview`, `Structured`). Each emitted suffix satisfies at least one missing rubric dimension, so repeated `Tab` presses strictly raise the score and converge cleanly to `100`.
- `buildLineDiff()` computes minimal line-level diffs using the Myers algorithm capped at `MAX_DIFF_LINES = 400`, handling duplicated/reordered lines and large single-line rotations cleanly without losing accuracy.

### Bilingual BM25 + Concept-Boost Matcher (`src/core/matcher.mjs`)
- Tokenizes ASCII words (linear-time trailing punctuation stripping) alongside CJK character bigrams/phrases.
- Scores documents using BM25 (`k1 = 1.2`, `b = 0.7`) plus targeted concept boosts across curated English and Chinese tags so queries like `flaky test`, `100x faster`, or Li Jigang's *Hanyu Xinjie* rank the right pattern immediately.

---

## 4. Safe Push-to-Input & Target Synchronization

- **Payload sanitization (`src/core/terminal-paste.mjs`)**:
  - Strips ANSI/OSC/CSI/C1 control sequences and neutralizes bracketed-paste breakout tokens (`\x1b[201~`).
  - Caps terminal and launch payloads strictly at `MAX_TERMINAL_TEXT_CHARS = 4_096` characters.
  - Uses bracketed paste only on confirmed coding-agent TUIs; flattens multi-line prompts safely to a single line on unconfirmed shells when `enter: false`.
  - Only sends `enter: true` when the user explicitly clicks **Push & Submit**.
- **Race & stale-target guards (`src/worker.mjs`)**:
  - Captures `workspaceEpoch` at request arrival and validates monotonic `targetRefreshSeq` so delayed target refreshes never overwrite newer workspace state.
  - Checks strict host error envelopes (`ok !== true` or non-empty `error` field) on `terminal.focus`, `terminal.sendText`, `agent.launch`, and `terminal.create`.
  - Requires `focusRes.focused === true` before typing into any terminal, and forces explicit reselection when a target switches between agent and shell.
  - When no PTY terminal exists (e.g., Orca native structured chat), the UI auto-copies the prompt cleanly and offers a workspace-bound `+ Terminal` action.

---

## 5. Opt-In Read-Only AI CLI Sandbox & Single-Writer Settings

### Option A Single-Writer Settings Model
- **Orca Plugin Settings** (`aiSuggestCli`, `aiPolishCli`, `language`, `theme`, `defaultStyle`, `pasteMode`, `customPackPath`) is the **sole source of truth** — the panel never mutates settings via `settings.set` and displays a read-only AI status badge.
- `aiSuggestCli` and `aiPolishCli` are **strictly independent** and both default to `'off'`.
- Live `settings.get` reads fail closed (`settings_read_failed` on malformed/error responses; never authorize AI from stale cache).
- Monotonic `settingsGen` and `pendingBroadcastGen` fence late `bootstrap` responses and preserve newer failed-read deferred `spellbook.settingsChanged` broadcasts even when an older callback hits signature deduplication.

### Reduced-Surface CLI Isolation (`src/node/ai-polish.mjs`)
- **Input isolation**: Raw draft caps enforced *before* trimming (`4,000` chars for suggest, `12,000` chars for polish). For live suggestions, only up to 4 **built-in** catalog titles (double-allowlisted in UI and worker) are passed inside `UNTRUSTED_INPUT_JSON` on stdin alongside a static system prompt.
- **Claude CLI flags**: `--tools '' --strict-mcp-config --mcp-config '{"mcpServers":{}}' --setting-sources user --settings '{"disableAllHooks":true}' --disable-slash-commands --no-session-persistence` (note: enterprise-managed hooks configured by an organization can still run if present).
- **Codex CLI flags**: `--ignore-user-config --ignore-rules --sandbox read-only --skip-git-repo-check --ephemeral --no-subagents --disable hooks --disable apps --disable browser_use --disable computer_use --disable multi_agent_v2 -c mcp_servers={}` (read-only sandbox prevents writes; host read visibility follows OS sandbox policy).
- **Per-CLI env allowlist**: Forwards only `ANTHROPIC_*` / `CLAUDE_CONFIG_DIR` to Claude and `OPENAI_*` / `CODEX_HOME` to Codex (never cross-leaking provider keys).
- **Lifecycle & caching**: Isolated `TMPDIR`, `14s` suggest / `30s` polish timeouts, `256 KiB` bounded output reads, single-flight abort on newer drafts or `settings.onDidChange`, and a `40`-entry LRU suggestion cache keyed by `(cli, style, lang, builtInTitles, draft)`. No cross-provider fallback ever occurs.

---

## 6. IPC Budgets, Offline Magpie UI & Automated Test Matrix

### IPC & Pagination Integrity
- Worker enforces `ANSWER_MAX_BYTES = 880 KiB` (below Orca's `1 MiB` response cap) and `POST_MAX_BYTES = 240 KiB` (below Orca's `256 KiB` event cap).
- `spellbook.listPromptsPage` returns a SHA-256 `revision` digest so multi-page custom-prompt exports detect concurrent edits and abort safely rather than writing partial packs.

### Offline UI Engineering (`view/*`)
- Zero external CDN dependencies; platinum light (`#f4f4f6`) and charcoal dark (`#1a1a1e`) Magpie-inspired tokens verified at WCAG AA `>= 4.5:1` across media-dark and explicit `data-theme="dark"` modes.
- 5-layer `#overlay-root` stack (`drawer`, `pack`, `editor`, `palette`, `confirm`) with `inert` background isolation, `body.overlay-open` scroll lock, focus traps, topmost-only `Escape`, and focus restoration.
- Identical font, padding, line-height, and `scrollbar-gutter: stable` metrics shared between `.ghost-backdrop` and `.ghost-input` guarantee pixel-accurate inline Tab completions, with full IME composition guards.
- Progressive 60-item library rendering keeps scrolling instant across all 574 prompts + custom/pack entries.

### Automated Verification (`npm test` — 81 Hermetic Tests)
- `tests/catalog-schema.test.mjs` — 574-prompt schema, ID dedupe, push cap, pinned URLs, variable parity, EN-only module rule, and zh-CN localization coverage.
- `tests/optimizer-and-matcher.test.mjs` — 6-dimension scoring speed on 24k inputs, Lisp humanities classification, Chinese writing vs engineering boundary fixtures, Tab convergence, Myers diff round-trips, and BM25 search relevance.
- `tests/view-helpers.test.mjs` — XSS escaping, ghost-editor state machine, EN/zh-CN i18n parity, WCAG AA contrast audit, ARIA coverage, and English-only `view/app.js` check.
- `tests/controller-regressions.test.mjs` — Zero-dependency DOM controller tests (`tests/helpers/mini-dom.mjs`) covering overlays, pagination, pack drift, palette focus, native-chat fallback, settings sync, and AI pending transitions.
- `tests/worker-contract.test.mjs` — Storage error envelopes, 5-phase migration fault recovery, workspace/target guards, `pendingBroadcastGen` race tests, read-only settings fencing, and IPC budget enforcement.
- `tests/ai-cli-lifecycle.test.mjs` — Subprocess normal output, timeout, abort, stdout/file overflow, process termination, and isolated `TMPDIR` cleanup.

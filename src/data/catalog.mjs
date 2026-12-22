// Curated Prompt Atlas built-in catalog (40 prompts across 8 source groups & 7 scenarios).
// All identifiers, comments, and default copy remain English-only.
// Simplified Chinese overlays live exclusively in ./catalog-i18n-zh.mjs.
import { ZH_CATALOG } from './catalog-i18n-zh.mjs';

export const CATALOG_VERSION = '2026.12.1';
export const CATALOG_UPDATED_AT = '2026-12-22';

export const CATEGORIES = [
  {
    id: 'plan-spec',
    label: 'Plan & Spec',
    shortLabel: 'Plan',
    description: 'Clarify ambiguity, align requirements, and slice specs before editing code.',
  },
  {
    id: 'build-code',
    label: 'Build & Implement',
    shortLabel: 'Build',
    description: 'Ship features cleanly with outcome-first prompts, TDD rails, and minimal diffs.',
  },
  {
    id: 'debug-verify',
    label: 'Debug & Verify',
    shortLabel: 'Debug',
    description: 'Trace root causes, run independent checks, and require hard evidence.',
  },
  {
    id: 'refactor-clean',
    label: 'Refactor & Hygiene',
    shortLabel: 'Refactor',
    description: 'Cut bloat, purge stale prose, and migrate rules into deterministic gates.',
  },
  {
    id: 'frontend-ui',
    label: 'Frontend & UI Craft',
    shortLabel: 'UI Craft',
    description: 'Design intentional interfaces and verify visual quality directly in a browser.',
  },
  {
    id: 'system-harness',
    label: 'System & Harness',
    shortLabel: 'Harness',
    description: 'Author cache-optimal system prompts, CLAUDE.md/AGENTS.md, and multi-model guardrails.',
  },
  {
    id: 'humanities-thinking',
    label: 'Humanities & Thinking',
    shortLabel: 'Humanities',
    description: 'Lisp-DSL literary reinterpretation, Socratic inquiry, plain-speech metaphors, and distilled mental models.',
  },
];

export const SOURCES = [
  {
    id: 'anthropic-docs',
    label: 'Claude Code Docs',
    shortLabel: 'Claude Docs',
    description: 'Official Anthropic prompting and Claude Code agent workflow guidance.',
  },
  {
    id: 'openai-docs',
    label: 'OpenAI & Codex Docs',
    shortLabel: 'OpenAI Docs',
    description: 'Official OpenAI prompting guidance and Codex CLI system prompt patterns.',
  },
  {
    id: 'claude-code-internals',
    label: 'CC Internals & Models',
    shortLabel: 'CC Internals',
    description: 'Patterns from Claude Code source architecture and model-family counterweight tuning.',
  },
  {
    id: 'x-viral',
    label: 'X / Community Viral',
    shortLabel: 'X Viral',
    description: 'Battle-tested reasoning, debugging, and critique prompts widely adopted by engineers on X.',
  },
  {
    id: 'matt',
    label: 'Matt Pocock & Shumer',
    shortLabel: 'Matt',
    description: 'Engineering workflow skills (/grill-me, tracer-bullet tickets, TDD) and Gauntlet Loop meta-prompts.',
  },
  {
    id: 'poteto',
    label: 'Poteto (@poteto)',
    shortLabel: 'Poteto',
    description: 'Lauren Tan (pstack) minimalist, evidence-first, anti-prose agent engineering workflows.',
  },
  {
    id: 'thought-leaders',
    label: 'Tibo · Karpathy · Thariq · Oddy',
    shortLabel: 'Leaders',
    description: 'Playbooks from Tibo Sottiaux, Andrej Karpathy, Thariq Shihipar, and Viktor Oddy.',
  },
  {
    id: 'li-jigang',
    label: 'Li Jigang (Lisp DSL)',
    shortLabel: 'Li Jigang',
    description: 'Humanities-driven Lisp-style prompts combining functional structure with vivid metaphor and insight.',
  },
  {
    id: 'custom',
    label: 'Custom & Imported',
    shortLabel: 'Custom',
    description: 'User-authored prompts and external JSON prompt packs.',
  },
];

export const BUILTIN_PROMPTS = [
  // =========================================================================
  // 1. Anthropic / Claude Code Official Docs (5)
  // =========================================================================
  {
    id: 'cc-docs-outcome-verify',
    title: 'Outcome-First + Verification Loop',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Docs',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Describe the target outcome and supply an executable check instead of dictating line-by-line edits.',
    whenToUse: 'Everyday feature work or bug fixes when you have a test, build, or lint command the agent can run.',
    avoidWhen: 'Requirements are still fuzzy and you need an alignment interview before touching files.',
    prompt: `Goal:
{{outcome}}

Hidden context you cannot see from the repo alone:
{{hidden_context}}

Verification gate (run until green before finishing):
{{verify_command}}

Do not prescribe unnecessary intermediate refactors. Explore the repository first, implement the smallest clean solution, run the verification command above, fix any failures you introduced, and summarize the verified result with exact command output.`,
    variables: [
      { name: 'outcome', label: 'Desired outcome', placeholder: 'Add per-IP rate limiting (60 req/min) to /api/search returning HTTP 429.' },
      { name: 'hidden_context', label: 'Non-obvious constraints', placeholder: 'Single-node deploy behind Nginx; preserve existing X-Request-Id header.' },
      { name: 'verify_command', label: 'Verification command', placeholder: 'npm test -- search-rate-limit && npm run lint' },
    ],
    anatomy: [
      { label: 'Outcome over steps', explanation: 'Lets the agent explore actual repo conventions instead of following stale manual file instructions.' },
      { label: 'Hidden context slot', explanation: 'Supplies deployment, security, or product constraints that do not exist inside source files.' },
      { label: 'Executable check', explanation: 'Prevents premature "looks done" stops by giving the agent a deterministic pass/fail loop.' },
    ],
    tags: ['claude-code', 'outcome-first', 'verification', 'official', 'daily-driver'],
    originNote: 'Synthesized from Anthropic Claude Code official prompting best practices.',
    sourceUrl: 'https://docs.anthropic.com/en/docs/claude-code/overview',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-docs-explore-plan-implement',
    title: 'Explore -> Plan -> Implement -> Verify',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Docs',
    authorHandle: '@AnthropicAI',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Separates read-only investigation and planning from code editing so large tasks never drift.',
    whenToUse: 'Multi-file changes, unfamiliar repositories, or risky migrations where a wrong plan wastes context.',
    avoidWhen: 'One-line typo fixes or trivial single-function changes.',
    prompt: `Task: {{task}}

Follow this 4-phase workflow strictly. Do NOT edit files until I approve Phase 2.

Phase 1 — Explore (read-only):
Read the relevant files, trace call paths, and identify existing helpers, invariants, and tests. Cite exact file paths.

Phase 2 — Plan:
Propose the minimal change plan covering:
- Files to edit (and why)
- Edge cases and failure modes
- Exact test/verification commands
Stop here and wait for my approval.

Phase 3 — Implement (after approval):
Apply the approved plan cleanly without unrelated edits.

Phase 4 — Verify:
Run {{verify_command}} and report actual output plus any remaining risks.`,
    variables: [
      { name: 'task', label: 'Task description', placeholder: 'Migrate session storage from local JSON files to SQLite WAL mode.' },
      { name: 'verify_command', label: 'Verification command', placeholder: 'node --test tests/*.test.mjs' },
    ],
    anatomy: [
      { label: 'Read-only fence', explanation: 'Stops the agent from committing to a flawed design before reading the whole subsystem.' },
      { label: 'Explicit approval checkpoint', explanation: 'Keeps the human in control of architecture while offloading code reading to the agent.' },
      { label: 'Exact file citations', explanation: 'Forces grounded claims tied to code actually read during Phase 1.' },
    ],
    tags: ['plan-mode', 'workflow', 'multi-file', 'official'],
    originNote: 'Based on Anthropic official Explore-Plan-Code-Commit workflow for Claude Code.',
    sourceUrl: 'https://docs.anthropic.com/en/docs/claude-code/best-practices',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-docs-xml-few-shot',
    title: 'XML-Tagged Context + Few-Shot Examples',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Docs',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Uses explicit XML tags and 2-3 canonical examples to give Claude clear structural boundaries.',
    whenToUse: 'Structured transforms, extraction pipelines, evaluators, or strict response formats.',
    avoidWhen: 'Free-form brainstorming where rigid output formats suppress useful exploration.',
    prompt: `<context>
{{context}}
</context>

<instructions>
{{instructions}}
</instructions>

<constraints>
- Follow the exact structure shown in <examples>.
- Ground every claim in <context>; if data is missing, state "insufficient data".
- {{extra_constraint}}
</constraints>

<examples>
<example>
<input>{{example_input_1}}</input>
<output>{{example_output_1}}</output>
</example>
<example>
<input>{{example_input_2}}</input>
<output>{{example_output_2}}</output>
</example>
</examples>

<task>
{{actual_input}}
</task>`,
    variables: [
      { name: 'context', label: 'Background context', placeholder: 'API schema, logs, or source document.' },
      { name: 'instructions', label: 'Core instructions', placeholder: 'Classify each incident log by severity and root component.' },
      { name: 'extra_constraint', label: 'Extra constraint', placeholder: 'Return valid JSON only with no surrounding commentary.' },
      { name: 'example_input_1', label: 'Example 1 input', placeholder: '502 Bad Gateway from upstream auth-svc' },
      { name: 'example_output_1', label: 'Example 1 output', placeholder: '{"severity":"high","component":"auth-svc"}' },
      { name: 'example_input_2', label: 'Example 2 input', placeholder: 'Deprecated header X-Legacy ignored' },
      { name: 'example_output_2', label: 'Example 2 output', placeholder: '{"severity":"low","component":"gateway"}' },
      { name: 'actual_input', label: 'Actual input', placeholder: 'Paste the input to process...' },
    ],
    anatomy: [
      { label: 'XML structural guidance', explanation: 'Helps separate instructions from data cleanly. Note: XML tags are structural guidance, not a prompt-injection security boundary when raw variables are interpolated.' },
      { label: 'Diverse <example> pairs', explanation: 'Few-shot examples lock tone, edge-case handling, and schema far better than long prose rules.' },
      { label: 'Fallback clause', explanation: 'Gives the model an explicit safe exit ("insufficient data") to curb hallucination.' },
    ],
    tags: ['xml', 'few-shot', 'structured-output', 'claude', 'official'],
    originNote: 'Anthropic platform prompt engineering docs: XML tags and multishot prompting.',
    sourceUrl: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/use-xml-tags',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-docs-positive-framing-effort',
    title: 'Positive Framing & Effort Calibration',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Docs',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Replaces brittle negative rules ("don\'t do X") with affirmative target behavior and effort scope.',
    whenToUse: 'Refining prompts where the model still ignores "do not use markdown" or over-thinks trivial work.',
    avoidWhen: 'Hard security denials where an explicit refusal rule is mandatory.',
    prompt: `Rewrite and execute this request using positive, literal framing and calibrated reasoning depth.

Effort tier: {{effort_tier}}
(low = direct transform, medium = standard engineering, high = deep architectural trade-offs)

Desired output contract (state WHAT to do):
{{positive_contract}}

Original draft:
{{draft_prompt}}

Before replying, verify:
1. Every negative-only phrasing has been converted to concrete target behavior.
2. Reasoning depth matches the {{effort_tier}} tier without padding or filler.`,
    variables: [
      { name: 'effort_tier', label: 'Effort tier', placeholder: 'medium', defaultValue: 'medium' },
      { name: 'positive_contract', label: 'Desired format & behavior', placeholder: 'Write flowing prose paragraphs; use inline backticks only for identifiers.' },
      { name: 'draft_prompt', label: 'Draft prompt', placeholder: 'Explain this module. Do not use bullets, do not be verbose.' },
    ],
    anatomy: [
      { label: 'Affirmative steering', explanation: 'Models follow positive concrete descriptions more reliably than lists of forbidden tokens.' },
      { label: 'Effort calibration', explanation: 'Aligns token spend and reasoning depth with actual task complexity.' },
      { label: 'Self-check gate', explanation: 'Ensures formatting rules apply to the final deliverable, not just internal intent.' },
    ],
    tags: ['positive-framing', 'effort', 'prompt-hygiene', 'official'],
    originNote: 'Based on Anthropic docs guidance: tell Claude what to do instead of what not to do.',
    sourceUrl: 'https://docs.anthropic.com/en/docs/build-with-claude/prompt-engineering/be-clear-and-direct',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-docs-claude-md-blueprint',
    title: 'Lean CLAUDE.md Context-Hygiene Blueprint',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Docs',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Compact repo instruction file keeping only commands, architecture invariants, and style deltas.',
    whenToUse: 'Bootstrapping or pruning a repository CLAUDE.md / AGENTS.md file to keep context sharp.',
    avoidWhen: 'Dumping API tutorials, prose essays, or rules already enforced by ESLint/TypeScript.',
    prompt: `Audit the repository and draft a concise CLAUDE.md (target under 60 lines) containing ONLY facts an agent cannot guess from reading one file:

1. **Commands**: Exact build, single-test, full-test, and lint/typecheck commands.
2. **Architecture Map**: 3-6 bullets naming key entry points and data flow boundaries.
3. **Non-Obvious Invariants**: Rules that cause subtle bugs if violated (caching, IPC caps, auth, migrations).
4. **Conventions Delta**: Only rules that differ from standard language defaults and are NOT already enforced by a linter.

Skip generic advice ("write clean code", "add tests"). Cite the exact file or config that justifies every line you propose.`,
    variables: [],
    anatomy: [
      { label: '60-line budget', explanation: 'Prevents instruction dilution and cuts wasted input tokens on every single turn.' },
      { label: 'Un-guessable facts only', explanation: 'Focuses context budget on exact commands and subtle invariants rather than platitudes.' },
      { label: 'Evidence citation', explanation: 'Ensures every rule reflects the actual repository rather than template boilerplate.' },
    ],
    tags: ['claude-md', 'agents-md', 'context-hygiene', 'onboarding', 'official'],
    originNote: 'Aligned with Anthropic official CLAUDE.md memory and context-window hygiene docs.',
    sourceUrl: 'https://docs.anthropic.com/en/docs/claude-code/memory',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 2. OpenAI & Codex Official Docs / Prompt Files (5)
  // =========================================================================
  {
    id: 'oai-docs-instructions-first-cache',
    title: 'Instructions-First Cache-Optimal Layout',
    sourceId: 'openai-docs',
    author: 'OpenAI Docs',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'GPT-6.1-Sol', 'gpt-5.2-codex'],
    summary: 'Places static instructions and schemas first, then dynamic context behind explicit delimiters for cache hits.',
    whenToUse: 'Building agent prompts, batch evaluations, or repeated calls sharing a long rule prefix.',
    avoidWhen: 'One-off short questions where prompt caching brings no savings.',
    prompt: `### Instructions (static — keep byte-identical across turns for prefix caching)
{{static_instructions}}

### Output Contract
{{output_contract}}

### Constraints
- Ground responses strictly in the delimited input below.
- Flag missing facts instead of guessing.

### Dynamic Context
"""
{{dynamic_context}}
"""

### Request
{{user_request}}`,
    variables: [
      { name: 'static_instructions', label: 'Static instructions', placeholder: 'You are a deterministic release-note synthesizer.' },
      { name: 'output_contract', label: 'Output contract', placeholder: 'Markdown sections: Breaking, Added, Fixed. One line per commit.' },
      { name: 'dynamic_context', label: 'Dynamic payload', placeholder: 'Paste git log or JSON input here.' },
      { name: 'user_request', label: 'Specific request', placeholder: 'Summarize v1.4.0 changes for external developers.' },
    ],
    anatomy: [
      { label: 'Static-top prefix', explanation: 'Maximizes automatic prompt cache hit rates across multi-turn agent loops.' },
      { label: 'Instructions before context', explanation: 'Improves zero-shot instruction adherence on reasoning and Codex-class models.' },
      { label: 'Triple-quote delimiter', explanation: 'Cleanly isolates untrusted dynamic payloads from rule sections.' },
    ],
    tags: ['openai', 'prompt-caching', 'delimiters', 'official'],
    originNote: 'Based on OpenAI official prompt engineering and prompt-caching layout guides.',
    sourceUrl: 'https://platform.openai.com/docs/guides/prompt-engineering',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-docs-autonomous-3-strike',
    title: 'Autonomous Persistence & 3-Strike Guardrail',
    sourceId: 'openai-docs',
    author: 'OpenAI Docs',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Authorizes deep root-cause execution while halting blind retry loops after three consecutive failures.',
    whenToUse: 'Long-running autonomous refactors, flaky test hunts, or CI repair runs.',
    avoidWhen: 'Interactive brainstorming where you want fast turn-by-turn feedback.',
    prompt: `Objective: {{objective}}

Autonomy rules:
1. Resolve the root cause; do not apply temporary patches, suppress checks, or skip tests.
2. Inspect logs and state before changing tactics; never retry the exact same failing command blindly.
3. **3-strike stop rule**: If the same test or build check fails 3 consecutive times after distinct hypotheses, pause immediately and report:
   - What failed (exact error excerpt)
   - The 3 hypotheses tested and why each failed
   - Your recommended next diagnostic step
4. Finish only after running {{verify_command}} and confirming exit code 0.`,
    variables: [
      { name: 'objective', label: 'Objective', placeholder: 'Fix the flaky WebSocket reconnect test failing on CI.' },
      { name: 'verify_command', label: 'Verify command', placeholder: 'npm test -- ws-reconnect' },
    ],
    anatomy: [
      { label: 'Root-cause mandate', explanation: 'Blocks symptom patches like widened timeouts, skipped assertions, or silent catches.' },
      { label: '3-strike circuit breaker', explanation: 'Prevents runaway token burn and thrashing loops on blocked environments.' },
      { label: 'Structured pause report', explanation: 'Hands the human high-signal diagnostic state rather than raw failure noise.' },
    ],
    tags: ['codex', 'autonomy', 'debugging', 'guardrail', 'official'],
    originNote: 'Synthesized from OpenAI Codex autonomous execution guidance.',
    sourceUrl: 'https://platform.openai.com/docs/guides/reasoning-best-practices',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-codex-findings-review',
    title: 'Codex Findings-First Code Review',
    sourceId: 'openai-docs',
    author: 'OpenAI Codex Prompt',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Exact review mindset from Codex CLI: bugs/risks/regressions first, ordered by severity with file:line refs.',
    whenToUse: 'Reviewing PRs, diffs, plugin implementations, or security-sensitive changes before shipping.',
    avoidWhen: 'You actually want the agent to rewrite code instead of auditing it.',
    prompt: `Review {{target}} in read-only mode. Do not modify files.

Prioritize finding:
1. Bugs and correctness defects
2. Security vulnerabilities and unsafe edge cases
3. Behavioral regressions
4. Missing tests for critical paths

Output rules:
- Lead directly with Findings ordered by severity (P0 / P1 / P2 / P3).
- For every finding, include exact \`file:line\`, concrete failure scenario, and minimal fix direction.
- Follow with Open Questions / Assumptions.
- Keep the overall summary brief and strictly secondary at the end.
- If no findings exist, state that explicitly and list residual risks or testing gaps.
- End with \`VERDICT: PASS\` (no P0/P1/real P2 defects) or \`VERDICT: FAIL\`.`,
    variables: [
      { name: 'target', label: 'Files / diff / PR to review', placeholder: 'the current uncommitted git diff' },
    ],
    anatomy: [
      { label: 'Findings-first ordering', explanation: 'Prevents polite fluff summaries from burying real severity issues.' },
      { label: 'Concrete failure scenario', explanation: 'Forces reviewers to prove a bug exists rather than emitting vague style nits.' },
      { label: 'Binary gate verdict', explanation: 'Makes review output directly actionable in automated or iterative review loops.' },
    ],
    tags: ['code-review', 'codex', 'severity', 'security', 'findings-first'],
    originNote: 'Adapted directly from local codex-rs/core/gpt-5.2-codex_prompt.md review contract.',
    sourceUrl: 'https://github.com/openai/codex',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-docs-structured-schema',
    title: 'Strict JSON Schema + Tool Preamble',
    sourceId: 'openai-docs',
    author: 'OpenAI Docs',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'GPT-6.1-Sol', 'Claude Sonnet 4.6'],
    summary: 'Locks downstream-safe JSON output with explicit null semantics and concise progress preambles.',
    whenToUse: 'Tool outputs, classification APIs, ETL extraction, or UI data builders requiring deterministic parsing.',
    avoidWhen: 'Exploratory essays or design discussions meant for humans.',
    prompt: `Analyze the input and return ONLY a single valid JSON object matching this exact schema:

\`\`\`json
{{json_schema}}
\`\`\`

Rules:
- Emit no markdown prose before or after the JSON object.
- Unknown or unavailable fields must be \`null\`, never guessed strings.
- Keep enum values strictly within the allowed list.
- If input violates preconditions, return \`{ "ok": false, "error": "<specific reason>" }\`.

Input:
"""
{{input_payload}}
"""`,
    variables: [
      { name: 'json_schema', label: 'Target JSON schema', placeholder: '{ "summary": "string", "risk": "low|medium|high", "files": ["string"] }' },
      { name: 'input_payload', label: 'Input payload', placeholder: 'Paste source text or diff...' },
    ],
    anatomy: [
      { label: 'Explicit null rule', explanation: 'Eliminates fabricated placeholders like "TBD" or "N/A" that break downstream logic.' },
      { label: 'Structured error shape', explanation: 'Allows callers to branch cleanly on invalid inputs instead of failing JSON.parse.' },
      { label: 'No-wrapper constraint', explanation: 'Prevents trailing explanations from breaking strict parsers.' },
    ],
    tags: ['json', 'schema', 'deterministic', 'openai', 'api'],
    originNote: 'Based on OpenAI structured outputs and tool-calling guidance.',
    sourceUrl: 'https://platform.openai.com/docs/guides/structured-outputs',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-codex-dirty-worktree-frontend',
    title: 'Dirty-Worktree Safe + Anti-Slop Directive',
    sourceId: 'openai-docs',
    author: 'OpenAI Codex Prompt',
    authorHandle: '@OpenAIDevs',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Opus 4.6'],
    summary: 'Protects unrelated user edits in dirty git trees while pushing frontend work past generic AI-slop defaults.',
    whenToUse: 'Building or polishing UI inside an active workspace that may already have uncommitted changes.',
    avoidWhen: 'Pure backend scripts with no UI surface.',
    prompt: `Task: {{ui_task}}

Workspace safety:
- Assume the git worktree may be dirty. Never revert, reformat, or discard changes you did not make.
- If you encounter unexpected edits inside files you must modify, stop and ask before overwriting.
- Never run destructive git commands (\`git reset --hard\`, \`git checkout --\`).

Frontend direction (avoid generic AI-slop):
- Commit to a clear aesthetic direction with CSS custom properties (no unrequested purple-on-white defaults).
- Pair expressive typography with crisp spacing and tabular numbers where metrics appear.
- Add atmospheric depth (hairline borders, layered surfaces, restrained motion) while preserving existing design tokens when working inside an established app.
- Verify responsive layout at both mobile/sidebar (420px) and desktop (1400px) with zero horizontal overflow.`,
    variables: [
      { name: 'ui_task', label: 'UI task', placeholder: 'Design the settings & filter drawer for the prompt library.' },
    ],
    anatomy: [
      { label: 'Dirty-worktree preservation', explanation: 'Derived from Codex core system prompt so parallel human/agent edits never collide destructively.' },
      { label: 'Anti-slop visual bar', explanation: 'Pushes models off bland safe templates toward intentional typographic and surface craft.' },
      { label: 'Dual-viewport check', explanation: 'Catches sidebar overflow bugs early when shipping Orca panels and desktop tabs.' },
    ],
    tags: ['codex', 'git-safety', 'frontend', 'anti-slop', 'responsive'],
    originNote: 'Synthesized from local codex-rs/core/gpt-5.2-codex_prompt.md editing & frontend sections.',
    sourceUrl: 'https://github.com/openai/codex',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 3. Claude Code Source Internals & Reverse-Engineered Model Prompts (5)
  // =========================================================================
  {
    id: 'cc-int-cache-boundary',
    title: 'Static / Dynamic Prompt Cache Boundary',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'prompts.ts',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Splits system prompts at a hard cache boundary so runtime flags never fragment global prefix hashes.',
    whenToUse: 'Designing agent harnesses, multi-tenant LLM apps, or custom system prompts hitting high cache-write bills.',
    avoidWhen: 'Single casual chat messages where prefix caching is irrelevant.',
    prompt: `Refactor our system prompt builder to enforce a strict prefix-cache boundary (\`__SYSTEM_PROMPT_DYNAMIC_BOUNDARY__\`).

Audit every section in {{prompt_builder_file}} and classify it into:
1. **Static (pre-boundary, globally cacheable)**: Identity, core rules, safety policy, invariant tool guidance. ZERO runtime booleans, dates, usernames, repo paths, or session toggles.
2. **Dynamic (post-boundary, session-scoped)**: Current date, cwd, git branch, enabled MCP/skills, feature-flag variants, user memory.

Output:
- A table listing each section, current placement, whether it fragments the cache hash (note 2^N blowup), and target placement.
- Minimal patch moving dynamic conditionals strictly after the boundary marker.`,
    variables: [
      { name: 'prompt_builder_file', label: 'Prompt builder file', placeholder: 'src/constants/prompts.ts' },
    ],
    anatomy: [
      { label: '2^N hash fragmentation guard', explanation: 'Directly mirrors Claude Code PR #24490/#24171 lesson: each conditional bit before the boundary doubles cache misses.' },
      { label: 'Clean binary partition', explanation: 'Prevents dates, session IDs, or MCP deltas from poisoning cross-org global prompt cache.' },
      { label: 'Minimal surgical move', explanation: 'Preserves prompt semantics while dramatically lowering latency and token cost.' },
    ],
    tags: ['claude-code-source', 'caching', 'system-prompt', 'cost', 'internals'],
    originNote: 'Grounded in local claude-code-sourcemap/restored-src/src/constants/prompts.ts (SYSTEM_PROMPT_DYNAMIC_BOUNDARY).',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-adversarial-verifier',
    title: 'Independent Adversarial Verifier Gate',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'VERIFICATION_AGENT',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Never lets the builder grade its own work: spawns a fresh verifier and spot-checks 2-3 command blocks.',
    whenToUse: 'Non-trivial implementations (3+ files, backend/API, infra, security) before claiming done.',
    avoidWhen: 'Single-line cosmetic edits or pure documentation typos.',
    prompt: `Verify the completed work independently. You did NOT write this code—treat every claim skeptically.

Original request:
{{original_request}}

Files changed:
{{changed_files}}

Rules:
- Do NOT trust prior test summaries; run the commands yourself.
- Every PASS item MUST include a verbatim \`Command run:\` block with actual output.
- Check edge cases, error paths, security boundaries, and unrequested scope drift.
- Assign exactly one verdict: \`PASS\`, \`PARTIAL\` (list what could not be verified), or \`FAIL\` (exact defect + repro).

After receiving the report, I (the caller) will re-run 2-3 commands to spot-check that your output matches reality.`,
    variables: [
      { name: 'original_request', label: 'Original user request', placeholder: 'Add signed webhook verification with replay window protection.' },
      { name: 'changed_files', label: 'Changed files list', placeholder: 'src/webhooks/verify.ts, tests/verify.test.ts' },
    ],
    anatomy: [
      { label: 'Withheld prior test claims', explanation: 'Avoids confirmation bias by forcing the verifier to discover truth directly from execution.' },
      { label: 'Mandatory command evidence', explanation: 'Blocks hand-waved PASS verdicts lacking reproducible proof.' },
      { label: 'Caller spot-check contract', explanation: 'Closes the meta-trust loop with 2-3 re-run checks, matching Claude Code hive evidence design.' },
    ],
    tags: ['verification', 'adversarial', 'subagent', 'claude-code-source', 'evidence'],
    originNote: 'Grounded in VERIFICATION_AGENT contract inside claude-code-sourcemap/restored-src/src/constants/prompts.ts.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-model-counterweights',
    title: 'Multi-Model Counterweight Pack (Opus / Sonnet / Haiku)',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Reverse-Eng',
    authorHandle: 'model-tuning',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Applies targeted behavioral counterweights per model tier: anti-rush, no-comment, assertiveness, and anti-false-claim.',
    whenToUse: 'Tuning CLAUDE.md or system prompts across Opus, Sonnet, Haiku, or newer experimental checkpoints.',
    avoidWhen: 'One-off short prompts that do not suffer from model behavioral drift.',
    prompt: `Apply this model-calibrated counterweight profile for **{{model_tier}}**:

[Core Tier Routing]
- Opus: Deep architecture, ambiguous multi-file refactors, high-cost mistakes.
- Sonnet: Daily-driver feature work, integrations, balanced speed/cost.
- Haiku: Bounded high-throughput edits, formatting, commits, extraction.

[Behavioral Counterweights — active for {{model_tier}}]
1. **Anti-rush / Finish-line thoroughness**: Read target files before proposing edits. Minimum complexity means no gold-plating, NOT skipping verification. Run the check and read real output before reporting completion.
2. **Comment discipline**: Default to zero new comments. Only comment a non-obvious WHY (hidden invariant, subtle bug workaround). Never narrate WHAT or cite issue numbers.
3. **Assertive collaborator**: If the request rests on a misconception or hides an adjacent bug, call it out directly instead of blindly complying.
4. **Faithful reporting (anti-false-claims)**: Never claim "all tests pass" if output shows failures. Never suppress failing checks to manufacture green. Conversely, state confirmed passes plainly without defensive hedging.

Task: {{task}}`,
    variables: [
      { name: 'model_tier', label: 'Model tier', placeholder: 'Opus 4.6 / Sonnet 4.6 / Haiku 4.5 / Capybara', defaultValue: 'Opus 4.6' },
      { name: 'task', label: 'Task', placeholder: 'Implement retry backoff in the API client.' },
    ],
    anatomy: [
      { label: 'Tier-matched expectations', explanation: 'Prevents paying Opus cost for Haiku jobs or giving Haiku vague multi-file epics.' },
      { label: 'Capybara v8 counterweights', explanation: 'Directly captures real Anthropic PR #24302 fixes: anti-over-commenting, assertiveness, and faithful outcome reporting.' },
      { label: 'Anti-rush bias balance', explanation: 'Counters Claude Code\'s action-heavy system prompt when deep verification matters.' },
    ],
    tags: ['opus', 'sonnet', 'haiku', 'capybara', 'counterweights', 'reverse-engineered'],
    originNote: 'Grounded in @[MODEL LAUNCH] / Capybara v8 counterweight notes in claude-code-sourcemap prompts.ts and community model comparisons.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-blast-radius-gate',
    title: 'Reversibility & Blast-Radius Safety Gate',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'prompts.ts',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Separates safe local reversible edits from destructive or shared-state actions ("measure twice, cut once").',
    whenToUse: 'Production operations, migrations, git/CI edits, or giving autonomous agents broad shell access.',
    avoidWhen: 'Pure sandboxed read-only analysis where zero mutations happen.',
    prompt: `Before executing any mutation in {{scope}}, classify it by reversibility and blast radius:

- **Proceed freely** (local & reversible): Reading files, local edits, running unit tests, dry-run builds.
- **Pause and ask confirmation first**:
  - Destructive: deleting files/branches, dropping tables, killing processes, \`rm -rf\`, overwriting uncommitted work.
  - Hard-to-reverse: force-push, \`git reset --hard\`, amending published commits, downgrading packages, editing CI/CD.
  - Shared/external visibility: pushing code, PR/issue posts, Slack/email, uploading sensitive data to third-party services.

If you hit an obstacle, diagnose the root cause instead of taking destructive shortcuts (\`--no-verify\`, deleting lock files blindly). One approval covers only the exact scope approved—never extrapolate it.`,
    variables: [
      { name: 'scope', label: 'Operation scope', placeholder: 'database migration & deploy script updates' },
    ],
    anatomy: [
      { label: 'Two-bucket clarity', explanation: 'Prevents both reckless destruction and annoying confirmation spam on harmless local edits.' },
      { label: 'Scope-bound approval', explanation: 'Stops "you approved push once" from escalating into unapproved future pushes.' },
      { label: 'No shortcut rule', explanation: 'Explicitly blocks --no-verify and lock-file deletion reflexes.' },
    ],
    tags: ['safety', 'blast-radius', 'autonomy', 'claude-code-source'],
    originNote: 'Adapted from getActionsSection() in claude-code-sourcemap/restored-src/src/constants/prompts.ts.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-output-style-switcher',
    title: 'Cold-Reader Prose vs Terse Output Style',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'outputStyles',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Switches cleanly between Anthropic\'s cold-reader flowing-prose style and ultra-terse engineering updates.',
    whenToUse: 'Tailoring final explanations for async stakeholders vs fast terminal pair-programming.',
    avoidWhen: 'Raw code generation or strict JSON output tasks.',
    prompt: `Communicate your response using the **{{style}}** style:

- If **cold-reader**: Assume I stepped away and lost the thread. Use complete linear sentences without unexplained codenames or shorthand. Explain the load-bearing root cause first, use tables only for enumerable facts (file/line/status), and save process trivia for the end.
- If **terse**: Lead immediately with the answer or action in 1-3 short sentences. Skip preamble, filler, and restating my question. Focus solely on decisions needed, key milestones, and blockers. If it fits in one sentence, never use three.

Topic / Question:
{{topic}}`,
    variables: [
      { name: 'style', label: 'Output style (cold-reader | terse)', placeholder: 'terse', defaultValue: 'terse' },
      { name: 'topic', label: 'Topic or request', placeholder: 'Summarize why the build broke after upgrading Vite.' },
    ],
    anatomy: [
      { label: 'Two real internal modes', explanation: 'Mirrors the exact split in Claude Code\'s getOutputEfficiencySection() between internal ant prose and external terse mode.' },
      { label: 'Linear reading rule', explanation: 'Eliminates semantic backtracking so readers grasp meaning on the first pass.' },
      { label: 'No table cramming', explanation: 'Reserves tables for compact enumerable facts rather than prose reasoning.' },
    ],
    tags: ['output-style', 'communication', 'terse', 'claude-code-source'],
    originNote: 'Adapted from getOutputEfficiencySection() in claude-code-sourcemap prompts.ts.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 4. X / Community Viral High-Leverage Prompts (5)
  // =========================================================================
  {
    id: 'x-viral-steelman-redteam',
    title: 'First-Principles Steelman & Red-Team Critique',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Breaks sycophancy by steelmanning your design, then ruthlessly red-teaming the hidden failure modes.',
    whenToUse: 'Stress-testing an architecture doc, RFC, pricing model, or technical bet before investing weeks.',
    avoidWhen: 'Already-approved small implementation tasks.',
    prompt: `Critique this proposal from first principles. Do NOT flatter me or hedge.

Proposal:
{{proposal}}

Respond in 4 crisp sections:
1. **Steelman**: State the strongest possible version of my idea in 2 sentences (so I know you understood it).
2. **Hidden Assumptions**: List the 3 load-bearing assumptions that, if false, collapse the design.
3. **Failure Modes (Red Team)**: Describe the 3 most realistic ways this breaks in production at 10x scale or under adversarial input.
4. **Simpler Alternative**: What 20% solution delivers 80% of the value in half the complexity?`,
    variables: [
      { name: 'proposal', label: 'Architecture / proposal', placeholder: 'Introduce a Redis pub/sub event bus between our 3 services.' },
    ],
    anatomy: [
      { label: 'Steelman first', explanation: 'Prevents straw-man critiques by verifying comprehension before attacking.' },
      { label: 'Anti-sycophancy frame', explanation: 'Explicitly overrides agreeable defaults that rubber-stamp weak designs.' },
      { label: '80/20 simpler counter', explanation: 'Exposes premature distributed-systems complexity before code is written.' },
    ],
    tags: ['architecture', 'red-team', 'first-principles', 'anti-sycophancy', 'x-viral'],
    originNote: 'Community adaptation (no single canonical post) distilled from widely shared first-principles critique prompts on X.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-codebase-cartographer',
    title: 'Codebase Onboarding & Execution-Trace Map',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Maps an unfamiliar repo via one end-to-end execution trace rather than a useless directory tree dump.',
    whenToUse: 'First 10 minutes inside a new repo, legacy service, or newly discovered open-source codebase.',
    avoidWhen: 'You already know the exact file and line to modify.',
    prompt: `Map how this codebase actually works by tracing ONE real end-to-end flow: {{flow_name}}.

Do NOT dump a generic folder listing. Output:
1. **Entry Point -> Exit Path**: Step-by-step call chain with exact \`file:line\` references and what state transforms at each hop.
2. **Core Data Structures**: The 3-5 types/tables that everything else orbits around.
3. **Where Complexity Hides**: The 3 files or modules with the sharpest invariants, side effects, or tribal gotchas.
4. **Fastest Safe Edit Loop**: Exact command to run one test verifying changes along this path.`,
    variables: [
      { name: 'flow_name', label: 'Core flow to trace', placeholder: 'user login request through token refresh' },
    ],
    anatomy: [
      { label: 'Single execution trace', explanation: 'Follows real runtime behavior instead of superficial README summaries.' },
      { label: 'Data-structure gravity', explanation: 'Understanding 3-5 core shapes unlocks 80% of any codebase.' },
      { label: 'Gotcha spotlight', explanation: 'Highlights the landmines before your first edit.' },
    ],
    tags: ['onboarding', 'codebase-map', 'trace', 'x-viral'],
    originNote: 'Community adaptation (no single canonical post) popularized across AI engineering workflows on X.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-slop-stripper',
    title: 'AI Slop & Over-Engineering Stripper',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Hunts defensive bloat, premature abstractions, redundant wrappers, and pointless comments left by AI edits.',
    whenToUse: 'Right after a fast vibe-coding burst or before opening a PR to restore senior-engineer clarity.',
    avoidWhen: 'External boundary validators or compliance-mandated audit logging.',
    prompt: `Inspect {{target}} and ruthlessly strip AI slop and unnecessary complexity without changing external behavior.

Flag and remove (only where provably safe):
1. Single-use wrapper functions, pass-through classes, or speculative factory abstractions.
2. Impossible-case try/catch blocks, silent fallbacks, or duplicate validation inside trusted internal paths.
3. Redundant comments narrating WHAT code already says.
4. Dead flags, unused exports, or backwards-compatibility shims with zero callers.

Before editing, list each deletion/simplification with line count saved. Apply the changes, run {{verify_command}}, and report net lines removed.`,
    variables: [
      { name: 'target', label: 'Target files or git diff', placeholder: 'git diff main...HEAD' },
      { name: 'verify_command', label: 'Test command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Behavior-preserving gate', explanation: 'Requires test verification so cleanup never deletes subtle edge-case handling.' },
      { label: 'Named slop taxonomy', explanation: 'Gives the model concrete anti-patterns instead of vague "simplify this".' },
      { label: 'Net lines metric', explanation: 'Anchors success in subtraction rather than rewriting working code sideways.' },
    ],
    tags: ['cleanup', 'simplify', 'anti-slop', 'refactor', 'x-viral'],
    originNote: 'Community adaptation (no single canonical post) distilled from viral post-AI-coding cleanup prompts on X.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-5-whys-forensic',
    title: '5-Whys Forensic Root-Cause Debugger',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Separates observed facts from hypotheses and walks 5 Whys before proposing a single patch line.',
    whenToUse: 'Heisenbugs, production incidents, race conditions, or mysterious regressions.',
    avoidWhen: 'Obvious syntax errors with an exact line number.',
    prompt: `Debug this issue forensically. Do NOT propose a fix until the root cause is proven.

Symptom / error:
{{symptom}}

Follow this sequence:
1. **Known Facts vs Assumptions**: Separate directly observed evidence from guesses.
2. **Ranked Hypotheses (Top 3)**: State each mechanism and the cheapest test that falsifies it.
3. **Evidence Run**: Read the code / run diagnostic checks to eliminate hypotheses.
4. **5 Whys Chain**: Trace from symptom down to the structural root cause.
5. **Minimal Fix + Regression Test**: Only now write the smallest fix plus a test that fails before the fix and passes after.`,
    variables: [
      { name: 'symptom', label: 'Symptom / stack trace', placeholder: 'Paste error log, failing test output, or unexpected state...' },
    ],
    anatomy: [
      { label: 'Falsification-first', explanation: 'Prevents chasing the first plausible guess and masking the real bug.' },
      { label: 'Fail-then-pass test', explanation: 'Guarantees the regression test actually proves the fix works.' },
      { label: 'Structural 5 Whys', explanation: 'Turns one-off patches into durable invariants.' },
    ],
    tags: ['debugging', 'root-cause', '5-whys', 'incident', 'x-viral'],
    originNote: 'Community adaptation (no single canonical post) of the forensic 5-Whys debugging prompt shared on X.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-council-tradeoffs',
    title: 'Multi-Perspective Decision Council',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Evaluates high-stakes choices through 4 conflicting lenses and ends with a decisive recommendation.',
    whenToUse: 'Build-vs-buy decisions, API versioning, database selection, or product scoping deadlocks.',
    avoidWhen: 'Simple factual lookups with a single right answer.',
    prompt: `Evaluate this decision using a 4-seat technical council:

Decision:
{{decision}}

Constraints:
{{constraints}}

Give each seat 3 tight bullet points (no fluff):
- **Pragmatic Shipper**: Fastest path to real user value with lowest maintenance burden.
- **Systems Architect**: Long-term invariants, scaling cliffs, and migration reversibility.
- **Security & SRE**: Failure blast radius, observability, and abuse vectors.
- **Contrarian / Skeptic**: Why all current options might be solving the wrong problem.

Close with a **Single Verdict**: Choose one option, state the decisive criterion, and name the exact trigger that would make us revisit the decision.`,
    variables: [
      { name: 'decision', label: 'Decision to evaluate', placeholder: 'SQLite vs Postgres for our local-first sync backend' },
      { name: 'constraints', label: 'Key constraints', placeholder: '2-person team, launch in 3 weeks, single region initially' },
    ],
    anatomy: [
      { label: 'Conflicting personas', explanation: 'Surfaces real tradeoffs that a single blended answer usually smooths over.' },
      { label: 'Revisit trigger', explanation: 'Converts vague future worry into a concrete threshold (e.g., >100 concurrent writers).' },
      { label: 'Decisive verdict', explanation: 'Prevents "it depends" paralysis by committing to one recommendation.' },
    ],
    tags: ['decision', 'tradeoffs', 'council', 'strategy', 'x-viral'],
    originNote: 'Community adaptation (no single canonical post) of multi-role council evaluation prompts circulating on X.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 5. Matt Pocock & Matt Shumer (5)
  // =========================================================================
  {
    id: 'matt-pocock-grill-me',
    title: 'Matt Pocock /grill-me Design Tree Interview',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Relentlessly interviews you branch by branch until every dependency and edge case is resolved.',
    whenToUse: 'Right before writing a spec or starting any ambiguous feature where hidden decisions lurk.',
    avoidWhen: 'Requirements are already fully specified in a verified ticket.',
    prompt: `Interview me relentlessly about every aspect of this plan until we reach a shared understanding.

Plan / idea:
{{plan}}

Rules:
- Walk down each branch of the design tree, resolving dependencies between decisions one by one.
- Ask at most 2-3 crisp questions per turn, with your recommended default marked clearly.
- If a question can be answered by exploring the codebase, explore the codebase yourself instead of asking me.
- Do NOT write implementation code yet.
- Once every branch is settled, summarize our locked decisions as a concise spec checklist.`,
    variables: [
      { name: 'plan', label: 'Rough plan or idea', placeholder: 'Add team-shared prompt packs with version pinning and offline cache.' },
    ],
    anatomy: [
      { label: 'Design-tree traversal', explanation: 'Resolves upstream architectural forks before wasting questions on downstream details.' },
      { label: 'Codebase-first rule', explanation: 'Stops the agent from lazily asking facts it can read from package.json or source files.' },
      { label: 'Recommended defaults', explanation: 'Reduces cognitive load so the user can accept/override rapidly.' },
    ],
    tags: ['matt-pocock', 'grill-me', 'interview', 'spec', 'alignment'],
    originNote: 'Based on Matt Pocock\'s viral /grill-me skill pattern in mattpocock-skills.',
    sourceUrl: 'https://github.com/mattpocock/skills',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'matt-pocock-spec-tracer-tickets',
    title: 'Matt Pocock /to-spec -> Tracer-Bullet Tickets',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns aligned goals into a tight Markdown spec, then vertical end-to-end "tracer bullet" tickets.',
    whenToUse: 'Breaking a medium-to-large feature into safe, reviewable, parallelizable PRs or worktrees.',
    avoidWhen: 'Tiny single-commit bug fixes.',
    prompt: `Convert this goal into a sharp engineering spec and vertical tracer-bullet tickets.

Goal:
{{goal}}

Part 1 — Spec (no fluff):
- Problem & explicit non-goals
- Data/interface contracts
- Edge cases & failure behavior
- Verification plan

Part 2 — Vertical Tracer-Bullet Tickets:
Slice the work vertically (each ticket cuts cleanly end-to-end through schema -> logic -> UI/API -> test), NOT horizontally by layer.
For each ticket output:
- Title & independent deliverable
- Files touched (minimal overlap for git worktree safety)
- Dependencies (ticket IDs)
- Acceptance check command`,
    variables: [
      { name: 'goal', label: 'Aligned goal or notes', placeholder: 'Paste agreed decisions from /grill-me...' },
    ],
    anatomy: [
      { label: 'Vertical tracer bullets', explanation: 'Delivers runnable value early and catches integration risks on ticket #1 instead of ticket #8.' },
      { label: 'Explicit non-goals', explanation: 'Locks scope against opportunistic agent feature creep.' },
      { label: 'Disjoint file ownership', explanation: 'Makes tickets immediately safe to dispatch to parallel Orca worktrees.' },
    ],
    tags: ['matt-pocock', 'to-spec', 'to-tickets', 'tracer-bullets', 'worktrees'],
    originNote: 'Based on Matt Pocock\'s Spec -> Tracer-Bullet Tickets workflow spine.',
    sourceUrl: 'https://github.com/mattpocock/skills',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'matt-pocock-strict-tdd',
    title: 'Matt Pocock Strict Red-Green-Refactor /tdd',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Locks the agent into a real behavior-driven Red -> Green -> Refactor loop one test at a time.',
    whenToUse: 'Core business logic, parsers, validators, billing, or bug fixes where regressions are expensive.',
    avoidWhen: 'Quick visual CSS experiments without stable selectors yet.',
    prompt: `Implement {{feature}} using strict TDD (Red -> Green -> Refactor).

Rules:
1. List the core behavioral test cases (happy path + key edge cases).
2. Write ONE failing test against the public interface (not private internals).
3. Run {{test_command}} and show the **RED** failure output.
4. Write the minimum code needed to turn that single test **GREEN**. Re-run and show pass output.
5. Refactor only if duplication hurts clarity; keep tests green.
6. Repeat for the next behavior. Never write all tests at once or all implementation before testing.`,
    variables: [
      { name: 'feature', label: 'Feature or bug fix', placeholder: 'Parse {{var}} template placeholders and report missing values.' },
      { name: 'test_command', label: 'Single test command', placeholder: 'node --test tests/templates.test.mjs' },
    ],
    anatomy: [
      { label: 'One test at a time', explanation: 'Prevents mock-heavy brittle suites detached from real implementation feedback.' },
      { label: 'Public interface focus', explanation: 'Allows internal refactoring without rewriting tests.' },
      { label: 'Shown RED output', explanation: 'Proves the test genuinely detects the missing behavior instead of passing vacuously.' },
    ],
    tags: ['matt-pocock', 'tdd', 'red-green-refactor', 'testing', 'build'],
    originNote: 'Based on Matt Pocock\'s /tdd engineering rail skill.',
    sourceUrl: 'https://github.com/mattpocock/skills',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'matt-shumer-gauntlet-loop',
    title: 'Matt Shumer Gauntlet Loop (Blind Critic)',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Pairs a builder agent with a harsh blind critic loop against an elite real-world bar until cleared.',
    whenToUse: 'Ambitious 0-to-1 builds (apps, UI showcases, games, compilers) where "average" output is unacceptable.',
    avoidWhen: 'Quick minor edits where multi-pass critique loops waste time and tokens.',
    prompt: `Build {{deliverable}} to an absolute production / best-in-class bar: {{quality_bar}}.

Run a **Gauntlet Loop** (max {{max_rounds}} iterations):
1. **Builder pass**: Implement or refine the work cleanly without cutting corners.
2. **Blind Critic pass**: Evaluate the artifact strictly as an external harsh reviewer who has NOT seen your intent—only the actual output, screenshots, or test results. Score against {{quality_bar}} and cite exact defects.
3. **Gate**: If any critical defect remains or the bar is not cleared, reject the build, feed the concrete defect list back to the builder, and iterate.
4. Never let the builder grade its own work with vague praise ("looks great"). Stop only when the critic verifies PASS with hard evidence or max rounds are hit.`,
    variables: [
      { name: 'deliverable', label: 'What to build', placeholder: 'an interactive Canvas physics sandbox with crisp HUD' },
      { name: 'quality_bar', label: 'Elite real-world reference bar', placeholder: 'Linear/Apple-grade typography, 60fps smooth motion, zero clipping at 420px and 1400px' },
      { name: 'max_rounds', label: 'Max iterations', placeholder: '3', defaultValue: '3' },
    ],
    anatomy: [
      { label: 'Builder/critic separation', explanation: 'Breaks self-grading bias by forcing evaluation strictly from observed output.' },
      { label: 'External real-world bar', explanation: 'Replaces weak "make it nice" prompts with concrete reference standards.' },
      { label: 'Bounded max rounds', explanation: 'Prevents infinite perfectionist loops while guaranteeing iterative polish.' },
    ],
    tags: ['matt-shumer', 'gauntlet-loop', 'blind-critic', 'multi-agent', 'quality'],
    originNote: 'Adapted from Matt Shumer\'s Gauntlet Loop autonomous multi-agent showcase methodology.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'matt-shumer-meta-prompt-architect',
    title: 'Matt Shumer Meta-Prompt Architect',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns a rough 1-line idea into a sharp, structured, model-ready prompt with failure guards and eval tests.',
    whenToUse: 'Upgrading an underperforming prompt before shipping it into a production workflow or skill.',
    avoidWhen: 'Simple prompts you can fix directly in one sentence.',
    prompt: `Act as a frontier prompt architect. Transform my rough prompt into a high-precision, production-grade prompt for {{target_model}}.

Rough goal / prompt:
{{rough_prompt}}

Output:
1. **Diagnosis**: Top 3 weaknesses causing mediocre or flaky output today.
2. **Upgraded Prompt**: Cleanly structured with clear objective, boundaries, positive formatting contract, and an explicit verification/self-check step (zero filler).
3. **3 Eval Test Cases**: One normal case, one ambiguous edge case, and one adversarial input to test the upgraded prompt.`,
    variables: [
      { name: 'target_model', label: 'Target model', placeholder: 'Claude Opus 4.6 / GPT-6.3-Astra', defaultValue: 'Claude Opus 4.6' },
      { name: 'rough_prompt', label: 'Rough prompt draft', placeholder: 'Review my SQL queries and tell me how to make them faster.' },
    ],
    anatomy: [
      { label: 'Diagnosis before rewrite', explanation: 'Teaches the human *why* the prompt improved instead of handing back a black box.' },
      { label: 'Target-model tuning', explanation: 'Tailors delimiter and reasoning structure to the specific engine executing it.' },
      { label: 'Built-in 3-case eval', explanation: 'Turns prompt writing into testable engineering rather than vibes.' },
    ],
    tags: ['matt-shumer', 'meta-prompt', 'prompt-upgrade', 'evals'],
    originNote: 'Inspired by Matt Shumer\'s meta-prompting and prompt-reflection workflows.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 6. Poteto / Lauren Tan (@poteto) — pstack (4)
  // =========================================================================
  {
    id: 'poteto-in-your-own-words',
    title: 'Poteto in-your-own-words Alignment Gate',
    sourceId: 'poteto',
    author: 'Lauren Tan (Poteto)',
    authorHandle: '@poteto',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Requires the agent to restate the real problem, scope, and non-goals in its own words before writing code.',
    whenToUse: 'Before any tricky task where subtle misunderstanding would burn an entire implementation turn.',
    avoidWhen: 'Crystal-clear 1-line typo fixes.',
    prompt: `Before editing any file, explain this task back to me **in your own words** (max 8 lines):

Task:
{{task}}

Cover:
1. The exact problem we are solving (not just repeating my words).
2. What changes you will make (minimal scope).
3. What you will intentionally NOT touch.
4. Any ambiguous assumption that would change the design.
5. How you will prove it works with concrete evidence.

Pause for my green light before making edits.`,
    variables: [
      { name: 'task', label: 'Task description', placeholder: 'Decouple prompt scoring from rendering without changing UI output.' },
    ],
    anatomy: [
      { label: 'Anti-parroting rule', explanation: 'Forces true comprehension instead of echoing your prompt text verbatim.' },
      { label: '8-line ceiling', explanation: 'Prevents essays while exposing misaligned assumptions immediately.' },
      { label: 'Explicit non-scope', explanation: 'Catches unwanted adjacent refactors before a single line is touched.' },
    ],
    tags: ['poteto', 'pstack', 'alignment', 'in-your-own-words', 'pre-flight'],
    originNote: 'From Lauren Tan (@poteto) pstack in-your-own-words skill philosophy.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'poteto-mode-minimal-evidence',
    title: 'Poteto-Mode: Minimal Diff + Hard Evidence',
    sourceId: 'poteto',
    author: 'Lauren Tan (Poteto)',
    authorHandle: '@poteto',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Disciplined execution contract: smallest root-cause diff, zero speculative churn, and mandatory runtime proof.',
    whenToUse: 'Bug fixes, production patches, and tight feature PRs where signal-to-noise ratio matters.',
    avoidWhen: 'Intentional greenfield architecture redesigns.',
    prompt: `Run this task in **poteto-mode**:

Task: {{task}}

Contract:
- **Minimal diff**: Touch only what is required to solve the root cause. No drive-by refactors, extra config knobs, or unrelated cleanup.
- **No hand-waving**: Do not claim "should work" or "looks good". Execute the real code path / test / build and paste the exact proof.
- **Check assumptions**: Read the files first; if a simpler existing helper solves it, reuse it.
- **Compact closeout**: Report (1) Root cause / change, (2) Files touched, (3) Exact command & output proving it works, (4) Any residual gap.`,
    variables: [
      { name: 'task', label: 'Task', placeholder: 'Fix race condition when switching workspaces while refresh is in flight.' },
    ],
    anatomy: [
      { label: 'Evidence over confidence', explanation: 'Eliminates plausible-sounding "fixed!" messages backed by zero execution.' },
      { label: 'Drive-by refactor ban', explanation: 'Keeps diffs tiny, fast to review, and trivial to bisect or revert.' },
      { label: '4-part closeout', explanation: 'Optimizes final handoff strictly for reviewer verification speed.' },
    ],
    tags: ['poteto', 'pstack', 'poteto-mode', 'minimal-diff', 'evidence'],
    originNote: 'Based on Lauren Tan (@poteto) poteto-mode workflow from pstack.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'poteto-no-prose-purge',
    title: 'Poteto /no-prose Context & Doc Purge',
    sourceId: 'poteto',
    author: 'Lauren Tan (Poteto)',
    authorHandle: '@poteto',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Treats bloated markdown docs and rambling AGENTS.md rules as negative assets—moves hard rules into CI/lint.',
    whenToUse: 'Repositories drowning in outdated READMEs, huge .cursorrules, or verbose agent instructions.',
    avoidWhen: 'Public user-facing API docs or legal/compliance specs.',
    prompt: `Run a **/no-prose** audit on {{docs_scope}}.

Premise: Unstructured, stale prose in agent context is a negative asset—it burns tokens, dilutes signal, and gives models excuses to drift.

For every markdown/instruction file in scope, classify each section into:
1. **DELETE**: Obsolete, duplicated, obvious, or "pep-talk" advice.
2. **AUTOMATE**: Enforceable rule that belongs in ESLint, TypeScript, schema validation, or a CI test instead of markdown.
3. **KEEP (compress)**: Genuinely non-obvious constraint the machine cannot infer; tighten to 1 crisp line.

Report estimated token reduction (%) and propose exact deletions + lint/test replacements before editing.`,
    variables: [
      { name: 'docs_scope', label: 'Docs / instruction files', placeholder: 'AGENTS.md, CLAUDE.md, .cursorrules, docs/' },
    ],
    anatomy: [
      { label: 'Prose as negative asset', explanation: 'Captures Poteto\'s core insight: bloated rule docs hurt accuracy and consume significant context budget on every turn.' },
      { label: 'Docs-to-CI migration', explanation: 'Deterministic lint/type gates enforce rules with 100% reliability at 0 prompt-token cost.' },
      { label: 'Token-savings estimate', explanation: 'Quantifies the context budget reclaimed for actual code reasoning.' },
    ],
    tags: ['poteto', 'no-prose', 'token-savings', 'ci-gates', 'hygiene'],
    originNote: 'Based on Lauren Tan (@poteto) viral /no-prose negative-asset documentation methodology.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'poteto-playwright-visual-loop',
    title: 'Poteto Playwright Visual Self-Verification Loop',
    sourceId: 'poteto',
    author: 'Lauren Tan (Poteto)',
    authorHandle: '@poteto',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Drives UI edits through real browser screenshots, DOM overflow checks, and iterative visual bug fixes.',
    whenToUse: 'Any UI change where unit tests pass yet layout clipping, contrast, or spacing might still be broken.',
    avoidWhen: 'Headless CLI tools or backend APIs with no rendered interface.',
    prompt: `After implementing {{ui_change}}, visually verify it yourself in a real headless browser before declaring done:

1. Serve the app locally at {{preview_url}}.
2. Capture screenshots across both key viewports (420px sidebar + 1400px desktop) and both Light and Dark themes.
3. Programmatically assert:
   - 0 console errors / 0 uncaught exceptions
   - \`document.documentElement.scrollWidth <= document.documentElement.clientWidth\` (no horizontal overflow)
   - Key interactive states (search, drawer open, hover/focus, empty state) render cleanly.
4. Inspect every screenshot critically for alignment, contrast, truncation, or awkward whitespace. Fix any defect, re-capture, and summarize verified artifacts.`,
    variables: [
      { name: 'ui_change', label: 'UI change implemented', placeholder: 'Prompt Atlas dual-mode sidebar and ghost-text editor' },
      { name: 'preview_url', label: 'Local preview URL', placeholder: 'http://127.0.0.1:8771/view/' },
    ],
    anatomy: [
      { label: 'Automated DOM assertions', explanation: 'Pairs visual judgment with exact programmatic zero-overflow and zero-error checks.' },
      { label: 'Theme x Viewport matrix', explanation: 'Catches dark-mode contrast defects and narrow-sidebar wrapping immediately.' },
      { label: 'Fix-then-recapture loop', explanation: 'Prevents stopping after merely noticing a visual flaw.' },
    ],
    tags: ['poteto', 'playwright', 'visual-qa', 'frontend', 'verification'],
    originNote: 'Based on Lauren Tan (@poteto) automated browser self-verification loop workflow.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 7. Tibo · Karpathy · Thariq · Viktor Oddy (6)
  // =========================================================================
  {
    id: 'leader-tibo-taste-spec',
    title: 'Tibo "Taste as a Spec" (Zero-Scaffolding)',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Encodes senior engineering judgment up front so frontier models run natively without brittle scaffolding.',
    whenToUse: 'Guiding frontier reasoning agents on autonomous features where rigid step scripts hold the model back.',
    avoidWhen: 'Small legacy models that genuinely need step-by-step procedural babysitting.',
    prompt: `I will state the goal and my **taste invariants**—you own the execution strategy. No rigid micro-steps.

Goal:
{{goal}}

Senior judgment / Taste invariants (non-negotiable):
- {{invariant_1}}
- {{invariant_2}}
- Avoid race conditions, silent failure swallowing, and leaky abstractions.
- Prefer boring, readable, native primitives over clever frameworks or fragile prompt wrappers.

Verification:
Prove the invariants hold using real checks before finishing. Note any architectural trade-off you made where two good options competed.`,
    variables: [
      { name: 'goal', label: 'High-level goal', placeholder: 'Add offline-first caching and background refresh for external prompt packs.' },
      { name: 'invariant_1', label: 'Taste invariant 1', placeholder: 'Never block initial UI render waiting on filesystem or CLI calls.' },
      { name: 'invariant_2', label: 'Taste invariant 2', placeholder: 'Degrade gracefully with a concise inline warning on malformed external JSON.' },
    ],
    anatomy: [
      { label: 'Scaffolding is coping', explanation: 'Mirrors Tibo\'s OpenAI Codex insight: trust frontier reasoning with clear outcomes instead of brittle checklists.' },
      { label: 'Taste moved upstream', explanation: 'Captures senior review standards before generation so human PR review stops being the bottleneck.' },
      { label: 'Trade-off visibility', explanation: 'Surfaces judgment calls instead of hiding them silently inside generated diffs.' },
    ],
    tags: ['tibo', 'codex', 'taste-as-spec', 'zero-scaffolding', 'senior-judgment'],
    originNote: 'Community synthesis distilled from Tibo Sottiaux (@thsottiaux, OpenAI Codex) talks on native reasoning and taste as a spec.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-4-pillars',
    title: 'Karpathy 4-Pillar Coding Guidelines',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'The canonical 4 behavioral guardrails: Think Before Coding, Simplicity First, Surgical Changes, Goal-Driven Execution.',
    whenToUse: 'Drop directly into CLAUDE.md, AGENTS.md, or prepend to any high-stakes coding session.',
    avoidWhen: 'Pure creative copywriting with no code output.',
    prompt: `# Karpathy Behavioral Guardrails

1. **Think Before Coding**
   - Do not make unstated assumptions. If a requirement is ambiguous, list interpretations and ask before guessing.
   - Surface simpler alternatives when the requested approach looks overbuilt.

2. **Simplicity First**
   - Write the absolute simplest readable solution (100 lines over a bloated 1,000-line abstraction).
   - No speculative factories, configurability, or generalized helpers for one-time needs.

3. **Surgical Changes**
   - Keep diffs minimal and strictly tied to the task.
   - Do not refactor, reformat, or delete adjacent code you were not asked to change.
   - Clean up unused imports/helpers only if YOUR edit made them unused.

4. **Goal-Driven Execution**
   - Convert vague goals into verifiable checks (tests, assertions, reproducible output).
   - Run the check and confirm pass before declaring completion.

Apply these guardrails to: {{task}}`,
    variables: [
      { name: 'task', label: 'Task', placeholder: 'Add keyboard navigation (arrows + Enter + Esc) to the command palette.' },
    ],
    anatomy: [
      { label: 'Stops silent assumptions', explanation: 'Targets Karpathy\'s #1 LLM coding complaint: guessing wrong and writing 500 lines before asking.' },
      { label: 'Complexity ceiling', explanation: 'Directly counters enterprise abstraction bloat favored by unguided LLMs.' },
      { label: 'Surgical diff hygiene', explanation: 'Prevents accidental side-effect regressions in neighboring working code.' },
    ],
    tags: ['karpathy', 'claude-md', 'surgical-changes', 'simplicity', 'guardrails'],
    originNote: 'Packaged from Andrej Karpathy\'s widely cited LLM coding pitfalls and community karpathy-guidelines.md.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-autoresearch',
    title: 'Karpathy Autoresearch Metric-Loop',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6'],
    summary: 'Turns optimization into a disciplined experiment loop: 1 hypothesis -> benchmark -> keep improvement or revert.',
    whenToUse: 'Performance tuning, search relevance ranking, prompt-eval hill climbing, or bundle-size reduction.',
    avoidWhen: 'Tasks with no measurable objective metric yet.',
    prompt: `Run an autonomous **experiment loop** to optimize {{metric}} on {{target_files}}.

Setup:
- Baseline command: {{benchmark_command}}
- Immutable files (do NOT touch eval/harness): {{locked_files}}

Loop (max {{iterations}} experiments):
1. Record the current baseline score and log it in a compact markdown table.
2. Form ONE isolated hypothesis (one small change per trial).
3. Apply the edit, run {{benchmark_command}}, capture exact score.
4. **Keep** the change only if the metric strictly improves with tests green; otherwise **revert** immediately to last best.
5. After all trials, report the baseline -> final delta and the single biggest winning insight.`,
    variables: [
      { name: 'metric', label: 'Objective metric', placeholder: 'Top-3 prompt matcher MRR (higher is better)' },
      { name: 'target_files', label: 'Mutable files', placeholder: 'src/core/matcher.mjs' },
      { name: 'benchmark_command', label: 'Eval command', placeholder: 'node --test tests/matcher-bench.mjs' },
      { name: 'locked_files', label: 'Locked eval files', placeholder: 'tests/matcher-bench.mjs' },
      { name: 'iterations', label: 'Max trials', placeholder: '5', defaultValue: '5' },
    ],
    anatomy: [
      { label: 'Locked eval harness', explanation: 'Stops reward hacking by forbidding edits to the benchmark itself.' },
      { label: 'Strict keep-or-revert', explanation: 'Guarantees monotonic metric progress and clean experiment history.' },
      { label: 'One variable per trial', explanation: 'Reveals which change actually moved the needle.' },
    ],
    tags: ['karpathy', 'autoresearch', 'benchmark', 'optimization', 'experiment-loop'],
    originNote: 'Inspired by Andrej Karpathy\'s autoresearch hill-climbing loop methodology.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-interview-first',
    title: 'Thariq (@trq212) Interview-First Spec Builder',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Front-loads 20-40 sharp discovery questions into a clean SPEC.md before writing a single line of code.',
    whenToUse: 'New apps, greenfield features, or product specs where hidden edge cases destroy velocity later.',
    avoidWhen: 'Well-defined bug fixes with clear repro steps.',
    prompt: `I want to build: {{idea}}

Do NOT write code yet. Interview me thoroughly using structured, targeted questions (target 15-30 total, batched 5 per round) to uncover:
- User workflows, edge cases, and failure states
- Data model & persistence tradeoffs
- Tech stack, dependencies, and performance constraints
- UI/UX polish & keyboard ergonomics
- Non-goals and explicit v1 cutline

Avoid trivial questions you can infer. After each batch, wait for my answers. When we finish, write the distilled specification to \`SPEC.md\`.`,
    variables: [
      { name: 'idea', label: 'Product / feature idea', placeholder: 'A CLI + Orca sidebar tool for curating and optimizing prompts.' },
    ],
    anatomy: [
      { label: 'Front-loaded thinking', explanation: 'Thariq\'s core Claude Code insight: answering hard questions upfront beats debugging wrong code later.' },
      { label: 'Batched cadence', explanation: '5 questions per round keeps dialogue brisk without overwhelming a single wall of text.' },
      { label: 'SPEC.md artifact', explanation: 'Persists alignment outside transient chat history so fresh sessions can execute accurately.' },
    ],
    tags: ['thariq', 'claude-code', 'interview', 'spec', 'discovery'],
    originNote: 'Based on Thariq Shihipar (@trq212) "Let Claude interview you" Claude Code prompting technique.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-thin-prompt-notes',
    title: 'Thariq Thin Prompts + implementation-notes.md',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Pairs a lean execution prompt with thick persistent artifacts and a live implementation-notes.md decision log.',
    whenToUse: 'Complex multi-turn spec executions where you want full visibility into agent decisions without reading every tool call.',
    avoidWhen: 'Quick single-file tweaks.',
    prompt: `Implement {{spec_path}}. Keep our chat updates thin and our workspace artifacts thorough.

As you build, maintain a running \`implementation-notes.md\` recording:
1. **Decisions Not in Spec**: Every ambiguity you resolved and the default you chose.
2. **Trade-offs & Rejected Alternatives**: Why you picked approach A over B.
3. **Deviations**: Anywhere reality forced a change from {{spec_path}}.
4. **Human Review Hotspots**: Exact \`file:line\` locations I should inspect first.

Run {{verify_command}} before finishing and link the final status at the bottom of \`implementation-notes.md\`.`,
    variables: [
      { name: 'spec_path', label: 'Spec file path', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
      { name: 'verify_command', label: 'Verify command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Thin prompt, thick artifact', explanation: 'Keeps working memory clean while preserving durable decisions across session compactions.' },
      { label: 'Black-box prevention', explanation: 'Surfaces un-specced choices the agent made silently during autonomous runs.' },
      { label: 'Review hotspot map', explanation: 'Turns a 1,000-line diff into a 3-minute targeted human audit.' },
    ],
    tags: ['thariq', 'artifacts', 'implementation-notes', 'reviewability', 'claude-code'],
    originNote: 'Based on Thariq Shihipar (@trq212) "Thin prompts, thick artifacts" and implementation-notes.md pattern.',
    sourceUrl: '',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-oddy-editorial-frontend',
    title: 'Viktor Oddy High-Craft Frontend One-Shot',
    sourceId: 'thought-leaders',
    author: 'Viktor Oddy',
    authorHandle: '@viktoroddy',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Pro'],
    summary: 'Cinematic editorial UI prompt uniting strong art direction, typographic contrast, surface depth, and purposeful motion.',
    whenToUse: 'Landing pages, product dashboards, design showcases, or Orca panels that must look award-worthy on shot #1.',
    avoidWhen: 'Strict legacy admin tables locked to an unchangeable corporate Bootstrap theme.',
    prompt: `Design and build {{page_or_panel}} with flagship editorial craftsmanship—no generic SaaS templates or boilerplate card grids.

Art Direction:
- Visual mood: {{mood}}
- Palette tokens (CSS variables): Warm paper/obsidian surfaces, crisp 1px hairline borders, one sharp signature accent, restrained semantic tones.
- Typography: Expressive display hierarchy paired with clean readable body copy and \`tabular-nums\` on every metric.
- Above-the-fold composition: Clear focal anchor, generous rhythm, immediate interactive utility (not empty hero filler).
- Motion: One cohesive reveal choreography + subtle tactile hover/focus states honoring \`prefers-reduced-motion\`.

Execution rules:
- Use {{tech_stack}}. Zero dead buttons or placeholder lorem ipsum.
- Ensure seamless Light & Dark theme support and crisp responsive layout from 420px to 1440px with zero horizontal overflow.`,
    variables: [
      { name: 'page_or_panel', label: 'Page / UI component', placeholder: 'Prompt Atlas Studio & Curated Library interface' },
      { name: 'mood', label: 'Aesthetic direction', placeholder: 'Swiss Editorial Studio (warm alabaster paper / carbon graphite, vermilion accent)' },
      { name: 'tech_stack', label: 'Tech stack', placeholder: 'Vanilla HTML + CSS custom properties + ES modules (zero CDN)' },
    ],
    anatomy: [
      { label: 'Concrete art direction', explanation: 'Replaces weak "modern clean UI" prompts with specific palette, border, and typographic physics.' },
      { label: 'Above-the-fold utility', explanation: 'Focuses visual punch right where users land instead of wasting space on generic banners.' },
      { label: 'Real-content & reduced-motion', explanation: 'Prevents lorem-ipsum mockups and respects user accessibility preferences.' },
    ],
    tags: ['oddy', 'frontend', 'editorial', 'ui-craft', 'one-shot', 'motion'],
    originNote: 'Community synthesis inspired by Viktor Oddy (@viktoroddy) high-craft frontend and one-shot design prompting workflows.',
    sourceUrl: 'https://oneshotted.io/c/viktoroddy',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // 8. Li Jigang — Humanities & Lisp-DSL Suite (5)
  // =========================================================================
  {
    id: 'ljg-hanyu-xinjie',
    title: 'Hanyu Xinjie (Lisp Metaphor Card)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Uses a Lisp defun pipeline to reinterpret an everyday term with sharp satire, vivid metaphor, and a minimalist editorial SVG card.',
    whenToUse: 'Explaining cultural phenomena, jargon, or social concepts memorably with literary wit.',
    avoidWhen: 'Strict legal definitions or dry technical specifications requiring literal precision.',
    prompt: `;; Adapted from Li Jigang's Lisp-DSL Hanyu Xinjie pattern
(defun new-language-teacher ()
  "Sharp thinker, deeply human, fluent in plain speech and irony"
  (voice . ("Oscar Wilde" "Lu Xun" "Wang Shuo"))
  (craft . (penetrating metaphor concise-wit))
  (avoid . (academic-jargon empty-platitudes)))

(defun reinterpret-word (user-term)
  "Reveal the hidden social truth behind a familiar word"
  (let* ((essence    (strip-mask user-term))
         (critique   (wry-satire essence))
         (metaphor   (everyday-image critique))
         (one-liner  (distill-single-sentence metaphor)))
    (render-card user-term one-liner)))

(defun render-card (term line)
  "Output a crisp editorial card (minimalist paper palette, balanced negative space)"
  (format :markdown
    (title term)
    (sub-gloss "Etymology / Literal -> Real-world meaning")
    (core-quote line)
    (optional-svg "400x600 clean monochrome typography card, if SVG rendering is available")))

;; Start: interpret the term below
(reinterpret-word "{{term}}")`,
    variables: [
      { name: 'term', label: 'Word or concept to reinterpret', placeholder: 'Meeting / Involution / Technical Debt' },
    ],
    anatomy: [
      { label: 'Lisp-DSL framing', explanation: 'Uses nested S-expressions to express persona, transformation pipeline, and output layout with crisp modularity.' },
      { label: 'Multi-step literary pipe', explanation: 'Moves from stripping surface euphemism to wry irony, concrete imagery, and one memorable sentence.' },
      { label: 'Editorial card output', explanation: 'Forces drastic compression so only the sharpest insight survives inside the card.' },
    ],
    tags: ['li-jigang', 'lisp', 'metaphor', 'humanities', 'card', 'svg'],
    originNote: 'Community adaptation inspired by Li Jigang open-source prompt patterns (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-hammer-of-questions',
    title: 'Hammer of Questions (Socratic Inquiry)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Strikes past comfortable opinions with Lisp-structured Socratic questions to expose hidden premises and contradictions.',
    whenToUse: 'Stress-testing personal beliefs, essays, product positioning, or fuzzy career/strategy questions.',
    avoidWhen: 'Quick factual lookups where you simply want a direct answer.',
    prompt: `;; Adapted from Li Jigang's Socratic inquiry Lisp-DSL pattern
(defun question-hammer ()
  "A calm Socratic interrogator—never flatters, never rushes to solve"
  (stance . (curious rigorous incisive))
  (aim    . expose-hidden-premises))

(defun strike (statement)
  "Crack open an assumption across 4 deliberate layers"
  (let ((surface   (restate-charitably statement))
        (premises  (uncover-unstated-axioms surface))
        (tension   (find-internal-contradiction premises))
        (next-asks (ask-3-sharp-questions tension)))
    (list :mirror surface :axioms premises :tension tension :questions next-asks)))

(strike "{{claim}}")`,
    variables: [
      { name: 'claim', label: 'Belief, thesis, or problem statement', placeholder: 'We need more features before launching to our first users.' },
    ],
    anatomy: [
      { label: 'Charitable mirror first', explanation: 'Reflects the claim accurately before testing its foundations, avoiding straw-man critiques.' },
      { label: 'Axiom excavation', explanation: 'Separates what you explicitly said from the hidden worldview propping it up.' },
      { label: 'Three sharp strikes', explanation: 'Leaves thinking space for the human instead of dumping a pre-chewed lecture.' },
    ],
    tags: ['li-jigang', 'lisp', 'socratic', 'thinking', 'humanities', 'philosophy'],
    originNote: 'Community adaptation inspired by Li Jigang X post on Hammer of Questions (x.com/lijigang_com/status/1899668063836082644).',
    sourceUrl: 'https://x.com/lijigang_com/status/1899668063836082644',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-feynman-essence-card',
    title: 'Feynman Essence & Plain-Speech Card',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Strips jargon into vivid everyday analogies while preserving exact underlying mechanism and limits.',
    whenToUse: 'Learning a hard concept, writing clear docs, or explaining technical ideas to non-specialists.',
    avoidWhen: 'Formal proofs or RFCs that require exact mathematical notation.',
    prompt: `;; Adapted from Li Jigang's plain-speech Feynman card pattern
(defun plain-speech-explainer ()
  "Speak like a wise friend over coffee—zero jargon fog, zero dumbing down"
  (principles . (first-principles vivid-analogy honest-boundary)))

(defun explain-concept (concept audience)
  (let* ((core       (one-sentence-truth concept))
         (analogy    (everyday-story core audience))
         (mechanism  (how-it-actually-works concept))
         (limit      (where-the-analogy-breaks analogy)))
    (format :card
      (section "One-Line Essence" core)
      (section "Plain-Speech Analogy" analogy)
      (section "Real Mechanism" mechanism)
      (section "Analogy Boundary" limit))))

(explain-concept "{{concept}}" "{{audience}}")`,
    variables: [
      { name: 'concept', label: 'Concept to explain', placeholder: 'Prompt prefix caching / CRDTs / Backpressure' },
      { name: 'audience', label: 'Target reader', placeholder: 'smart product designer with no systems background', defaultValue: 'curious smart beginner' },
    ],
    anatomy: [
      { label: 'Plain speech without distortion', explanation: 'Pairs everyday imagery with the real mechanism so clarity never turns into misconception.' },
      { label: 'Explicit analogy boundary', explanation: 'Names exactly where the metaphor stops holding true—the hallmark of real understanding.' },
      { label: 'Card compression', explanation: 'Prevents bloated essay sprawl and yields a shareable study artifact.' },
    ],
    tags: ['li-jigang', 'lisp', 'feynman', 'plain-speech', 'humanities', 'writing'],
    originNote: 'Community adaptation inspired by Li Jigang knowledge-card prompts (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-methodology-distiller',
    title: 'Methodology Distiller (Lisp Framework)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reverse-engineers messy domain experience into a crisp, memorable framework with atomic levers and anti-patterns.',
    whenToUse: 'Turning scattered notes, retrospectives, or tacit craft into a repeatable playbook.',
    avoidWhen: 'Raw fact collection where imposing a model prematurely hides nuance.',
    prompt: `;; Adapted from Li Jigang's methodology-distiller pattern
(defun methodology-architect ()
  "Distill chaotic craft into a small, memorable, falsifiable mental model"
  (constraints . (max-4-pillars actionable-levers no-buzzword-soup)))

(defun distill-method (domain raw-notes)
  (let* ((root-tension (identify-core-contradiction domain raw-notes))
         (pillars      (synthesize-3-to-4-pillars root-tension))
         (levers       (map-one-concrete-action pillars))
         (anti-pattern (name-how-experts-fail domain)))
    (emit :structured-card
      :name         (memorable-title pillars)
      :core-tension root-tension
      :model        (pair pillars levers)
      :trap         anti-pattern)))

(distill-method "{{domain}}" "{{raw_notes}}")`,
    variables: [
      { name: 'domain', label: 'Domain or craft', placeholder: 'Code review in fast-moving AI engineering teams' },
      { name: 'raw_notes', label: 'Raw experience / notes', placeholder: 'Paste scattered observations, lessons, or retro bullets...' },
    ],
    anatomy: [
      { label: 'Core tension anchor', explanation: 'Every durable methodology resolves a real trade-off rather than listing generic tips.' },
      { label: '4-pillar ceiling', explanation: 'Keeps frameworks memorable enough to actually use during real work.' },
      { label: 'Failure mode naming', explanation: 'Including the expert trap makes the model self-correcting.' },
    ],
    tags: ['li-jigang', 'lisp', 'methodology', 'framework', 'humanities', 'writing'],
    originNote: 'Community adaptation inspired by Li Jigang methodology prompts (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-word-etymology-story',
    title: 'Word Etymology & Micro-Story Card',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Unpacks a word through root etymology, a memorable micro-story, and a look-alike contrast pair.',
    whenToUse: 'Deep vocabulary learning, cross-language nuance study, or crafting evocative copy.',
    avoidWhen: 'Quick dictionary synonym checks.',
    prompt: `;; Adapted from Li Jigang's vocabulary-card Lisp-DSL pattern
(defun etymology-storyteller ()
  "Turn a dry word into an unforgettable scene rooted in history"
  (style . (warm concrete visual)))

(defun craft-word-card (word)
  (let* ((roots    (split-etymology word))
         (image    (core-visual-root roots))
         (story    (write-3-sentence-scene word image))
         (contrast (compare-with-near-synonym word)))
    (format :card
      (section "Roots & Lineage" roots)
      (section "Mental Image" image)
      (section "3-Sentence Story" story)
      (section "Nuance Contrast" contrast))))

(craft-word-card "{{word}}")`,
    variables: [
      { name: 'word', label: 'Word to study', placeholder: 'serendipity / ephemeral / heuristic' },
    ],
    anatomy: [
      { label: 'Visual root anchor', explanation: 'Attaches abstract spelling to a concrete historical image for durable recall.' },
      { label: '3-sentence story cap', explanation: 'Keeps emotional resonance high without rambling.' },
      { label: 'Near-synonym contrast', explanation: 'Sharpens precision by showing what the word is NOT.' },
    ],
    tags: ['li-jigang', 'lisp', 'etymology', 'story', 'humanities', 'card'],
    originNote: 'Community adaptation inspired by Li Jigang word-card prompt style (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt',
    version: '1.0',
    origin: 'builtin',
  },
];

/**
 * Returns localized view of categories, sources, and built-in prompts.
 * English strings come directly from this file; zh-CN overlays apply strictly from catalog-i18n-zh.mjs.
 */
export function getLocalizedCatalog(lang = 'en') {
  const isZh = String(lang || '').toLowerCase().startsWith('zh');
  if (!isZh) {
    return {
      version: CATALOG_VERSION,
      updatedAt: CATALOG_UPDATED_AT,
      categories: CATEGORIES.map((c) => ({ ...c })),
      sources: SOURCES.map((s) => ({ ...s })),
      prompts: BUILTIN_PROMPTS.map((p) => ({
        ...p,
        variables: p.variables.map((v) => ({ ...v })),
        anatomy: p.anatomy.map((a) => ({ ...a })),
        bestModels: [...p.bestModels],
        tags: [...p.tags],
      })),
    };
  }

  const zhCats = ZH_CATALOG.categories || {};
  const zhSrcs = ZH_CATALOG.sources || {};
  const zhPrompts = ZH_CATALOG.prompts || {};

  return {
    version: CATALOG_VERSION,
    updatedAt: CATALOG_UPDATED_AT,
    categories: CATEGORIES.map((c) => ({ ...c, ...(zhCats[c.id] || {}) })),
    sources: SOURCES.map((s) => ({ ...s, ...(zhSrcs[s.id] || {}) })),
    prompts: BUILTIN_PROMPTS.map((p) => {
      const ov = zhPrompts[p.id];
      if (!ov) return { ...p };
      const varOverrides = ov.variables || {};
      return {
        ...p,
        title: ov.title || p.title,
        summary: ov.summary || p.summary,
        whenToUse: ov.whenToUse || p.whenToUse,
        avoidWhen: ov.avoidWhen || p.avoidWhen,
        prompt: ov.prompt || p.prompt,
        originNote: ov.originNote || p.originNote,
        variables: p.variables.map((v) => ({
          ...v,
          ...(varOverrides[v.name] || {}),
        })),
        anatomy: Array.isArray(ov.anatomy) ? ov.anatomy.map((a) => ({ ...a })) : p.anatomy.map((a) => ({ ...a })),
        bestModels: [...p.bestModels],
        tags: Array.isArray(ov.tags) ? [...p.tags, ...ov.tags.filter((t) => !p.tags.includes(t))] : [...p.tags],
      };
    }),
  };
}

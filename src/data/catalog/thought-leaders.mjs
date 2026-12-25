// Curated Thought Leaders prompt pack: 16 prompts from Andrej Karpathy, Thariq Shihipar, and Tibo Sottiaux.
// English-only per repository language policy. Chinese overlays live in ./zh/thought-leaders.mjs.

export const THOUGHT_LEADERS_PROMPTS = [
  // =========================================================================
  // Tibo Sottiaux (@thsottiaux) — 4 prompts (1 kept + 3 new)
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
    id: 'leader-tibo-scaffolding-review',
    title: 'Tibo Scaffolding-is-Coping Audit',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'refactor-clean',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Audits agent harnesses, wrapper scripts, and prompt chains to delete brittle heuristics holding frontier models back.',
    whenToUse: 'Upgrading an agent workflow to a newer model tier when legacy retries, parsers, or checklists feel heavy.',
    avoidWhen: 'Hard security/permission boundaries enforced in code (never remove real access controls).',
    prompt: `Audit **{{harness_scope}}** through the lens: **"Scaffolding is coping, not scaling."**

Target model generation now powering this workflow: {{target_model}}

For every wrapper, prompt rule, retry loop, summarization hack, or custom parser in scope, classify it into:
1. **DELETE (capability overhang)**: Heuristics added to babysit older models that now constrain native reasoning or burn tokens.
2. **SIMPLIFY TO PRIMITIVE**: Brittle multi-step orchestration replaceable by one clean tool, schema, or direct repo file read.
3. **KEEP (real invariant)**: Deterministic sandboxing, permission gates, cost/token caps, or external verification checks that code—not prompts—must own.

Output:
- A table listing each component, why it likely existed, verdict (\`DELETE\` / \`SIMPLIFY\` / \`KEEP\`), and risk of removal.
- A minimal eval command to prove task quality stays equal or improves after stripping dead scaffolding.`,
    variables: [
      { name: 'harness_scope', label: 'Harness / wrapper / prompt dir', placeholder: 'src/agent/orchestrator.ts and prompts/' },
      { name: 'target_model', label: 'Current frontier model', placeholder: 'GPT-6.3-Astra / Claude Opus 4.6' },
    ],
    anatomy: [
      { label: 'Capability-overhang hunt', explanation: 'Targets old prompt hacks that quietly choke newer models instead of helping them.' },
      { label: 'Real-invariant protection', explanation: 'Separates disposable steering prose from non-negotiable security and sandbox gates.' },
      { label: 'Eval-backed subtraction', explanation: 'Proves removing scaffolding preserves or boosts outcome quality.' },
    ],
    tags: ['tibo', 'codex', 'harness-cleanup', 'capability-overhang', 'primitives'],
    originNote: 'Synthesized from Tibo Sottiaux (@thsottiaux) talks on removing legacy agent scaffolding for stronger models.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-tibo-agentic-ux-craft',
    title: 'Tibo Agentic UX Craft Pass',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Reviews or builds AI-powered UI around steering clarity, trust calibration, latency feel, and zero-friction recovery.',
    whenToUse: 'Polishing coding-agent interfaces, command palettes, review surfaces, or AI workflow panels.',
    avoidWhen: 'Static marketing sites with no agentic or interactive loop.',
    prompt: `Perform an **Agentic UX Craft Pass** on: **{{surface}}**

User job & stakes: {{user_job}}

Audit and tighten these 5 agent-era UX dimensions:
1. **Intent & Steering Speed**: Can the user express what they want—and interrupt or redirect mid-run—without filling out a clunky wizard?
2. **Evidence & Trust Calibration**: Does the UI show *what* actually ran (files, diffs, command proof) clearly enough that humans review decisions instead of re-reading everything?
3. **Calm Latency & Progress**: Replace noisy spinners or fake log dumps with terse state transitions showing the exact active step and blockers.
4. **Reversibility & Low-Friction Recovery**: Undo, retry-with-context, or inspect-raw-diff in 1 click when the agent misses.
5. **Visual Restraint**: Clean typographic hierarchy, crisp hairline separation, calm neutral surfaces, tabular counters, and zero decorative AI sparkle clutter.

Output: Top 5 high-impact UX upgrades ordered by leverage, then implement the approved changes and verify in a real browser.`,
    variables: [
      { name: 'surface', label: 'Agentic UI surface', placeholder: 'Sidebar prompt runner with diff preview and cancel button' },
      { name: 'user_job', label: 'Core user job', placeholder: 'Dispatch scoped fixes and verify diffs fast across 3 parallel worktrees.' },
    ],
    anatomy: [
      { label: 'Interruptibility & recovery', explanation: 'Prioritizes human steering speed over flashy autonomous theater.' },
      { label: 'Decision-level reviewability', explanation: 'Surfaces diffs, checks, and proof so human taste scales past raw typing speed.' },
      { label: 'Anti-sparkle restraint', explanation: 'Strips cliché AI chrome in favor of sharp utilitarian engineering craft.' },
    ],
    tags: ['tibo', 'agentic-ux', 'product-taste', 'steering', 'ui-craft'],
    originNote: 'Community synthesis inspired by Tibo Sottiaux (@thsottiaux) principles on Codex ergonomics and human-agent product taste.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-tibo-repo-orientation',
    title: 'Tibo High-Signal Repo Orientation Brief',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Sonnet 4.6'],
    summary: 'Audits whether a repository is ready for autonomous agents—sharp entry points, verified commands, clear intent, zero dead heuristics.',
    whenToUse: 'Onboarding coding agents to a repository or diagnosing why agents repeatedly guess wrong in a codebase.',
    avoidWhen: 'Single-file scripts where structure is immediately self-evident.',
    prompt: `Audit **{{repo_path}}** for **agent readiness** and produce a tight Repo Orientation Brief (max 1 page).

Inspect the real codebase (manifests, scripts, CI, tests, existing \`AGENTS.md\`/\`CLAUDE.md\`, git history) and report:
1. **Verified Primitive Commands**: Exact single-test, full-test, typecheck, lint, and build commands—run the cheapest read/check command to confirm it actually works.
2. **Architecture Spine**: 4-6 bullets naming true entry points, state owners, and boundary contracts.
3. **Orientation Blockers**: Ambiguous naming, duplicate entry points, undocumented invariants, flaky tests, or missing deterministic checks that force agents to guess.
4. **Minimum Repo Fixes (Top 3)**: The 3 highest-leverage repo improvements (better script, concise \`AGENTS.md\` delta, or lint/test gate) that eliminate repeated agent mistakes permanently.

Do NOT dump directory trees or rewrite existing docs. Cite exact \`file:line\` evidence for every finding.`,
    variables: [
      { name: 'repo_path', label: 'Repository or package path', placeholder: '.' },
    ],
    anatomy: [
      { label: 'Verified runnable primitives', explanation: 'Tests commands directly so agents never stall on stale README invocations.' },
      { label: 'Fix the repo, not the prompt', explanation: 'Eliminates repeated confusion structurally via clean entry points and deterministic checks.' },
      { label: '1-page signal cap', explanation: 'Protects working context from sprawling directory listings and prose essays.' },
    ],
    tags: ['tibo', 'codex', 'repo-readiness', 'orientation', 'agents-md'],
    originNote: 'Community synthesis inspired by Tibo Sottiaux (@thsottiaux) views on repository readiness and clean primitives.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Andrej Karpathy (@karpathy) — 6 prompts (2 kept + 4 new)
  // =========================================================================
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
    originNote: 'Packaged from Andrej Karpathy\'s LLM coding observations via forrestchang/andrej-karpathy-skills.',
    sourceUrl: 'https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md',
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
    originNote: 'Inspired by Andrej Karpathy\'s open-source autoresearch autonomous experiment loop.',
    sourceUrl: 'https://github.com/karpathy/autoresearch',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-think-before-coding',
    title: 'Karpathy Think-Before-Coding Check',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Surfaces hidden assumptions, competing interpretations, confusion, and simpler alternatives before a single line is written.',
    whenToUse: 'Ambiguous tickets, subtle tradeoffs, or requests where guessing wrong wastes an entire implementation pass.',
    avoidWhen: 'Crystal-clear typo fixes or mechanical single-line edits.',
    prompt: `Apply **Think Before Coding** to: {{request}}

Do NOT edit files yet. Before implementing anything:
1. **State assumptions explicitly**: List every assumption you are making (inputs, edge cases, callers, persistence, error behavior).
2. **Surface multiple interpretations**: If the request can reasonably mean 2+ things, present each briefly with its tradeoff — never pick silently.
3. **Push back when warranted**: If a simpler or more direct approach beats what I asked for, say so plainly.
4. **Stop when confused**: Name exactly what is unclear or inconsistent in the repo/spec and ask crisp questions instead of plowing ahead.

Wait for my confirmation before writing code. (Bias toward caution over speed for non-trivial work.)`,
    variables: [
      { name: 'request', label: 'Task or requirement', placeholder: 'Add soft-delete and restore support for workspace items.' },
    ],
    anatomy: [
      { label: 'Zero silent picks', explanation: 'Directly counters LLM tendency to guess an interpretation and write 500 lines before asking.' },
      { label: 'Explicit pushback permission', explanation: 'Invites simpler counter-proposals when the prompt itself overcomplicates the task.' },
      { label: 'Confusion management', explanation: 'Turns hidden inconsistencies into crisp upfront questions.' },
    ],
    tags: ['karpathy', 'assumptions', 'think-before-coding', 'alignment', 'tradeoffs'],
    originNote: 'Distilled from Pillar 1 of forrestchang/andrej-karpathy-skills CLAUDE.md and Karpathy\'s X post.',
    sourceUrl: 'https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-simplicity-anti-bloat',
    title: 'Karpathy Simplicity-First Anti-Bloat Pass',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'refactor-clean',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Applies the "could 200 lines be 50?" senior-engineer test to strip speculative features, single-use wrappers, and fake safety.',
    whenToUse: 'After LLM-generated code feels bloated, overly configurable, or wrapped in premature abstractions.',
    avoidWhen: 'Real external boundary validation or multi-caller abstractions earning their keep.',
    prompt: `Run a **Simplicity First** anti-bloat pass on: {{target_code}}

Verify command: {{verify_command}}

Apply every rule strictly:
- **No unrequested features** or speculative "extensibility" hooks.
- **No abstractions for single-use code** (factories, base classes, managers, strategy interfaces with 1 caller).
- **No unrequested configurability** or fallback knobs.
- **No error handling for impossible scenarios** inside already-validated internal paths.
- **The 200 -> 50 rule**: Ask *"Would a senior engineer say this is overcomplicated?"* If 200 lines could cleanly be 50 without losing clarity or real error safety, rewrite it.

Output: (1) Each bloat cut with line count saved, (2) Simplified edit, (3) Verified output of {{verify_command}}.`,
    variables: [
      { name: 'target_code', label: 'File or diff to simplify', placeholder: 'src/lib/cache-manager.ts' },
      { name: 'verify_command', label: 'Test command', placeholder: 'npm test -- cache' },
    ],
    anatomy: [
      { label: '200 -> 50 compression test', explanation: 'Gives a concrete trigger for cutting enterprise-style bloat favored by unguided models.' },
      { label: 'Single-use abstraction ban', explanation: 'Removes wrappers and factories added strictly for hypothetical future reuse.' },
      { label: 'Impossible-case purge', explanation: 'Deletes noisy defensive boilerplate while keeping real boundary validation.' },
    ],
    tags: ['karpathy', 'simplicity', 'anti-bloat', 'refactor', 'minimalism'],
    originNote: 'Distilled from Pillar 2 of forrestchang/andrej-karpathy-skills CLAUDE.md.',
    sourceUrl: 'https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-surgical-diff',
    title: 'Karpathy Surgical Diff Discipline',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Enforces the test: every changed line traces directly to the user request — clean only orphans YOUR change created.',
    whenToUse: 'Editing sensitive legacy modules, shared files, or multi-contributor repos where orthogonal churn causes regressions.',
    avoidWhen: 'Explicit repo-wide codemods or scheduled dead-code removal campaigns.',
    prompt: `Apply **Surgical Changes** to execute: {{edit_task}}

Strict diff contract:
- **Touch only what you must.** Every changed line in \`git diff\` must trace directly to {{edit_task}}.
- **Do NOT** "improve" adjacent code, comments, or formatting.
- **Do NOT** refactor code that already works.
- **Match existing style** even if you personally prefer another idiom.
- **Orphan rule**: Remove imports, variables, or helpers ONLY if *your* edit made them unused.
- If you notice **pre-existing dead code**, mention it in a short note at the end — do NOT delete it.

Verification gate: Inspect \`git diff\`, flag and revert any stray line not traceable to {{edit_task}}, run {{verify_command}}, and report both diff summary and untouched dead code spotted.`,
    variables: [
      { name: 'edit_task', label: 'Exact change requested', placeholder: 'Fix timezone off-by-one inside parseBillingDate() only.' },
      { name: 'verify_command', label: 'Test command', placeholder: 'npm test -- billing-date' },
    ],
    anatomy: [
      { label: 'Line-traceability test', explanation: 'Makes scope discipline auditable in one quick pass over git diff.' },
      { label: 'Orphan-only cleanup', explanation: 'Prevents accidental deletion of pre-existing code the model misunderstood.' },
      { label: 'Mention, never delete', explanation: 'Surfaces legacy debt safely without mixing cleanup into a bug fix.' },
    ],
    tags: ['karpathy', 'surgical-diff', 'minimal-diff', 'legacy-safe', 'hygiene'],
    originNote: 'Distilled from Pillar 3 of forrestchang/andrej-karpathy-skills CLAUDE.md.',
    sourceUrl: 'https://github.com/forrestchang/andrej-karpathy-skills/blob/main/CLAUDE.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-software-3-spec',
    title: 'Karpathy Software 3.0 (LLM-as-Compiler) Spec',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Architects hybrid apps splitting deterministic Software 1.0 code, learned 2.0 weights, and natural-language 3.0 prompt programs.',
    whenToUse: 'Designing AI-native products, workflows, or agent architectures where guessing what belongs in prompts vs code causes fragility.',
    avoidWhen: 'Purely deterministic CRUD apps with zero LLM runtime behavior.',
    prompt: `Architect **{{system_name}}** using Andrej Karpathy's **Software 3.0** model (natural language = program, context window = RAM, weights = CPU).

Goal & constraints:
{{goal_and_constraints}}

Design the 4 layers clearly:
1. **1.0 / 2.0 / 3.0 Split**: Assign every capability strictly to:
   - **Software 1.0 (deterministic code)**: Exact invariants, permissions, parsers, retries, billing, verification gates.
   - **Software 2.0 (model weights)**: Perception, ranking, embeddings, learned classifiers.
   - **Software 3.0 (prompt programs)**: High-judgment synthesis, steering, ambiguous transforms.
2. **Context-as-RAM Budget**: Specify what lives permanently in RAM vs loaded on demand vs stored externally (disk/DB), keeping signal high and drift low.
3. **Human-AI Autonomy Slider**: Where the user stays in the loop (fast visual/diff verification, partial autonomy) vs fully automated loops.
4. **Declarative Goal -> Check Loop**: Convert each task into \`[Step] -> verify: [objective check]\` so the model iterates autonomously without brittle micro-management.

Output: Compact architecture table, top 2 failure modes of the 3.0 layer, and the 1.0 guardrails locking them down.`,
    variables: [
      { name: 'system_name', label: 'AI-native system or feature', placeholder: 'Autonomous PR Triage & Patch Verifier' },
      { name: 'goal_and_constraints', label: 'Goal & hard constraints', placeholder: 'Low false-positive reviews, <$0.05/PR, zero unapproved merges.' },
    ],
    anatomy: [
      { label: '1.0 / 2.0 / 3.0 boundary', explanation: 'Stops putting deterministic auth or math inside stochastic prompts.' },
      { label: 'Context window as RAM', explanation: 'Forces disciplined memory paging rather than dumping whole repos into every call.' },
      { label: 'Autonomy slider + checks', explanation: 'Pairs fast human audit UX with tight declarative verification loops.' },
    ],
    tags: ['karpathy', 'software-3-0', 'llm-compiler', 'architecture', 'context-ram'],
    originNote: 'Community synthesis inspired by Andrej Karpathy\'s Software 3.0 framework and agentic engineering talks.',
    sourceUrl: 'https://x.com/karpathy',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Thariq Shihipar (@trq212) — 6 prompts (2 kept + 4 new)
  // =========================================================================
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
    sourceUrl: 'https://x.com/trq212',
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
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-skill-progressive-disclosure',
    title: 'Thariq Progressive-Disclosure SKILL.md',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Designs skills as structured folders (SKILL.md + references/ + assets/ + scripts/) with 3-layer progressive disclosure.',
    whenToUse: 'Packaging team workflows, SDK quirks, or pitfalls into reusable Claude Code / agent skills without bloating context.',
    avoidWhen: 'One-off inline prompts you will never reuse across sessions.',
    prompt: `Package **{{skill_purpose}}** as a **Progressive-Disclosure Skill folder** — NOT one bloated markdown dump.

Raw knowledge / pitfalls / scripts to include:
{{raw_material}}

Folder layout (keep context rot at zero):
- \`SKILL.md\` — Frontmatter (\`name\`, trigger-sharp \`description\`) + crisp activation workflow (target <200 lines).
- \`references/\` — Deep API details, edge cases, and pitfall lists loaded **on demand** only when needed.
- \`assets/\` — Copy-ready templates/boilerplate (never pasted inline into \`SKILL.md\`).
- \`scripts/\` — Deterministic helpers the agent executes instead of reinventing.

Apply the **3-layer progressive disclosure** test:
1. **Discovery**: Can the model tell *exactly when* to invoke (and NOT invoke) this skill from \`description\` alone?
2. **Activation**: Does \`SKILL.md\` guide the decision path cleanly with pointers to exact \`references/\` files?
3. **On-Demand Deep Dive**: Are heavy schemas, tables, and rare edge cases pushed strictly into \`references/\`?

Output the folder tree, complete \`SKILL.md\`, and concise file briefs for \`references/\`, \`assets/\`, and \`scripts/\`.`,
    variables: [
      { name: 'skill_purpose', label: 'Skill purpose', placeholder: 'Internal GraphQL schema migration & breaking-change checker' },
      { name: 'raw_material', label: 'Gotchas / docs / scripts', placeholder: 'Paste SDK quirks, common errors, or script notes...' },
    ],
    anatomy: [
      { label: 'Folder, not giant prompt', explanation: 'Reflects Claude Code team practice: treat a skill as an on-demand module with code and docs.' },
      { label: 'Trigger-sharp description', explanation: 'Discovery relies purely on frontmatter metadata before the body ever enters context.' },
      { label: 'Zero context rot', explanation: 'Keeps always-loaded context tiny while making deep references instantly reachable.' },
    ],
    tags: ['thariq', 'claude-code', 'skill-md', 'progressive-disclosure', 'context-hygiene'],
    originNote: 'Distilled from Thariq Shihipar (@trq212) Claude Code team lessons on authoring Skills.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-html-prototype-first',
    title: 'Thariq Interactive HTML Prototype-First',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Builds a throwaway interactive single-file HTML mockup to nail flows and feel before touching backend or repo code.',
    whenToUse: 'New products, tricky multi-step UX, or dashboards where visual iteration beats abstract text specs.',
    avoidWhen: 'Pure backend APIs or minor CSS tweaks inside an existing page.',
    prompt: `Before modifying our real codebase or backend, build a standalone **interactive HTML prototype** for: **{{product_flow}}**

Core journeys to click through:
{{key_journeys}}

Rules:
- Single self-contained HTML file (inline CSS + JS, realistic mock data, zero external CDN or build step).
- Wire real **interactive states**: switching tabs, submitting forms, filtering, empty/error states, modals, and keyboard shortcuts.
- Do NOT touch production source files, DB schemas, or APIs yet.
- Aim for clean, intentional visual hierarchy so we can judge *how it actually feels* rather than debating wireframes in prose.

Iteration loop:
1. Deliver the prototype path and 3 focused UX questions for me to test right away.
2. Iterate quickly on layout and flow until the interaction feels right.
3. Only after approval, slice the locked UX into small repo implementation tasks.`,
    variables: [
      { name: 'product_flow', label: 'Product or UI flow', placeholder: 'Multi-agent review inbox with inline diff pins and batch approve' },
      { name: 'key_journeys', label: 'Core clickable flows', placeholder: 'Filter by status, inspect a pin, toggle side-by-side vs unified, export summary.' },
    ],
    anatomy: [
      { label: 'Feel before architecture', explanation: 'Catches clumsy flows in 5 minutes of clicking instead of after wiring APIs and stores.' },
      { label: 'Zero repo blast radius', explanation: 'Keeps exploratory churn inside one disposable HTML artifact.' },
      { label: 'Clean handoff to slicing', explanation: 'Locks UX decisions visually before dispatching small coding tasks.' },
    ],
    tags: ['thariq', 'claude-code', 'html-prototype', 'ux-first', 'iteration'],
    originNote: 'Based on Thariq Shihipar (@trq212) workflow: spec -> interview -> interactive HTML mockup -> small tasks.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-subagent-entropy-split',
    title: 'Thariq Subagent Entropy Decomposition',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Splits high-entropy exploration and independent subtasks into isolated subagents with preloaded skills and tight return contracts.',
    whenToUse: 'Large multi-subsystem investigations, parallel audits, or tasks where raw search output would pollute the main session.',
    avoidWhen: 'Tightly coupled sequential edits inside one file.',
    prompt: `Decompose **{{complex_goal}}** into low-entropy **subagent briefs** that protect our main session context.

Available skills / tools to preload (if applicable): {{available_skills}}

Rules for clean partitioning:
1. **Isolate high-entropy work**: Offload noisy file hunts, doc audits, log scans, and independent module builds into subagents so raw dumps never bloat the coordinator context.
2. **Preload only the matching skill(s)** per subagent (e.g., reviewer gets verification skill, researcher gets read-only fact-check skill) — zero kitchen-sink prompts.
3. **Disjoint ownership**: Each writer subagent owns an explicit, non-overlapping file list.
4. **Tight return contract**: Require each subagent to return ONLY: (a) distilled conclusion, (b) exact \`file:line\` evidence or command output, (c) blockers/unknowns — max 20 lines.

Output:
- Coordinator plan (parallel fan-out vs sequential dependency).
- Exact copy-ready prompt brief, preloaded skills, workspace mode (\`inherit\` vs isolated branch/worktree), and return contract for each subagent.`,
    variables: [
      { name: 'complex_goal', label: 'Complex task', placeholder: 'Audit auth, billing, and webhook modules for race conditions before v2 launch.' },
      { name: 'available_skills', label: 'Skills to preload', placeholder: 'security-and-hardening, code-review-and-quality, source-audit', defaultValue: 'none specified' },
    ],
    anatomy: [
      { label: 'Entropy containment', explanation: 'Prevents 50 tool calls of exploration noise from poisoning final synthesis quality.' },
      { label: 'Targeted skill preloading', explanation: 'Mirrors Claude Code subagent design: equip specialists with focused skills, not global sprawl.' },
      { label: '20-line return contract', explanation: 'Keeps the parent agent sharp even when fanning out across many siblings.' },
    ],
    tags: ['thariq', 'claude-code', 'subagents', 'decomposition', 'low-entropy'],
    originNote: 'Distilled from Thariq Shihipar (@trq212) Claude Code subagent + preloaded-skills patterns.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-compaction-checkpoint',
    title: 'Thariq Context-Hygiene Compaction Checkpoint',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Prevents context rot in long sessions by producing a crisp checkpoint before /compact, /clear, or /rewind.',
    whenToUse: 'Long debugging/feature threads showing attention drift, repeated mistakes, or switching to the next phase.',
    avoidWhen: 'Short fresh sessions under a few tool calls.',
    prompt: `We are fighting **context rot**. Before I run \`/compact\`, \`/clear\`, or \`/rewind\`, write a crisp **Session Checkpoint** (max 35 lines) preserving signal and dropping noise.

Recommended hygiene action: {{hygiene_action}}
(\`/compact\` = continue same task | \`/clear\` = fresh phase/task | \`/rewind\` = abandon bad branch)

Preserve ONLY:
1. **Locked Goal & Constraints**: Exact user request + non-negotiable rules.
2. **Confirmed Decisions**: What is settled (with exact file paths or spec refs).
3. **Current State & Modified Files**: Exact \`git status\` / changed paths + passing vs failing checks.
4. **Dead Ends (1 line each)**: Failed hypotheses already ruled out so the next turn never retries them.
5. **Next Exact Action**: One concrete first step + exact verification command.

Discard: raw tool dumps, superseded code drafts, resolved error logs, and conversational chatter.
State explicitly whether I should run \`/compact\`, \`/clear\`, or \`/rewind\` next — and **do NOT continue editing files** in this turn.`,
    variables: [
      { name: 'hygiene_action', label: 'Planned action (auto | /compact | /clear | /rewind)', placeholder: 'auto', defaultValue: 'auto' },
    ],
    anatomy: [
      { label: 'Anti-context-rot discipline', explanation: 'Large windows still dilute attention; timely resets keep models crisp and accurate.' },
      { label: 'Dead-end breadcrumb list', explanation: 'Keeps the 1-line lesson from failed attempts without dragging along 500 lines of old logs.' },
      { label: 'Explicit action recommendation', explanation: 'Matches /compact, /clear, or /rewind to whether the task continues, switches, or backtracks.' },
    ],
    tags: ['thariq', 'claude-code', 'context-rot', 'compact', 'session-hygiene'],
    originNote: 'Distilled from Thariq Shihipar (@trq212) session-hygiene guidance (/compact, /clear, /rewind).',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Iteration 6 X-Shared Prompts — Karpathy (+4), Thariq (+4), Tibo (+3)
  // =========================================================================
  {
    id: 'leader-karpathy-x-llm-wiki',
    title: 'Karpathy LLM Wiki (Compile Sources into Markdown Vault)',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns an agent into a knowledge compiler maintaining an interlinked Markdown wiki instead of stateless per-query RAG.',
    whenToUse: 'Building a compounding research vault, paper collection, or product knowledge base inside Obsidian or a git repo.',
    avoidWhen: 'One-off lookup of a single short PDF you will never revisit.',
    prompt: `Set up and operate a persistent **LLM Wiki** inside {{vault_path}} (following Andrej Karpathy's idea: *"Obsidian is the IDE; the LLM is the programmer; the wiki is the codebase"*).

Layout:
- \`raw/\` — Immutable source docs (articles, papers, transcripts). Never alter files here.
- \`wiki/\` — Interlinked Markdown pages (entities, concepts, syntheses, comparisons) using \`[[page-name]]\` links, owned and maintained by you.
- \`index.md\` — One-line summary map of every wiki page (read this first on every task).
- \`log.md\` — Append-only chronological log of every ingest, query, and lint pass.

Supported operations (requested action: {{operation}}):
- **INGEST**: Read each new source in \`raw/\` completely, extract core claims, create/update entity & concept pages in \`wiki/\`, flag contradictions with older claims, and update \`index.md\` + \`log.md\`.
- **QUERY**: Answer strictly from compiled \`wiki/\` pages (citing \`[[links]]\`), filing genuinely valuable synthesis answers back into \`wiki/\`.
- **LINT**: Detect broken \`[[links]]\`, orphaned pages, outdated notes, and contradictions; propose clean repairs.

Inspect {{vault_path}} first and draft the concise \`CLAUDE.md\` / \`AGENTS.md\` rules before running {{operation}}.`,
    variables: [
      { name: 'vault_path', label: 'Vault / folder path', placeholder: '~/knowledge/research-vault' },
      { name: 'operation', label: 'Operation (SETUP | INGEST | QUERY | LINT)', placeholder: 'SETUP', defaultValue: 'SETUP' },
    ],
    anatomy: [
      { label: 'Compile vs RAG', explanation: 'Pays reading cost once to build compounding cross-linked knowledge instead of re-chunking raw docs every query.' },
      { label: 'Immutable raw/ boundary', explanation: 'Guarantees original sources never drift or get overwritten by agent summaries.' },
      { label: 'Explicit INGEST/QUERY/LINT', explanation: 'Keeps long-running knowledge bases coherent, linked, and contradiction-aware.' },
    ],
    tags: ['karpathy', 'llm-wiki', 'obsidian', 'knowledge-base', 'pkm', 'x-viral'],
    originNote: 'Adapted from Andrej Karpathy\'s April 2026 LLM Wiki GitHub Gist idea file.',
    sourceUrl: 'https://gist.github.com/karpathy/442a6bf555914893e9891c11519de94f',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-x-ramble-distill',
    title: 'Karpathy 10-Minute Voice Ramble -> Clean Spec',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts structured requirements, implicit constraints, and sharp open questions from a messy voice brain-dump.',
    whenToUse: 'After dictating a long unstructured stream-of-consciousness note where editing prose manually feels slow.',
    avoidWhen: 'You already have a polished written PRD or small 1-sentence ticket.',
    prompt: `Below is a raw, unstructured **voice ramble / brain dump**. Do NOT jump into implementation yet—extract the real signal cleanly while preserving every subtle constraint or preference I mentioned in passing.

Raw transcript:
{{ramble_transcript}}

Output (tight, zero filler):
1. **Core Goal (2 lines)**: What I actually want built or solved, in crisp plain words.
2. **Hard Constraints & Tastes**: Every negative constraint, edge case, UX preference, or non-goal buried inside the ramble.
3. **Structured Spec**: Organized into Goals, Key Flows/Components, Data/Interfaces, and Non-Goals.
4. **Contradictions & Gaps**: Anywhere my ramble contradicted itself or left a critical decision vague—phrase as at most 5 numbered questions with recommended defaults.

Wait for my quick confirmation before writing code.`,
    variables: [
      { name: 'ramble_transcript', label: 'Raw voice transcript / brain dump', placeholder: 'Paste raw dictated thoughts here...' },
    ],
    anatomy: [
      { label: 'High-bandwidth input', explanation: 'Turns messy voice dumps into dense context without forcing manual outlining first.' },
      { label: 'Buried-constraint recovery', explanation: 'Rescues side remarks ("oh yeah, definitely don\'t touch X") that hurried typing usually drops.' },
      { label: 'Contradiction surfacing', explanation: 'Catches shifting mid-ramble decisions before code hardens them.' },
    ],
    tags: ['karpathy', 'voice-ramble', 'brain-dump', 'spec', 'alignment', 'x-viral'],
    originNote: 'Inspired by Andrej Karpathy\'s X workflow sharing long voice-ramble prompts for high-context mind melds.',
    sourceUrl: 'https://x.com/karpathy',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-x-deep-reading',
    title: 'Karpathy Deep-Reading & Paper Companion',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Studies a dense paper or book chapter via first-principles breakdown, historical lineage, steel-manned critiques, and active quizzes.',
    whenToUse: 'Truly mastering a technical paper, classic textbook chapter, or foundational essay instead of skimming a shallow summary.',
    avoidWhen: 'Quickly scanning release notes or grabbing a single API parameter.',
    prompt: `Act as my **deep-reading companion** for {{source_title}}. Help me genuinely understand it from first principles—do NOT give a shallow TL;DR.

Section / excerpt to study:
{{excerpt}}

Walk through these 5 layers:
1. **Core Problem & Context**: What specific pain or prior limitation existed right before this work?
2. **First-Principles Mechanics**: Rebuild the central mechanism step by step in plain speech (plus 1 tiny toy numeric or code trace so I can feel the math/logic move).
3. **Hidden Assumptions & Steel-Man Critique**: What must be true for the argument to hold? Give the strongest informed objection.
4. **Connections**: 2-3 adjacent ideas or systems sharing the same structural shape (verified references only—cut anything uncertain).
5. **Active Comprehension Check**: Ask me 3 sharp "what breaks if we remove X?" questions and wait for my answers before moving on.`,
    variables: [
      { name: 'source_title', label: 'Paper / book chapter', placeholder: 'Attention Is All You Need — Section 3.2' },
      { name: 'excerpt', label: 'Excerpt or core claim', placeholder: 'Paste the paragraph, formula, or key section...' },
    ],
    anatomy: [
      { label: 'Toy trace grounding', explanation: 'Turns abstract notation into concrete intuition you can mentally execute.' },
      { label: 'Steel-manned counter-view', explanation: 'Prevents passive nodding by exposing real assumptions and failure limits.' },
      { label: 'Active retrieval quiz', explanation: 'Converts passive reading into tested understanding via counterfactual questions.' },
    ],
    tags: ['karpathy', 'deep-reading', 'papers', 'first-principles', 'learning', 'x-viral'],
    originNote: 'Community adaptation inspired by Andrej Karpathy\'s X notes on reading papers and books deeply with LLMs.',
    sourceUrl: 'https://x.com/karpathy',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-karpathy-x-micro-essence',
    title: 'Karpathy Atomic First-Principles Essence (microgpt Style)',
    sourceId: 'thought-leaders',
    author: 'Andrej Karpathy',
    authorHandle: '@karpathy',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Distills a complex algorithm or subsystem into a tiny dependency-free runnable file capturing the pure essence.',
    whenToUse: 'Learning a complex system, verifying an architectural idea, or stripping away framework magic to see how it really works.',
    avoidWhen: 'Shipping production services requiring auth, observability, and hardened dependencies.',
    prompt: `Distill **{{concept_or_system}}** down to its pure **atomic essence** in {{language}} (inspired by Karpathy's \`microgpt.py\` ethos: everything else is just efficiency).

Target line budget: ~{{line_budget}} lines, **zero external dependencies**, single self-contained file.

Rules:
1. Include ONLY the irreducible core mechanics (no framework wrappers, CLI polish, logging scaffolding, or performance hacks).
2. Keep every variable name transparent and annotate *why* each non-obvious step exists in 1 short line.
3. End with a built-in deterministic smoke run (\`main\`) printing observable output proving the mechanism genuinely executes end to end.
4. After the file, list in 3 bullets what production systems add purely for speed, scale, or safety (so the boundary between essence and plumbing stays crystal clear).`,
    variables: [
      { name: 'concept_or_system', label: 'Algorithm or subsystem', placeholder: 'RAFT leader election + log replication simulator' },
      { name: 'language', label: 'Language', placeholder: 'Python 3', defaultValue: 'Python 3' },
      { name: 'line_budget', label: 'Target lines', placeholder: '200', defaultValue: '200' },
    ],
    anatomy: [
      { label: 'Zero-dependency purity', explanation: 'Eliminates library black boxes so every single line of logic is inspectable.' },
      { label: 'Executable proof run', explanation: 'Forces real working semantics rather than illustrative pseudocode.' },
      { label: 'Essence vs plumbing split', explanation: 'Teaches cleanly which parts are fundamental theory vs scale optimizations.' },
    ],
    tags: ['karpathy', 'microgpt', 'first-principles', 'minimalism', 'learning', 'x-viral'],
    originNote: 'Inspired by Andrej Karpathy\'s single-file minimal implementation philosophy (microgpt / minbpe / llm.c).',
    sourceUrl: 'https://x.com/karpathy',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-x-ask-user-interview',
    title: 'Thariq Reverse-Interview Spec (AskUserQuestion)',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reads a rough spec and relentlessly interviews you for unknown unknowns before writing the final spec for a clean build session.',
    whenToUse: 'Right after jotting a brief 1-paragraph SPEC.md, before burning tokens building the wrong edge cases.',
    avoidWhen: 'Fully specified bug fixes with unambiguous repro steps.',
    prompt: `Read {{spec_path}} and **interview me in detail** (using interactive structured questions / \`AskUserQuestion\` if available) about literally anything ambiguous, risky, or unstated—especially the "unknown unknowns" I haven't thought of yet.

Rules:
1. Do NOT write implementation code in this session.
2. Skip trivial questions you can answer by reading the codebase yourself.
3. Ask sharp, non-obvious questions covering technical tradeoffs, UI/UX edge cases, failure recovery, permissions, state transitions, and explicit v1 non-goals.
4. Keep interviewing round by round until we reach genuine completeness (not just 3 polite questions).
5. When aligned, overwrite/finalize {{spec_path}} with a crisp, self-contained spec ready to execute in a **fresh clean session**.`,
    variables: [
      { name: 'spec_path', label: 'Draft spec file path', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
    ],
    anatomy: [
      { label: 'Unknown-unknown discovery', explanation: 'Targets the exact blind spots humans miss in one-line feature briefs.' },
      { label: 'Multi-round completeness', explanation: 'Pushes past superficial 3-question check-ins until real tradeoffs lock.' },
      { label: 'Fresh-session handoff', explanation: 'Separates messy spec discovery from crisp implementation execution.' },
    ],
    tags: ['thariq', 'trq212', 'claude-code', 'interview', 'askuserquestion', 'x-viral'],
    originNote: 'Adapted from Thariq Shihipar (@trq212) viral X workflow using AskUserQuestion to finish SPEC.md.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-x-impl-notes-html',
    title: 'Thariq Live implementation-notes.html White-Box Log',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns silent agent decisions into a clean visual implementation-notes.html report as the spec gets built.',
    whenToUse: 'Multi-step spec implementations where you want effortless human review of hidden tradeoffs and spec deviations.',
    avoidWhen: 'Tiny 5-line edits where the diff already explains everything.',
    prompt: `Implement {{spec_path}} and, **while you work**, keep a running \`{{notes_file}}\` (clean standalone HTML with inline CSS—zero external CDN, crisp scannable sections).

Update \`{{notes_file}}\` continuously with:
1. **Decisions Not in Spec**: Every silent gap you filled, the default chosen, and alternatives rejected.
2. **Things You Had to Change**: Unexpected codebase realities or existing files modified beyond the original plan.
3. **Trade-offs & Known Limits**: Honest compromises made for speed, simplicity, or compatibility.
4. **Review Hotspots**: Exact \`file:line\` pointers and what I should inspect closely first.
5. **Verification Evidence**: Commands executed and concise pass/fail results.

Keep final chat reply terse and link \`{{notes_file}}\` plus {{verify_cmd}} outcome.`,
    variables: [
      { name: 'spec_path', label: 'Spec file to implement', placeholder: 'SPEC.md', defaultValue: 'SPEC.md' },
      { name: 'notes_file', label: 'HTML notes path', placeholder: 'implementation-notes.html', defaultValue: 'implementation-notes.html' },
      { name: 'verify_cmd', label: 'Verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'White-boxing silent choices', explanation: 'Exposes the exact assumptions an autonomous agent makes between tool calls.' },
      { label: 'HTML visual scannability', explanation: 'Makes reviewing tradeoffs, diffs, and hotspots far faster than scrolling raw chat logs.' },
      { label: 'Running update mandate', explanation: 'Captures context while fresh rather than fabricating retrospective summaries at the end.' },
    ],
    tags: ['thariq', 'trq212', 'implementation-notes', 'html', 'white-box', 'x-viral'],
    originNote: 'Adapted from Thariq Shihipar (@trq212) viral X prompt maintaining implementation-notes.html during builds.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-x-see-like-an-agent',
    title: 'Thariq "Seeing Like an Agent" Tool & Action-Space Audit',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits an agent\'s tools, error messages, state transitions, and cache prefix stability from inside the model\'s point of view.',
    whenToUse: 'An agent repeatedly misuses tools, loops on ambiguous errors, or suffers cache misses across mode switches.',
    avoidWhen: 'One-off static prompts with zero tool definitions.',
    prompt: `Audit **{{agent_harness}}** from the model's point of view (**"Seeing Like an Agent"**).

Inspect tool schemas, system prompt sections, error strings, and state transitions, then answer:
1. **Action-Space Friction**: Which tools overlap, carry confusing parameters, or return terse/unhelpful errors that force blind retries?
2. **State-Transition Design**: Are mode switches (e.g., plan vs execute) needlessly swapping system prompts or models—breaking prompt caching—instead of using clean tool calls or reminders?
3. **Context Rot Hotspots**: Which tool outputs dump noisy walls of text into main history instead of returning terse pointers or delegating to a subagent?
4. **Prompt-Cache Boundary**: Separate static cacheable instructions from dynamic per-turn session data cleanly.

Output a prioritized table: \`Friction | What the Agent Sees Today | Recommended Tool/Harness Fix | Expected Token or Accuracy Gain\`.`,
    variables: [
      { name: 'agent_harness', label: 'Agent tools / harness path', placeholder: 'src/agent/tools/ and src/agent/prompt.ts' },
    ],
    anatomy: [
      { label: 'Model-centric UX lens', explanation: 'Fixes confusing schemas and errors directly instead of piling scolding rules into prompts.' },
      { label: 'Cache-safe state transitions', explanation: 'Protects prefix-cache hit rates when shifting modes like Plan -> Build.' },
      { label: 'Noise-containment check', explanation: 'Catches chatty tool outputs silently eroding attention quality.' },
    ],
    tags: ['thariq', 'trq212', 'claude-code', 'tool-design', 'prompt-caching', 'x-viral'],
    originNote: 'Distilled from Thariq Shihipar (@trq212) "Lessons from Building Claude Code: Seeing like an Agent."',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-thariq-x-verify-loop-design',
    title: 'Thariq Gather -> Act -> Verify Self-Correction Loop',
    sourceId: 'thought-leaders',
    author: 'Thariq Shihipar',
    authorHandle: '@trq212',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Structures an agent task explicitly around targeted context gathering, scoped action, and fast deterministic verification.',
    whenToUse: 'Complex tasks where agents tend to either guess before reading or stop right after editing without checking.',
    avoidWhen: 'Pure brainstorming questions with no verifiable artifact.',
    prompt: `Execute **{{task}}** using a strict **Gather -> Act -> Verify** loop:

1. **Gather Context (no edits yet)**:
   - Read only the files, callers, tests, and config directly relevant to {{task}}.
   - Summarize confirmed facts in 3-5 bullets; do not dump raw file contents.
2. **Take Targeted Action**:
   - Make the smallest clean edit satisfying the task and matching existing repo idioms.
   - Keep a short inline note of any assumption you had to make.
3. **Verify Work (mandatory self-correction)**:
   - Run {{verify_cmd}} (plus any targeted reproduction check).
   - If it fails, inspect the exact error, fix the root cause, and re-run (pause and report after 3 failed cycles instead of thrashing).

Close with: (a) what changed, (b) exact verification command & output, (c) remaining uncertainties.`,
    variables: [
      { name: 'task', label: 'Task to execute', placeholder: 'Fix duplicated toast stack when rapid push clicks fail.' },
      { name: 'verify_cmd', label: 'Fast deterministic check', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Explicit 3-phase cadence', explanation: 'Enforces the classic Claude Code core loop cleanly without heavy ceremony.' },
      { label: '3-cycle thrash breaker', explanation: 'Stops endless retry spirals when an external issue blocks progress.' },
      { label: 'Observed-only closeout', explanation: 'Replaces optimistic summaries with exact command proof.' },
    ],
    tags: ['thariq', 'trq212', 'claude-code', 'verify-loop', 'self-correction', 'x-viral'],
    originNote: 'Distilled from Thariq Shihipar (@trq212) Claude Code agent-loop talks and X notes.',
    sourceUrl: 'https://x.com/trq212',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-tibo-x-parallel-subagents-swarm',
    title: 'Tibo High-Concurrency Subagents (AGENTS.md Turbo Rule)',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Bounded, production-safe adaptation of Tibo\'s viral Codex parallel-subagents AGENTS.md prompt with explicit cap and ownership rules.',
    whenToUse: 'Speeding up large multi-module audits, migrations, or parallel test suites when you want controlled fan-out.',
    avoidWhen: 'Tight token budgets or sequential edits competing on the same file.',
    prompt: `Proactively look for ways to complete **{{goal}}** faster by spawning parallel subagents whenever beneficial—without waiting for explicit step-by-step approval or sacrificing quality.

Guardrails (unlike the reckless 128-subagent meme, stay bounded and cost-aware):
- **Concurrency cap**: Spawn at most **{{max_subagents}}** parallel subagents at once.
- **Disjoint ownership**: Every writer subagent owns a strictly non-overlapping slice of files. Keep readers read-only.
- **Compact brief + return contract**: Give each subagent exact file pointers, one deliverable, and a <=15-line evidence return shape.
- **No blind trust**: Independently verify integrated outputs by running {{verify_cmd}} before finishing.

State your planned slice table briefly, fan out in parallel, merge/reconcile cleanly, and report verified output plus any subagent dropouts.`,
    variables: [
      { name: 'goal', label: 'Parallelizable goal', placeholder: 'Audit all 12 API routes for authZ gaps and missing input validation' },
      { name: 'max_subagents', label: 'Max concurrent subagents', placeholder: '6', defaultValue: '6' },
      { name: 'verify_cmd', label: 'Final verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Quota-safe cap', explanation: 'Captures Tibo\'s parallel-speed thesis while preventing runaway usage from unbounded fan-out.' },
      { label: 'Non-overlapping slices', explanation: 'Prevents parallel workers from clobbering each other\'s diffs.' },
      { label: 'Coordinator verification', explanation: 'Makes parallel speed worthless without final integrated proof.' },
    ],
    tags: ['tibo', 'thsottiaux', 'codex', 'subagents', 'agents-md', 'x-viral'],
    originNote: 'Bounded adaptation of Tibo Sottiaux (@thsottiaux) viral X post on proactive parallel Codex subagents ("don\'t do this at home — destroys usage").',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-tibo-x-persistent-autonomous-run',
    title: 'Tibo Persistent-Mode Autonomous Delivery Contract',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Opus 4.6'],
    summary: 'Equips an autonomous coding run with a clear done predicate, checkpoint cadence, and strict stop conditions so it drives end-to-end.',
    whenToUse: 'Long multi-step Codex or Claude runs where you want full completion instead of timid mid-way check-ins.',
    avoidWhen: 'Ambiguous design tasks needing interactive human product taste first.',
    prompt: `Operate in **persistent autonomous mode** until **{{deliverable}}** is genuinely complete and verified.

Done predicate (all must hold):
{{done_criteria}}

Working agreement:
- Do NOT stop early just to summarize partial progress or ask permission for routine, reversible engineering steps.
- Resolve facts directly by reading the repo and running tools.
- Maintain a brief live checklist of remaining milestones; verify each milestone with real execution before advancing.
- **Stop ONLY if**: (a) an irreversible destructive action or missing credential requires human consent, (b) the same blocker fails 3 consecutive genuinely distinct attempts, or (c) the spec contains an irreconcilable contradiction.

Finish with one concise closeout: completed milestones, exact verification outputs, and any residual risks or skipped checks.`,
    variables: [
      { name: 'deliverable', label: 'End-to-end deliverable', placeholder: 'Implement pagination, tests, and empty states for the audit log view' },
      { name: 'done_criteria', label: 'Exact done predicate', placeholder: 'All unit tests pass, build exits 0, zero console errors across desktop and mobile.' },
    ],
    anatomy: [
      { label: 'Anti-premature-stop rule', explanation: 'Eliminates frustrating pauses that hand half-finished chores back to the human.' },
      { label: 'Objective done predicate', explanation: 'Gives the model an unambiguous stopping bar instead of fuzzy "looks good."' },
      { label: 'Hard safety stop gates', explanation: 'Keeps persistence safe around credentials, destructive ops, and dead-end loops.' },
    ],
    tags: ['tibo', 'thsottiaux', 'codex', 'persistent-mode', 'autonomy', 'x-viral'],
    originNote: 'Community adaptation inspired by Tibo Sottiaux (@thsottiaux) Codex persistent-mode and autonomous delivery shares.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-tibo-x-prompt-cache-fast-loop',
    title: 'Tibo Prompt-Cache-Friendly Fast Iteration Layout',
    sourceId: 'thought-leaders',
    author: 'Tibo Sottiaux',
    authorHandle: '@thsottiaux',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Splits static invariant prefix from volatile turn deltas so high-speed multi-turn agent loops hit cache and stay crisp.',
    whenToUse: 'Designing custom agent loops, CI bots, or heavy coding sessions experiencing slow latency or soaring token bills.',
    avoidWhen: 'Single-turn one-off questions with no repeated prefix.',
    prompt: `Refactor **{{prompt_or_harness}}** for **maximum prompt-cache hit rate and turn speed**.

Separate every element strictly into two zones:
1. **Frozen Static Prefix (top — byte-identical across turns)**:
   - Core role, invariants, tool schemas (deterministic sorted order), repository conventions, and static exemplars.
   - Remove timestamps, random UUIDs, dynamic counts, or volatile filenames from this zone!
2. **Volatile Delta Suffix (bottom — changes every turn)**:
   - Active timestamp, \`git status\`, latest diff/error, current user request, and ephemeral session notes.

Deliver:
- Exact before/after layout diagram marking the **cache boundary**.
- Every cache-busting dynamic token caught and relocated downward.
- Recommended verification check (token usage / cached-prefix ratio across 3 consecutive turns).`,
    variables: [
      { name: 'prompt_or_harness', label: 'Prompt builder or agent loop', placeholder: 'src/worker/system-prompt.ts' },
    ],
    anatomy: [
      { label: 'Frozen-prefix discipline', explanation: 'Even one dynamic timestamp at line 3 invalidates 90% of downstream prompt cache.' },
      { label: 'Deterministic tool ordering', explanation: 'Eliminates subtle JSON key/array churn across rebuilds.' },
      { label: 'Measurable cache ratio', explanation: 'Turns prompt hygiene into a verifiable latency and cost metric.' },
    ],
    tags: ['tibo', 'thsottiaux', 'codex', 'prompt-caching', 'latency', 'x-viral'],
    originNote: 'Community synthesis inspired by Tibo Sottiaux (@thsottiaux) Codex speed and prompt-caching notes on X.',
    sourceUrl: 'https://x.com/thsottiaux',
    version: '1.0',
    origin: 'builtin',
  },
  // Boris Cherny (Head of Claude Code) — 2026 Interviews & Playbooks (+10)
  {
    id: 'leader-boris-coworker-3-rules',
    title: 'Boris Cherny 3-Rule "Coworker" Prompt',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Gemini Neon'],
    summary: 'Drops rigid scaffolding and briefs a frontier model like a sharp coworker: exact outcome, calibrated effort, and self-verification.',
    whenToUse: 'Everyday feature work or fixes with frontier models where micromanaging steps hurts quality and wastes prompt effort.',
    avoidWhen: 'Legacy smaller models that genuinely still need step-by-step templates or strict few-shot formatting.',
    prompt: `Treat this like a concise handoff to a senior coworker — pick the cleanest implementation path yourself:

1. **Goal (what, not how)**: {{outcome}}
2. **Effort to spend**: {{effort_level}}
3. **How to verify you got it right**: Run \`{{verify_cmd}}\` and fix anything it catches until it passes cleanly.

Report back concisely with what changed and the fresh verification result.`,
    variables: [
      { name: 'outcome', label: 'Desired end result', placeholder: 'Make the CSV export stream rows without buffering the full file in RAM' },
      { name: 'effort_level', label: 'Reasoning effort & thoroughness', placeholder: 'High effort — check edge cases, backpressure, and cancellation' },
      { name: 'verify_cmd', label: 'Self-verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Outcome over micromanagement', explanation: 'Lets strong models apply their own architecture taste instead of fighting brittle steps.' },
      { label: 'Explicit effort dial', explanation: 'Matches thinking depth and token spend cleanly to task stakes.' },
      { label: 'Built-in proof loop', explanation: 'Verifies end results automatically instead of trusting first drafts.' },
    ],
    tags: ['boris', 'claude-code', 'coworker', 'minimal', 'verification'],
    originNote: 'Distilled from Boris Cherny (Head of Claude Code) 2026 interviews on prompting frontier models like a coworker.',
    sourceUrl: 'https://lexfridman.com/boris-cherny-katelyn-lesse',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-bitter-lesson-prune',
    title: 'Boris Cherny "Bitter Lesson" Prompt & CLAUDE.md Subtraction',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'refactor-clean',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Neon'],
    summary: 'Audits legacy system prompts or CLAUDE.md files after model upgrades and cuts obsolete scaffolding (inspired by deleting ~80% of Claude Code prompts).',
    whenToUse: 'Upgrading to a stronger frontier model or whenever CLAUDE.md / AGENTS.md has ballooned past 100 lines.',
    avoidWhen: 'Compliance, security, or regulatory policies that must remain explicitly enforced regardless of model strength.',
    prompt: `Apply **The Bitter Lesson** to **{{prompt_file}}** — assume the newest frontier model already knows general software engineering cleanly.

Target budget: **under {{line_budget}} lines** (no editing source code).

Audit every line and bucket it into:
1. **Delete (obsolete scaffolding)**: Generic reminders, hedging advice, step-by-step hand-holding, or rules newer models already follow natively.
2. **Keep (earned guardrails)**: Repo-specific commands, non-obvious architecture invariants, or mistakes this codebase actually repeated.
3. **Move out (wrong layer)**: Multi-step procedures that belong in on-demand skills or checks better enforced by lint/CI hooks.

Output the pruned draft, a deletion count with one-line rationales, and a short test plan to catch any regression before replacing the old file.`,
    variables: [
      { name: 'prompt_file', label: 'Prompt or rule file to prune', placeholder: 'CLAUDE.md (or AGENTS.md)' },
      { name: 'line_budget', label: 'Target line cap', placeholder: '80' },
    ],
    anatomy: [
      { label: 'Subtraction over accretion', explanation: 'Mirrors Anthropic deleting ~80% of legacy Claude Code system prompts as models improved.' },
      { label: 'Clean-slate test plan', explanation: 'Verifies deleted lines really were redundant instead of guessing.' },
      { label: 'Deterministic offloading', explanation: 'Pushes hard invariants into CI/hooks where they never rely on attention.' },
    ],
    tags: ['boris', 'bitter-lesson', 'claude-md', 'pruning', 'subtraction'],
    originNote: 'Inspired by Boris Cherny on Lex Fridman #507 & YC Lightcone describing deleting ~80% of legacy prompt scaffolding.',
    sourceUrl: 'https://lexfridman.com/boris-cherny-katelyn-lesse',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-verification-beats-prompting',
    title: 'Boris Cherny "Verification Beats Prompting" Harness',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Gemini Neon'],
    summary: 'Invests effort into building a fast end-to-end self-verification command/skill so the agent can prove its own work reliably.',
    whenToUse: 'A project lacks reliable automated checks, causing you to babysit AI diffs manually every turn.',
    avoidWhen: 'The repository already has fast end-to-end checks that cover the exact behavior in question.',
    prompt: `Before changing product logic in **{{app_or_feature}}**, build a crisp, repeatable **self-verification loop** that lets future agent sessions check their own work end to end.

What this verification check must cover:
{{checks_needed}}

Requirements:
1. Make it runnable with one deterministic command (fast enough to run after every edit).
2. Check real observable behavior (HTTP response, CLI exit code, rendered UI/DOM state, or data invariants) — no tautological mocks.
3. Fail loudly with actionable diagnostics showing exact expected vs actual output.
4. Run it once right now to prove it works, then summarize how to invoke it inside \`CLAUDE.md\` or a \`verify\` skill.`,
    variables: [
      { name: 'app_or_feature', label: 'App or subsystem needing checks', placeholder: 'Local billing API and webhook processor' },
      { name: 'checks_needed', label: 'Real behaviors to verify', placeholder: 'Signature rejection, idempotent replay handling, and clean 200 JSON responses' },
    ],
    anatomy: [
      { label: 'Infrastructure over prose', explanation: 'One reliable verification command multiplies quality far more than pages of prompt rules.' },
      { label: 'Real behavior assertions', explanation: 'Blocks hollow mock-only tests that pass while real flows fail.' },
      { label: 'Reusable compounding asset', explanation: 'Every future turn and subagent benefits immediately.' },
    ],
    tags: ['boris', 'verification', 'harness', 'feedback-loop', 'claude-code'],
    originNote: 'Distilled from Boris Cherny recurring guidance that giving Claude a way to verify its work is the highest-leverage tip.',
    sourceUrl: 'https://howborisusesclaudecode.com/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-long-horizon-intent',
    title: 'Boris Cherny High-Level Long-Horizon Delegation',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Gemini Neon', 'GPT-6.3-Astra'],
    summary: 'Shifts from micro-tasks ("fix this test") to ambitious ongoing intent ("keep the codebase healthy") backed by real telemetry and escalation bounds.',
    whenToUse: 'Mature codebases with solid CI and test suites where you want an agent tackling whole classes of reliability or debt problems.',
    avoidWhen: 'Greenfield prototypes with no test coverage or unclear quality bar.',
    prompt: `Operate at high-level ownership instead of patching one symptom at a time.

- **Mission**: {{health_goal}}
- **Ground-truth data source**: {{data_source}}
- **When to interrupt me**: {{escalation_rule}}

Be exhaustive: find systemic root causes (not retries, skips, or widened timeouts), keep each fix small and verified against fresh test runs, and deliver a concise summary grouped by root cause fixed plus anything intentionally deferred.`,
    variables: [
      { name: 'health_goal', label: 'Ambitious end-state mission', placeholder: 'Root-cause and eliminate recurring flaky tests across the CI suite' },
      { name: 'data_source', label: 'Authoritative signal or data', placeholder: 'Last 30 days of CI failure logs and local test output' },
      { name: 'escalation_rule', label: 'Decisions requiring human input', placeholder: 'Interrupt only for architectural changes, breaking API shifts, or deleted tests' },
    ],
    anatomy: [
      { label: 'Class-level ambition', explanation: 'Targets systemic health rather than single isolated symptoms.' },
      { label: 'Evidence-anchored prioritization', explanation: 'Bases work on real CI/log failure frequency instead of guessing.' },
      { label: 'Clean escalation contract', explanation: 'Interrupts humans strictly at high-leverage decision points.' },
    ],
    tags: ['boris', 'long-horizon', 'intent', 'delegation', 'claude-code'],
    originNote: 'Adapted from Boris Cherny on Lex Fridman #507 ("Keep the codebase healthy" / CI flake root-cause prompts).',
    sourceUrl: 'https://lexfridman.com/boris-cherny-katelyn-lesse',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-plan-then-auto-accept',
    title: 'Boris Cherny Plan-Mode-Then-One-Shot Execute',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Gemini Neon'],
    summary: 'Collaborates in Plan Mode until the plan is rock-solid, then switches to uninterrupted execution so the whole diff lands cleanly in one shot.',
    whenToUse: 'Non-trivial 3+ step features or refactors where upfront alignment saves multiple frustrating redo loops.',
    avoidWhen: 'Tiny single-line typo or color tweaks.',
    prompt: `Start in **Plan Mode** (read-only — do NOT edit files yet) for **{{task}}**.

Phase 1 (Align):
- Trace relevant files and dependencies first.
- Draft a crisp, step-by-step plan covering exact files touched, key risks/trade-offs, and how we will verify (\`{{verify_cmd}}\`).
- Pause and ask for my approval or edits until the plan is locked.

Phase 2 (One-Shot Execute — only after I approve):
- Execute the locked plan straight through in clean localized edits without pausing for routine steps.
- Run \`{{verify_cmd}}\`, fix any issue it uncovers, and report the concise diff summary and test output.`,
    variables: [
      { name: 'task', label: 'Multi-step feature or refactor', placeholder: 'Add cursor-based pagination to the audit log endpoint and UI table' },
      { name: 'verify_cmd', label: 'Verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Clear two-phase boundary', explanation: 'Spends cheap human attention refining the plan instead of untangling bad diffs.' },
      { label: 'One-shot momentum', explanation: 'Once aligned, avoids nagging confirmations on routine reversible steps.' },
    ],
    tags: ['boris', 'plan-mode', 'workflow', 'execution', 'claude-code'],
    originNote: 'Adapted from Boris Cherny Claude Code workflow shared on Lenny\'s Podcast & Pragmatic Engineer (2026).',
    sourceUrl: 'https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-claude-md-compound',
    title: 'Boris Cherny Post-Mistake CLAUDE.md Compounder',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Gemini Neon'],
    summary: 'Turns every real agent mistake into one tight, permanent rule inside CLAUDE.md so team error rates compound downward over time.',
    whenToUse: 'Immediately after fixing a mistake or reviewing a PR where the agent violated a subtle repository convention.',
    avoidWhen: 'One-off typos or random external outages with no generalizable lesson.',
    prompt: `We just caught this mistake: **{{mistake}}**.

Update **{{rules_file}}** so you never repeat it:
1. State the lesson in **1–2 concrete, verifiable lines** (positive preferred rule + exact command/path when relevant).
2. Check existing rules first — tighten or replace an existing line instead of appending duplicate prose.
3. Keep the whole file concise and strictly scoped to repository-wide truths (never narrate incident history).
4. Show me the exact minimal diff for approval.`,
    variables: [
      { name: 'mistake', label: 'Mistake just corrected', placeholder: 'Used raw UTC date strings instead of the shared helper in src/lib/time.ts' },
      { name: 'rules_file', label: 'Team rules file path', placeholder: 'CLAUDE.md' },
    ],
    anatomy: [
      { label: 'Compounding engineering loop', explanation: 'Every correction permanently improves future sessions for the entire team.' },
      { label: 'Anti-bloat constraint', explanation: 'Limits each addition to 1–2 crisp lines so CLAUDE.md stays lean and readable.' },
    ],
    tags: ['boris', 'claude-md', 'compounding', 'memory', 'rules'],
    originNote: 'Adapted from Boris Cherny & Anthropic team habit of updating CLAUDE.md after every recurring mistake.',
    sourceUrl: 'https://howborisusesclaudecode.com/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-demand-elegance',
    title: 'Boris Cherny "Demand Elegance" Post-Fix Pass',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Neon'],
    summary: 'Pauses after a non-trivial fix feels hacky to ask whether a cleaner, simpler, root-cause design exists without over-engineering.',
    whenToUse: 'A patch works and passes tests, yet relies on awkward flags, nested conditionals, or special cases that smell brittle.',
    avoidWhen: 'Already tiny, obvious 3-line fixes where refactoring would invent unnecessary abstraction.',
    prompt: `Pause and inspect the current change in **{{change_scope}}** with fresh eyes:

Knowing everything we just learned, **is there a noticeably cleaner, simpler, more elegant solution**?
- If the patch is already crisp and minimal, say so and stop — do NOT over-engineer.
- If it carries hacky special cases, duplicated branches, or band-aid flags, replace it with the clean root-cause design.
- Re-run \`{{verify_cmd}}\` afterward and confirm behavior is unchanged with zero weakened tests.

Briefly show before vs after complexity (lines/branches removed) and verification output.`,
    variables: [
      { name: 'change_scope', label: 'Files or diff just written', placeholder: 'Current uncommitted diff in src/sync/' },
      { name: 'verify_cmd', label: 'Verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Anti-hack pause', explanation: 'Catches brittle first-pass patches while full context is still fresh.' },
      { label: 'Anti-over-engineering exit', explanation: 'Explicitly permits keeping an already-simple solution untouched.' },
    ],
    tags: ['boris', 'elegance', 'refactoring', 'simplicity', 'claude-code'],
    originNote: 'Adapted from the "Demand Elegance" principle popularized in Boris Cherny CLAUDE.md workflow guides.',
    sourceUrl: 'https://howborisusesclaudecode.com/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-codebase-qa-onboard',
    title: 'Boris Cherny Read-Only Codebase Q&A Onboarding',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Gemini Helium', 'Claude Opus 4.6'],
    summary: 'Uses Claude Code first as a fast, zero-edit analyst to map how a feature works, recent git activity, and real call chains before modifying anything.',
    whenToUse: 'Joining an unfamiliar repo, revisiting old code, or checking how a subsystem is wired before designing a change.',
    avoidWhen: 'You already know the exact lines and just need a small edit.',
    prompt: `Answer **{{question_or_area}}** strictly in **read-only Q&A mode** (zero file edits).

Ground every claim directly in the repository:
1. Trace the exact entry point, call chain, and state/data flow with \`file:line\` citations.
2. Flag recent relevant changes from git history (if available) and any surprising gotchas or implicit coupling.
3. Explicitly note anything unverified or absent rather than guessing.

Keep the answer tight and scannable so I can decide whether to plan a change next.`,
    variables: [
      { name: 'question_or_area', label: 'Question or subsystem to inspect', placeholder: 'How is PaymentClient instantiated, retried, and mocked in tests?' },
    ],
    anatomy: [
      { label: 'Zero-edit safety', explanation: 'Prevents premature edits while you are still building mental models.' },
      { label: 'Line-cited facts', explanation: 'Forces actual source reading instead of confident memory guesses.' },
    ],
    tags: ['boris', 'onboarding', 'qa', 'codebase', 'read-only'],
    originNote: 'Adapted from Boris Cherny recommendation to start with read-only codebase Q&A before writing edits.',
    sourceUrl: 'https://www.lennysnewsletter.com/p/head-of-claude-code-what-happens',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-scheduled-maintenance',
    title: 'Boris Cherny Recurring Maintenance Routine (/schedule)',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Gemini Neon'],
    summary: 'Turns recurring repo hygiene — dead code, flake hunting, doc drift, or bundle bloat — into a small, safe scheduled routine.',
    whenToUse: 'Automating periodic codebase upkeep via /schedule or cloud routines instead of letting small debt pile up.',
    avoidWhen: 'Unverified experimental branches with no passing baseline test suite.',
    prompt: `Design and run a safe recurring maintenance routine (**{{cadence}}**) focused on **{{maintenance_focus}}**.

Guardrails for every automated run:
1. Start from a clean baseline check (\`{{verify_cmd}}\`). If baseline is red, report only — do NOT mask failures.
2. Pick at most 1–3 high-confidence, low-risk improvements with concrete evidence (unused exports, dead branches, stale doc links, or proven flake fixes).
3. Keep each change strictly isolated and re-run \`{{verify_cmd}}\` fresh.
4. Leave public behavior untouched; open/propose a crisp summary listing exact files changed, why each mattered, and anything skipped as risky.`,
    variables: [
      { name: 'maintenance_focus', label: 'Recurring hygiene target', placeholder: 'Dead code cleanup, stale docs, and bundle-size regressions' },
      { name: 'cadence', label: 'Schedule cadence', placeholder: 'Weekly (Monday morning)' },
      { name: 'verify_cmd', label: 'Baseline & post-check command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Clean-baseline gate', explanation: 'Stops scheduled bots from compounding on top of an already-broken build.' },
      { label: 'Bounded small batches', explanation: 'Caps edits to 1–3 provably safe wins per cycle so review stays effortless.' },
    ],
    tags: ['boris', 'schedule', 'maintenance', 'hygiene', 'automation'],
    originNote: 'Inspired by Boris Cherny 2026 X tips on putting dead-code cleanup, fuzzing, and doc upkeep on recurring routines.',
    sourceUrl: 'https://x.com/bcherny',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'leader-boris-parallel-worktree-delegation',
    title: 'Boris Cherny Parallel Worktree / Project Delegation',
    sourceId: 'thought-leaders',
    author: 'Boris Cherny',
    authorHandle: '@bcherny',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Gemini Neon', 'GPT-6.3-Astra'],
    summary: 'Splits 3–5 independent tasks cleanly across isolated git worktrees or cloud sessions so you review outcomes rather than waiting on one thread.',
    whenToUse: 'You have multiple unrelated features, bugs, or reviews ready to progress simultaneously without file contention.',
    avoidWhen: 'Tasks share heavy edits to the same core file or still need sequential spec discovery.',
    prompt: `Partition **{{task_list}}** across **{{worktree_count}}** isolated parallel sessions/worktrees so every track moves independently without waiting on the others.

For each session, emit a ready-to-paste self-contained brief containing:
1. **Branch / worktree scope**: Exact files owned and files strictly off-limits.
2. **Outcome & effort**: Plain coworker-style goal + expected depth.
3. **Self-verification**: Must pass \`{{verify_cmd}}\` fresh before reporting back.
4. **Escalation trigger**: Notify me only when blocked, ambiguous on architecture, or ready for diff review.

End with a merge order table noting any shared interface or contract to double-check during integration.`,
    variables: [
      { name: 'task_list', label: 'Tasks to parallelize', placeholder: '1) Fix export timeout; 2) Add dark-mode token test; 3) Update API docs; 4) Profile search indexer' },
      { name: 'worktree_count', label: 'Number of parallel tracks', placeholder: '4' },
      { name: 'verify_cmd', label: 'Per-track verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Zero-contention isolation', explanation: 'Assigns distinct worktrees and file slices so parallel runs never collide.' },
      { label: 'Self-contained briefs', explanation: 'Lets each parallel thread run autonomously and only ping when judgment is needed.' },
      { label: 'Explicit merge order', explanation: 'Surfaces subtle cross-track contract checks before final integration.' },
    ],
    tags: ['boris', 'parallel', 'worktrees', 'cloud-projects', 'claude-code'],
    originNote: 'Adapted from Boris Cherny workflow running 3–5 parallel git worktrees and cloud Claude Code project sessions.',
    sourceUrl: 'https://x.com/bcherny',
    version: '1.0',
    origin: 'builtin',
  },
];

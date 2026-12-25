// Curated Spellbook catalog module: Google Antigravity 2026 Official Docs (12 prompts).
export const ANTIGRAVITY_DOCS_PROMPTS = [
  {
    id: 'agy-four-part-spec',
    title: 'Antigravity 4-Part Task Specification',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Structures everyday coding prompts around Goal, Scope & Inputs, explicit negative Constraints, and a runnable Verification check.',
    whenToUse: 'Any non-trivial bug fix or feature request where vague wording would force the agent to guess files, limits, or done criteria.',
    avoidWhen: 'Quick conceptual Q&A with zero repository edits.',
    prompt: `Write this task as a crisp 4-part execution contract and complete it strictly inside scope:

1. **Goal**: {{goal}}
2. **Scope & Inputs**: Touch only {{scope_paths}}. Reuse existing helpers rather than creating parallel abstractions.
3. **Constraints**: {{negative_constraints}}
4. **Verification**: Prove completion by running \`{{verify_cmd}}\` and reporting the exact output.

If any requirement conflicts with the codebase, pause and surface the conflict before editing unrelated files.`,
    variables: [
      { name: 'goal', label: 'Exact desired outcome', placeholder: 'Add rate limiting to the /api/export endpoint' },
      { name: 'scope_paths', label: 'Target files or folders', placeholder: 'src/routes/export.ts and src/lib/limiter.ts' },
      { name: 'negative_constraints', label: 'Explicit things not to touch', placeholder: 'Do not add npm dependencies or alter database migrations' },
      { name: 'verify_cmd', label: 'Runnable verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Concrete blast radius', explanation: 'Naming exact files and helpers stops speculative wide-repo refactoring.' },
      { label: 'Explicit negative constraints', explanation: 'Saying what must stay untouched catches silent drift before diffs grow.' },
      { label: 'Runnable proof gate', explanation: 'Ending with a real command turns the agent into a self-checking loop.' },
    ],
    tags: ['antigravity', 'spec', 'constraints', 'verification', 'prompting'],
    originNote: 'Adapted from Google Antigravity Docs — Prompting and instructions (antigravity.google/docs/learn/prompting).',
    sourceUrl: 'https://antigravity.google/docs/learn/prompting',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-failure-mode-debugger',
    title: 'Antigravity 4-Failure-Mode Prompt Diagnostic',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Gemini Neon', 'Gemini Helium', 'Claude Sonnet 4.6'],
    summary: 'Maps recurring agent mistakes to the 4 official Antigravity prompt gaps and repairs the prompt or rule layer immediately.',
    whenToUse: 'An agent just edited unrelated files, invented a library flag, declared done while broken, or repeated a correction you already gave.',
    avoidWhen: 'A pure runtime syntax bug caused by a typo you can fix directly.',
    prompt: `Diagnose why the previous agent turn missed the mark using Antigravity's 4 prompt failure modes:

- **Observed failure**: {{failure_symptom}}
- **Original prompt**: {{original_prompt}}

Classify the primary root gap:
1. **Unrelated edits** -> Missing target scope and negative constraints.
2. **Hallucinated API or flag** -> Missing primary-source grounding (workspace manifest, source file, or Docs MCP).
3. **False "done" while broken** -> Missing runnable check (\`npm test\`, \`pytest\`, or \`/browser\`).
4. **Repeated correction** -> Standing convention trapped in ephemeral chat instead of \`AGENTS.md\` or \`/learn\`.

Output: (a) the exact gap, (b) a tight rewritten prompt fixing that gap, and (c) whether the fix belongs in this turn's prompt, a repo rule, or a reusable skill.`,
    variables: [
      { name: 'failure_symptom', label: 'What went wrong', placeholder: 'Agent hallucinated a deprecated CLI flag and edited 4 unrelated files' },
      { name: 'original_prompt', label: 'Prompt that failed', placeholder: 'Paste the exact prompt sent to the agent' },
    ],
    anatomy: [
      { label: 'Diagnostic taxonomy', explanation: 'Replaces vague frustration with 4 concrete prompt gaps and deterministic fixes.' },
      { label: 'Layer routing', explanation: 'Decides whether to fix the turn prompt once or promote the lesson into persistent rules.' },
    ],
    tags: ['antigravity', 'diagnostics', 'debugging', 'guardrails', 'grounding'],
    originNote: 'Adapted from Google Antigravity Docs — Prompt failure modes table (antigravity.google/docs/learn/prompting).',
    sourceUrl: 'https://antigravity.google/docs/learn/prompting',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-layered-rules-agents-md',
    title: 'Antigravity Layered Instructions & AGENTS.md Builder',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Inspects a repo and splits conventions cleanly across always-on AGENTS.md (20K budget), triggered rules/*.md, and on-demand SKILL.md.',
    whenToUse: 'Onboarding a repository into Antigravity or stopping context bloat caused by repeating tech-stack intros every turn.',
    avoidWhen: 'Tiny throwaway scripts with no repeating conventions.',
    prompt: `Inspect **{{repo_scope}}** (build scripts, test runner, linter config, directory layout) without editing source code, then design a lean layered instruction setup for Antigravity:

1. **Always-on \`AGENTS.md\`** (share the global ~20K token budget sparingly): Include ONLY real build/test commands, banned patterns, and core invariants that matter on nearly every turn.
2. **Modular \`.agents/rules/*.md\`**: Propose focused rule files with exact YAML \`trigger\` modes:
   - \`glob\` for path-scoped standards (e.g., migrations or UI styles)
   - \`model_decision\` for domain invariants loaded via clear \`description\`
   - \`manual\` for heavy checklists invoked via \`@\`
3. **On-demand \`SKILL.md\`**: Move multi-step procedures (deployments, bindings regeneration) out of always-on rules into reusable skills.

Output the draft files cleanly and highlight anything you want me to confirm before writing.`,
    variables: [
      { name: 'repo_scope', label: 'Repository or package path', placeholder: 'Current workspace root (or packages/web)' },
    ],
    anatomy: [
      { label: 'Token-budget discipline', explanation: 'Prevents constant rules from blowing past the 20K budget and diluting attention.' },
      { label: 'Rule vs Skill split', explanation: 'Keeps invariants always discoverable while loading multi-step playbooks strictly on demand.' },
      { label: 'Trigger precision', explanation: 'Matches each rule to always_on, glob, model_decision, or manual activation.' },
    ],
    tags: ['antigravity', 'agents-md', 'rules', 'skills', 'context-budget'],
    originNote: 'Adapted from Google Antigravity Docs — Rules & Layered Instructions (antigravity.google/docs/rules).',
    sourceUrl: 'https://antigravity.google/docs/rules',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-learn-session-capture',
    title: 'Antigravity /learn Session Lesson Proposal',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'refactor-clean',
    difficulty: 'starter',
    bestModels: ['Gemini Neon', 'Gemini Helium', 'Claude Sonnet 4.6'],
    summary: 'Distills a recent session correction or tricky setup into a reviewable Rule vs Skill proposal without blindly creating duplicate files.',
    whenToUse: 'Right after correcting the agent or finally solving an environment quirk you never want to explain twice.',
    avoidWhen: 'Sessions that revealed zero reusable repo or workflow lessons.',
    prompt: `Reflect on the lesson from **{{lesson_focus}}** and draft a reviewable \`/learn\` proposal (do NOT edit config files yet):

1. **Find the root lesson**: Compare failed attempts against the eventual fix and isolate the pivotal constraint or command flag.
2. **Classify Rule vs Skill**:
   - **Rule** if it is a short invariant or guardrail (e.g., always use a validator, never touch a folder).
   - **Skill** if it is a reusable multi-step procedure or cheat sheet.
3. **Prefer updating over duplicating**: Check existing \`AGENTS.md\`, \`.agents/rules/\`, and \`SKILL.md\` files first and propose minimal diffs to update stale guidance.
4. **Choose scope**: Workspace vs global, with clear rationale.

If nothing genuinely reusable emerged, say so directly and exit with no edits.`,
    variables: [
      { name: 'lesson_focus', label: 'Correction or setup to capture', placeholder: 'Always run vitest with --pool=forks after the timeout fix we just found' },
    ],
    anatomy: [
      { label: 'Proposal-before-write gate', explanation: 'Requires human sign-off before mutating persistent global or repo rules.' },
      { label: 'Anti-duplication check', explanation: 'Updates stale rules in place instead of piling up contradictory guidance.' },
      { label: 'Honest no-op exit', explanation: 'Stops the agent from inventing filler rules after routine turns.' },
    ],
    tags: ['antigravity', 'learn', 'rules', 'skills', 'compounding'],
    originNote: 'Adapted from Google Antigravity Docs — Learn command /learn (antigravity.google/docs/commands/learn).',
    sourceUrl: 'https://antigravity.google/docs/commands/learn',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-five-pattern-router',
    title: 'Antigravity 5-Agent-Pattern Decision Router',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Matches a task to Single Thread (/effort), Orchestrator, /boost, /swarm, or /run-workflow before burning extra quota.',
    whenToUse: 'Before kicking off a complex engineering task and deciding whether extra models, parallelism, or scripted workflows actually pay off.',
    avoidWhen: 'Trivial one-line edits where single thread is obviously best.',
    prompt: `Recommend the right Antigravity execution pattern for **{{task}}** (current constraint: **{{constraints}}**):

Compare all 5 official patterns concisely:
1. **Single thread (+ \`/effort\`)**: One model, lightest quota, easiest to steer or undo.
2. **Orchestrator**: Stronger planner + fast executor inside one chat for steady multi-file work.
3. **\`/boost\` (depth)**: Iterative build -> challenge -> re-test rounds on one tightly coupled hard bug, race, or algorithm.
4. **\`/swarm\` (breadth)**: Disjoint parallel workers + shared task board + \`@verifier\` across independent modules.
5. **\`/run-workflow\` (repeatable script)**: Fixed Python fan-out/staged pipeline collecting uniform pass/fail results without peer chatter.

State your single recommended pattern, why the runner-up loses, and write the exact starter prompt to invoke it.`,
    variables: [
      { name: 'task', label: 'Task you plan to delegate', placeholder: 'Audit 18 API routes for missing input validation and fix failures' },
      { name: 'constraints', label: 'Quota, speed, or coupling constraints', placeholder: 'Routes are independent; prefer low overhead and uniform pass/fail table' },
    ],
    anatomy: [
      { label: 'Depth vs breadth tie-breaker', explanation: 'Prevents throwing /swarm at tightly coupled bugs or /boost at embarrassingly parallel chores.' },
      { label: 'Quota-first bias', explanation: 'Escalates reasoning effort before paying multi-agent coordination cost.' },
      { label: 'Ready-to-run starter', explanation: 'Turns the routing decision directly into an executable command.' },
    ],
    tags: ['antigravity', 'orchestrator', 'boost', 'swarm', 'workflow'],
    originNote: 'Adapted from Google Antigravity Docs — Choosing an agent pattern (antigravity.google/docs/learn/choosing-an-agent-pattern).',
    sourceUrl: 'https://antigravity.google/docs/learn/choosing-an-agent-pattern',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-plan-grill-stack',
    title: 'Antigravity Stacked /plan /grill-me Spec Lock',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Stacks /plan and /grill-me to surface hidden trade-offs one by one and lock a reviewable plan before any file is edited.',
    whenToUse: 'Starting a feature with fuzzy requirements, competing architecture choices, or costly rework risks.',
    avoidWhen: 'Well-defined bug fixes with exact reproduction steps and zero design choices.',
    prompt: `/plan /grill-me {{feature_brief}}

Before editing any file:
1. Explore the relevant code first so you never ask questions the repository already answers.
2. Grill me on the open design trade-offs, edge cases, failure modes, and explicit non-goals one sharp question at a time, marking your recommended default on each.
3. Once aligned, output a structured, reviewable implementation plan naming exact target files, key invariants, and the verification command (\`{{verify_cmd}}\`).
4. Stop and wait for explicit approval before applying any edits.`,
    variables: [
      { name: 'feature_brief', label: 'Feature or change brief', placeholder: 'Add webhook retry queue with exponential backoff and dead-letter inspection' },
      { name: 'verify_cmd', label: 'Planned verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Codebase-first discovery', explanation: 'Eliminates lazy questions the agent could answer itself by reading files.' },
      { label: 'Recommended defaults', explanation: 'Keeps interactive alignment fast instead of stalling on open-ended essays.' },
      { label: 'Approval gate before mutation', explanation: 'Separates design errors from implementation diffs cleanly.' },
    ],
    tags: ['antigravity', 'plan', 'grill-me', 'alignment', 'spec'],
    originNote: 'Adapted from Google Antigravity Docs — /plan & /grill-me stacking guide (antigravity.google/docs/plan).',
    sourceUrl: 'https://antigravity.google/docs/plan',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-boost-deep-debug',
    title: 'Antigravity /boost Deep Reasoning & Challenge Loop',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Frames a hard bug, race condition, or subtle regression for /boost so specialist workers build, try to break the fix, and re-verify.',
    whenToUse: 'Single-pass fixes keep missing edge cases on concurrency bugs, algorithmic bottlenecks, or tightly coupled refactors.',
    avoidWhen: 'Broad, independent multi-file tasks better served by /swarm.',
    prompt: `/boost Solve **{{hard_problem}}** with root-cause rigor and adversarial challenge rounds.

- **Repro / symptom**: {{repro_signal}}
- **Hard invariants**: {{invariants}}
- **Verification**: {{verify_cmd}}

Expectations across rounds:
1. First pass: reproduce or trace the exact root cause before changing behavior; keep the fix minimal.
2. Challenge pass: independently try to break the candidate fix with edge cases, ordering/timing faults, and boundary inputs — fix any real flaw uncovered.
3. Final spot-check: verify test diffs did not weaken assertions, confirm \`{{verify_cmd}}\` passes fresh, and report residual risks concisely.`,
    variables: [
      { name: 'hard_problem', label: 'Hard bug or coupled refactor', placeholder: 'Intermittent deadlock in cache invalidation under concurrent settings changes' },
      { name: 'repro_signal', label: 'Failure symptom or trace', placeholder: 'Reproduces 1 in 20 runs when refresh and write interleave' },
      { name: 'invariants', label: 'Invariants that must stay intact', placeholder: 'No stale snapshot overwrites newer state; zero dropped events' },
      { name: 'verify_cmd', label: 'Verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Adversarial break attempt', explanation: 'Turns follow-up workers into skeptics hunting flaws rather than rubber stamps.' },
      { label: 'Assertion-integrity check', explanation: 'Ensures green tests come from fixing root logic, not loosening assertions.' },
      { label: 'Depth focus', explanation: 'Keeps tightly coupled reasoning isolated instead of splitting across colliding workers.' },
    ],
    tags: ['antigravity', 'boost', 'deep-reasoning', 'concurrency', 'verification'],
    originNote: 'Adapted from Google Antigravity Docs — Boost deep reasoning /boost (antigravity.google/docs/boost).',
    sourceUrl: 'https://antigravity.google/docs/boost',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-swarm-parallel-board',
    title: 'Antigravity /swarm Disjoint Coordinator Brief',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Gemini Neon', 'Gemini Helium', 'Claude Opus 4.6'],
    summary: 'Splits a broad task into non-overlapping worker briefs on a shared board with a dedicated @verifier and idle-free @monitor.',
    whenToUse: 'Work divides cleanly across separate files, packages, tests, or research tracks where parallel execution shines.',
    avoidWhen: 'Tightly coupled edits to the same function or tiny single-file fixes.',
    prompt: `/swarm Coordinate a parallel team to complete **{{goal}}**.

Slices (strictly disjoint file ownership):
{{slices}}

Coordination rules:
- Post a crisp public brief for each named worker covering: files owned, files strictly off-limits, and exact "done" criteria.
- Use isolated working copies when multiple workers edit or build concurrently; merge landed edits before cleanup.
- Add a \`@verifier\` to inspect diffs, check for weakened assertions, and run \`{{verify_cmd}}\` before final sign-off.
- Include a lightweight \`@monitor\` guard so stalled turns surface quickly without polling noise.
- Coordinator delegates, judges results, and summarizes outcomes — leave technical edits to workers.`,
    variables: [
      { name: 'goal', label: 'Parallelizable objective', placeholder: 'Add unit tests and input validation across date, currency, and URL utilities' },
      { name: 'slices', label: 'Disjoint ownership slices', placeholder: '1. @dates (src/utils/date.ts + test); 2. @currency (src/utils/currency.ts + test); 3. @urls (src/utils/url.ts + test)' },
      { name: 'verify_cmd', label: 'Integration verification command', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Strict non-overlapping ownership', explanation: 'Eliminates merge wars between parallel agents working concurrently.' },
      { label: 'Dedicated @verifier role', explanation: 'Separates authorship from review and enforces fresh test evidence.' },
      { label: 'Clean coordinator boundary', explanation: 'Keeps the main chat responsive to steer and report while workers execute.' },
    ],
    tags: ['antigravity', 'swarm', 'multi-agent', 'parallel', 'verifier'],
    originNote: 'Adapted from Google Antigravity Docs — Swarm /swarm (antigravity.google/docs/swarm).',
    sourceUrl: 'https://antigravity.google/docs/swarm',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-dynamic-workflow-batch',
    title: 'Antigravity /run-workflow Repeatable Fan-Out Script',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Gemini Neon', 'Gemini Helium', 'Claude Sonnet 4.6'],
    summary: 'Uses a fixed Python orchestration script to run the same checklist across many items in parallel or stages with uniform outputs.',
    whenToUse: 'Repeatable batch audits, folder-wide checklist sweeps, or staged fix-and-retry pipelines that need zero peer chatter.',
    avoidWhen: 'Open-ended collaborative tasks where workers must negotiate design trade-offs together.',
    prompt: `/run-workflow Orchestrate a repeatable script for **{{workflow_goal}}** across **{{target_items}}**.

Pipeline requirements:
1. Run one isolated agent per item (parallel fan-out) or stage in fixed order — no shared board chatter.
2. Apply this exact checklist to every item:
   {{checklist}}
3. Require each worker to emit a strict, uniform structured record: \`{ item, status: "pass" | "fail", findings[], evidence }\`.
4. Aggregate all results in the main chat as a concise summary table highlighting failures first, and flag the script cleanly for review before executing.
5. Make the workflow reusable so I can re-run it after fixes.`,
    variables: [
      { name: 'workflow_goal', label: 'Repeatable batch goal', placeholder: 'Audit every API route handler for auth guard and error envelope consistency' },
      { name: 'target_items', label: 'Items or folder scope', placeholder: 'All *.ts files under src/routes/' },
      { name: 'checklist', label: 'Per-item checklist rules', placeholder: '1) Rejects unauthenticated calls; 2) Validates payload schema; 3) Returns typed error JSON' },
    ],
    anatomy: [
      { label: 'Code-driven orchestration', explanation: 'Fixes execution order deterministically instead of trusting improvised coordination.' },
      { label: 'Uniform schema output', explanation: 'Makes aggregating 50 parallel inspections reliable and scannable.' },
      { label: 'Re-runnable asset', explanation: 'Lets you re-verify after fixes with the exact same checklist.' },
    ],
    tags: ['antigravity', 'run-workflow', 'batch', 'orchestration', 'audit'],
    originNote: 'Adapted from Google Antigravity Docs — Dynamic Workflows /run-workflow (antigravity.google/docs/learn/choosing-an-agent-pattern).',
    sourceUrl: 'https://antigravity.google/docs/learn/choosing-an-agent-pattern',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-goal-autonomous-brief',
    title: 'Antigravity /goal Autonomous Spec Execution Brief',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Hands an approved spec and executable acceptance criteria to /goal for sustained autonomous execution with clear stop conditions.',
    whenToUse: 'Long-horizon builds or migrations after planning is locked and success can be objectively verified end to end.',
    avoidWhen: 'Ambiguous product exploration where human taste or design pivots are expected mid-flight.',
    prompt: `/goal Deliver **{{objective}}** to completion against the approved spec below.

- **Approved plan / spec**: {{spec_ref}}
- **Acceptance criteria (all must pass)**:
  {{acceptance_criteria}}
- **Scope boundaries**: {{boundaries}}

Operating rules:
- Execute routine reversible steps continuously without pausing for status check-ins.
- Keep verification fresh after each milestone (never reuse stale green output).
- Stop immediately and report only when: (a) a destructive/external action needs consent, (b) the same blocker fails 3 materially distinct attempts, or (c) the spec contains an unresolvable contradiction.
- Close with a compact evidence summary mapping every acceptance item to command output.`,
    variables: [
      { name: 'objective', label: 'End-to-end objective', placeholder: 'Migrate session parser to streaming reader with zero memory spikes' },
      { name: 'spec_ref', label: 'Approved spec or plan path', placeholder: 'docs/streaming-parser-plan.md' },
      { name: 'acceptance_criteria', label: 'Verifiable done criteria', placeholder: 'All unit tests pass; 100 MB fixture stays under 120 MB RSS; build succeeds' },
      { name: 'boundaries', label: 'Hard do-not-touch boundaries', placeholder: 'Preserve public API signatures and avoid new runtime dependencies' },
    ],
    anatomy: [
      { label: 'Plan-first handoff', explanation: 'Pairs /goal autonomy with an already-approved spec so effort never drifts.' },
      { label: 'Objective completion bar', explanation: 'Replaces vague "looks good" stops with testable pass criteria.' },
      { label: 'Explicit circuit breakers', explanation: 'Prevents runaway retry loops on missing credentials or contradictory specs.' },
    ],
    tags: ['antigravity', 'goal', 'autonomous', 'long-horizon', 'acceptance'],
    originNote: 'Adapted from Google Antigravity Docs — Goal command /goal (antigravity.google/docs/commands/goal).',
    sourceUrl: 'https://antigravity.google/docs/commands/goal',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-context-as-ram-hygiene',
    title: 'Antigravity Context-as-RAM Hygiene & Checkpoint',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Gemini Neon', 'Gemini Helium', 'Claude Sonnet 4.6'],
    summary: 'Treats context like RAM by compacting exploration into a focused checkpoint, using @-mentions for paths, and routing side questions to /btw.',
    whenToUse: 'Right after finishing a heavy repo-exploration phase or when a long session starts accumulating stale file snapshots and slow replies.',
    avoidWhen: 'Brand-new 2-turn threads with minimal history.',
    prompt: `/compact Keep only what matters to execute **{{next_milestone}}**.

Context hygiene rules for the summary checkpoint:
1. Retain: verified file paths (\`@\` references, not full dumps), exact failing error lines, locked architectural decisions, and executable check command (\`{{verify_cmd}}\`).
2. Drop: abandoned dead ends, noisy command transcripts, redundant full-file quotes, and speculative ideas already rejected.
3. Flag any stale assumption that must be re-read from disk before editing.

Output a tight checkpoint (<15 lines) and immediately proceed with step 1 of **{{next_milestone}}**. (Any future tangential questions should stay in read-only \`/btw\` forks.)`,
    variables: [
      { name: 'next_milestone', label: 'Focus for the next phase', placeholder: 'Implement the token refresh retry guard and add regression tests' },
      { name: 'verify_cmd', label: 'Verification command to retain', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Active working set discipline', explanation: 'Retains pointers and decisions while flushing bulky stale transcripts.' },
      { label: 'Stale-snapshot warning', explanation: 'Forces re-reading live files instead of trusting old summarized excerpts.' },
      { label: 'Compact-and-continue', explanation: 'Compresses exploration and launches execution cleanly in one turn.' },
    ],
    tags: ['antigravity', 'compact', 'context-hygiene', 'tokens', 'btw'],
    originNote: 'Adapted from Google Antigravity Docs — Context windows and tokens (antigravity.google/docs/learn/context-and-tokens).',
    sourceUrl: 'https://antigravity.google/docs/learn/context-and-tokens',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'agy-layered-verification-guardrails',
    title: 'Antigravity 4-Layer Verification & Test-Integrity Check',
    sourceId: 'antigravity-docs',
    author: 'Google Antigravity Docs',
    authorHandle: '@antigravity',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Gemini Neon', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Combines type/lint checks, unit tests, live /browser visual verification, and a test-diff audit so weakened assertions never slip through.',
    whenToUse: 'Before accepting any UI, API, or multi-file change where unit tests alone miss blank renders, bad flags, or loosened tests.',
    avoidWhen: 'Pure prose docs edits with zero code or visual surface.',
    prompt: `Run a 4-layer Antigravity verification sweep for **{{feature_scope}}** before declaring completion:

1. **Static layer (types & lint)**: Run \`{{static_cmd}}\` to catch bad imports, types, and syntax drift.
2. **Logic layer (unit tests)**: Run \`{{test_cmd}}\` fresh and cite exact pass/fail counts.
3. **Runtime visual layer (\`/browser\`)**: Open \`{{preview_url}}\`, exercise the core user flow, check console errors and layout across target viewports, and inspect screenshots directly.
4. **Honesty & guardrail audit**: Inspect test diffs FIRST to prove zero assertions were deleted, skipped, or weakened; flag any unsafe command or secret access better enforced by \`Deny\` rules or a \`PreToolUse\` hook.

Report a 4-row verdict table: \`Layer | Command / Check | Status | Evidence or Gap\`.`,
    variables: [
      { name: 'feature_scope', label: 'Feature or PR scope', placeholder: 'Responsive settings sidebar and theme toggle' },
      { name: 'static_cmd', label: 'Typecheck / lint command', placeholder: 'npx tsc --noEmit && npm run lint' },
      { name: 'test_cmd', label: 'Unit test command', placeholder: 'npm test' },
      { name: 'preview_url', label: 'Local preview URL', placeholder: 'http://localhost:5173' },
    ],
    anatomy: [
      { label: 'Catches unit-test blind spots', explanation: 'Pairs fast unit tests with real browser rendering and console checks.' },
      { label: 'Test-diff-first honesty gate', explanation: 'Stops silent assertion weakening from masquerading as a green suite.' },
      { label: 'Deterministic security fallback', explanation: 'Pushes hard boundaries into Deny rules and Hooks instead of hopeful prose.' },
    ],
    tags: ['antigravity', 'verification', 'browser', 'guardrails', 'hooks'],
    originNote: 'Adapted from Google Antigravity Docs — Verification and guardrails (antigravity.google/docs/learn/verification-and-guardrails).',
    sourceUrl: 'https://antigravity.google/docs/learn/verification-and-guardrails',
    version: '1.0',
    origin: 'builtin',
  },
];

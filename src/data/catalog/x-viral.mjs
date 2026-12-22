// Curated X / engineering community viral prompt catalog (16 English-only prompts).
// Simplified Chinese overlays live in ./zh/x-viral.mjs.

export const X_VIRAL_PROMPTS = [
  // =========================================================================
  // Preserved Original X Viral Entries (5)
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
    originNote: 'Community-adapted pattern (no single canonical post) distilled from first-principles critique prompts shared on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Principle_of_charity',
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
    originNote: 'Community-adapted pattern (no single canonical post) popularized across AI engineering workflows on X.',
    sourceUrl: 'https://c4model.com/',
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
    originNote: 'Community-adapted pattern (no single canonical post) distilled from post-AI-coding cleanup prompts on X.',
    sourceUrl: 'https://refactoring.guru/refactoring/smells',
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
    originNote: 'Community-adapted pattern (no single canonical post) of the forensic 5-Whys debugging prompt shared on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Five_whys',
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
    originNote: 'Community-adapted pattern (no single canonical post) of multi-role council prompts circulating on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Six_Thinking_Hats',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // New Battle-Tested Community Engineering Prompts (11)
  // =========================================================================
  {
    id: 'x-viral-characterization-safety-net',
    title: 'Characterization Test Safety Net',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Pins existing legacy behavior (quirks included) with characterization tests BEFORE a single refactor line is touched.',
    whenToUse: 'Untangling untested legacy modules, billing logic, parsers, or brittle code before refactoring.',
    avoidWhen: 'Writing brand-new greenfield features whose target contract does not exist yet.',
    prompt: `Build a **characterization test safety net** around {{target_module}} BEFORE making any production code edits.

Rules:
- Do NOT "fix" suspicious quirks yet; pin what the code actually does today (even ugly edge cases) and flag suspect quirks separately as \`TODO(verify-intent)\`.
- Probe public entrypoints across: nominal inputs, boundary values (empty, zero, max, null/undefined), error branches, and stateful ordering interactions.
- Avoid mocking internal private helpers; capture observable outputs, mutations, and thrown errors.
- Keep production source completely untouched in this step.

Workflow:
1. Read {{target_module}} and list uncovered behavior branches.
2. Add focused characterization tests matching repository conventions.
3. Run {{test_command}} and verify 100% green plus branch inventory.
4. Report any surprising quirks discovered so I can confirm intended behavior before refactoring.`,
    variables: [
      { name: 'target_module', label: 'Legacy module path', placeholder: 'src/billing/calculateTax.js' },
      { name: 'test_command', label: 'Test command', placeholder: 'node --test tests/calculateTax.test.js' },
    ],
    anatomy: [
      { label: 'Quirk-preserving lock', explanation: 'Documents actual runtime truth first so refactors never silently alter undocumented contracts.' },
      { label: 'No-edit boundary', explanation: 'Strictly separates safety-net creation from refactoring changes.' },
      { label: 'Intent-check flag', explanation: 'Surfaces latent bugs for human sign-off rather than burying them in green assertions.' },
    ],
    tags: ['legacy-code', 'testing', 'refactor', 'safety-net', 'x-viral'],
    originNote: 'Community-adapted pattern popularized for AI-assisted legacy refactors (grounded in Michael Feathers characterization testing).',
    sourceUrl: 'https://en.wikipedia.org/wiki/Characterization_test',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-diff-first-bug-bisect',
    title: 'Diff-First Regression & Git Bisect Hunter',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'gpt-5.2-codex'],
    summary: 'Hunts regressions via diff history and a fast automated git bisect script before reading the whole codebase.',
    whenToUse: 'Something "worked last week" and you have a known-good ref/release plus a reproducible failure.',
    avoidWhen: 'Brand-new bugs inside unreleased greenfield code with no working baseline.',
    prompt: `Investigate this regression diff-first instead of guessing across the whole repository.

Symptom: {{symptom}}
Known good ref: {{good_ref}}
Broken ref: {{bad_ref}}

Follow this order:
1. Bind the refs above safely to \`good_ref\` and \`bad_ref\` (POSIX single-quoting), resolve both via \`good_oid=$(git rev-parse --verify --end-of-options "\${good_ref}^{commit}")\` and \`bad_oid=$(git rev-parse --verify --end-of-options "\${bad_ref}^{commit}")\` (stop if either fails), and run a read-only pass comparing \`git log --oneline "$good_oid..$bad_oid" --\` and suspect config/dependency deltas.
2. Build a fast, deterministic test command (exit 0 = good, exit 1 = bad, exit 125 = skip unbuildable commits).
3. Run \`git bisect\` (only on a clean tree or disposable temp worktree—never touch dirty uncommitted edits) to pinpoint the exact first bad commit.
4. Inspect ONLY that commit's diff to explain the exact breaking mechanism, trigger condition, and minimal fix or revert recommendation.

Return: first bad commit hash, causal hunk (\`file:line\`), why it broke, and minimal regression test idea.`,
    variables: [
      { name: 'symptom', label: 'Regression symptom', placeholder: 'Export PDF throws RangeError on multi-page tables.' },
      { name: 'good_ref', label: 'Known good commit / tag', placeholder: 'v2.4.0' },
      { name: 'bad_ref', label: 'Known bad commit / ref', placeholder: 'HEAD' },
    ],
    anatomy: [
      { label: 'Search-space halving', explanation: 'Turns hundreds of candidate commits into O(log N) deterministic checks.' },
      { label: 'Exit-125 hygiene', explanation: 'Skips broken intermediate commits cleanly without corrupting the bisect verdict.' },
      { label: 'Dirty-tree protection', explanation: 'Runs bisect safely without wiping active local work.' },
    ],
    tags: ['git-bisect', 'regression', 'debugging', 'diff-first', 'x-viral'],
    originNote: 'Community-adapted pattern widely shared on X for fast AI-driven regression isolation.',
    sourceUrl: 'https://git-scm.com/docs/git-bisect',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-api-breaking-change-audit',
    title: 'API Contract Breaking-Change Auditor',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Diffs old vs new API schemas, types, errors, and HTTP semantics to catch silent consumer breakages before release.',
    whenToUse: 'Before merging REST/GraphQL/RPC/SDK changes, CLI flag updates, or plugin IPC schema edits.',
    avoidWhen: 'Pure internal helper refactors with zero external callers.',
    prompt: `Audit the contract change between **old** and **new** for breaking changes affecting existing clients.

Old contract / ref:
{{old_contract}}

New contract / ref:
{{new_contract}}

Check BOTH wire-level and behavioral compatibility:
1. Removed/renamed fields, routes, CLI flags, or enum members.
2. Tightened input validation (optional -> required, narrower type/range, new regex).
3. Changed output shapes, nullability, pagination cursors, ordering guarantees, or error codes.
4. Auth/rate-limit/idempotency or default-value semantic shifts.

Output a severity table:
- \`BREAKING\` (breaks existing callers immediately)
- \`RISKY\` (silent semantic shift or stricter runtime assumption)
- \`SAFE\` (additive and backward-compatible)

End with the required SemVer bump (\`major\` / \`minor\` / \`patch\`), a safe deprecation path if breaking, and exact client-migration test cases.`,
    variables: [
      { name: 'old_contract', label: 'Old contract (schema / ref)', placeholder: 'git show main:openapi.yaml' },
      { name: 'new_contract', label: 'New contract (schema / ref)', placeholder: 'openapi.yaml (working tree)' },
    ],
    anatomy: [
      { label: 'Wire + behavioral diff', explanation: 'Catches silent semantic breaks that naive JSON diff tools miss completely.' },
      { label: '3-tier compatibility lens', explanation: 'Separates guaranteed breaks from risky assumptions and safe additions.' },
      { label: 'Deprecation path output', explanation: 'Turns hard breaks into actionable expand/deprecate rollout plans.' },
    ],
    tags: ['api', 'breaking-changes', 'semver', 'contract', 'x-viral'],
    originNote: 'Community-adapted pattern distilled from API review checklists shared on X.',
    sourceUrl: 'https://semver.org/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-sql-query-index-forensic',
    title: 'SQL Query & Index Forensic Optimizer',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Reads real EXPLAIN plans to diagnose sequential scans, row blowups, bad composite indexes, and lock traps.',
    whenToUse: 'Slow endpoints, p99 latency spikes, high DB CPU, or verifying new query plans before scaling.',
    avoidWhen: 'Tiny lookup tables (<1,000 rows) where query optimization adds premature index overhead.',
    prompt: `Analyze this slow query forensically. Do NOT suggest speculative indexes without tying them to the plan and selectivity.

SQL query:
\`\`\`sql
{{sql_query}}
\`\`\`

Schema / existing indexes:
{{schema_and_indexes}}

EXPLAIN (ANALYZE, BUFFERS) output:
\`\`\`
{{explain_output}}
\`\`\`

Provide:
1. **Bottleneck Diagnosis**: Pinpoint the exact dominant node (seq scan, nested-loop blowup, temp sort, heap fetches, or row-estimate drift) using real row/buffer numbers.
2. **Query Rewrite (if applicable)**: Fix non-SARGable predicates, implicit casts, \`OR\` traps, or N+1/OFFSET pagination issues.
3. **Minimal Index Proposal**: Exact column order (equality -> range -> sort/include) plus write-amplification tradeoff and concurrent creation command.
4. **Verification Plan**: How to prove improvement on realistic cardinality without causing lock spikes.`,
    variables: [
      { name: 'sql_query', label: 'Slow SQL query', placeholder: 'SELECT * FROM orders WHERE lower(email) = $1 ORDER BY created_at DESC LIMIT 20;' },
      { name: 'schema_and_indexes', label: 'Schema & existing indexes', placeholder: 'orders(id, email, status, created_at); idx_orders_email(email)' },
      { name: 'explain_output', label: 'EXPLAIN ANALYZE output', placeholder: 'Paste query plan output (or write "not yet captured")...' },
    ],
    anatomy: [
      { label: 'Evidence-bound tuning', explanation: 'Requires real plan rows/buffers so you stop adding useless speculative indexes.' },
      { label: 'Equality-range-sort ordering', explanation: 'Encodes canonical B-tree composite indexing rules directly into the audit.' },
      { label: 'Write-cost & lock check', explanation: 'Balances read speed against index bloat and production DDL lock hazards.' },
    ],
    tags: ['sql', 'postgres', 'indexes', 'performance', 'x-viral'],
    originNote: 'Community-adapted pattern distilled from database forensic prompts shared by backend engineers on X.',
    sourceUrl: 'https://www.postgresql.org/docs/current/using-explain.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-flamegraph-hypothesizer',
    title: 'Performance Flamegraph Hypothesizer',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Converts CPU/memory profile hot stacks into ranked bottleneck hypotheses and falsifiable micro-benchmarks.',
    whenToUse: 'High CPU, memory leaks, sluggish render frames, or optimizing hot loops with real profiler captures.',
    avoidWhen: 'Optimizing code paths without a profile or measured bottleneck.',
    prompt: `Interpret this performance profile like a systems engineer. Do NOT optimize blind guesses.

Workload & metric target: {{workload_target}}

Top hot stacks / flamegraph summary:
\`\`\`
{{profile_data}}
\`\`\`

Deliver 4 tight sections:
1. **Self-Time vs Inclusive-Time Audit**: Separate functions genuinely doing heavy work from innocent parents waiting on children or I/O.
2. **Top 3 Hypotheses (Ranked by Expected Headroom)**: For each, name the mechanism (alloc churn, lock contention, serialization, quadratic loop, GC pressure, layout thrash), estimated % ceiling saved, and confidence.
3. **Falsification Experiment**: The cheapest A/B micro-benchmark or counter check that proves or kills each hypothesis BEFORE rewriting architecture.
4. **Minimal First Change**: One surgical optimization targeting the #1 measured frame plus regression guardrail.`,
    variables: [
      { name: 'workload_target', label: 'Workload & target SLA', placeholder: 'Parse 50MB JSON batch; drop p95 from 2.4s to <600ms' },
      { name: 'profile_data', label: 'Hot stacks / profile excerpt', placeholder: 'Paste top CPU/alloc frames with self% and total%...' },
    ],
    anatomy: [
      { label: 'Self vs total framing', explanation: 'Stops teams from blaming orchestrator functions instead of real leaf bottlenecks.' },
      { label: 'Headroom ceiling math', explanation: 'Prevents spending days shaving 50% off a frame worth only 2% of total time.' },
      { label: 'Measure-first gate', explanation: 'Forces cheap proof experiments before invasive rewrites.' },
    ],
    tags: ['performance', 'flamegraph', 'profiling', 'benchmark', 'x-viral'],
    originNote: 'Community-adapted pattern grounded in Brendan Gregg flamegraph methodology and shared on X.',
    sourceUrl: 'https://www.brendangregg.com/flamegraphs.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-stride-threat-model',
    title: 'Threat-Model STRIDE Security Review',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Maps trust boundaries across all 6 STRIDE classes with concrete exploit paths, blast radius, and testable mitigations.',
    whenToUse: 'Before launching auth flows, webhooks, IPC bridges, file parsers, multi-tenant APIs, or AI agent tool runners.',
    avoidWhen: 'Pure static typography tweaks with zero input, state, or trust boundary changes.',
    prompt: `Run a focused **STRIDE threat model** on this system or change.

System / feature & assets to protect:
{{system_description}}

Trust boundaries & untrusted inputs:
{{trust_boundaries}}

Step 1 — Data-flow boundaries: List actors, entrypoints, privilege transitions, and data stores.
Step 2 — Walk all 6 STRIDE categories (skip generic boilerplate; cite concrete abuse paths only):
- **S**poofing (identity/auth bypass, forged tokens or sender headers)
- **T**ampering (payload/state/IPC modification, SQL/path/prompt injection)
- **R**epudiation (missing tamper-evident audit logs for sensitive actions)
- **I**nformation Disclosure (cross-tenant leaks, secret exposure, verbose errors)
- **D**enial of Service (unbounded size, regex ReDoS, resource/queue exhaustion)
- **E**levation of Privilege (confused deputy, SSRF, mass assignment, scope escape)

Step 3 — Top 3 fixes ranked by \`likelihood x impact\`, each with concrete defense AND a security test proving the exploit is blocked.`,
    variables: [
      { name: 'system_description', label: 'System & crown-jewel assets', placeholder: 'Multi-tenant webhook ingestion service storing signing secrets.' },
      { name: 'trust_boundaries', label: 'Untrusted inputs & boundaries', placeholder: 'External HTTP POST payloads -> parser -> worker queue -> internal DB' },
    ],
    anatomy: [
      { label: 'Boundary-first lens', explanation: 'Grounds security thinking on where untrusted bytes actually cross privilege lines.' },
      { label: 'Concrete abuse paths', explanation: 'Filters textbook checklists down to real exploitable failure scenarios.' },
      { label: 'Exploit-blocking tests', explanation: 'Converts theoretical mitigations into deterministic CI security assertions.' },
    ],
    tags: ['security', 'stride', 'threat-model', 'appsec', 'x-viral'],
    originNote: 'Community-adapted pattern distilled from STRIDE AppSec review prompts shared on X.',
    sourceUrl: 'https://owasp.org/www-community/Threat_Modeling',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-zero-downtime-migration',
    title: 'Zero-Downtime Expand-Contract Migration',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Splits risky schema or contract migrations into reversible expand, dual-write, backfill, cutover, and contract phases.',
    whenToUse: 'Renaming DB columns, changing NOT NULL/types on live tables, or switching storage/queues with zero downtime.',
    avoidWhen: 'Disposable local dev databases that can safely be recreated from scratch.',
    prompt: `Design a **zero-downtime Expand-Contract migration plan** for:

Migration goal:
{{migration_goal}}

Environment constraints (scale, lock limits, deploy skew):
{{constraints}}

Produce a phased rollout where every deploy keeps **N-1 and N app versions compatible simultaneously**:
1. **Expand**: Additive schema/API changes only (no locks, no dropped columns, nullable/defaulted safely).
2. **Dual-Write**: New writes populate old + new shapes; verify idempotency and error handling.
3. **Backfill**: Throttled, resumable batch script for historical rows + progress checkpointing.
4. **Verify Parity**: Read-shadow or checksum comparison proving 0 drift across edge cases.
5. **Cutover**: Feature-flag reads to new shape + exact rollback command/flag.
6. **Contract**: Deferred cleanup removing old writes/columns only after bake window.

For each phase specify: DDL/code change, lock risk, observability signal, and instant rollback path.`,
    variables: [
      { name: 'migration_goal', label: 'Migration goal', placeholder: 'Split full_name column on 40M-row users table into first_name and last_name.' },
      { name: 'constraints', label: 'Production constraints', placeholder: 'PostgreSQL 16; max lock wait 2s; rolling k8s deploys' },
    ],
    anatomy: [
      { label: 'N-1 / N version safety', explanation: 'Eliminates outage windows during rolling deploys when old and new pods overlap.' },
      { label: 'Parity verification gate', explanation: 'Catches silent backfill drift before cutting production reads over.' },
      { label: 'Per-phase rollback', explanation: 'Guarantees instant reversal at every step instead of irreversible big-bang scripts.' },
    ],
    tags: ['migration', 'zero-downtime', 'database', 'rollout', 'x-viral'],
    originNote: 'Community-adapted pattern grounded in Expand-Contract (Parallel Change) deployment practice.',
    sourceUrl: 'https://martinfowler.com/bliki/ParallelChange.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-dependency-blast-radius',
    title: 'Dependency Upgrade Blast-Radius Audit',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Audits major/minor upgrades across breaking APIs, peer/runtime floors, transitive drift, and staged rollback risk.',
    whenToUse: 'Upgrading Node/React/Vite/Rust crates, resolving CVEs, or unblocking framework bumps.',
    avoidWhen: 'Lockfile-only patch bumps inside isolated test devDependencies with passing CI.',
    prompt: `Audit the blast radius of upgrading {{package_upgrade}} in this repository before editing lockfiles.

Investigate:
1. **Runtime & Peer Floors**: Node/Python/Rust version requirements, peer-dependency mismatches, and dual-package ESM/CJS traps.
2. **Actual Repo Usage Map**: Search every import/call site and config flag touching {{package_upgrade}} (exact \`file:line\`).
3. **Changelog Breakage Matrix**: Match real breaking changes, deprecations, default flips, and bundle/build behavior shifts against our actual call sites only (ignore unused APIs).
4. **Transitive & Supply-Chain Risk**: Flag major transitive shifts, native binary rebuilds, or license/postinstall changes.

Deliver:
- Risk verdict (\`low\` / \`medium\` / \`high\`) with concrete reasoning.
- Staged upgrade plan (codemods, config edits, minimal isolation commit).
- Exact smoke-test matrix to verify build, runtime, and rollback.`,
    variables: [
      { name: 'package_upgrade', label: 'Package & version delta', placeholder: 'vite 5.x -> 6.x (plus @vitejs/plugin-vue)' },
    ],
    anatomy: [
      { label: 'Call-site filtered changelog', explanation: 'Ignores irrelevant release notes and focuses only on APIs your repo actually imports.' },
      { label: 'ESM/CJS & peer scan', explanation: 'Catches ecosystem friction bugs that typecheck alone often misses.' },
      { label: 'Isolated commit plan', explanation: 'Keeps risky upgrades trivially revertible without entangling feature edits.' },
    ],
    tags: ['dependencies', 'upgrade', 'blast-radius', 'audit', 'x-viral'],
    originNote: 'Community-adapted pattern distilled from safe dependency-upgrade prompts shared on X.',
    sourceUrl: 'https://docs.npmjs.com/cli/v10/commands/npm-audit',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-minimal-repro-harness',
    title: 'Minimal Repro Harness Builder (MRE)',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Strips a tangled app failure down to a standalone, deterministic <50-line script that reproduces the bug on demand.',
    whenToUse: 'Debugging complex framework bugs, filing crisp upstream GitHub issues, or turning a manual click bug into a fast test loop.',
    avoidWhen: 'The bug already has a failing unit test running in under one second.',
    prompt: `Shrink this bug report into a **standalone Minimal Reproducible Example (MRE)** under 50 lines with zero unrelated app dependencies.

Observed failure:
{{failure_details}}

Constraints:
- Remove auth, DB, UI chrome, network calls, and unrelated plugins—stub only the smallest input that still triggers the exact error.
- Pin nondeterminism (fixed seed, fake clock, explicit versions) so every run fails identically.
- Prove it actually reproduces: run the standalone script and capture the exact failing output.
- Verify the inverse: document the 1-line tweak or version flip that makes it pass cleanly.

Output:
1. Exact runnable file/command (copy-pasteable).
2. Observed failing output vs expected output.
3. Stripped assumptions list (what you ruled OUT as unrelated).`,
    variables: [
      { name: 'failure_details', label: 'Bug report / context', placeholder: 'JSON.parse throws or drops keys after streaming chunk split on UTF-8 boundary.' },
    ],
    anatomy: [
      { label: '50-line subtraction bar', explanation: 'Forces ruthless elimination of innocent app layers until only the fault remains.' },
      { label: 'Deterministic pinning', explanation: 'Turns flaky manual clicks into a reliable red/green debugging lever.' },
      { label: 'Ruled-out ledger', explanation: 'Saves maintainers and future teammates from re-checking innocent subsystems.' },
    ],
    tags: ['mre', 'repro', 'debugging', 'isolation', 'x-viral'],
    originNote: 'Community-adapted pattern combining minimal-repro engineering discipline with AI debugging workflows.',
    sourceUrl: 'https://stackoverflow.com/help/minimal-reproducible-example',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-flaky-test-quarantine',
    title: 'Flaky Test Quarantine & Determinism Fix',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Kills CI flakes at the root cause (timers, shared state, ordering, ports, randomness) and proves stability across N runs.',
    whenToUse: 'Tests that pass locally and fail randomly on CI—before anyone reaches for sleep() or retry plugins.',
    avoidWhen: 'Tests failing 100% deterministically (treat those as ordinary functional bugs).',
    prompt: `Diagnose and fix this flaky test deterministically. Do NOT pad timeouts, add blind \`sleep()\`, or wrap it in auto-retry.

Flaky test & failure excerpt:
{{flaky_test}}

Audit the 6 classic flake sources:
1. **Wall-clock / timers**: replace real delays with fake timers or condition-based polling with explicit deadline.
2. **Async race / ordering**: await promises cleanly; eliminate fire-and-forget callbacks and unsorted collection assertions.
3. **Shared mutable state**: isolate temp dirs, env vars, module singletons, caches, and DB rows per test.
4. **Port / resource collision**: bind ephemeral port 0 and close handles reliably in teardown.
5. **Randomness / locale / timezone**: pin RNG seed, TZ=UTC, and locale.
6. **External network**: mock at boundary with deterministic fixtures.

Verify with a stress loop (e.g., 20-50 consecutive runs plus parallel workers) and report pass rate before vs after.`,
    variables: [
      { name: 'flaky_test', label: 'Flaky test path & error', placeholder: 'tests/ws-reconnect.test.mjs — fails 1 in 8 runs with ECONNRESET' },
    ],
    anatomy: [
      { label: 'No sleep/retry ban', explanation: 'Blocks symptom masks that hide real races and slow down every CI build.' },
      { label: '6-axis flake taxonomy', explanation: 'Covers the exact physical sources of nondeterminism systematically.' },
      { label: 'Stress-loop proof', explanation: 'A single green run proves nothing on a 10% flake rate.' },
    ],
    tags: ['flaky-tests', 'ci', 'determinism', 'testing', 'x-viral'],
    originNote: 'Community-adapted pattern inspired by Google Testing Blog flaky-test engineering practices and shared on X.',
    sourceUrl: 'https://testing.googleblog.com/2016/05/flaky-tests-at-google-and-how-we.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-rfc-premortem-simulator',
    title: 'RFC Pre-Mortem Failure Simulator',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Assumes your launch failed 6 months from now, then writes backward-causal postmortems and concrete early tripwires.',
    whenToUse: 'Before greenlighting major RFCs, product bets, rewrites, or multi-quarter platform migrations.',
    avoidWhen: 'Small reversible experiments that take less time to ship than to analyze.',
    prompt: `Run a **Pre-Mortem Simulation** on this RFC / initiative.

Imagine it is **6 months after launch** and this project **failed badly** (abandoned, caused major outages, or blew budget). Do NOT debate whether it could fail—assume it already did and work backward.

RFC / plan:
{{rfc_summary}}

Constraints & stakeholders:
{{context}}

Output:
1. **3 Distinct Postmortem Stories** (one technical/scaling, one org/adoption, one hidden-constraint/edge-case): write the exact causal chain from today's choices to the failure headline.
2. **Silent Warning Signs**: For each failure, name the earliest measurable leading indicator we would see inside week 2-4.
3. **Kill Criteria & Tripwires**: Define concrete numerical thresholds that trigger pause, pivot, or rollback.
4. **Cheapest De-Risking Spike**: One time-boxed (<2 day) experiment we can run THIS week to falsify the scariest failure mode.`,
    variables: [
      { name: 'rfc_summary', label: 'RFC or initiative summary', placeholder: 'Rewrite our monolithic sync worker into 4 Kafka-backed microservices.' },
      { name: 'context', label: 'Team & business constraints', placeholder: '5 engineers, single SRE, peak season in 10 weeks' },
    ],
    anatomy: [
      { label: 'Prospective hindsight', explanation: 'Assuming failure already happened unlocks sharper risk recall than "any concerns?".' },
      { label: 'Multi-domain failure spread', explanation: 'Catches adoption and org traps that pure technical reviews overlook.' },
      { label: '2-day de-risk spike', explanation: 'Converts paranoia into concrete cheap validation before committing months.' },
    ],
    tags: ['premortem', 'rfc', 'risk', 'planning', 'x-viral'],
    originNote: 'Community-adapted pattern based on Gary Klein pre-mortem technique popularized in engineering threads on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Pre-mortem',
    version: '1.0',
    origin: 'builtin',
  },
];

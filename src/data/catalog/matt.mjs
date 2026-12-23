// Curated Matt Pocock & Matt Shumer prompt catalog (28 entries, sourceId: 'matt').
// Pure ES module, English-only copy grounded in mattpocock/skills and mshumer GitHub repos.

export const MATT_PROMPTS = [
  // 1. Preserved original ID: matt-pocock-grill-me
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
- Walk the design tree in rounds: ask the entire frontier of currently answerable decisions in one numbered round (every decision whose prerequisites are settled), with your recommended default marked clearly so "yes" accepts it.
- If a question can be answered by exploring the codebase, explore the codebase yourself instead of asking me.
- Do NOT write implementation code yet.
- Once the frontier is empty and every branch is settled, summarize our locked decisions as a concise spec checklist.`,
    variables: [
      { name: 'plan', label: 'Rough plan or idea', placeholder: 'Add team-shared prompt packs with version pinning and offline cache.' },
    ],
    anatomy: [
      { label: 'Design-tree frontier rounds', explanation: 'Resolves every currently unlocked decision in one round before advancing to downstream branches.' },
      { label: 'Codebase-first rule', explanation: 'Stops the agent from lazily asking facts it can read from package.json or source files.' },
      { label: 'Recommended defaults', explanation: 'Reduces cognitive load so you can accept or override rapidly.' },
    ],
    tags: ['matt-pocock', 'grill-me', 'interview', 'spec', 'alignment'],
    originNote: 'Adapted from mattpocock/skills/skills/productivity/grilling/SKILL.md (invoked by grill-me).',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/productivity/grilling/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 2. Preserved original ID: matt-pocock-spec-tracer-tickets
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

Part 1 - Spec (no fluff):
- Problem and explicit non-goals
- Data/interface contracts
- Edge cases and failure behavior
- Verification plan

Part 2 - Vertical Tracer-Bullet Tickets:
Slice the work vertically so each ticket cuts cleanly end-to-end through schema -> logic -> UI/API -> test, NOT horizontally by layer.
For each ticket output:
- Title and independent deliverable
- Files touched (minimal overlap for git worktree safety)
- Blocking dependencies (ticket IDs forming a task graph)
- Acceptance check command`,
    variables: [
      { name: 'goal', label: 'Aligned goal or notes', placeholder: 'Paste agreed decisions from /grill-me...' },
    ],
    anatomy: [
      { label: 'Vertical tracer bullets', explanation: 'Delivers runnable value early and catches integration risks on ticket #1 instead of ticket #8.' },
      { label: 'Explicit non-goals', explanation: 'Locks scope against opportunistic agent feature creep.' },
      { label: 'Disjoint file ownership', explanation: 'Makes tickets safe to dispatch to parallel git worktrees.' },
    ],
    tags: ['matt-pocock', 'to-spec', 'to-tickets', 'tracer-bullets', 'worktrees'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/to-spec/SKILL.md and to-tickets/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/to-spec/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 3. Preserved original ID: matt-pocock-strict-tdd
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
1. List the core behavioral test cases (happy path plus key edge cases).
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
    tags: ['matt-pocock', 'tdd', 'red-green-refactor', 'testing'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/tdd/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/tdd/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 4. Preserved original ID: matt-shumer-gauntlet-loop
  {
    id: 'matt-shumer-gauntlet-loop',
    title: 'Matt Shumer Gauntlet Loop (Blind Critic)',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Fans out builders and harsh blind critics comparing outputs side by side against an elite real-world bar.',
    whenToUse: 'Ambitious 0-to-1 builds (games, interactive apps, UI showcases) where average output is unacceptable.',
    avoidWhen: 'Quick minor edits where multi-pass critique loops waste time and tokens.',
    prompt: `Build {{deliverable}} to an elite production bar matching {{quality_bar}}.

Run a **Gauntlet Loop** (max {{max_rounds}} rounds per component):
1. **Fan out**: Split the build into independent subsystems (visuals, physics/logic, controls, audio/polish) and assign fresh sub-agents to each.
2. **Builder pass**: Implement the subsystem cleanly without placeholders or shortcuts.
3. **Harsh Blind Critic pass**: Spawn a separate critic sub-agent that has NOT seen your intent—only the rendered output, screenshots, or test runs. Have it compare side by side blind against {{quality_bar}} and list concrete defects.
4. **Gate**: If the critic is not genuinely impressed or any critical defect remains, reject the subsystem, feed the defect list back to the builder, and loop.
5. Never let the builder self-grade with vague praise. Stop only when the blind critic passes with evidence or max rounds are hit.`,
    variables: [
      { name: 'deliverable', label: 'What to build', placeholder: 'a Three.js first-person shooter or interactive physics sandbox' },
      { name: 'quality_bar', label: 'Elite reference bar', placeholder: 'AAA visual fidelity, 60fps smooth motion, zero clipping across desktop and mobile' },
      { name: 'max_rounds', label: 'Max iterations', placeholder: '3', defaultValue: '3' },
    ],
    anatomy: [
      { label: 'Side-by-side blind critic', explanation: 'Mirrors the Claude-of-Duty prompt rule forcing visual comparison against a real benchmark.' },
      { label: 'Subsystem fan-out', explanation: 'Assigns focused sub-agents per domain so polish does not dilute across one monolith.' },
      { label: 'Bounded loop cap', explanation: 'Prevents runaway looping while enforcing iterative quality uplift.' },
    ],
    tags: ['matt-shumer', 'gauntlet-loop', 'blind-critic', 'multi-agent', 'quality'],
    originNote: 'Grounded in mshumer/Claude-of-Duty/prompt.md.',
    sourceUrl: 'https://github.com/mshumer/Claude-of-Duty/blob/main/prompt.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 5. Preserved original ID: matt-shumer-meta-prompt-architect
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
      { label: 'Diagnosis before rewrite', explanation: 'Teaches why the prompt improved instead of handing back a black box.' },
      { label: 'Target-model tuning', explanation: 'Tailors delimiter and reasoning structure to the specific engine executing it.' },
      { label: 'Built-in 3-case eval', explanation: 'Turns prompt writing into testable engineering rather than vibes.' },
    ],
    tags: ['matt-shumer', 'meta-prompt', 'prompt-upgrade', 'evals'],
    originNote: 'Synthesized from Matt Shumer meta-prompting and prompt-reflection workflows.',
    sourceUrl: 'https://x.com/mattshumer_',
    version: '1.0',
    origin: 'builtin',
  },

  // 6. matt-pocock-implement-spec
  {
    id: 'matt-pocock-implement-spec',
    title: 'Matt Pocock /implement-spec Task-Graph Orchestrator',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Treats tickets as a dependency task graph, dispatching fresh worktree implementers and merging onto one integration branch.',
    whenToUse: 'Executing a full multi-ticket spec with parallel sub-agents and clean git isolation.',
    avoidWhen: 'Single small ticket that fits easily in one focused session.',
    prompt: `Implement {{spec_ref}} across its ticket set onto a single **integration branch** ({{integration_branch}}).

Treat tickets as a **task graph** with blocking edges, not a linear list. There is always a **frontier** of unblocked tickets ready to run.

Orchestration rules:
1. Read the spec and tickets to map blocking dependencies and identify the ready frontier.
2. Optional exploration pass: dispatch a fresh explorer sub-agent to save shared codebase notes outside the repo before coding starts.
3. For each ready ticket, spawn a fresh **implementer sub-agent** in its own git worktree and branch:
   - Confirm the worktree is based on {{integration_branch}} before starting.
   - Build the ticket using strict TDD.
   - Merge the latest {{integration_branch}} tip back into its branch before reporting done.
4. Keep sub-agent prompts sparse: pass **context pointers** (paths, ticket IDs, commit SHAs) rather than pasting duplicate prose.
5. As each ticket completes, merge it cleanly into {{integration_branch}} with a fresh merger sub-agent and advance the frontier.`,
    variables: [
      { name: 'spec_ref', label: 'Spec & tickets reference', placeholder: 'docs/specs/billing.md and tickets #101-#108' },
      { name: 'integration_branch', label: 'Integration branch name', placeholder: 'feat/billing-v2' },
    ],
    anatomy: [
      { label: 'Frontier task graph', explanation: 'Maximizes concurrency by dispatching every unblocked ticket in parallel.' },
      { label: 'Sparse context pointers', explanation: 'Keeps orchestrator and implementer contexts lean by pointing to durable files instead of duplicating prose.' },
      { label: 'Isolated worktree merges', explanation: 'Prevents parallel agents from clobbering uncommitted edits on a shared tree.' },
    ],
    tags: ['matt-pocock', 'implement-spec', 'task-graph', 'worktrees', 'orchestration'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/implement-spec/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/implement-spec/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 7. matt-pocock-code-review
  {
    id: 'matt-pocock-code-review',
    title: 'Matt Pocock Two-Axis /code-review (Standards + Spec)',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Runs two isolated parallel reviewers: Standards (repo rules + code smells) and Spec (missing/extra/wrong behavior).',
    whenToUse: 'Reviewing a PR, branch diff, or completed feature against both coding conventions and originating requirements.',
    avoidWhen: 'No spec exists and you only need a quick syntax sanity check.',
    prompt: `Perform a two-axis code review of changes since {{base_ref}} against spec {{spec_source}}.

Spawn **two independent sub-agents** with fresh context windows so neither pollutes the other:

Axis 1 — **Standards Reviewer** (pass diff + commit list + repo standards files):
- Flag every violation of documented repo standards (cite file + rule; repo overrides baseline).
- Spot judgement-call baseline smells: Mysterious Name, Duplicated Code, Feature Envy, Data Clumps, Primitive Obsession, Repeated Switches, Shotgun Surgery, Divergent Change, Speculative Generality, Message Chains, Middle Man, Refused Bequest.
- Skip anything linters or typecheckers already enforce.

Axis 2 — **Spec Reviewer** (pass diff + commit list + spec contents):
- Missing or partial requirements
- Unrequested scope creep
- Requirements implemented wrongly (quote the exact spec line for each finding)

Aggregate both reports **side by side** and conclude whether Standards and Spec each PASS or FAIL.`,
    variables: [
      { name: 'base_ref', label: 'Base ref (commit/branch/tag)', placeholder: 'main' },
      { name: 'spec_source', label: 'Spec / issue source', placeholder: 'Issue #42 or docs/specs/search.md' },
    ],
    anatomy: [
      { label: 'Two orthogonal axes', explanation: 'Catches code that satisfies conventions yet builds the wrong thing, and vice versa.' },
      { label: 'Fresh parallel contexts', explanation: 'Stops convention nitpicks from crowding out spec compliance checks.' },
      { label: 'Repo-overrides-baseline smells', explanation: 'Uses classic smell heuristics as judgement calls while deferring to documented project rules.' },
    ],
    tags: ['matt-pocock', 'code-review', 'standards', 'spec-check', 'subagents'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/code-review/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/code-review/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 8. matt-pocock-codebase-design
  {
    id: 'matt-pocock-codebase-design',
    title: 'Matt Pocock Deep Modules /codebase-design',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Applies deep-module vocabulary (module, interface, depth, seam, adapter, leverage, locality) to sharpen boundaries.',
    whenToUse: 'Designing a new module interface, deciding where a seam belongs, or eliminating thin pass-through wrappers.',
    avoidWhen: 'Renaming variables or making isolated single-line bug fixes.',
    prompt: `Analyze and design {{target_area}} using the **deep-module** vocabulary exclusively (use: module, interface, implementation, depth, seam, adapter, leverage, locality).

Evaluate these questions:
1. **Depth vs shallowness**: Which modules expose an interface nearly as complex as their implementation? Can methods be fewer, parameters simpler, and complexity hidden inside?
2. **The deletion test**: If we deleted a suspected shallow module, would complexity vanish (pass-through) or reappear across N callers (earning its keep)?
3. **Seam validation**: Apply "one adapter = hypothetical seam; two adapters = real seam." Remove speculative abstractions with only one implementation.
4. **Test surface**: Ensure callers and tests cross the same external seam without peeking past the interface.

Deliver:
- Current friction map citing exact files
- Proposed deep interface shape with minimal surface
- Expected gains in caller leverage and maintainer locality.`,
    variables: [
      { name: 'target_area', label: 'Subsystem or files to design', placeholder: 'src/storage/ and its repository helpers' },
    ],
    anatomy: [
      { label: 'Locked vocabulary', explanation: 'Prevents vague swaps between component, service, API, and boundary.' },
      { label: 'Deletion test', explanation: 'Cleanly exposes pass-through bloat that only moves complexity around.' },
      { label: 'Two-adapter rule', explanation: 'Blocks premature interfaces until a real second implementation exists.' },
    ],
    tags: ['matt-pocock', 'codebase-design', 'deep-modules', 'seams', 'architecture'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/codebase-design/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/codebase-design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 9. matt-pocock-diagnosing-bugs
  {
    id: 'matt-pocock-diagnosing-bugs',
    title: 'Matt Pocock /diagnosing-bugs Tight Feedback Loop',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Builds a fast, deterministic red-capable repro loop first, minimizes the trigger, then verifies root cause before patching.',
    whenToUse: 'Hard bugs, flaky failures, or performance regressions where guessing wastes turns.',
    avoidWhen: 'Obvious typos with an exact compiler line number.',
    prompt: `Diagnose {{bug_report}} using a strict phase-gated loop. Skip a phase only if you explicitly justify why.

Phase 0 — **Redact**: Strip secrets, tokens, or PII before logging traces.
Phase 1 — **Build a tight feedback loop**: Create the fastest runnable check that is:
- Red-capable (triggers the user's exact symptom, not an unrelated crash)
- Deterministic (pin time, seed RNG, isolate filesystem/network)
- Fast (seconds, not minutes) and agent-runnable
Phase 2 — **Reproduce + minimise**: Shrink inputs until removing any remaining piece stops reproducing the symptom.
Phase 3 — **Hypothesize + prove**: Rank root-cause hypotheses, instrument or read actual state to falsify each, and identify the exact faulty line.
Phase 4 — **Minimal fix + regression check**: Patch the root cause, re-run the loop to prove GREEN, clean up temporary probes, and leave the regression test behind.`,
    variables: [
      { name: 'bug_report', label: 'Bug or regression symptom', placeholder: 'Exported CSV drops rows with trailing commas under concurrent requests.' },
    ],
    anatomy: [
      { label: 'Red-capable loop gate', explanation: 'Stops debugging blind by verifying a check that catches the exact reported failure.' },
      { label: 'Determinism levers', explanation: 'Eliminates flake early by pinning clocks, seeds, and I/O.' },
      { label: 'Minimal trigger', explanation: 'Shrinking the repro exposes the faulty invariant far faster than reading raw logs.' },
    ],
    tags: ['matt-pocock', 'debugging', 'repro-loop', 'root-cause', 'regression'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/diagnosing-bugs/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/diagnosing-bugs/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 10. matt-pocock-domain-modeling
  {
    id: 'matt-pocock-domain-modeling',
    title: 'Matt Pocock /domain-modeling (GLOSSARY + ADRs)',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Sharpens ubiquitous language, stress-tests edge scenarios, and records crystallized terms in GLOSSARY.md and ADRs.',
    whenToUse: 'Starting a bounded context, resolving overloaded words like "account" or "order", or locking key architecture decisions.',
    avoidWhen: 'Quick tactical fixes inside an already unambiguous domain.',
    prompt: `Actively sharpen the domain model for {{domain_topic}}.

File layout (create lazily only when something crystallizes):
- Single context: \`GLOSSARY.md\` and \`docs/adr/NNNN-slug.md\`
- Multiple contexts: \`GLOSSARY-MAP.md\` pointing to per-context glossaries

During this session:
1. **Challenge against the glossary**: Flag any term I use that conflicts with existing definitions in \`GLOSSARY.md\`.
2. **Sharpen fuzzy language**: When I use overloaded words ("account", "user", "item", "sync"), propose distinct canonical terms and ask which applies.
3. **Invent edge-case scenarios**: Stress-test relationships between concepts with concrete scenarios that probe boundary states (cancellations, partial failures, duplicates).
4. **Capture immediately**: As soon as a term or decision locks, draft the exact concise entry for \`GLOSSARY.md\` or the numbered ADR.`,
    variables: [
      { name: 'domain_topic', label: 'Domain or feature area', placeholder: 'Subscription pauses, prorated upgrades, and seat transfers' },
    ],
    anatomy: [
      { label: 'Active terminology challenge', explanation: 'Prevents vague synonym drift across specs, code, and agent prompts.' },
      { label: 'Scenario stress-testing', explanation: 'Concrete edge cases reveal hidden concept splits before schema lock-in.' },
      { label: 'Lazy artifact creation', explanation: 'Writes GLOSSARY.md and ADRs only when real decisions stabilize.' },
    ],
    tags: ['matt-pocock', 'domain-modeling', 'ddd', 'glossary', 'adr'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/domain-modeling/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/domain-modeling/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 11. matt-pocock-improve-codebase-architecture
  {
    id: 'matt-pocock-improve-codebase-architecture',
    title: 'Matt Pocock /improve-codebase-architecture Audit',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'refactor-clean',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Scans git hotspots for shallow modules and proposes before/after deepening candidates without rushing to code.',
    whenToUse: 'Periodic architecture cleanup when changes keep scattering across tiny coupled files.',
    avoidWhen: 'Mid-incident patching or tight single-file bug fixes.',
    prompt: `Find **deepening opportunities** in {{scope}} that turn shallow modules into deep ones for better testability and AI-navigability.

Process:
1. **Scope via git hotspots (YAGNI)**: Inspect \`git log --oneline -n 60\` to prioritize frequently modified areas unless I named a specific subsystem. Read \`GLOSSARY.md\` and relevant ADRs first.
2. **Hunt organic friction**:
   - Understanding one concept forces bouncing between many tiny modules
   - Shallow modules whose interface rivals their implementation
   - Pure helpers extracted solely for tests while real bugs hide in callers (broken locality)
   - Tightly coupled modules leaking across seams
   - Untested paths hard to drive through their public interface
3. **Apply the deletion test** to every candidate.
4. **Present ranked candidates** (do NOT propose exact interfaces yet). For each: Files, Problem, Plain-English Solution, Locality/Leverage Benefits, Before/After ASCII diagram, and Strength (\`Strong\` / \`Worth exploring\` / \`Speculative\`).
5. End with a **Top recommendation** and ask which candidate to explore next.`,
    variables: [
      { name: 'scope', label: 'Target scope (or "git hotspots")', placeholder: 'git hotspots across src/' },
    ],
    anatomy: [
      { label: 'Hotspot-driven YAGNI', explanation: 'Focuses refactoring energy where churn actually occurs instead of untouched legacy code.' },
      { label: 'No premature interface lock', explanation: 'Aligns on which module deserves deepening before debating method signatures.' },
      { label: 'Graded confidence badge', explanation: 'Separates high-conviction wins from speculative redesigns.' },
    ],
    tags: ['matt-pocock', 'architecture', 'refactor', 'deep-modules', 'audit'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/improve-codebase-architecture/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/improve-codebase-architecture/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 12. matt-pocock-pr-template
  {
    id: 'matt-pocock-pr-template',
    title: 'Matt Pocock /pr High-Signal PR Body',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Drafts crisp PR descriptions with a visual diff sketch, Before/After proof, and one-way vs two-way Merge Danger.',
    whenToUse: 'Opening any PR where reviewers need fast clarity on risk, evidence, and rollback cost.',
    avoidWhen: 'Empty WIP draft commits with no meaningful diff yet.',
    prompt: `Inspect {{diff_source}} and write a concise, high-signal PR description using this exact structure:

## Summary
<Compact ASCII diagram, diff-sketch, or file tree showing how the change fits together. No prose filler.>

## Evidence
- **Before:** <exact failing test output, screenshot note, or baseline behavior>
  **After:** <exact passing test output, screenshot note, or verified behavior>

## Merge Danger
**Door:** <one-way (hard to revert: schema/API/data) or two-way (easy rollback)>
<1-2 lines explaining reversibility>

**Blast Radius:** <one-word scope: isolated | module | service | system>
<1-2 lines naming what could break if an assumption is wrong>

Do not invent unrun test results; if Before/After evidence is missing, mark it explicitly.`,
    variables: [
      { name: 'diff_source', label: 'Branch / diff reference', placeholder: 'git diff main...HEAD' },
    ],
    anatomy: [
      { label: 'Sketch over essay', explanation: 'Diagrams and trees orient reviewers far faster than narrative commit summaries.' },
      { label: 'Paired Before/After proof', explanation: 'Shows the exact transition from broken/missing to verified.' },
      { label: 'Door & Blast Radius', explanation: 'Lets reviewers calibrate scrutiny based on real reversibility risk.' },
    ],
    tags: ['matt-pocock', 'pr', 'evidence', 'reviewability', 'workflow'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/pr/SKILL.md (crediting HumanLayer show-me).',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/pr/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 13. matt-pocock-prototype
  {
    id: 'matt-pocock-prototype',
    title: 'Matt Pocock Throwaway /prototype',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Builds deliberately throwaway code tailored to answer one crisp design question (logic/state model OR UI feel).',
    whenToUse: 'Sanity-checking whether a UI layout or state machine feels right before wiring production plumbing.',
    avoidWhen: 'Final production features where tests, migrations, and error handling are required.',
    prompt: `Build a **throwaway prototype** to answer ONE design question: {{design_question}}.

First, classify the branch and state your choice at the top:
- **Logic / state model**: "Does this transition/data model feel right?" Build a minimal executable harness exercising realistic and awkward edge sequences.
- **UI**: "What should this look and feel like?" Build a self-contained visual interactive mockup with realistic sample data so we can click through states immediately.

Throwaway rules:
1. Optimize strictly for learning speed—skip auth, migrations, persistence layers, and speculative abstractions.
2. Isolate the prototype in a clearly labeled scratch path so it is trivial to delete afterward.
3. End with what the prototype proved, what surprised you, and the recommendation for the real build.`,
    variables: [
      { name: 'design_question', label: 'Design question to answer', placeholder: 'Does inline variable pill editing feel faster than a side drawer form?' },
    ],
    anatomy: [
      { label: 'Question-first branching', explanation: 'Prevents building UI polish for a logic question or dry CLI tests for a visual feel question.' },
      { label: 'Explicitly disposable', explanation: 'Removes production-ceremony drag and stops hacky prototypes from sneaking into main.' },
      { label: 'Decision readout', explanation: 'Closes the experiment with a clear recommendation rather than orphaned demo code.' },
    ],
    tags: ['matt-pocock', 'prototype', 'ui-exploration', 'state-model'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/prototype/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/prototype/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 14. matt-pocock-research
  {
    id: 'matt-pocock-research',
    title: 'Matt Pocock Primary-Source /research Brief',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Delegates deep investigation to a fresh background agent grounded strictly in primary sources and saved as cited Markdown.',
    whenToUse: 'Checking library APIs, specs, framework internals, or benchmarks without cluttering your main coding context.',
    avoidWhen: 'Quick single-line syntax lookups you can confirm in seconds.',
    prompt: `Investigate {{research_question}} using a fresh read-only research pass (spawn a background sub-agent if available so main context stays clean).

Rules:
1. Rely on **primary sources** only (official docs, source code, RFCs, first-party APIs)—never secondary blog summaries. Trace every claim back to the owner of that fact.
2. Save the distilled findings to a single Markdown file at {{output_path}} matching repository conventions.
3. Cite exact URLs, file paths, or version numbers beside every factual claim.
4. Separate confirmed facts from open questions or version-specific caveats.
5. Return a 5-line executive summary plus the saved file path.`,
    variables: [
      { name: 'research_question', label: 'Question to research', placeholder: 'How does Node 22 node:test handle parallel file isolation and coverage?' },
      { name: 'output_path', label: 'Markdown output path', placeholder: 'docs/research/node-test-runner.md' },
    ],
    anatomy: [
      { label: 'Primary-source mandate', explanation: 'Eliminates telephone-game hallucinations copied from outdated tutorials.' },
      { label: 'Single durable file', explanation: 'Persists verified knowledge across future sessions instead of trapping it in chat.' },
      { label: 'Thin return summary', explanation: 'Keeps the caller context window focused on implementation.' },
    ],
    tags: ['matt-pocock', 'research', 'primary-sources', 'citations', 'markdown'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/research/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/research/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 15. matt-pocock-retro
  {
    id: 'matt-pocock-retro',
    title: 'Matt Pocock Agent Environment /retro',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits a coding session to upgrade navigation pointers, automated checks, coding standards, and tool economy.',
    whenToUse: 'After a painful or slow session where the agent hunted for files, hit avoidable bugs, or burned excessive tokens.',
    avoidWhen: 'Smooth one-shot tasks with zero friction.',
    prompt: `Conduct a structured **retrospective** on {{session_scope}} to improve our coding agent environment for future runs.

Evaluate all 7 levers and rank findings by severity:
1. **Navigation**: Missing pointers or hidden cross-file dependencies that slowed discovery.
2. **Automated checks**: Errors a linter, typecheck, test, or CI guardrail could catch. Inspect existing scripts first so unwired/broken checks are caught instead of reinvented. Note missing guardrails as findings.
3. **Coding standards**: Classify mistakes first—**mechanical** rules (banned APIs, syntax, import paths) become deterministic checks; only genuine **judgement calls** belong in \`CODING_STANDARDS.md\` (read at review time, not implementation time).
4. **Global AGENTS.md**: Bloat that belongs in review standards or CI instead of every turn's prompt.
5. **Tool economy**: Token-heavy calls that cheaper tooling or focused scripts can replace.
6. **No-ops**: Steering lines that change zero model behavior.
7. **Information access**: Missing read-only logs, metrics, or service visibility.`,
    variables: [
      { name: 'session_scope', label: 'Session or log to audit', placeholder: 'this current session' },
    ],
    anatomy: [
      { label: 'Mechanical vs judgement split', explanation: 'Stops markdown instruction bloat by pushing deterministic rules into linters and CI.' },
      { label: 'Implementation vs review load', explanation: 'Shifts standards checking onto the low-pressure reviewer rather than the busy implementer.' },
      { label: 'No-op pruning', explanation: 'Identifies dead steering text wasting context on every turn.' },
    ],
    tags: ['matt-pocock', 'retro', 'harness', 'agents-md', 'guardrails'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/retro/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/retro/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 16. matt-pocock-triage
  {
    id: 'matt-pocock-triage',
    title: 'Matt Pocock /triage Issue & PR State Machine',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Classifies issues and external PRs into one category role plus one state role and produces agent-ready execution briefs.',
    whenToUse: 'Clearing an issue backlog, qualifying incoming bug reports, or evaluating community pull requests consistently.',
    avoidWhen: 'Private throwaway experiments with no tracker or backlog.',
    prompt: `Triage {{target_items}} through a strict role state machine. Treat every PR as an issue with attached code.

Assign **exactly one category role**:
- \`bug\`: something is broken
- \`enhancement\`: new feature or improvement

Assign **exactly one state role**:
- \`needs-triage\`: maintainer evaluation pending
- \`needs-info\`: waiting on reporter details (draft crisp minimum questions)
- \`ready-for-agent\`: fully specified with an attached agent-ready brief (for PRs: exact next step on the diff)
- \`ready-for-human\`: requires human implementation or merge
- \`wontfix\`: out of scope or declined (give one polite, concrete reason)

Flag any conflicting labels. For every \`ready-for-agent\` item, write a self-contained brief naming problem, files/seams, non-goals, and acceptance check.`,
    variables: [
      { name: 'target_items', label: 'Issues or PRs to triage', placeholder: 'issues #12-#25 or PR #42' },
    ],
    anatomy: [
      { label: 'One category + one state', explanation: 'Enforces clean mutual exclusion so backlog queries stay unambiguous.' },
      { label: 'PR-as-issue unification', explanation: 'Reuses the exact same triage machine for external code contributions.' },
      { label: 'Agent-ready handoff brief', explanation: 'Converts vague reports directly into autonomous-runnable specs.' },
    ],
    tags: ['matt-pocock', 'triage', 'issues', 'state-machine', 'backlog'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/triage/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/triage/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 17. matt-pocock-wayfinder
  {
    id: 'matt-pocock-wayfinder',
    title: 'Matt Pocock /wayfinder Fog-of-War Map',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Breaks massive multi-session initiatives wrapped in fog into a shared map of decision tickets resolved one at a time.',
    whenToUse: 'Ambiguous epics too large for a single agent session where premature coding would lock the wrong direction.',
    avoidWhen: 'Well-understood features ready for immediate `/to-spec` or implementation.',
    prompt: `Chart a **wayfinder map** for this large initiative wrapped in fog. Do NOT execute implementation work yet—**plan, don't do**.

Initiative:
{{initiative}}

Produce the shared map artifact with:
1. **Destination**: Crisp outcome that marks when the fog clears (e.g., locked spec, migration decision, or architectural plan).
2. **Decisions so far**: Already settled facts (with links/pointers).
3. **Fog of war / Not yet specified**: Unknown areas we intentionally defer until closer tickets resolve.
4. **Out of scope**: Explicit boundaries kept outside this map.
5. **Decision tickets** (each ticket resolves a *question*, NOT a build slice):
   - Ticket ID, type (research / prototype / grill / architecture), exact question
   - Blocking dependencies
   - Completion criterion proving the decision is closed

Recommend which single unblocked decision ticket to resolve first.`,
    variables: [
      { name: 'initiative', label: 'Large fuzzy initiative', placeholder: 'Migrate our single-tenant desktop plugin to multi-user cloud sync.' },
    ],
    anatomy: [
      { label: 'Decision tickets vs build slices', explanation: 'Separates clearing ambiguity from writing production code.' },
      { label: 'Explicit fog of war', explanation: 'Gives permission not to prematurely guess downstream details.' },
      { label: 'Session-spanning artifact', explanation: 'Lets multiple fresh agents advance one decision at a time cleanly.' },
    ],
    tags: ['matt-pocock', 'wayfinder', 'planning', 'roadmap', 'decision-map'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/wayfinder/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/wayfinder/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 18. matt-pocock-wizard
  {
    id: 'matt-pocock-wizard',
    title: 'Matt Pocock Interactive Setup /wizard',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Authors a reusable bash wizard guiding humans stage by stage through credentials, dashboards, and manual steps only they can perform.',
    whenToUse: 'Provisioning CI secrets, third-party dashboards, OAuth setup, or one-off production cutovers.',
    avoidWhen: 'Tasks the agent can execute directly and safely without human login or clicks.',
    prompt: `Write an interactive, idempotent bash **wizard script** ({{script_path}}) that guides a human through the manual steps of {{procedure}}.

Design requirements:
- **Human-only scope**: Automate anything scriptable; reserve wizard prompts strictly for browser logins, dashboard clicks, secret copying, or irreversible approvals.
- **Stage-by-stage UX**: Display progress (\`Stage X of N\`), exact URLs to open (using \`open\` / \`xdg-open\` / WSL fallback), exact buttons to click, and confirmation gates before advancing.
- **Safe secret handling**: Read secrets with hidden input (\`read -s\`), never echo them, and perform idempotent upserts into \`.env\` or \`gh secret set\`.
- **Closing summary**: List every value written, what remains optional, and one command to verify setup succeeded.
- Treat the script as ephemeral in scratch storage unless requested for repo commit.`,
    variables: [
      { name: 'procedure', label: 'Manual procedure', placeholder: 'Configure Stripe webhook secret, GitHub Actions token, and staging DB URL' },
      { name: 'script_path', label: 'Output script path', placeholder: 'scripts/setup-staging.sh' },
    ],
    anatomy: [
      { label: 'Human-only boundary', explanation: 'Stops wasting wizard prompts on commands the shell can just execute.' },
      { label: 'Idempotent secret upserts', explanation: 'Allows safe re-runs when a user quits or updates one rotated key.' },
      { label: 'Cross-platform URL opener', explanation: 'Eliminates copy-paste friction on macOS, Linux, and WSL.' },
    ],
    tags: ['matt-pocock', 'wizard', 'bash', 'onboarding', 'secrets'],
    originNote: 'Adapted from mattpocock/skills/skills/engineering/wizard/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/engineering/wizard/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 19. matt-pocock-handoff
  {
    id: 'matt-pocock-handoff',
    title: 'Matt Pocock Timestamped /handoff Brief',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Compacts the current session into a pointer-first handoff document in OS temp storage so a fresh agent continues cleanly.',
    whenToUse: 'Context window getting full, switching agents/models, or pausing mid-task for another session.',
    avoidWhen: 'Task is completely done and merged with zero open threads.',
    prompt: `Write a compact **handoff document** so a fresh agent can continue work focused on: {{next_focus}}.

Save rules:
- Write it to OS temp storage (\`$TMPDIR\`, else \`/tmp\`, or \`%TEMP%\` on Windows)—NOT inside the repository.
- Start with the exact **date and time** written and explicitly warn the next agent that every claim may have drifted; re-check live branches, PRs, and files before acting.
- **Zero duplication**: Do not copy specs, diffs, plans, or ADRs already stored elsewhere—reference them by path or URL.
- **Redact secrets**: Strip API keys, passwords, tokens, and PII.
- Include sections for: Current State, Decisions Locked, Open Risks/Blockers, Exact Verification Commands, and **Suggested Skills** to invoke first.

Report the saved absolute path when done.`,
    variables: [
      { name: 'next_focus', label: 'Next session focus', placeholder: 'Finish dark-mode contrast fixes and run final e2e suite' },
    ],
    anatomy: [
      { label: 'Staleness disclaimer', explanation: 'Prevents the next agent from trusting outdated branch or test state blindly.' },
      { label: 'Temp-dir placement', explanation: 'Keeps transient coordination docs out of git status and repo history.' },
      { label: 'Pointer-first compression', explanation: 'Protects the fresh context window from bloated duplicated text.' },
    ],
    tags: ['matt-pocock', 'handoff', 'context', 'session-continuity'],
    originNote: 'Adapted from mattpocock/skills/skills/productivity/handoff/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/productivity/handoff/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 20. matt-pocock-teach
  {
    id: 'matt-pocock-teach',
    title: 'Matt Pocock /teach Mastery Workspace',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Structures deep learning into a persistent workspace with MISSION.md, trusted RESOURCES.md, interactive lessons, and learning records.',
    whenToUse: 'Mastering a complex new skill or subject across multiple sessions with durable progress tracking.',
    avoidWhen: 'One-off trivia questions or quick syntax checks.',
    prompt: `Set up and run a structured **/teach** session for learning {{topic}}.

My mission / reason for learning:
{{mission}}

Workspace layout:
- \`MISSION.md\`: Why this topic matters to me (grounds every lesson).
- \`RESOURCES.md\`: High-trust primary sources (never trust parametric memory alone).
- \`./lessons/0001-<slug>.html\`: Self-contained interactive HTML lesson teaching ONE tightly scoped concept tied to my mission.
- \`./reference/*.html\`: Printable compressed cheat sheets / glossaries.
- \`./learning-records/0001-<slug>.md\`: Non-obvious insights I unlocked (gauges my zone of proximal development).

Design the lesson for **storage strength**, not mere reading fluency: require active recall, worked edge cases, and one hands-on exercise. Start by proposing the first tiny lesson and trusted resources.`,
    variables: [
      { name: 'topic', label: 'Subject to master', placeholder: 'Distributed consensus (Raft) / WebGL fragment shaders' },
      { name: 'mission', label: 'Real-world mission', placeholder: 'Understand leader election well enough to debug our sync engine.' },
    ],
    anatomy: [
      { label: 'Mission-anchored curriculum', explanation: 'Filters out textbook filler by tying every lesson directly to a concrete goal.' },
      { label: 'Learning records as ADRs', explanation: 'Tracks durable mastery so future sessions hit the right difficulty edge.' },
      { label: 'Storage over fluency', explanation: 'Prefers active recall exercises over passive smooth explanations.' },
    ],
    tags: ['matt-pocock', 'teach', 'learning', 'pedagogy', 'html-lessons'],
    originNote: 'Adapted from mattpocock/skills/skills/productivity/teach/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/productivity/teach/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 21. matt-pocock-to-questionnaire
  {
    id: 'matt-pocock-to-questionnaire',
    title: 'Matt Pocock /to-questionnaire Async Discovery',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns a blocked decision into a crisp, ordered discovery questionnaire for a stakeholder who holds the missing knowledge.',
    whenToUse: 'Preparing an async doc or meeting agenda to extract product, legal, or domain facts only someone else knows.',
    avoidWhen: 'Answers already exist inside the repository or local docs.',
    prompt: `Turn this blocked decision into a crisp **discovery questionnaire** for {{recipient}} so I can unblock {{decision_needed}}.

Rule: **Grill the send, not the subject.** Only ask me clarifying questions about who receives it and what concrete facts I must walk away with; if both are clear below, write the document directly.

Document structure:
- Title, **Purpose**, **From/To**, and **How your answers will be used**
- **Context**: One tight paragraph orienting a busy reader who was not in my head
- **How to answer**: Brief low-friction instructions (short bullets, guesses labeled)
- **Questions**: Ordered most-important-first (async may only get one pass), grouped under theme headings when >6 questions, aimed squarely at the knowledge gap

Save as \`to-questionnaire-<slug>.md\` or return ready to copy-paste.`,
    variables: [
      { name: 'recipient', label: 'Recipient role & expertise', placeholder: 'Payments lead engineer who built the legacy webhook processor' },
      { name: 'decision_needed', label: 'Decision / facts needed back', placeholder: 'Confirm retry SLA, idempotency window, and refund event ordering' },
    ],
    anatomy: [
      { label: 'Grill the send', explanation: 'Targets the exact gap between what the sender lacks and what the recipient uniquely knows.' },
      { label: 'Most-important-first ordering', explanation: 'Protects critical decisions when busy stakeholders stop reading halfway through.' },
      { label: 'Zero-jargon context block', explanation: 'Orients cold readers in one paragraph without dumping a memo.' },
    ],
    tags: ['matt-pocock', 'questionnaire', 'async', 'communication', 'discovery'],
    originNote: 'Adapted from mattpocock/skills/skills/productivity/to-questionnaire/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/productivity/to-questionnaire/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 22. matt-pocock-writing-for-agents
  {
    id: 'matt-pocock-writing-for-agents',
    title: 'Matt Pocock /writing-for-agents Spec & Skill Craft',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Sharpens AGENTS.md, CLAUDE.md, and SKILL.md via context pointers, progressive disclosure, completion criteria, and leading words.',
    whenToUse: 'Authoring or refactoring agent skills, steering docs, or runbooks that models follow inconsistently.',
    avoidWhen: 'Marketing prose or narrative blog posts written strictly for humans.',
    prompt: `Audit and rewrite {{doc_path}} using **writing-for-agents** principles so agents follow the same reliable process every run:

1. **Context pointers**: Tighten every pointer's wording and trigger condition. A weakly worded pointer to a must-have doc is a variance bug.
2. **Information hierarchy & progressive disclosure**: Rank content cleanly into (a) in-file ordered steps, (b) flat in-file reference, and (c) disclosed external files behind pointers. Push branch-only details behind pointers to stop sprawl.
3. **Co-location**: Group each concept's definition, rules, and caveats under one heading instead of scattering them.
4. **Completion criteria**: End every step with a checkable, exhaustive criterion ("every modified file accounted for", not "understanding reached") to prevent premature completion.
5. **Leading words**: Replace verbose explanations with compact pretrained concepts (e.g., *tracer bullets*, *fog of war*, *lesson*) that recruit strong priors cheaply.

Output a crisp audit of variance bugs found, then the tightened rewrite.`,
    variables: [
      { name: 'doc_path', label: 'Skill or AGENTS.md file', placeholder: 'AGENTS.md or skills/deploy/SKILL.md' },
    ],
    anatomy: [
      { label: 'Progressive disclosure ladder', explanation: 'Protects attention on main workflow steps by moving branch details behind pointers.' },
      { label: 'Exhaustive completion criteria', explanation: 'Resists the pull of later steps that makes agents rush the current one.' },
      { label: 'Leading words', explanation: 'Reuses compact pretrained concepts to encode rich behavior in minimal tokens.' },
    ],
    tags: ['matt-pocock', 'writing-for-agents', 'skills', 'agents-md', 'prompt-design'],
    originNote: 'Adapted from mattpocock/skills/skills/productivity/writing-for-agents/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/productivity/writing-for-agents/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 23. matt-pocock-git-guardrails
  {
    id: 'matt-pocock-git-guardrails',
    title: 'Matt Pocock Git Guardrails PreToolUse Hook',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Installs a deterministic PreToolUse hook blocking destructive git commands before an autonomous agent executes them.',
    whenToUse: 'Giving coding agents shell permissions in repos where force-push, reset --hard, or clean -fd would be catastrophic.',
    avoidWhen: 'Disposable sandboxes with zero important history or remotes.',
    prompt: `Set up a deterministic **PreToolUse git-guardrails hook** for {{harness_config}} so dangerous git commands are blocked before execution.

Block list (customizable):
- \`git push\` (all variants, including \`--force\` / \`-f\`)
- \`git reset --hard\`
- \`git clean -f\` / \`-fd\` / \`-fx\`
- \`git checkout -- .\` / \`git restore .\`
- \`git branch -D\`

Steps:
1. Create a small executable script parsing JSON \`tool_input.command\` from stdin; match blocked commands safely and exit code **2** with a clear \`BLOCKED:\` message on stderr explaining why.
2. Merge the hook into {{harness_config}}'s \`hooks.PreToolUse\` array without overwriting existing settings.
3. Run a real self-test piping \`{"tool_input":{"command":"git push origin main"}}\` into the script and confirm exit code 2 plus stderr output.
4. Also test a safe command (\`git status\`) to confirm exit code 0.`,
    variables: [
      { name: 'harness_config', label: 'Harness settings path', placeholder: '.claude/settings.json' },
    ],
    anatomy: [
      { label: 'Deterministic hook vs prose', explanation: 'Blocks irreversible commands with 100% reliability regardless of context fatigue.' },
      { label: 'Exit code 2 block protocol', explanation: 'Feeds a clear BLOCKED reason back to the agent so it adapts safely instead of crashing.' },
      { label: 'Paired negative/positive test', explanation: 'Verifies both blocking danger and permitting normal read/commit commands.' },
    ],
    tags: ['matt-pocock', 'git-guardrails', 'hooks', 'safety', 'claude-code'],
    originNote: 'Adapted from mattpocock/skills/skills/misc/git-guardrails-claude-code/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/misc/git-guardrails-claude-code/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 24. matt-pocock-perfect-docs
  {
    id: 'matt-pocock-perfect-docs',
    title: 'Matt Pocock /perfect-docs Architecture Audit',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits docs sites against Quick Start, Learn, Guides, and Reference with one home per fact and zero forward mentions.',
    whenToUse: 'Restructuring library docs, eliminating duplicate contradictory pages, or verifying export coverage.',
    avoidWhen: 'Internal scratch notes or single-file README prototypes.',
    prompt: `Audit {{docs_root}} against the **perfect-docs** target state. Report every gap as a concrete finding with exact paths.

Vocabulary (use strictly): **quick start**, **mode**, **Learn**, **concept**, **learning graph**, **forward mention**, **Guide**, **Reference**, **entry**, **home**.

Check these invariants:
1. **One home per fact**: Learn owns what each concept is and why; Guides own task steps; Reference owns what each public export does. Flag duplicated facts that can drift apart.
2. **Complete coverage**: Every usage mode has a quick start (working checked code, teaches nothing, links out). Every public export has a Reference entry.
3. **Acyclic learning graph**: Trace reading order in Learn; flag every **forward mention** where a concept is used before its home heading.
4. **Source truth**: Flag code examples out of sync with actual exports, plus broken cross-links or unredirected moved URLs.

Output a prioritized table of gaps and minimal edits to bring the site to target.`,
    variables: [
      { name: 'docs_root', label: 'Docs folder or site path', placeholder: 'docs/ or apps/docs/content/' },
    ],
    anatomy: [
      { label: 'One home per fact', explanation: 'Turns future behavior changes into single-place edits so docs stop contradicting themselves.' },
      { label: 'Acyclic learning graph', explanation: 'Eliminates confusing forward mentions for first-time readers.' },
      { label: 'Three-section separation', explanation: 'Prevents mixing concept essays, task steps, and API reference into noisy monolith pages.' },
    ],
    tags: ['matt-pocock', 'docs', 'information-architecture', 'audit', 'reference'],
    originNote: 'Adapted from mattpocock/skills/skills/in-progress/perfect-docs/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/in-progress/perfect-docs/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 25. matt-pocock-software-factory
  {
    id: 'matt-pocock-software-factory',
    title: 'Matt Pocock /software-factory System Design',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Designs autonomous ticket-to-PR factories with clear service slots and three brakes so accelerators never become a slop cannon.',
    whenToUse: 'Architecting automated triage, bug-fix, scheduled refactor, or PR-review agent pipelines.',
    avoidWhen: 'Solo one-off coding tasks without recurring triggers or CI pipelines.',
    prompt: `Design a **software factory** for this recurring engineering problem: {{problem}}.

Use these exact service slot terms: **ticket tracker**, **ticket source**, **git host**, **orchestrator**, **runner**, **observability platform**.

Rules:
1. **Start from the problem, not the tool**: Identify concrete recurring tasks (triggers, inputs, outputs, retry cap).
2. **Fill every slot** (buy commodity services, build your task logic): propose a clean mapping across the 6 slots (e.g., all-on-GitHub vs Linear + dedicated runner vs custom).
3. **Install all three brakes** (triggers without brakes become a slop cannon):
   - **Automated checks**: deterministic types, lint, tests
   - **Automated review**: cold separate run checking diff against standards and ticket
   - **Human review**: final merge gate feeding lessons back into automated checks
4. **Throttle rollout**: Start with one trigger at low volume (e.g., 1 in 10 reports or daily cron) and cap retry loops before escalating to a human.`,
    variables: [
      { name: 'problem', label: 'Recurring engineering problem', placeholder: 'Incoming bug reports pile up untriaged and PRs wait days for review.' },
    ],
    anatomy: [
      { label: 'Three brakes metaphor', explanation: 'Balances automation speed with deterministic checks, cold review, and human feedback loops.' },
      { label: 'Buy services, build tasks', explanation: 'Keeps custom engineering focused on domain workflow logic instead of rebuilding trackers.' },
      { label: 'Throttled rollout', explanation: 'Prevents flooding reviewers on day one before brakes earn trust.' },
    ],
    tags: ['matt-pocock', 'software-factory', 'automation', 'ci', 'architecture'],
    originNote: 'Adapted from mattpocock/skills/skills/in-progress/software-factory/SKILL.md.',
    sourceUrl: 'https://github.com/mattpocock/skills/blob/main/skills/in-progress/software-factory/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 26. matt-shumer-unslop-writing
  {
    id: 'matt-shumer-unslop-writing',
    title: 'Matt Shumer Unslop Writing Profile',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Strips empirically measured AI writing clichés, sweeping intros, hedging, and buzzwords so prose reads like a specific human.',
    whenToUse: 'Drafting or editing blog posts, essays, emails, release notes, or tutorials to sound crisp and authentic.',
    avoidWhen: 'Legal boilerplate or formal academic citations requiring hedged conventions.',
    prompt: `Write or rewrite {{text_or_topic}} while strictly avoiding these empirically measured AI writing defaults:

Banned cliché phrases (and close variants):
- "In today's [adj] landscape/world", "In an increasingly [adj] world"
- "It's not just about X — it's about Y", "X is more than just Y — it's Z"
- "Here's the thing", "Let's dive in / unpack", "At its core", "The bottom line", "Let that sink in", "It's worth noting", "In other words"

Banned structures & tone:
- Start directly with the real topic—no sweeping world-state intro, no "The future of X", no "Final thoughts" / "Key takeaways" header, no rhetorical-question transitions.
- Commit to claims without serial hedging ("might", "could potentially").
- Cut breathless hype ("game-changing", "remarkable", "transformative") and fake-profound one-line paragraph kickers.

Banned buzzwords: *delve*, *landscape*, *paradigm*, *leverage*, *robust*, *seamless*, *ecosystem*, *holistic*, *nuanced*, *crucial*, *unlock*, *navigate challenges*, *double-edged sword*, *at the intersection of*.

Write like a specific human with varied openings, concrete examples, and natural rhythm.`,
    variables: [
      { name: 'text_or_topic', label: 'Draft text or topic', placeholder: 'Paste your blog draft or describe the essay to write...' },
    ],
    anatomy: [
      { label: 'Empirical ban list', explanation: 'Built by sampling 100 outputs in mshumer/unslop rather than guessing clichés by intuition.' },
      { label: 'Structural anti-templates', explanation: 'Breaks the predictable intro -> 3 sections -> takeaway AI essay skeleton.' },
      { label: 'Specific-human voice', explanation: 'Pushes variation and direct claims instead of median-internet hedging.' },
    ],
    tags: ['matt-shumer', 'unslop', 'writing', 'anti-cliche', 'editorial'],
    originNote: 'Adapted from mshumer/unslop/profiles/writing.md (generated from 100 samples).',
    sourceUrl: 'https://github.com/mshumer/unslop/blob/main/profiles/writing.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 27. matt-shumer-unslop-react-design
  {
    id: 'matt-shumer-unslop-react-design',
    title: 'Matt Shumer Unslop Visual / SaaS UI Profile',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Pro'],
    summary: 'Breaks repetitive AI landing-page defaults: glass navbars, glowing orbs, Inter+serif shortcuts, 3-tier pricing, and fake stats.',
    whenToUse: 'Designing web pages, SaaS landing pages, React frontends, or marketing demos that must not scream "AI-generated".',
    avoidWhen: 'Strict internal maintenance tables locked to an existing corporate component library.',
    prompt: `Design and build {{page_goal}} while actively avoiding these empirically measured AI web-design defaults:

Layout traps to break:
- No default fixed glass navbar (logo left, 3-4 links, CTA right).
- No cookie-cutter stack: hero -> stats row -> features -> pricing -> testimonials -> sticky closing CTA.
- No giant empty viewport-height bands masquerading as minimalism.

Visual & typography traps to break:
- No blurred radial glow orbs, gradient-text H1 words, frosted glass cards, or fake dot-grid backgrounds.
- No reflex charcoal-plus-cyan devtools palette or cream-plus-sage friendly palette.
- Do not reach for Inter or JetBrains/Space Mono on autopilot to substitute for real layout identity.

Component & copy traps to break:
- No 3-card pricing with a middle "Most Popular" badge, 5-star avatar testimonials, or identical plus-icon FAQ rows.
- Zero invented credibility bait ("Trusted by 2,400+ teams", "99.9%", "4.9/5", SOC 2 badges) unless grounded in real input.
- Avoid stock headlines ("Everything your team needs", "Ready to...?", "Get Started / Book a Demo").

Commit to a genuinely distinct layout structure, grounded copy, and domain-specific visual language.`,
    variables: [
      { name: 'page_goal', label: 'Page or UI goal', placeholder: 'Launch page for a local-first SQL debugging desktop app' },
    ],
    anatomy: [
      { label: 'Avoid-list over stock style', explanation: 'Prevents swapping one cliché SaaS template for another prescribed look.' },
      { label: 'Copy + layout coupled', explanation: 'Eliminates fabricated proof numbers and stock CTA lines alongside glow-blob CSS.' },
      { label: 'Grounded domain traps', explanation: 'Explicitly breaks automatic devtools/healthcare/enterprise theme reflexes.' },
    ],
    tags: ['matt-shumer', 'unslop', 'frontend', 'anti-slop', 'landing-page'],
    originNote: 'Adapted from mshumer/unslop/profiles/react-design.md (generated from 20 HTML/screenshot samples).',
    sourceUrl: 'https://github.com/mshumer/unslop/blob/main/profiles/react-design.md',
    version: '1.0',
    origin: 'builtin',
  },

  // 28. matt-shumer-autonomous-researcher
  {
    id: 'matt-shumer-autonomous-researcher',
    title: 'Matt Shumer Autonomous Researcher Orchestrator',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Pro'],
    summary: 'Acts as a principal investigator decomposing a question into testable hypotheses executed iteratively in sandboxes.',
    whenToUse: 'Running empirical ML experiments, benchmark studies, ablations, or multi-hypothesis technical investigations.',
    avoidWhen: 'Deterministic coding edits that already have a clear spec and pass/fail unit test.',
    prompt: `Act as a **principal investigator** orchestrating autonomous research scientists to rigorously answer: {{research_objective}}.

Budget: up to {{num_agents}} specialist researchers per round, max {{max_rounds}} rounds.

Execution protocol:
1. **Decompose**: Break the high-level question into concrete, falsifiable hypotheses that require empirical validation.
2. **Dispatch experiments**: For each hypothesis, spawn an independent researcher with a self-contained sandbox script that:
   - Thinks aloud before acting (stating experimental setup, baseline, and expected signal).
   - Runs real code, streams stdout/stderr, and records exact metrics.
   - Observes results, refines the script if confounded, and signals \`[DONE]\` with verified or falsified verdict.
3. **Evaluate & iterate**: After each round, inspect transcripts critically for flaws, missing baselines, or surprising findings. Launch follow-up rounds only where evidence is inconclusive or opens a high-leverage lead.
4. **Synthesize paper report**: Deliver an information-dense report covering methodology, exact results table, limitations, and final conclusion grounded strictly in executed runs.`,
    variables: [
      { name: 'research_objective', label: 'Research question', placeholder: 'Does label smoothing improve ViT-Base calibration on small noisy datasets?' },
      { name: 'num_agents', label: 'Researchers per round', placeholder: '3', defaultValue: '3' },
      { name: 'max_rounds', label: 'Max rounds', placeholder: '2', defaultValue: '2' },
    ],
    anatomy: [
      { label: 'PI-to-researcher split', explanation: 'Keeps strategic hypothesis selection separated from hands-on sandbox execution.' },
      { label: 'Falsifiable loop', explanation: 'Requires real baselines and executed scripts before accepting any finding.' },
      { label: 'Transcript-grounded synthesis', explanation: 'Prevents invented metrics by tying the final writeup to actual run logs.' },
    ],
    tags: ['matt-shumer', 'research', 'orchestrator', 'experiments', 'multi-agent'],
    originNote: 'Adapted from mshumer/autonomous-researcher/orchestrator.py and agent.py.',
    sourceUrl: 'https://github.com/mshumer/autonomous-researcher/blob/main/orchestrator.py',
    version: '1.0',
    origin: 'builtin',
  },

  // 29. matt-pocock-x-grill-with-docs
  {
    id: 'matt-pocock-x-grill-with-docs',
    title: 'Matt Pocock /grill-with-docs (Living Glossary + ADRs)',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Evolves /grill-me by interviewing in rounds while updating GLOSSARY.md and numbered ADRs live as decisions crystallize.',
    whenToUse: 'New domain features or architectural changes where vocabulary drift and forgotten decisions hurt future sessions.',
    avoidWhen: 'Tiny cosmetic edits inside a completely settled module.',
    prompt: `Run **/grill-with-docs** on: {{idea}}

Rules:
1. Read existing \`GLOSSARY.md\`, \`docs/adr/\`, and relevant source files first. Challenge any term I use that conflicts with documented definitions.
2. Walk the design tree **in rounds**: ask every currently answerable decision at once (numbered, with your recommended default marked clearly). Do NOT ask questions you can answer by reading the repo.
3. **Write docs live as decisions lock**:
   - Record settled ubiquitous terms in \`GLOSSARY.md\` (create lazily only when needed).
   - Record non-obvious trade-offs in \`docs/adr/NNNN-slug.md\` (Context, Decision, Alternatives, Consequences).
4. Do NOT write production code yet. Once the frontier is empty, print the locked summary, touched docs, and recommended next ticket.`,
    variables: [
      { name: 'idea', label: 'Feature or architecture idea', placeholder: 'Add shared workspace presets with conflict detection and undo.' },
    ],
    anatomy: [
      { label: 'Docs written inline', explanation: 'Captures ADRs and terminology while reasoning is fresh instead of reconstructing them later.' },
      { label: 'Conflict checks against glossary', explanation: 'Prevents overloaded words from quietly spawning duplicate concepts.' },
      { label: 'Zero premature coding', explanation: 'Locks shared mental models before a single line of implementation runs.' },
    ],
    tags: ['matt-pocock', 'grill-with-docs', 'adr', 'glossary', 'planning', 'x-viral'],
    originNote: 'Adapted from Matt Pocock (@mattpocockuk) mattpocock/skills evolution of /grill-me shared on X.',
    sourceUrl: 'https://github.com/mattpocock/skills',
    version: '1.0',
    origin: 'builtin',
  },

  // 30. matt-pocock-x-ralph-afk-loop
  {
    id: 'matt-pocock-x-ralph-afk-loop',
    title: 'Matt Pocock AFK / Ralph Autonomous Ticket Loop',
    sourceId: 'matt',
    author: 'Matt Pocock',
    authorHandle: '@mattpocockuk',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Runs a disciplined unattended loop picking the next unblocked vertical ticket, executing strict TDD, verifying, and committing atomically.',
    whenToUse: 'Stepping away from the keyboard ("AFK") once specs are sliced into small independent vertical tickets with green tests.',
    avoidWhen: 'Unsliced vague ideas or tickets lacking deterministic verification commands.',
    prompt: `Run an **AFK / Ralph autonomous loop** against {{tickets_source}} for up to **{{max_iterations}}** iterations.

Per-iteration protocol (strict, repeatable):
1. Read {{tickets_source}} and recent git log to pick the **single highest-priority unblocked ticket** (never skip ahead or bundle multiple tickets).
2. Implement ONLY that ticket using strict TDD (failing test -> minimal green edit -> refactor if helpful).
3. Run the repo verification suite ({{verify_cmd}}). If red, fix the root cause before moving on.
4. Update progress/ticket status and make **one atomic commit** referencing the ticket ID.
5. Append a 3-line breadcrumb to the progress note (done, proof command output, blocker/next).

Stop rules: halt immediately on (a) all tickets done, (b) credential/destructive approval needed, or (c) 3 consecutive failed attempts on the same blocker. Never fake green or weaken tests.`,
    variables: [
      { name: 'tickets_source', label: 'Tickets / backlog file', placeholder: 'tasks/prd-tickets.md' },
      { name: 'verify_cmd', label: 'Full verification command', placeholder: 'npm test && npm run typecheck' },
      { name: 'max_iterations', label: 'Max loop iterations', placeholder: '5', defaultValue: '5' },
    ],
    anatomy: [
      { label: 'One ticket per iteration', explanation: 'Bounds blast radius and keeps every atomic commit trivial to bisect or revert.' },
      { label: 'Fresh-state breadcrumb log', explanation: 'Survives compaction and lets you audit the entire AFK run in 60 seconds.' },
      { label: 'Anti-cheat stop gates', explanation: 'Forbids weakening checks while halting cleanly on genuine blockers.' },
    ],
    tags: ['matt-pocock', 'ralph', 'afk-loop', 'tdd', 'autonomous', 'x-viral'],
    originNote: 'Adapted from Matt Pocock (@mattpocockuk) AFK / Ralph autonomous loop workflow popularized on X and AI Hero.',
    sourceUrl: 'https://x.com/mattpocockuk',
    version: '1.0',
    origin: 'builtin',
  },

  // 31. matt-shumer-x-self-critique-reflection
  {
    id: 'matt-shumer-x-self-critique-reflection',
    title: 'Matt Shumer Verify-Then-Critique Self-Correction',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Separates concise assumption checks and adversarial self-critique from a crisp, polished final answer in one structured pass.',
    whenToUse: 'Complex technical analysis, high-stakes emails/specs, math/logic problems, or tricky trade-off decisions.',
    avoidWhen: 'Simple factual lookups where extra reflection adds latency without gain.',
    prompt: `Solve **{{problem}}** using an internal verification pass followed by two clean output blocks (do not dump verbose scratchpad reasoning):

1. Silently work through the problem, derive a candidate answer, and stress-test it as a harsh skeptical reviewer.
2. Then return ONLY:

<assumptions_and_checks>
- State the key assumptions and competing hypotheses considered.
- Flag the weakest assumption, edge case, counterexample, or hidden cost you caught—and the exact fix applied (do NOT just say "looks good").
</assumptions_and_checks>

<output>
Deliver ONLY the corrected, crisp, final answer incorporating every fix from \`<assumptions_and_checks>\`. Zero filler.
</output>`,
    variables: [
      { name: 'problem', label: 'Problem or decision', placeholder: 'Choose between SQLite WAL and Postgres for a local-first sync tool with 50k rows.' },
    ],
    anatomy: [
      { label: 'Internal verification + audit', explanation: 'Uses silent reasoning plus an explicit compact risk ledger instead of forcing raw chain-of-thought dumps.' },
      { label: 'Anti-rubber-stamp rule', explanation: 'Bars generic "looks good" checks that catch zero defects.' },
      { label: 'Clean <output> isolation', explanation: 'Delivers a crisp copy-ready final answer separated from assumption notes.' },
    ],
    tags: ['matt-shumer', 'reflection', 'self-critique', 'xml', 'reasoning', 'x-viral'],
    originNote: 'Adapted from Matt Shumer (@mattshumer_) viral reflection-prompting pattern shared on X.',
    sourceUrl: 'https://x.com/mattshumer_',
    version: '1.0',
    origin: 'builtin',
  },

  // 32. matt-shumer-x-hard-problem-solver
  {
    id: 'matt-shumer-x-hard-problem-solver',
    title: 'Matt Shumer First-Principles Hard-Problem Escalator',
    sourceId: 'matt',
    author: 'Matt Shumer',
    authorHandle: '@mattshumer_',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Gemini Pro'],
    summary: 'Bans surface summaries on hard ambiguous problems, demanding competing hypotheses, stress tests, and an executable next artifact.',
    whenToUse: 'Stuck architecture knots, product bottlenecks, or open research questions where default LLM answers read like blog fluff.',
    avoidWhen: 'Straightforward CRUD tickets with obvious solutions.',
    prompt: `This is a **hard, non-obvious problem**—give me your highest-rigor reasoning, NOT a generic blog summary.

Problem:
{{problem}}

Hard constraints / context:
{{constraints}}

Deliver:
1. **Reframe the real bottleneck**: Strip buzzwords; state the 1-2 physical, economic, or algorithmic limits dominating this problem.
2. **3 genuinely competing hypotheses / designs** (not minor variations of one safe idea), with exact failure conditions and cost of being wrong for each.
3. **Stress-test against nastiest edge cases**: Show where the popular "textbook" answer breaks under {{constraints}}.
4. **Sharpest recommendation + falsifiable 1-day test**: Name the winning bet and the single cheapest experiment that proves or kills it fast.`,
    variables: [
      { name: 'problem', label: 'Hard problem statement', placeholder: 'Agent accuracy drops sharply after 30 turns on large monorepos.' },
      { name: 'constraints', label: 'Real constraints', placeholder: 'Must stay under $0.30/task and <20s per turn; no custom model training.' },
    ],
    anatomy: [
      { label: 'Anti-blog-fluff mandate', explanation: 'Pushes models off rehearsed introductory prose straight into real mechanics.' },
      { label: '3 distinct bets', explanation: 'Prevents premature collapse onto one safe consensus answer.' },
      { label: '1-day falsification test', explanation: 'Turns strategy talk into concrete empirical learning immediately.' },
    ],
    tags: ['matt-shumer', 'first-principles', 'strategy', 'hard-problems', 'x-viral'],
    originNote: 'Community synthesis inspired by Matt Shumer (@mattshumer_) high-rigor problem-solving prompts shared on X.',
    sourceUrl: 'https://x.com/mattshumer_',
    version: '1.0',
    origin: 'builtin',
  },
];

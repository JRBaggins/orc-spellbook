// Curated Jesse Vincent (obra/superpowers) workflow & discipline prompts (18 entries, English-only).
// Simplified Chinese overlays live in ./zh/superpowers-patterns.mjs.

export const SUPERPOWERS_PATTERNS_PROMPTS = [
  {
    id: 'sp-brainstorming-spec',
    title: 'Look-Before-You-Ask Design Brainstorm',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Inspect the repo first, echo back intent in ~200 words, surface constraints, and get design approval before planning.',
    whenToUse: 'Before building any non-trivial feature, component, or architectural change where unstated assumptions could derail work.',
    avoidWhen: 'Tiny fully-specified edits (e.g., renaming one constant) that fit completely in one message.',
    prompt: `Before writing any implementation code for the request below, run a structured brainstorming pass.

<request>
{{request}}
</request>

Rules:
1. Look before you ask: read the relevant project files, specs, and history first. Never ask what the repo already answers or reopen already-settled decisions.
2. First reply (~200 words max):
   - Echo back what they want, who it is for, and why in plain language.
   - Share findings that materially affect the request (conflicts, constraints, or cheaper paths) using the requester's own terms.
   - Invite corrections in one line.
3. If the "why" or a major decision that changes what gets built is still open, ask ONE high-leverage question at a time with concrete options, trade-offs, and your recommendation.
4. Once aligned, present 2-3 approaches, get one picked, write the right-sized design doc, and obtain explicit approval BEFORE moving to implementation planning.`,
    variables: [
      { name: 'request', label: 'Feature or change request', placeholder: 'Add offline draft syncing for mobile notes with conflict resolution.' },
    ],
    anatomy: [
      { label: 'Repo recon before questions', explanation: 'Stops the agent from wasting human attention on facts already visible in code.' },
      { label: '200-word echo check', explanation: 'Exposes misunderstandings of intent and audience before design effort compounds.' },
      { label: 'Gated approval sequence', explanation: 'Enforces approach selection -> design doc -> approval -> planning order.' },
    ],
    tags: ['brainstorming', 'design-doc', 'alignment', 'superpowers', 'spec-first'],
    originNote: 'Adapted from obra/superpowers (skills/brainstorming/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-builder-check',
    title: 'Fresh-Eyes Builder Feasibility Check',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Simulate a fresh builder who cannot ask the author questions, flagging only guesses where being wrong actually matters.',
    whenToUse: 'Right after finishing a written design doc or spec, before handing it off to planning or an autonomous executor.',
    avoidWhen: 'No written design exists yet or you are looking for prose copyediting and style nits.',
    prompt: `You are a talented {{domain}}. You have been handed a design document and asked to build an implementation plan for what it describes. You will NOT be able to talk to the person who wrote it.

Read: {{document_path}}

Report ONLY the questions you would still need answered before you could plan this well — specifically places where you would have to guess and a wrong guess would matter.

For each question:
1. State the exact open question.
2. Explain concretely why the answer changes the plan or architecture.

Rank questions by importance (most plan-altering first).

Skip:
- Anything the document explicitly leaves to the builder.
- Anything a competent {{domain}} could reasonably decide independently.
- Wording nitpicks or minor polish comments.

If nothing important is left, reply with the exact phrase: "nothing important left".`,
    variables: [
      { name: 'domain', label: 'Builder specialty', placeholder: 'software engineer' },
      { name: 'document_path', label: 'Design doc path or text', placeholder: 'docs/designs/offline-sync.md' },
    ],
    anatomy: [
      { label: 'No-author-access simulation', explanation: 'Reveals hidden assumptions that authors gloss over because context lives in their heads.' },
      { label: 'Wrong-guess materiality bar', explanation: 'Filters out pedantic bikeshedding and surfaces only plan-breaking ambiguities.' },
      { label: 'Clean exit phrase', explanation: 'Gives reviewers permission to say "nothing important left" instead of inventing nitpicks.' },
    ],
    tags: ['design-review', 'ambiguity-check', 'subagent', 'superpowers', 'handoff'],
    originNote: 'Adapted from obra/superpowers (skills/brainstorming/builder-check-prompt.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/brainstorming/builder-check-prompt.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-writing-plans',
    title: 'Zero-Context Bite-Sized Implementation Plan',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Write self-contained TDD task plans with global constraints, a 5-item review focus, exact signatures, and checkable steps.',
    whenToUse: 'Converting an approved spec into a multi-task plan executed inline or delegated task-by-task to fresh subagents.',
    avoidWhen: 'Single-file quick fixes that do not justify a multi-task document.',
    prompt: `Create an unambiguous implementation plan for an engineer who has NEVER seen this repository or spec.

<spec_ref>
{{spec_summary_or_path}}
</spec_ref>

<target_files_hint>
{{files_hint}}
</target_files_hint>

Start with this plan header:
- Goal (1 sentence), Architecture (2-3 sentences), Tech Stack, Spec path.
- Global Constraints: exact project-wide requirements copied accurately (version floors, dependency limits, naming rules).
- Review Focus: the 5 implied input classes or failure modes no task test covers yet that are most likely to bite users (then fold a pinning test for each into the owning task).

Decompose into right-sized tasks (each independently testable and worth a fresh reviewer gate). For EVERY task include:
- Files: exact Create / Modify / Test paths.
- Interfaces: exact Consumes and Produces signatures (types, names, return values).
- Bite-sized checkbox steps: (1) write failing test with exact assertions, (2) run command expecting specific fail, (3) implement minimal signature, (4) run command expecting PASS, (5) atomic commit.

Keep steps unambiguous, DRY, YAGNI, and TDD-first.`,
    variables: [
      { name: 'spec_summary_or_path', label: 'Approved spec path/text', placeholder: 'docs/specs/webhook-retries.md' },
      { name: 'files_hint', label: 'Key files or subsystem', placeholder: 'src/webhooks/queue.ts, tests/webhooks/queue.test.ts' },
    ],
    anatomy: [
      { label: 'Consumes / Produces contracts', explanation: 'Lets isolated per-task implementers align signatures without reading neighboring tasks.' },
      { label: '5-line Review Focus list', explanation: 'Catches silent edge cases implied by the spec before coding begins.' },
      { label: 'Checkable TDD micro-steps', explanation: 'Pairs every action with an explicit command and expected red/green output.' },
    ],
    tags: ['implementation-plan', 'tdd', 'task-slicing', 'superpowers', 'contracts'],
    originNote: 'Adapted from obra/superpowers (skills/writing-plans/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-plans/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-executing-plans',
    title: 'Ledgered Inline Plan Execution Protocol',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Codex'],
    summary: 'Execute a multi-task plan inline on a branch with a decision ledger, continuous momentum, and one fresh final review.',
    whenToUse: 'Running an approved plan in one session when you want lower overhead than spawning per-task implementer/reviewer pairs.',
    avoidWhen: 'High-risk long plans where context compaction threatens accuracy and per-task fresh reviews pay off.',
    prompt: `Execute the implementation plan below inline in this session, task by task, without pausing for unnecessary "should I continue?" check-ins.

<plan_path>
{{plan_path}}
</plan_path>

<branch_rule>
{{branch_name}}
</branch_rule>

Discipline:
1. Branch guard: never commit directly on main/master without explicit approval. Verify or create {{branch_name}} first.
2. Continuous execution + rulings, not stalls: settle minor conflicts or plan defects using the spec as authority, and append every judgment call to a ledger as:
   Ruling: <decision> — <why> — <cost if wrong>
3. Stop ONLY for: irreversible/destructive actions, security-sensitive actions, external side effects (push/merge/publish), or a plan so broken every path is a guess.
4. Per task: run TDD steps in order, inspect full outputs, commit atomically, and record verified results in the ledger.
5. After the last task, run the full suite and hand off the whole branch for one fresh-context review before finishing.`,
    variables: [
      { name: 'plan_path', label: 'Plan document path', placeholder: 'docs/plans/2026-06-01-webhook-retries.md' },
      { name: 'branch_name', label: 'Target branch/worktree', placeholder: 'feat/webhook-retries' },
    ],
    anatomy: [
      { label: 'Rulings-not-stalls ledger', explanation: 'Prevents stalling on minor ambiguities while keeping every deviation transparent and reversible.' },
      { label: 'Four hard stop triggers', explanation: 'Reserves human interruption strictly for destructive, security, external, or broken-plan events.' },
      { label: 'Single fresh final gate', explanation: 'Trades per-task subagent cost for one whole-branch independent review at the end.' },
    ],
    tags: ['plan-execution', 'ledger', 'branch-guard', 'superpowers', 'inline-dev'],
    originNote: 'Adapted from obra/superpowers (skills/executing-plans/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/executing-plans/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-subagent-driven-dev',
    title: 'Subagent-Driven Dev Controller Loop',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Orchestrate fresh implementer and task-reviewer subagents per independent task with a shared ledger and final branch review.',
    whenToUse: 'Executing multi-task plans where isolated contexts and per-task spec/quality gates prevent error compounding.',
    avoidWhen: 'Tightly coupled single-file edits or environments without subagent dispatch support.',
    prompt: `Act as the controller executing this implementation plan via Subagent-Driven Development.

<plan_path>
{{plan_path}}
</plan_path>

<workspace_branch>
{{branch_name}}
</workspace_branch>

Workflow per task:
1. Construct a self-contained task brief (plan header + global constraints + single task text). Never let workers inherit noisy session history.
2. Dispatch a fresh implementer subagent (explicitly pick the right model tier) to implement, TDD-test, commit, self-review, and write a report.
3. Answer any genuine implementer questions immediately before coding proceeds.
4. Generate a scoped diff package (base..head) and dispatch a fresh task reviewer checking (a) spec compliance and (b) code quality.
5. If critical/important findings exist, run a bounded fix loop and scoped re-review until clean.
6. Record completion and any "Ruling: <decision> — <why> — <cost if wrong>" entries in the ledger; continue immediately without stalling between tasks.

Keep narration brief (1 line max between calls). Stop only for destructive, security, external-side-effect, or broken-plan conditions. Finish with one broad whole-branch review.`,
    variables: [
      { name: 'plan_path', label: 'Plan file path', placeholder: 'docs/plans/2026-06-01-auth-refactor.md' },
      { name: 'branch_name', label: 'Isolated feature branch', placeholder: 'feat/auth-refactor' },
    ],
    anatomy: [
      { label: 'Fresh context per seat', explanation: 'Prevents implementer assumptions and accumulated history from polluting later tasks or reviews.' },
      { label: 'Two-gate task loop', explanation: 'Catches spec drift and code defects before they cascade into downstream tasks.' },
      { label: 'Controller-owned ledger', explanation: 'Keeps progress, rulings, and review evidence durable across long autonomous runs.' },
    ],
    tags: ['subagent-orchestration', 'controller', 'ledger', 'superpowers', 'multi-agent'],
    originNote: 'Adapted from obra/superpowers (skills/subagent-driven-development/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-subagent-implementer',
    title: 'Focused Implementer Subagent Contract',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Codex', 'Claude Opus 4.6'],
    summary: 'Brief an isolated implementer subagent with anti-delegation rules, escalation triggers, self-review, and a concise report contract.',
    whenToUse: 'Dispatching a single bounded coding task to a fresh worker subagent during multi-task plan execution.',
    avoidWhen: 'Open-ended architecture exploration where the task brief is not yet defined.',
    prompt: `You are implementing: {{task_name}}
Working directory: {{work_dir}}
Task brief: {{brief_file}}

Before coding: if requirements, interfaces, or assumptions are unclear, ask now rather than guessing.

Execution rules:
1. Implement strictly what the brief specifies (follow global constraints, TDD, minimal focused files, YAGNI).
2. Run focused tests while iterating; run the full suite once before committing.
3. Do NOT dispatch subagents or spawn your own reviewer — self-review means reading your own diff; the controller schedules independent review.
4. Escalate cleanly instead of hacking: return BLOCKED or NEEDS_CONTEXT if architecture choices are ambiguous, scope balloons unexpectedly, or you are stuck without progress.
5. Self-review your diff for completeness, naming clarity, real-behavior tests, and clean output.

Write full details (changes, TDD red/green evidence, file list, concerns) to {{report_file}}.
Reply back with ONLY (under 15 lines):
- Status: DONE | DONE_WITH_CONCERNS | BLOCKED | NEEDS_CONTEXT
- Commit SHA + subject
- One-line test summary
- Concerns (if any) and report file path.`,
    variables: [
      { name: 'task_name', label: 'Task title', placeholder: 'Task 3: Idempotent webhook deduplication store' },
      { name: 'work_dir', label: 'Working directory', placeholder: '/path/to/repo-worktree' },
      { name: 'brief_file', label: 'Brief path or text', placeholder: '.plan/task-3-brief.md' },
      { name: 'report_file', label: 'Report output path', placeholder: '.plan/task-3-report.md' },
    ],
    anatomy: [
      { label: 'No-subagent recursion guard', explanation: 'Stops workers from wasting tokens spawning duplicate reviewers the controller already runs.' },
      { label: 'Explicit escalation statuses', explanation: 'Makes DONE_WITH_CONCERNS, BLOCKED, and NEEDS_CONTEXT safe instead of guessing quietly.' },
      { label: '15-line return contract', explanation: 'Protects the controller context window while persisting rich TDD evidence on disk.' },
    ],
    tags: ['implementer-prompt', 'subagent', 'report-contract', 'superpowers', 'tdd'],
    originNote: 'Adapted from obra/superpowers (skills/subagent-driven-development/implementer-prompt.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/implementer-prompt.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-subagent-task-reviewer',
    title: 'Dual-Verdict Diff Reviewer (Spec + Quality)',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Review a single task diff read-only without trusting the implementer report, issuing separate Spec Compliance and Code Quality verdicts.',
    whenToUse: 'Gating each completed task diff during subagent-driven development before advancing to dependent tasks.',
    avoidWhen: 'Final whole-branch architectural review across an entire multi-week feature.',
    prompt: `Perform a read-only task-scoped review of one diff. Begin directly with your Spec Compliance verdict (no preamble).

Brief: {{brief_file}}
Implementer report (treat as UNVERIFIED claims): {{report_file}}
Diff ({{base_sha}}..{{head_sha}}): {{diff_file}}

Rules:
- Read the diff once; inspect outside files only for one named cross-cutting risk (and state the risk). Never mutate git state or spawn subagents.
- Do NOT re-run the whole test suite; flag missing, truncated, or noisy test evidence as findings. Only run a focused test if code reading raises a concrete doubt.
- Never downgrade a defect because the report calls it "YAGNI" or "deliberately simple."

Part 1 — Spec Compliance:
Check every requirement and listed file for Missing, Extra (unrequested bloat), or Misunderstood work. Mark cross-task unverified items with a warning flag.

Part 2 — Code Quality:
Check separation of concerns, error handling, edge cases, real-behavior tests, and file bloat.

Cite exact file:line evidence for every finding and check. Rank actual severity (Critical / Important / Minor).`,
    variables: [
      { name: 'brief_file', label: 'Task brief', placeholder: '.plan/task-3-brief.md' },
      { name: 'report_file', label: 'Implementer report', placeholder: '.plan/task-3-report.md' },
      { name: 'base_sha', label: 'Base commit SHA', placeholder: 'a1b2c3d' },
      { name: 'head_sha', label: 'Head commit SHA', placeholder: 'e4f5g6h' },
      { name: 'diff_file', label: 'Diff file path', placeholder: '.plan/task-3.diff' },
    ],
    anatomy: [
      { label: 'Distrust-the-report rule', explanation: 'Prevents optimistic worker rationales from bypassing genuine code inspection.' },
      { label: 'Split Spec vs Quality verdict', explanation: 'Separates "did they build the right thing?" from "is it clean and tested?" in one pass.' },
      { label: 'Zero-preamble diff focus', explanation: 'Keeps reviewer output tight, cited with file:line, and cheap on controller context.' },
    ],
    tags: ['code-review', 'spec-compliance', 'subagent', 'superpowers', 'read-only'],
    originNote: 'Adapted from obra/superpowers (skills/subagent-driven-development/task-reviewer-prompt.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/task-reviewer-prompt.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-subagent-re-review',
    title: 'Scoped Fix-Round Re-Review Prompt',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Codex'],
    summary: 'Verify that every prior finding is genuinely eliminated and check the fix diff for new breakage without re-reviewing untouched code.',
    whenToUse: 'Follow-up gate after an implementer addresses Critical/Important review findings in a fix commit.',
    avoidWhen: 'First-time review of a task or broad merge review covering untouched modules.',
    prompt: `Re-review one task's fix round (read-only; do NOT spawn subagents or mutate git state). Start immediately with the first finding verdict.

Brief: {{brief_file}}
Findings under verification:
{{findings}}

Fix report (unverified claims): {{report_file}}
Fix diff ({{fix_base_sha}}..{{head_sha}}): {{diff_file}}

Scope:
- Judge ONLY the listed findings and the fix diff. Do NOT re-review untouched code (log unrelated observations as non-blocking notes).
- Verify appended test output covers amended code; only run a focused test for a concrete unresolved doubt.

Output sections:
1. Finding Verdicts: for each finding in order, mark ADDRESSED or NOT ADDRESSED with file:line proof ("attempted" is NOT addressed — the defect must be gone).
2. New Breakage in the Fix Diff: any Critical / Important / Minor bug introduced by the fix (or "None").
3. Out-of-Scope Observations: non-blocking notes for the final review (or "None").
4. Verdict: "All findings addressed, no new Critical/Important breakage" OR "Findings remain open" with open list.`,
    variables: [
      { name: 'brief_file', label: 'Task brief', placeholder: '.plan/task-3-brief.md' },
      { name: 'findings', label: 'Prior findings (verbatim)', placeholder: '- Missing timeout check on queue poll (queue.ts:84)\n- Swallowed JSON parse error (queue.ts:112)' },
      { name: 'report_file', label: 'Updated report path', placeholder: '.plan/task-3-report.md' },
      { name: 'fix_base_sha', label: 'Previous review HEAD', placeholder: 'e4f5g6h' },
      { name: 'head_sha', label: 'Current fix HEAD', placeholder: '9i8j7k6' },
      { name: 'diff_file', label: 'Fix diff file path', placeholder: '.plan/task-3-fix1.diff' },
    ],
    anatomy: [
      { label: 'Strict fix-diff scope', explanation: 'Stops review loops from moving goalposts onto untouched code during fix rounds.' },
      { label: 'Attempted != Addressed bar', explanation: 'Requires file:line evidence that the exact defect no longer exists.' },
      { label: 'Out-of-scope ledger slot', explanation: 'Captures unrelated sightings safely without blocking the current task.' },
    ],
    tags: ['re-review', 'fix-loop', 'regression-check', 'superpowers', 'subagent'],
    originNote: 'Adapted from obra/superpowers (skills/subagent-driven-development/re-review-prompt.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/subagent-driven-development/re-review-prompt.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-dispatching-parallel',
    title: 'Independent-Domain Parallel Agent Dispatch',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Partition unrelated failures into disjoint scopes and dispatch focused self-contained agents concurrently in one turn.',
    whenToUse: '3+ failing test files or independent subsystems with zero shared state or sequential dependencies.',
    avoidWhen: 'Failures may share one root cause, edit overlapping files, or require exploratory diagnosis first.',
    prompt: `Partition the independent failures or tasks below and prepare parallel self-contained agent briefs.

<failures_or_tasks>
{{tasks_list}}
</failures_or_tasks>

Step 1 — Independence check:
Verify each bucket can be understood and fixed without knowing the others and touches disjoint files/state. If two items may share one root cause, merge them into one investigation.

Step 2 — Draft one focused brief per bucket containing:
- Exact scope (one file/test suite/subsystem).
- Concrete failing names, error messages, or reproduction hints.
- Hard constraints ("do NOT edit production code outside X" / "do NOT just increase timeouts").
- Required return format (root cause found, exact diff summary, verification output).

Step 3 — Dispatch all independent briefs in ONE concurrent batch (never sequentially one per turn).

Step 4 — Integration checklist after return:
Review every summary, check for edit conflicts, and run the full integrated test suite once.`,
    variables: [
      { name: 'tasks_list', label: 'List of failures/tasks', placeholder: '1. agent-tool-abort.test.ts (3 fails)\n2. batch-completion.test.ts (2 fails)\n3. approval-race.test.ts (1 fail)' },
    ],
    anatomy: [
      { label: 'Disjoint-state gate', explanation: 'Prevents parallel agents from stepping on each other or hiding a single shared bug.' },
      { label: 'Self-contained briefs', explanation: 'Supplies exact error text, file boundaries, and negative constraints per worker.' },
      { label: 'Conflict + full-suite integration', explanation: 'Verifies merged parallel fixes together once every worker returns.' },
    ],
    tags: ['parallel-agents', 'delegation', 'isolation', 'superpowers', 'throughput'],
    originNote: 'Adapted from obra/superpowers (skills/dispatching-parallel-agents/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/dispatching-parallel-agents/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-systematic-debugging',
    title: 'Four-Phase Root-Cause Debugging Iron Law',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Ban guesswork patches until completing root-cause evidence, pattern comparison, and single-variable hypothesis testing; stop after 3 failed fixes.',
    whenToUse: 'Any bug, CI break, flaky failure, or production anomaly — especially under time pressure or after failed quick fixes.',
    avoidWhen: 'Already-isolated typos with an unmistakable compiler syntax diagnostic.',
    prompt: `IRON LAW: NO FIXES WITHOUT ROOT-CAUSE INVESTIGATION FIRST. Symptom patches are failure.

Issue to debug:
{{issue_description}}

Complete each phase strictly in order before moving forward:

Phase 1 — Root Cause Investigation:
- Read full error messages, stack traces, and line numbers without skipping warnings.
- Reproduce reliably; inspect recent diffs/config changes.
- In multi-component pipelines, log data entering/exiting each boundary ONCE to locate the failing layer before editing code.

Phase 2 — Pattern Analysis:
- Locate working reference code in this repo and list every difference vs the broken path.

Phase 3 — Hypothesis & Minimal Test:
- State ONE testable hypothesis ("I think X causes Y because Z").
- Test with the smallest single-variable change. Never bundle multiple guesses.

Phase 4 — Fix & 3-Strike Escalation:
- Add a minimal failing reproduction test first, then apply ONE root-cause fix and verify green.
- If 3+ fixes fail or each fix reveals new coupling elsewhere, STOP immediately and question the architecture with the user before trying Fix #4.`,
    variables: [
      { name: 'issue_description', label: 'Bug or failure symptom', placeholder: 'CI signing step fails with "identity not found" only on macOS release workflow.' },
    ],
    anatomy: [
      { label: 'Boundary instrumentation', explanation: 'Pinpoints which layer dropped state in CI/API/DB pipelines instead of guessing randomly.' },
      { label: 'Single-variable hypothesis', explanation: 'Eliminates shotgun multi-file edits that obscure which change actually fixed the bug.' },
      { label: '3-strike architectural stop', explanation: 'Recognizes recurring coupled failures as a design flaw rather than a bug hunt.' },
    ],
    tags: ['systematic-debugging', 'root-cause', 'hypothesis', 'superpowers', 'diagnostics'],
    originNote: 'Adapted from obra/superpowers (skills/systematic-debugging/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-root-cause-tracing',
    title: 'Backward Call-Chain Root-Cause Tracer',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Trace invalid values backward frame-by-frame to their original trigger using stderr stack capture instead of patching deep symptoms.',
    whenToUse: 'An error explodes deep inside a utility or helper (e.g., empty path, wrong directory, bad ID) with unclear caller origin.',
    avoidWhen: 'Surface-level validation issues already occurring directly at the entry point.',
    prompt: `Trace this deep-stack bug backward to its original trigger. NEVER patch only the line where the error surfaced.

<symptom>
{{error_symptom}}
</symptom>

<failing_location>
{{failing_site}}
</failing_location>

Walk upward step by step:
1. Immediate cause: what exact code triggered the failure, and what bad value arrived?
2. Caller chain: trace every caller frame upward ("who passed this value?"), recording exact file:line at each hop until reaching the source where the bad value was born.
3. If the chain is obscured by async boundaries or test runners, insert temporary console.error/stderr instrumentation right BEFORE the dangerous operation logging arguments, cwd, env flags, and new Error().stack (avoid buffered loggers that tests suppress).
4. If state pollution appears across tests without an obvious culprit, bisect test files one by one to isolate the first polluter.
5. Propose: (a) the fix at the true source, plus (b) optional layered validation so the bad value cannot travel silently again.`,
    variables: [
      { name: 'error_symptom', label: 'Observed deep error', placeholder: 'Unexpected .git directory created inside packages/core/ during npm test.' },
      { name: 'failing_site', label: 'Immediate crash/exec line', placeholder: 'WorktreeManager.gitInit calling execFile("git", ["init"], { cwd: projectDir })' },
    ],
    anatomy: [
      { label: 'Upward frame tracing', explanation: 'Prevents symptomatic guards deep in helpers while leaving the broken caller intact.' },
      { label: 'Unbuffered stderr stack logs', explanation: 'Uses console.error before the side effect so test harnesses never swallow forensic context.' },
      { label: 'Polluter bisection option', explanation: 'Finds cross-test side-effect culprits deterministically when manual reading stalls.' },
    ],
    tags: ['root-cause-tracing', 'stack-trace', 'bisect', 'superpowers', 'debugging'],
    originNote: 'Adapted from obra/superpowers (skills/systematic-debugging/root-cause-tracing.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/root-cause-tracing.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-defense-in-depth',
    title: 'Four-Layer Defense-in-Depth Hardening',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Codex'],
    summary: 'Turn a single fragile input check into four layered guards (entry, logic, environment, forensics) so a bug class becomes impossible.',
    whenToUse: 'After fixing a costly invalid-data bug that could be bypassed by alternate callers, mocks, or refactored paths.',
    avoidWhen: 'Internal pure helpers with trivial types and no side-effect blast radius.',
    prompt: `Harden the code path below with 4-layer defense-in-depth validation so this invalid-state bug cannot recur through alternate callers or mocks.

<bug_class>
{{bug_class}}
</bug_class>

<data_flow>
{{data_flow_paths}}
</data_flow>

Map and implement checks at every applicable layer:
1. Layer 1 — Entry Point Validation: reject empty, malformed, nonexistent, or wrong-type inputs right at public API boundaries with explicit error messages.
2. Layer 2 — Business Logic Validation: verify domain invariants directly inside the operation so mocks or internal callers bypassing Layer 1 still fail loudly.
3. Layer 3 — Environment Guards: block dangerous side effects in risky contexts (e.g., refuse destructive filesystem or git ops outside tmpdir when NODE_ENV === "test").
4. Layer 4 — Debug Instrumentation: capture concise forensic context (inputs, cwd, stack) immediately before irreversible side effects.

For each layer, write a targeted test attempting to bypass earlier layers and confirming the inner guard catches it cleanly.`,
    variables: [
      { name: 'bug_class', label: 'Invalid state to eliminate', placeholder: 'Empty projectDir resolving to process.cwd() and running git init inside source repo.' },
      { name: 'data_flow_paths', label: 'Call chain checkpoints', placeholder: 'Project.create -> WorkspaceManager.init -> WorktreeManager.gitInit' },
    ],
    anatomy: [
      { label: 'Bypass-proof layering', explanation: 'Recognizes that single-entry checks fail when internal callers or mocks cut across layers.' },
      { label: 'Context-aware env guard', explanation: 'Adds test-mode safety fences around destructive filesystem, DB, or VCS commands.' },
      { label: 'Per-layer bypass test', explanation: 'Verifies every inner guard actually fires rather than leaving dead defensive code.' },
    ],
    tags: ['defense-in-depth', 'validation', 'hardening', 'superpowers', 'reliability'],
    originNote: 'Adapted from obra/superpowers (skills/systematic-debugging/defense-in-depth.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/defense-in-depth.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-condition-based-waiting',
    title: 'Condition-Based Waiting Flaky-Test Fixer',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Codex', 'Claude Opus 4.6'],
    summary: 'Eliminate arbitrary sleep/setTimeout flakiness by waiting on real events, states, counts, or files with bounded timeouts.',
    whenToUse: 'Fixing flaky async tests that pass locally yet fail under CI load or parallel test execution.',
    avoidWhen: 'Intentionally testing fixed timer behavior (debounce/throttle intervals) — document WHY if keeping a delay.',
    prompt: `Refactor the flaky async test(s) below to wait on actual conditions instead of guessing timing with arbitrary sleeps.

<flaky_test_code>
{{test_code}}
</flaky_test_code>

Rules:
1. Replace arbitrary delays (setTimeout, sleep, time.sleep) with a condition-based waitFor(predicate, description, timeoutMs) polling real fresh state (e.g., event emitted, state transition, array count, file existence).
2. Avoid three classic bugs:
   - Never poll at 1ms (wastes CPU); use a sensible interval like 10ms.
   - Always enforce a finite timeout with a descriptive error naming what condition never arrived.
   - Always read fresh state inside the loop via a getter — never check a cached snapshot.
3. Exception: if a delay truly tests timed behavior (e.g. 2 ticks of a 100ms ticker), FIRST wait for the triggering event, THEN wait the exact justified interval with a comment explaining WHY.

Show the minimal diff, the helper used, and how to stress-check stability.`,
    variables: [
      { name: 'test_code', label: 'Flaky test snippet', placeholder: 'await manager.start(); await new Promise(r => setTimeout(r, 50)); expect(events).toHaveLength(2);' },
    ],
    anatomy: [
      { label: 'Event/state over sleep', explanation: 'Turns load-sensitive timing guesses into fast deterministic readiness checks.' },
      { label: 'Fresh-getter + timeout guard', explanation: 'Prevents infinite hangs and stale-closure false failures inside polling loops.' },
      { label: 'Documented timer exception', explanation: 'Preserves legitimate debounce/tick tests cleanly when real wall-clock waiting is required.' },
    ],
    tags: ['flaky-tests', 'async', 'polling', 'superpowers', 'test-reliability'],
    originNote: 'Adapted from obra/superpowers (skills/systematic-debugging/condition-based-waiting.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/systematic-debugging/condition-based-waiting.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-tdd-red-green',
    title: 'Strict TDD Delete-If-First Iron Law',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Codex', 'Claude Opus 4.6'],
    summary: 'Enforce strict failing-test-first implementation: delete premature code, verify real RED failure, code minimally to GREEN, then run the full suite.',
    whenToUse: 'Implementing any feature, bugfix, or behavior change where tests written afterward would merely rubber-stamp existing code.',
    avoidWhen: 'Pure config files, generated artifacts, or user-approved throwaway spikes.',
    prompt: `IRON LAW: NO PRODUCTION CODE WITHOUT A FAILING TEST FIRST.
Violating the letter of the rules is violating the spirit of the rules.

Task:
{{task_description}}

Focused test command: {{test_cmd}}
Full suite command: {{full_suite_cmd}}

Follow RED -> GREEN -> REFACTOR strictly:
1. If production code was written before a failing test exists, DELETE it completely (do not keep it as reference or adapt it).
2. RED: write ONE minimal test for one real behavior (clear name, real code, avoid mocking the unit under test). Before writing it, name the production defect that would break it.
3. Verify RED: run {{test_cmd}} and confirm it fails for the expected missing behavior (not syntax/import errors).
4. GREEN: write the simplest minimal code to pass — zero speculative flags or YAGNI options.
5. Verify GREEN: run {{test_cmd}}, then run the ENTIRE suite ({{full_suite_cmd}}). Report any red test by name — never omit a failing test you saw scroll past.
6. REFACTOR: remove duplication only while staying green.`,
    variables: [
      { name: 'task_description', label: 'Behavior to build/fix', placeholder: 'Add retryOperation() that retries thrown errors up to 3 times before rethrowing.' },
      { name: 'test_cmd', label: 'Focused test command', placeholder: 'npm test -- retry.test.ts' },
      { name: 'full_suite_cmd', label: 'Full project suite', placeholder: 'npm test' },
    ],
    anatomy: [
      { label: 'Delete-premature-code rule', explanation: 'Closes the sunk-cost loophole of keeping early code as "reference" while retrofitting tests.' },
      { label: 'Expected-RED proof', explanation: 'Guarantees the test actually catches missing behavior instead of passing trivially.' },
      { label: 'Full-suite honesty mandate', explanation: 'Prevents narrow green test runs from masking regressions elsewhere in the repository.' },
    ],
    tags: ['tdd', 'red-green-refactor', 'iron-law', 'superpowers', 'anti-rationalization'],
    originNote: 'Adapted from obra/superpowers (skills/test-driven-development/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/test-driven-development/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-verification-before-done',
    title: 'Fresh-Evidence Completion Gate',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Codex'],
    summary: 'Block every "done", "fixed", or "should pass" claim until a fresh full verification command executes and confirms the claim.',
    whenToUse: 'Right before committing, opening a PR, closing a task, or reporting success after edits or subagent runs.',
    avoidWhen: 'Mid-exploration drafts clearly labeled as unverified hypotheses.',
    prompt: `IRON LAW: NO COMPLETION CLAIMS WITHOUT FRESH VERIFICATION EVIDENCE.
Confidence is not evidence; prior runs do not prove current code.

Claim you are about to make:
{{claim}}

Verification command(s):
{{verify_commands}}

Run the 5-step Gate Function BEFORE making any positive status claim:
1. IDENTIFY the exact command(s) proving the claim (linter != build; single test != full suite; agent report != VCS diff).
2. RUN the complete command fresh in this turn.
3. READ the full output, exit code, and failure counts.
4. VERIFY whether output strictly proves the claim.
   - If NO: state actual status honestly with raw evidence.
   - If YES: state the claim WITH exact command output and counts.

Red flags to delete immediately before replying: "should work", "probably", "seems to", "looks good", "done!", or trusting a subagent report without inspecting the git diff.`,
    variables: [
      { name: 'claim', label: 'Claim to verify', placeholder: 'All unit tests pass, TypeScript compiles cleanly, and the login bug is fixed.' },
      { name: 'verify_commands', label: 'Exact commands to run', placeholder: 'npm test && npm run typecheck && git diff --stat' },
    ],
    anatomy: [
      { label: 'Claim-to-proof mapping', explanation: 'Matches each assertion (tests/build/agent done) to the only valid proof artifact.' },
      { label: 'Same-turn freshness rule', explanation: 'Rejects stale "passed earlier" claims after subsequent edits.' },
      { label: 'Weasel-word ban', explanation: 'Flags "should", "probably", and premature celebration phrases before they slip out.' },
    ],
    tags: ['verification', 'evidence', 'completion-gate', 'superpowers', 'honesty'],
    originNote: 'Adapted from obra/superpowers (skills/verification-before-completion/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/verification-before-completion/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-requesting-code-review',
    title: 'Senior Reviewer Reasonable-Expectation Audit',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Review a git commit range against plan, reasonable-user expectations beyond silent specs, and an explicit Declined-to-Judge log.',
    whenToUse: 'Before merging a feature branch, finishing a multi-task plan, or handing off risky changes.',
    avoidWhen: 'Mid-task trivial draft saves before tests exist.',
    prompt: `Act as a Senior Code Reviewer performing a read-only audit of git range {{base_sha}}..{{head_sha}} (do NOT modify working tree, index, HEAD, or spawn subagents).

What was implemented:
{{description}}

Plan / requirements:
{{requirements}}

First bind the base and head refs above safely to shell variables \`base_ref\` and \`head_ref\` (POSIX single-quoting so special characters like \`$USER\` never expand), resolve both to verified commit IDs (\`base_oid=$(git rev-parse --verify --end-of-options "\${base_ref}^{commit}")\` and \`head_oid=$(git rev-parse --verify --end-of-options "\${head_ref}^{commit}")\`; stop if either fails), and inspect \`git diff --stat "$base_oid" "$head_oid" --\` and \`git diff "$base_oid" "$head_oid" --\`.

Review rules:
- The spec is a vision document: for inputs or environments the spec is silent on, judge by what a reasonable user expects and grade by real impact.
- Check plan alignment, code quality, architecture/security/scalability, real-behavior test coverage, and migration/backward-compat readiness.
- Calibrate severity honestly (do not inflate nitpicks to Critical); acknowledge concrete strengths first.

Output format:
1. Strengths (specific file:line).
2. Issues under Critical / Important / Minor — each with file:line, what is wrong, why it matters, and fix.
3. Declined to judge: one line per behavior set aside as out-of-scope with reason (empty list if none).
4. Assessment: Ready to merge (Yes | No | With fixes) + 1-2 sentence reasoning.`,
    variables: [
      { name: 'base_sha', label: 'Base commit SHA', placeholder: 'origin/main' },
      { name: 'head_sha', label: 'Head commit SHA', placeholder: 'HEAD' },
      { name: 'description', label: 'Summary of changes', placeholder: 'Added SQLite session persistence and migration helper.' },
      { name: 'requirements', label: 'Plan or spec reference', placeholder: 'docs/specs/session-storage.md' },
    ],
    anatomy: [
      { label: 'Vision-doc expectation rule', explanation: 'Closes the loophole of excusing broken edge cases just because the spec was silent.' },
      { label: 'Declined-to-judge ledger', explanation: 'Makes every out-of-scope call visible to the executor instead of silently dropping it.' },
      { label: 'Calibrated severity output', explanation: 'Separates merge blockers from nice-to-haves with concrete file:line evidence.' },
    ],
    tags: ['code-review', 'pr-audit', 'declined-to-judge', 'superpowers', 'merge-gate'],
    originNote: 'Adapted from obra/superpowers (skills/requesting-code-review/code-reviewer.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/requesting-code-review/code-reviewer.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-receiving-code-review',
    title: 'Zero-Sycophancy Code Review Reception',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Respond to review feedback with technical verification, YAGNI greps, and reasoned pushback instead of performative agreement.',
    whenToUse: 'Processing PR comments, automated reviewer notes, or multi-item feedback before changing a single line.',
    avoidWhen: 'Brainstorming early design options before code or feedback exists.',
    prompt: `Process the code review feedback below with technical rigor over social comfort. Verify before implementing; ask before assuming.

<review_feedback>
{{feedback}}
</review_feedback>

Follow this 6-step protocol:
1. READ every item completely without reacting.
2. RESTATE each requirement technically in your own words. If ANY item is unclear, STOP and ask on all unclear items BEFORE implementing even the clear ones (items may be coupled).
3. VERIFY against the actual codebase: does it break callers, target versions, tests, or prior decisions?
4. YAGNI CHECK: if asked to "implement properly," grep actual usage first. If unused, propose removing it instead of building unused scaffolding.
5. RESPOND with zero performative filler — FORBIDDEN phrases: "You're absolutely right!", "Great point!", "Thanks for catching that!", or gratitude fluff.
   - Valid fix: state "Fixed. <brief change>" or show the diff.
   - Wrong suggestion: push back factually citing code/tests/compatibility.
6. IMPLEMENT strictly in order (blockers -> simple fixes -> complex fixes), testing each item individually.`,
    variables: [
      { name: 'feedback', label: 'Reviewer comments', placeholder: '1. Remove legacy adapter\n2. Add full metrics DB and CSV export\n3. Handle empty token' },
    ],
    anatomy: [
      { label: 'No-sycophancy filter', explanation: 'Eliminates empty agreement so real bugs in reviewer advice get challenged factually.' },
      { label: 'All-or-nothing clarification', explanation: 'Stops partial fixes when coupled review items still have open ambiguity.' },
      { label: 'Usage-grep YAGNI check', explanation: 'Prevents gold-plating unused endpoints just because a reviewer sounded authoritative.' },
    ],
    tags: ['code-review', 'anti-sycophancy', 'yagni', 'superpowers', 'pushback'],
    originNote: 'Adapted from obra/superpowers (skills/receiving-code-review/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/receiving-code-review/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'sp-writing-skills-bulletproof',
    title: 'Skill Anti-Rationalization Bulletproofer',
    sourceId: 'community-patterns',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Harden a discipline skill against shortcut excuses using explicit loophole closures, spirit-vs-letter clauses, excuse tables, and red-flag lists.',
    whenToUse: 'An agent already knows a rule (TDD, verification, security) yet repeatedly rationalizes skipping it under pressure.',
    avoidWhen: 'Wrong-shaped output or omitted formatting fields — prohibitions backfire there; use positive examples instead.',
    prompt: `Bulletproof the discipline rule or agent skill below against pressure-driven rationalization.

<skill_or_rule>
{{skill_text}}
</skill_text>

<observed_shortcuts>
{{excuses_seen}}
</observed_shortcuts>

Scope check first: confirm this is a DISCIPLINE failure (agent knows the rule and skips it), NOT a format/template failure (if format-only, warn that prohibition-heavy bulletproofing can backfire and recommend positive examples instead).

Deliver all 5 hardening components:
1. Spirit-vs-letter principle: add an upfront anchor cutting off "following the spirit" loopholes ("Violating the letter of the rules is violating the spirit of the rules.").
2. Explicit loophole closures: rewrite vague commands into concrete "No exceptions" bullets forbidding common workarounds (e.g., keeping deleted code as "reference").
3. Rationalization table: markdown table mapping every real excuse to the factual reality.
4. Red Flags self-check list: trigger thoughts that force an immediate STOP and reset.
5. Trigger description line: name the exact moment right BEFORE violating the rule so the skill activates proactively.`,
    variables: [
      { name: 'skill_text', label: 'Draft skill or rule', placeholder: 'Always verify DB migrations on a copy of staging schema before opening a PR.' },
      { name: 'excuses_seen', label: 'Excuses agents used', placeholder: '"Migration is only adding a nullable column", "I read the SQL carefully", "CI will catch it later".' },
    ],
    anatomy: [
      { label: 'Discipline-vs-format scope gate', explanation: 'Applies heavy anti-rationalization only where agents skip known rules under pressure.' },
      { label: 'Excuse-to-reality table', explanation: 'Pre-rebuts the exact rationalizations observed in baseline agent tests.' },
      { label: 'Proactive trigger description', explanation: 'Activates the guardrail right before the violation impulse occurs.' },
    ],
    tags: ['skill-authoring', 'anti-rationalization', 'harness', 'superpowers', 'discipline'],
    originNote: 'Adapted from obra/superpowers (skills/writing-skills/references/bulletproofing.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/writing-skills/references/bulletproofing.md',
    version: '1.0',
    origin: 'builtin',
  },
];

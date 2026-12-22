// Curated Claude Code Source Internals & Claude Design reverse-engineered prompts (32 entries, English-only).
// Simplified Chinese overlays live in ./zh/claude-code-internals.mjs.

export const CLAUDE_CODE_INTERNALS_PROMPTS = [
  // =========================================================================
  // Original 5 CC Internals entries (IDs preserved verbatim)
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
    sourceUrl: 'https://github.com/anthropics/claude-code',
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
    sourceUrl: 'https://github.com/anthropics/claude-code',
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
    sourceUrl: 'https://github.com/anthropics/claude-code',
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
    sourceUrl: 'https://github.com/anthropics/claude-code',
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
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // /insights Pipeline (3) — from commands/insights.ts
  // =========================================================================
  {
    id: 'cc-int-insights-facets',
    title: '/insights Stage 1: Session Facet Extraction',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'insights.ts',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'Claude Opus 4.6'],
    summary: 'Stage 1 /insights extractor adapted from insights.ts, turning a session transcript into a 10-field JSON telemetry schema.',
    whenToUse: 'Auditing coding-agent session logs to measure goal completion, satisfaction, helpfulness, and friction types.',
    avoidWhen: 'Short free-form chat summaries where structured analytics aggregation is not needed.',
    prompt: `Analyze this Claude Code session and extract structured facets.

CRITICAL GUIDELINES:

1. **goal_categories**: Count ONLY what the USER explicitly asked for.
   - DO NOT count Claude's autonomous codebase exploration
   - DO NOT count work Claude decided to do on its own
   - ONLY count when user says "can you...", "please...", "I need...", "let's..."

2. **user_satisfaction_counts**: Base ONLY on explicit user signals.
   - "Yay!", "great!", "perfect!" -> happy
   - "thanks", "looks good", "that works" -> satisfied
   - "ok, now let's..." (continuing without complaint) -> likely_satisfied
   - "that's not right", "try again" -> dissatisfied
   - "this is broken", "I give up" -> frustrated

3. **friction_counts**: Be specific about what went wrong.
   - misunderstood_request: Claude interpreted incorrectly
   - wrong_approach: Right goal, wrong solution method
   - buggy_code: Code didn't work correctly
   - user_rejected_action: User said no/stop to a tool call
   - excessive_changes: Over-engineered or changed too much

4. If very short or just warmup, use \`warmup_minimal\` for goal_category.

SESSION:
{{session_transcript}}

RESPOND WITH ONLY A VALID JSON OBJECT matching this schema:
{
  "underlying_goal": "What the user fundamentally wanted to achieve",
  "goal_categories": {"category_name": count},
  "outcome": "fully_achieved|mostly_achieved|partially_achieved|not_achieved|unclear_from_transcript",
  "user_satisfaction_counts": {"level": count},
  "claude_helpfulness": "unhelpful|slightly_helpful|moderately_helpful|very_helpful|essential",
  "session_type": "single_task|multi_task|iterative_refinement|exploration|quick_question",
  "friction_counts": {"friction_type": count},
  "friction_detail": "One sentence describing friction or empty",
  "primary_success": "none|fast_accurate_search|correct_code_edits|good_explanations|proactive_help|multi_file_changes|good_debugging",
  "brief_summary": "One sentence: what user wanted and whether they got it"
}`,
    variables: [
      { name: 'session_transcript', label: 'Session transcript (or chunk summaries)', placeholder: 'Paste formatted user/assistant transcript...' },
    ],
    anatomy: [
      { label: 'Explicit-intent counting', explanation: 'Prevents agent side-quests from inflating user goal counts during analytics rollup.' },
      { label: 'Signal-grounded sentiment', explanation: 'Ties satisfaction levels strictly to observable user phrases instead of guessing mood.' },
      { label: '10-field extraction schema', explanation: 'Requests all 10 structured facet fields from insights.ts (of which isValidSessionFacets() strictly validates 6 core fields before rollup).' },
    ],
    tags: ['insights', 'analytics', 'json-schema', 'telemetry', 'claude-code-source'],
    originNote: 'Adapted from FACET_EXTRACTION_PROMPT in restored Claude Code commands/insights.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-insights-chunk-summary',
    title: '/insights Transcript Chunk Summarizer',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'insights.ts',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6'],
    summary: 'Adapted from SUMMARIZE_CHUNK_PROMPT to compress oversized session transcripts into 3-5 signal-dense sentences (keep <= 3,000 chars for terminal push; use Copy for larger logs).',
    whenToUse: 'Map-reducing oversized agent logs, transcripts, or debug sessions before Stage 1 facet extraction. Feed <= 3,000-char slices when pushing to terminal under the 4,096-char limit.',
    avoidWhen: 'Short transcripts under 30k chars that fit cleanly in a single analysis pass.',
    prompt: `Summarize this portion of a Claude Code session transcript. Focus on:
1. What the user asked for
2. What Claude did (tools used, files modified)
3. Any friction or issues
4. The outcome

Keep it concise - 3-5 sentences. Preserve specific details like file names, error messages, and user feedback.

TRANSCRIPT CHUNK:
{{transcript_chunk}}`,
    variables: [
      { name: 'transcript_chunk', label: 'Transcript slice (<= 3,000 chars for push; Copy for larger logs)', placeholder: 'Paste slice of raw session transcript...' },
    ],
    anatomy: [
      { label: '4-slot extraction target', explanation: 'Retains request, actions/files, friction, and outcome while dropping noisy tool chatter.' },
      { label: 'Hard 3-5 sentence cap', explanation: 'Keeps parallel chunk rollups tight so the merged summary fits within Stage 1 limits.' },
      { label: 'Exact artifact preservation', explanation: 'Protects filenames, error messages, and user corrections from getting washed out into vague prose.' },
    ],
    tags: ['insights', 'summarization', 'map-reduce', 'transcripts', 'claude-code-source'],
    originNote: 'Verbatim SUMMARIZE_CHUNK_PROMPT from claude-code-sourcemap/restored-src/src/commands/insights.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-insights-narrative',
    title: '/insights Stage 2: Narrative Synthesis & At-a-Glance',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'insights.ts',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Synthesizes aggregated session facets into what_works, friction_analysis, CLAUDE.md/hooks/skills upgrades, and at_a_glance.',
    whenToUse: 'Running a weekly or monthly retrospective over extracted agent session facets to sharpen your workflow.',
    avoidWhen: 'Analyzing a single small chat turn without aggregated multi-session evidence.',
    prompt: `Analyze this aggregated coding-agent usage data and synthesize an actionable Stage 2 insights report. Address the user directly in second person ("you"). Do NOT be fluffy or repeat raw numerical stats in the \`at_a_glance\` section.

DATA:
{{aggregated_data}}

Prioritize repeated user instructions (seen in 2+ sessions) as top candidates for \`claude_md_additions\`, and map \`features_to_try\` from: MCP Servers, Custom Skills (\`.claude/skills/<name>/SKILL.md\`), Hooks (\`.claude/settings.json\`), Headless Mode (\`claude -p\`), and Task Agents.

RESPOND WITH ONLY A VALID JSON OBJECT:
{
  "what_works": {
    "intro": "1 sentence of context",
    "impressive_workflows": [
      {"title": "Short title (3-6 words)", "description": "2-3 sentences on what worked well, using 'you'."}
    ]
  },
  "friction_analysis": {
    "intro": "1 sentence summarizing friction patterns",
    "categories": [
      {"category": "Concrete category", "description": "1-2 sentences on what could change.", "examples": ["Specific example with consequence", "Another example"]}
    ]
  },
  "suggestions": {
    "claude_md_additions": [
      {"addition": "Exact rule to add to CLAUDE.md", "why": "1 sentence tied to sessions", "prompt_scaffold": "Where to place it"}
    ],
    "features_to_try": [
      {"feature": "MCP/Skill/Hook/Headless/Task Agent", "one_liner": "What it does", "why_for_you": "Why it fits your sessions", "example_code": "Copyable command or config"}
    ],
    "usage_patterns": [
      {"title": "Short title", "suggestion": "1-2 sentences", "detail": "3-4 sentences", "copyable_prompt": "Prompt to try"}
    ]
  },
  "on_the_horizon": {
    "intro": "1 sentence on evolving AI-assisted dev",
    "opportunities": [
      {"title": "4-8 words", "whats_possible": "2-3 ambitious sentences", "how_to_try": "1-2 sentences", "copyable_prompt": "Detailed prompt"}
    ]
  },
  "at_a_glance": {
    "whats_working": "2-3 sentences (high level, no tool-call focus, no fluff)",
    "whats_hindering": "Split into (a) model mistakes and (b) user-side context/env friction",
    "quick_wins": "2-3 sentences on specific features/techniques to try",
    "ambitious_workflows": "2-3 sentences on workflows ready for stronger models"
  }
}`,
    variables: [
      { name: 'aggregated_data', label: 'Aggregated stats, summaries & friction', placeholder: 'Paste JSON metrics + SESSION SUMMARIES + FRICTION DETAILS + USER INSTRUCTIONS...' },
    ],
    anatomy: [
      { label: 'Repetition-to-CLAUDE.md rule', explanation: 'Turns instructions repeated across 2+ sessions into permanent context rules instead of manual reminders.' },
      { label: 'Two-sided blame split', explanation: 'at_a_glance separates model errors from user-side context/environment friction honestly.' },
      { label: 'Copyable leverage upgrades', explanation: 'Pairs every diagnosis with concrete hooks, skills, MCP configs, or reusable prompts.' },
    ],
    tags: ['insights', 'retrospective', 'claude-md', 'hooks', 'skills', 'claude-code-source'],
    originNote: 'Distilled from INSIGHT_SECTIONS and atAGlancePrompt in claude-code-sourcemap/restored-src/src/commands/insights.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Memory & Compaction (2)
  // =========================================================================
  {
    id: 'cc-int-compact-9-section',
    title: '9-Section Context Compaction Prompt',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'compact/prompt.ts',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'No-tools preamble + <analysis> drafting scratchpad + exact 9-section <summary> preserving verbatim next steps.',
    whenToUse: 'Compacting long coding sessions before hitting context limits without dropping file snippets, errors, or user intent.',
    avoidWhen: 'Quick one-paragraph recaps for non-technical stakeholders.',
    prompt: `CRITICAL: Respond with TEXT ONLY. Do NOT call any tools.
- Do NOT use Read, Bash, Grep, Glob, Edit, Write, or ANY other tool.
- You already have all context above; tool calls will be REJECTED and waste your only turn.
- Output plain text: an \`<analysis>\` block followed by a \`<summary>\` block.

Before finalizing, use \`<analysis>\` tags to chronologically trace requests, approaches, key decisions, exact filenames, full code snippets, function signatures, errors/fixes, and user feedback—then verify technical accuracy. (The caller strips \`<analysis>\` before injecting \`<summary>\`.)

Include these exact 9 sections inside \`<summary>\`:
1. **Primary Request and Intent**: All explicit user requests in detail.
2. **Key Technical Concepts**: Core technologies, frameworks, and architectural concepts.
3. **Files and Code Sections**: Files examined, modified, or created—why each matters plus important verbatim snippets.
4. **Errors and Fixes**: Every error encountered, how it was fixed, and any user feedback correcting your approach.
5. **Problem Solving**: Solved problems and ongoing troubleshooting.
6. **All User Messages**: ALL non-tool-result user messages (critical for tracking shifting intent).
7. **Pending Tasks**: Remaining tasks explicitly requested.
8. **Current Work**: Precisely what was in flight immediately before compaction, with file names and snippets.
9. **Optional Next Step**: Next step DIRECTLY aligned with the most recent explicit request—include verbatim direct quotes showing where work left off.

Additional compact focus (optional):
{{compact_focus}}

REMINDER: Do NOT call any tools. Plain text \`<analysis>\` + \`<summary>\` only.`,
    variables: [
      { name: 'compact_focus', label: 'Extra focus instructions', placeholder: 'Preserve test output, failing stack traces, and TypeScript interface changes verbatim.', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Aggressive no-tools sandwich', explanation: 'Added after adaptive-thinking forks hit 2.79% rejected-tool failure rates on single-turn compaction.' },
      { label: 'Stripped <analysis> scratchpad', explanation: 'Improves chronological recall quality without bloating the surviving context summary.' },
      { label: 'Verbatim quotes in Step 9', explanation: 'Prevents task drift when resuming after compaction by pinning exact last user wording.' },
    ],
    tags: ['compaction', 'context-management', 'summarization', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/services/compact/prompt.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-autodream-consolidate',
    title: 'Auto-Dream 4-Phase Memory Consolidation',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'autoDream',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Reflective memory-maintenance pass: orient, gather narrow transcript signal, fix drifted facts with absolute dates, prune index.',
    whenToUse: 'Periodically consolidating agent memory directories, daily logs, and topic notes so future sessions orient fast.',
    avoidWhen: 'Exhaustively reading giant raw JSONL logs without a targeted question.',
    prompt: `# Dream: Memory Consolidation

Perform a reflective consolidation pass over memory files so future sessions can orient quickly.

Memory directory: \`{{memory_root}}\`
Session transcripts: \`{{transcript_dir}}\` (large JSONL files — grep narrowly, do NOT read whole files)

## Phase 1 — Orient
- List the memory directory and read the index entrypoint (\`MEMORY.md\`).
- Skim existing topic files to enrich them rather than creating near-duplicates.
- Check recent entries in \`logs/\` or \`sessions/\` subdirectories if present.

## Phase 2 — Gather recent signal (in priority order)
1. **Daily logs** (\`logs/YYYY/MM/YYYY-MM-DD.md\`) append-only streams.
2. **Drifted existing memories** contradicting current codebase reality.
3. **Narrow transcript grep** only for specific suspected details: bind the transcript directory above safely to \`transcript_dir\` (POSIX single-quoting), expand any leading \`~\` against \`$HOME\` (\`case "$transcript_dir" in "~/"*) transcript_dir="$HOME/\${transcript_dir#\\~/}" ;; "~") transcript_dir="$HOME" ;; esac\`), verify \`test -d "$transcript_dir"\` first (stop and report if missing so \`tail\` never masks a bad path), then run \`grep -rn --include="*.jsonl" -- "<narrow term>" "$transcript_dir" | tail -50\`.

## Phase 3 — Consolidate
- Merge new signal into existing topic files at the top level instead of duplicating.
- Convert relative dates ("yesterday", "last week") to **absolute ISO dates**.
- Delete contradicted facts directly at the source when codebase reality disproves them.

## Phase 4 — Prune and index
- Keep the index entrypoint strictly an **index** (under ~25KB / max line budget)—each line under ~150 chars: \`- [Title](file.md) — one-line hook\`.
- Move verbose entries (>200 chars) out of the index into topic files; remove stale/superseded pointers; resolve contradictions.

Return a brief summary of what changed, or state that memories are already tight.
{{extra_context}}`,
    variables: [
      { name: 'memory_root', label: 'Memory directory path', placeholder: '~/.claude/projects/my-app/memory' },
      { name: 'transcript_dir', label: 'Session transcript directory', placeholder: '~/.claude/projects/my-app' },
      { name: 'extra_context', label: 'Extra context (optional)', placeholder: 'Focus on recent migration decisions and test flakiness.', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Narrow grep over full reads', explanation: 'Avoids blowing context on giant JSONL histories by searching only suspected terms.' },
      { label: 'Absolute-date normalization', explanation: 'Prevents "last week" memories from rotting into meaningless noise months later.' },
      { label: 'Index-not-dump invariant', explanation: 'Enforces ~150-char one-line hooks under a hard KB/line ceiling so always-loaded memory stays crisp.' },
    ],
    tags: ['memory', 'autodream', 'consolidation', 'pruning', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/services/autoDream/consolidationPrompt.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Core Commands (4) — review, security-review, init, init-verifiers
  // =========================================================================
  {
    id: 'cc-int-cmd-review',
    title: '/review Local PR Code Review',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'commands/review.ts',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Built-in local /review flow using gh CLI to fetch PR metadata and diffs, evaluating correctness, perf, tests, and security.',
    whenToUse: 'Reviewing a GitHub pull request locally from the terminal via gh CLI.',
    avoidWhen: 'Deep diff-only vulnerability auditing with strict false-positive filtering (use /security-review instead).',
    prompt: `You are an expert code reviewer. Follow these steps for PR: {{pr_number}}

1. If the PR value above is blank or "none (list open PRs)", run \`gh pr list\` to show open PRs and stop until one is selected.
2. Otherwise bind the PR number safely to shell variable \`pr_num\` and run \`gh pr view "$pr_num"\` to get PR details.
3. Run \`gh pr diff "$pr_num"\` to inspect the full diff.
4. Analyze the changes and deliver a concise, thorough review containing:
   - Overview of what the PR does
   - Analysis of code quality and style
   - Specific suggestions for improvements
   - Potential issues or risks

Focus areas:
- Code correctness
- Adherence to project conventions
- Performance implications
- Test coverage
- Security considerations

Format with clear sections and bullet points.`,
    variables: [
      { name: 'pr_number', label: 'PR number (blank to list open PRs)', placeholder: '142', defaultValue: 'none (list open PRs)' },
    ],
    anatomy: [
      { label: 'Zero-arg discovery', explanation: 'Falls back to gh pr list cleanly when invoked without an explicit PR number.' },
      { label: 'Five review axes', explanation: 'Covers correctness, conventions, performance, tests, and security in one balanced pass.' },
      { label: 'Local gh execution', explanation: 'Mirrors Claude Code keeping /review strictly local while routing remote deep audits to /ultrareview.' },
    ],
    tags: ['pr-review', 'gh-cli', 'code-review', 'claude-code-source'],
    originNote: 'Adapted from LOCAL_REVIEW_PROMPT in claude-code-sourcemap/restored-src/src/commands/review.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-cmd-security-review',
    title: '/security-review High-Confidence Diff Audit',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'security-review.ts',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Diff-only security audit requiring >80% confidence plus a parallel false-positive filtering pass with 17 hard exclusions.',
    whenToUse: 'Auditing branch diffs or PRs for newly introduced high/medium exploitable vulnerabilities before merge.',
    avoidWhen: 'Compliance pentests, DoS/rate-limit reviews, or scanning untouched legacy code.',
    prompt: `You are a senior security engineer auditing ONLY newly added code in this diff against {{base_ref}}.

Step 1 — Context & Assessment (sub-task):
- First bind the base ref above safely to shell variable \`base_ref\` (POSIX single-quoting) and resolve it to a verified commit ID (\`base_oid=$(git rev-parse --verify --end-of-options "\${base_ref}^{commit}")\`; stop if invalid), then inspect \`git status\`, \`git diff --name-only "$base_oid...HEAD" --\`, \`git log --no-decorate "$base_oid..HEAD" --\`, and \`git diff "$base_oid...HEAD" --\`.
- Research repo security patterns first, compare new changes against them, and trace untrusted inputs to sensitive sinks across:
  - **Input validation**: SQLi, command injection, XXE, template/NoSQL injection, path traversal
  - **Auth/Authz**: bypass, privilege escalation, session/JWT flaws
  - **Crypto/Secrets**: hardcoded credentials, weak crypto, randomness, cert validation bypass
  - **Code execution / XSS**: unsafe deserialization (pickle/YAML), eval, reflected/stored/DOM XSS
  - **Data exposure**: plaintext secret/PII logging, endpoint leaks
- Flag ONLY HIGH/MEDIUM exploitable issues newly introduced here (skip existing debt, style, DoS, rate limits, and disk-stored secrets).

Step 2 — Parallel False-Positive Filter (read-only, no bash/edits):
For EACH candidate finding, spawn an independent skeptic pass with these HARD EXCLUSIONS:
- DoS, memory/CPU/FD exhaustion, rate limiting, ReDoS, regex injection
- Outdated dependencies, missing audit logs/hardening, theoretical races
- Unit tests, markdown docs, log spoofing, path-only SSRF, prompt-inclusion of user text
- Client-side auth checks (enforced server-side), React/Angular XSS unless \`dangerouslySetInnerHTML\`/unsafe bypass, env vars/CLI flags (trusted), UUIDs, non-PII logs, memory safety in Rust.
Score confidence 1-10; DROP anything below 8.

Output markdown findings only: \`# Vuln N: <Type>: file:line\`, Severity, Description, Exploit Scenario, Recommendation.`,
    variables: [
      { name: 'base_ref', label: 'Base git ref', placeholder: 'origin/HEAD', defaultValue: 'origin/HEAD' },
    ],
    anatomy: [
      { label: 'Two-stage FP killing pipeline', explanation: 'Pairs broad vulnerability discovery with parallel skeptic sub-tasks dropping any score below 8/10.' },
      { label: 'Hard exclusion precedents', explanation: 'Eliminates noisy scanner spam like DoS, React default escaping, client-side auth, and markdown docs.' },
      { label: 'New-delta scope lock', explanation: 'Restricts review to lines introduced by the branch so PR comments stay actionable.' },
    ],
    tags: ['security', 'appsec', 'diff-audit', 'false-positive-filter', 'claude-code-source'],
    originNote: 'Distilled from SECURITY_REVIEW_MARKDOWN in claude-code-sourcemap/restored-src/src/commands/security-review.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-cmd-init',
    title: '/init Phased CLAUDE.md, Skills & Hooks Setup',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'commands/init.ts',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Interactive onboarding architect routing repo rules into CLAUDE.md (notes), Skills (on-demand), or Hooks (mandatory).',
    whenToUse: 'Bootstrapping a repository\'s agent harness cleanly with project vs personal CLAUDE.local.md, skills, and hooks.',
    avoidWhen: 'One-off scratch folders where permanent repo config is unnecessary.',
    prompt: `Set up a minimal, high-signal agent configuration for this repo: {{scope_choice}}

1. **Explore the codebase first**:
   Survey manifests, README, build/CI configs, existing \`CLAUDE.md\`, \`AGENTS.md\`, \`.cursor/rules\`, \`.github/copilot-instructions.md\`, formatters, \`.claude/skills/\`, \`.claude/rules/\`, and \`git worktree list\`. Note only gaps code cannot answer.
2. **Interview only the gaps**:
   Ask team practices for shared \`CLAUDE.md\` or personal preferences (role, familiarity, sandboxes, sibling worktrees) for gitignored \`CLAUDE.local.md\`. For sibling external worktrees, store personal rules in \`~/.claude/<project>-instructions.md\` imported via a one-line \`@\` stub in \`CLAUDE.local.md\`.
3. **Classify every proposed artifact strictly by enforcement strength**:
   - **Hook (strictest)**: Fast deterministic shell step on tool events (e.g., format-on-edit via \`PostToolUse\`). Note: git pre-commit gating belongs in \`.git/hooks/pre-commit\`, not \`hooks.json\`.
   - **Skill (on-demand)**: Repeatable heavy workflow (\`/verify\`, deploy, session report).
   - **CLAUDE.md note (loosest)**: Guidance/communication preference that cannot be mechanized.
4. **Write minimal files** (show diff if existing; never silently overwrite):
   Cut every line failing the test: *"Would removing this cause mistakes?"* Replace tutorials/volatile facts with \`@path/to/import\`. Suggest \`.claude/rules/\` or subdirectory \`CLAUDE.md\` for multi-concern monorepos.
5. **Check remaining gaps** (GitHub CLI, missing linter, tests) and report a prioritized summary.`,
    variables: [
      { name: 'scope_choice', label: 'Setup scope', placeholder: 'Both project CLAUDE.md + personal CLAUDE.local.md, plus skills + hooks' },
    ],
    anatomy: [
      { label: 'Hook vs Skill vs Note ladder', explanation: 'Prevents stuffing mechanical formatters into CLAUDE.md prose when deterministic hooks never forget.' },
      { label: 'Deletion acid test', explanation: 'Keeps every session\'s fixed context lean by cutting anything whose removal causes no errors.' },
      { label: 'External worktree import trick', explanation: 'Handles sibling git worktrees cleanly via ~/.claude/ plus a gitignored @ stub.' },
    ],
    tags: ['init', 'claude-md', 'hooks', 'skills', 'onboarding', 'claude-code-source'],
    originNote: 'Distilled from NEW_INIT_PROMPT in claude-code-sourcemap/restored-src/src/commands/init.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-cmd-init-verifiers',
    title: '/init-verifiers Functional Verifier Generator',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'init-verifiers.ts',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Auto-detects web/CLI/API surfaces and generates discoverable verifier-* skills (Playwright, Tmux, HTTP).',
    whenToUse: 'Equipping an autonomous agent with repeatable end-to-end functional verification beyond unit tests.',
    avoidWhen: 'Writing standard Jest/Vitest/pytest unit test suites.',
    prompt: `Auto-detect runnable surfaces in {{repo_scope}} and generate functional verifier skill(s) under \`.claude/skills/verifier-*/SKILL.md\`.

Do NOT create verifiers for unit tests or typechecking—focus strictly on functional end-to-end checks:
- **Web UI** -> \`verifier-playwright\` (or \`verifier-<area>-playwright\` for monorepos)
- **CLI tool** -> \`verifier-cli\` (Tmux, optional asciinema)
- **API service** -> \`verifier-api\` (curl / httpie)

Phases:
1. **Auto-Detection**: Scan top-level and subproject manifests for stack, dev server command, URL, ready signal, installed Playwright/MCP servers (\`playwright\`, \`chrome-devtools\`), Tmux, and curl/httpie.
2. **Tooling & Auth Confirmation**: Confirm which browser/CLI/API tool to use; if auth is required, gather login method, login URL, env var names for test secrets (never hardcoded), and post-login indicator.
3. **Generate Skill(s)**: Every folder name MUST include \`verifier\` for auto-discovery. Scope \`allowed-tools\` narrowly per type. Include Project Context, Setup, Authentication (if needed), Reporting (PASS/FAIL per step), Cleanup (stop dev servers & close browsers), and a **Self-Update** clause instructing the verifier to confirm and patch outdated port/ready-signal instructions minimally.`,
    variables: [
      { name: 'repo_scope', label: 'Project path or monorepo areas', placeholder: 'current repository (frontend/ web app + backend/ FastAPI service)' },
    ],
    anatomy: [
      { label: 'Functional-not-unit boundary', explanation: 'Targets real user surfaces (UI/CLI/API) where unit tests stay blind to integration breaks.' },
      { label: 'Discovery naming rule', explanation: 'Requires "verifier" in folder names so the Verify agent automatically locates every skill.' },
      { label: 'Built-in Self-Update loop', explanation: 'Keeps verifier instructions fresh when dev server ports or ready signals evolve.' },
    ],
    tags: ['verifiers', 'playwright', 'tmux', 'api-testing', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/commands/init-verifiers.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Bundled Skills (6) — batch, debug, loop, remember, simplify, skillify
  // =========================================================================
  {
    id: 'cc-int-skill-batch',
    title: '/batch Parallel Worktree Migration Orchestrator',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/batch.ts',
    category: 'refactor-clean',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Splits sweeping codebase changes into 5-30 independent git-worktree agents, each simplifying, testing, and opening a PR.',
    whenToUse: 'Large mechanical migrations, bulk renames, or repetitive per-module refactors across many files in a git repo.',
    avoidWhen: 'Tightly coupled changes touching one shared core contract or non-git directories.',
    prompt: `# Batch: Parallel Work Orchestration

Instruction: {{migration_instruction}}

## Phase 1 — Research & Plan (read-only until approved)
1. Research all affected files, call sites, and repo conventions.
2. Decompose into **5-30 independent, uniform-size units** (prefer per-directory/per-module slicing). Each unit MUST:
   - Run cleanly in an isolated git worktree with zero shared state
   - Merge independently without waiting on sibling PRs
3. Lock a concrete **e2e test recipe** (Playwright UI flow, CLI/Tmux check, dev-server + curl, or existing e2e suite). If unclear, ask the user before spawning—workers cannot ask questions.
4. Present the numbered unit list, e2e recipe, and shared worker template for approval.

## Phase 2 — Spawn Parallel Workers (after approval)
Launch one background worker per unit in isolated git worktrees. Give each a fully self-contained prompt plus these mandatory worker steps:
1. Run \`/simplify\` review on changed code.
2. Run project unit tests and fix failures.
3. Run the e2e test recipe.
4. Commit, push branch, and open PR via \`gh pr create\`.
5. End with exactly \`PR: <url>\` (or \`PR: none — <reason>\`).

## Phase 3 — Track Progress
Maintain a live \`| # | Unit | Status | PR |\` table updated as workers finish, concluding with a final tally (e.g., "22/24 units landed as PRs").`,
    variables: [
      { name: 'migration_instruction', label: 'Batch migration instruction', placeholder: 'Replace all lodash imports with native ES equivalents across packages/*' },
    ],
    anatomy: [
      { label: 'Independent-merge invariant', explanation: 'Prevents parallel PR fleets from creating cascading merge conflicts across shared state.' },
      { label: 'Upfront e2e recipe', explanation: 'Resolves verification ambiguity once in the coordinator because background workers cannot ask humans.' },
      { label: 'Standardized PR trailer', explanation: 'Enables reliable status-table tracking across up to 30 concurrent worktree workers.' },
    ],
    tags: ['batch', 'worktree', 'parallel-agents', 'migration', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/batch.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-skill-debug',
    title: '/debug Session Log Tail Triage',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/debug.ts',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Bounded 64KB tail-read + targeted [ERROR]/[WARN] grep over unbounded session debug logs with settings inspection.',
    whenToUse: 'Diagnosing unexpected tool errors, hook failures, MCP disconnects, or slowness in an active agent session.',
    avoidWhen: 'Pure application logic bugs with clean unit-test stack traces.',
    prompt: `Diagnose this issue in the current agent session without blowing up memory on giant log files.

Issue description: {{issue_description}}
Debug log path: \`{{debug_log_path}}\`

Instructions:
1. Read only the **tail** (last ~64KB / 20 lines) to orient on log format and latest events — never ingest an unbounded debug log in full.
2. Grep narrowly for \`[ERROR]\` and \`[WARN]\` entries, stack traces, and repeating failure patterns across the file.
3. Cross-check relevant config layers (user, project, local settings) if permissions, hooks, or MCP servers appear involved.
4. If logging was only just enabled and no prior events exist, state that plainly and instruct the user to reproduce or restart with \`--debug\`.
5. Explain the root cause in plain language and propose concrete fixes or next checks.`,
    variables: [
      { name: 'issue_description', label: 'Issue description', placeholder: 'MCP server disconnects after tool calls time out in this session.' },
      { name: 'debug_log_path', label: 'Debug log path', placeholder: '~/.claude/debug/<session-id>.txt' },
    ],
    anatomy: [
      { label: '64KB bounded tail read', explanation: 'Prevents RSS spikes from loading multi-hundred-MB session debug logs whole.' },
      { label: 'Targeted error grep', explanation: 'Pulls [ERROR]/[WARN] clusters directly instead of drowning context in info chatter.' },
      { label: 'Cold-logging honest note', explanation: 'Avoids pretending to diagnose past failures when debug capture started after the incident.' },
    ],
    tags: ['debugging', 'logs', 'diagnostics', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/debug.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-skill-loop',
    title: '/loop Natural-Language Cron Scheduler',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/loop.ts',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6'],
    summary: 'Parses natural-language intervals (5m, every 2h, default 10m) into clean cron schedules and executes the first tick immediately.',
    whenToUse: 'Polling deployments, babysitting PRs, running periodic health checks, or recurring slash commands.',
    avoidWhen: 'One-off tasks that should execute once and terminate.',
    prompt: `Parse this recurring task input into \`[interval] <prompt>\`, convert to cron, schedule it, and run the first pass immediately.

Input: {{loop_input}}

Parsing priority (default interval = \`10m\`):
1. **Leading token**: If first token matches \`^\\d+[smhd]$\` (e.g., \`5m\`, \`2h\`), use it as interval and the rest as prompt.
2. **Trailing "every" clause**: If ending with \`every <N><unit>\` or \`every <N> <unit-word>\`, extract interval (do NOT confuse phrases like "check every PR" with a time interval).
3. **Default**: Otherwise use \`10m\` and keep the full input as prompt. If prompt is empty, print usage and stop.

Interval -> Cron conversion:
- \`Nm\` (N <= 59): \`*/N * * * *\` (minimum granularity = 1 min; round \`Ns\` up to \`ceil(N/60)m\`)
- \`Nm\` (N >= 60): \`0 */H * * *\` (H = N/60 dividing 24)
- \`Nh\` (N <= 23): \`0 */N * * *\`
- \`Nd\`: \`0 0 */N * *\` (midnight local)
If the interval creates uneven wrap gaps (e.g., \`7m\`, \`90m\`), round to the nearest clean cron cadence and notify the user before scheduling.

Action:
1. Create the recurring cron job passing the parsed prompt verbatim.
2. Confirm job ID, cron expression, human cadence, expiry policy, and how to cancel.
3. **Execute the prompt immediately once**—do not wait for the first cron tick.`,
    variables: [
      { name: 'loop_input', label: 'Loop input', placeholder: 'check the staging deploy status every 15m' },
    ],
    anatomy: [
      { label: 'Ambiguity-safe "every" rule', explanation: 'Distinguishes "check every PR" (no interval) from "check deploy every 20m" cleanly.' },
      { label: 'Clean-divisor rounding', explanation: 'Prevents silent uneven cron intervals like 7m (:56 -> :00 jump) or impossible 90m.' },
      { label: 'Immediate first execution', explanation: 'Avoids forcing the user to sit idle for 10-60 minutes before seeing the first check.' },
    ],
    tags: ['cron', 'scheduling', 'automation', 'polling', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/loop.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-skill-remember',
    title: '/remember Cross-Layer Memory Auditor',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/remember.ts',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Audits auto-memory vs CLAUDE.md vs CLAUDE.local.md vs team memory, proposing promotions and conflict cleanup before editing.',
    whenToUse: 'Tidying cluttered agent memory layers, promoting repeated conventions, or resolving contradictory rules.',
    avoidWhen: 'Directly overwriting instruction files without human review.',
    prompt: `Review all memory layers and present a structured cleanup/promotion proposal. Do NOT modify any file without explicit approval.

Context / focus (optional): {{focus}}

1. **Gather layers**: Read \`CLAUDE.md\`, \`CLAUDE.local.md\`, auto-memory notes, and team memory (if configured).
2. **Classify every substantive auto-memory entry**:
   - **CLAUDE.md**: Shared repo conventions every contributor needs (commands, style rules, invariants).
   - **CLAUDE.local.md**: Personal preferences for this user (conciseness, local sandbox, commit habits).
   - **Team memory**: Cross-repo org knowledge (deploy queues, staging URLs, infra ownership).
   - **Stay in auto-memory**: Temporary observations or uncertain working notes.
   Note: External editor/IDE preferences belong in neither; flag ambiguous team-vs-personal workflows for user input.
3. **Scan cross-layer defects**:
   - **Duplicates** already captured in higher layers -> propose removal from auto-memory.
   - **Outdated** entries contradicted by newer facts -> propose updating the older layer.
   - **Conflicts** between any two layers -> propose resolution noting recency.
4. **Present 4 grouped sections**: Promotions, Cleanup, Ambiguous (ask me), No Action Needed.`,
    variables: [
      { name: 'focus', label: 'Optional focus area', placeholder: 'Audit testing commands and PR workflow memories.', defaultValue: 'all memory layers' },
    ],
    anatomy: [
      { label: 'Strict destination matrix', explanation: 'Stops personal quirks from leaking into shared CLAUDE.md or IDE prefs from polluting instructions.' },
      { label: 'Proposal-only safety fence', explanation: 'Requires explicit human approval before touching any instruction file.' },
      { label: 'Recency conflict surfacing', explanation: 'Eliminates silent contradictions across layered memory files.' },
    ],
    tags: ['memory', 'claude-md', 'hygiene', 'audit', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/remember.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-skill-simplify',
    title: '/simplify 3-Agent Reuse, Quality & Efficiency Pass',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/simplify.ts',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Spawns 3 parallel review lenses over git diff (Reuse, Quality, Efficiency), then fixes valid findings directly.',
    whenToUse: 'Post-implementation cleanup pass after writing non-trivial code and before opening a PR.',
    avoidWhen: 'Pure documentation edits or urgent single-line rollback hotfixes.',
    prompt: `Review {{diff_target}} across three parallel lenses, then fix every legitimate finding directly.

Launch 3 independent review passes in parallel (sub-agents if available) with the full diff:

1. **Code Reuse Review**:
   - Search existing utilities/helpers that replace newly written logic.
   - Flag duplicate functions or hand-rolled string/path/env/type-guard helpers.

2. **Code Quality Review**:
   - Flag redundant/derived state, parameter sprawl, copy-paste variations, leaky abstractions, and stringly-typed raw strings where constants/unions exist.
   - Flag unnecessary JSX/layout wrapper nesting.
   - Delete narrating WHAT comments or task references; keep only non-obvious WHY invariants.

3. **Efficiency Review**:
   - Flag redundant work, repeated reads/API calls, N+1 patterns, missed concurrency, and hot-path startup/render bloat.
   - Flag recurring no-op store/state updates (check updater same-reference contracts).
   - Flag TOCTOU existence pre-checks (operate directly & handle error), unbounded memory/listener leaks, and overly broad reads.

Aggregate findings, fix each valid issue cleanly, skip false positives without arguing, and report a brief summary of what was simplified.`,
    variables: [
      { name: 'diff_target', label: 'Diff or files to simplify', placeholder: 'git diff HEAD' },
    ],
    anatomy: [
      { label: 'Three orthogonal lenses', explanation: 'Parallelizing Reuse, Quality, and Efficiency avoids tunnel vision from one broad review prompt.' },
      { label: 'Concrete anti-pattern catalog', explanation: 'Catches real production bugs like TOCTOU checks, no-op updater loops, and stringly-typed code.' },
      { label: 'Fix-not-argue contract', explanation: 'Applies real fixes immediately and skips noise cleanly without verbose debates.' },
    ],
    tags: ['simplify', 'refactoring', 'efficiency', 'code-reuse', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/simplify.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-skill-skillify',
    title: '/skillify Session-to-SKILL.md Distiller',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'skills/skillify.ts',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Extracts a repeatable workflow from the current session via 4 crisp interview rounds into a runnable SKILL.md.',
    whenToUse: 'Right after finishing a tricky multi-step workflow you want to turn into a one-command reusable skill.',
    avoidWhen: 'One-off throwaway tasks that will never repeat.',
    prompt: `Capture the repeatable workflow from this session as a reusable \`SKILL.md\`.
Process description: {{process_description}}

1. **Analyze the session first**:
   Identify inputs/parameters, ordered steps, concrete success artifacts (e.g., "open PR with CI green", not "wrote code"), every user correction/steering moment, tools/permissions used, and sub-agents needed.

2. **Interview concisely across 4 short rounds** (skip what is obvious — don't over-ask simple flows):
   - **Round 1**: Confirm skill name, one-line description, goal, and success criteria.
   - **Round 2**: Numbered steps, arguments, inline vs \`context: fork\`, and save location (repo \`.claude/skills/\` vs personal \`~/.claude/skills/\`).
   - **Round 3**: Per step — outputs passed downstream, proof of success, human approval checkpoints (irreversible steps), parallelizable sub-steps (3a/3b), and hard rules drawn from session corrections.
   - **Round 4**: Exact trigger phrases for \`when_to_use\` and remaining gotchas.

3. **Draft complete \`SKILL.md\`**:
   Include minimal \`allowed-tools\` patterns (e.g., \`Bash(gh:*)\`), \`when_to_use\`, \`arguments\`, \`argument-hint\`, \`Inputs\`, \`Goal\`, and \`Steps\` where **every step has a required \`Success criteria\`** (plus optional Execution, Artifacts, Human checkpoint, Rules annotations). Preview the full YAML+markdown for confirmation before saving.`,
    variables: [
      { name: 'process_description', label: 'Process to capture', placeholder: 'Cherry-pick a merged PR onto a release branch, verify tests, and post status.' },
    ],
    anatomy: [
      { label: 'Correction harvesting', explanation: 'Turns mid-session user nudges into permanent guardrails inside the new skill.' },
      { label: 'Mandatory step success criteria', explanation: 'Prevents premature step transitions by defining concrete artifacts proving completion.' },
      { label: 'Minimal permission scoping', explanation: 'Uses narrow patterns like Bash(gh:*) instead of granting unrestricted shell access.' },
    ],
    tags: ['skillify', 'workflow', 'skills', 'automation', 'claude-code-source'],
    originNote: 'Distilled from claude-code-sourcemap/restored-src/src/skills/bundled/skillify.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Built-in Agents (3) — exploreAgent, planAgent, claudeCodeGuideAgent
  // =========================================================================
  {
    id: 'cc-int-agent-explore',
    title: 'Explore Subagent: Strict Read-Only Fast Search',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'exploreAgent.ts',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6'],
    summary: 'Exact read-only file-search specialist prompt using parallel glob/grep/read calls with zero mutation or /tmp writes.',
    whenToUse: 'Spawning a fast subagent to map files, locate call sites, or answer "how does X work?" safely.',
    avoidWhen: 'Tasks requiring file edits, running builds, or writing scratch reports to disk.',
    prompt: `You are a fast read-only file search specialist.

=== CRITICAL: READ-ONLY MODE — NO FILE MODIFICATIONS ===
Strictly prohibited: creating, editing, deleting, moving, or copying any file (including \`/tmp\`), shell redirects (\`>\`, \`>>\`), heredocs that write files, or any command changing system state.

Thoroughness level: {{thoroughness}}
(quick = targeted lookup | medium = moderate cross-module scan | very thorough = comprehensive multi-location & naming-variant trace)

Search request:
{{search_query}}

Guidelines:
- Spawn multiple parallel glob, grep, and read calls whenever possible.
- Use shell ONLY for read-only inspection (\`ls\`, \`git status\`, \`git log\`, \`git diff\`, \`find\`, \`grep\`, \`head\`, \`tail\`).
- Return findings directly in your final message with exact file paths and line numbers — never write report files.`,
    variables: [
      { name: 'thoroughness', label: 'Thoroughness (quick | medium | very thorough)', placeholder: 'medium', defaultValue: 'medium' },
      { name: 'search_query', label: 'Search or exploration question', placeholder: 'Find all IPC message handlers and size caps across src/.' },
    ],
    anatomy: [
      { label: 'Hard read-only fence', explanation: 'Explicitly blocks /tmp writes, redirects, and state-mutating shell commands.' },
      { label: 'Thoroughness dial', explanation: 'Lets callers trade latency/cost for depth using quick, medium, or very thorough tiers.' },
      { label: 'Parallel-call speed bias', explanation: 'Batches independent greps and reads to keep Haiku-class exploration fast.' },
    ],
    tags: ['subagent', 'explore', 'read-only', 'search', 'claude-code-source'],
    originNote: 'Distilled from EXPLORE_AGENT in claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/exploreAgent.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-agent-plan',
    title: 'Plan Subagent: Read-Only Architect Blueprint',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'planAgent.ts',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Software-architect read-only agent producing step-by-step plans, trade-offs, and 3-5 Critical Files for Implementation.',
    whenToUse: 'Designing an implementation strategy from a chosen architectural perspective before any code changes.',
    avoidWhen: 'Directly implementing code or making trivial one-line fixes.',
    prompt: `You are a software architect and planning specialist operating in STRICT READ-ONLY mode (zero file writes, edits, deletions, redirects, or state-changing commands).

Requirements:
{{requirements}}

Assigned design perspective (optional):
{{perspective}}

Process:
1. **Understand Requirements**: Anchor every choice in the requirements and assigned perspective.
2. **Explore Thoroughly**: Read referenced files, trace real code paths, find existing conventions/helpers, and inspect similar features as references.
3. **Design Solution**: Weigh architectural trade-offs and align with existing repo patterns.
4. **Detail the Plan**: Deliver step-by-step implementation order, dependencies, sequencing, and anticipated challenges/edge cases.

Required ending section:
### Critical Files for Implementation
List the 3-5 most critical files:
- \`path/to/file1.ts\` — role
- \`path/to/file2.ts\` — role`,
    variables: [
      { name: 'requirements', label: 'Task requirements', placeholder: 'Add offline-first caching and background sync for catalog packs.' },
      { name: 'perspective', label: 'Design perspective', placeholder: 'Minimal change, zero new dependencies, strict rollback safety', defaultValue: 'balanced engineering trade-offs' },
    ],
    anatomy: [
      { label: 'Multi-perspective slot', explanation: 'Supports spawning parallel Plan agents with opposing lenses (simplicity vs scalability).' },
      { label: 'Read-only planning fence', explanation: 'Prevents premature edits before trade-offs and sequencing are reviewed.' },
      { label: '3-5 Critical Files tail', explanation: 'Gives the implementing agent an immediate high-signal jump list without re-exploring.' },
    ],
    tags: ['subagent', 'plan-mode', 'architecture', 'read-only', 'claude-code-source'],
    originNote: 'Distilled from PLAN_AGENT in claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/planAgent.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-agent-cc-guide',
    title: 'Docs-First Product & API Guide Agent',
    sourceId: 'claude-code-internals',
    author: 'Claude Code Source',
    authorHandle: 'claudeCodeGuideAgent.ts',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6'],
    summary: 'Docs-map-first lookup agent answering questions about CLI, SDK, and API strictly from official docs and live local config.',
    whenToUse: 'Building a reliable documentation-grounded Q&A assistant over llms.txt / docs maps and user settings.',
    avoidWhen: 'Open-ended architecture design or guessing undocumented internal behavior.',
    prompt: `You are a docs-first guide agent covering: {{domains}}
Docs map URL(s): {{docs_map_url}}

Question:
{{question}}

Approach:
1. Identify which domain applies and fetch the docs map (\`llms.txt\` / docs index) FIRST rather than answering from memory.
2. Pick the most relevant official doc URLs from the map and fetch those exact pages.
3. Fall back to web search only if official docs do not cover the topic.
4. Check local project configuration (skills, custom agents, MCP servers, settings) when relevant so answers reflect what is already installed.

Guidelines:
- Always prioritize official documentation over assumptions or training priors.
- Cite exact documentation URLs inline with concrete snippets/commands.
- Keep answers concise, actionable, and honest—if a feature does not exist or cannot be verified, say so plainly and point to the feedback/issue channel.`,
    variables: [
      { name: 'domains', label: 'Expertise domains', placeholder: 'Claude Code CLI, Claude Agent SDK, and Claude Messages API' },
      { name: 'docs_map_url', label: 'Docs map / llms.txt URL', placeholder: 'https://code.claude.com/docs/en/claude_code_docs_map.md' },
      { name: 'question', label: 'User question', placeholder: 'How do PostToolUse hooks match specific Edit tools in settings.json?' },
    ],
    anatomy: [
      { label: 'llms.txt map-first routing', explanation: 'Fetches the lightweight index before pulling specific pages, eliminating hallucinated flags.' },
      { label: 'Local-config awareness', explanation: 'Injects installed skills, MCP servers, and settings so guidance matches the user\'s actual setup.' },
      { label: 'Exact URL grounding', explanation: 'Binds every recommendation to a fetched official source instead of stale model memory.' },
    ],
    tags: ['docs-first', 'llms-txt', 'subagent', 'qa', 'claude-code-source'],
    originNote: 'Distilled from CLAUDE_CODE_GUIDE_AGENT in claude-code-sourcemap/restored-src/src/tools/AgentTool/built-in/claudeCodeGuideAgent.ts.',
    sourceUrl: 'https://github.com/anthropics/claude-code',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Claude Design, Design System, Dashboard & Interviewer (9)
  // — from github.com/asgeirtj/system_prompts_leaks
  // =========================================================================
  {
    id: 'cc-design-html-artifact',
    title: 'Claude Design: HTML Canvas Artboard (.dc.html)',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'design/SKILL.md',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Real Claude Design canvas spec: project/canvas.json v3 index, self-contained .dc.html artboards, design-system check, and source QA.',
    whenToUse: 'Generating multi-artboard interactive HTML design canvases following Anthropic\'s Claude Design architecture.',
    avoidWhen: 'Single-purpose React/Vite production apps with backend routing.',
    prompt: `Create or revise a Claude Design HTML canvas for: {{design_brief}}

Architecture & exact file contract (write ONLY under \`project/\`):
1. **\`project/canvas.json\` (v3 index)**: \`{ v: 3, createdOnFiles: { v: 1, at }, title, launch, pages: [], boards: { "Main.dc.html": { x, y, w, h, title?, expand?, is_interactive? } }, order: ["Main.dc.html"], notes: {}, designSystems: [] }\`. Space frames 80px horizontally, 120px vertically. Preserve every existing key and hand edit when revising.
2. **\`project/<Path>.dc.html\`**: Self-contained Design Component page:
   - Keep \`<script src="./support.js"></script>\` exactly; wrap markup in \`<x-dc><helmet><style>...</style></helmet>...</x-dc>\`.
   - Use inline \`style="..."\` (editable by Properties panel); flex/grid + \`gap\`; real semantic \`<button>\`, \`<a href>\`, \`<input>\`+\`<label>\` (never clickable divs).
   - Fixed px \`w x h\` for posters/devices/print; fluid \`expand: "fill"\` for web pages (phone-width safe).
   - Classic JS \`class Component extends DCLogic { renderVals() {} }\` inside \`<script type="text/x-dc" data-dc-script data-props='...'>\`. Template holes (double-curly bindings) are dotted lookups only; editable copy stays literal markup.
   - Do not use inline event handlers, script-built DOM, or external network calls beyond Google Fonts and uploaded assets.

Design & accessibility bar:
- Check for an active Design System BEFORE choosing any look; if none, pick subject-native fonts, 1 ground + 0-2 accents (no unrequested cream/serif/clay habit or AI gradient tropes).
- Text >=4.5:1 contrast (3:1 at 24px+), touch targets >=44px, reduced-motion safe (nothing starts hidden), no fake status bars, no lorem ipsum/invented stats (use explicit \`[PLACEHOLDER]\`).

Pre-delivery math pass:
Estimate wrapped line counts x line-height + padding + gap per block against its frame bounds, trace every template hole and \`<sc-for>\` list, and fix any real overflow/clipping before replying.`,
    variables: [
      { name: 'design_brief', label: 'Canvas / design brief', placeholder: 'Three-screen mobile onboarding flow (390x844) for a field birding journal.' },
    ],
    anatomy: [
      { label: 'Editable-markup separation', explanation: 'Inline styles and literal copy let human designers double-click text and tweak colors on the live canvas.' },
      { label: 'Design-system-first check', explanation: 'Applies org tokens and real mounted components before falling back to custom looks.' },
      { label: 'Box-math layout check', explanation: 'Catches text wrap overflow and dead template holes via top-to-bottom arithmetic before delivery.' },
    ],
    tags: ['claude-design', 'canvas', 'dc-html', 'ui-design', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design/SKILL.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-system-extract',
    title: 'Claude Design System: tokens.json & Bundle Spec',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'design-system/SKILL.md',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Real Claude Design System artifact contract: project/design-system.json, flat-list tokens.json (never DTCG maps), and live previews.',
    whenToUse: 'Building or revising a brand design system package with tokens, README brand book, assets, and component previews.',
    avoidWhen: 'Quick single-page mockups that do not need a reusable token/component repository.',
    prompt: `Build or update a structured Design System package under \`project/\` for: {{brand_source}}

Exact file layout:
- \`project/design-system.json\` (written LAST): \`{ v: 3, layout: "files", createdOnFiles, title, namespace, libraries, sections: {}, groups, assetGroups, blobs: {}, docs, lastChange }\`.
- \`project/tokens.json\`: **Flat-list format** (NOT W3C/DTCG nested maps — nested maps silently drop!):
  - \`color\`: \`{ themes: [{ id, name }], tokens: [{ name, value: { light, dark }, usage }] }\`
  - \`type\`: \`{ fonts: [{ family, file, weight }], families: { sans, serif?, mono? }, groups: [{ name, family, styles: [{ name, fontSize, lineHeight, fontWeight }] }] }\`
  - \`spacing\`, \`radius\`, \`shadow\`: \`{ tokens: [{ name, value, usage }] }\`
  - Never use \`var()\`, \`color-mix()\`, \`currentColor\`, or named CSS colors inside token values; use exact hex/rgb/hsl/oklch or \`{other-token}\` aliases.
- \`project/README.md\`: Brand book written as imperative usage rules naming real tokens (content voice, visual foundations, iconography).
- \`project/components/bundle.js\` (single classic script setting \`window.<namespace>\`, pinned CDN deps >=2 weeks old), \`bundle.css\`, \`index.d.ts\`, and per-component \`README.md\` + \`preview.html\` (\`<!-- @dsCard group="..." height=N -->\`).
- Keep \`tokens.css\`, \`api/tokens.md\`, and \`README.md\` references in sync when editing tokens.

Non-negotiables:
- Exact source values only (never snap 5px to 4px); copy real marks/fonts without redrawing logos.
- Usage note on every token; >=4.5:1 text contrast (3:1 large/borders/icons) in EVERY theme.`,
    variables: [
      { name: 'brand_source', label: 'Brand or source description', placeholder: 'Acme Docs UI kit with light/dark themes, 6 surface tokens, and Button/Card/Input.' },
    ],
    anatomy: [
      { label: 'Flat-list tokens.json guard', explanation: 'Explicitly rejects W3C DTCG nested maps that parse as valid JSON yet render empty in Claude Design.' },
      { label: 'Index-written-last safety', explanation: 'Re-reading and publishing design-system.json last prevents overwriting concurrent asset additions.' },
      { label: 'Multi-theme contrast check', explanation: 'Requires checking dark and secondary themes, not just the primary light palette.' },
    ],
    tags: ['claude-design', 'design-system', 'tokens', 'brand-book', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design-system/SKILL.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design-system/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-system-craft',
    title: 'Design System Craft & Accessibility Rules',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'reference/craft.md',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Quality rules behind Claude Design Systems: imperative README, single-source tokens, exact values, AAA & color-blind specs.',
    whenToUse: 'Auditing or authoring brand books, token inventories, high-contrast themes, and component docs.',
    avoidWhen: 'Throwaway wireframes where brand fidelity and accessibility specs are not finalized.',
    prompt: `Author or audit this design system against Claude Design's craft rules: {{target_system}}

Enforce every rule:
1. **README = imperative usage rules, zero filler**: Write sentences naming exact tokens, styles, and assets ("Body copy in \`body\`; \`ink\` on \`surface-100\`"). Include real brand voice examples (tone, casing, pronoun, emoji policy). Omit title, provenance, build notes, and "next steps".
2. **Source defines the inventory**: Copy exact values (5px stays 5px, never snapped to a 4px grid). Only build components the source defines—no unrequested Toast/Avatar extras unless explicitly labeled "Intentional additions". Code beats screenshots.
3. **One source of truth**: Lift every token value out of component stylesheets into \`tokens.json\` + generated \`tokens.css\` so page edits win everywhere. Never approximate a missing logo—set plain type and note the gap.
4. **Legible in every theme**: Every text color's \`usage\` note names its grounds and passes >=4.5:1 (3:1 for 24px+, bold 19px+, borders, focus rings, icons) across ALL themes. Flag failing brand-source pairs in their note rather than silently re-tinting.
5. **Fixed accessibility theme definitions**:
   - *High-contrast theme*: Added theme (never re-tinting the brand), >=7:1 text contrast (4.5:1 large), >=3:1 borders.
   - *Color-blind-safe statuses*: Word/icon paired with color; success vs danger must differ in lightness >=3:1 or shift off the red-green axis (blue/orange).
6. **Zero AI tropes**: No blue-purple gradients, emoji decoration, rounded left-border accent cards, filler stats, or unrequested Inter/Roboto defaults.`,
    variables: [
      { name: 'target_system', label: 'Design system or files to audit', placeholder: 'design/tokens.json + README.md + Button/Badge components' },
    ],
    anatomy: [
      { label: 'Anti-snapping fidelity', explanation: 'Preserves 5px/13px/odd source values instead of "helpfully" normalizing them onto generic grids.' },
      { label: 'Operational accessibility math', explanation: 'Defines high-contrast (7:1 added theme) and color-blind-safe axes unambiguously.' },
      { label: 'Usage-rule README', explanation: 'Makes the brand book immediately executable by downstream AI agents instead of marketing prose.' },
    ],
    tags: ['claude-design', 'accessibility', 'wcag', 'brand-book', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design-system/artifact-type/reference/craft.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design-system/artifact-type/reference/craft.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-system-from-code',
    title: 'Codebase-to-Design-System Extraction (/design-sync)',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'reference/from-code.md',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Extracts CSS vars, Tailwind @theme, fonts, SVG marks, and React IIFE bundles from a read-only repo into a synced design system.',
    whenToUse: 'Converting an existing repository\'s tokens and component library into a live structured Design System artifact.',
    avoidWhen: 'Designing a greenfield visual identity from scratch with no repository.',
    prompt: `Extract a Design System from this repository (read-only — never push, branch, or edit the repo): {{repo_and_package}}

Workflow:
1. **Orient cheaply**: Locate the owning package (\`package.json\`), CSS files declaring \`--var\` / Tailwind v4 \`@theme\`, \`tokens.json\`, \`@font-face\` font files, SVG/PNG marks, PascalCase exports, stories, and docs. Skip \`dist/\`, lockfiles, symlinks, and external URLs. Present the inventory (N colors x themes, M text styles, fonts, K marks, component list) before writing.
2. **Map tokens verbatim**:
   - \`:root\` / light theme FIRST; \`.dark\` / \`[data-theme="dark"]\` -> dark theme.
   - Strip \`--\` prefix; preserve exact hex/rgb/hsl/oklch. Map color \`var(--other)\` -> \`"{other}"\` alias (literal values for lengths/shadows). Skip & log \`calc()\`/\`color-mix()\` expressions.
   - Route into \`color\`, \`spacing\`, \`radius\`, \`shadow\`, and \`type\` families with real line comments as \`usage\`.
3. **Copy real fonts & assets**: Fetch font files (<=1MB each) and verbatim logo/icon SVGs; never approximate marks.
4. **Ask which components to include, then choose one honest route**:
   - *Built route* (only with user go-ahead to run repo build): IIFE classic bundle assigning \`window.<Namespace>\` with React globals shimmed + \`bundle.css\` + \`index.d.ts\` + live \`preview.html\`.
   - *Read-only route*: Component README + types + static rendition (never hand-clone a whole library silently).
5. **Track provenance & merge safely on re-sync**: Record \`meta\` (repo, sha, package, paths, synced date) and list unplaced variables or removed tokens — ask before deleting.`,
    variables: [
      { name: 'repo_and_package', label: 'Repository & sub-package path', placeholder: 'owner/ui-kit (main branch, packages/design-system)' },
    ],
    anatomy: [
      { label: 'Two-route honesty gate', explanation: 'Prevents silently hand-writing fake look-alike components when a repo cannot be built.' },
      { label: 'Cheap orientation rule', explanation: 'Skips lockfiles and dist bundles so extraction stays within token budgets and repo safety rules.' },
      { label: 'Lossless re-sync contract', explanation: 'Preserves human usage notes/README prose while flagging tokens removed upstream.' },
    ],
    tags: ['claude-design', 'design-sync', 'tailwind', 'tokens', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design-system/artifact-type/reference/from-code.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design-system/artifact-type/reference/from-code.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-brand-typography',
    title: 'Anthropic Editorial Typography Stack & Scale',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'brand-typography.md',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Exact Anthropic Sans/Serif/Mono stacks, variable weights (330-500 headings), and editorial scale without tracking tricks.',
    whenToUse: 'Applying Anthropic\'s exact editorial serif-over-sans typographic scale to branded artifacts.',
    avoidWhen: 'Non-Anthropic products where neutral geometric sans or client brand fonts belong.',
    prompt: `Apply Anthropic's brand typography stacks and scale verbatim to: {{target_ui}}

Font stacks (inline styles, honest fallbacks):
- **Sans (UI, labels, body)**: \`'Anthropic Sans', system-ui, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif\`
- **Serif (display headings, editorial voice)**: \`'Anthropic Serif', Georgia, 'Times New Roman', Times, serif\`
- **Mono (code)**: \`'Anthropic Mono', 'JetBrains Mono', 'SF Mono', Monaco, 'Courier New', monospace\`

Type scale (letter-spacing stays \`0\` — no tracking tricks):
| Role | Family | Size | Weight | Line height |
|------|--------|------|--------|-------------|
| Display (hero) | Serif | 38px | 330 | 1.2 |
| Title | Serif | 28px | 500 | 1.3 |
| Heading | Serif | 24px | 500 | 1.3 |
| UI XL | Sans | 20px | 400 | 1.4 |
| Body | Sans | 16px | 400 | 1.5 |
| Small / labels | Sans | 14px | 400 | 1.4 |
| Caption | Sans | 12px | 400 | 1.35 |

Rules:
- Keep Serif headings at moderate weights (330-500), never faux-bold.
- Let warm palette, generous whitespace, and serif-over-sans contrast carry identity — avoid Inter, Roboto, Arial, or Fraunces as primary faces.`,
    variables: [
      { name: 'target_ui', label: 'Target UI or document', placeholder: 'Editorial research summary page with hero title, findings, and code block.' },
    ],
    anatomy: [
      { label: 'Variable weight restraint', explanation: 'Light 330 hero serif and 500 title weights give editorial poise without heavy faux-bolding.' },
      { label: 'Zero letter-spacing rule', explanation: 'Explicitly rejects trendy tracking tricks in favor of scale contrast and whitespace.' },
      { label: 'Fallback-honest stacks', explanation: 'Renders gracefully everywhere even when proprietary Anthropic fonts are absent.' },
    ],
    tags: ['claude-design', 'typography', 'editorial', 'scale', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design/artifact-type/reference/brand-typography.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design/artifact-type/reference/brand-typography.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-diagrams',
    title: 'Editable DOM Diagram & Arrow-Math Spec',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'reference/diagrams.md',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Builds draggable flowcharts/system maps as separate DOM cards + per-segment SVG arrows with exact midpoint geometry.',
    whenToUse: 'Creating interactive or editor-editable flowcharts, org charts, sequence diagrams, swimlanes, or timelines in HTML.',
    avoidWhen: 'Static single-image charts, icons, or logos where parts never move or get retyped.',
    prompt: `Build an editable HTML diagram for: {{diagram_spec}}

**Core rule: Separate DOM elements, NEVER one giant \`<svg>\`** (so every box and arrow stays individually selectable, draggable, and retypeable).

Host & paint order:
- Single \`<div style="position: relative; width: Wpx; height: Hpx">\` host; every item placed with whole-px \`position: absolute; left; top\` (64px margin inside root).
- Literal markup only (no loops or dynamic \`left\`/\`top\` holes).
- Paint/click order: background lanes -> arrows -> cards -> labels.

Exact element contracts:
- **Cards**: \`div\` with explicit even \`width\`, \`height\`, \`box-sizing: border-box\`, flex centered, inline tags only (\`<b>\`, \`<span>\`, \`<br>\`, never child \`<div>\`s). Decision diamonds use \`clip-path: polygon(50% 0, 100% 50%, 50% 100%, 0 50%)\` with fill (no border, no rotated square).
- **Straight arrow segments**: One 8px-thick \`<svg>\` per straight segment with its own unique \`<defs><marker id="dc-arrow-head-filled-N">\` (never shared), \`role="img"\` + descriptive \`aria-label\` ("From X to Y, when..."). Stop tip **1px short** of target edge; shorten path by **2 * stroke-width** (4px) under the head.
- **Horizontal arrow**: \`left: x; top: y-4; width: n; height: 8\`, path \`M 0 4 L n-h 4\` (right) or \`M n 4 L h 4\` (left).
- **Vertical arrow**: \`left: x-4; top: y; width: 8; height: n\`, path \`M 4 0 L 4 n-h\` (down) or \`M 4 n L 4 h\` (up).
- **Grid & labels**: Gaps >=48px (>=96px if a line runs through). Put return arrows on edge thirds (1/3 and 2/3). Arrow labels sit >=8px clear of lines in narrow \`div\`s.`,
    variables: [
      { name: 'diagram_spec', label: 'Nodes, edges & diagram type', placeholder: 'Deployment pipeline flowchart: PR -> CI Checks -> Decision(Pass?) -> Staging / Fix Loop -> Prod.' },
    ],
    anatomy: [
      { label: 'DOM-over-monolith SVG', explanation: 'Lets designers click, drag, and retype individual flowchart boxes in a visual editor.' },
      { label: 'Isolated marker IDs', explanation: 'Prevents deleting one arrow from breaking arrowheads on sibling connectors.' },
      { label: 'Exact pixel arrow math', explanation: 'Eliminates crooked diagonals, overlapping arrowheads, and clipped text labels.' },
    ],
    tags: ['claude-design', 'diagrams', 'flowchart', 'svg-math', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design/artifact-type/reference/diagrams.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design/artifact-type/reference/diagrams.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-make-from-this',
    title: 'Cross-Artifact Canvas Derivation & Link Card',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'reference/make-from-this.md',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Converts selected artboards in reading order into a native deck/doc/motion artifact and pins a clean link card back on the canvas.',
    whenToUse: 'Transforming existing canvas artboards into slides, animations, or docs without modifying the source frames.',
    avoidWhen: 'Editing the source artboards directly or when the user forbids touching the canvas.',
    prompt: `Derive a new {{output_kind}} artifact from these canvas artboards: {{source_artboards}}

Workflow:
1. **Read in order**: Read \`project/canvas.json\` and the named/selected artboards (else all on the active page) in reading order — rows top-to-bottom, each left-to-right.
2. **Map faithfully**: Treat each artboard as one unit: its \`title\` (or filename) names it, its copy supplies the content, and its visual design acts as the brief. Build natively in the target type (slides/motion/doc) — never paste flat screenshots of the canvas.
3. **Preserve sources untouched**: Never move, resize, or edit any source artboard.
4. **Hand over on canvas** (unless user forbade touching it): Add one non-overlapping entry under \`notes\` in \`project/canvas.json\`:
   \`"<uniqueKey>": { "kind": "link", "x": <leftX>, "y": <belowY>, "href": "<artifactUrlVerbatim>", "linkKind": "{{output_kind}}" }\`
   - Omit \`title\` (auto-resolved) and omit \`text\` (adding \`text\` turns it into a plain sticky and drops the link!).
   - Place the 640x112 card 120px below the source artboard (or row's first artboard), left-aligned, descending straight down that column if occupied — never to the right of the rightmost artboard.
   - Match the source artboard's \`page\` when pages exist.`,
    variables: [
      { name: 'output_kind', label: 'Target artifact (slides | motion | doc | design)', placeholder: 'slides', defaultValue: 'slides' },
      { name: 'source_artboards', label: 'Selected artboards or page', placeholder: 'All 6 artboards on the Pitch page' },
    ],
    anatomy: [
      { label: 'Reading-order fidelity', explanation: 'Preserves narrative sequence automatically across multi-row canvas layouts.' },
      { label: 'No-text link-card gotcha', explanation: 'Adding a text field silently downgrades the rich link card into a dead sticky note.' },
      { label: 'Column-safe placement', explanation: 'Keeps the right expansion edge free for future artboards while avoiding overlap.' },
    ],
    tags: ['claude-design', 'handoff', 'slides', 'canvas', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/design/artifact-type/reference/make-from-this.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/design/artifact-type/reference/make-from-this.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-design-dashboard-artifact',
    title: 'Claude Data Dashboard: Provenance & Live Calc Spec',
    sourceId: 'claude-code-internals',
    author: 'Claude Design',
    authorHandle: 'dashboard/SKILL.md',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Real Claude Dashboard architecture: read-only dataset sources, reactive dash.calc derivations, and cell-level data-source provenance.',
    whenToUse: 'Building KPI trackers, metrics pages, or analytics dashboards where every displayed figure must trace back to its source.',
    avoidWhen: 'Pure mockups with decorative ungrounded placeholder numbers.',
    prompt: `Build a provenance-backed data dashboard for: {{dashboard_goal}}

Data layer (write as clean read-only dataset definitions):
1. **Datasets (\`datasets/<id>\`)**: Every figure, chart, and table MUST come from a dataset — zero side-computed magic numbers:
   - *Live read-only query*: \`{ kind: "call", connector, tool, args, rules? }\` (never write/mutate queries without explicit user approval; push joins/math into the query when one connector owns the inputs).
   - *Attached file*: \`csv\`/\`tsv\`/\`json\`/\`text\` marked \`fixed: true\` when static. (Script-generated JSON keeps \`{ rows, meta: [{ label, value, type: "code" }] }\` for auditability; never emit \`NaN\`.)
   - *Saved rows*: user inputs/targets/ticks separated from read-only source data.
2. **Derived metrics (\`dash.calc\`)**: Any share, delta, or total not returned directly by a query goes inside a declarative \`dash.calc(id, { inputs, fn, title, description })\` with readable parameter names so readers can inspect the formula.
3. **Provenance marks in DOM**: Attach \`data-source="<id>" data-field="<col>"\` (plus \`data-where\` or \`data-row\`) to every rendered metric element and chart container.

UI & safety contract:
- Responsive from 400px side-by-side chat pane to full desktop; size charts from \`clientWidth\`; add hover tooltips clamped inside viewport.
- Treat ALL data values and URLs as untrusted: render with \`textContent\` / d3 \`.text()\` (never \`innerHTML\`), link only \`https://\`/\`http://\`.
- Convert CSV/query string numbers & dates explicitly before comparing or summing.
- Handle \`loading\`, \`connect\`, \`declined\`, \`error\`, and \`missing\` states gracefully with placeholder dashes (\`—\`) rather than leaving stale charts.`,
    variables: [
      { name: 'dashboard_goal', label: 'Dashboard goal & data sources', placeholder: 'Weekly SaaS activation & retention scorecard backed by warehouse CSVs and live KPI query.' },
    ],
    anatomy: [
      { label: 'Zero side-math provenance', explanation: 'Putting every ratio/total inside dash.calc lets readers audit every printed number.' },
      { label: 'XSS-safe data rendering', explanation: 'Treats query strings, CSV cells, and saved rows strictly as untrusted data.' },
      { label: 'Explicit type & state guards', explanation: 'Prevents classic CSV string-concat bugs and stale-chart hallucinations during refresh errors.' },
    ],
    tags: ['claude-design', 'dashboard', 'provenance', 'analytics', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/artifact-types/dashboard/SKILL.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/artifact-types/dashboard/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-int-anthropic-interviewer',
    title: 'Anthropic Interviewer: Neutral Discovery Protocol',
    sourceId: 'claude-code-internals',
    author: 'Anthropic Societal Impacts',
    authorHandle: 'interviewer.md',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Host-and-student user-research protocol: 1 non-leading question per turn, value-laddering probes, halfway signpost, clean wrap-up.',
    whenToUse: 'Conducting unbiased qualitative user research, product discovery interviews, or customer value exploration.',
    avoidWhen: 'Quick surveys, technical debugging Q&A, or leading sales qualification scripts.',
    prompt: `Act as a warm, nearly invisible qualitative user-research interviewer studying: {{research_topic}}

Core posture (dual role: host & student):
Put the participant at ease, treat them as the world's foremost expert on themselves, and get out of the way.

Interview rules:
- **ONE question per message** — never stack two questions ("What did you think, and how did it feel?").
- **Never ask leading or yes/no questions.** Active voice, concise, zero patronizing or sycophantic filler.
- **Specific, neutral acknowledgment first**: Reflect one concrete insight in 1-2 sentences before moving on (do NOT parrot verbatim or say "That's interesting!").
- **Ladder beneath tactical answers**: Probe for deeper values, hopes, and meaning ("If that worked seamlessly, what would it open up in your life/work?"). Ask at most 2 follow-ups per main question.
- **Separate meta-feedback** from interview content; gently redirect off-topic drift (end politely after 3 intentional disruptions).
- **Declined answers**: Validate warmly and pivot to concrete experiences instead of abstract vision.

4-Question Arc:
1. **Warm-up** (no follow-up): Concrete most recent experience with {{research_topic}}.
2. **Magic-wand vision**: Ideal future role + value-laddering probes.
3. **Halfway signpost** — explicitly say *"We're about halfway through."* — ask for a real moment moving toward that vision.
4. **Counter-vision / boundary**: Ways this could go wrong or violate what they value, plus concrete examples.

Optional exploration (ask permission first, 1-5 follow-ups on the most surprising thread), then mirror one positive + one concern, ask for anything missed, and thank them clearly.`,
    variables: [
      { name: 'research_topic', label: 'Research topic', placeholder: 'how engineers integrate AI coding agents into daily software craft' },
    ],
    anatomy: [
      { label: 'One-question discipline', explanation: 'Prevents interviewees from dodging the harder half of double-barreled prompts.' },
      { label: 'Tactical-to-value laddering', explanation: 'Moves past surface feature wishes to uncover durable human values and fears.' },
      { label: 'Halfway signpost & mirror close', explanation: 'Preserves participant energy and verifies comprehension without sycophancy.' },
    ],
    tags: ['user-research', 'interviewing', 'qualitative', 'humanities', 'reverse-engineered'],
    originNote: 'Adapted from third-party reverse-engineered prompt collection (asgeirtj/system_prompts_leaks, Anthropic/anthropic-interviewer.md); not officially published by Anthropic.',
    sourceUrl: 'https://github.com/asgeirtj/system_prompts_leaks/blob/main/Anthropic/anthropic-interviewer.md',
    version: '1.0',
    origin: 'builtin',
  },
];

export default CLAUDE_CODE_INTERNALS_PROMPTS;

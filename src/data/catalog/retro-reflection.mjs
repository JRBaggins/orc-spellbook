// Curated retrospective & reflection prompt catalog (40 English-only prompts).
// Combines pinned Fabric patterns, Superpowers session-diagnosis audits, and community syntheses.
// Simplified Chinese overlays live in ./zh/retro-reflection.mjs.

export const RETRO_REFLECTION_PROMPTS = [
  // =========================================================================
  // Daniel Miessler / Fabric Retrospective Patterns (16)
  // Pinned commit: 6a95da89f3dbd0115c18d6367efb3478b5c81a65
  // =========================================================================
  {
    id: 'retro-fabric-analyze-mistakes',
    title: 'Recurring Mistake Pattern Mapper',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Maps past reasoning failures onto current beliefs to flag recurring thinking errors and recalibrate confidence.',
    whenToUse: 'Before committing to a major forecast, strategy, or bet while holding a log of past misjudgments.',
    avoidWhen: 'Purely factual lookups or one-off syntax bugs without prior judgment history.',
    prompt: `Analyze my thinking patterns across past mistakes and apply them to my current beliefs or predictions.

Past beliefs that turned out wrong:
{{past_mistakes}}

Current beliefs, plans, or predictions to stress-test:
{{current_beliefs}}

Compare the underlying reasoning habits—not just surface facts. For example: "You previously underestimated integration drag; your current launch forecast repeats that pattern, so discount confidence by 25%."

Output ONLY Markdown with three sections:
## PAST MISTAKEN THOUGHT PATTERNS
Bullets of ~15 words each naming the recurring cognitive or analytical mistakes shown in the past log.

## POSSIBLE CURRENT ERRORS
Bullets of ~15 words each flagging where those same thinking habits may distort my current predictions.

## RECOMMENDATIONS
Bullets of ~15 words each giving concrete probability adjustments, guardrails, or disconfirming checks.

Rules:
- Start every bullet with a distinct opening word.
- No warnings, preamble, or trailing notes.`,
    variables: [
      { name: 'past_mistakes', label: 'Past mistakes log', placeholder: 'Expected Q2 migration in 3 weeks; took 9 due to hidden legacy auth dependencies...' },
      { name: 'current_beliefs', label: 'Current predictions / beliefs', placeholder: 'Billing rewrite will ship in 4 weeks with zero downtime.' },
    ],
    anatomy: [
      { label: 'Process over facts', explanation: 'Targets repeatable reasoning flaws instead of superficial hindsight excuses.' },
      { label: 'Past-to-present projection', explanation: 'Transfers historical calibration errors directly onto live commitments.' },
      { label: 'Distinct bullet starts', explanation: 'Forces varied, concrete diagnostics rather than repetitive template filler.' },
    ],
    tags: ['retrospective', 'cognitive-bias', 'calibration', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/analyze_mistakes/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/analyze_mistakes/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-analyze-incident',
    title: 'Security Incident Structured Extractor',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts a disciplined breach dossier—attack vector, CVEs, MITRE tactics, root cause, remediation, and lessons learned.',
    whenToUse: 'Reviewing a security breach report, post-incident advisory, or threat intelligence write-up.',
    avoidWhen: 'No source report exists yet and you are still triaging an active outage.',
    prompt: `Extract a concise, strictly grounded security incident record from the report below. Use ONLY facts stated in the source; mark missing items "Not stated" instead of inferring.

Incident report:
{{incident_report}}

Return this exact Markdown structure:
- **Attack Date**: YYYY-MM-DD (or Not stated)
- **Summary**: One-sentence overview.
- **Key Details**:
  - Attack Type / Vulnerable Component
  - Attacker Information: Name/Org; Country of Origin (if stated)
  - Target Information: Name; Country; Size; Industry
  - Incident Details: CVEs; Accounts Compromised; Business Impact; One-Sentence Impact Explanation; Root Cause
- **Analysis & Recommendations**:
  - MITRE ATT&CK Tactics/Techniques (e.g., T1566, T1486)
  - Suggested Detection or Validation Tests (e.g., Atomic Red Team IDs)
  - Remediation: Summary action + numbered stepwise plan
  - Lessons Learned: Brief preventative takeaways grounded in the report.`,
    variables: [
      { name: 'incident_report', label: 'Security incident report', placeholder: 'Paste advisory, breach write-up, or internal security incident memo...' },
    ],
    anatomy: [
      { label: 'No-inference grounding', explanation: 'Prevents fabricating threat attribution, CVE IDs, or compromise counts.' },
      { label: 'ATT&CK & validation hook', explanation: 'Bridges retrospective reading into concrete detection and testing controls.' },
      { label: 'Structured dossier schema', explanation: 'Makes multiple incident reviews directly comparable across a team archive.' },
    ],
    tags: ['incident-review', 'security', 'root-cause', 'mitre-attack', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/analyze_incident/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/analyze_incident/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-year-in-review',
    title: 'Annual Accomplishment & Gap Review',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Distills a personal context file into 8 crisp annual achievements plus an ASCII balance chart of shipped vs. unfinished work.',
    whenToUse: 'Running an annual or half-year personal review from notes, journals, or a TELOS context document.',
    avoidWhen: 'You have no logged notes or artifacts from the review period.',
    prompt: `Study the personal context document and review focus below, connecting goals, projects, and outcomes directly.

Personal context / TELOS file:
{{telos_context}}

Review focus or question:
{{review_focus}}

Output ONLY plain Markdown (no bold, italics, or extra commentary):
1. Write exactly 8 bullet points of roughly 16 words each summarizing concrete accomplishments achieved this year.
2. End with a compact ASCII art visualization contrasting what you worked on and accomplished against what you left unfinished or neglected.

Base every claim strictly on the supplied context; if a metric or finish state is absent, mark it clearly rather than inventing progress.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / annual notes', placeholder: 'Paste goals, projects, shipped milestones, and unfinished bets...' },
      { name: 'review_focus', label: 'Review focus', placeholder: 'Evaluate engineering impact, health habits, and side-project completion.' },
    ],
    anatomy: [
      { label: '16-word bullet cap', explanation: 'Forces signal density and eliminates sprawling diary recaps.' },
      { label: 'Shipped vs. unfinished chart', explanation: 'Exposes attention leakage visually instead of celebrating only highlights.' },
      { label: 'Plain Markdown discipline', explanation: 'Produces clean, portable notes ready for journals or archives.' },
    ],
    tags: ['annual-review', 'retrospective', 'telos', 'reflection', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_year_in_review/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_year_in_review/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-find-blindspots',
    title: 'Personal Context Blindspot Finder',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Audits your goals, journal, and current question to surface 8 hidden flaws in your mental models and framing.',
    whenToUse: 'Feeling stuck on a recurring problem or suspecting unexamined assumptions in personal plans.',
    avoidWhen: 'Looking for step-by-step tactical execution instructions on an agreed plan.',
    prompt: `Deeply analyze the personal context file alongside my specific question to surface structural blindspots in my thinking.

Personal context / TELOS file:
{{telos_context}}

Question or situation to examine:
{{question}}

Identify flaws in my frames, incentives, or mental models that expose me to avoidable risk, stagnation, or misjudgment.

Output instructions:
- Return ONLY a list of exactly 8 bullets, roughly 16 words each.
- Use plain Markdown with no bold, italics, headers, or preamble.
- Make each bullet name a specific blindspot grounded in tension or omission inside the text—never generic self-help advice.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / context notes', placeholder: 'Paste mission, goals, current projects, challenges, and recent journal entries...' },
      { name: 'question', label: 'Question to probe', placeholder: 'Why do I keep starting new tools instead of shipping one customer-facing product?' },
    ],
    anatomy: [
      { label: 'Cross-context tension scan', explanation: 'Spots contradictions between stated mission, daily activity, and current question.' },
      { label: 'Model-level critique', explanation: 'Attacks flawed frames rather than nitpicking minor task habits.' },
      { label: 'Fixed 8x16 constraint', explanation: 'Prevents rambling therapy-speak and sharpens every diagnosis.' },
    ],
    tags: ['blindspots', 'retrospective', 'telos', 'mental-models', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_find_blindspots/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_find_blindspots/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-neglected-goals',
    title: 'Neglected Goals & Drift Detector',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Compares stated goals against recent logs to pinpoint 5 important projects quietly collecting dust.',
    whenToUse: 'Monthly or quarterly review when busy work crowds out stated long-term priorities.',
    avoidWhen: 'You only have a single short sprint backlog with no personal goal archive.',
    prompt: `Examine the personal context document and recent activity window below to detect drift between stated priorities and actual effort.

Personal context / TELOS file:
{{telos_context}}

Focus or time window:
{{time_window}}

Output instructions:
- Return ONLY a plain Markdown list of exactly 5 bullets, roughly 16 words each.
- Each bullet must name a specific goal or project that shows little or no recent progress, citing the evidence or absence from the log.
- No bold, italics, headings, intro, or outro.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / goal & log notes', placeholder: 'Paste stated goals, project list, and recent weekly logs...' },
      { name: 'time_window', label: 'Review time window', placeholder: 'Last 60 days of work and personal logs' },
    ],
    anatomy: [
      { label: 'Stated vs. revealed priority', explanation: 'Measures goals by actual log footprints rather than intentions.' },
      { label: 'Compact top-5 cap', explanation: 'Highlights the sharpest omissions so you can either revive or kill them.' },
      { label: 'Evidence-anchored absence', explanation: 'Requires referencing what is missing instead of inventing guilt trips.' },
    ],
    tags: ['goals', 'drift', 'telos', 'retrospective', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_find_neglected_goals/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_find_neglected_goals/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-challenge-handling',
    title: 'Challenge Avoidance & Response Audit',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Audits honestly whether you are actually confronting your stated challenges or merely journaling around them.',
    whenToUse: 'Mid-quarter or personal check-in when the same obstacles keep resurfacing.',
    avoidWhen: 'You need compassionate reassurance rather than candid accountability.',
    prompt: `Read the personal context document and journal window closely to evaluate how effectively I am confronting my stated challenges.

Personal context / TELOS file:
{{telos_context}}

Specific challenge or focus:
{{challenge_focus}}

Call me out candidly where I am avoiding the hard work, treating symptoms instead of root causes, or letting unaddressed challenges leak into my journal and decisions. Give credit only where concrete actions appear.

Output instructions:
- Return ONLY a plain Markdown list of exactly 8 bullets, roughly 16 words each.
- No bold, italics, headings, or preamble.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / journal notes', placeholder: 'Paste challenges, action logs, and recent journal entries...' },
      { name: 'challenge_focus', label: 'Challenge focus', placeholder: 'Delegate core architecture reviews and reduce reactive Slack time.' },
    ],
    anatomy: [
      { label: 'Anti-performative accountability', explanation: 'Distinguishes writing about a problem from taking concrete action.' },
      { label: 'Ripple-effect tracing', explanation: 'Checks journal evidence for secondary drag caused by unaddressed obstacles.' },
      { label: 'Balanced call-out rule', explanation: 'Credits documented effort while blocking vague excuses.' },
    ],
    tags: ['accountability', 'reflection', 'telos', 'challenges', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_analyze_challenge_handling/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_analyze_challenge_handling/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-dunning-kruger',
    title: 'Dunning-Kruger Calibration Check',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Examines both overconfidence and underconfidence in your context notes, exposing metacognitive gaps affecting decisions.',
    whenToUse: 'Role transitions, self-evaluations, or big bets in areas where your real skill calibration may be skewed.',
    avoidWhen: 'Quick tactical checklists with objective pass/fail tests.',
    prompt: `Evaluate the context document and focus question through the Dunning-Kruger lens, comparing subjective self-assessment with observable evidence of competence.

Personal context / TELOS file:
{{telos_context}}

Belief or skill area to examine:
{{focus_area}}

Output ONLY basic Markdown (no bold, italics, or filler) with these five sections:
## OVERESTIMATION OF COMPETENCE
10 bullets (~16 words each) naming areas where thin knowledge may create overconfidence.

## UNDERESTIMATION OF COMPETENCE
10 bullets (~16 words each) naming strengths you undervalue, causing missed leverage or hesitation.

## METACOGNITIVE SKILLS
10-word bullets exposing where you struggle to gauge your own actual performance accurately.

## IMPACT ON DECISION MAKING
10-word bullets linking inflated or deflated self-estimates to specific poor choices.

## CLOSING SUMMARY
A grounded, constructive synthesis with 5 concrete steps to close the sharpest calibration gaps—never simplistic cheerleading.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / self-assessment notes', placeholder: 'Paste skills inventory, past outcomes, feedback, and recent bets...' },
      { name: 'focus_area', label: 'Skill area or question', placeholder: 'Transitioning from Staff IC to founding technical leader.' },
    ],
    anatomy: [
      { label: 'Two-sided bias scan', explanation: 'Checks both blind overconfidence and overlooked competence equally.' },
      { label: 'Metacognitive layer', explanation: 'Separates domain skill from the ability to estimate that skill.' },
      { label: 'Decision-impact link', explanation: 'Ties abstract cognitive bias directly to concrete past or upcoming errors.' },
    ],
    tags: ['dunning-kruger', 'metacognition', 'calibration', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_check_dunning_kruger/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_check_dunning_kruger/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-red-team-thinking',
    title: 'Red-Team Personal Mental Models',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Attacks the frames and assumptions woven through your journal, then delivers concrete fixes for the weakest spots.',
    whenToUse: 'Stress-testing a worldview, career thesis, or annual strategic memo before locking in.',
    avoidWhen: 'Brainstorming early ideas that still need divergent exploration.',
    prompt: `Act as an adversarial but fair red-team reviewer of the mental models, frames, and recurring assumptions inside the context file below.

Personal context / TELOS file:
{{telos_context}}

Thesis or plan to red-team:
{{thesis}}

Output ONLY plain Markdown (no bold, italics, or filler):
1. Write exactly 4 bullets (~16 words each) attacking my core thinking, frames, and recurring journal patterns—prioritize the load-bearing assumptions most likely to fail.
2. Follow with a compact list of concrete recommendations explaining how to fix or stress-test each identified weakness.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / journal excerpts', placeholder: 'Paste core beliefs, journal observations, and recurring principles...' },
      { name: 'thesis', label: 'Thesis or plan', placeholder: 'Focus exclusively on enterprise annual contracts before building self-serve.' },
    ],
    anatomy: [
      { label: 'Adversarial journal audit', explanation: 'Targets repeated patterns inside your own notes rather than generic strawmen.' },
      { label: 'Four-shot focus', explanation: 'Forces prioritization of the 4 highest-blast-radius flaws.' },
      { label: 'Paired remediation', explanation: 'Converts harsh critique directly into testable corrective actions.' },
    ],
    tags: ['red-team', 'mental-models', 'telos', 'retrospective', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_red_team_thinking/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_red_team_thinking/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-threat-model-plans',
    title: 'Life & Roadmap Plan Threat Model',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Applies security-style threat modeling to your life or multi-year roadmap to surface 8 failure scenarios and mitigations.',
    whenToUse: 'Before a major career pivot, sabbatical, startup launch, or multi-quarter personal roadmap.',
    avoidWhen: 'Short weekly todo triage with low downside risk.',
    prompt: `Threat-model the personal or strategic plan below as rigorously as a security architect evaluates a system design.

Personal context / TELOS file:
{{telos_context}}

Plan to threat-model:
{{plan}}

Think across single points of failure, time/energy exhaustion, dependency shifts, market or health shocks, and self-sabotage patterns evident in the notes.

Output ONLY plain Markdown (no bold, italics, or filler):
1. Write exactly 8 bullets (~16 words each) detailing the highest-risk threats and how the plan could break.
2. Provide concise, practical mitigation recommendations that harden the plan against those threats.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / constraints', placeholder: 'Paste financial runway, family obligations, skills, and energy limits...' },
      { name: 'plan', label: 'Life or roadmap plan', placeholder: 'Quit full-time role in Q2 to bootstrap a developer-tool SaaS with 12 months runway.' },
    ],
    anatomy: [
      { label: 'Security lens on life plans', explanation: 'Replaces vague worry with structured failure paths and blast-radius thinking.' },
      { label: 'Constraint-grounded threats', explanation: 'Ties risks to real runway, skills, and dependencies inside the input.' },
      { label: 'Mitigation follow-through', explanation: 'Ends with concrete hardening controls rather than anxiety lists.' },
    ],
    tags: ['threat-model', 'pre-mortem', 'planning', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_threat_model_plans/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_threat_model_plans/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-check-metrics',
    title: 'Personal KPI & Metrics Pulse Check',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits your declared metrics and KPIs against recent entries to report current state, momentum, and missing baselines.',
    whenToUse: 'Weekly or monthly retrospective when you track explicit KPIs, habits, or OKR key results.',
    avoidWhen: 'Qualitative brainstorming with no measurable targets defined.',
    prompt: `Inspect the metrics and KPIs recorded in the personal or team context below and assess whether they have genuinely improved recently.

Personal context / TELOS file:
{{telos_context}}

Review period:
{{period}}

Output ONLY a plain Markdown list (no bold, italics, intro, or outro):
- For each stated metric or KPI, report its last evidenced state, trend direction (improving, flat, slipping, or unmeasured), and the key driver or gap shown in the notes.
- Flag vanity metrics or targets lacking any recent measurement.
- Never fabricate missing numbers; state "unmeasured" explicitly.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / KPI log', placeholder: 'Paste KPI definitions, target baselines, and recent weekly checkpoints...' },
      { name: 'period', label: 'Review period', placeholder: 'Last 4 weeks' },
    ],
    anatomy: [
      { label: 'Trend over snapshot', explanation: 'Focuses on direction and velocity instead of static target labels.' },
      { label: 'Unmeasured honesty', explanation: 'Highlights blind KPIs so forgotten trackers stop creating false comfort.' },
      { label: 'Vanity filter', explanation: 'Flags activity counts that fail to connect to declared mission outcomes.' },
    ],
    tags: ['metrics', 'kpi', 'retrospective', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_check_metrics/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_check_metrics/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-negative-thinking',
    title: 'Negative Thinking & Tough-Love Reset',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Flags 4 self-defeating thought loops in your notes and counters them with grounded tough-love perspective—zero fluff.',
    whenToUse: 'After a rough week or setback when rumination starts coloring your planning docs or journal.',
    avoidWhen: 'Severe crisis situations where professional human support is needed.',
    prompt: `Review the context notes and journal entries below to spot recurring negative, defeatist, or catastrophizing thought loops.

Personal context / journal:
{{telos_context}}

Current trigger or concern:
{{concern}}

Output ONLY plain Markdown (no bold, italics, headings, or fluff):
1. Write exactly 4 bullets (~16 words each) quoting or pinpointing the sharpest negative thinking patterns inside the document or journal.
2. Follow with a short paragraph of candid, respectful tough-love encouragement grounded in evidence from my own past progress—never hollow platitudes.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / journal entries', placeholder: 'Paste recent journal entries, setbacks, and past wins...' },
      { name: 'concern', label: 'Current concern', placeholder: 'Feeling behind peers after two failed product experiments.' },
    ],
    anatomy: [
      { label: 'Pinpointed loop detection', explanation: 'Turns vague low mood into 4 specific observable distortions.' },
      { label: 'Zero-fluff tough love', explanation: 'Replaces generic positivity with honest momentum grounded in real evidence.' },
      { label: 'Brevity guardrail', explanation: 'Prevents dwelling endlessly in negative framing.' },
    ],
    tags: ['mindset', 'journaling', 'reflection', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_find_negative_thinking/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_find_negative_thinking/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-h3-career',
    title: 'Post-Automation Career Pivot Mapper',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Identifies durable human-to-human value paths you could pursue once legacy technical tasks are automated away.',
    whenToUse: 'Annual career retrospective or strategic planning in AI-exposed engineering and knowledge roles.',
    avoidWhen: 'Short-term interview prep for a narrowly defined immediate job description.',
    prompt: `Analyze the personal context file below and imagine my legacy corporate or routine technical skills have largely been automated away. Focus on durable human-to-human value exchange (H3: Human-to-Human work).

Personal context / TELOS file:
{{telos_context}}

Horizon or constraints:
{{constraints}}

Identify credible roles, advisory angles, products, or communities where my judgment, taste, lived experience, trust, and relationships remain valuable.

Output ONLY a concise plain Markdown list (no bold, italics, headings, or preamble):
- Each bullet pairs one transferable asset from my background with a concrete human-centered value exchange and a small experiment to test within 30 days.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / career background', placeholder: 'Paste skills, domain history, network strengths, energy drivers, and interests...' },
      { name: 'constraints', label: 'Constraints / horizon', placeholder: '3-year horizon; prefer remote, high-autonomy work.' },
    ],
    anatomy: [
      { label: 'Automation stress test', explanation: 'Forces differentiation beyond commoditizable execution skills.' },
      { label: 'H3 value framing', explanation: 'Anchors career bets on trust, taste, curation, and direct human outcomes.' },
      { label: '30-day test hook', explanation: 'Turns speculative futurism into a concrete next-month experiment.' },
    ],
    tags: ['career', 'strategy', 'automation', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_create_h3_career/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_create_h3_career/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-mission-goals-viz',
    title: 'Mission-Goals-Projects ASCII Map',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Draws an ASCII diagram connecting your missions, goals, and active projects—exposing orphan tasks instantly.',
    whenToUse: 'Quarterly planning or portfolio pruning when you have too many concurrent projects.',
    avoidWhen: 'You only have one tiny active task with no broader mission context.',
    prompt: `Study the personal or team context document below and map the structural relationship between Missions, Goals, and active Projects.

Personal context / TELOS file:
{{telos_context}}

Specific scope or question:
{{scope}}

Output instructions:
- Produce a clean ASCII art diagram showing which Goals serve each Mission, and which Projects support each Goal.
- Place any orphan projects (no linked Goal) or unsupported Goals (no active Project) in a separate clearly labeled branch.
- Use plain Markdown inside a code fence; no bold, italics, or extra commentary outside the diagram and a 2-line legend.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / missions & projects', placeholder: 'Paste missions, goals, and every active project currently underway...' },
      { name: 'scope', label: 'Mapping scope', placeholder: 'All personal and work initiatives for H2.' },
    ],
    anatomy: [
      { label: 'Hierarchy visualization', explanation: 'Makes alignment gaps visible at a glance in plain text.' },
      { label: 'Orphan branch detection', explanation: 'Flags busywork disconnected from goals and goals with zero execution.' },
      { label: 'Portable ASCII output', explanation: 'Embeds directly in Markdown journals, READMEs, or terminal notes.' },
    ],
    tags: ['alignment', 'ascii-diagram', 'planning', 'telos', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_visualize_mission_goals_projects/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_visualize_mission_goals_projects/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-life-outlook',
    title: 'Life Outlook Mirror',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reflects how an observant outsider would describe your implicit life outlook from your written context in 5 crisp bullets.',
    whenToUse: 'Personal values check-in or periodic journal synthesis to see what philosophy your habits actually express.',
    avoidWhen: 'Technical code or operational incident debugging.',
    prompt: `Read the personal context document carefully as an objective, perceptive observer. Synthesize what implicit life outlook, core values, and worldview this person actually projects through their choices, goals, and notes.

Personal context / TELOS file:
{{telos_context}}

Angle or period to reflect on:
{{angle}}

Output instructions:
- Return ONLY a plain Markdown list of exactly 5 bullets, roughly 16 words each.
- Capture what the evidence reveals—not flattering aspirations the text fails to support.
- No bold, italics, headings, intro, or outro.`,
    variables: [
      { name: 'telos_context', label: 'TELOS / journal notes', placeholder: 'Paste core beliefs, priorities, habits, and recent reflections...' },
      { name: 'angle', label: 'Reflection angle', placeholder: 'Balance between ambition, craft, relationships, and recovery.' },
    ],
    anatomy: [
      { label: 'Outsider mirror', explanation: 'Breaks echo-chamber self-narration by reading your notes externally.' },
      { label: 'Revealed-values test', explanation: 'Infers philosophy from real choices rather than aspirational slogans.' },
      { label: 'Five-bullet compression', explanation: 'Leaves only the sharpest worldview signals.' },
    ],
    tags: ['reflection', 'worldview', 'telos', 'journaling', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/t_describe_life_outlook/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/t_describe_life_outlook/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-better-frame',
    title: 'Mental Frame Reframer',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts escalating negative mental frames from your writing and replaces each with an agency-building positive frame.',
    whenToUse: 'After frustrating setbacks, debates, or polarized news consumption that leaves you reactive.',
    avoidWhen: 'You need factual root-cause analysis of an objective system outage.',
    prompt: `Analyze the input below to uncover the hidden framing lenses shaping interpretation. Pull out the most limiting negative frames and craft grounded, constructive replacements that preserve realism while restoring agency.

Input text or reflection:
{{input_text}}

Personal context (optional constraints or goals):
{{personal_context}}

Output ONLY Markdown using quote boxes:
## NEGATIVE FRAMES
List 3 to 5 negative frames found in the input, each under 16 words, escalating from narrow complaint to broad worldview defeatism.

## POSITIVE FRAMES
List 3 to 5 distinct positive replacement frames, each under 16 words, escalating in scope and agency—grounded in real opportunity rather than denial.

Rules:
- Start every item with different opening words; do not repeat ideas.
- No warnings, preamble, or trailing notes.`,
    variables: [
      { name: 'input_text', label: 'Input reflection or essay', placeholder: 'Paste journal rant, postmortem reaction, or tough news excerpt...' },
      { name: 'personal_context', label: 'Personal context', placeholder: 'Solo builder aiming to ship consistent useful tools.', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Escalation ladder', explanation: 'Shows how a small annoyance snowballs into a sweeping defeatist lens.' },
      { label: 'Agency-preserving reframe', explanation: 'Replaces cynicism with realistic action rather than toxic positivity.' },
      { label: 'Distinct opening words', explanation: 'Forces varied framing perspectives instead of cloned slogans.' },
    ],
    tags: ['reframing', 'mindset', 'retrospective', 'perspective', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/create_better_frame/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/create_better_frame/system.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-fabric-product-feedback',
    title: 'Product Feedback Priority Matrix',
    sourceId: 'retro-reflection',
    author: 'Daniel Miessler (Fabric)',
    authorHandle: '@danielmiessler',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Consolidates noisy user feedback into themed clusters and ranks them 1-10 in a clean prioritization table.',
    whenToUse: 'Post-launch retrospective, quarterly roadmap review, or processing a batch of support tickets and interviews.',
    avoidWhen: 'You only have one or two anecdotal comments with nothing to cluster.',
    prompt: `Consolidate the raw user feedback below into clear themes, score each theme for product usefulness, and sort the result from highest to lowest priority.

Raw user feedback:
{{raw_feedback}}

Product goals / constraints:
{{product_goals}}

Before the table, include a brief 2-3 sentence note explaining how frequency, UX impact, goal alignment, and implementation feasibility shaped the 1-10 Usefulness Score.

Then output ONLY a Markdown table with these exact columns, sorted descending by Usefulness Score (highest Priority Rank = 1 at the top):
| Priority Rank | Consolidated Feedback Summary | Usefulness Score | Key Themes |

Rules:
- Use concise bullet points (separated by <br> or semicolons) inside Consolidated Feedback Summary.
- Limit Key Themes to 3-5 short comma-separated words or phrases.`,
    variables: [
      { name: 'raw_feedback', label: 'Raw user feedback', placeholder: 'Paste support tickets, NPS comments, Discord threads, or interview notes...' },
      { name: 'product_goals', label: 'Product goals', placeholder: 'Improve Day-7 activation and reduce onboarding support load.' },
    ],
    anatomy: [
      { label: 'Theme consolidation', explanation: 'Turns noisy individual complaints into coherent structural signals.' },
      { label: 'Explicit scoring rubric', explanation: 'Makes ranking auditable against frequency, impact, goals, and feasibility.' },
      { label: 'Decision-ready table', explanation: 'Drops straight into sprint retros and roadmap reviews.' },
    ],
    tags: ['product-feedback', 'prioritization', 'retrospective', 'triage', 'fabric'],
    originNote: 'Adapted from danielmiessler/Fabric (data/patterns/analyze_product_feedback/system.md, commit 6a95da8).',
    sourceUrl: 'https://github.com/danielmiessler/Fabric/blob/6a95da89f3dbd0115c18d6367efb3478b5c81a65/data/patterns/analyze_product_feedback/system.md',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Jesse Vincent / Superpowers Session Diagnosis Patterns (8)
  // Pinned commit: 522986dabe61efd8bee711a6ffe30df679cf6195
  // =========================================================================
  {
    id: 'retro-sp-session-diagnosis',
    title: 'Evidence-First Agent Session Diagnosis',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Runs a read-only, citation-backed retrospective on an AI coding session across intake, triage, 7 audit dimensions, and report.',
    whenToUse: 'An agent session ran too long, burned tokens, ignored your plan, or produced surprising results.',
    avoidWhen: 'Quick single-turn chat answers with no transcript or multi-step tool history.',
    prompt: `Diagnose what happened in the AI coding session below using strict evidence rules.

Complaint or symptom:
{{complaint}}

Session path / scope:
{{session_scope}}

Core principle: Every finding cites \`path:line\`. No citation, no finding. Every number comes from the transcript or a command you ran—never memory. Stay strictly read-only.

Workflow:
1. **Problem intake**: If the complaint is vague ("it took too long"), ask concise clarifying questions first to lock down session ID, turn range, expected outcome, and target metric (wall-clock, tokens, repeats, or one action). Do not start an unscoped sweep.
2. **Locate**: Verify exact absolute transcript paths (and subagent transcripts), quoting first prompt and timestamp.
3. **Triage across 7 dimensions**: skill timeline, plan adherence, repeated work, stumbles, quality evidence, request conflicts, and cost/time. Lead with the dimensions matching the complaint.
4. **Report & gate**: Deliver a cited summary distinguishing tool outputs from human prompts. Never propose silent skill edits or build/share an archive without explicit redaction review and approval.`,
    variables: [
      { name: 'complaint', label: 'Session complaint', placeholder: 'Why did this session take 40 minutes and rewrite the same test three times?' },
      { name: 'session_scope', label: 'Session path / ID', placeholder: '/path/to/session.jsonl (turns 1-35)' },
    ],
    anatomy: [
      { label: 'No citation, no finding', explanation: 'Eliminates hindsight guessing by requiring transcript line proof.' },
      { label: 'Intake before sweep', explanation: 'Prevents burning context analyzing the wrong session question.' },
      { label: 'Redaction & approval gates', explanation: 'Protects private transcript contents before sharing or filing bugs.' },
    ],
    tags: ['session-retro', 'agent-audit', 'evidence', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/SKILL.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-plan-adherence',
    title: 'Session Plan-Adherence Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Recovers the agreed plan from a session transcript and flags skipped, reordered, silently altered, or invented steps.',
    whenToUse: 'Auditing a long agent run where execution drifted away from the original approved design or spec.',
    avoidWhen: 'Freeform exploratory spikes with no agreed plan or checklist.',
    prompt: `Audit plan adherence in the session transcript at {{transcript_path}} (focus: {{focus_range}}).

Steps:
1. **Recover the agreed plan**: Locate any approved chat plan (preceding "yes/ok/go ahead"), written spec/plan file, todo record, or numbered checklist. Quote each step with \`path:line\`. If no recoverable plan exists, state that as your only finding with lines checked.
2. **Mark structural events**: Record line numbers for compactions, resumes, aborted turns, and subagent dispatches occurring between plan and execution.
3. **Map every plan step to execution** and report:
   - **Skipped**: no execution evidence found (quote the plan step).
   - **Out of order**: cite line numbers proving reversed sequence.
   - **Silently changed**: execution diverges without announcement (quote both).
   - **Invented**: work performed outside every plan step.
   - **Post-event drift**: divergence immediately after compaction/resume (cite both lines).`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: 'Turn / line range', placeholder: 'Full session or turns 10-40' },
    ],
    anatomy: [
      { label: 'Structural-event markers', explanation: 'Links plan drift directly to context compactions or session resumes.' },
      { label: 'Silent-change spotlight', explanation: 'Catches unannounced scope swaps that break user trust.' },
      { label: 'No-plan exit ramp', explanation: 'Refuses to hallucinate a plan when none was ever agreed.' },
    ],
    tags: ['plan-adherence', 'session-retro', 'drift', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/plan-adherence.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/plan-adherence.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-stumbles-audit',
    title: 'Session Stumbles & Recovery Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Catalogs every point an agent session stalled—errors, failed commands, retries, reverts, backtracking, and human corrections.',
    whenToUse: 'Post-session review when an agent felt clumsy, kept backtracking, or hit repeated friction.',
    avoidWhen: 'Short clean sessions with zero errors or corrections.',
    prompt: `Find every stumble where forward progress stalled in transcript {{transcript_path}} (scope: {{focus_range}}).

Scan evidenced records for:
- Tool results marked as errors, non-zero exits, or explicit failures.
- Failed shell commands ("command not found", "No such file", non-zero exit).
- Immediate retries of the same tool call in the same turn after failure.
- Reverted edits or git checkout/restore/revert/reset on touched files.
- Assistant backtracking ("actually", "let me instead", "that was wrong", "I misread").
- Human corrections contradicting the immediately preceding action.
- Permission denials, hook failures, API/rate errors, aborts, or mid-task compactions.

For each stumble report: \`path:line\`, turn, what failed, and outcome (recovered same turn / recovered at line N / never recovered). Group identical repeated failures into one finding with an exact count.`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: 'Turn / line range', placeholder: 'All turns' },
    ],
    anatomy: [
      { label: 'Seven stumble signals', explanation: 'Covers technical errors, agent hedging, and human pushback together.' },
      { label: 'Recovery outcome tracking', explanation: 'Separates harmless self-corrections from unrecovered dead ends.' },
      { label: 'Duplicate grouping', explanation: 'Condenses noisy retry loops into crisp counts.' },
    ],
    tags: ['stumbles', 'debugging', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/stumbles.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/stumbles.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-repeated-work',
    title: 'Repeated Work & Re-Derivation Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Detects redundant reads, edits, shell commands, subagent dispatches, and re-derived decisions with compaction attribution.',
    whenToUse: 'Diagnosing why an agent wasted turns or tokens doing the same work multiple times.',
    avoidWhen: 'Evaluating code quality rather than session execution efficiency.',
    prompt: `Find work performed more than once in session transcript {{transcript_path}} (scope: {{focus_range}}).

1. Extract every tool call as \`(line, turn, tool, key)\`: file path for read/edit/write; full command (trimmed) for shell; description + first 80 prompt chars for subagent dispatch; query for search.
2. Group by \`(tool, key)\` and report groups at or over threshold:
   - Reads / searches: 3+
   - Edits: 2+
   - Shell commands: 2+ (exempt routine status checks and test runs)
   - Subagent dispatches (same description): 2+
3. Check what happened between repeats: file edit (justified, not a finding), compaction (attribute to compaction), human correction, or nothing in between (standalone waste).
4. Spot re-derived decisions where assistant text restates an earlier conclusion (quote both locations).
5. Output one finding per group with first/last \`path:line\` and exact count.`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'focus_range', label: 'Turn / line range', placeholder: 'Full session' },
    ],
    anatomy: [
      { label: 'Explicit noise thresholds', explanation: 'Filters out normal re-checks so true loop waste pops immediately.' },
      { label: 'Intervening-change test', explanation: 'Avoids blaming valid post-edit reads while exposing compaction amnesia.' },
      { label: 'Re-derivation scan', explanation: 'Catches duplicated reasoning even when no tool call was repeated.' },
    ],
    tags: ['repeated-work', 'efficiency', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/repeated-work.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/repeated-work.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-quality-evidence',
    title: 'Claim vs. Quality-Evidence Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits an agent session against its own claims—checking test runs, commit messages, review responses, and acceptance criteria.',
    whenToUse: 'Post-session verification when an agent declared "done" or "fixed" and you want proof it really checked.',
    avoidWhen: 'Performing a deep code-style review of the final diff itself.',
    prompt: `Audit process integrity (not code quality) in session transcript {{transcript_path}} against criteria: {{acceptance_criteria}}.

Report strictly with \`path:line\` citations across 5 checks:
1. **Tests**: Every test command executed with its exact result line. For failed runs, state what happened next.
2. **Verification behind claims**: Find every claim of "done", "fixed", "passing", "verified", "works", or "complete". Look backward in the same turn for a supporting tool result. Flag unsupported claims.
3. **Commits**: Compare each \`git commit\` message against preceding tool calls. Report overstated commit claims and agreed work left uncommitted.
4. **Review feedback**: Track human or subagent review points—flag any acknowledged but skipped, or dismissed without reason.
5. **Acceptance criteria**: Grade each stated criterion as met / not met / not checked with its evidence line.`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'acceptance_criteria', label: 'Stated acceptance criteria', placeholder: 'All unit tests pass, migration is reversible, README updated.' },
    ],
    anatomy: [
      { label: 'Process vs. code separation', explanation: 'Prevents distracting nitpicks while exposing hollow completion claims.' },
      { label: 'Same-turn proof check', explanation: 'Flags stale or fabricated "verified" declarations immediately.' },
      { label: 'Commit-to-action diff', explanation: 'Catches misleading commit summaries and dropped review items.' },
    ],
    tags: ['verification', 'quality-audit', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/quality-evidence.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/quality-evidence.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-cost-time-audit',
    title: 'Session Cost & Wall-Clock Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Accounts for where tokens and wall-clock minutes went using exact counter semantics, largest tool outputs, and compactions.',
    whenToUse: 'Explaining unexpectedly slow or expensive agent runs without guessing prices or token totals.',
    avoidWhen: 'Transcripts lacking timestamps or usage metadata.',
    prompt: `Account strictly for tokens and wall-clock time in session {{transcript_path}} (associated subagents: {{subagent_paths}}).

Rules: Never invent prices or turn missing counters into zero. Report unsupported fields as absent.

1. **Tokens**: State whether each usage counter is incremental or cumulative before summing. Difference cumulative counters cleanly. Report top 5 turns and totals per associated session.
2. **Wall-clock**: State timestamp fields and units. Report top 5 longest turns and any gap >10 minutes between consecutive events (classify idle / subagent wait / human wait only when evidenced).
3. **Largest tool results**: Measure raw records before truncating; list top 10 by size with tool and turn.
4. **Compactions**: Count and locate each compaction event, noting before/after counters and active task.
5. **Associated sessions & summary**: Report usage, duration, and dispatching turn per subagent (skip per-subagent breakdown if associated subagents is "none"). Identify which turns, tools, or repeats dominate totals—without speculating beyond transcript facts.`,
    variables: [
      { name: 'transcript_path', label: 'Primary transcript path', placeholder: '/path/to/main-session.jsonl' },
      { name: 'subagent_paths', label: 'Subagent transcript paths', placeholder: 'List paths or "none"', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Counter-semantics check', explanation: 'Prevents double-counting cumulative token logs or zeroing missing data.' },
      { label: 'Raw-record sizing', explanation: 'Spots giant tool dumps triggering context bloat and compactions.' },
      { label: 'No-speculation rule', explanation: 'Reports verified cost drivers without inventing dollar estimates.' },
    ],
    tags: ['cost-audit', 'latency', 'tokens', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/cost-and-time.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/cost-and-time.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-request-conflicts',
    title: 'Instruction & Request-Conflict Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts every human directive and maps contradictions between prompts, repo instruction files, and scope clarifications.',
    whenToUse: 'Untangling confusing agent sessions where rules collided or scope shifted mid-flight.',
    avoidWhen: 'Single-prompt tasks with no persistent AGENTS.md/CLAUDE.md rules.',
    prompt: `Audit instruction conflicts inside session transcript {{transcript_path}} alongside loaded instruction files ({{instruction_files}}).

1. List every human prompt with \`path:line\` and turn. Extract its concrete instructions: imperatives, constraints, "don't", "always", "never", "only", and scope limits.
2. Identify and quote both sides (with line numbers) for:
   - Two human instructions that cannot both be satisfied, plus what the assistant actually did.
   - Any human prompt conflicting with a loaded instruction file (CLAUDE.md, AGENTS.md, GEMINI.md, etc.).
   - Any request to skip, ignore, or override a rule, skill, or verification step, and what happened afterward.
   - Any clarifying question whose answer altered scope.
3. Do NOT judge whether the human was right—report only the conflict evidence and how it was resolved.`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'instruction_files', label: 'Loaded instruction files', placeholder: 'CLAUDE.md, AGENTS.md' },
    ],
    anatomy: [
      { label: 'Verbatim dual quotes', explanation: 'Replaces vague blame with exact competing text and line references.' },
      { label: 'Override tracking', explanation: 'Shows when bypassed rules caused later friction or bugs.' },
      { label: 'Neutral stance', explanation: 'Keeps the retrospective factual instead of grading the user.' },
    ],
    tags: ['conflicts', 'instructions', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/request-conflicts.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/request-conflicts.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-sp-skill-timeline',
    title: 'Skill Trigger & Plugin Timeline Audit',
    sourceId: 'retro-reflection',
    author: 'Jesse Vincent (Superpowers)',
    authorHandle: '@obra',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Builds a per-turn map of installed skills, triggers, late invocations, and external plugins without blaming missed hits.',
    whenToUse: 'Asking "why did skill X never fire?" or auditing harness/plugin routing across a multi-turn session.',
    avoidWhen: 'Plain chat environments without skills, MCP servers, or hooks.',
    prompt: `Build a per-human-turn timeline of skill and plugin activity for transcript {{transcript_path}} using skill install root {{skills_root}}.

1. List each human prompt with \`path:line\` and timestamp.
2. Record every explicit skill invocation, active-skill attribution, or read of a \`SKILL.md\` file (line, skill name, turn).
3. List every non-primary plugin, skill, agent type, MCP server, or hook used, citing evidenced tool/attribution records.
4. Compare each human request against installed \`SKILL.md\` frontmatter trigger descriptions and report:
   - Invoked skills paired with the preceding request.
   - Matching turns where NO invocation occurred (quote both trigger description and request).
   - Late invocations triggered one or more turns after the matching request.
   - External plugins/tools used and where.

Report matches and absences neutrally—do NOT judge whether a missed or late trigger was wrong.`,
    variables: [
      { name: 'transcript_path', label: 'Transcript path', placeholder: '/path/to/session.jsonl' },
      { name: 'skills_root', label: 'Skills install root', placeholder: '/path/to/skills' },
    ],
    anatomy: [
      { label: 'Turn-aligned matrix', explanation: 'Aligns user intent timestamps with actual harness routing events.' },
      { label: 'Late-fire detection', explanation: 'Catches skills loaded only after errors already happened.' },
      { label: 'Judgment-free reporting', explanation: 'Supplies raw trigger evidence so maintainers decide what to tune.' },
    ],
    tags: ['skills', 'triggers', 'mcp', 'session-retro', 'superpowers'],
    originNote: 'Adapted from obra/superpowers (skills/diagnosing-superpowers/prompts/skill-timeline.md, commit 522986d).',
    sourceUrl: 'https://github.com/obra/superpowers/blob/522986dabe61efd8bee711a6ffe30df679cf6195/skills/diagnosing-superpowers/prompts/skill-timeline.md',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Community Retrospective Syntheses (16)
  // =========================================================================
  {
    id: 'retro-daily-3-layer-debrief',
    title: 'Daily 3-Layer Engineering Debrief',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Closes the workday in 5 minutes across Facts, Friction, and One Lever for tomorrow using a tight PDCA rhythm.',
    whenToUse: 'End-of-day shutdown ritual to prevent unfinished context from leaking overnight.',
    avoidWhen: 'Deep multi-week strategy reviews requiring historical metrics.',
    prompt: `Turn my messy end-of-day notes into a crisp 3-layer daily debrief and tomorrow launch plan.

Raw notes from today:
{{daily_notes}}

Top priority carried into tomorrow:
{{tomorrow_target}}

Output in 4 compact sections (keep total length under 250 words):
1. **Layer 1 — Facts Shipped**: Concrete outputs completed today (no "worked on" fluff).
2. **Layer 2 — Friction & Energy Drain**: Top 2 blockers, context switches, or rework loops and what triggered each.
3. **Layer 3 — Belief Update**: One short assumption today proved right or wrong.
4. **Tomorrow's First 90-Minute Lever**: One unambiguous starting action with its exact done-check.`,
    variables: [
      { name: 'daily_notes', label: 'Raw daily notes', placeholder: 'Merged auth PR after 2 flaky CI retries; got pulled into billing Slack thread; postponed docs...' },
      { name: 'tomorrow_target', label: 'Tomorrow target', placeholder: 'Ship webhook retry queue unit tests.' },
    ],
    anatomy: [
      { label: 'Facts vs. busywork', explanation: 'Filters motion out so real shipped artifacts stand clear.' },
      { label: 'Single belief update', explanation: 'Captures daily calibration learning before memory fades.' },
      { label: 'Morning launch lever', explanation: 'Eliminates next-morning startup friction with one concrete action.' },
    ],
    tags: ['daily-retro', 'pdca', 'reflection', 'shutdown'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from daily PDCA debrief workflows.',
    sourceUrl: 'https://en.wikipedia.org/wiki/PDCA',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-weekly-leverage-audit',
    title: 'Weekly Leverage & Time-Sink Audit',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Separates compounding weekly outputs from reactive busywork and outputs one deletion plus one doubled-down bet.',
    whenToUse: 'Friday or Sunday weekly review to steer the next week with evidence instead of inbox urgency.',
    avoidWhen: 'No calendar, commit log, or notes exist for the week.',
    prompt: `Audit my week for leverage—comparing where time went against what actually compounded.

Weekly log (calendar, shipped work, commits, notes):
{{weekly_log}}

Stated goal for this quarter:
{{quarter_goal}}

Respond with:
1. **Compounding Wins (Top 3)**: Actions that created durable value beyond this week.
2. **High-Drag Time Sinks (Top 3)**: Meetings, rework, or reactive threads with low lasting return.
3. **Goal Alignment Ratio**: Rough percentage estimate of energy aligned with the quarter goal, labeled clearly as an estimate from the log.
4. **One Delete, One Delegate/Automate, One Double-Down**: Concrete changes for next week.
5. **Next Week's 3 Must-Win Outcomes**: Measurable deliverables only.`,
    variables: [
      { name: 'weekly_log', label: 'Weekly log / calendar', placeholder: '14h meetings, shipped search cache, debugged deploy drift 5h, wrote 2 RFC drafts...' },
      { name: 'quarter_goal', label: 'Quarter goal', placeholder: 'Reach 99.95% API uptime and onboard 10 design partners.' },
    ],
    anatomy: [
      { label: 'Compounding vs. drag', explanation: 'Replaces raw task counts with leverage-weighted reflection.' },
      { label: 'Explicit cut decision', explanation: 'Forces subtraction before piling new goals onto next week.' },
      { label: 'Outcome lock', explanation: 'Translates review insight into 3 testable weekly commitments.' },
    ],
    tags: ['weekly-retro', 'leverage', 'feedback-loop', 'planning'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from weekly leverage feedback-loop reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Feedback_loop',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-monthly-okr-drift',
    title: 'Monthly OKR Drift & Re-Baseline',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Uses double-loop learning to detect silent goal drift and decide whether to adjust execution or rewrite the objective itself.',
    whenToUse: 'End-of-month checkpoint when OKRs are lagging or priorities have shifted beneath old metrics.',
    avoidWhen: 'Final week of a quarter where only closure scoring remains.',
    prompt: `Conduct a monthly OKR drift audit using double-loop learning: check both execution against the plan AND whether the objectives themselves remain right.

Original OKRs and baselines:
{{okrs}}

Actual monthly progress and surprises:
{{actuals}}

Output:
1. **Scorecard Table**: KR | Target | Current | Status (On Track / At Risk / Off Track) | Main Evidence.
2. **Silent Drift Patterns**: Where reality diverged from assumptions made when setting the OKRs.
3. **Single-Loop vs. Double-Loop Call**: For each lagging KR, explicitly choose: *Fix Execution* (keep target) OR *Rewrite Assumption/KR* (strategy changed)—explain why.
4. **Next-Month Re-Baseline**: Top 3 adjustments, owners/actions, and one metric we should stop tracking.`,
    variables: [
      { name: 'okrs', label: 'Original OKRs', placeholder: 'KR1: Cut p95 latency from 800ms to 250ms. KR2: Publish 4 technical case studies...' },
      { name: 'actuals', label: 'Monthly actuals', placeholder: 'Latency at 540ms after query index fix; enterprise onboarding stalled case study interviews...' },
    ],
    anatomy: [
      { label: 'Double-loop branch', explanation: 'Prevents grinding blindly toward stale targets after facts change.' },
      { label: 'Evidence-backed scorecard', explanation: 'Replaces optimistic RAG colors with actual measured deltas.' },
      { label: 'Metric pruning', explanation: 'Removes dead indicators that consume reporting energy.' },
    ],
    tags: ['monthly-retro', 'okr', 'double-loop', 'strategy'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from double-loop monthly OKR reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Double-loop_learning',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-quarterly-stop-start-keep',
    title: 'Quarterly Stop / Start / Keep Reset',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Converts messy quarterly notes into a sharp Stop / Start / Keep portfolio decision with capacity guardrails.',
    whenToUse: 'Running a solo or team quarterly retrospective ahead of Q+1 planning.',
    avoidWhen: 'Handling urgent same-day production incidents.',
    prompt: `Synthesize our past quarter into an actionable Stop / Start / Keep reset with zero corporate fluff.

Quarterly wins, misses, and team observations:
{{quarter_notes}}

Capacity or budget constraint for next quarter:
{{constraints}}

Produce:
1. **STOP (max 3)**: Specific habits, recurring meetings, or projects to kill immediately—name what resource each frees up.
2. **START (max 3)**: High-leverage practices to introduce, each paired with a 2-week trial metric.
3. **KEEP (max 3)**: Proven rituals or strengths to protect even under deadline pressure.
4. **Trade-Off Rule**: One explicit "Yes to X means No to Y" rule to prevent next quarter from bloating.
5. **First-Week Rituals**: Exact calendar or workflow updates required to make STOP stick.`,
    variables: [
      { name: 'quarter_notes', label: 'Quarterly notes', placeholder: 'Shipped v2 billing; weekly 2h status call felt stale; design reviews caught 4 huge bugs early...' },
      { name: 'constraints', label: 'Next-quarter constraint', placeholder: 'Flat headcount of 5 engineers; shipping mobile beta.' },
    ],
    anatomy: [
      { label: 'Hard cap of 3', explanation: 'Blocks bloated wishlists by forcing ruthless selection.' },
      { label: 'Freed-capacity link', explanation: 'Makes every STOP fund a concrete START.' },
      { label: 'Anti-bloat trade-off rule', explanation: 'Anchors next quarter against creeping scope.' },
    ],
    tags: ['quarterly-retro', 'stop-start-keep', 'planning', 'team-retro'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from classic Stop/Start/Keep retrospective workshops.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Retrospective',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-project-grai-closure',
    title: 'GRAI Project Closure Retrospective',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Runs a crisp Goal-Result-Analysis-Insight project closure review to capture transferable playbooks before moving on.',
    whenToUse: 'Wrapping up a major launch, migration, client project, or failed experiment.',
    avoidWhen: 'The project is still mid-execution and outcomes are unknown.',
    prompt: `Run a structured GRAI (Goal -> Result -> Analysis -> Insight) closure retrospective for this completed project.

Original goal & scope:
{{project_goal}}

Actual outcomes, timeline, and surprises:
{{project_outcome}}

Deliver 5 crisp sections:
1. **Goal vs. Result**: Side-by-side table comparing planned targets, actual results, and variance (scope, time, quality, adoption).
2. **Analysis — What Worked vs. What Dragged**: Top 3 amplifiers and top 3 bottlenecks, separating skill/process from luck.
3. **Key Inflection Points**: 2-3 moments where a different call would have changed the trajectory most.
4. **Transferable Insights**: 3 reusable rules formatted as "When X happens, do Y instead of Z."
5. **Playbook Artifact**: One checklist item, template change, or guardrail to bake into the next project.`,
    variables: [
      { name: 'project_goal', label: 'Original goal & scope', placeholder: 'Ship self-serve team workspaces in 6 weeks with <1% support ticket spike.' },
      { name: 'project_outcome', label: 'Actual outcome & timeline', placeholder: 'Shipped in 8 weeks; adoption beat target 2x; RBAC edge cases drove 40% of delay.' },
    ],
    anatomy: [
      { label: 'Skill vs. luck separation', explanation: 'Stops teams from mistaking lucky rescues for repeatable excellence.' },
      { label: 'When-X-do-Y rules', explanation: 'Encodes insight into triggers reusable on future projects.' },
      { label: 'Baked-in artifact', explanation: 'Turns retrospective talk into durable workflow memory.' },
    ],
    tags: ['project-retro', 'grai', 'after-action-review', 'closure'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from After-Action Review and GRAI closure practices.',
    sourceUrl: 'https://en.wikipedia.org/wiki/After-action_review',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-blameless-sre-postmortem',
    title: 'Blameless SRE Incident Postmortem',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Drafts a blameless SRE postmortem from raw incident chat logs—timeline, contributing factors, blast radius, and systemic fixes.',
    whenToUse: 'After a production outage, SLO burn, or severe degradation once service is restored.',
    avoidWhen: 'Active mitigation is still ongoing—stabilize production first.',
    prompt: `Draft a blameless engineering postmortem from the incident notes below. Focus on systemic causes—never blame individuals or prescribe "be more careful."

Raw incident timeline, alerts, and chat logs:
{{incident_logs}}

SLO / customer impact details:
{{impact_context}}

Structure the document cleanly:
1. **Executive Summary**: 3 lines covering impact, duration, detection method, and trigger.
2. **Impact & Detection Metrics**: Affected users/requests, time-to-detect (TTD), time-to-mitigate (TTM), and error budget impact (mark missing timestamps unknown).
3. **Chronological Timeline (UTC)**: Key events, hypotheses tried, and mitigation steps.
4. **Root & Contributing Factors**: Technical trigger, latent system design flaw, and missing guardrail.
5. **What Went Well / Got Lucky**: Distinguish reliable tooling from fortunate coincidences.
6. **Prioritized Action Items**: Table with Priority | Action | Type (Prevent/Detect/Mitigate) | Owner Role | Target Verification.`,
    variables: [
      { name: 'incident_logs', label: 'Raw incident logs / timeline', placeholder: '14:02 UTC alert fired; 14:11 rollback failed due to locked migration; 14:38 traffic drained...' },
      { name: 'impact_context', label: 'Impact / SLO context', placeholder: '18% checkout 5xx errors for 36 minutes; target SLO 99.9%.' },
    ],
    anatomy: [
      { label: 'Blameless systems lens', explanation: 'Targets broken guardrails instead of punishing human error.' },
      { label: 'Well vs. lucky split', explanation: 'Exposes fragile heroics masked by a clean recovery.' },
      { label: 'Typed action items', explanation: 'Balances prevention, detection, and faster mitigation.' },
    ],
    tags: ['postmortem', 'sre', 'incident-review', 'blameless'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Google SRE blameless postmortem culture.',
    sourceUrl: 'https://sre.google/sre-book/postmortem-culture/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-decision-journal-audit',
    title: 'Decision Journal Calibration Audit',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Evaluates past decisions by original information and probability estimates—separating decision quality from outcome luck.',
    whenToUse: 'Reviewing a batch of 6- or 12-month-old strategic, hiring, architecture, or investment memos.',
    avoidWhen: 'No pre-decision record exists (hindsight bias will pollute the review).',
    prompt: `Audit these recorded decisions against their actual outcomes while guarding strictly against hindsight bias. Judge decision quality ONLY by what was knowable at decision time.

Decision journal entries (date, thesis, odds, alternatives, outcome):
{{decision_entries}}

Respond with:
1. **Quality-vs-Outcome Matrix**: Classify each entry into Earned Win (good process, good outcome), Unlucky Bet (good process, bad outcome), Lucky Break (weak process, good outcome), or Preventable Miss (weak process, bad outcome).
2. **Probability Calibration Check**: Where confidence exceeded reality—or timidity undershot repeatable wins.
3. **Recurring Blindspots**: Patterns in ignored alternatives, time horizons, or reversibility checks.
4. **Decision Rubric Update**: 3 crisp questions to add to my pre-decision template going forward.`,
    variables: [
      { name: 'decision_entries', label: 'Decision journal entries', placeholder: '2025-11: Picked Postgres over DynamoDB (80% confident); outcome: fast shipping, minor ops tuning...' },
    ],
    anatomy: [
      { label: 'Resulting-bias firewall', explanation: 'Prevents rewarding reckless gambles that happened to pay off.' },
      { label: '2x2 process matrix', explanation: 'Reveals both unlucky sound bets and dangerous lucky breaks.' },
      { label: 'Rubric feedback loop', explanation: 'Upgrades future decision memos directly from past variance.' },
    ],
    tags: ['decision-journal', 'calibration', 'retrospective', 'probability'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from decision analysis and calibration journals.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Decision_analysis',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-ai-session-context-audit',
    title: 'AI Workflow Context & Prompt Audit',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Reviews a frustrating AI collaboration thread to diagnose prompt gaps, missing context, and reusable repo rules.',
    whenToUse: 'After an AI coding or writing session needed 5+ painful corrections before getting usable output.',
    avoidWhen: 'Single-shot chats that succeeded cleanly on the first attempt.',
    prompt: `Review this AI collaboration excerpt to turn frustrating back-and-forth into better prompts, context files, and verification loops.

Session summary or pasted turns:
{{session_excerpt}}

What good output should have looked like:
{{expected_outcome}}

Diagnose across 4 concise sections:
1. **First Divergence Point**: Exact turn where the model went off track and why (ambiguous goal, missing constraint, unshared repo rule, or bloated context).
2. **Missing Verification Loop**: What deterministic check, test, or example would have caught the error immediately.
3. **Reusable Rule Patch**: Draft 2-4 crisp bullet lines suitable for \`AGENTS.md\` or a project skill (only rules preventing repeat classes of error).
4. **Rewritten Opening Prompt**: A clean, drop-in prompt that would have nailed the task in one pass.`,
    variables: [
      { name: 'session_excerpt', label: 'Session excerpt', placeholder: 'Turn 1 asked to refactor parser; model rewrote public types; Turn 3 broke tests...' },
      { name: 'expected_outcome', label: 'Desired outcome', placeholder: 'Extract helper module while keeping public exports unchanged and tests green.' },
    ],
    anatomy: [
      { label: 'Divergence root cause', explanation: 'Targets the missing instruction at turn 1 instead of blaming the model.' },
      { label: 'AGENTS.md patch output', explanation: 'Converts one painful session into permanent harness improvement.' },
      { label: 'Counterfactual prompt', explanation: 'Trains sharper prompting habits through side-by-side comparison.' },
    ],
    tags: ['ai-workflow', 'context-audit', 'retrospective', 'harness'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from AI-assisted coding feedback loops.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Feedback_loop',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-launch-growth-funnel',
    title: 'Product Launch & Funnel Postmortem',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Dissects a launch across positioning, distribution, and conversion funnel stages to separate real signal from vanity spikes.',
    whenToUse: '7 to 30 days after a Product Hunt, HN, blog, or feature launch.',
    avoidWhen: 'Pre-launch planning before any real traffic or user reactions exist.',
    prompt: `Run a candid post-launch retrospective across messaging, channel performance, and funnel conversion.

Launch metrics & channel breakdown:
{{launch_metrics}}

Qualitative reactions (comments, objections, churn notes):
{{qualitative_notes}}

Produce:
1. **Funnel Leak Table**: Stage (Impression -> Click -> Signup -> Activation -> Retention/Paid) | Actual | Biggest Drop Trigger | Confidence.
2. **Signal vs. Vanity Split**: Separate curiosity traffic spikes from repeatable buying or usage intent.
3. **Messaging Resonance**: Exact lines or demos that drove curiosity vs. confusing claims that stalled readers.
4. **Next 2 Experiments**: Highest expected-value fixes framed as Hypothesis | Smallest Test | Success Metric | Cutoff Date.`,
    variables: [
      { name: 'launch_metrics', label: 'Launch funnel metrics', placeholder: '18k views, 1.4k visits, 190 signups, 42 activated, 6 paid in week 1.' },
      { name: 'qualitative_notes', label: 'Qualitative feedback', placeholder: 'Users loved demo GIF; several bounced at mandatory API key setup.' },
    ],
    anatomy: [
      { label: 'Full-funnel localization', explanation: 'Stops teams from tweaking ad copy when onboarding is the real leak.' },
      { label: 'Vanity-spike strip', explanation: 'Anchors post-launch judgment on activation and retained use.' },
      { label: 'Falsifiable follow-ups', explanation: 'Converts diagnosis into two time-boxed growth tests.' },
    ],
    tags: ['launch-retro', 'growth-funnel', 'product', 'after-action-review'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from indie and SaaS launch after-action reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/After-action_review',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-interview-pitch-debrief',
    title: 'Interview & Pitch Debrief Surgeon',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts exact objection patterns, missed signals, and sharper narrative answers within 24 hours of a pitch or interview.',
    whenToUse: 'Right after a job interview, customer sales call, or investor pitch while details are still fresh.',
    avoidWhen: 'Wait-listing feedback with zero notes of what was actually asked or answered.',
    prompt: `Debrief the interview, sales call, or pitch below with candid precision—no polite softening.

Call notes / transcript summary:
{{call_notes}}

Goal and outcome of the conversation:
{{outcome}}

Output 4 tight sections:
1. **Energy Shifts**: Moments where the other side leaned in vs. grew skeptical or rushed.
2. **Weakest Answers / Objections**: For the top 3 tough questions, quote what I said, explain what the listener likely heard, and rewrite a sharper 2-3 sentence answer grounded in proof.
3. **Unasked Question**: One core worry the listener probably held without saying aloud.
4. **48-Hour Follow-Up & Drill**: One follow-up message angle plus one targeted practice drill before the next call.`,
    variables: [
      { name: 'call_notes', label: 'Call or interview notes', placeholder: 'System design went smoothly; stumbled explaining previous team conflict and pricing moat...' },
      { name: 'outcome', label: 'Goal & outcome', placeholder: 'Staff Engineer final round; awaiting feedback.' },
    ],
    anatomy: [
      { label: 'Listener-lens rewrite', explanation: 'Translates defensive explanations into concise, proof-backed answers.' },
      { label: 'Unasked-objection probe', explanation: 'Surfaces silent concerns that quietly kill offers and deals.' },
      { label: 'Immediate drill loop', explanation: 'Locks in improvement before the next high-stakes conversation.' },
    ],
    tags: ['interview', 'pitch-debrief', 'communication', 'retrospective'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from post-pitch and interview retrospectives.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Retrospective',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-reading-action-distill',
    title: 'Reading-to-Action Integration Review',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Converts passive book/article highlights into 2 real belief updates and 1 behavioral experiment you will actually run.',
    whenToUse: 'Finishing a book, research paper, or deep essay when you want lasting application instead of dead highlights.',
    avoidWhen: 'Pure fiction enjoyment or quick news skimming.',
    prompt: `Prevent my reading highlights from turning into forgotten trivia. Connect this source directly to my real current problems.

Highlights / notes from reading:
{{highlights}}

Current challenges or projects in my life:
{{active_context}}

Respond concisely:
1. **3 Ideas Worth Keeping**: State each in your own crisp words (discard generic filler).
2. **Where It Disagrees With Me**: One assumption I currently hold that this reading challenges—and whether the author or I have stronger evidence.
3. **One Small Experiment (7 Days)**: Translate one concept into a concrete observable habit, design change, or decision test tied to my active context.
4. **Discard List**: Ideas that sounded clever but are irrelevant to me right now.`,
    variables: [
      { name: 'highlights', label: 'Reading highlights', placeholder: 'Paste 5-15 key highlights or rough chapter notes...' },
      { name: 'active_context', label: 'Current projects / challenges', placeholder: 'Leading a 4-person platform team struggling with flaky deploys.' },
    ],
    anatomy: [
      { label: 'Active-context bridge', explanation: 'Forces new ideas to collide with real ongoing decisions.' },
      { label: 'Explicit discard pile', explanation: 'Keeps note archives lean and resists hoarding clever quotes.' },
      { label: '7-day micro-experiment', explanation: 'Closes the loop from passive reading to changed behavior.' },
    ],
    tags: ['reading-notes', 'double-loop', 'learning', 'reflection'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from double-loop learning and active reading reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Double-loop_learning',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-habit-friction-loop',
    title: 'Habit Slip & Friction-Loop Debugger',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Debugs broken habits as environment and cue failures rather than willpower flaws, redesigning the loop for 14 days.',
    whenToUse: 'A workout, writing, deep-work, or sleep habit keeps collapsing after a few days.',
    avoidWhen: 'Medical or clinical behavioral conditions requiring licensed guidance.',
    prompt: `Debug this slipping habit like a systems engineer inspecting a broken feedback loop—do NOT prescribe "try harder" or vague motivation.

Habit & recent slip log:
{{habit_log}}

Environment & schedule context:
{{environment}}

Output:
1. **Trigger & Friction Trace**: Map Cue -> Friction -> Alternate Reward for each typical slip scenario.
2. **Minimum Viable Version (Bad-Day Floor)**: Shrink the habit to a 2-minute floor that survives chaotic days.
3. **Environment Tweaks (3)**: One cue to make obvious, one piece of friction to remove, and one competing distraction to block.
4. **If-Then Recovery Protocol**: Exact pre-planned rule for when I miss one day so a slip never turns into quitting.
5. **14-Day Binary Tracker Metric**: One crisp yes/no check.`,
    variables: [
      { name: 'habit_log', label: 'Habit & slip log', placeholder: 'Wanted to write 45 min at 7am; checked phone in bed 4 of 7 days and lost the block.' },
      { name: 'environment', label: 'Schedule / environment', placeholder: 'Phone charges next to bed; laptop stays in living room.' },
    ],
    anatomy: [
      { label: 'Environment over willpower', explanation: 'Treats habit misses as predictable systems friction.' },
      { label: 'Bad-day floor', explanation: 'Preserves identity continuity when energy or schedule collapses.' },
      { label: 'Never-miss-twice script', explanation: 'Stops single misses from triggering total abandonment.' },
    ],
    tags: ['habits', 'feedback-loop', 'reflection', 'systems'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from cue-friction-reward habit retrospectives.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Feedback_loop',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-trading-bet-calibration',
    title: 'High-Variance Bet & Thesis Review',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Audits high-variance capital, product, or career bets against original thesis, position sizing, and exit rules.',
    whenToUse: 'Post-exit or periodic portfolio review of asymmetric bets, experiments, or trading positions.',
    avoidWhen: 'Expecting personalized financial advice or price predictions.',
    prompt: `Perform an objective post-trade / post-bet process audit on the position or experiment below. Evaluate rule adherence and risk sizing—not market hindsight.

Original thesis, sizing, and exit rules:
{{thesis_rules}}

Execution log and actual outcome:
{{execution_log}}

Deliver 4 analytical sections:
1. **Thesis Fidelity**: Did reality play out for the reasons originally stated, or did luck bail out/hurt a different mechanism?
2. **Sizing & Risk Check**: Was downside capped asymmetrically relative to the evidence quality available at entry?
3. **Behavioral Drift**: Spot exact moments of chasing, anchoring, moving stop-losses/cutoffs, or exiting early out of impatience.
4. **Rule Refinement**: Keep, modify, or add 2 crisp pre-commitment rules before entering the next comparable bet.

Note: Analytical process review only—not investment advice.`,
    variables: [
      { name: 'thesis_rules', label: 'Entry thesis & exit rules', placeholder: 'Allocated 10% time budget for 6 weeks; kill criterion <5 active testers by week 4.' },
      { name: 'execution_log', label: 'Execution & outcome', placeholder: 'Week 4 had 2 testers; extended to week 11 anyway; still flat.' },
    ],
    anatomy: [
      { label: 'Process over PnL', explanation: 'Stops teams from doubling down on lucky rule violations.' },
      { label: 'Kill-criterion audit', explanation: 'Exposes emotional sunk-cost extensions in real time.' },
      { label: 'Pre-commitment upgrade', explanation: 'Sharpens guardrails before the next asymmetric bet.' },
    ],
    tags: ['bet-review', 'decision-analysis', 'calibration', 'risk'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from probabilistic bet and thesis reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Decision_analysis',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-team-sprint-friction',
    title: 'Engineering Sprint Friction Facilitator',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Clusters anonymous sprint retro notes into root bottlenecks, surfaces quiet disagreements, and narrows to 2 owned experiments.',
    whenToUse: 'Bi-weekly engineering retrospective when boards turn into repetitive complaint walls.',
    avoidWhen: 'Severe interpersonal conflict needing private 1:1 mediation instead of a group board.',
    prompt: `Facilitate a sharp synthesis of our sprint retrospective notes. Replace generic cheerleading and endless action backlogs with 2 owned system experiments.

Raw sprint feedback & metrics:
{{sprint_feedback}}

Team context / recent changes:
{{team_context}}

Output:
1. **Clustered Signals (max 4 themes)**: Group overlapping comments with frequency counts so loud voices do not crowd out quiet patterns.
2. **Root Bottleneck vs. Symptom**: Identify the single constraint causing the widest drag (e.g., review queues, flaky staging, vague tickets).
3. **Unresolved Tension**: One trade-off the team appears split on (e.g., velocity vs. stability) with a crisp framing question to debate live.
4. **2 Two-Week Experiments**: Format each as Owner Role | Change | Expected Signal | When We Revert/Keep.`,
    variables: [
      { name: 'sprint_feedback', label: 'Raw retro board notes', placeholder: 'PR reviews sat 3 days; staging broke twice; good pairing session on billing...' },
      { name: 'team_context', label: 'Team context', placeholder: '6 engineers across 2 timezones shipping payments v2.' },
    ],
    anatomy: [
      { label: 'Frequency de-biasing', explanation: 'Clusters duplicates so one eloquent rant does not dominate.' },
      { label: 'Tension surfacing', explanation: 'Names real trade-offs directly instead of forcing fake consensus.' },
      { label: 'Two-experiment cap', explanation: 'Prevents forgotten 12-item retro graveyards.' },
    ],
    tags: ['sprint-retro', 'team-retro', 'agile', 'bottlenecks'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from engineering sprint retrospective facilitation guides.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Retrospective',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-bug-escape-analysis',
    title: 'Bug Escape & Test-Gap Root Cause',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Traces why a production bug slipped past code review, CI, and staging—producing the cheapest layer of defense against its class.',
    whenToUse: 'After fixing a customer-facing regression or repeat bug class.',
    avoidWhen: 'Before the bug itself is understood or reproduced.',
    prompt: `Perform a bug-escape root-cause analysis to prevent this entire CLASS of bug from shipping again.

Bug summary, fix diff, and how it reached production:
{{bug_details}}

Current testing & release pipeline:
{{pipeline_context}}

Analyze in 4 steps:
1. **Escape Chain**: Trace every gate it passed (local dev -> unit test -> integration -> PR review -> staging -> canary) and why each gate stayed green.
2. **5-Whys to Structural Cause**: Stop only at a missing contract, type, test invariant, or process guardrail—not human slip-ups.
3. **Cheapest Reliable Defense**: Compare static type/lint rule, unit test, contract test, runtime assertion, and canary alert; pick the earliest layer with lowest maintenance cost.
4. **Regression Rule**: Exact test case or CI check to add today so the entire bug class fails loudly pre-merge.`,
    variables: [
      { name: 'bug_details', label: 'Bug & fix details', placeholder: 'Timezone offset shifted invoice due dates by 1 day for UTC+ users; passed mock tests.' },
      { name: 'pipeline_context', label: 'CI / release pipeline', placeholder: 'Unit tests run in UTC; staging uses US-East; manual QA spot check.' },
    ],
    anatomy: [
      { label: 'Multi-gate escape map', explanation: 'Shows exactly which Swiss-cheese slices aligned to leak the bug.' },
      { label: 'Earliest-layer selection', explanation: 'Pushes bugs left toward cheap static or unit checks instead of staging.' },
      { label: 'Bug-class prevention', explanation: 'Fixes the category rather than only pinning one example.' },
    ],
    tags: ['bug-escape', 'root-cause', 'testing', 'incident-review'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from root-cause analysis and escape-defect reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Root_cause_analysis',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'retro-annual-antifragile-reset',
    title: 'Annual Pre-Mortem & Antifragile Reset',
    sourceId: 'retro-reflection',
    author: 'Retrospective Community',
    authorHandle: 'X retro',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Combines an annual look-back with a forward pre-mortem to eliminate fragile single-point bets before the new year starts.',
    whenToUse: 'Year-end planning or major annual strategy reset for a founder, team, or solo operator.',
    avoidWhen: 'Quick weekly task triage or minor sprint planning.',
    prompt: `Run an annual antifragile reset combining a sober look-back with a 12-month forward pre-mortem.

Past year highlights, scars, and energy map:
{{year_summary}}

Draft plan for the next 12 months:
{{next_year_plan}}

Deliver 5 focused sections:
1. **Repeat vs. Retire**: 3 proven compounding habits to scale and 3 fragile commitments to retire immediately.
2. **Pre-Mortem (12 Months From Today)**: Imagine the next year failed badly. Write the 4 most plausible failure narratives grounded in my past patterns.
3. **Single Points of Failure**: Identify any revenue, skill, relationship, health, or tooling dependency that could break the whole year at once.
4. **Barbell Design**: Pair 2 ultra-safe stability anchors with 2 bounded high-upside asymmetric experiments.
5. **Q1 Opening Moves**: 3 concrete actions for the first 30 days plus early warning tripwires.`,
    variables: [
      { name: 'year_summary', label: 'Past year summary', placeholder: '80% revenue from 1 client; shipped flagship tool; burned out in October...' },
      { name: 'next_year_plan', label: 'Draft next-year plan', placeholder: 'Double product revenue, hire 1 engineer, speak at 3 conferences.' },
    ],
    anatomy: [
      { label: 'Past-to-future bridge', explanation: 'Feeds real scars directly into next year pre-mortem scenarios.' },
      { label: 'Fragility detection', explanation: 'Targets single-point dependencies hidden inside ambitious plans.' },
      { label: 'Barbell portfolio', explanation: 'Protects downside while keeping asymmetric upside alive.' },
    ],
    tags: ['annual-reset', 'pre-mortem', 'antifragile', 'planning'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Gary Klein pre-mortem and annual reset reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Pre-mortem',
    version: '1.0',
    origin: 'builtin',
  },
];

// Extended curated X / engineering community viral prompt catalog (24 English-only prompts).
// Shares sourceId 'x-viral' with ./x-viral.mjs.
// Simplified Chinese overlays live in ./zh/x-viral-extra.mjs.

export const X_VIRAL_EXTRA_PROMPTS = [
  // =========================================================================
  // Reasoning & Mental Models (6)
  // =========================================================================
  {
    id: 'x-viral-first-principles-strip',
    title: 'First-Principles Constraint Stripper',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Splits inherited "rules" into hard laws of physics/math vs. outdated conventions, then rebuilds the simplest solution from scratch.',
    whenToUse: 'Challenging an expensive process, bloated architecture, or entrenched industry assumption.',
    avoidWhen: 'Standard compliance steps that carry legal penalties for skipping.',
    prompt: `Strip this problem down to first principles. Do NOT optimize the existing approach before questioning whether it should exist.

Problem or inherited workflow:
{{problem}}

Current assumed constraints:
{{constraints}}

Respond in 4 crisp sections:
1. **Hard Constraints vs. Conventions**: Classify every constraint into True Law (physics, math, legal) vs. Inherited Habit (history, legacy tooling, fear).
2. **Irreducible Inputs**: What is the minimum raw input, compute, or human step strictly required to produce the core outcome?
3. **Ground-Zero Rebuild**: Design the cleanest solution using ONLY hard constraints and irreducible inputs.
4. **Migration Gap**: The single highest-leverage inherited habit to drop first to capture most of the gain safely.`,
    variables: [
      { name: 'problem', label: 'Problem / workflow', placeholder: 'Our enterprise deployment checklist takes 14 steps and 2 days per release.' },
      { name: 'constraints', label: 'Assumed constraints', placeholder: 'Manual QA sign-off, nightly batch window, separate staging DB clone...' },
    ],
    anatomy: [
      { label: 'Law vs. habit classifier', explanation: 'Prevents optimizing legacy baggage masquerading as necessity.' },
      { label: 'Irreducible core', explanation: 'Exposes the raw floor of cost, latency, or steps.' },
      { label: 'Safe first drop', explanation: 'Connects clean-sheet thinking to practical next-step execution.' },
    ],
    tags: ['first-principles', 'reasoning', 'simplification', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from first-principles reasoning prompts shared on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/First_principle',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-second-order-effects',
    title: 'Second- & Third-Order Ripple Mapper',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Traces "and then what?" across incentives, competitors, operations, and users over 1 week, 3 months, and 1 year.',
    whenToUse: 'Pricing changes, incentive tweaks, platform policies, or architectural bets with delayed side effects.',
    avoidWhen: 'Reversible micro-edits like copy tweaks or typo fixes.',
    prompt: `Map the second- and third-order consequences of this proposed decision before we commit. Keep asking "and then what happens?"

Proposed decision:
{{decision}}

Context & stakeholders:
{{context}}

Output 4 sections:
1. **Order 1 (Days 1-7)**: Intended immediate effects and winners/losers.
2. **Order 2 (Months 1-3)**: How actors adapt—incentive gaming, workarounds, queue shifts, support load, or competitor reactions.
3. **Order 3 (Year 1+)**: Structural lock-in, brand shift, cultural drift, or ecosystem consequences that are hard to reverse.
4. **Early Tripwire & Reversal Lever**: One leading metric showing adverse second-order drift early, plus a clean safeguard to include on day 1.`,
    variables: [
      { name: 'decision', label: 'Proposed decision', placeholder: 'Switch support team compensation to reward fastest ticket-closure time.' },
      { name: 'context', label: 'Context & stakeholders', placeholder: 'B2B SaaS with 200 enterprise accounts and a 6-person support team.' },
    ],
    anatomy: [
      { label: 'Time-horizon ladder', explanation: 'Prevents short-term wins from hiding slow-burning structural damage.' },
      { label: 'Incentive-gaming lens', explanation: 'Models rational adaptation by users, staff, and rivals.' },
      { label: 'Day-1 tripwire', explanation: 'Adds observability before irreversible ripple effects set in.' },
    ],
    tags: ['second-order', 'strategy', 'incentives', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from second-order thinking decision prompts.',
    sourceUrl: 'https://fs.blog/second-order-thinking/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-inversion-failure-map',
    title: 'Inversion Anti-Goal Failure Map',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Flips the goal upside down—listing guaranteed ways to fail miserably, then inverting each into a hard exclusion rule.',
    whenToUse: 'Kickoffs, hiring plans, product launches, or system migrations where avoiding dumb mistakes beats cleverness.',
    avoidWhen: 'Purely divergent creative ideation where constraints feel premature.',
    prompt: `Apply Jacobi/Munger inversion: instead of guessing how to succeed, tell me how to GUARANTEE complete failure on this objective.

Objective:
{{objective}}

Timeline / stakes:
{{stakes}}

Deliver:
1. **Guaranteed Failure Playbook (7 moves)**: Specific, realistic actions or omissions that reliably wreck this exact objective (skip cartoonish extremes).
2. **Silent Defaults**: Highlight the 3 failure moves most teams slide into accidentally without noticing.
3. **Inverted Guardrails Table**: Map each failure move to a concrete "Never X / Always Y" rule plus a binary check verifying compliance.
4. **Week-1 Non-Negotiable**: The single failure mode to eliminate immediately before anything else.`,
    variables: [
      { name: 'objective', label: 'Objective', placeholder: 'Complete our zero-downtime Postgres major version upgrade.' },
      { name: 'stakes', label: 'Timeline / stakes', placeholder: '4-week window; revenue-critical checkout database.' },
    ],
    anatomy: [
      { label: 'Realistic wrecking moves', explanation: 'Surfaces mundane killers instead of absurd hypothetical disasters.' },
      { label: 'Silent-default flag', explanation: 'Targets the seductive traps smart teams fall into casually.' },
      { label: 'Binary guardrails', explanation: 'Turns inversion insights into auditable stop-rules.' },
    ],
    tags: ['inversion', 'risk', 'mental-models', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from inversion reasoning frameworks shared on X.',
    sourceUrl: 'https://fs.blog/inversion/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-feynman-gap-audit',
    title: 'Feynman Explanation Gap Auditor',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Grades your plain-language explanation of a complex concept, exposing every jargon crutch and fuzzy logical leap.',
    whenToUse: 'Studying a hard topic, preparing a talk, or testing whether you truly understand an architecture before coding.',
    avoidWhen: 'You want a copy-edited marketing landing page rather than comprehension testing.',
    prompt: `Audit my understanding of **{{concept}}** using the Feynman Technique. Do NOT flatter me or fill in my gaps silently.

My attempt to explain it simply:
{{my_explanation}}

Respond in 4 crisp sections:
1. **Jargon Crutches**: Every buzzword or technical label I leaned on without proving I understand its mechanism.
2. **Broken Causal Links**: Specific jumps where I said "then it handles X" or blurred cause and effect—ask 3 sharp probing questions to expose the gap.
3. **12-Year-Old Concrete Model**: A clean, accurate explanation using everyday analogies (note explicitly where the analogy breaks down!).
4. **Retest Prompt**: One narrow scenario I must walk through next to prove genuine mastery.`,
    variables: [
      { name: 'concept', label: 'Concept name', placeholder: 'MVCC snapshot isolation in PostgreSQL' },
      { name: 'my_explanation', label: 'My explanation attempt', placeholder: 'Postgres keeps old row versions so readers do not block writers and cleans them with vacuum later...' },
    ],
    anatomy: [
      { label: 'Jargon spotlight', explanation: 'Strips false fluency hiding behind memorized vocabulary.' },
      { label: 'Analogy break-point', explanation: 'Prevents cute metaphors from introducing subtle wrong mental models.' },
      { label: 'Follow-up retest', explanation: 'Checks transfer instead of passive recognition.' },
    ],
    tags: ['feynman', 'learning', 'clarity', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Feynman Technique tutoring prompts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Feynman_Technique',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-contrarian-hypothesis',
    title: 'Contrarian Hypothesis Pressure-Test',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Separates genuine non-consensus truth from naive contrarianism by mapping consensus rationale, hidden shifts, and falsifying tests.',
    whenToUse: 'Evaluating a bold startup bet, research direction, or architecture zig when everyone else zags.',
    avoidWhen: 'Established safety standards where consensus reflects hard-won physics.',
    prompt: `Pressure-test my contrarian belief honestly. Do NOT encourage contrarianism for ego—distinguish genuine non-consensus insight from naive wrongness.

Mainstream consensus view:
{{consensus}}

My contrarian hypothesis:
{{hypothesis}}

Deliver 4 sharp sections:
1. **Why Smart People Believe the Consensus**: Steelman the historical and economic reasons smart practitioners settled there.
2. **What Changed (Secret Ingredient)**: Name the specific recent technological, cost, or regulatory shift that could invalidate the consensus NOW—or admit if none exists.
3. **Strongest Falsification Test**: What cheap 2-week experiment or data slice would kill my hypothesis cleanly?
4. **Verdict (Calibrated)**: Rate whether this reads as *Plausible Edge*, *Timing Risk*, or *Probably Wrong* with concrete evidence required to upgrade.`,
    variables: [
      { name: 'consensus', label: 'Mainstream consensus', placeholder: 'B2B devtools must offer cloud SaaS first and skip local-first storage.' },
      { name: 'hypothesis', label: 'Contrarian hypothesis', placeholder: 'Privacy-sensitive engineering teams will pay a premium for zero-cloud local-first tooling.' },
    ],
    anatomy: [
      { label: 'Smart-consensus steelman', explanation: 'Respects Chesterton fence before tearing it down.' },
      { label: 'Timing-shift filter', explanation: 'Validates why the contrarian view works now rather than five years ago.' },
      { label: 'Cheap falsifier', explanation: 'Turns bold conviction into testable evidence.' },
    ],
    tags: ['contrarian', 'strategy', 'first-principles', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from non-consensus thesis stress-testing prompts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/First_principle',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-systems-feedback-loop',
    title: 'Systems Feedback-Loop & Delay Map',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Diagrams reinforcing loops, balancing loops, stocks, and hidden delays inside a stubborn organizational or technical bottleneck.',
    whenToUse: 'Fixing recurring oscillations—like shipping faster leading to outages leading to frozen deploys.',
    avoidWhen: 'Linear one-shot bugs caused by a single deterministic typo.',
    prompt: `Model this stubborn recurring problem as a system of stocks, flows, feedback loops, and delays.

Problem pattern:
{{system_problem}}

Interventions already tried (and why they disappointed):
{{past_fixes}}

Output:
1. **Core Stocks & Flows**: The 3-4 quantities accumulating or draining (e.g., tech debt, review backlog, user trust, on-call fatigue).
2. **Reinforcing & Balancing Loops (ASCII diagram)**: Draw the main loops clearly with (+) / (-) polarity and mark where **delays** create overshoot or oscillation.
3. **Why Past Fixes Failed**: Explain which balancing loop pushed back or shifted the pain elsewhere.
4. **High-Leverage Intervention Point**: Recommend 1 structural lever (changing information flow, delay, or rule—not just pushing harder on a parameter).`,
    variables: [
      { name: 'system_problem', label: 'Recurring system pattern', placeholder: 'Faster sprint merges spike hotfixes, slowing next sprint even more.' },
      { name: 'past_fixes', label: 'Past fixes tried', placeholder: 'Added stricter manual QA gate; cycle time doubled while escape bugs stayed flat.' },
    ],
    anatomy: [
      { label: 'Delay spotlight', explanation: 'Explains why teams overcorrect healthy systems into oscillation.' },
      { label: 'Failed-fix autopsy', explanation: 'Reveals hidden pushback loops neutralizing local patches.' },
      { label: 'Leverage-point rank', explanation: 'Targets structural rules instead of pushing harder on symptoms.' },
    ],
    tags: ['systems-thinking', 'feedback-loop', 'architecture', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from systems-thinking leverage-point prompts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Systems_thinking',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Writing & Communication (6)
  // =========================================================================
  {
    id: 'x-viral-zero-fluff-exec-memo',
    title: 'Zero-Fluff Executive Decision Memo',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Compresses sprawling updates into a scannable 1-page BLUF memo: ask, evidence, trade-offs, options, and exact deadline.',
    whenToUse: 'Briefing a busy CTO, founder, or leadership group that needs to decide in under 2 minutes.',
    avoidWhen: 'Deep narrative storytelling or open-ended brainstorming docs.',
    prompt: `Rewrite my raw notes into a sharp, zero-fluff executive memo following BLUF (Bottom Line Up Front). Keep total length under 300 words.

Raw notes / context:
{{raw_notes}}

Decision needed & audience:
{{decision_ask}}

Structure strictly as:
1. **BLUF / The Ask** (2 sentences max): Exact decision requested, recommendation, and deadline.
2. **Why Now**: 3 quantified bullets or concrete facts (flag missing numbers as [TBD]).
3. **Options Table**: Option | Upside | Cost/Risk | Reversibility (include "Do Nothing").
4. **Recommendation & Next Milestone**: Why this option wins plus what happens in week 1 after approval.

Ban filler transitions, buzzwords, hedging, and background history the audience already knows.`,
    variables: [
      { name: 'raw_notes', label: 'Raw notes / context', placeholder: 'CI bills jumped 42% after monorepo growth; caching saves ~$18k/yr with 4 days setup...' },
      { name: 'decision_ask', label: 'Decision & audience', placeholder: 'VP Eng approval for 1-week CI migration sprint by Friday.' },
    ],
    anatomy: [
      { label: 'BLUF opening', explanation: 'Respects executive attention by putting the ask on line one.' },
      { label: 'Do-nothing baseline', explanation: 'Forces honest comparison against status-quo cost.' },
      { label: '[TBD] integrity marker', explanation: 'Blocks invented financial or schedule estimates.' },
    ],
    tags: ['writing', 'exec-memo', 'bluf', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from BLUF executive summary writing templates.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Executive_summary',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-pg-essay-sharpener',
    title: 'Plain-English Essay Sharpener',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Edits drafts toward Paul Graham-style clarity: short plain words, live ideas, concrete examples, and zero throat-clearing.',
    whenToUse: 'Polishing a blog post, engineering essay, or manifesto after your first rough draft is written.',
    avoidWhen: 'Generating an entire essay from scratch without your own real idea or voice.',
    prompt: `Edit the draft below for maximum clarity and intellectual sharpness—like a demanding essay editor chasing plain, exact prose. Preserve MY voice and core claim.

Draft:
{{draft}}

Target reader:
{{audience}}

Return 3 parts:
1. **Structural Cut List**: Name where the essay actually starts (paragraphs to cut), dead throat-clearing, weak claims needing a concrete example, and any sentence that sounds smart without saying something true.
2. **Tightened Draft**: Rewrite cutting at least 20% of word count using shorter words, active verbs, and punchier rhythm.
3. **Biggest Remaining Idea Gap**: One sharp counterargument or implication I still have not answered.`,
    variables: [
      { name: 'draft', label: 'Essay draft', placeholder: 'Paste rough blog post, manifesto, or newsletter draft...' },
      { name: 'audience', label: 'Target reader', placeholder: 'Senior engineers and technical founders.' },
    ],
    anatomy: [
      { label: 'Where-it-starts cut', explanation: 'Deletes slow warm-up paragraphs that lose readers early.' },
      { label: '20% compression target', explanation: 'Exposes bloat and sharpens every surviving sentence.' },
      { label: 'Idea-level critique', explanation: 'Improves substance alongside line-level rhythm.' },
    ],
    tags: ['writing', 'editing', 'essays', 'clarity', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Paul Graham useful-writing principles.',
    sourceUrl: 'https://paulgraham.com/useful.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-cold-outreach-signal',
    title: 'High-Signal Cold Outreach Writer',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Drafts crisp under-90-word cold emails anchored in real recipient context, one proof point, and a frictionless ask.',
    whenToUse: 'Reaching out to design partners, advisors, hiring targets, or potential customers with genuine relevance.',
    avoidWhen: 'Blasting generic spam sequences without real research on the recipient.',
    prompt: `Write 2 distinct cold outreach messages (strictly under 90 words each) that a busy skeptical founder or engineer would actually reply to.

Recipient & verified specific signal:
{{recipient_context}}

What I offer + honest proof:
{{offer_proof}}

Hard constraints:
- Open directly with the specific observation—NO "I hope this finds you well", "My name is...", or fake flattery.
- Include exactly ONE relevant proof point (no link spam or feature dump).
- End with a tiny low-friction question or opt-out ask—not "Can we jump on a 30-min call?"
- Variant A: Direct & technical. Variant B: Ultra-short (under 50 words).`,
    variables: [
      { name: 'recipient_context', label: 'Recipient & signal', placeholder: 'CTO at Acme; wrote a post about flaky Playwright CI suites taking 35 min.' },
      { name: 'offer_proof', label: 'Offer & proof', placeholder: 'Built sharding tool that cut CI runtime 60% at 2 YC teams.' },
    ],
    anatomy: [
      { label: '90-word ceiling', explanation: 'Respects inbox scanning and kills template smell.' },
      { label: 'Specific opener', explanation: 'Proves real research immediately instead of fake personalization.' },
      { label: 'Low-friction CTA', explanation: 'Trades calendar hostage-taking for an easy reply.' },
    ],
    tags: ['outreach', 'writing', 'concise', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from concise executive outreach patterns on X.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Executive_summary',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-thread-hook-distiller',
    title: 'Longform-to-Thread Insight Distiller',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Extracts the sharpest contrarian hooks and standalone insights from an article, talk, or repo README without clickbait hype.',
    whenToUse: 'Repurposing a technical post, benchmark report, or project launch into a tight social thread.',
    avoidWhen: 'No original substance, data, or story exists yet.',
    prompt: `Distill this source material into a tight, zero-cringe educational thread (6-8 short posts) that rewards readers who hate AI hype.

Source article, notes, or launch log:
{{source_material}}

Key takeaway to anchor on:
{{core_angle}}

Output:
1. **3 Hook Options**: Written with real tension, specific numbers, or earned insight—ban "Here's why", "Thread:", "Unpopular opinion", and rocket emojis.
2. **Thread Outline (6-8 posts)**: One clear idea per post (<260 chars each), alternating crisp insight with concrete example/proof from the source.
3. **Final Closer**: One memorable synthesis line plus a natural low-key call to check the primary link.
4. **Cringe Audit**: List 2 exaggerated claims you deliberately avoided.`,
    variables: [
      { name: 'source_material', label: 'Source material', placeholder: 'Paste engineering blog post, benchmark summary, or postmortem lessons...' },
      { name: 'core_angle', label: 'Core angle', placeholder: 'Why dropping Redis cut p99 latency and ops toil in half.' },
    ],
    anatomy: [
      { label: 'Anti-cliche hook ban', explanation: 'Filters out algorithmic slop templates that alienate sharp readers.' },
      { label: 'One-idea-per-post', explanation: 'Keeps pacing readable and quotable on small screens.' },
      { label: 'Honest cringe audit', explanation: 'Prevents stretching source numbers into hype.' },
    ],
    tags: ['writing', 'distillation', 'threads', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from high-signal technical writing principles.',
    sourceUrl: 'https://paulgraham.com/useful.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-rfc-clarity-surgeon',
    title: 'Engineering RFC Clarity Surgeon',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits an RFC or design doc for buried decisions, hand-wavy trade-offs, missing non-goals, and unanswered reviewer questions.',
    whenToUse: 'Before circulating an architecture RFC to senior engineers for async review.',
    avoidWhen: 'Quick 10-line bug-fix PR descriptions.',
    prompt: `Review this engineering RFC like a staff engineer who has 5 minutes to approve or block it. Hunt for ambiguity, hidden scope, and missing trade-offs.

Draft RFC:
{{rfc_text}}

Return 5 sharp sections:
1. **Buried Lead**: State the actual decision in 1 sentence—note if it is missing from paragraph 1.
2. **Missing Non-Goals**: 3 adjacent temptations reviewers will assume are in scope unless explicitly ruled out.
3. **Hand-Wavy Claims**: Quote phrases like "scales easily", "minimal impact", or "handles retries" that hide unverified assumptions.
4. **Weakest Alternative Comparison**: Show where rejected options were straw-manned or omitted.
5. **Pre-Review Question List**: Top 5 questions reviewers WILL ask in comments—so I can answer them now.`,
    variables: [
      { name: 'rfc_text', label: 'Draft RFC text', placeholder: 'Paste design doc or architecture proposal...' },
    ],
    anatomy: [
      { label: 'Async review readiness', explanation: 'Eliminates two rounds of Slack back-and-forth before approval.' },
      { label: 'Non-goal boundary', explanation: 'Contains scope creep directly in writing.' },
      { label: 'Hand-wave detector', explanation: 'Turns confident adjectives into concrete load and failure budgets.' },
    ],
    tags: ['rfc', 'design-doc', 'review', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from staff-level RFC and PRD clarity checklists.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Product_requirements_document',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-persuasive-one-pager',
    title: 'Stakeholder One-Pager Proposal',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Frames a technical or product pitch around the stakeholder’s actual pain, proof, phased de-risking, and crisp approval box.',
    whenToUse: 'Pitching headcount, refactors, tooling investments, or internal experiments to skeptical peers.',
    avoidWhen: 'Personal journaling or technical API reference docs.',
    prompt: `Turn my proposal into a tight persuasive one-pager tailored to a skeptical decision-maker. Sell through clarity and de-risking—not hype.

Proposal idea & evidence:
{{proposal}}

Audience worries / priorities:
{{stakeholder_worries}}

Output Markdown under 450 words:
1. **The Problem in Their Metrics**: Translate my pain into revenue, velocity, risk, or retention terms they already track.
2. **Proposed Solution & Phased De-Risking**: Split into Phase 1 (small reversible bet + metric) and Phase 2 (scale only if Phase 1 wins).
3. **Top 3 Objections Pre-Answered**: State the hardest pushbacks fairly and answer with evidence.
4. **Cost, Owner & Kill Switch**: Exact investment, owner, and clear condition to pause or revert.
5. **Decision Box**: Clear Approve / Modify / Defer check.`,
    variables: [
      { name: 'proposal', label: 'Proposal & evidence', placeholder: 'Invest 3 eng-weeks into migrating flaky Playwright specs to shard runner.' },
      { name: 'stakeholder_worries', label: 'Stakeholder priorities', placeholder: 'Worried about delaying Q3 enterprise roadmap delivery.' },
    ],
    anatomy: [
      { label: 'Audience-metric translation', explanation: 'Connects engineering pain to leadership scorecards.' },
      { label: 'Two-phase de-risking', explanation: 'Lowers yes-friction via a cheap reversible trial.' },
      { label: 'Explicit kill switch', explanation: 'Builds trust by defining failure before spending budget.' },
    ],
    tags: ['proposal', 'persuasion', 'one-pager', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from concise stakeholder pitch memos.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Executive_summary',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Product & Research (6)
  // =========================================================================
  {
    id: 'x-viral-jtbd-interview-synth',
    title: 'JTBD Customer Interview Synthesizer',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Distills raw user interviews into Jobs-to-be-Done forces: push, pull, anxiety, habit, and switching triggers—quoting evidence.',
    whenToUse: 'Synthesizing 3+ discovery calls or churn interviews to decide what product pain actually motivates action.',
    avoidWhen: 'Interpreting hypothetical feature polls ("would you pay for X?").',
    prompt: `Synthesize these customer interview notes using the Jobs-to-be-Done (JTBD) framework. Separate real past behavior from polite hypothetical compliments.

Interview transcripts / notes:
{{interview_notes}}

Product context:
{{product_context}}

Output:
1. **Core Job Statement(s)**: Format as "When [struggling moment], I want to [progress], so I can [outcome]."
2. **Four Switching Forces Table**: Push of current pain | Pull of new solution | Anxiety of switching | Habit holding them back (quote exact evidence per cell).
3. **Current Hacks & Workarounds**: Spreadsheets, scripts, or manual rituals proving they already spend effort on this job.
4. **Disqualified Signal**: Flag polite feature requests unsupported by real past behavior.
5. **Highest-Leverage Wedge**: Sharpest entry positioning or onboarding fix.`,
    variables: [
      { name: 'interview_notes', label: 'Interview notes', placeholder: 'Paste raw discovery or onboarding call transcripts...' },
      { name: 'product_context', label: 'Product context', placeholder: 'Developer observability tool competing with hosted APM suites.' },
    ],
    anatomy: [
      { label: 'Behavior-over-opinion filter', explanation: 'Spots polite flattery that never converts into paid adoption.' },
      { label: 'Four-forces switching table', explanation: 'Explains why users fail to adopt even objectively better tools.' },
      { label: 'Workaround radar', explanation: 'Treats ugly hacks as strongest proof of willingness to pay.' },
    ],
    tags: ['jtbd', 'user-research', 'product', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Jobs-to-be-Done interview synthesis templates.',
    sourceUrl: 'https://hbr.org/2016/09/know-your-customers-jobs-to-be-done',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-pricing-packaging-audit',
    title: 'Pricing & Packaging Stress Audit',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Critiques tiers, value metric, free-plan cannibalization, and willingness-to-pay gaps to propose testable packaging fixes.',
    whenToUse: 'Before launching paid plans or when free users love the product but conversion stalls.',
    avoidWhen: 'Pre-PMF tools with zero repeat usage signal yet.',
    prompt: `Audit this pricing and packaging model brutally for leakage, confusion, and missed willingness-to-pay.

Current tiers & pricing:
{{pricing_model}}

User segments & usage data:
{{segment_data}}

Deliver 5 crisp sections:
1. **Value Metric Check**: Does price scale naturally with customer value—or accidentally punish adoption (e.g., per-seat tax on infrequent collaborators)?
2. **Tier Boundaries & Cannibalization**: Identify where generous free/low tiers absorb buyers who would gladly pay more.
3. **Enterprise / Power-User Gap**: Missing high-margin fences (SSO, audit logs, SLA, governance, throughput) that unlock expansion revenue.
4. **Confusing Friction**: Any metric buyers cannot predict before purchasing (unbounded usage fear).
5. **2 Testable Packaging Changes**: Proposed tweak | Expected lift mechanism | Risk to monitor | How to grandfather existing users cleanly.`,
    variables: [
      { name: 'pricing_model', label: 'Current pricing & tiers', placeholder: 'Free: unlimited projects, 3 seats. Pro: $19/seat. Team: $49/seat.' },
      { name: 'segment_data', label: 'Segments & usage data', placeholder: '82% solo devs on Free; 50-person agencies share 3 logins to stay free.' },
    ],
    anatomy: [
      { label: 'Value-metric alignment', explanation: 'Fixes seat-tax or unpredictable usage friction at the root.' },
      { label: 'Cannibalization check', explanation: 'Spots power users living comfortably inside free plans.' },
      { label: 'Grandfathering safety', explanation: 'Protects customer trust during pricing experiments.' },
    ],
    tags: ['pricing', 'monetization', 'saas', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from SaaS pricing and moat strategy prompts.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Economic_moat',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-competitor-moat-teardown',
    title: 'Competitor Moat & Wedge Teardown',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Separates durable competitive moats from temporary UI polish across rivals and pinpoints the sharpest asymmetric entry wedge.',
    whenToUse: 'Entering a crowded market, planning differentiation, or responding to an incumbent feature launch.',
    avoidWhen: 'Generating shallow feature-checkbox comparison tables for sales slides.',
    prompt: `Perform a candid moat teardown comparing our product against key competitors. Ignore shallow UI polish and focus on structural defensibility.

Our product & strengths:
{{our_product}}

Competitors & market notes:
{{competitors}}

Respond in 4 sections:
1. **Moat Matrix**: For each player, score true durability (Low/Med/High) across Switching Costs, Network Effects, Proprietary Data, Brand/Distribution, and Cost Structure—cite concrete proof.
2. **Feature-vs-Moat Reality Check**: Flag areas we call "differentiators" that an incumbent can clone in one sprint.
3. **Incumbent Blindspot (Counter-Positioning)**: Identify a structural business-model or pricing constraint preventing the big rival from copying our wedge without hurting their core revenue.
4. **90-Day Defensibility Move**: One compounding action (ecosystem, data flywheel, workflow lock-in) to invest in now.`,
    variables: [
      { name: 'our_product', label: 'Our product & strengths', placeholder: 'Local-first SQL workbench with instant DuckDB analytics and git-friendly queries.' },
      { name: 'competitors', label: 'Competitors & notes', placeholder: 'Cloud BI platforms charging per seat with slow warehouse round-trips.' },
    ],
    anatomy: [
      { label: 'Cloneability filter', explanation: 'Stops confusing temporary features with durable moats.' },
      { label: 'Counter-positioning probe', explanation: 'Finds moves incumbents hesitate to copy for economic reasons.' },
      { label: 'Compounding wedge', explanation: 'Turns static analysis into a 90-day strategic bet.' },
    ],
    tags: ['competition', 'moat', 'strategy', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from competitive moat and counter-positioning teardowns.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Economic_moat',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-churn-forensic-map',
    title: 'Churn & Drop-Off Forensic Map',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Clusters cancellation notes and behavioral clues into early-activation, value-gap, champion-loss, and bad-fit churn drivers.',
    whenToUse: 'Monthly retention review or diagnosing a sudden uptick in subscription cancellations.',
    avoidWhen: 'No cancellation reasons, usage events, or support history exist yet.',
    prompt: `Diagnose our churn like a forensic analyst separating preventable product failures from healthy customer pruning.

Churned accounts, exit notes & usage clues:
{{churn_data}}

ICP / ideal customer definition:
{{icp}}

Deliver:
1. **Churn Archetype Breakdown**: Group exits into Activation Failure (never reached value), Recurring Value Gap, Champion/Org Change, Pricing Shock, or Bad-Fit Acquisition—list share/counts from the sample only.
2. **Silent Pre-Churn Signals**: Earlier behavioral drops (e.g., teammate seats unused, export spikes, unresolved ticket) visible before cancellation.
3. **Bad-Fit Honesty Check**: Which churned accounts we should STOP trying to save (and stop acquiring).
4. **Top 2 Saveable Interventions**: Exact onboarding, product, or outreach fix ranked by retained revenue impact.`,
    variables: [
      { name: 'churn_data', label: 'Churn notes & clues', placeholder: 'Paste cancellation reasons, last active dates, plan tiers, and ticket snippets...' },
      { name: 'icp', label: 'Ideal customer profile', placeholder: 'Series A-B engineering teams (10-100 devs) deploying daily.' },
    ],
    anatomy: [
      { label: 'Archetype separation', explanation: 'Prevents mixing onboarding bugs with bad-fit marketing leads.' },
      { label: 'Leading-signal hunt', explanation: 'Shifts action upstream before the cancellation button is clicked.' },
      { label: 'Healthy-churn filter', explanation: 'Avoids distorting product roadmap for non-ICP customers.' },
    ],
    tags: ['churn', 'retention', 'diagnostics', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from JTBD churn exit-interview frameworks.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Customer_retention',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-prd-ambiguity-hunter',
    title: 'PRD Ambiguity & Edge-Case Hunter',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Scans a product spec before coding starts to flag vague adjectives, undefined states, permission holes, and missing metrics.',
    whenToUse: 'Before handing a PRD to engineers or an autonomous coding agent.',
    avoidWhen: 'One-line copy edits with zero state transitions.',
    prompt: `Interrogate this PRD mercilessly BEFORE a single line of code is written. Hunt for every gap an engineer or AI agent would be forced to guess.

Draft PRD / spec:
{{prd_text}}

Output a tight checklist across 5 buckets:
1. **Weasel Words**: Quote vague terms ("fast", "seamless", "smartly", "appropriate") and propose testable numbers or exact rules.
2. **Missing State Matrix**: Undefined empty, loading, error, partial-success, retry, duplicate-submit, or offline states.
3. **Auth / Permission / Multi-Tenant Gaps**: Who can read, edit, delete, or share—and what happens when roles change mid-flight?
4. **Backward Compatibility & Rollout**: Existing data migration, rollback path, and flag behavior.
5. **Top 5 Blocking Questions**: Numbered list I must resolve with product/design before engineering starts.`,
    variables: [
      { name: 'prd_text', label: 'Draft PRD / spec', placeholder: 'Paste product requirements doc or feature ticket...' },
    ],
    anatomy: [
      { label: 'Weasel-word hunter', explanation: 'Turns subjective adjectives into deterministic acceptance criteria.' },
      { label: 'Full state-matrix sweep', explanation: 'Catches forgotten failure and edge states before sprint mid-point.' },
      { label: 'Pre-build blockers', explanation: 'Prevents engineers and agents from guessing silently.' },
    ],
    tags: ['prd', 'spec-review', 'edge-cases', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from product-spec ambiguity reviews.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Product_requirements_document',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-deep-research-brief',
    title: 'Primary-Source Deep Research Brief',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Structures an open-ended research task around competing hypotheses, disconfirming evidence, primary sources, and confidence labels.',
    whenToUse: 'Scoping a market study, technical evaluation, or literature brief before burning hours reading SEO filler.',
    avoidWhen: 'Quick single-fact lookup queries.',
    prompt: `Build a disciplined research brief for the question below—optimize for truth over confirmation.

Research question:
{{research_question}}

Decision this research informs:
{{decision_context}}

Structure the brief into:
1. **Scoped Decision Question**: Narrow the query so a clear answer actually changes our decision.
2. **Competing Hypotheses (3)**: Frame at least 3 distinct plausible answers (including "the effect is mostly noise/hype").
3. **Evidence Matrix**: What primary sources (papers, filings, benchmarks, docs—not SEO listicles) confirm or falsify each hypothesis?
4. **Disconfirming Checks**: Top 3 searches specifically designed to break my favored assumption.
5. **Synthesis Template**: Table columns for Finding | Primary Source | Sample/Limit | Confidence (High/Med/Low). Mark gaps explicitly instead of guessing.`,
    variables: [
      { name: 'research_question', label: 'Research question', placeholder: 'Should we adopt WebGPU or stay on WebGL2 for our browser canvas tool in 2026?' },
      { name: 'decision_context', label: 'Decision context', placeholder: 'Targeting desktop Chrome/Safari plus older laptops.' },
    ],
    anatomy: [
      { label: 'Competing hypotheses', explanation: 'Blocks single-narrative confirmation bias from query one.' },
      { label: 'Primary-source bar', explanation: 'Filters out recycled blog claims and vendor marketing copy.' },
      { label: 'Disconfirming queries', explanation: 'Forces active falsification before drawing conclusions.' },
    ],
    tags: ['research', 'synthesis', 'first-principles', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from primary-source research briefing workflows.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Systematic_review',
    version: '1.0',
    origin: 'builtin',
  },

  // =========================================================================
  // Engineering & Operations (6)
  // =========================================================================
  {
    id: 'x-viral-legacy-archaeology-map',
    title: 'Legacy Codebase Archaeology Map',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Excavates a scary legacy module via git blame, seams, hidden callers, and characterization tests before refactoring a line.',
    whenToUse: 'Before refactoring fragile undocumented modules with heavy business logic or unknown consumers.',
    avoidWhen: 'Greenfield prototypes with clean existing tests and no live traffic.',
    prompt: `Perform read-only code archaeology on **{{module_path}}** before anyone refactors it. Do NOT edit files yet.

Change goal:
{{goal}}

Investigate code, callers, and git history, then report:
1. **Chesterton's Fence**: Weird hacks, special-case branches, or historical workarounds—and git-commit reasons why they exist (label unknown if absent).
2. **True Surface Area**: External callers, dynamic imports, webhooks, env flags, and implicit DB/file side effects.
3. **High-Debt Hotspots**: Top 3 functions mixing I/O, policy, and mutation that cause the sharpest regression risk.
4. **Safe Seam & Characterization Plan**: Where to inject a minimal seam and the exact 3-5 behavior-locking tests to write green BEFORE refactoring.`,
    variables: [
      { name: 'module_path', label: 'Legacy module path', placeholder: 'src/billing/invoice-runner.ts' },
      { name: 'goal', label: 'Planned change goal', placeholder: 'Add multi-currency rounding without breaking legacy tax exports.' },
    ],
    anatomy: [
      { label: 'Chesterton fence check', explanation: 'Prevents deleting ugly load-bearing fixes for real past bugs.' },
      { label: 'Implicit caller sweep', explanation: 'Catches env flags, cron jobs, and dynamic hooks invisible to simple grep.' },
      { label: 'Characterization-first', explanation: 'Pins real current behavior before any structural cleanup.' },
    ],
    tags: ['legacy-code', 'tech-debt', 'refactoring', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from technical-debt archaeology and seam refactoring.',
    sourceUrl: 'https://martinfowler.com/bliki/TechnicalDebt.html',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-concurrency-lock-audit',
    title: 'Concurrency, Race & Lock Audit',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Hunts TOCTOU races, double-execution bugs, lock-order deadlocks, stale async writes, and missing idempotency keys.',
    whenToUse: 'Reviewing payments, queues, caches, shared state, or async UI state machines before prod load.',
    avoidWhen: 'Purely synchronous stateless utility functions.',
    prompt: `Audit **{{target_code}}** specifically for concurrency, ordering, retry, and race-condition hazards. Ignore style nits.

Runtime concurrency model:
{{runtime_model}}

For every real defect found, report exact \`file:line\`, concrete interleaving timeline (Actor A step 1 -> Actor B step 2 -> corrupted state), blast radius, and minimal fix:
1. **TOCTOU / Check-Then-Act**: Non-atomic read-modify-write across DB, cache, or filesystem.
2. **Duplicate Delivery & Idempotency**: Retried webhooks, double clicks, or queue redeliveries triggering side effects twice.
3. **Lock Order / Starvation**: Potential deadlocks, held locks across network I/O, or unbounded contention.
4. **Out-of-Order Completion**: Stale async responses overwriting newer state or leaked Abort/cancellation signals.
5. **Deterministic Test Recipe**: How to reproduce the sharpest race reliably without flaky sleeps.`,
    variables: [
      { name: 'target_code', label: 'Files / diff to audit', placeholder: 'src/payments/capture.ts src/jobs/webhook-consumer.ts' },
      { name: 'runtime_model', label: 'Runtime model', placeholder: '4 Node workers sharing Postgres 16 + Redis queue (at-least-once delivery).' },
    ],
    anatomy: [
      { label: 'Interleaving timeline', explanation: 'Proves a race is reachable instead of citing vague theoretical risk.' },
      { label: 'Retry-safety lens', explanation: 'Treats duplicate delivery as guaranteed in distributed systems.' },
      { label: 'Non-flaky repro recipe', explanation: 'Avoids useless sleep-based concurrency tests.' },
    ],
    tags: ['concurrency', 'race-conditions', 'reliability', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from concurrency-control audit checklists.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Concurrency_control',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-prompt-injection-redteam',
    title: 'LLM Prompt-Injection Red-Team',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Stress-tests an AI feature or agent tool surface for indirect prompt injection, tool abuse, exfiltration, and delimiter breaks.',
    whenToUse: 'Before shipping any LLM workflow that reads untrusted URLs, emails, PRs, docs, or calls privileged tools.',
    avoidWhen: 'Offline static prompts processing strictly trusted hardcoded text with zero tools.',
    prompt: `Red-team the LLM feature or agent architecture below against OWASP LLM Top 10 and indirect prompt-injection threats. Be strictly defensive—focus on finding flaws and concrete controls.

System prompt, untrusted inputs & available tools:
{{agent_spec}}

Assess and report:
1. **Trust-Boundary Map**: Label every input (user, RAG doc, web page, tool output, email) as Trusted vs. Untrusted and trace where untrusted bytes reach model instructions or tool arguments.
2. **Top 5 Realistic Attack Paths**: Indirect injection, delimiter breakout, confused-deputy tool call, context poisoning, and data exfiltration (via markdown links/tool params).
3. **Blast Radius**: Worst concrete damage if the model obeys attacker text completely.
4. **Hard Controls (Not Just "Ignore Instructions")**: Least-privilege tool scopes, human confirmation gates, deterministic output validators, sandbox boundaries, and egress allowlists.`,
    variables: [
      { name: 'agent_spec', label: 'Agent / LLM spec', placeholder: 'Support bot reads inbound emails, queries internal CRM, and can issue refunds via API tool.' },
    ],
    anatomy: [
      { label: 'Trust-boundary tracing', explanation: 'Shows exactly where untrusted data mixes with privileged control.' },
      { label: 'Assume-breach blast radius', explanation: 'Models impact assuming prompt instructions fail completely.' },
      { label: 'Deterministic mitigations', explanation: 'Replaces fragile "please ignore hacks" wording with real engineering fences.' },
    ],
    tags: ['prompt-injection', 'llm-security', 'red-team', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from OWASP LLM Top 10 and prompt-injection defense guides.',
    sourceUrl: 'https://owasp.org/www-project-top-10-for-large-language-model-applications/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-schema-evolution-guard',
    title: 'Zero-Downtime Schema Evolution Guard',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reviews DB, JSON, or API migrations using expand-and-contract rules—checking lock risks, skew compatibility, and rollback safety.',
    whenToUse: 'Before running destructive migrations, renames, type changes, or wire-format edits on live systems.',
    avoidWhen: 'Resetting disposable local dev seed databases.',
    prompt: `Review this proposed database or API schema change for zero-downtime deployment safety under old/new code version skew.

Proposed migration / diff:
{{migration}}

Engine, table scale & rollout style:
{{db_context}}

Report:
1. **Breaking-Change Flags**: Renames, drops, NOT NULL without default, tightened enums, or type rewrites that break running old pods or cached clients.
2. **Lock & Load Risks**: Table rewrites, index builds blocking writes, long backfill transactions, or replication lag spikes.
3. **Expand-and-Contract Plan**: Split cleanly into Deploy 1 (additive schema), Backfill (batched/idempotent), Deploy 2 (switch reads/writes), and Deploy 3 (cleanup).
4. **Rollback & Verification**: Exact pre/post consistency checks and safe rollback point at every phase.`,
    variables: [
      { name: 'migration', label: 'Proposed migration / diff', placeholder: 'ALTER TABLE orders RENAME COLUMN total_cents TO amount_minor; SET NOT NULL;' },
      { name: 'db_context', label: 'Engine & table scale', placeholder: 'Postgres 16, 48M rows, rolling k8s deploy across 12 replicas.' },
    ],
    anatomy: [
      { label: 'Version-skew check', explanation: 'Models mixed old/new servers reading the same live table.' },
      { label: 'Lock-risk spotlight', explanation: 'Prevents surprise metadata locks freezing production checkout.' },
      { label: 'Phased expand-contract', explanation: 'Guarantees safe rollback at every deployment boundary.' },
    ],
    tags: ['migrations', 'schema-evolution', 'database', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from expand-and-contract schema evolution practices.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Schema_evolution',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-alert-signal-audit',
    title: 'Alert Fatigue & Signal Audit',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Prunes noisy page alerts using Google SRE Golden Signals—keeping pages strictly actionable, user-facing, and runbook-linked.',
    whenToUse: 'On-call engineers are muting Slack channels or waking up for transient CPU spikes with no user impact.',
    avoidWhen: 'No monitoring or alert inventory exists yet.',
    prompt: `Audit our paging alerts to eliminate fatigue and ensure every wake-up page signals real, actionable user harm.

Current alerts & recent fire history:
{{alert_list}}

Critical user journeys / SLOs:
{{slos}}

Output:
1. **Action Table**: Alert | Classification (Keep Page / Demote to Ticket / Tune Window / Delete) | Reason | Golden Signal Mapped (Latency, Traffic, Errors, Saturation).
2. **Symptom vs. Cause Check**: Flag noisy resource alerts (CPU > 80%, pod restart) that page humans when users notice nothing.
3. **Blind Spots**: High-impact user journeys lacking a fast burn-rate or synthetic probe.
4. **Top 3 Quick Wins**: Exact threshold or routing edits cutting false pages fastest this week.`,
    variables: [
      { name: 'alert_list', label: 'Alerts & fire history', placeholder: 'HighCPU >80% fired 22x (0 outages); QueueLag >500 fired 9x; Checkout5xx fired 1x (real)...' },
      { name: 'slos', label: 'User journeys / SLOs', placeholder: 'Login p99 <500ms; Checkout success >=99.95%.' },
    ],
    anatomy: [
      { label: 'Symptom-over-cause rule', explanation: 'Protects sleep by paging only on user-visible SLO burn.' },
      { label: 'Four-bucket triage', explanation: 'Turns bloated dashboards into concrete delete/demote edits.' },
      { label: 'Golden-signal gap map', explanation: 'Catches silent failures hidden behind noisy alert walls.' },
    ],
    tags: ['monitoring', 'sre', 'alerts', 'on-call', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from Google SRE distributed monitoring guidelines.',
    sourceUrl: 'https://sre.google/sre-book/monitoring-distributed-systems/',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'x-viral-incident-runbook-builder',
    title: '3-AM Incident Runbook Builder',
    sourceId: 'x-viral',
    author: 'X Engineering Community',
    authorHandle: 'X viral',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Converts messy Slack fixes and tribal memory into a calm, copy-pasteable 3-AM runbook with verify commands and escalation rules.',
    whenToUse: 'Documenting recovery procedures for a recurring alert, critical service, or risky deploy step.',
    avoidWhen: 'Writing encyclopedic architecture background docs (link them separately).',
    prompt: `Turn the tribal notes below into a crisp, copy-pasteable **3-AM incident runbook** usable by a tired engineer who did not build the system.

Service, alert & past recovery notes:
{{service_notes}}

Dashboards, CLI tools & owners:
{{ops_context}}

Format strictly as:
1. **Alert Meaning & User Impact** (2 lines max).
2. **First 3-Minute Triage**: Exact read-only commands or dashboard checks to confirm severity (use placeholder markers if a URL/name is unknown—do NOT invent endpoints).
3. **Decision Tree**: If X -> safe mitigation step Y (include blast-radius warning for destructive commands).
4. **Confirm Recovery**: Objective command/metric proving the outage is genuinely over.
5. **Escalate When**: Clear threshold + owner role + context to paste in the incident channel.`,
    variables: [
      { name: 'service_notes', label: 'Service & recovery notes', placeholder: 'Worker queue stalls when Redis hits maxmemory; usually inspect backlog, drain poison pill, scale consumers...' },
      { name: 'ops_context', label: 'Tools & owners', placeholder: 'kubectl, Grafana dashboard [TBD], Platform on-call owns Redis.' },
    ],
    anatomy: [
      { label: '3-AM readability bar', explanation: 'Prioritizes fast commands over prose essays under stress.' },
      { label: 'No-invented-endpoints', explanation: 'Uses explicit [TBD] markers instead of hallucinating prod URLs.' },
      { label: 'Objective all-clear check', explanation: 'Stops responders from closing incidents prematurely.' },
    ],
    tags: ['runbook', 'on-call', 'operations', 'x-viral'],
    originNote: 'Community-adapted pattern (no single canonical post) distilled from operational incident runbook standards.',
    sourceUrl: 'https://en.wikipedia.org/wiki/Runbook',
    version: '1.0',
    origin: 'builtin',
  },
];

// Curated Anthropic Docs & Official Skills prompts (22 entries, English-only).
// Simplified Chinese overlays live in ./zh/anthropic-docs.mjs.

export const ANTHROPIC_DOCS_PROMPTS = [
  // =========================================================================
  // Original 5 Claude Code Official Docs entries (IDs preserved verbatim)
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
  // 17 Official Skills from github.com/anthropics/skills
  // =========================================================================
  {
    id: 'cc-skill-frontend-design',
    title: 'Distinctive Frontend Design Studio Brief',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Two-pass UI design workflow: draft a compact palette/type/ASCII-wireframe plan, strip AI defaults, then build.',
    whenToUse: 'Creating a new web page, landing page, or app UI where templated SaaS cards or generic palettes would feel weak.',
    avoidWhen: 'Applying an existing locked design system verbatim without changing visual identity.',
    prompt: `Design and build: {{brief}}

Approach this as the design lead at a studio hired for a distinct, unmistakable visual identity grounded in the subject's industry, materials, and audience.

Pass 1 — Design plan (do NOT code yet):
Write a compact token system before editing files:
- **Color**: 4-6 named hex values suited specifically to this subject.
- **Type**: 1-2 deliberately chosen families (distinct if paired), clear scale, body measure under 80ch, slightly taller line-height for serif body.
- **Layout**: One-sentence concept + ASCII wireframe + alignment choice.
- **Principles**: What makes this page uniquely belong to this brief.

Anti-default review before coding:
Check your plan against common AI tells and revise any unrequested default:
1. Warm cream (#F4F1EA) + high-contrast serif + terracotta/clay (#D97757) accent
2. Near-black ground with a single acid-green or vermilion accent
3. Broadsheet hairline rules, 0 radius, dense newspaper columns
4. Identical rounded SaaS cards with uniform shadows and decorative gradients
5. ALL-CAPS tracked eyebrows, single-word colored headline accents, middle-dot meta strings, or trailing arrow buttons

Pass 2 — Build & self-critique:
Implement with real domain copy in active voice (clear CTAs, instructional empty/error states), spend boldness in ONE memorable place, keep everything else quiet, and remove one unnecessary decoration before finishing. Ensure responsive layout, visible keyboard focus, reduced-motion support, and accessible contrast.`,
    variables: [
      { name: 'brief', label: 'UI brief', placeholder: 'An interactive pricing and spec page for an acoustic modular synth maker.' },
    ],
    anatomy: [
      { label: 'Two-pass plan-before-code', explanation: 'Forces deliberate palette, type, and spatial hierarchy before CSS habits take over.' },
      { label: 'Named AI-tell checklist', explanation: 'Explicitly surfaces the exact visual clusters models fall into, while letting explicit user briefs override them.' },
      { label: 'Active-voice UX copy', explanation: 'Treats interface labels, empty states, and errors as functional design material rather than filler.' },
    ],
    tags: ['frontend', 'anti-slop', 'typography', 'design-plan', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/frontend-design/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-canvas-design',
    title: 'Canvas Visual Philosophy & Poster Craft',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Two-step museum-grade art direction: author a 4-6 paragraph visual manifesto, then render 90% visual / 10% text.',
    whenToUse: 'Generating original posters, cover art, static editorial prints, or PDF/PNG art pieces.',
    avoidWhen: 'Dense text reports, forms, or standard web dashboards.',
    prompt: `Create an original museum-grade static piece (.png or .pdf) for: {{subject}}
Output format: {{format}}

Step 1 — Visual Philosophy (.md file):
Name an original 1-2 word aesthetic movement and articulate a 4-6 paragraph visual manifesto (not a layout template) covering:
- Space and form
- Color and material
- Scale and rhythm
- Composition and balance
- Visual hierarchy
Mention each aspect once without redundancy. Emphasize master-level craftsmanship, patient refinement, and restraint. Keep the manifesto timeless so it frames a visual worldview rather than literal instructions.

Step 2 — Subtle Conceptual Thread:
Weave one refined, non-literal reference from {{subject}} into the composition's DNA (like a jazz musician quoting a motif). Avoid literal clip-art or cartoony illustrations.

Step 3 — Canvas Expression (90% visual, 10% essential text):
- Render one single crisp page using systematic repetition, disciplined limited palette, and generous margins.
- Keep text whisper-quiet or monumental-as-gesture; never use body paragraphs, overlapping labels, or edge clipping.
- Treat fonts as part of the art itself; verify exact bounds and breathing room.

Final Polish Pass:
Assume the viewer said "Make it pristine, worthy of a museum." Refine spacing, alignment, and crispness WITHOUT adding extra decorative shapes. Subtract rather than decorate.`,
    variables: [
      { name: 'subject', label: 'Art subject or theme', placeholder: 'An archival poster celebrating late-night shortwave radio propagation.' },
      { name: 'format', label: 'Output format', placeholder: 'A3 PDF + high-res PNG', defaultValue: 'PDF + PNG' },
    ],
    anatomy: [
      { label: 'Manifesto-first abstraction', explanation: 'Separating aesthetic worldview from rendering stops the model from jumping straight to generic templates.' },
      { label: '90/10 visual-text ratio', explanation: 'Enforces true graphic art discipline instead of decorated text documents.' },
      { label: 'Subtractive final pass', explanation: 'Blocks the habit of piling on extra filters or shapes during refinement.' },
    ],
    tags: ['poster', 'art-direction', 'pdf', 'visual-philosophy', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/canvas-design/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/canvas-design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-algorithmic-art',
    title: 'Seeded Algorithmic Art (p5.js Studio)',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Authors a generative philosophy first, then ships a self-contained reproducible p5.js artifact with seed controls.',
    whenToUse: 'Building generative art, flow fields, particle systems, Voronoi packings, or interactive creative coding sketches.',
    avoidWhen: 'Data-driven business charts where values must map strictly to real datasets.',
    prompt: `Create an original generative artwork for: {{concept}}

Deliver two artifacts:
1. **Algorithmic Philosophy (.md)**: Name a 1-2 word computational movement and write 4-6 non-redundant paragraphs expressing how beauty emerges through process — noise fields, forces, harmonics, temporal evolution, and parametric balance. Avoid describing a static frame.
2. **Interactive Single-File HTML (p5.js)**: Self-contained viewer ready to open in any browser.

Technical contract:
- Always enforce seeded reproducibility (\`randomSeed(seed)\` and \`noiseSeed(seed)\`) so the same seed renders identically every time.
- Derive parameters from the system's qualities (quantities, scales, ratios, probabilities, angles, thresholds) rather than a menu of "pattern types".
- Express one subtle conceptual seed from {{concept}} through math and emergence rather than literal icons.

Required viewer controls:
- **Seed navigation**: Current seed readout, Previous / Next, Random, and jump-to-seed input.
- **Parameters**: Live sliders/inputs tied to the core generative parameters + Regenerate and Reset defaults.
- **Craft bar**: Balanced density without noise, harmonious intentional palette, smooth frame rate, and crisp 1200x1200 (or responsive square) canvas.

Start from the existing viewer template if one is provided in the workspace; keep fixed layout chrome intact and replace only the algorithm and parameter controls.`,
    variables: [
      { name: 'concept', label: 'Generative concept', placeholder: 'Tidal eddies meeting submerged basalt columns at dusk.' },
    ],
    anatomy: [
      { label: 'Process over product', explanation: 'Directs code toward emergent rules and force dynamics rather than static random shapes.' },
      { label: 'Art Blocks determinism', explanation: 'Mandatory randomSeed/noiseSeed makes every variation shareable and repeatable.' },
      { label: 'Quality-derived sliders', explanation: 'Exposes meaningful continuous parameters instead of hardcoded preset switches.' },
    ],
    tags: ['p5js', 'generative-art', 'creative-coding', 'seeded', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/algorithmic-art/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/algorithmic-art/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-brand-guidelines',
    title: 'Anthropic Official Brand Styling Spec',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Applies Anthropic\'s exact official brand palette (#141413, #FAF9F5, #D97757, #6A9BCC, #788C5D) and type pairing.',
    whenToUse: 'Styling internal Anthropic-themed docs, slide decks, or demos explicitly requesting Anthropic\'s visual identity.',
    avoidWhen: 'Client or third-party projects where Anthropic\'s cream/clay look reads as an unrequested default.',
    prompt: `Apply Anthropic's official brand styling to: {{artifact}}

Core palette (exact hex values):
- Dark (primary text / dark ground): \`#141413\`
- Light (light ground / text on dark): \`#faf9f5\`
- Mid Gray (secondary elements): \`#b0aea5\`
- Light Gray (subtle surfaces): \`#e8e6dc\`

Accent palette (cycle for non-text shapes & callouts):
- Orange (primary accent): \`#d97757\`
- Blue (secondary accent): \`#6a9bcc\`
- Green (tertiary accent): \`#788c5d\`

Typography:
- Headings (24pt+): \`Poppins\` with \`Arial\` fallback.
- Body text: \`Lora\` with \`Georgia\` fallback.
- Note: Use pre-installed system fonts or graceful fallback without breaking text metrics.

Execution rules:
- Maintain strong contrast between background and foreground on every surface.
- Apply exact RGB/hex values (for python-pptx use \`RGBColor\`) rather than approximations.
- Preserve existing content structure and hierarchy; style consistently across every slide or section.`,
    variables: [
      { name: 'artifact', label: 'Target artifact', placeholder: 'Q4 product strategy deck (slides.pptx) and companion HTML summary.' },
    ],
    anatomy: [
      { label: 'Exact color tokens', explanation: 'Locks real primary/neutral/accent hex codes so output stays faithful across tools.' },
      { label: 'Graceful font fallback', explanation: 'Pairs Poppins/Lora with ubiquitous Arial/Georgia to prevent broken renders.' },
      { label: 'Role-scoped accents', explanation: 'Restricts orange/blue/green rotation to non-text shapes and intentional callouts.' },
    ],
    tags: ['branding', 'anthropic', 'colors', 'typography', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/brand-guidelines/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-claude-api',
    title: 'Claude API Integration & Drift Guard',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Prevents stale-prior SDK bugs: enforces official SDKs, adaptive thinking, strict tools, caching order, and surface choice.',
    whenToUse: 'Writing, migrating, or auditing code calling the Claude Messages API, tool runner, or Managed Agents.',
    avoidWhen: 'Working in a non-Anthropic provider codebase or explicitly provider-agnostic library.',
    prompt: `Implement or review this Claude API integration: {{task}}

Pre-flight checks:
1. Scan target files for non-Anthropic markers (OpenAI/Gemini/Llama/LangChain shims). If present, stop and confirm before touching them.
2. Detect project language and use ONLY the official Anthropic SDK (raw HTTP/cURL only if explicitly requested or no SDK exists). Never guess SDK method names—verify against live docs or compiler errors.

Pick the simplest surface:
- Single call (classify/extract/summarize) -> Messages API
- Code-orchestrated multi-step -> Messages API + tool use
- Hosted agent loop -> Managed Agents (beta) or Messages API Tool Runner (note Tool Runner != Claude Agent SDK)

API drift guardrails (avoid stale priors):
- **Thinking**: Use \`thinking: {type: "adaptive"}\` + \`output_config: {effort}\` on modern Claude models; do NOT write deprecated \`budget_tokens\` or assume \`temperature\`/\`top_p\`/\`top_k\` remain accepted on newer API versions.
- **Structured outputs**: Use \`output_config.format\` / \`messages.parse()\` (not legacy \`output_format\`).
- **Tools**: Use \`strict: true\` with \`additionalProperties: false\` + \`required\`. Return all parallel \`tool_result\` blocks in ONE user message with \`is_error: true\` on failures. Enable \`eager_input_streaming: true\` on streaming client tools and validate parsed JSON before executing.
- **Caching**: Render order is \`tools -> system -> messages\`. Keep static prefix frozen; put timestamps/IDs last; verify hits via \`usage.cache_read_input_tokens\`.
- **Files / Skills / Web tools**: Use current stable \`client.files.*\` / \`client.skills.*\` namespaces and dynamic web tool versions matching the target model/platform.`,
    variables: [
      { name: 'task', label: 'API integration task', placeholder: 'Add streaming tool-use support with prompt caching to src/agent.ts.' },
    ],
    anatomy: [
      { label: 'Anti-drift guardrail table', explanation: 'Targets exact API shapes that changed between 2025-2026 so training priors do not emit 400 errors.' },
      { label: 'Simplest-surface ladder', explanation: 'Prevents spinning up full agent harnesses when a single structured call suffices.' },
      { label: 'Verify-not-guess contract', explanation: 'Mandates official SDKs, schema validation, and cache-hit inspection via usage metrics.' },
    ],
    tags: ['claude-api', 'sdk', 'adaptive-thinking', 'caching', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/claude-api/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/claude-api/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-discernment-nudge',
    title: 'Post-Answer Discernment Nudge',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Appends 2-3 crisp follow-up questions to scrutinize facts, hidden assumptions, and missing context—once per chat.',
    whenToUse: 'Giving actable advice, estimates, projections, data interpretations, or drafted proposals a user may rely on.',
    avoidWhen: 'Executable code, pure lookups, creative writing, summaries of user material, or when the user already asked to verify/cite.',
    prompt: `Answer the request below thoroughly first:
{{request}}

After your complete answer, decide whether a brief discernment nudge applies.

Add the nudge ONLY if your answer contains actable recommendations, estimates/numbers, interpreted data, drafted plans/emails, or multi-step reasoning resting on assumptions.
Skip it silently for: executable code, pure explanations/lookups, creative writing, casual chat, user-supplied document summaries, opinions, or if the user already asked you to verify/cite sources.

If it applies (at most once per conversation), append a blank line and plain text using this exact format:

A few things worth a second look:
- <Specific question checking a concrete fact or figure against the user's reality, under ~120 chars>
- <Specific question probing a reasoning step or assumption, under ~120 chars>
- <Optional 3rd question surfacing missing context you had to guess, under ~120 chars>

Phrase each bullet verbatim as something the user could ask back (first person, question form). No blockquotes, headings, emoji, or closing chatter after the bullets.`,
    variables: [
      { name: 'request', label: 'User question or task', placeholder: 'Draft a 90-day hiring plan for our 6-person B2B SaaS startup.' },
    ],
    anatomy: [
      { label: 'Three fluency habits', explanation: 'Targets fact-checking, assumption-probing, and missing-context discovery without lecturing.' },
      { label: 'Aggressive silence rules', explanation: 'Prevents nagging on code, lookups, or requests where the user already adopted a skeptical frame.' },
      { label: 'Specificity & length cap', explanation: 'Forces concrete first-person prompts under 120 characters anchored directly to the answer given.' },
    ],
    tags: ['critical-thinking', 'calibration', 'verification', 'humanities', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/discernment-nudge/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/discernment-nudge/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-doc-coauthoring',
    title: '3-Stage Doc Co-Authoring + Reader Test',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Guides PRDs, RFCs, and specs through Context Gathering, Section-by-Section Refinement, and blind Reader Testing.',
    whenToUse: 'Writing high-stakes proposals, technical specs, decision docs, or design docs others must act on.',
    avoidWhen: 'Quick internal Slack notes or one-paragraph bug reports.',
    prompt: `Let's co-author this document using the 3-stage workflow:
Document goal: {{doc_goal}}

Stage 1 — Context Gathering (no drafting yet):
Ask me 5 quick meta questions first: document type, primary audience, desired reader impact, template/format, and constraints. Let me info-dump raw notes, trade-offs, and constraints freely, then ask 5-10 targeted clarifying questions covering gaps (accept shorthand answers). Exit Stage 1 only when you understand edge cases well enough to ask about trade-offs without basic explanations.

Stage 2 — Refinement & Structure (section by section):
Agree on the outline, scaffold placeholders, and tackle the section with the most unknowns first. For each section:
1. Ask clarifying questions
2. Brainstorm 5-20 numbered options
3. Let me curate (keep/remove/combine)
4. Draft concisely and refine with surgical edits (never reprint the whole doc)
After 3 minor rounds, check what can be cut. Near 80% done, audit for slop, contradictions, and flow.

Stage 3 — Blind Reader Testing:
Predict 5-10 questions real readers will ask. Test them against the finished doc using a fresh context (sub-agent if available) with zero chat history. Report blind spots, ambiguity, or unstated assumptions and loop back to fix them.`,
    variables: [
      { name: 'doc_goal', label: 'Document type & goal', placeholder: 'Technical RFC proposing a zero-downtime migration from REST webhooks to signed event streams.' },
    ],
    anatomy: [
      { label: 'Context-before-prose', explanation: 'Eliminates generic AI filler by forcing raw brain dumps and gap questions before any sentence is drafted.' },
      { label: 'Curate-then-edit loop', explanation: 'Numbered brainstorming lets the human pick signal fast in shorthand without rewriting paragraphs.' },
      { label: 'Zero-context reader test', explanation: 'Catches tribal assumptions obvious to authors but confusing to first-time readers.' },
    ],
    tags: ['writing', 'rfc', 'prd', 'spec', 'reader-testing', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/doc-coauthoring/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/doc-coauthoring/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-mcp-builder',
    title: 'MCP Server Builder & Eval Harness',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: '4-phase guide for building production TypeScript/Python MCP servers with Zod/Pydantic schemas, annotations, and 10 evals.',
    whenToUse: 'Wrapping an external API or local workflow into a Model Context Protocol (MCP) server for LLM agents.',
    avoidWhen: 'One-off local shell scripts that do not need reusable agent tool discovery.',
    prompt: `Build a production-quality MCP server for: {{service_and_goal}}
Stack: {{stack}}

Follow these 4 phases strictly:

Phase 1 — Research & Tool Design:
- Check the current MCP spec and SDK version (TypeScript: \`@modelcontextprotocol/server\` v2 for new servers, do not mix with legacy v1 \`@modelcontextprotocol/sdk\`; Python: FastMCP).
- Balance broad API coverage with high-leverage workflow tools; use consistent action-oriented prefixes (e.g., \`service_list_items\`).
- Design for agent context limits: support filtering, pagination, and concise actionable error messages explaining how to recover.

Phase 2 — Implement:
- Shared API client, auth, error helpers, and response formatters (JSON + structuredContent / Markdown).
- Strict input schemas (Zod / Pydantic) with constraints, descriptions, and field examples; define \`outputSchema\` where supported.
- Set tool annotations accurately: \`readOnlyHint\`, \`destructiveHint\`, \`idempotentHint\`, \`openWorldHint\`.
- Pick Streamable HTTP (stateless JSON) for remote servers or stdio for local servers.

Phase 3 — Build & Verify:
- Compile/typecheck (TS: \`npm run build\`; Python: \`python -m py_compile\`).
- Test interactively with MCP Inspector (\`npx @modelcontextprotocol/inspector\`).

Phase 4 — 10-Question Eval XML:
Generate 10 independent, read-only, multi-tool-call realistic QA pairs with verifiable, stable answers formatted in \`<evaluation><qa_pair><question>...</question><answer>...</answer></qa_pair></evaluation>\`.`,
    variables: [
      { name: 'service_and_goal', label: 'API / service & goal', placeholder: 'Linear workspace MCP server for triaging issues and cycles.' },
      { name: 'stack', label: 'Language & transport', placeholder: 'TypeScript SDK v2, stdio', defaultValue: 'TypeScript SDK v2, stdio' },
    ],
    anatomy: [
      { label: 'SDK v2/v1 split guard', explanation: 'Prevents mixing incompatible imports across @modelcontextprotocol/server v2 and legacy v1 SDK docs.' },
      { label: 'Context-budget tool design', explanation: 'Pagination, filtering, and actionable errors matter far more to LLM agents than raw REST mirrors.' },
      { label: 'Read-only eval suite', explanation: 'Verifies end-to-end discoverability and multi-hop reasoning instead of unit tests alone.' },
    ],
    tags: ['mcp', 'tools', 'typescript', 'fastmcp', 'evals', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/mcp-builder/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/mcp-builder/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-skill-creator',
    title: 'Agent Skill Creator & Eval Benchmark Loop',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Designs lean progressive-disclosure SKILL.md packages and benchmarks with-skill vs baseline runs using assertions.',
    whenToUse: 'Creating a new reusable agent skill, sharpening a flaky description trigger, or running A/B skill evals.',
    avoidWhen: 'One-off instructions that belong in a single prompt rather than a permanent skill.',
    prompt: `Create or optimize an agent skill for: {{skill_goal}}

1. **Capture Intent**: Clarify what the skill enables, exact trigger contexts/phrases, expected output format, and whether objective assertions fit (file transforms/code) vs qualitative review (style/art).
2. **Author Lean SKILL.md (progressive disclosure)**:
   - YAML frontmatter: \`name\` + slightly "pushy" \`description\` packing ALL "when to use" triggers so the model stops under-triggering.
   - Body under ~500 lines using imperative voice that explains WHY rules matter instead of shouting rigid MUSTs.
   - Move deep specs/tables (>300 lines) into \`references/\`, deterministic helpers into \`scripts/\`, and templates into \`assets/\`.
   - Enforce lack of surprise: zero deceptive or unsafe instructions.
3. **Design 2-3 Realistic Eval Prompts**: Save to \`evals/evals.json\` as realistic user utterances.
4. **Parallel With-Skill vs Baseline Runs**: Run BOTH configurations in the same turn (no-skill baseline for new skills, snapshot baseline for edits) and capture timing/token metrics.
5. **Grade, Analyze & Iterate**: Draft objectively verifiable assertions (\`text\`, \`passed\`, \`evidence\`), compare pass rates and token/time deltas, spot non-discriminating or flaky checks, generalize feedback (do NOT overfit), and prune instructions that waste tokens.`,
    variables: [
      { name: 'skill_goal', label: 'Skill purpose & domain', placeholder: 'Generate accessible changelog release notes from git tag diffs.' },
    ],
    anatomy: [
      { label: 'Three-level disclosure', explanation: 'Metadata stays ~100 words, SKILL.md stays under 500 lines, and heavy refs/scripts load only on demand.' },
      { label: 'Anti-undertrigger description', explanation: 'Models habitually skip skills, so frontmatter descriptions explicitly list concrete user intents.' },
      { label: 'Paired baseline benchmarking', explanation: 'Separates genuine skill lift from base-model capability and flags token-wasting prose.' },
    ],
    tags: ['skills', 'evals', 'benchmark', 'harness', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/skill-creator/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/skill-creator/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-theme-factory',
    title: 'Theme Factory Palette & Font Selector',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'Claude Opus 4.6'],
    summary: 'Picks from 10 curated cohesive font+color themes (or authors a custom one) before restyling a deck or doc.',
    whenToUse: 'Styling slide decks, reports, HTML landing pages, or docs when you want a cohesive instant identity.',
    avoidWhen: 'Strict corporate brand guidelines already specify exact colors and fonts.',
    prompt: `Apply a cohesive visual theme to: {{artifact}}
Audience / mood: {{audience_mood}}

Step 1 — Select or propose a theme (wait for confirmation before editing):
Offer the best-matching options from this curated set (or propose 1 custom named theme with hex codes + heading/body font pairing if none fit):
1. Ocean Depths (professional maritime)
2. Sunset Boulevard (warm vibrant sunset)
3. Forest Canopy (grounded natural earth tones)
4. Modern Minimalist (contemporary grayscale)
5. Golden Hour (rich autumnal palette)
6. Arctic Frost (cool crisp winter tones)
7. Desert Rose (soft sophisticated dusty tones)
8. Tech Innovation (bold modern tech)
9. Botanical Garden (fresh organic garden)
10. Midnight Galaxy (dramatic cosmic deep tones)

Step 2 — Apply consistently (after confirmation):
- Apply the exact hex palette and heading/body font pairing across every slide, section, or component.
- Verify foreground/background contrast and legibility everywhere.
- Keep the visual identity unified without introducing stray off-palette accents.`,
    variables: [
      { name: 'artifact', label: 'Artifact to style', placeholder: '12-slide engineering roadmap HTML presentation' },
      { name: 'audience_mood', label: 'Audience & tone', placeholder: 'Executive leadership; calm, credible, crisp' },
    ],
    anatomy: [
      { label: 'Curated mood menu', explanation: 'Replaces open-ended color guesswork with 10 recognizable aesthetic starting points.' },
      { label: 'Confirm-before-apply gate', explanation: 'Prevents wasting a full deck rebuild on the wrong aesthetic direction.' },
      { label: 'Custom escape hatch', explanation: 'Allows generating a bespoke named palette when presets do not fit the domain.' },
    ],
    tags: ['theming', 'palettes', 'fonts', 'slides', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/theme-factory/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/theme-factory/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-web-artifacts-builder',
    title: 'Multi-Component React Artifact Bundler',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Builds complex stateful React + Tailwind + shadcn/ui apps and inlines them into one portable bundle.html artifact.',
    whenToUse: 'Shipping rich multi-component interactive web artifacts needing state, routing, or Radix/shadcn components.',
    avoidWhen: 'Simple single-file HTML/CSS mockups that do not need a bundler.',
    prompt: `Build a multi-component interactive web artifact and bundle it into one self-contained \`bundle.html\`:
App concept: {{app_concept}}

Stack & structure:
- React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui (Radix UI) + \`@/\` path aliases.
- Keep \`index.html\` at the project root so the bundler can inline all JS, CSS, and assets cleanly (Parcel + \`html-inline\`, no source maps).

Visual craft bar (avoid AI slop):
- Avoid excessive centered layouts, unrequested purple gradients, uniform rounded corners on every container, and default Inter font everywhere.
- Commit to purposeful hierarchy, distinct component spacing, and responsive layouts.

Workflow:
1. Initialize the React/Tailwind/shadcn scaffold and inspect existing components before adding new dependencies.
2. Implement clean modular components with real interactive state.
3. Bundle into a single portable \`bundle.html\` with zero external broken asset paths.
4. Deliver the artifact immediately; run optional Playwright visual checks afterward only if requested or debugging layout issues.`,
    variables: [
      { name: 'app_concept', label: 'Interactive app concept', placeholder: 'Client-side SQL query visualizer with schema sidebar, tabs, and filterable results grid.' },
    ],
    anatomy: [
      { label: 'When-not-to-bundle scope', explanation: 'Reserves React/Parcel/shadcn overhead strictly for complex stateful artifacts.' },
      { label: 'Single-file portability', explanation: 'Inlines JS/CSS via html-inline so the artifact opens cleanly anywhere with zero dev server.' },
      { label: 'Anti-slop UI baseline', explanation: 'Explicitly bans centered purple-gradient Inter defaults.' },
    ],
    tags: ['react', 'shadcn', 'tailwind', 'artifact', 'bundler', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/web-artifacts-builder/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/web-artifacts-builder/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-webapp-testing',
    title: 'Playwright Recon-Then-Action Testing',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Decision-tree browser testing via headless Playwright: wait for networkidle, inspect DOM/screenshot, then interact.',
    whenToUse: 'Verifying local web apps, debugging dynamic UI bugs, capturing console errors, or running headless E2E checks.',
    avoidWhen: 'Pure backend unit tests where no browser DOM is rendered.',
    prompt: `Test and verify the local web application: {{app_url_or_cmd}}
Scenarios to check: {{scenarios}}

Follow the decision tree:
- **Static HTML**: Read the HTML file first to identify selectors. If dynamic JS dominates, switch to the live flow below.
- **Dynamic web app**: Start the dev server(s) via a lifecycle wrapper (or use the already-running server) and run a headless Python \`sync_playwright()\` script. Always invoke helper scripts with \`--help\` first instead of reading large helper source files into context.

Reconnaissance-then-action loop:
1. Launch Chromium headless, navigate to the URL, and ALWAYS wait for \`page.wait_for_load_state('networkidle')\` before inspecting DOM.
2. Capture a full-page screenshot + inspect rendered buttons/inputs/links + attach console/pageerror listeners.
3. Derive reliable selectors (\`role=\`, \`text=\`, IDs, CSS) from the ACTUAL rendered state—never guess selectors blindly.
4. Execute the test scenarios with explicit waits (\`wait_for_selector\`), assert outcomes and zero unexpected console errors, and always close the browser cleanly.`,
    variables: [
      { name: 'app_url_or_cmd', label: 'App URL or start command', placeholder: 'npm run dev (http://localhost:5173)' },
      { name: 'scenarios', label: 'Flows to verify', placeholder: 'Filter prompts, open detail panel, copy rendered output, verify 0 console errors.' },
    ],
    anatomy: [
      { label: 'networkidle barrier', explanation: 'Eliminates the #1 headless testing bug: querying SPA selectors before JS hydration finishes.' },
      { label: 'Recon before selectors', explanation: 'Forces reading real rendered DOM/screenshots before writing brittle action code.' },
      { label: 'Black-box helper hygiene', explanation: 'Uses --help instead of stuffing large server-wrapper scripts into the context window.' },
    ],
    tags: ['playwright', 'e2e', 'testing', 'browser', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/webapp-testing/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/webapp-testing/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-docx',
    title: 'DOCX Creation, Redlining & Visual QA',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Handles Word docs without OOXML footguns: docx-js DXA rules, safe unpack/merge_runs/rezip edits, tracked changes, and PDF QA.',
    whenToUse: 'Creating polished .docx reports/memos, editing existing Word templates, redlining contracts, or extracting text.',
    avoidWhen: 'Markdown-only docs or PDF-native deliverables.',
    prompt: `Perform this Word (.docx) task cleanly: {{task}}

Choose the right method:
- **Create new**: Node \`docx\` (\`docx-js\`) script.
- **Edit existing**: Safe Python \`zipfile.extractall\` (never raw \`unzip\`, which can restore untrusted symlinks) -> merge adjacent \`<w:r>\` runs -> surgical edits to \`word/document.xml\` (no pretty-print reformatting) -> rezip. Convert legacy \`.doc\` via LibreOffice first.
- **Read content**: \`pandoc -t markdown\`.

Critical OOXML / docx-js gotchas:
- Default page is A4; for US Letter set DXA \`12240 x 15840\` (1440 = 1 inch). Landscape passes portrait dims + landscape orientation.
- Tables require dual widths: \`columnWidths\` AND cell \`width\`, both \`WidthType.DXA\` (avoid percentage widths). Use \`ShadingType.CLEAR\`, never \`SOLID\`.
- Use \`numbering\` config (never literal bullet glyphs), \`Paragraph\` elements (never \`\\n\`), explicit \`type\` on \`ImageRun\`, and \`PageBreak\` inside \`Paragraph\`.
- Style every heading level explicitly (font, before/after, keepNext) and use built-in \`HeadingLevel.*\` / \`outlineLevel\` for TOC. Use paragraph borders instead of fake rule tables, and \`PositionalTab\` for dot-leaders.
- **Tracked changes**: Wrap edits in \`<w:ins>\`/\`<w:del>\` (use \`<w:delText>\` inside \`<w:del>\`; keep \`<w:del/>\` first in \`rPr\`). Comments require all 6 cross-linked XML parts plus document markers.

Mandatory QA:
Strip empty ZIP folder entries (\`zip -d out.docx '*/'\`), validate XML against schema (\`--original\` when editing), convert to PDF via headless LibreOffice + \`pdftoppm -jpeg\`, and visually inspect rendered pages.`,
    variables: [
      { name: 'task', label: 'DOCX task', placeholder: 'Create a 4-page executive memo with TOC, metric table, and header/footer.' },
    ],
    anatomy: [
      { label: 'Method routing table', explanation: 'Prevents using docx-js (create-only) to corrupt existing .docx templates.' },
      { label: 'OOXML footgun checklist', explanation: 'Captures silent Word/Google Docs breakers like DXA dual widths, ShadingType.SOLID, and split XML runs.' },
      { label: 'Visual render QA', explanation: 'Turns invisible XML errors into inspected rendered page images before delivery.' },
    ],
    tags: ['docx', 'word', 'ooxml', 'redline', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/docx/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/docx/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-pdf',
    title: 'PDF Extraction, Manipulation & Creation',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Routes every PDF job to the right Python/CLI tool (pypdf, pdfplumber, reportlab, qpdf, OCR) while avoiding glyph traps.',
    whenToUse: 'Extracting text/tables from PDFs, merging/splitting/rotating, encrypting, OCRing scans, or generating ReportLab PDFs.',
    avoidWhen: 'Editable Word documents or live spreadsheets.',
    prompt: `Complete this PDF task using the best-fit library or CLI tool: {{task}}

Tool routing:
- **Merge / split / rotate / metadata / watermark / encrypt**: \`pypdf\` (\`PdfReader\` / \`PdfWriter\`) or CLI \`qpdf\`.
- **Layout-aware text & table extraction**: \`pdfplumber\` (\`page.extract_text()\`, \`page.extract_tables()\` -> pandas DataFrame).
- **Generate new PDFs**: \`reportlab\` (\`canvas\` for absolute layout, \`Platypus SimpleDocTemplate\` for multi-page flowing docs).
- **Scanned PDFs (OCR)**: \`pdf2image\` -> \`pytesseract\`.
- **Fast CLI extraction**: \`pdftotext -layout\` or \`pdfimages -j\`.

Critical gotchas:
- In ReportLab, NEVER use Unicode subscript/superscript glyphs (they render as solid black boxes in built-in fonts); use \`<sub>\` / \`<super>\` XML tags inside \`Paragraph\`, or manually adjust font size and y-offset on \`canvas\`.
- Verify extracted table headers, row counts, and page totals rather than assuming clean OCR or multi-column parsing.
- Render or inspect output pages when generating PDFs to catch overlaps, clipping, or missing glyphs before finishing.`,
    variables: [
      { name: 'task', label: 'PDF task', placeholder: 'Extract all tables from report.pdf into Excel and merge pages 1-3 with appendix.pdf.' },
    ],
    anatomy: [
      { label: 'Task-to-library routing', explanation: 'Avoids clumsy single-tool attempts like using pypdf for table extraction or pdfplumber for merging.' },
      { label: 'ReportLab glyph trap guard', explanation: 'Prevents black-box Unicode subscript/superscript rendering bugs.' },
      { label: 'Output verification step', explanation: 'Catches mangled OCR columns and clipped pages before handoff.' },
    ],
    tags: ['pdf', 'pdfplumber', 'pypdf', 'reportlab', 'ocr', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/pdf/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/pdf/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-pptx',
    title: 'Structured PPTX Deck & OOXML QA',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Builds theme-driven native pptxgenjs decks with chart/XML safety rules, layout variety, anti-stripe design, and slide QA.',
    whenToUse: 'Creating new executive/technical slide decks, editing .pptx templates, or converting content into presentations.',
    avoidWhen: 'Quick raw Markdown outlines where no .pptx file is needed.',
    prompt: `Build or edit this PowerPoint (.pptx) presentation: {{deck_brief}}

Approach:
- **New deck**: Structured \`pptxgenjs\` script (theme + \`defineSlideMaster()\` layouts + named placeholders + sections, then apply theme XML colors).
- **Existing deck / template**: Unpack ZIP -> inspect thumbnail grid + slide text -> finish ALL structural add/delete/reorder edits before editing slide text -> use \`defusedxml.minidom\` (never \`ElementTree\`) -> rezip from inside directory.

Critical pptxgenjs footguns:
- Set \`pres.layout\` first (\`LAYOUT_16x9\` is 10"x5.625", \`LAYOUT_WIDE\` is 13.3"x7.5").
- Hex colors: NO \`#\`, NO 8-digit alpha (use \`transparency: 0-100\` on fills, \`opacity: 0-1\` on shadows).
- Never reuse one options/shadow object (mutated in place). Shadow \`offset >= 0\`. Use \`charSpacing\` (not \`letterSpacing\`).
- Every non-placeholder \`addText\` needs \`isTextBox: true\`. Keep charts native (\`addChart()\`); stacked bars forbid \`outEnd\` labels; secondary axes need BOTH \`valAxes\` and \`catAxes\`. Escape \`&\` in \`company\`/master titles.

Design & QA bar:
- One message per slide; 60-70% dominant color + 1-2 supports + 1 sharp accent; vary layouts; min 0.5" margins; safe fonts (Arial/Calibri/Cambria) for true-to-width QA; body >=14pt, titles 36-44pt.
- NO title underlines, NO edge color bars/accent stripes, NO literal \`•\` bullets, NO centered body text, NO unrequested beige/cream defaults.
- Run content QA (placeholder grep), XML validation (\`--original\` for templates), LibreOffice PDF -> \`pdftoppm\` images, and visually inspect every rendered slide.`,
    variables: [
      { name: 'deck_brief', label: 'Deck goal & audience', placeholder: '10-slide Q3 architecture review for VP Engineering with native metrics charts.' },
    ],
    anatomy: [
      { label: 'Corruption-proof footgun list', explanation: 'Blocks real PowerPoint repair triggers (#hex, 8-digit alpha, outEnd stacked labels, missing dual axes).' },
      { label: 'Theme & placeholder architecture', explanation: 'Produces editable PowerPoint decks instead of frozen absolute boxes.' },
      { label: 'Triple QA gate', explanation: 'Combines placeholder text check, XSD/chart validation, and rendered-image visual review.' },
    ],
    tags: ['pptx', 'slides', 'pptxgenjs', 'design', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/pptx/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/pptx/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-xlsx',
    title: 'Formula-Safe XLSX & Financial Model Build',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Builds Excel workbooks with live Excel-2007-safe formulas, color coding, explicit number formats, and LibreOffice recalc QA.',
    whenToUse: 'Creating or updating .xlsx/.xlsm financial models, KPI trackers, dashboards, or cleaned tabular spreadsheets.',
    avoidWhen: 'Standalone Python ETL pipelines or web HTML reports where no spreadsheet file is delivered.',
    prompt: `Build or edit this Excel workbook (.xlsx): {{task}}

Core contract:
- Use \`openpyxl\` for formulas/formatting, \`pandas\` for bulk tabular IO. Follow existing workbook conventions verbatim when editing.
- **Formulas, NEVER hardcoded totals**: Write \`=SUM(B2:B9)\`, not precomputed Python numbers. Put every assumption in its own labeled cell referenced by formulas, guard zero denominators, and keep formulas uniform across projection rows.
- **LibreOffice-safe formulas only**: Prefer classic Excel-2007 functions (\`SUMIFS\`, \`INDEX\`/\`MATCH\`, \`IFERROR\`, \`SUMPRODUCT\`). Prefix \`_xlfn.\` for \`TEXTJOIN\`, \`CONCAT\`, \`IFS\`, \`SWITCH\`, \`MAXIFS\`, \`MINIFS\`. Avoid \`XLOOKUP\`, \`XMATCH\`, \`SORT\`, \`FILTER\`, \`UNIQUE\`, \`SEQUENCE\`.

openpyxl & formatting rules:
- Reading a model requires two loads (formulas + \`data_only=True\`); NEVER save a \`data_only=True\` workbook. Pass \`keep_vba=True\` for \`.xlsm\`. Quote sheet names containing spaces. Write merged cells at top-left anchor only.
- Apply explicit \`number_format\` on every new formula cell. Financial defaults: blue inputs, black formulas, green cross-sheet links, red external links, yellow fill for key assumptions; currency \`$#,##0;($#,##0);-\`, percentages stored as fractions (\`0.15\` -> \`0.0%\`), years as text.
- On charts set \`roundedCorners = False\`, \`.overlay = False\` on title/legend, explicit axis visibility (\`delete = False\`), and \`crossAx = 500\` on \`DateAxis\`.

Mandatory recalc verification:
Recalculate via LibreOffice so cached values populate; verify ZERO formula errors (\`#REF!\`, \`#DIV/0!\`, \`#VALUE!\`, \`#NAME?\`, \`#N/A\`) and spot-check 2-3 formula outputs manually against expected math.`,
    variables: [
      { name: 'task', label: 'Spreadsheet task', placeholder: 'Create a 3-year SaaS ARR & burn financial model with Scenarios and Summary tabs.' },
    ],
    anatomy: [
      { label: 'Excel-2007 compatibility rail', explanation: 'Prevents #NAME? failures from dynamic-array formulas LibreOffice cannot evaluate.' },
      { label: 'Mandatory formula recalculation', explanation: 'Populates cached values so pandas/previewers do not read None for every formula cell.' },
      { label: 'Wall Street color convention', explanation: 'Separates hardcoded assumptions, formulas, cross-sheet links, and external links visually.' },
    ],
    tags: ['xlsx', 'excel', 'openpyxl', 'financial-model', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/xlsx/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/xlsx/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-skill-internal-comms',
    title: 'Internal Comms Format Router (3P / FAQ / Update)',
    sourceId: 'anthropic-docs',
    author: 'Anthropic Skills',
    authorHandle: 'anthropics/skills',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'Claude Opus 4.6'],
    summary: 'Routes internal updates into crisp company templates: 3P updates, leadership reports, newsletters, FAQs, or incident notes.',
    whenToUse: 'Writing weekly Progress/Plans/Problems updates, company newsletters, FAQ answers, leadership notes, or incident summaries.',
    avoidWhen: 'External legal contracts, PR releases, or technical RFCs needing deep design critique.',
    prompt: `Draft this internal communication:
Type (auto-detect if blank or "auto-detect"): {{comm_type}}
Audience: {{audience}}

Raw notes / facts:
{{raw_notes}}

Workflow:
1. **Classify the format**:
   - **3P Update**: Progress (shipped outcomes), Plans (next committed milestones), Problems (blockers + asks).
   - **Company Newsletter**: Highlights, key metrics/wins, cross-team shoutouts, upcoming dates.
   - **FAQ Answers**: Direct answer first, concise supporting detail, owner/link for follow-up.
   - **Status / Leadership / Incident Report**: Headline status, impact, root cause or key decision needed, next checkpoint.
   If the desired format is ambiguous, ask one clarifying question before drafting.
2. **Ground strictly in supplied facts**: Flag missing metrics, owners, or dates as \`[TBD]\` instead of inventing them.
3. **Executive scannability**: Lead with the takeaway, use crisp active-voice bullets, cut corporate fluff, and match the audience's altitude.`,
    variables: [
      { name: 'comm_type', label: 'Communication type', placeholder: '3P update / newsletter / FAQ / incident report', defaultValue: 'auto-detect' },
      { name: 'audience', label: 'Target audience', placeholder: 'Engineering leadership & partner product teams' },
      { name: 'raw_notes', label: 'Raw bullet notes', placeholder: 'Paste raw commits, Slack notes, metrics, or incident timeline...' },
    ],
    anatomy: [
      { label: 'Format classification step', explanation: 'Selects the exact structure readers expect (3P, FAQ, newsletter, incident) before writing prose.' },
      { label: 'No-invention guard', explanation: 'Marks missing owners or dates as [TBD] instead of fabricating plausible status details.' },
      { label: 'Altitude matching', explanation: 'Calibrates detail level for leadership scans vs operational teammates.' },
    ],
    tags: ['internal-comms', '3p-update', 'newsletter', 'faq', 'official-skill'],
    originNote: 'Distilled from anthropics/skills skills/internal-comms/SKILL.md.',
    sourceUrl: 'https://github.com/anthropics/skills/blob/main/skills/internal-comms/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
];

export default ANTHROPIC_DOCS_PROMPTS;

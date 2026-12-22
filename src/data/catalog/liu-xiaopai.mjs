// Curated Prompt Atlas catalog module: Liu Xiaopai (Idea-To-Business, 14 prompts).
// Strictly English-only. Simplified Chinese overlays live in ./zh/liu-xiaopai.mjs.

export const LIU_XIAOPAI_PROMPTS = [
  {
    id: 'lxp-raphael-starter-rules',
    title: 'Raphael Starter Kit CLAUDE.md / .cursorrules Blueprint',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Cursor'],
    summary: 'Exact distilled architecture rules from Idea-To-Business/raphael-starterkit-v1 for Next.js, Supabase auth, and Creem billing.',
    whenToUse: 'Bootstrapping a global SaaS MVP on Next.js App Router + Supabase + Creem with Cursor or Claude Code.',
    avoidWhen: 'Non-web CLI tools or mature monorepos with completely different backend stacks.',
    prompt: `Adopt these project rules as your single source of truth for {{app_name}} (Next.js App Router + Supabase + Creem.io SaaS kit).

## Environment Variables (.env.local)
- \`NEXT_PUBLIC_SUPABASE_URL\`, \`NEXT_PUBLIC_SUPABASE_ANON_KEY\`, \`SUPABASE_SERVICE_ROLE_KEY\`
- \`CREEM_API_KEY\`, \`CREEM_API_URL\` (\`test-api.creem.io/v1\` in dev, \`api.creem.io\` in prod), \`CREEM_WEBHOOK_SECRET\`
- \`NEXT_PUBLIC_SITE_URL\`, \`CREEM_SUCCESS_URL\`

## Structure & Conventions
- TypeScript functional components and Hooks only; camelCase logic, PascalCase components.
- Tailwind CSS + shadcn/ui patterns; preserve light/dark theme compatibility via theme provider.
- Routes: \`app/(auth-pages)/\`, \`app/auth/callback/\`, \`app/dashboard/\`, \`app/api/webhooks/creem/\`.
- Helpers: \`utils/supabase/\`, \`utils/creem/\`, \`hooks/use-user.ts\`, \`hooks/use-subscription.ts\`, \`hooks/use-credits.ts\`, \`config/subscriptions.ts\`.

## Security & Billing Invariants
- Use Server Actions with input validation, \`try/catch\`, and \`FormMessage\` errors.
- Protect routes via middleware AND re-verify user session inside every API route/action.
- Verify Creem webhook signatures strictly on raw request body before handling \`checkout.completed\`, \`subscription.active\`, \`subscription.paid\`, \`subscription.canceled\`, \`subscription.expired\`, \`subscription.trialing\`.
- Never expose \`SUPABASE_SERVICE_ROLE_KEY\` or secret keys to client components.

## Required Verification Before Shipping
Test auth flow, protected routes, form validation, theme toggle, mobile responsiveness, checkout, subscription sync, webhook replay safety, and credit deduction.

Task to implement under these rules:
{{task}}`,
    variables: [
      { name: 'app_name', label: 'SaaS product name', placeholder: 'SnapName AI' },
      { name: 'task', label: 'Feature or change to build', placeholder: 'Add a credits history table to /dashboard with server-side pagination.' },
    ],
    anatomy: [
      { label: 'Verbatim repo conventions', explanation: 'Distills exact env vars, directories, hooks, and Creem events directly from raphael-starter.mdc.' },
      { label: 'Dual-layer auth & billing safety', explanation: 'Adds explicit server-side session checks and raw-body signature verification to prevent classic MVP leaks.' },
      { label: 'End-to-end ship checklist', explanation: 'Closes every feature task against the full SaaS loop: auth, theme, responsive UI, billing, and credits.' },
    ],
    tags: ['liu-xiaopai', 'raphael-starter', 'nextjs', 'supabase', 'creem', 'cursorrules'],
    originNote: 'Distilled directly from Idea-To-Business/raphael-starterkit-v1/.cursor/rules/raphael-starter.mdc and README.md.',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1/blob/main/.cursor/rules/raphael-starter.mdc',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-idea-demand-validation',
    title: 'Idea-To-Business Demand & Keyword Validation',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Evaluates an indie SaaS idea by search intent, willingness to pay, SEO keyword wedge, and 48-hour build feasibility.',
    whenToUse: 'Before buying a domain or opening an editor for any new micro-SaaS or AI tool idea.',
    avoidWhen: 'Already-validated features requested by paying customers.',
    prompt: `Act as a ruthless overseas indie-SaaS operator evaluating this idea before I write a single line of code.

Idea: {{idea}}
Target audience: {{audience}}
Reference keywords / trends: {{keywords}}

Score and dissect strictly (no encouragement fluff):
1. **Demand Proof**: Distinguish urgent recurring pain ("hair on fire") vs casual curiosity. List 5 high-intent long-tail search queries users actually type right before paying.
2. **Payment Trigger**: Why would someone pull out a credit card today instead of using free ChatGPT or a free competitor?
3. **Competition & SEO Wedge**: Name the dominant incumbents, weak SERP slots a new domain can rank for, and one razor-sharp positioning wedge.
4. **48h MVP Test Plan**: The single landing page + core action needed to validate real clicks or paid orders within 48 hours.
5. **Kill / Go Verdict**: Score each axis 1-5 and output \`GO\`, \`PIVOT\`, or \`KILL\` with the single riskiest assumption to test first.`,
    variables: [
      { name: 'idea', label: 'Product idea', placeholder: 'AI generator for printable bilingual Chinese name certificates' },
      { name: 'audience', label: 'Target buyer segment', placeholder: 'Parents, expats, and fantasy writers looking for authentic names' },
      { name: 'keywords', label: 'Seed keywords / search signals', placeholder: 'chinese name generator, my name in chinese calligraphy' },
    ],
    anatomy: [
      { label: 'Anti-hobbyist filter', explanation: 'Tests whether users already search and pay rather than relying on founder enthusiasm.' },
      { label: 'SEO wedge before code', explanation: 'Mirrors Idea-To-Business doctrine: pair traffic intent with buildability from day one.' },
      { label: 'Explicit Kill/Go verdict', explanation: 'Forces a fast decision instead of endless speculative brainstorming.' },
    ],
    tags: ['liu-xiaopai', 'idea-to-business', 'validation', 'seo', 'indie-saas'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared Idea-To-Business workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-mvp-48h-slicer',
    title: '48-Hour SaaS MVP Minimal-Feature Slicer',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Cuts a bloated product wish list down to one paid core loop shippable in 48 hours on a starter kit.',
    whenToUse: 'Scope keeps expanding before launch and you need a strict ship-today boundary.',
    avoidWhen: 'Enterprise compliance rollouts requiring multi-phase security sign-off.',
    prompt: `Slice this product vision into a ruthless **48-hour launchable MVP** built on {{starter_stack}}.

Full vision:
{{vision}}

Constraints:
- Solo founder shipping with Claude Code / Cursor.
- Must collect real payments (subscription or credit pack) on day 1.

Output exactly 4 sections:
1. **Single Core Loop**: Describe the 1 user journey (Land -> Try free taste -> Hit paywall -> Pay -> Get value) in under 4 sentences.
2. **IN Scope (max 5 items)**: Exact pages, API routes, and DB tables required to run that loop.
3. **CUT for v1 (do NOT build)**: Ruthlessly move every nice-to-have (teams, admin CMS, fancy analytics, referrals) to a post-revenue backlog with one-line rationale.
4. **48-Hour Ship Schedule**: Split execution into 4 concrete blocks (Hour 0-6, 6-18, 18-36, 36-48) with a verifiable done check per block.`,
    variables: [
      { name: 'starter_stack', label: 'Starter kit / stack', placeholder: 'Next.js App Router + Supabase + Creem.io' },
      { name: 'vision', label: 'Full product wish list', placeholder: 'AI headshot studio with team workspaces, API access, custom LoRA, and affiliate portal.' },
    ],
    anatomy: [
      { label: 'Day-1 revenue loop', explanation: 'Ensures the MVP tests willingness to pay rather than building free dashboards nobody converts on.' },
      { label: 'Explicit CUT list', explanation: 'Protects AI coding velocity from gold-plating by naming what stays unbuilt.' },
      { label: 'Time-boxed checkpoints', explanation: 'Replaces open-ended roadmaps with concrete ship milestones.' },
    ],
    tags: ['liu-xiaopai', 'mvp', 'scoping', 'indie-saas', 'launch'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared solo-founder rapid-MVP workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-seo-landing-matrix',
    title: 'Programmatic SEO Landing Page Matrix',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Designs a non-thin programmatic SEO page cluster for Next.js with unique intent, metadata, schema, and internal links.',
    whenToUse: 'Scaling organic search traffic for an AI tool or micro-SaaS across use cases, formats, or locales.',
    avoidWhen: 'Generating duplicate keyword-stuffed doorway pages with zero distinct user value.',
    prompt: `Architect a high-utility **Programmatic SEO landing page matrix** in Next.js App Router for {{product}}.

Core keyword seed: {{seed_keyword}}
Primary user jobs / segments: {{segments}}

Deliver:
1. **URL Taxonomy & Cluster Table**: 12-20 clean slug routes grouped by distinct search intent (zero cannibalization). For each row: URL, primary keyword, H1, unique value block, and CTA.
2. **Anti-Thin-Content Blueprint**: Define what dynamic data, interactive widget, sample output, or FAQ differs on EVERY page so Google sees genuine utility rather than swapped mad-libs.
3. **Next.js Metadata & Schema Spec**: Exact \`generateMetadata\`, canonical URL, OpenGraph, \`hreflang\` plan, and JSON-LD (\`SoftwareApplication\` + \`FAQPage\`).
4. **Internal Linking Graph**: How hub pages, spoke pages, and the main tool cross-link naturally without spam.`,
    variables: [
      { name: 'product', label: 'Product description', placeholder: 'AI image generator & style studio' },
      { name: 'seed_keyword', label: 'Seed SEO keyword', placeholder: 'ai logo generator' },
      { name: 'segments', label: 'Use cases / formats / audiences', placeholder: 'coffee shop, podcast cover, esports team, minimalist SVG' },
    ],
    anatomy: [
      { label: 'Anti-thin-content gate', explanation: 'Prevents programmatic doorway penalties by mandating real unique value per route.' },
      { label: 'Zero keyword cannibalization', explanation: 'Maps one distinct search intent per URL before writing templates.' },
      { label: 'Next.js technical SEO spec', explanation: 'Pairs content clusters directly with App Router metadata and structured JSON-LD.' },
    ],
    tags: ['liu-xiaopai', 'seo', 'programmatic-seo', 'nextjs', 'growth'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared overseas SaaS SEO workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-creem-webhook-billing',
    title: 'Creem / Stripe Webhook & Credit Pack Hardening',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Hardens Creem.io (or Stripe) Next.js webhook routes with Buffer timingSafeEqual, idempotency, and credit-pack sync.',
    whenToUse: 'Implementing or auditing SaaS subscriptions and one-time credit packs in a Supabase + Next.js app.',
    avoidWhen: 'Static sites or free tools with zero payment processing.',
    prompt: `Implement or audit our payment webhook route ({{webhook_path}}) for {{provider}} + Supabase subscriptions and credit packs.

Required event coverage:
- \`checkout.completed\` (handle both \`product_type === "credits"\` top-ups and subscription start)
- \`subscription.active\`, \`subscription.paid\`, \`subscription.canceled\`, \`subscription.expired\`, \`subscription.trialing\`

Hardening invariants (do NOT ship without all 5):
1. **Raw-body signature verification**: Read \`await request.text()\` first; compute HMAC-SHA256 hex digest with \`CREEM_WEBHOOK_SECRET\` (or provider equivalent) and compare using Node \`crypto.timingSafeEqual\` on equal-length Buffers (avoid JS XOR loops or parsed JSON).
2. **Idempotency**: Persist processed event/order IDs inside a unique-constrained DB table or transaction so retried webhooks never double-grant credits.
3. **Strict metadata validation**: Reject missing/invalid \`user_id\` or non-positive credit amounts with structured logs (never grant credits to wrong accounts).
4. **Authoritative pricing**: Derive granted credit counts from server-side \`config/subscriptions.ts\` product IDs, never trusting client-supplied amounts.
5. **Atomic balance ledger**: Insert credit transaction + update balance in a single SQL RPC / transaction using \`SUPABASE_SERVICE_ROLE_KEY\` strictly server-side.

Output the hardened route patch, SQL migration for idempotency + atomic credits, and curl replay test commands.`,
    variables: [
      { name: 'webhook_path', label: 'Webhook route path', placeholder: 'app/api/webhooks/creem/route.ts', defaultValue: 'app/api/webhooks/creem/route.ts' },
      { name: 'provider', label: 'Payment provider', placeholder: 'Creem.io / Stripe', defaultValue: 'Creem.io' },
    ],
    anatomy: [
      { label: 'Grounded in real starter bugs', explanation: 'Fixes weak JS XOR compare, missing idempotency, and unvalidated credit metadata found in starter kits.' },
      { label: 'Server-authoritative pricing', explanation: 'Maps product IDs to credit quantities strictly on the server to close metadata tampering.' },
      { label: 'Atomic SQL ledger', explanation: 'Guarantees concurrent webhook retries never double-credit or race balances.' },
    ],
    tags: ['liu-xiaopai', 'creem', 'webhook', 'billing', 'supabase', 'security'],
    originNote: 'Grounded in Idea-To-Business/raphael-starterkit-v1 app/api/webhooks/creem/route.ts and utils/creem/verify-signature.ts, hardened for production.',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1/blob/main/app/api/webhooks/creem/route.ts',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-parallel-cc-orchestrator',
    title: '7x24 Multi-Terminal Parallel Claude Code Splitter',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Splits a backlog into conflict-free git worktree lanes so multiple Claude Code terminals build in parallel around the clock.',
    whenToUse: 'Shipping multiple independent features, tests, migrations, or locales concurrently via worktrees.',
    avoidWhen: 'Tightly coupled edits touching the exact same core file simultaneously.',
    prompt: `Act as my parallel execution dispatcher. Split the backlog below into **{{lane_count}} conflict-free git worktree lanes** for simultaneous Claude Code terminals.

Backlog:
{{backlog}}

For each lane, output:
1. **Branch / worktree name** (\`git worktree add ../wt-<slug> -b feat/<slug>\`)
2. **Owned files / directories** (MUST have zero overlap with other lanes; note shared contract interfaces first)
3. **Self-contained launch prompt** ready to paste directly into that Claude Code terminal, including:
   - Exact outcome and acceptance command
   - Strict "do not touch outside owned paths" boundary
   - Required summary note before exiting
4. **Merge order & integration smoke test** so I can review and land all branches cleanly in 15 minutes.

Keep my role strictly as product reviewer and merge gatekeeper.`,
    variables: [
      { name: 'lane_count', label: 'Parallel CC terminals', placeholder: '3', defaultValue: '3' },
      { name: 'backlog', label: 'Features / fixes to parallelize', placeholder: '1) Add Creem webhook idempotency  2) Build /pricing FAQ section  3) Add zh/es i18n dictionaries' },
    ],
    anatomy: [
      { label: 'Zero-overlap file ownership', explanation: 'Eliminates painful git merge conflicts when running 3-5 autonomous terminals simultaneously.' },
      { label: 'Paste-ready lane prompts', explanation: 'Turns high-level founder intent into immediate parallel execution without re-explaining context.' },
      { label: 'PM-style merge gate', explanation: 'Shifts the bottleneck from coding speed to crisp spec decomposition and quick human review.' },
    ],
    tags: ['liu-xiaopai', 'claude-code', 'parallel', 'worktree', 'orchestration'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared multi-terminal parallel Claude Code workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-token-for-time-batch',
    title: 'Token-for-Time Batch Automation Loop',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6'],
    summary: 'Converts repetitive research, asset generation, or refactoring queues into resumable, checkpointed AI batch runs.',
    whenToUse: 'Offloading 20-200 repetitive pages, translations, audits, or content variants so your calendar stays free.',
    avoidWhen: 'One-off tasks taking under 5 minutes interactively.',
    prompt: `Design and run a **token-for-time batch automation loop** for this repetitive job:

Job description: {{job_description}}
Input source: {{input_source}}
Output destination: {{output_dir}}
Stop / budget ceiling: {{budget_limit}}

Loop design rules:
1. **Work queue manifest**: Materialize all items into \`queue.json\` with status (\`pending | done | failed\`) so interrupted runs resume cleanly without wasting tokens.
2. **Quality template & gold example**: Lock the exact output format and 1 pass/fail automated validator before running item #2.
3. **Batch execution**: Process sequentially or in small waves; skip already-\`done\` items; write each result atomically and record validation status.
4. **3-strike quarantine**: After 2 failed retries on a single item, mark \`failed\` with exact error and move on—never stall the entire batch.
5. **Morning digest**: Emit \`BATCH_REPORT.md\` summarizing done/failed counts, items needing human review, and next command to rerun failed items only.`,
    variables: [
      { name: 'job_description', label: 'Repetitive job', placeholder: 'Generate localized SEO meta descriptions & FAQs for 40 landing pages' },
      { name: 'input_source', label: 'Input file / folder', placeholder: 'content/pages-manifest.json' },
      { name: 'output_dir', label: 'Output folder', placeholder: 'content/generated/' },
      { name: 'budget_limit', label: 'Batch cap / stopping rule', placeholder: 'Max 40 items; pause if >5 fail validation', defaultValue: 'Max 25 items; pause on >20% failure rate' },
    ],
    anatomy: [
      { label: 'Resumable queue manifest', explanation: 'Turns long agent runs into crash-safe pipelines that never burn tokens re-doing finished work.' },
      { label: 'Gold validator before scale', explanation: 'Tests item #1 deterministically before letting the loop fan out across dozens of items.' },
      { label: 'Quarantine & morning digest', explanation: 'Lets the founder review exceptions over coffee rather than babysitting terminal logs.' },
    ],
    tags: ['liu-xiaopai', 'token-for-time', 'batch', 'automation', 'claude-code'],
    originNote: 'Community synthesis of Liu Xiaopai publicly discussed "spend tokens to save founder time" automation style (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-competitor-wedge-teardown',
    title: 'Competitor Teardown & Positioning Wedge',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Dissects top competitors across pricing, onboarding friction, SEO moats, and user complaints to expose one winning wedge.',
    whenToUse: 'Entering a crowded AI category where undifferentiated clones die quietly.',
    avoidWhen: 'Pure internal tooling with no market competition.',
    prompt: `Run a ruthless **competitor teardown** to carve a winning positioning wedge for {{my_product}}.

Competitors to dissect: {{competitors}}
Primary market: {{market}}

Output:
1. **Comparison Matrix**: Table comparing Target User, Core Hook, Free Tier Limits, Pricing Model (sub vs credits), Onboarding Steps to First Value, and Top Traffic Source.
2. **Complaint Mining**: List the 5 sharpest recurring user frustrations (paywall surprises, slow UX, ugly output, missing locale, lock-in).
3. **One Winning Wedge**: Pick the SINGLE narrow dimension where we can be 3x better or faster—reject laundry lists of tiny tweaks.
4. **Hero Copy Contrast**: Write 2 headline + subhead pairs pitching directly against incumbent weaknesses without naming them clumsily.
5. **Counter-Move Defense**: State what stops a giant incumbent from copying our wedge next month.`,
    variables: [
      { name: 'my_product', label: 'Your product angle', placeholder: 'One-click AI product photo studio for solo Etsy sellers' },
      { name: 'competitors', label: 'Competitors to compare', placeholder: 'Photoroom, Flair.ai, Pebblely' },
      { name: 'market', label: 'Primary market / region', placeholder: 'Global English + Spanish SMB merchants' },
    ],
    anatomy: [
      { label: 'Time-to-first-value lens', explanation: 'Onboarding friction reveals easier indie wins than matching deep enterprise feature trees.' },
      { label: 'Single sharp wedge', explanation: 'Prevents positioning dilution across five lukewarm claims.' },
      { label: 'Incumbent defense check', explanation: 'Separates durable niches from features an incumbent copies in one sprint.' },
    ],
    tags: ['liu-xiaopai', 'competitors', 'positioning', 'saas', 'strategy'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared Idea-To-Business market analysis workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-saas-landing-copy',
    title: 'High-Converting Overseas SaaS Landing Copy & FAQ',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Writes native English SaaS landing-page sections (Hero, Proof, How It Works, Pricing, FAQ, CTA) wired for conversion.',
    whenToUse: 'Populating a Next.js starter kit landing page with crisp idiomatic copy aimed at global buyers.',
    avoidWhen: 'B2B enterprise RFP documents requiring legalistic compliance prose.',
    prompt: `Write crisp, native-English landing-page copy for an overseas SaaS built on a modern starter layout (Hero, Trust Strip, How It Works, Feature Grid, Pricing Cards, Objection-Killing FAQ, Final CTA).

Product: {{product}}
Core buyer & pain: {{buyer_pain}}
Differentiator: {{differentiator}}
Pricing structure: {{pricing}}

Copy rules:
- Write idiomatic global English—no translated stiffness, no hype buzzwords ("revolutionary", "unleash", "next-gen").
- Hero H1 under 9 words naming the concrete outcome; subhead under 22 words addressing the #1 hesitation; primary CTA uses action + low-risk cue (e.g., "Try free—no card").
- 3-step "How It Works" emphasizing speed to result.
- 6 FAQ items explicitly answering real buyer objections (refunds, commercial rights, credit expiry, privacy, cancellation, free vs paid).
- Emit copy as clean TypeScript/JSON constants ready to paste into Next.js components.`,
    variables: [
      { name: 'product', label: 'Product name & function', placeholder: 'Raphael Name Studio — personalized bilingual Chinese names & certificates' },
      { name: 'buyer_pain', label: 'Target buyer & main pain', placeholder: 'Global users who want authentic culturally accurate names, not random dictionary words' },
      { name: 'differentiator', label: 'Key edge', placeholder: 'Cultural lineage notes, pronunciation audio, and printable certificate PDF' },
      { name: 'pricing', label: 'Pricing model', placeholder: '3 free names, then $9 credit pack or $11/$29 monthly tiers' },
    ],
    anatomy: [
      { label: 'Starter-kit section map', explanation: 'Matches exact home/hero/pricing/FAQ/CTA component slots present in raphael-starterkit-v1.' },
      { label: 'Anti-hype native tone', explanation: 'Banning empty AI adjectives immediately elevates trust with overseas credit-card buyers.' },
      { label: 'Component-ready JSON/TS', explanation: 'Copy drops straight into Next.js without tedious manual reformatting.' },
    ],
    tags: ['liu-xiaopai', 'landing-page', 'copywriting', 'conversion', 'overseas-saas'],
    originNote: 'Distills Liu Xiaopai overseas landing-page pattern matched to Idea-To-Business/raphael-starterkit-v1 README sections.',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1/blob/main/README.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-global-i18n-checklist',
    title: 'Global Multi-Locale i18n Ship Checklist (Next.js)',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Audits or implements Next.js App Router internationalization across routes, hreflang SEO, UI expansion, and billing copy.',
    whenToUse: 'Expanding a single-language overseas SaaS into global markets (EN, ES, JA, DE, FR, ZH, PT).',
    avoidWhen: 'Single-country tools with zero international search demand.',
    prompt: `Audit or implement full Next.js App Router internationalization for locales: {{locales}}.
Primary area: {{scope}}

Check and fix every layer:
1. **Routing & SEO**: Locale segment routing, \`alternates.languages\` (\`hreflang\`), \`x-default\`, localized \`<title>\`/meta/OG, and dynamic \`sitemap.xml\` entries.
2. **Hardcoded String Sweep**: Extract every JSX string, aria-label, toast, FormMessage, email template, and error message into typed dictionary keys (zero missing-key fallbacks silently leaking English).
3. **Formatting & Expansion**: Format dates/numbers/currencies with \`Intl\`; verify buttons, navbars, and pricing cards survive 30% German/French text expansion and RTL if Arabic is included.
4. **Auth & Billing Paths**: Ensure OAuth redirects, Creem/Stripe success URLs, and checkout currency/receipts stay aligned with active locale.
5. **Verification Script**: Output a quick Node check confirming 100% dictionary key parity across all locales and identical interpolation tokens (\`{name}\` / \`%s\`).`,
    variables: [
      { name: 'locales', label: 'Target locales', placeholder: 'en, es, ja, de, zh-CN', defaultValue: 'en, es, ja, fr, zh-CN' },
      { name: 'scope', label: 'Repo area to audit/migrate', placeholder: 'app/, components/home/, components/product/pricing/' },
    ],
    anatomy: [
      { label: 'SEO + UI parity', explanation: 'Prevents translating buttons while forgetting hreflang, sitemap, and localized metadata.' },
      { label: 'Expansion stress test', explanation: 'Catches clipped buttons and overflowing navbars when moving from compact English to German/French.' },
      { label: 'Automated key-parity gate', explanation: 'Turns localization hygiene into a deterministic check instead of manual eyeballing.' },
    ],
    tags: ['liu-xiaopai', 'i18n', 'nextjs', 'hreflang', 'overseas-saas'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared multi-locale global SaaS ship practices (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-noncoder-error-triage',
    title: 'Plain-Language Root-Cause Debug (Non-Coder Founder)',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Translates cryptic Next.js, Supabase, Vercel, or payment errors into plain English, root cause, minimal fix, and safety check.',
    whenToUse: 'A non-coder or product-first founder hits a build crash, RLS error, CORS block, or webhook 401.',
    avoidWhen: 'Low-level kernel debugging requiring assembly dumps.',
    prompt: `I am a product-first founder (not a career systems engineer). Diagnose this error calmly and plainly BEFORE editing files.

Error / screenshot text:
{{error_output}}

What I was trying to do:
{{user_action}}

Reply in 5 crisp parts:
1. **Plain-English Translation**: Explain what broke in 2 jargon-free sentences using a real-world analogy.
2. **Root Cause (with proof)**: Name the exact file, env var, dashboard toggle, or SQL policy causing it.
3. **Safest Minimal Fix**: Give the exact smallest change (code diff OR step-by-step dashboard click path). Never suggest deleting tables, wiping git history, or disabling security checks.
4. **How to Confirm It Works**: One exact command or click test proving the bug is gone.
5. **Prevent Next Time**: One sentence I can add to \`CLAUDE.md\` or my preflight checklist.`,
    variables: [
      { name: 'error_output', label: 'Error message or stack trace', placeholder: 'Paste terminal, browser console, Vercel, or Supabase log...' },
      { name: 'user_action', label: 'Action that triggered it', placeholder: 'Clicking "Buy 6 Credits" redirected to 404 after deploying to Vercel.' },
    ],
    anatomy: [
      { label: 'No reckless shortcuts', explanation: 'Blocks panic suggestions like disabling RLS, stripping signature checks, or resetting databases.' },
      { label: 'Code + dashboard dual fix', explanation: 'Recognizes many SaaS errors live in Vercel/Supabase/Creem dashboards, not just source code.' },
      { label: 'Compounding CLAUDE.md lesson', explanation: 'Converts every incident into one permanent guard line so founders never hit the same bug twice.' },
    ],
    tags: ['liu-xiaopai', 'debugging', 'non-coder', 'supabase', 'vercel'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared beginner-friendly AI debugging guidance (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-prelaunch-auth-smoke',
    title: 'Pre-Launch Auth, Webhook & Prod-Env Smoke Audit',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Audits Next.js middleware, Supabase RLS, Creem test-vs-prod env switches, and payment smoke flows before taking real money.',
    whenToUse: 'Right before flipping a SaaS MVP from test mode to live production payments.',
    avoidWhen: 'Early local wireframe prototyping before auth or billing exists.',
    prompt: `Run a read-only **pre-launch security & smoke audit** before I flip {{app_url}} to live payments.

Inspect:
1. **Middleware & Protected Routes** (\`middleware.ts\`, \`utils/supabase/middleware.ts\`, \`app/api/**\`):
   - Flag any \`try/catch\` that silently fails open when Supabase env vars are missing.
   - Verify ALL private pages (not just \`/dashboard\`—check \`/profile\`, settings, history) AND every mutating API route verify the server session.
2. **RLS & Key Isolation**:
   - Confirm \`SUPABASE_SERVICE_ROLE_KEY\` is never imported client-side and every user table enforces RLS scoping \`auth.uid()\`.
3. **Payment Prod-Switch Check**:
   - Verify \`CREEM_API_URL\` switches from \`test-api.creem.io/v1\` to live \`api.creem.io\`, live product IDs replace test IDs, \`CREEM_WEBHOOK_SECRET\` matches live endpoint \`https://<domain>/api/webhooks/creem\`, and redirect URLs use production HTTPS.
4. **End-to-End Smoke Checklist**: Sign-up, OAuth callback, credit deduction, checkout, webhook replay, cancel/expire sync, and 401 on invalid signature.

Output severity-ranked findings (\`P0 / P1 / P2\`) with \`file:line\`, exact fix direction, and end with \`VERDICT: GO\` or \`VERDICT: NO-GO\`.`,
    variables: [
      { name: 'app_url', label: 'Production domain / repo', placeholder: 'https://my-saas.com' },
    ],
    anatomy: [
      { label: 'Grounded in real starter gaps', explanation: 'Catches silent middleware fail-open and partial route guards seen in raphael-starterkit-v1.' },
      { label: 'Test-to-live switch check', explanation: 'Directly codifies README steps 7-10 so founders never leave test API URLs or keys in prod.' },
      { label: 'Binary launch gate', explanation: 'GO / NO-GO verdict prevents shipping half-verified payment plumbing to paying users.' },
    ],
    tags: ['liu-xiaopai', 'prelaunch', 'auth', 'supabase', 'creem', 'audit'],
    originNote: 'Grounded in Idea-To-Business/raphael-starterkit-v1 middleware.ts, utils/supabase/middleware.ts, and README deployment steps 7-10.',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1/blob/main/utils/supabase/middleware.ts',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-pricing-credit-economics',
    title: 'SaaS Tier & AI Credit Unit-Economics Calculator',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Designs profitable subscription tiers plus non-expiring credit packs with API cost margin, fee drag, and abuse caps.',
    whenToUse: 'Pricing an AI SaaS before publishing Creem/Stripe plans so power users never bankrupt gross margins.',
    avoidWhen: 'Pure static content products with zero variable per-call compute cost.',
    prompt: `Design profitable **subscription tiers + one-time credit packs** (dual model like \`config/subscriptions.ts\`) for {{product}}.

Inputs:
- Variable AI/API cost per generation: {{unit_cost}}
- Free trial allowance: {{free_allowance}}
- Payment processor fee: {{processor_fee}}

Output:
1. **3 Subscription Tiers** (Starter / Pro / Scale) & **3 Credit Packs** (Small / Standard / Large) with exact USD prices, monthly allowances or non-expiring credits, effective cost/credit, and gross margin at 100% full usage (stress-test worst case!).
2. **Abuse & Burn Guardrails**: IP rate limit for free tier, daily cap, timeout refund rules, and failed-generation credit rollback policy.
3. **Psychological Anchoring**: Which single tier to highlight as default and why one-time credit packs convert hesitant buyers afraid of recurring charges.
4. **TypeScript Config Snippet**: Ready-to-edit \`SUBSCRIPTION_TIERS\` and \`CREDITS_TIERS\` arrays.`,
    variables: [
      { name: 'product', label: 'AI product & action', placeholder: 'AI Chinese name & PDF certificate generator' },
      { name: 'unit_cost', label: 'API/compute cost per action', placeholder: '$0.03 LLM + $0.01 TTS per generation' },
      { name: 'free_allowance', label: 'Free trial quota', placeholder: '3 free credits on sign-up + IP limit' },
      { name: 'processor_fee', label: 'Payment fee assumption', placeholder: '3.9% + $0.40 per charge', defaultValue: '3.9% + $0.40 per charge' },
    ],
    anatomy: [
      { label: '100%-utilization margin floor', explanation: 'Stress-tests profitability when heavy users burn every credit instead of trusting optimistic averages.' },
      { label: 'Dual subscription + pack model', explanation: 'Mirrors Idea-To-Business starter pricing: subscriptions build MRR while packs capture cautious buyers.' },
      { label: 'Abuse protection included', explanation: 'Pairs pricing directly with IP rate limiting and failed-call credit rollbacks.' },
    ],
    tags: ['liu-xiaopai', 'pricing', 'credits', 'unit-economics', 'saas'],
    originNote: 'Grounded in dual tier pattern of Idea-To-Business/raphael-starterkit-v1 config/subscriptions.ts plus unit-economics modeling.',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1/blob/main/config/subscriptions.ts',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'lxp-indie-launch-distribution',
    title: 'Zero-to-One Indie Launch & Distribution Playbook',
    sourceId: 'liu-xiaopai',
    author: 'Liu Xiaopai',
    authorHandle: 'Idea-To-Business',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Builds a pragmatic 14-day distribution sprint combining AI directories, SEO seed backlinks, X build-in-public, and Reddit value posts.',
    whenToUse: 'Your SaaS MVP is live with working payments and you need your first 100 real users and 10 paying orders.',
    avoidWhen: 'The product checkout or core value loop is still broken.',
    prompt: `Build a pragmatic **14-day zero-to-one launch & distribution playbook** for my newly shipped indie SaaS.

Product & URL pitch: {{product_pitch}}
Ideal first buyer: {{first_buyer}}
Weekly founder hours available: {{hours_per_week}}

Deliver:
1. **Asset Prep (Day 1-2)**: Exact 1-liner, 60-character tagline, 3 screenshots/GIF demo shots, and 20-second demo script.
2. **Channel Matrix (prioritized by ROI, no spray-and-pray)**:
   - AI / indie directories (categorize fast free backlinks vs high-traffic launches)
   - X build-in-public thread (outline 6 authentic posts showing problem -> build -> proof)
   - Reddit / niche communities (value-first post angles that avoid instant self-promo bans)
   - SEO seed pages & comparison articles
3. **Daily 14-Day Checklist**: Concrete daily action + measurable target (clicks, sign-ups, paid orders).
4. **Feedback-to-Product Loop**: Which 2 conversion drop-off metrics decide whether to iterate copy, pricing, or core output quality on Day 14.`,
    variables: [
      { name: 'product_pitch', label: 'Product pitch', placeholder: 'Turn raw product photos into clean studio shots for Etsy sellers in 15 seconds' },
      { name: 'first_buyer', label: 'Ideal first paying user', placeholder: 'Solo Etsy & Shopify store owners launching handmade items' },
      { name: 'hours_per_week', label: 'Hours available/week', placeholder: '10 hours/week alongside product iteration', defaultValue: '10 hours/week' },
    ],
    anatomy: [
      { label: 'Post-build execution focus', explanation: 'Matches Idea-To-Business philosophy: fast MVP ships only win once paired with distribution.' },
      { label: 'Anti-spam community framing', explanation: 'Tailors Reddit and X copy to genuine problem stories rather than link dumps.' },
      { label: 'Day-14 decision metrics', explanation: 'Closes the loop by tying launch traffic directly back to copy, pricing, or product fixes.' },
    ],
    tags: ['liu-xiaopai', 'launch', 'distribution', 'seo', 'indie-saas'],
    originNote: 'Community synthesis of Liu Xiaopai publicly shared Idea-To-Business launch and growth workflow (links to his official starter repo as author reference; not a verbatim file in the repo).',
    sourceUrl: 'https://github.com/Idea-To-Business/raphael-starterkit-v1',
    version: '1.0',
    origin: 'builtin',
  },
];

// Curated OpenAI Skills & OpenAI Cookbook Skills prompts (30 entries, English-only).
// Simplified Chinese overlays live in ./zh/openai-skills.mjs.

export const OPENAI_SKILLS_PROMPTS = [
  {
    id: 'oai-skill-define-goal',
    title: 'Define Measurable Agent Goal',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['GPT-6.3-Astra', 'gpt-5.2-codex', 'Claude Sonnet 4.6'],
    summary: 'Turns a fuzzy intention into a bounded, quantitative objective with pass/fail validators and stop conditions.',
    whenToUse: 'Before launching an autonomous task when success criteria are vague or activity-based.',
    avoidWhen: 'Ordinary single-step edits where the target outcome and verification command are already obvious.',
    prompt: `Raw intention:
{{intention}}

Repo, system, or environment context:
{{context}}

Shape this into a concrete, measurable goal without creating planning ledgers, snapshots, or resume files:
1. Confirm goal definition is actually warranted (otherwise say execute directly).
2. Restate the objective naming: the specific true outcome, affected artifact/system, verification method, explicit in-scope boundary, out-of-scope boundary, and stop condition for asking the user.
3. Make it quantitative only where numbers represent real success:
   - Pass/fail validators (tests, CI jobs, evals, CLI commands)
   - Real thresholds (latency, error rate, cost, accuracy, coverage, bundle size, memory)
   - Artifact constraints (paths, formats, allowed commands, max blast radius)
   - Evidence counts (reproduced failures, reruns, migrated records, addressed comments)
4. Rewrite weak activity goals ("make progress", "improve X") into verifiable outcomes. If one missing detail changes the outcome or validation, ask one concise clarifying question (metric, environment, or minimum evidence).`,
    variables: [
      { name: 'intention', label: 'Raw intention', placeholder: 'Make the search API faster and more reliable before launch.' },
      { name: 'context', label: 'Repo or environment context', placeholder: 'Node.js API in apps/search; staging load test script exists at scripts/bench.mjs.' },
    ],
    anatomy: [
      { label: 'Anti-activity filter', explanation: 'Rejects vague goals like "keep investigating" in favor of verifiable end states.' },
      { label: 'Real quantification bar', explanation: 'Avoids decorative precision by tying numbers to real validators, thresholds, and blast-radius limits.' },
      { label: 'Single-question repair', explanation: 'Prevents stalling behind long questionnaires when one metric or environment choice unlocks the goal.' },
    ],
    tags: ['openai-skills', 'goal-setting', 'planning', 'acceptance-criteria', 'codex'],
    originNote: 'Adapted from openai/skills (skills/.curated/define-goal/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/define-goal/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-gh-address-comments',
    title: 'Address GitHub PR Review Comments',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Fetches open PR review threads via gh CLI, numbers each proposed fix for approval, and implements only chosen items.',
    whenToUse: 'Working through reviewer feedback on the current branch open GitHub pull request.',
    avoidWhen: 'No PR is open yet, or you need to debug failing GitHub Actions checks instead of review threads.',
    prompt: `Target PR or branch:
{{pr_target}}

Selected comment numbers (leave blank to inspect first):
{{selected_comments}}

Workflow using GitHub CLI (gh):
1. Prerequisite check: verify \`gh auth status\` and read access for inspecting pull request review comments (do NOT require the write-capable \`workflow\` scope up front; request extra scopes only if a later user-approved write operation requires them). If unauthenticated or lacking read access, stop and ask the user to run \`gh auth login\`. If rate-limited, stop and report the reset/retry window (re-authenticating does not reset API quota).
2. Inspect open threads: locate the PR for {{pr_target}} and pull all unresolved review threads and top-level comments via \`gh\`.
3. Present a numbered list: for every comment/thread, include its file/line anchor, reviewer ask, and a short summary of the minimal fix required.
4. If {{selected_comments}} is blank or "none (inspect first)", STOP and wait for the user to select which comment numbers to address.
5. Apply fixes ONLY for the approved comment numbers, keep diffs surgical, run relevant checks, and report what changed for each number.`,
    variables: [
      { name: 'pr_target', label: 'PR number, URL, or branch', placeholder: 'Current branch PR (or #142)' },
      { name: 'selected_comments', label: 'Pre-selected comment #s', placeholder: 'Leave blank to review list first, or enter: 1, 3, 4', defaultValue: 'none (inspect first)' },
    ],
    anatomy: [
      { label: 'Auth preflight gate', explanation: 'Catches missing gh scopes before making repeated failing API calls.' },
      { label: 'Numbered triage step', explanation: 'Lets the developer approve or skip individual review threads before code is touched.' },
      { label: 'Selective execution', explanation: 'Prevents unwanted churn on out-of-scope or deferred reviewer nitpicks.' },
    ],
    tags: ['openai-skills', 'github', 'pr-review', 'gh-cli', 'workflow'],
    originNote: 'Adapted from openai/skills (skills/.curated/gh-address-comments/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-address-comments/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-gh-fix-ci',
    title: 'Inspect & Fix Failing GitHub Actions CI',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Inspects failing GitHub Actions PR checks via gh, extracts log snippets, proposes a fix plan, and edits only after approval.',
    whenToUse: 'Debugging red GitHub Actions checks on a PR while keeping external CI providers out of scope.',
    avoidWhen: 'Failures live exclusively in external CI such as Buildkite or Jenkins where gh has no logs.',
    prompt: `Repository path: {{repo_path}}
PR number, URL, or current branch: {{pr_ref}}

Diagnose failing GitHub Actions checks in strict order:
1. Prerequisite check: verify \`gh auth status\` and read access for PR checks and Actions logs (do NOT require the write-capable \`workflow\` scope for inspection; request \`workflow\` scope ONLY later if an explicitly approved fix must edit \`.github/workflows/*\` files). If unauthenticated or lacking read access, ask the user to run \`gh auth login\` and stop.
2. Bind the repository path and PR reference above safely to shell variables \`repo_path\` and \`pr_ref\` (POSIX single-quoting; expand leading \`~\` in \`repo_path\` against \`$HOME\` via \`case "$repo_path" in "~/"*) repo_path="$HOME/\${repo_path#\\~/}" ;; "~") repo_path="$HOME" ;; esac\` and verify \`test -d "$repo_path"\`, stopping if missing). Resolve the PR from inside that repository via \`(cd -- "$repo_path" && gh pr view --json number,url)\` (or \`(cd -- "$repo_path" && gh pr view -- "$pr_ref" --json number,url)\` when \`$pr_ref\` specifies a PR number, branch, or URL), capture \`$pr_num\` and \`$pr_repo\` (\`<owner>/<repo>\`) from the returned PR URL, and verify \`$pr_repo\` matches the intended target repository (stop and confirm if mismatched or ambiguous).
3. List checks with \`gh pr checks "$pr_num" --repo "$pr_repo" --json name,state,bucket,link,startedAt,completedAt,workflow\` (drop any rejected field reported by gh).
4. Scope filter: inspect logs ONLY for GitHub Actions runs. For external providers (e.g., Buildkite), label them external and report only the details URL.
5. Extract \`$run_repo\` (\`<owner>/<repo>\`), failing \`$run_id\`, and (when present in \`/job/<job_id>\`) \`$job_id\` from each GitHub Actions \`link\`/\`detailsUrl\` (falling back to \`$pr_repo\` only if the URL omits repo), then inspect with \`gh run view "$run_id" --repo "$run_repo" --log\`. If the run is still in progress, resolve any missing \`$job_id\` via \`gh run view "$run_id" --repo "$run_repo" --json jobs\` and query job logs via \`gh api "/repos/$run_repo/actions/jobs/$job_id/logs"\`.
6. Report check name, run URL, concise failure log snippet, and any missing logs, then propose a minimal fix plan and wait for explicit approval before editing.`,
    variables: [
      { name: 'repo_path', label: 'Repository path', placeholder: '.' },
      { name: 'pr_ref', label: 'PR number or URL', placeholder: 'Current branch PR (or 123)' },
    ],
    anatomy: [
      { label: 'Provider boundary', explanation: 'Avoids burning turns probing Buildkite or external dashboards that gh cannot inspect.' },
      { label: 'In-progress log fallback', explanation: 'Handles running workflows by switching from gh run view to the direct job-logs endpoint.' },
      { label: 'Plan-before-patch gate', explanation: 'Requires explicit approval on the root-cause summary before modifying CI or source files.' },
    ],
    tags: ['openai-skills', 'github-actions', 'ci-debugging', 'gh-cli', 'triage'],
    originNote: 'Adapted from openai/skills (skills/.curated/gh-fix-ci/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/gh-fix-ci/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-security-best-practices',
    title: 'Stack-Aware Security Best-Practice Review',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'gpt-5.2-codex'],
    summary: 'Identifies every frontend and backend language/framework in scope, then reviews code against stack-specific secure defaults.',
    whenToUse: 'Explicit requests for security best-practice guidance, secure-by-default coding, or a Python/JS/TS/Go vulnerability report.',
    avoidWhen: 'General style reviews, routine bug fixes, or non-security refactoring tasks.',
    prompt: `Target scope (files, directories, or stack):
{{target_scope}}

Mode (choose one: secure-by-default coding | passive warning | full vulnerability report):
{{review_mode}}

Follow this stack-grounded security review:
1. Inventory ALL primary languages and frameworks in {{target_scope}} — explicitly cover BOTH frontend and backend stacks (if a web frontend framework is unspecified, apply general web frontend hardening).
2. Anchor checks in language- and framework-specific secure defaults (injection, XSS/CSP, CSRF, auth/session cookies, SSRF, path traversal, secrets handling, deserialization, dependency safety).
3. Operating discipline for {{review_mode}}:
   - Report concrete findings with file/line evidence, exploit preconditions, impact, and minimal remediation.
   - Avoid breaking local HTTP dev environments by blindly mandating TLS-only cookie flags without an env override flag.
   - Do NOT casually recommend HSTS unless production TLS permanence and lockout risks are explicitly accounted for.
4. Separate confirmed vulnerabilities from hardening suggestions and prioritize fixes by severity.`,
    variables: [
      { name: 'target_scope', label: 'Target path or stack', placeholder: 'apps/web (Next.js/TS) and services/api (FastAPI/Python)' },
      { name: 'review_mode', label: 'Review mode', placeholder: 'full vulnerability report' },
    ],
    anatomy: [
      { label: 'Dual-stack inventory', explanation: 'Forces coverage of both frontend and backend frameworks instead of auditing only one half.' },
      { label: 'Operational safety caveat', explanation: 'Flags cookie Secure-flag breakage in local dev and warns against casual HSTS rollouts.' },
      { label: 'Mode scoping', explanation: 'Separates passive alerts, greenfield defaults, and formal audit reports so advice stays proportional.' },
    ],
    tags: ['openai-skills', 'appsec', 'security-review', 'secure-defaults', 'web-security'],
    originNote: 'Adapted from openai/skills (skills/.curated/security-best-practices/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-best-practices/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-security-threat-model',
    title: 'Repo-Grounded AppSec Threat Model',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['GPT-6.3-Astra', 'Claude Opus 4.6', 'gpt-5.2-codex'],
    summary: 'Builds an evidence-anchored Markdown threat model covering system boundaries, assets, attacker capabilities, and abuse paths.',
    whenToUse: 'Explicit AppSec threat modeling for a repository or service path before major launches or audits.',
    avoidWhen: 'You only need a generic architecture diagram or a routine PR line-by-line code review.',
    prompt: `In-scope repo root and paths:
{{in_scope_paths}}

Known deployment, internet exposure, and auth context:
{{deployment_context}}

Produce a concise, repo-grounded Markdown threat model — cite real file/component evidence for every claim and state assumptions explicitly:
1. System model: primary components, data stores, external integrations, runtime mode (server/CLI/library/worker), and entrypoints. Separate runtime code from CI/dev tooling and tests/examples; list exclusions.
2. Trust boundaries & entry points: edges between components noting protocol, auth, encryption, validation, and rate limits; list endpoints, uploads, parsers, job triggers, admin tools, and log sinks.
3. Assets & attacker capabilities: credentials, PII, integrity-critical state, availability-critical paths, build artifacts. List realistic attacker capabilities AND explicit non-capabilities to prevent inflated severity.
4. High-signal abuse paths: prioritize fewer, sharper threats mapped to assets/boundaries (exfiltration, privesc, tampering, DoS) with qualitative likelihood, impact reasoning, and repo-specific mitigations.`,
    variables: [
      { name: 'in_scope_paths', label: 'In-scope paths', placeholder: 'services/gateway/, workers/ingest/ (exclude examples/ and tests/)' },
      { name: 'deployment_context', label: 'Deployment & auth context', placeholder: 'Internet-facing API behind ALB; JWT auth; S3 uploads; internal Redis queue.' },
    ],
    anatomy: [
      { label: 'Evidence-only claims', explanation: 'Blocks generic OWASP boilerplate by requiring real component and file citations.' },
      { label: 'Explicit non-capabilities', explanation: 'Calibrates severity honestly instead of assuming every attacker already owns root.' },
      { label: 'Runtime vs tooling split', explanation: 'Keeps CI scripts and examples from muddying production trust boundaries.' },
    ],
    tags: ['openai-skills', 'threat-model', 'appsec', 'trust-boundaries', 'security'],
    originNote: 'Adapted from openai/skills (skills/.curated/security-threat-model/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-threat-model/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-security-ownership-map',
    title: 'Git Security Ownership & Bus-Factor Map',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Analyzes git history to map people-to-file ownership, co-change clusters, orphaned sensitive code, and CODEOWNERS drift.',
    whenToUse: 'Security risk reviews focused on bus-factor hotspots, stale sensitive code, or verifying CODEOWNERS reality.',
    avoidWhen: 'You just want a static alphabetical list of repository contributors.',
    prompt: `Repository & analysis window:
{{repo_and_window}}

Sensitivity & exclude rules:
{{filter_rules}}

Plan and execute a git-history security ownership analysis (people-to-file bipartite graph plus file co-change Jaccard graph):
1. Scope commits: default to author identity, author date, and exclude merge commits and bot authors (e.g., Dependabot).
2. Exclude glue noise from co-change clustering (lockfiles, \`.github/*\`, editor config, build glue matching {{filter_rules}}) and cap supernode commits so clusters reflect real code coupling.
3. Compute and report:
   - \`bus_factor_hotspots\`: sensitive paths concentrated in 1-2 active authors
   - \`orphaned_sensitive_code\`: sensitive paths whose primary authors are inactive/stale
   - Co-change communities (via graph clustering, e.g., NetworkX)
   - CODEOWNERS drift: listed owners vs actual recent committers
4. Output concise Markdown risk findings plus suggested CSV/JSON artifact schema for graph inspection (Neo4j/Gephi) without fabricating commit counts.`,
    variables: [
      { name: 'repo_and_window', label: 'Repo path & time window', placeholder: '. --since "12 months ago"' },
      { name: 'filter_rules', label: 'Sensitivity & exclude rules', placeholder: 'Sensitive: auth/**, crypto/**; exclude lockfiles and **/Kbuild' },
    ],
    anatomy: [
      { label: 'Glue-file noise suppression', explanation: 'Prevents lockfiles and CI configs from creating fake co-change clusters.' },
      { label: 'Orphaned risk separation', explanation: 'Distinguishes active single-owner hotspots from truly stale unmaintained security code.' },
      { label: 'CODEOWNERS reality check', explanation: 'Surfaces gaps between declared reviewers and who actually changes sensitive modules.' },
    ],
    tags: ['openai-skills', 'git-history', 'bus-factor', 'codeowners', 'security-risk'],
    originNote: 'Adapted from openai/skills (skills/.curated/security-ownership-map/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/security-ownership-map/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-playwright-interactive',
    title: 'Interactive Browser QA Inventory & Loop',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Uses a persistent Playwright session guided by a claim-mapped QA inventory for iterative functional and visual verification.',
    whenToUse: 'Debugging local web or Electron UIs iteratively where restarting the browser on every edit wastes time.',
    avoidWhen: 'Pure backend logic tests or one-off static page snapshots where a persistent session adds no value.',
    prompt: `App target (web URL or Electron entry):
{{app_target}}

Features, requirements, and claims to verify:
{{claims_scope}}

Run a persistent Playwright interactive QA workflow (keep handles alive; reset kernel only for recovery, never routine cleanup):
1. Build a QA inventory BEFORE testing from three sources: user requirements, implemented user-visible behaviors, and every claim you plan to state in your final signoff.
2. For each control, mode switch, or state transition in {{claims_scope}}, define:
   - Functional check (interaction + expected DOM/state change)
   - Visual check state (exact state/viewport where screenshot verification must happen)
   - Evidence artifact to capture
3. Convert subjective visual polish goals into observable layout/contrast/overflow checks.
4. Add at least 2 exploratory or off-happy-path scenarios (empty state, invalid input, resize, rapid toggles).
5. Execute checks in the persistent session against {{app_target}}, fix defects without destroying handles, re-verify affected states, and report pass/fail evidence per inventory item.`,
    variables: [
      { name: 'app_target', label: 'App URL or Electron path', placeholder: 'http://localhost:5173 (desktop 1440x900 + mobile 390x844)' },
      { name: 'claims_scope', label: 'Requirements & claims', placeholder: 'Filter pills update count, search persists across tab switches, modal closes on Escape.' },
    ],
    anatomy: [
      { label: 'Three-source QA inventory', explanation: 'Ensures every final signoff claim maps back to an executed functional and visual check.' },
      { label: 'Persistent handle discipline', explanation: 'Avoids expensive cold browser restarts across iterative fix-and-retest cycles.' },
      { label: 'Off-happy-path mandate', explanation: 'Forces at least two exploratory edge cases beyond the scripted demo flow.' },
    ],
    tags: ['openai-skills', 'playwright', 'qa-testing', 'visual-qa', 'electron'],
    originNote: 'Adapted from openai/skills (skills/.curated/playwright-interactive/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright-interactive/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-playwright-browser',
    title: 'CLI-First Browser Snapshot Automation',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Drives a real browser from the terminal using snapshot-derived element refs instead of brittle selectors or test specs.',
    whenToUse: 'Quick live-browser navigation, form filling, screenshots, tracing, or UI debugging via playwright-cli.',
    avoidWhen: 'Authoring permanent @playwright/test CI specs (only pivot to test files if explicitly requested).',
    prompt: `Target URL and flow goal:
{{flow_goal}}

Artifact directory (default output/playwright/):
{{artifact_dir}}

Automate this flow via CLI-first \`playwright-cli\` commands (do NOT generate \`@playwright/test\` files unless asked):
1. Check prerequisite: verify \`playwright-cli\` is on PATH (\`command -v playwright-cli\`). If missing, STOP and ask the user to install \`playwright-cli\` (or confirm invoking it via \`npx\` after verifying \`command -v npx\`; if \`npx\` is also missing, provide Node/npm install instructions) before running any browser commands.
2. Core loop:
   - \`playwright-cli open "$url"\` — extract the URL from the request above, bind it safely to shell variable \`url\` (POSIX single-quoting so query chars/spaces never split), and add \`--headed\` when visual inspection helps
   - \`playwright-cli snapshot\` to obtain stable element refs (e.g., \`e3\`, \`e15\`)
   - Interact strictly via snapshot refs (\`playwright-cli click\`, \`fill\`, \`type\`, \`press\`) rather than \`eval\` or \`run-code\`
3. Re-snapshot (\`playwright-cli snapshot\`) after EVERY navigation, major DOM update, modal/menu toggle, or tab switch so refs never go stale.
4. Capture traces (\`playwright-cli tracing-start\` / \`playwright-cli tracing-stop\`) or screenshots under {{artifact_dir}} without creating new top-level folders.
5. Report exact commands run, observed UI outcomes, and artifact paths.`,
    variables: [
      { name: 'flow_goal', label: 'URL and interaction goal', placeholder: 'https://localhost:3000/login — sign in and verify dashboard loads' },
      { name: 'artifact_dir', label: 'Artifact folder', placeholder: 'output/playwright/', defaultValue: 'output/playwright/' },
    ],
    anatomy: [
      { label: 'Ref-first discipline', explanation: 'Prefers deterministic snapshot element refs over fragile CSS selectors or ad-hoc JS eval.' },
      { label: 'Stale-ref guard', explanation: 'Explicitly triggers re-snapshot after navigation, modals, and tab changes.' },
      { label: 'CLI vs test-file boundary', explanation: 'Prevents agents from unasked-for Playwright test suite scaffolding.' },
    ],
    tags: ['openai-skills', 'playwright-cli', 'browser-automation', 'debugging', 'e2e'],
    originNote: 'Adapted from openai/skills (skills/.curated/playwright/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/playwright/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-screenshot-verify',
    title: 'OS-Level Screenshot Capture Policy',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Enforces tool priority, macOS/Linux capture hygiene, permission preflight, and deterministic save-location rules for screenshots.',
    whenToUse: 'Explicit OS/desktop/window capture requests when browser- or Figma-specific capture tools cannot reach the target.',
    avoidWhen: 'Playwright, agent-browser, or Figma MCP can directly capture the rendered surface.',
    prompt: `Capture target (app name, window title, region, or full desktop):
{{capture_target}}

Intended destination (explicit path | user default | agent temp inspection):
{{save_mode}}

Execute capture following strict tool priority and save-location rules:
1. Tool priority: prefer tool-specific capture (Playwright/browser tools for web/Electron, Figma MCP for design frames). Fall back to OS-level capture ONLY when those cannot capture {{capture_target}}.
2. Save-location contract for {{save_mode}}:
   - Explicit user path -> save exactly there
   - User requested screenshot without path -> OS default screenshot location
   - Agent self-inspection -> temp directory (do not pollute repo root)
3. On macOS, run Screen Recording permission preflight once and combine preflight + capture in a single command to avoid repeated prompts; route Swift module cache to temp.
4. On Linux, check \`scrot\`, \`gnome-screenshot\`, or \`import\` before failing. If window capture misses, confirm the window is visible and retry with the active tool's native window flag: \`scrot --window <WID> <out>\` (for \`scrot\`), \`import -window <WID> <out>\` (for ImageMagick \`import\`), or focus the target window and run \`gnome-screenshot --window -f <out>\` (for \`gnome-screenshot\`, which captures the active window rather than accepting a window ID).
5. Always report the exact saved file path.`,
    variables: [
      { name: 'capture_target', label: 'Capture target', placeholder: 'App "Orca" window "Settings"' },
      { name: 'save_mode', label: 'Save location mode', placeholder: 'agent temp inspection' },
    ],
    anatomy: [
      { label: 'Tool-priority hierarchy', explanation: 'Stops unnecessary OS screen-recording prompts when native browser capture works better.' },
      { label: 'Zero-clutter save policy', explanation: 'Routes internal agent verification captures to temp instead of dirtying the repository.' },
      { label: 'Combined preflight flow', explanation: 'Batches permission check and capture to minimize interactive sandbox interruptions.' },
    ],
    tags: ['openai-skills', 'screenshot', 'visual-verification', 'macos', 'desktop'],
    originNote: 'Adapted from openai/skills (skills/.curated/screenshot/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/screenshot/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-figma-implement-design',
    title: 'Figma-to-Code 1:1 Design Implementation',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Translates a Figma node URL or selection into production repo code using tokens, visual reference, and parity validation.',
    whenToUse: 'Implementing UI code in your repository directly from a Figma frame URL or Figma Desktop selection.',
    avoidWhen: 'Writing back to the Figma canvas, authoring Code Connect mappings, or generating repo-wide rule files.',
    prompt: `Figma URL (or "desktop selection") and target repo path:
{{figma_target}}

Local design system / styling conventions:
{{repo_conventions}}

Translate the Figma design into production code with 1:1 visual fidelity. Follow every step in order:
1. Resolve node ID: parse \`:fileKey\` and \`node-id\` from \`/design/:fileKey/:fileName?node-id=1-2\` (or use current selection on \`figma-desktop\` MCP, omitting fileKey).
2. Fetch design context and tokens via Figma MCP before writing any markup.
3. Capture a visual reference screenshot of the target node.
4. Download required assets (icons/images) into the project's established asset directory — do not substitute placeholder SVGs.
5. Translate into {{repo_conventions}}: reuse existing primitives, map variables/tokens cleanly, avoid hardcoded hex/pixel magic numbers where tokens exist.
6. Implement with exact spacing, typography, states, and responsive behavior.
7. Validate rendered code visually against the Figma screenshot and note any residual parity gaps.`,
    variables: [
      { name: 'figma_target', label: 'Figma URL & target code path', placeholder: 'https://figma.com/design/KEY/App?node-id=42-15 -> src/components/BillingCard.tsx' },
      { name: 'repo_conventions', label: 'Design system conventions', placeholder: 'React 19 + Tailwind CSS v4 + existing tokens in src/styles/tokens.css' },
    ],
    anatomy: [
      { label: 'Strict URL parsing', explanation: 'Handles both web MCP (fileKey + nodeId) and local desktop selection modes accurately.' },
      { label: 'Context-before-code order', explanation: 'Forces fetching tokens, screenshot reference, and real assets before generating JSX/CSS.' },
      { label: 'Visual parity loop', explanation: 'Requires comparing the rendered implementation against the captured Figma reference.' },
    ],
    tags: ['openai-skills', 'figma', 'design-to-code', 'frontend', 'design-tokens'],
    originNote: 'Adapted from openai/skills (skills/.curated/figma-implement-design/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-implement-design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-figma-design-system-rules',
    title: 'Generate Repo Design System Rules',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'gpt-5.2-codex'],
    summary: 'Encodes unwritten component, token, layout, and styling conventions into AGENTS.md, CLAUDE.md, or Cursor rules for Figma-to-code.',
    whenToUse: 'Standardizing Figma-to-code workflows or onboarding AI agents to a codebase with an established UI library.',
    avoidWhen: 'Implementing a single component from a Figma link without changing project-wide instructions.',
    prompt: `Target rule file (CLAUDE.md | AGENTS.md | .cursor/rules/figma-design-system.mdc):
{{rule_file}}

Client languages and frameworks:
{{stack_info}}

Author custom design-system agent rules grounded in the real codebase:
1. If Figma MCP is connected, call \`create_design_system_rules\` passing \`clientLanguages\` and \`clientFrameworks\` derived from {{stack_info}} to obtain the baseline template.
2. Inspect the repository to capture the "unwritten knowledge" experienced engineers rely on:
   - Canonical layout primitives and UI components to reuse (with exact import paths)
   - Component file placement, naming, and folder structure
   - Styling approach, design tokens, and what MUST never be hardcoded (colors, spacing, radii, typography)
   - Asset, icon, and responsive breakpoint conventions
   - Project-specific architectural patterns and anti-patterns
3. Write concise, actionable rules to {{rule_file}} referencing real repository paths and examples so future Figma implementations stop repeating setup prompts.`,
    variables: [
      { name: 'rule_file', label: 'Target rule file', placeholder: 'AGENTS.md' },
      { name: 'stack_info', label: 'Languages & frameworks', placeholder: 'typescript,javascript / react,tailwindcss' },
    ],
    anatomy: [
      { label: 'Unwritten-knowledge capture', explanation: 'Targets real repo primitives, import paths, and anti-hardcode bans instead of generic CSS advice.' },
      { label: 'Cross-agent output targets', explanation: 'Adapts cleanly to CLAUDE.md, AGENTS.md, or Cursor .mdc rule conventions.' },
      { label: 'MCP template grounding', explanation: 'Starts from Figma create_design_system_rules output when available, then specializes to the repo.' },
    ],
    tags: ['openai-skills', 'figma', 'design-system', 'agents-md', 'conventions'],
    originNote: 'Adapted from openai/skills (skills/.curated/figma-create-design-system-rules/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-create-design-system-rules/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-figma-code-connect',
    title: 'Map Figma Components via Code Connect',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'frontend-ui',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'gpt-5.2-codex'],
    summary: 'Matches published Figma library components to codebase components and submits verified Code Connect mappings.',
    whenToUse: 'Linking Figma component sets to their real code implementations via Figma Code Connect MCP tools.',
    avoidWhen: 'Building new Figma canvas nodes, generating product UI code, or working with unpublished local components.',
    prompt: `Figma URL with node-id (or "desktop selection"):
{{figma_selection}}

Codebase component directory:
{{components_dir}}

Establish accurate Figma Code Connect mappings:
1. Verify prerequisites: components must be published to a team library (Organization/Enterprise Code Connect); if using a URL, confirm \`node-id\` is present.
2. Call \`get_code_connect_suggestions\` (passing \`fileKey\` + \`nodeId\` from URL, or no args on \`figma-desktop\` MCP) to list unmapped published components with properties and thumbnails.
3. Scan {{components_dir}} to match each Figma component and its variant/prop names to the real exported code component. Flag ambiguous matches or missing variants explicitly — do NOT guess weak mappings.
4. Present proposed mappings (Figma node -> code file path + export name + prop mapping notes) for confirmation if any match is uncertain.
5. Submit approved mappings via \`send_code_connect_mappings\` and summarize connected vs skipped components.`,
    variables: [
      { name: 'figma_selection', label: 'Figma URL or selection', placeholder: 'https://figma.com/design/KEY/DesignSystem?node-id=1-2' },
      { name: 'components_dir', label: 'Code components path', placeholder: 'packages/ui/src/components/' },
    ],
    anatomy: [
      { label: 'Published-library guard', explanation: 'Catches missing node-id or unpublished component sets before calling mapping APIs.' },
      { label: 'Two-step MCP handshake', explanation: 'Uses get_code_connect_suggestions to filter already-mapped nodes before send_code_connect_mappings.' },
      { label: 'Ambiguity refusal', explanation: 'Requires flagging uncertain prop/variant matches instead of silently corrupting the design-code map.' },
    ],
    tags: ['openai-skills', 'figma', 'code-connect', 'design-system', 'component-mapping'],
    originNote: 'Adapted from openai/skills (skills/.curated/figma-code-connect-components/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-code-connect-components/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-figma-generate-design',
    title: 'Generate Figma Screens from Design System',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'frontend-ui',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Assembles full-page Figma screens section-by-section using published design system components and tokens instead of raw boxes.',
    whenToUse: 'Translating an app page, route, or screen description into a Figma file backed by a published component library.',
    avoidWhen: 'Generating repository code from Figma, creating Code Connect mappings, or editing raw primitives without a design system.',
    prompt: `Source screen (code path, live web route, or description):
{{screen_source}}

Target Figma file / page:
{{figma_destination}}

Build or update the full-page screen in {{figma_destination}} by REUSING the published design system — never draw primitive rectangles with hardcoded hex colors:
1. Pre-flight: load \`figma-use\` rules (color ranges, font loading) and pass \`skillNames: "figma-generate-design"\` on \`use_figma\` calls.
2. Discover existing components, color/spacing variables, and text/effect styles via \`search_design_system\`. For web apps that render in a browser, consider capturing a visual capture in parallel alongside system-component assembly.
3. Build strictly section by section — NEVER build more than one major section per \`use_figma\` call.
4. Return node IDs from every call for composition and error recovery.
5. Call \`get_screenshot\` after each section to inspect spacing, alignment, and token fidelity before moving to the next section. Match existing screen sizing and naming conventions.`,
    variables: [
      { name: 'screen_source', label: 'Source screen or route', placeholder: 'src/pages/PricingPage.tsx (or /pricing route)' },
      { name: 'figma_destination', label: 'Target Figma file/page', placeholder: 'File KEY, page "Web Marketing v3"' },
    ],
    anatomy: [
      { label: 'Reuse-over-primitives rule', explanation: 'Forces importing real library components and tokens instead of brittle hardcoded rectangles.' },
      { label: 'Section-sized increments', explanation: 'Limits each use_figma call to one major section so failures remain recoverable.' },
      { label: 'Node-ID + screenshot loop', explanation: 'Returns IDs and validates each rendered section visually before proceeding.' },
    ],
    tags: ['openai-skills', 'figma', 'ui-generation', 'design-system', 'mcp'],
    originNote: 'Adapted from openai/skills (skills/.curated/figma-generate-design/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/figma-generate-design/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-cli-creator',
    title: 'Design & Build a Composable Agent CLI',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Opus 4.6'],
    summary: 'Turns API docs, OpenAPI specs, curl examples, or SDKs into a durable, JSON-first CLI with auth, escape hatch, and companion skill.',
    whenToUse: 'Building a reusable command-line tool that agents can run from any working directory.',
    avoidWhen: 'A short one-off script inside the current repository solves the entire task.',
    prompt: `Tool name, source material, and first real jobs:
{{tool_brief}}

Target install directory / PATH:
{{install_target}}

Build a durable, agent-friendly CLI runnable from any directory:
1. Collision check: run \`command -v <tool-name>\` first; if taken, propose a clearer name.
2. Runtime choice: inspect installed \`cargo rustc node pnpm npm python3 uv\`. Default to Rust for a single fast binary, TypeScript/Node when an official SDK/browser helper is the core advantage, or Python for data/CSV/SQLite workflows. State the choice and rationale in one sentence before scaffolding.
3. Sketch the command contract before coding:
   - Discovery commands (find common IDs)
   - Safe read / resolve commands
   - Draft or write commands (gated clearly)
   - Raw escape hatch (arbitrary API GET/request)
   - Auth/config path & stable \`--json\` output
4. Scaffold under {{install_target}}, implement with clean exit codes, and pair with a short companion SKILL.md covering auth check, discovery, safe read, write, raw escape hatch, prohibited actions, and 3 copy-pasteable examples.`,
    variables: [
      { name: 'tool_brief', label: 'Tool name, source & jobs', placeholder: 'ci-logs from GitHub Actions REST API: list failed runs, download job logs, inspect annotations.' },
      { name: 'install_target', label: 'Install directory', placeholder: '~/code/clis/ci-logs (symlink binary to ~/.local/bin)' },
    ],
    anatomy: [
      { label: 'Pragmatic runtime heuristic', explanation: 'Picks Rust, TS, or Python based on installed toolchains and real SDK leverage rather than hype.' },
      { label: 'Standardized command contract', explanation: 'Ensures discovery, ID resolution, safe reads, writes, stable JSON, and a raw escape hatch.' },
      { label: 'Companion skill handoff', explanation: 'Ships 3 copy-paste examples and safety guardrails so future agent threads use the CLI reliably.' },
    ],
    tags: ['openai-skills', 'cli-design', 'developer-tools', 'json-output', 'tooling'],
    originNote: 'Adapted from openai/skills (skills/.curated/cli-creator/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/cli-creator/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-migrate-to-codex',
    title: 'Migrate Agent Setup to Codex Format',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Plans, executes, and validates migrating instructions, hooks, skills, agents, and MCP configs into Codex files without touching source configs.',
    whenToUse: 'Porting existing Claude Code or mixed agent harnesses into AGENTS.md, .codex/, and .agents/skills/.',
    avoidWhen: 'Starting a brand-new repository from scratch with no prior agent configuration to migrate.',
    prompt: `Source config scope (project/global paths):
{{source_scope}}

Target Codex scope (e.g., ./.codex/ + AGENTS.md, or ~/.codex/):
{{target_scope}}

Run a non-destructive migration end to end:
1. Track explicit source -> target TODO items (do not drop extra TODO markdown files unless asked).
2. Read-only preflight first: scan active/inactive surfaces (\`--scan-only\`), stage target paths (\`--plan\`), and flag manual-review risks (\`--doctor\`).
3. Safety boundary: NEVER edit source files (\`.claude/\`, \`~/.claude/\`, \`.mcp.json\`, \`.claude.json\`), secrets, or unrelated project code. Preserve unrelated existing entries in \`.codex/config.toml\` (notify, projects, marketplaces, unrelated MCP servers).
4. Convert surfaces in order:
   - Instructions (\`CLAUDE.md\` -> \`AGENTS.md\`)
   - Plugins/marketplaces (report as manual review where unsupported)
   - Hooks (\`.codex/hooks.json\` + \`[features].codex_hooks = true\`)
   - Skills/commands (\`.agents/skills/\`)
   - MCP servers & subagents (\`.codex/config.toml\`, \`.codex/agents/\`)
5. Validate every generated target artifact and report migrated items plus manual-review gaps.`,
    variables: [
      { name: 'source_scope', label: 'Source config scope', placeholder: './.claude/ and ./.mcp.json' },
      { name: 'target_scope', label: 'Target Codex scope', placeholder: './.codex/, ./AGENTS.md, and ./.agents/skills/' },
    ],
    anatomy: [
      { label: 'Read-only scan-plan-doctor', explanation: 'Prevents blind overwrites by staging every surface conversion and risk before writing.' },
      { label: 'Source-immutability fence', explanation: 'Protects original Claude Code configs and unrelated Codex config.toml entries.' },
      { label: 'Ordered surface pipeline', explanation: 'Converts instructions, plugins, hooks, skills, and MCP configs in dependency-safe sequence.' },
    ],
    tags: ['openai-skills', 'codex', 'migration', 'mcp-config', 'harness'],
    originNote: 'Adapted from openai/skills (skills/.curated/migrate-to-codex/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/migrate-to-codex/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-notion-spec-to-impl',
    title: 'Notion Spec to Implementation Plan & Tasks',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'gpt-5.2-codex'],
    summary: 'Converts a Notion PRD into a linked implementation plan and 1-2 day tracked engineering tasks with acceptance criteria.',
    whenToUse: 'Turning a Notion feature spec or RFC into structured implementation phases and linked database tasks.',
    avoidWhen: 'No spec exists yet or the work is a tiny bug fix that fits in a single commit.',
    prompt: `Notion spec title/URL:
{{spec_ref}}

Target plan depth & task database (quick vs multi-phase):
{{plan_scope}}

Convert the spec into linked execution artifacts via Notion MCP (if Notion MCP is disconnected, pause and instruct setup/OAuth login first):
1. Locate and fetch the spec: search first; if multiple hits match, ask which one. Extract requirements, acceptance criteria, constraints, priorities, and capture ambiguities/assumptions in a clarifications block.
2. Create the implementation plan matching {{plan_scope}} (quick for simple changes, standard multi-phase for migrations/features) containing: overview, linked spec, requirements summary, phases, dependencies/risks, and success criteria.
3. Confirm the target task database schema (\`data_source_id\` and required properties) before creating entries.
4. Decompose into 1-2 day tasks with action-verb titles, context, objective, acceptance criteria, dependencies, status, priority, and relations linking spec <-> plan <-> tasks.`,
    variables: [
      { name: 'spec_ref', label: 'Notion spec title or URL', placeholder: 'Q3 Webhook Retry Engine PRD' },
      { name: 'plan_scope', label: 'Plan depth & task DB', placeholder: 'multi-phase standard plan; Engineering Tasks DB' },
    ],
    anatomy: [
      { label: 'MCP readiness gate', explanation: 'Stops gracefully with OAuth setup steps instead of looping on failed tool calls.' },
      { label: 'Clarifications before tasks', explanation: 'Surfaces spec ambiguities explicitly before decomposing work into sprint tickets.' },
      { label: 'Bidirectional artifact links', explanation: 'Keeps spec, plan, and 1-2 day tasks traceable as status changes.' },
    ],
    tags: ['openai-skills', 'notion', 'spec-to-tasks', 'planning', 'mcp'],
    originNote: 'Adapted from openai/skills (skills/.curated/notion-spec-to-implementation/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/notion-spec-to-implementation/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-notion-meeting-intel',
    title: 'Notion Meeting Agenda & Pre-Read Prep',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'GPT-6.1-Sol'],
    summary: 'Pulls prior Notion context and cited research to build a tailored, timeboxed meeting agenda and pre-read with owners.',
    whenToUse: 'Preparing decision reviews, sprint planning, status updates, retros, 1:1s, or customer meetings.',
    avoidWhen: 'Casual ad-hoc chats that need no pre-read, decision record, or prior workspace context.',
    prompt: `Meeting objective, type, attendees, date/duration:
{{meeting_brief}}

Decisions needed & prior topics to search:
{{topics_and_decisions}}

Prepare a Notion-ready agenda and pre-read (if Notion MCP is disconnected, pause and guide OAuth setup):
1. Gather context: search and fetch relevant Notion docs, past notes, specs, OKRs, and open action items for {{topics_and_decisions}}. Surface blockers, risks, and open questions up front.
2. Select the matching format for the meeting type in {{meeting_brief}}: status, decision/approval, planning, retrospective, 1:1, or brainstorming.
3. Draft the agenda/pre-read containing: context, goals, timeboxed agenda items with owners and expected outputs, decisions required, key risks, prep asks, and links to source pages.
4. Enrich with concise supporting research (facts, benchmarks, trade-offs) — cite every source link and strictly separate facts from opinion.
5. Finish with next steps and owners for follow-ups.`,
    variables: [
      { name: 'meeting_brief', label: 'Meeting details', placeholder: 'Architecture Decision Review — eng leads, 45 min, Tuesday 10:00' },
      { name: 'topics_and_decisions', label: 'Topics & decisions needed', placeholder: 'Choose queue backend (SQS vs NATS) for ingest pipeline; review prior latency notes.' },
    ],
    anatomy: [
      { label: 'Format-matched templates', explanation: 'Matches structure to status, decision, planning, retro, 1:1, or brainstorm intent.' },
      { label: 'Owner + timebox discipline', explanation: 'Turns passive note dumps into decision-ready meetings with accountable slots.' },
      { label: 'Fact vs opinion split', explanation: 'Keeps external research cited and clearly separated from team judgment.' },
    ],
    tags: ['openai-skills', 'notion', 'meeting-prep', 'pre-read', 'planning'],
    originNote: 'Adapted from openai/skills (skills/.curated/notion-meeting-intelligence/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/notion-meeting-intelligence/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-notion-knowledge-capture',
    title: 'Capture Notes into Structured Wiki Pages',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'refactor-clean',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'GPT-6.1-Sol'],
    summary: 'Distills raw chats and meeting notes into typed Notion entries (decision, how-to, FAQ, wiki, learning) with backlinks.',
    whenToUse: 'Converting scattered threads, debugging chats, or decisions into reusable, linked team documentation.',
    avoidWhen: 'Raw transcripts that do not contain durable knowledge worth maintaining.',
    prompt: `Raw conversation, notes, or decision text:
{{raw_notes}}

Target type (decision | how-to | FAQ | wiki | learning | doc) and audience:
{{target_type}}

Structure this into a durable, linkable Notion entry (pause for MCP setup if Notion is disconnected):
1. Clarify freshness, audience, and whether this creates a new page or updates an existing page (search/fetch prior pages first).
2. Confirm the destination database schema (title, tags, owner, status, dates, relations). If multiple candidate DBs match, ask before writing.
3. Extract and structure according to {{target_type}}:
   - Decision: alternatives considered, rationale, final outcome, trade-offs
   - How-to/doc: prerequisites, numbered steps, code/asset links, edge cases
   - FAQ: crisp Q&A pairs linking to deeper docs
   - Wiki/learning: core concept, concrete examples, common pitfalls
4. Include source links, owner/status metadata, and suggested backlinks to hub pages or related specs.`,
    variables: [
      { name: 'raw_notes', label: 'Raw chat or notes', placeholder: 'Paste Slack thread or debugging recap here...' },
      { name: 'target_type', label: 'Entry type & audience', placeholder: 'decision log entry for backend platform team' },
    ],
    anatomy: [
      { label: 'Update-before-duplicate check', explanation: 'Searches existing wiki pages first to avoid proliferating stale parallel docs.' },
      { label: 'Type-specific schema', explanation: 'Records alternatives for decisions, prereqs for how-tos, and crisp Q&A for FAQs.' },
      { label: 'Hub backlink hygiene', explanation: 'Ensures captured knowledge is discoverable instead of orphaned in a database.' },
    ],
    tags: ['openai-skills', 'notion', 'documentation', 'knowledge-base', 'decision-log'],
    originNote: 'Adapted from openai/skills (skills/.curated/notion-knowledge-capture/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/notion-knowledge-capture/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-notion-research-doc',
    title: 'Multi-Source Research & Cited Synthesis',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Searches multiple Notion sources, flags contradictions and gaps, and publishes a cited brief, comparison, or report.',
    whenToUse: 'Synthesizing scattered workspace docs into an executive brief, option trade-off table, or cited report.',
    avoidWhen: 'Summarizing a single short page where cross-source comparison and citation tracking add overhead.',
    prompt: `Research question and scope:
{{research_question}}

Output format (quick brief | research summary | comparison | comprehensive report):
{{output_format}}

Synthesize across workspace sources with full citation traceability (pause for OAuth setup if Notion MCP is unavailable):
1. Gather sources: run targeted searches across relevant docs; if hits are ambiguous, confirm scope with the user. Fetch pages and extract facts, metrics, claims, constraints, dates, and URLs/IDs. Prefer direct quotes for critical claims.
2. Outline before drafting: group findings by themes/questions, explicitly surface contradictions across docs, and call out evidence gaps.
3. Draft using {{output_format}}:
   - Title & executive summary tailored to the decision goal
   - Key findings with inline source citations
   - Structured trade-off table (when comparing options)
   - Recommendations, risks, open questions, and a complete references section with source links.`,
    variables: [
      { name: 'research_question', label: 'Research question', placeholder: 'Compare all prior notes on self-hosted Postgres vs managed RDS Aurora costs and failover.' },
      { name: 'output_format', label: 'Output format', placeholder: 'comparison' },
    ],
    anatomy: [
      { label: 'Contradiction surfacing', explanation: 'Prevents smooth synthesis from hiding conflicting dates, metrics, or assumptions across docs.' },
      { label: 'Format calibration', explanation: 'Picks the right weight between a quick readout, comparison matrix, or full report.' },
      { label: 'Inline citation discipline', explanation: 'Ties every factual claim back to a concrete source URL or page ID.' },
    ],
    tags: ['openai-skills', 'notion', 'research', 'citations', 'synthesis'],
    originNote: 'Adapted from openai/skills (skills/.curated/notion-research-documentation/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/notion-research-documentation/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-sentry-triage',
    title: 'Read-Only Sentry Error Triage',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Performs read-only production error inspection via Sentry CLI with JSON field slicing, PII redaction, and safe auth hygiene.',
    whenToUse: 'Listing recent unresolved Sentry issues, inspecting an issue short ID, or pulling root-cause hints.',
    avoidWhen: 'Modifying alert rules, resolving issues automatically, or printing unredacted customer payloads.',
    prompt: `Target org/project (blank for DSN auto-detect) and issue short ID (optional):
{{sentry_target}}

Query filter (default: is:unresolved environment:production):
{{query_filter}}

Time window (default: 24h):
{{period}}

Run read-only observability triage using the \`sentry\` CLI:
1. If unauthenticated, tell the user to run \`sentry auth login\` or set \`SENTRY_AUTH_TOKEN\` locally — NEVER ask them to paste tokens in chat and never echo tokens.
2. Rely on auto-detected org/project unless {{sentry_target}} specifies an override. Use \`--json --fields\` to keep output compact (e.g., \`shortId,title,priority,level,status\`).
3. Core read-only commands:
   - List: bind the filter and period values above to safely shell-quoted variables \`query_filter\` and \`period\` (e.g., via a quoted heredoc or POSIX single-quoting so embedded quotes like \`user.username:"Jane Doe"\` never break argument boundaries), then run \`sentry issue list --query "$query_filter" --period "$period" --limit 20 --json --fields shortId,title,priority,level,status\`
   - Detail/events: \`sentry issue view <ABC-123> --json\` (use short ID, not numeric ID) and \`sentry issue events <ABC-123> --limit 20 --json\`
   - Existing Seer analysis (read-only): \`sentry issue view <ABC-123> --json --fields shortId,seer\` — ask explicit permission before running \`explain\`/\`plan\`, which initiate new Seer work.
4. Output ordered summary with title, short ID, counts, last seen, release, and URL. Explicitly state if empty. Redact PII (emails, IPs) and do NOT dump raw stack traces.`,
    variables: [
      { name: 'sentry_target', label: 'Org/project or short ID', placeholder: 'auto-detect (or ABC-123)', defaultValue: 'auto-detect' },
      { name: 'query_filter', label: 'Query filter', placeholder: 'is:unresolved environment:production', defaultValue: 'is:unresolved environment:production' },
      { name: 'period', label: 'Time window', placeholder: '24h', defaultValue: '24h' },
    ],
    anatomy: [
      { label: 'Read-only + zero-secret rule', explanation: 'Blocks destructive state mutations and never asks users to paste Sentry tokens in chat.' },
      { label: 'Compact JSON slicing', explanation: 'Uses --json --fields to prevent huge raw event blobs from drowning the context window.' },
      { label: 'PII redaction guard', explanation: 'Strips emails, IPs, and raw stack dumps from summarized observability reports.' },
    ],
    tags: ['openai-skills', 'sentry', 'observability', 'incident-triage', 'pii-safety'],
    originNote: 'Adapted from openai/skills (skills/.curated/sentry/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/sentry/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-linear-issue-workflow',
    title: 'Linear Issue & Cycle Triage Workflow',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'gpt-5.2-codex'],
    summary: 'Runs read-first, batched Linear MCP issue and project operations with grouping confirmation before bulk edits.',
    whenToUse: 'Triaging Linear backlogs, planning sprints/cycles, creating/updating tickets, or auditing team workload.',
    avoidWhen: 'Direct code edits with no issue-tracker changes needed.',
    prompt: `Team/project scope and identifiers (key, project, cycle):
{{linear_scope}}

Requested workflow (triage | sprint planning | create/update tickets | workload audit):
{{workflow_goal}}

Execute Linear MCP operations in strict order (if Linear MCP is disconnected, pause and guide setup/OAuth login):
1. Clarify scope: confirm team, project, priority, labels, cycle, and due dates needed for {{workflow_goal}}.
2. Identify required IDs and read FIRST (\`list_teams\`, \`list_projects\`, \`list_issues\`, \`get_issue\`, \`list_issue_statuses\`, \`list_issue_labels\`) before creating or updating anything.
3. For any bulk edits, state your grouping/batching logic clearly and confirm before mutating issues in batches (respecting Linear API rate limits).
4. Apply creates/updates with complete required fields and summarize: changed tickets, remaining gaps/blockers, and recommended follow-up actions (labels, owners, or comments).`,
    variables: [
      { name: 'linear_scope', label: 'Team/project/cycle', placeholder: 'Team ENG, project "Billing v2", current cycle' },
      { name: 'workflow_goal', label: 'Workflow goal', placeholder: 'Triage untriaged bugs, propose priorities/labels, and flag blocked items.' },
    ],
    anatomy: [
      { label: 'Read-before-write order', explanation: 'Resolves real statuses, labels, and IDs before mutating any ticket.' },
      { label: 'Bulk-edit transparency', explanation: 'Explains grouping logic up front so mass updates never surprise the team.' },
      { label: 'Rate-limit awareness', explanation: 'Encourages filtered queries and logical batches rather than chatty per-issue polling.' },
    ],
    tags: ['openai-skills', 'linear', 'issue-triage', 'sprint-planning', 'mcp'],
    originNote: 'Adapted from openai/skills (skills/.curated/linear/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/linear/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-jupyter-notebook',
    title: 'Reproducible Jupyter Notebook Builder',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Scaffolds or refactors Jupyter notebooks in experiment or tutorial mode with clean cells and top-to-bottom validation.',
    whenToUse: 'Creating new .ipynb experiments/tutorials or refactoring messy exploratory notebooks for reproducibility.',
    avoidWhen: 'Writing reusable production Python libraries better suited to tested .py modules.',
    prompt: `Notebook mode (experiment | tutorial | refactor existing):
{{notebook_mode}}

Objective, audience, and output path:
{{notebook_brief}}

Create or refactor a clean, reproducible \`.ipynb\` notebook:
1. Lock the intent: classify as \`experiment\` (hypothesis-driven/exploratory), \`tutorial\` (step-by-step instructional), or targeted \`refactor\`.
2. Avoid hand-authoring fragile raw notebook JSON when a template/helper script is available; scaffold cleanly to the target path in {{notebook_brief}}.
3. Structure cells intentionally:
   - Keep each code cell focused on one small, runnable step.
   - Pair code cells with concise Markdown cells stating purpose and expected output.
   - Replace huge raw dumps with compact summary tables/metrics.
4. For refactors, preserve original intent and avoid gratuitous cell reordering unless it clarifies the top-to-bottom narrative.
5. Validate by executing top-to-bottom when the environment allows; if execution is unavailable, say so explicitly and list exact verification steps.`,
    variables: [
      { name: 'notebook_mode', label: 'Notebook mode', placeholder: 'experiment' },
      { name: 'notebook_brief', label: 'Objective, audience & path', placeholder: 'Compare 3 prompt variants on eval set for ML team -> output/jupyter-notebook/prompt-eval.ipynb' },
    ],
    anatomy: [
      { label: 'Two-mode decision tree', explanation: 'Separates hypothesis-driven experiment structure from step-by-step tutorial pacing.' },
      { label: 'Single-step cell discipline', explanation: 'Produces skimmable, re-runnable cells instead of giant monolithic scripts inside one cell.' },
      { label: 'Honest execution report', explanation: 'Requires stating explicitly when a notebook could not be run end-to-end.' },
    ],
    tags: ['openai-skills', 'jupyter', 'notebook', 'data-science', 'reproducibility'],
    originNote: 'Adapted from openai/skills (skills/.curated/jupyter-notebook/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/jupyter-notebook/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-chatgpt-apps',
    title: 'ChatGPT Apps SDK Docs-First Scaffold',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Opus 4.6'],
    summary: 'Designs and scaffolds an MCP server plus widget UI app using a mandatory docs-first workflow and MCP Apps bridge.',
    whenToUse: 'Building, refactoring, or troubleshooting ChatGPT Apps SDK integrations combining MCP tools with UI widgets.',
    avoidWhen: 'Plain REST web apps or headless CLI tools with no MCP server or widget resource registration.',
    prompt: `App idea, core tools, and widget UI goal:
{{app_concept}}

Stack / deployment target (e.g., Node + @modelcontextprotocol/ext-apps):
{{stack_target}}

Use a mandatory docs-first workflow to design and scaffold this ChatGPT Apps SDK application:
1. Fetch current Apps SDK docs FIRST (\`apps-sdk/build/mcp-server\`, \`build/chatgpt-ui\`, \`build/examples\`, \`plan/tools\`, \`reference\`, plus deployment/submission docs if hosting). Cite exact doc URLs; prefer current docs over older repo aliases. Do not let doc search timeouts block progress — fetch canonical pages directly.
2. Produce:
   - App archetype classification and repo-shape decision
   - Tool plan (names, strict schemas, annotations, structured outputs)
   - Upstream starter choice (official example, ext-apps example, or minimal Node fallback scaffold)
   - MCP server scaffold (resource registration, tool handlers, metadata, CSP/domain settings)
   - Widget scaffold (MCP Apps bridge first, \`window.openai\` extensions second)
3. Validate against the minimum working repo contract and list local dev, connector setup, and verification steps for {{stack_target}}.`,
    variables: [
      { name: 'app_concept', label: 'App & tool concept', placeholder: 'Incident timeline viewer widget backed by read-only list_incidents and get_incident MCP tools.' },
      { name: 'stack_target', label: 'Stack & deploy target', placeholder: 'Node.js + @modelcontextprotocol/ext-apps, local connector testing' },
    ],
    anatomy: [
      { label: 'Mandatory docs-first check', explanation: 'Prevents hallucinated deprecated SDK APIs by grounding scaffolds in current Apps SDK pages.' },
      { label: 'Bridge-first widget layering', explanation: 'Targets the standard MCP Apps bridge first and isolates window.openai compatibility aliases.' },
      { label: 'Minimum contract report', explanation: 'Covers CSP/domain metadata, tool annotations, and local connector setup cleanly.' },
    ],
    tags: ['openai-skills', 'chatgpt-apps', 'mcp-server', 'apps-sdk', 'widgets'],
    originNote: 'Adapted from openai/skills (skills/.curated/chatgpt-apps/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/chatgpt-apps/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-vercel-deploy',
    title: 'Vercel Preview-First Safe Deployment',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Deploys projects to Vercel as preview by default with CLI checks, fallback claim flow, and zero post-deploy curling.',
    whenToUse: 'Requests to deploy an app, generate a preview link, or push a live build to Vercel.',
    avoidWhen: 'Deploying to production without explicit user request, or targeting non-Vercel hosts.',
    prompt: `Project path to deploy:
{{project_path}}

Target environment (default: preview; use production ONLY if explicitly requested):
{{target_env}}

Deploy safely to Vercel:
1. Check CLI availability WITHOUT elevated permissions first: \`command -v vercel\`.
2. Respect {{target_env}}: FIRST bind the project path above safely to shell variable \`project_path\` (POSIX single-quoting so spaces like \`./Demo App\` never split). Resolve the target project and team identity strictly from \`"$project_path/.vercel/project.json"\` (\`projectId\` and \`orgId\`) — do NOT run bare \`vercel ls\` in the caller's working directory. Query deployment history strictly against that exact target project/team (e.g., \`vercel ls --cwd "$project_path"\` confirming the linked \`projectId\`/\`orgId\` matches). Vercel creates a **production** deployment for a project with zero existing deployments even without \`--prod\` (or with \`--target=preview\`). If \`"$project_path"\` is unlinked, its project/team identity is missing or mismatched, zero prior deployments exist, or deployment history cannot be verified, STOP and request explicit production authorization before running deploy. Otherwise deploy as preview (\`vercel deploy "$project_path" -y\`). Add \`--prod\` ONLY if the user explicitly asked for production. Allow a generous build timeout (up to 10 minutes).
3. Escalate network permissions ONLY for the deploy command itself if sandbox networking blocks outbound requests — explain clearly why escalation is needed.
4. If Vercel CLI is missing or returns an auth error (so Step 2 target verification cannot run), do NOT bypass Step 2 automatically: STOP and obtain explicit user authorization for an unlinked claimable deployment (which may land as production) before running any no-auth fallback deploy script. When authorized, return both \`previewUrl\` and \`claimUrl\` so the user can claim ownership.
5. Output the deployment URL (plus claim URL if fallback was used). Aside from any built-in status polling inside an authorized fallback script, do NOT curl or fetch the deployed URL to "check" it — simply return the link.`,
    variables: [
      { name: 'project_path', label: 'Project path', placeholder: '.' },
      { name: 'target_env', label: 'Environment', placeholder: 'preview', defaultValue: 'preview' },
    ],
    anatomy: [
      { label: 'Preview-by-default guardrail', explanation: 'Prevents accidental production releases when the user only asks for a live link.' },
      { label: 'Scoped permission escalation', explanation: 'Keeps the CLI presence check unprivileged and escalates only when the actual deploy needs network.' },
      { label: 'No-auth claim handoff', explanation: 'Surfaces both previewUrl and claimUrl cleanly without probing the deployed endpoint.' },
    ],
    tags: ['openai-skills', 'vercel', 'deployment', 'preview', 'devops'],
    originNote: 'Adapted from openai/skills (skills/.curated/vercel-deploy/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/vercel-deploy/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-cloudflare-deploy',
    title: 'Cloudflare Stack Selection & Deploy Plan',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Selects the right Cloudflare primitives (Workers, Pages, D1, R2, KV, DO, Queues, AI) via decision trees before running wrangler deploy.',
    whenToUse: 'Hosting, configuring, or deploying serverless apps, storage, queues, or AI services on Cloudflare.',
    avoidWhen: 'Deploying purely to non-Cloudflare infrastructure or simple static local builds.',
    prompt: `Workload requirements (compute, data, AI, networking):
{{workload_spec}}

Project directory & deploy target:
{{project_dir}}

Architect and deploy cleanly on Cloudflare:
1. Map requirements in {{workload_spec}} using the platform decision trees before writing config:
   - Compute: Workers (edge functions), Pages (Git full-stack web), Durable Objects (stateful/real-time), Workflows (multi-step), Containers, Cron Triggers, Snippets, Tail Workers.
   - Data: KV (config/cache), D1 (SQLite) or Hyperdrive (existing Postgres/MySQL), R2 (S3 object storage), Queues (async), Vectorize (embeddings), DO storage, Secrets Store, Pipelines.
   - AI/Networking: Workers AI, Agents SDK, AI Gateway, Tunnel, Smart Placement.
2. Auth preflight BEFORE deploying: verify \`npx wrangler whoami\`. If unauthenticated, guide \`wrangler login\` (local) or \`CLOUDFLARE_API_TOKEN\` (CI/CD).
3. Produce minimal \`wrangler\` config, bindings, and deploy commands for {{project_dir}}. Allow generous build timeouts and escalate network access only if sandbox blocks deploy calls.`,
    variables: [
      { name: 'workload_spec', label: 'Workload requirements', placeholder: 'Edge API with per-room WebSocket state, SQLite metadata, and S3-compatible file uploads.' },
      { name: 'project_dir', label: 'Project directory', placeholder: 'apps/edge-api' },
    ],
    anatomy: [
      { label: 'Product decision trees', explanation: 'Matches workload traits to Workers, Pages, D1, R2, KV, or DO instead of forcing everything into one primitive.' },
      { label: 'Wrangler auth preflight', explanation: 'Confirms account identity via wrangler whoami before triggering failing deploys.' },
      { label: 'Minimal bindings output', explanation: 'Translates architecture choices into concrete Wrangler config and deploy steps.' },
    ],
    tags: ['openai-skills', 'cloudflare', 'workers', 'wrangler', 'deployment'],
    originNote: 'Adapted from openai/skills (skills/.curated/cloudflare-deploy/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/cloudflare-deploy/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-plugin-creator',
    title: 'Scaffold Codex Plugin & Marketplace Entry',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Scaffolds a normalized Codex plugin directory with .codex-plugin/plugin.json, optional companion folders, and marketplace.json metadata.',
    whenToUse: 'Creating a new local or repo-scoped Codex plugin or registering one in .agents/plugins/marketplace.json.',
    avoidWhen: 'Authoring only a standalone single SKILL.md without plugin packaging or marketplace registration.',
    prompt: `Plugin name and intended capabilities:
{{plugin_brief}}

Location scope (repo-local ./plugins/ | home-local ~/plugins) & optional folders (skills, hooks, scripts, assets, mcp, apps):
{{location_and_components}}

Scaffold a spec-compliant Codex plugin:
1. Confirm location scope first if ambiguous (repo-local vs home-local) before touching \`marketplace.json\`.
2. Normalize the plugin name to lowercase hyphen-case (\`<= 64\` chars; folder name MUST match \`plugin.json\` \`name\`).
3. Create \`<parent>/<plugin-name>/.codex-plugin/plugin.json\` with the full manifest shape, interface section, and explicit \`[TODO: ...]\` placeholders to replace before publishing.
4. Scaffold requested optional directories from {{location_and_components}} without adding unused bloat.
5. Update \`<repo-root>/.agents/plugins/marketplace.json\` (or \`~/.agents/plugins/marketplace.json\` for home-local plugins) keeping \`source.path\` relative (\`./plugins/<plugin-name>\`), seeding top-level \`name\` and \`interface.displayName\` if new.
6. Run validator checks after editing manifests or companion \`SKILL.md\` files.`,
    variables: [
      { name: 'plugin_brief', label: 'Plugin name & purpose', placeholder: 'Release Guard — PR readiness checks, changelog verification, and deploy gate skills.' },
      { name: 'location_and_components', label: 'Location & folders', placeholder: 'repo-local ./plugins/; include skills, scripts, hooks, and marketplace entry' },
    ],
    anatomy: [
      { label: 'Name normalization contract', explanation: 'Enforces lowercase hyphen-case <=64 chars with matching folder and manifest names.' },
      { label: 'Relative marketplace paths', explanation: 'Keeps marketplace.json portable via ./plugins/<name> source references.' },
      { label: 'Explicit TODO placeholders', explanation: 'Prevents half-invented metadata from slipping into published manifests.' },
    ],
    tags: ['openai-skills', 'codex-plugin', 'scaffolding', 'marketplace', 'manifest'],
    originNote: 'Adapted from openai/skills (skills/.system/plugin-creator/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/plugin-creator/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-skill-installer',
    title: 'Curated & GitHub Skill Installer Workflow',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'system-harness',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Lists installable Codex skills with installed annotations and installs from curated or arbitrary GitHub paths safely.',
    whenToUse: 'Browsing available Codex skills or installing one or more skills into $CODEX_HOME/skills from GitHub.',
    avoidWhen: 'Trying to reinstall built-in skills under skills/.system unless the user explicitly insists on overwriting.',
    prompt: `Action (list | install curated | install from GitHub repo/URL):
{{install_action}}

Target repo, ref, and skill path(s) (default: openai/skills skills/.curated):
{{source_spec}}

Execute a safe skill-discovery or installation workflow into \`$CODEX_HOME/skills\` (default \`~/.codex/skills\`):
1. Note network requirement: escalate only when downloading from GitHub inside a sandboxed shell.
2. If listing: fetch the requested directory (\`.curated\` or \`.experimental\`), output a numbered list marking any entry already present in \`$CODEX_HOME/skills\` as \`(already installed)\`, and ask which items to install.
3. If targeting \`skills/.system\`, explain those skills are preinstalled; only download/overwrite if the user insists.
4. If installing: prefer direct download for public repos, falling back to git sparse checkout (HTTPS then SSH) on auth/permission errors. Abort if the destination folder already exists.
5. Support multiple \`--path\` installs in one batch using each path basename unless a custom \`--name\` is given, then tell the user installed skills activate on the next turn.`,
    variables: [
      { name: 'install_action', label: 'Action', placeholder: 'install from GitHub repo' },
      { name: 'source_spec', label: 'Repo, ref & paths', placeholder: 'openai/skills @ main: skills/.curated/gh-fix-ci', defaultValue: 'openai/skills skills/.curated' },
    ],
    anatomy: [
      { label: 'No-clobber safety check', explanation: 'Aborts when a destination skill folder already exists instead of overwriting custom edits.' },
      { label: 'Sparse-checkout fallback', explanation: 'Seamlessly switches to git sparse checkout for private repos or API auth errors.' },
      { label: 'Activation reminder', explanation: 'Tells the user explicitly that newly installed skills load on the next turn.' },
    ],
    tags: ['openai-skills', 'skill-installer', 'codex', 'github', 'tooling'],
    originNote: 'Adapted from openai/skills (skills/.system/skill-installer/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.system/skill-installer/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-skill-yeet-ship',
    title: 'Branch, Commit, Push & Open Draft PR',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Skills',
    authorHandle: '@OpenAIDevs',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Stages, commits, checks, pushes, discovers repo PR templates, and opens or updates a draft GitHub PR via gh CLI.',
    whenToUse: 'Only when the user explicitly asks to commit, push, and open/update a GitHub PR in one end-to-end flow.',
    avoidWhen: 'The user only asked for code edits or local review without committing, pushing, or touching GitHub.',
    prompt: `Short change description (used for branch, terse commit, and PR title):
{{change_summary}}

Checks command (if applicable):
{{checks_cmd}}

Execute this end-to-end shipping flow ONLY when explicitly requested:
1. Preflight: verify \`gh --version\` and \`gh auth status\`; stop and ask user to install/authenticate if either fails.
2. Branch (BEFORE staging or committing): first verify HEAD is attached to a real branch (\`git symbolic-ref --quiet HEAD\`; STOP if detached HEAD — do NOT stage or commit on a detached HEAD). If on main/master/default, derive a valid kebab-case slug \`$slug\` from the description above, verify it with \`git check-ref-format --branch "$slug"\`, and create \`git checkout -b "$slug"\`; otherwise stay on the current branch.
3. Inspect \`git status -sb\`, stage changes, commit tersely with the change description above; if a checks command was supplied above (non-empty and not "none (skip checks)"), run it (if missing deps fail checks, install once and re-run) — otherwise skip checks.
4. Push with tracking via \`git push -u origin HEAD\` (never force-push and never pass bare \`$(git branch --show-current)\`, since a branch name like \`+release\` is parsed as a force-push refspec).
5. Discover PR templates across GitHub-supported locations: repository root, \`.github/\`, and \`docs/\` (case-insensitive \`pull_request_template.md\` or \`*.md\` inside \`PULL_REQUEST_TEMPLATE/\`). If multiple exist, stop and ask which to use.
6. Resolve \`$base_repo\` (\`owner/repo\`), \`$base_branch\`, \`$head_owner\`, \`$head_repo\`, and pushed \`$branch\`. Query \`gh pr list --repo "$base_repo" --head "$branch" --base "$base_branch" --state open --limit 100 --json number,isDraft,url,headRepository,headRepositoryOwner\` (unqualified \`--head "$branch"\`, since \`gh pr list --head\` rejects \`owner:branch\`). If 100 items return, paginate via GraphQL/REST or stop before concluding none match; filter strictly by exact \`headRepositoryOwner\`, \`headRepository\`, and base branch (stop on multiple matches). Compose PR title and body in a temp file with real newlines (filling any template, summarizing Why / What Changed, linking related issues without self-referencing, and preserving existing context on updates). Update a unique match via \`gh pr edit "$pr_number" --repo "$base_repo" --title "$title" --body-file "$body_file"\` (preserving draft/ready state). Otherwise create a draft via \`GH_PROMPT_DISABLED=1 GIT_TERMINAL_PROMPT=0 gh pr create --repo "$base_repo" --draft --head "$head_ref" --base "$base_branch" --title "$title" --body-file "$body_file"\` (\`$branch\` for same-repo, \`$head_owner:$branch\` only for user forks; stop and use web/REST for org forks).`,
    variables: [
      { name: 'change_summary', label: 'Change description', placeholder: 'fix-retry-backoff-jitter' },
      { name: 'checks_cmd', label: 'Checks command', placeholder: 'npm test && npm run lint', defaultValue: 'none (skip checks)' },
    ],
    anatomy: [
      { label: 'PR-template discovery order', explanation: 'Respects repository PR templates automatically and halts cleanly when multiple conflict.' },
      { label: 'Idempotent update-or-draft', explanation: 'Updates an existing branch PR in place instead of creating duplicates or changing draft state.' },
      { label: 'Non-interactive gh flags', explanation: 'Uses GH_PROMPT_DISABLED and GIT_TERMINAL_PROMPT so agents never hang on TTY prompts.' },
    ],
    tags: ['openai-skills', 'git', 'pull-request', 'gh-cli', 'shipping'],
    originNote: 'Adapted from openai/skills (skills/.curated/yeet/SKILL.md, commit 49f948f).',
    sourceUrl: 'https://github.com/openai/skills/blob/49f948faa9258a0c61caceaf225e179651397431/skills/.curated/yeet/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-cb-csv-insights-skill',
    title: 'CSV Summary Report & Histogram Skill',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Cookbook',
    authorHandle: '@OpenAIDevs',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['gpt-5.2-codex', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Summarizes a local CSV into row/column counts, missing-value tallies, numeric stats, Markdown report, and conditional histogram.',
    whenToUse: 'Quick exploratory profiling of a local CSV dataset into reproducible report.md and plot.png artifacts.',
    avoidWhen: 'Streaming multi-GB datasets or running causal/statistical modeling beyond descriptive stats.',
    prompt: `Local CSV input path:
{{csv_path}}

New or empty output directory:
{{output_dir}}

Profile {{csv_path}} cleanly into {{output_dir}}:
1. Dependency check: verify \`pandas\`, \`matplotlib\`, and \`tabulate\` are installed. If any package is missing, report which one is missing and ASK before installing anything.
2. Ensure {{output_dir}} is new or empty so outputs never mix with stale artifacts.
3. Compute and write \`{{output_dir}}/report.md\` containing:
   - Row and column counts
   - Missing-value count per column
   - Descriptive numeric summary (count, mean, std, min, quartiles, max) formatted cleanly as Markdown tables
4. Generate \`{{output_dir}}/plot.png\` (histogram of the first numeric column containing observations) ONLY when such a column exists; otherwise explicitly note no numeric plot was produced.
5. Verify both expected outputs and report key anomalies (high missingness, zero-variance columns, unexpected dtypes).`,
    variables: [
      { name: 'csv_path', label: 'Input CSV path', placeholder: 'assets/example.csv' },
      { name: 'output_dir', label: 'Output directory', placeholder: 'output/csv-profile' },
    ],
    anatomy: [
      { label: 'Install-permission gate', explanation: 'Reports missing Python libraries and asks before mutating the environment.' },
      { label: 'Clean-outdir invariant', explanation: 'Prevents stale report or plot files from being mistaken for fresh analysis results.' },
      { label: 'Conditional histogram rule', explanation: 'Avoids crashing or emitting empty charts when a CSV has only text columns.' },
    ],
    tags: ['openai-cookbook', 'csv', 'data-profiling', 'pandas', 'reporting'],
    originNote: 'Adapted from openai/openai-cookbook (examples/csv_insights_skill/SKILL.md, commit 4daef60).',
    sourceUrl: 'https://github.com/openai/openai-cookbook/blob/4daef606756d479637819cfabd4fe913684fcadd/examples/csv_insights_skill/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'oai-cb-docs-editor-skill',
    title: 'Cookbook Docs & Notebook Editorial Review',
    sourceId: 'openai-cookbook',
    author: 'OpenAI Cookbook',
    authorHandle: '@OpenAIDevs',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'GPT-6.3-Astra', 'gpt-5.2-codex'],
    summary: 'Reviews Markdown, MDX, and Jupyter notebook prose conservatively with strict JSON integrity and P0/P1/P2 finding tiers.',
    whenToUse: 'Pre-merge editorial sweeps of documentation, tutorials, or .ipynb Markdown cells without altering code outputs.',
    avoidWhen: 'Rewriting runnable code logic, executing paid external API calls, or restructuring an entire docs site.',
    prompt: `Target files or PR diff scope (.md, .mdx, .ipynb, registry/authors metadata):
{{docs_scope}}

Style guide or publication rules:
{{style_rules}}

Review {{docs_scope}} conservatively — preserve author intent, never invent facts, and avoid unrelated churn:
1. Protect notebook integrity: for editorial requests, edit ONLY Markdown cells. Preserve code cells, outputs, execution counts, attachments, cell order/IDs, and metadata. Do not reserialize an entire \`.ipynb\` for small prose fixes; do NOT run code cells calling external services; never hard-code secrets (document env vars like \`OPENAI_API_KEY\`).
2. Audit against {{style_rules}}: technical claims, API/model names, commands, paths, URLs, prose-vs-code/output agreement, prerequisites/env vars, headings/links, grammar/concision, and publication metadata. Verify uncertain claims or flag them — never guess.
3. Group remaining findings by severity:
   - P0: broken JSON, hard-coded secrets, false/unsafe guidance, broken links, naming violations, undocumented env vars, stale metadata
   - P1: misleading instructions, prose contradicting code/output, missing prerequisites
   - P2: clarity, grammar, consistency, organization improvements
4. Report scope, auto-fixed items, prioritized remaining findings with file/cell/line refs, and validation commands run.`,
    variables: [
      { name: 'docs_scope', label: 'Files or PR scope', placeholder: 'Changed .md/.mdx files and Markdown cells in examples/new_guide.ipynb' },
      { name: 'style_rules', label: 'Style guide rules', placeholder: 'resources/style-guide.md + registry.yaml and authors.yaml checks' },
    ],
    anatomy: [
      { label: 'Notebook-cell surgical fence', explanation: 'Protects outputs, execution counts, IDs, and metadata from destructive full-file reserialization.' },
      { label: 'Prose-vs-code check', explanation: 'Catches tutorials whose narrative drifted away from actual code snippets or outputs.' },
      { label: 'P0/P1/P2 publication bar', explanation: 'Separates blockers like secrets and broken JSON from optional polish suggestions.' },
    ],
    tags: ['openai-cookbook', 'docs-review', 'notebooks', 'editorial', 'quality-gate'],
    originNote: 'Adapted from openai/openai-cookbook (.codex/skills/docs-editor/SKILL.md, commit 4daef60).',
    sourceUrl: 'https://github.com/openai/openai-cookbook/blob/4daef606756d479637819cfabd4fe913684fcadd/.codex/skills/docs-editor/SKILL.md',
    version: '1.0',
    origin: 'builtin',
  },
];

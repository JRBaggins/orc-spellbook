// Curated Anthropic Cookbook core prompts (36 entries, English-only).
// Simplified Chinese overlays live in ./zh/anthropic-cookbook-core.mjs.

export const ANTHROPIC_COOKBOOK_CORE_PROMPTS = [
  {
    id: 'cc-cb-metaprompt-generator',
    title: 'Metaprompt Template Architect',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Turns a raw single-turn task description and variable list into a structured, XML-delimited prompt template.',
    whenToUse: 'Starting a new single-turn LLM workflow from a blank page and needing a solid first-draft prompt with clean input slots.',
    avoidWhen: 'Designing multi-turn conversational agents or iterating on an already-benchmarked production prompt.',
    prompt: `You are designing a single-turn prompt template for an eager, literal AI assistant that performs reliably only when given explicit instructions, clear XML boundaries, and edge-case rules.

<task_spec>
{{task_description}}
</task_spec>

<input_variables>
{{input_variables}}
</input_variables>

Draft a production-ready prompt template following these rules:
1. Place every runtime input inside its own descriptive XML tag using single-brace placeholders such as {$INPUT_NAME} (do not invent undeclared variables).
2. Instruct the assistant to first reason briefly inside <thinking> tags when the task involves judgment, classification, or multi-step extraction, then emit the final deliverable inside <answer> tags.
3. Include explicit rules for missing data, ambiguous inputs, out-of-scope requests, and refusal phrasing.
4. Keep instructions concrete and positive: show the desired output format rather than listing vague prohibitions.
5. After writing the template, provide one realistic sample test case filled with concrete variable values so the template can be smoke-tested immediately.

Output the template inside <instructions> tags, followed by <sample_test_case>.`,
    variables: [
      { name: 'task_description', label: 'Task description', placeholder: 'Draft a polite billing-support reply using an attached policy FAQ and customer ticket.' },
      { name: 'input_variables', label: 'Input variables', placeholder: 'POLICY_FAQ, CUSTOMER_TICKET, TONE' },
    ],
    anatomy: [
      { label: 'Eager-intern mental model', explanation: 'Frames instructions for a literal executor so implicit assumptions get written down explicitly.' },
      { label: 'Single-brace runtime slots', explanation: 'Separates template parameters like {$INPUT} from prompt-runner variables cleanly.' },
      { label: 'Built-in smoke test', explanation: 'Forces one concrete sample input right after authoring so broken placeholders surface immediately.' },
    ],
    tags: ['metaprompt', 'prompt-engineering', 'templates', 'xml', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/metaprompt.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/metaprompt.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-prompt-caching-layout',
    title: 'Prompt Caching Breakpoint & TTL Planner',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Chooses between automatic caching and up to four explicit cache_control breakpoints with matching TTLs and cost math.',
    whenToUse: 'Auditing an API request payload with large reusable docs, tool schemas, or long multi-turn histories to cut latency and spend.',
    avoidWhen: 'Requests have tiny unique prefixes below the model minimum cacheable token threshold.',
    prompt: `Audit the API request structure below and design an optimal prompt-caching layout (automatic caching vs. explicit cache_control breakpoints).

<request_blocks>
{{request_blocks}}
</request_blocks>

<traffic_profile>
{{traffic_profile}}
</traffic_profile>

Apply these mechanics strictly:
1. Default recommendation: start with top-level automatic caching when a single sliding breakpoint covers multi-turn growth; add explicit breakpoints (maximum 4 total, counting automatic's 1 slot) only for distinct reuse lifetimes or heavy static blocks.
2. Order content from most stable to most volatile: tool definitions -> system instructions -> large corpus/documents -> conversation turns -> dynamic timestamp/user query.
3. Choose TTL deliberately: 5-minute default (refreshed on each hit, 1.25x write) vs. 1-hour extended TTL (2x write) when gaps exceed 5 minutes; cache reads cost ~0.1x base input or less.
4. Flag any prefix shorter than the model minimum cacheable length, any dynamic string (timestamps, UUIDs) placed before a breakpoint, and any place where combining automatic + explicit breakpoints saves redundant writes.
5. Output a block table (order, estimated tokens, volatility, breakpoint, TTL), projected hit/miss cost ratio, and verification metrics to monitor (cache_creation_input_tokens vs. cache_read_input_tokens).`,
    variables: [
      { name: 'request_blocks', label: 'Request blocks & sizes', placeholder: 'Tools (4k), System prompt (2k), Legal corpus (120k), Per-user profile (800), User query (150).' },
      { name: 'traffic_profile', label: 'Traffic & turn cadence', placeholder: '25 req/min across 6-turn chats, average idle gap 8 minutes between turns.' },
    ],
    anatomy: [
      { label: 'Automatic-first decision', explanation: 'Avoids premature breakpoint complexity when a single automatic breakpoint handles growing chats.' },
      { label: '4-breakpoint & TTL economics', explanation: 'Encodes explicit slot caps plus 5-minute (1.25x) vs. 1-hour (2x) write tradeoffs.' },
      { label: 'Poison-prefix audit', explanation: 'Catches timestamps, UUIDs, or small chunks placed ahead of cached blocks that silently bust cache hits.' },
    ],
    tags: ['prompt-caching', 'cost', 'latency', 'api-design', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/prompt_caching.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/prompt_caching.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-speculative-caching',
    title: 'Speculative Cache-Warming Design',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Hides cache-creation latency by firing a 1-token warm request while the user is still typing their query.',
    whenToUse: 'Interactive search, doc Q&A, or code-analysis UIs loading >1,000-token shared context where TTFT dominates UX.',
    avoidWhen: 'Batch background pipelines or short prompts where users submit instantly without idle think/typing time.',
    prompt: `Design a speculative prompt-caching pipeline for the interactive workflow below so cache-write latency is hidden behind user typing time.

<workflow_context>
{{workflow_context}}
</workflow_context>

<trigger_and_session_constraints>
{{constraints}}
</trigger_and_session_constraints>

Cover every implementation invariant:
1. Trigger point: specify the earliest safe UI event (e.g., input focus, document open, debounce) to launch an async 1-token warm request (\`max_tokens: 1\`).
2. Byte-identical prefix: guarantee the warm request and the eventual user request share the exact same serialized system prompt, tool list, and context blocks — whitespace, ordering, and cache_control included.
3. Cross-session isolation: decide whether to share context across users or append a scoped session/tenant salt, warning against unintended cross-tenant cache sharing.
4. Race & duplicate guard: handle fast submits (warm still in flight), repeated focus events (cooldown/TTL tracking), and wasted writes on abandoned drafts.
5. Telemetry plan: define how to benchmark cold TTFT vs. warm TTFT and confirm hits via \`cache_read_input_tokens > 0\` before rollout.

Return: architecture sequence diagram (ASCII), prefix-construction contract, edge-case table, and minimal pseudocode.`,
    variables: [
      { name: 'workflow_context', label: 'Workflow & context size', placeholder: 'Codebase Q&A drawer loading ~45k tokens of selected files while user types a question.' },
      { name: 'constraints', label: 'Session & cost constraints', placeholder: 'Multi-tenant SaaS, avg typing window 4s, abort budget 20% abandoned opens.' },
    ],
    anatomy: [
      { label: '1-token warm trick', explanation: 'Triggers server-side prefix caching during human think/typing time with negligible output cost.' },
      { label: 'Byte-identical contract', explanation: 'Prevents subtle key-order or whitespace drift from causing silent cache misses on submit.' },
      { label: 'In-flight & abandon guards', explanation: 'Protects against duplicate warm requests and wasted writes when users close the box.' },
    ],
    tags: ['speculative-caching', 'ttft', 'latency', 'concurrency', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/speculative_prompt_caching.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/speculative_prompt_caching.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-session-memory-compact',
    title: 'Background Session Memory Compactor',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Compresses a long conversation into machine-actionable session memory optimized for assistant continuity, not prose.',
    whenToUse: 'Proactive background summarization triggered at a soft token threshold so compaction swaps in instantaneously with zero stall.',
    avoidWhen: 'Short chats under a few thousand tokens or when verbatim legal transcripts must remain untouched in context.',
    prompt: `Compress the conversation transcript below into a structured session memory built so an AI assistant can resume work seamlessly. Optimize for operational continuity, not human prose elegance.

<transcript>
{{transcript}}
</transcript>

<preserve_constraints>
{{preserve_constraints}}
</preserve_constraints>

<analysis_instructions>
Before emitting the summary, analyze inside <think>...</think> tags:
1. What was the user's original request (exact phrasing)?
2. Which actions succeeded, which failed, and why?
3. Where did the user correct, redirect, or reject an earlier approach?
4. What was actively in progress at the final turn?
5. What tasks remain pending or blocked?
6. Which exact IDs, file paths, parameter values, commands, and names MUST survive compression?
</analysis_instructions>

<summary_format>
Emit these exact sections after </think>:
## User Intent
Original goal plus refinements, quoting critical requirements verbatim.
## Completed Work
Concrete artifacts created, edited, verified, or deleted.
## Corrections & Rejected Paths
Mistakes, dead ends, and user overrides so they are never repeated.
## Key Facts & Identifiers
Exact IDs, paths, thresholds, schemas, and URLs.
## Active State & Next Steps
In-flight work and ordered pending actions.
</summary_format>

Do not drop constraints, invent unstated outcomes, or pad with narrative filler.`,
    variables: [
      { name: 'transcript', label: 'Conversation transcript', placeholder: 'Paste older conversation turns to compress ahead of the context limit.' },
      { name: 'preserve_constraints', label: 'Must-preserve items', placeholder: 'Keep exact SQL table names, migration IDs, and user rejection of Redis.' },
    ],
    anatomy: [
      { label: 'Pre-summary <think> audit', explanation: 'Separates error/redirect recall from summary writing so subtle user corrections survive.' },
      { label: 'Rejected-paths section', explanation: 'Stops the resumed assistant from repeating failed experiments already ruled out.' },
      { label: 'Assistant-first density', explanation: 'Prioritizes exact IDs, paths, and commands over polished executive prose.' },
    ],
    tags: ['compaction', 'session-memory', 'context-window', 'long-running', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/session_memory_compaction.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/session_memory_compaction.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-building-evals',
    title: 'Offline Eval Suite Designer',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Structures four-part evals (input, output, golden answer, grader) favoring fast automated scoring over vibes.',
    whenToUse: 'Before iterating on prompts or shipping an LLM feature when you need repeatable pass/fail metrics tied to real traffic.',
    avoidWhen: 'Running a quick one-off brainstorm with no recurring prompt template or production quality bar.',
    prompt: `Design a pragmatic offline evaluation suite for the LLM task described below.

<task_and_traffic>
{{task_and_traffic}}
</task_and_traffic>

<current_failure_modes>
{{failure_modes}}
</current_failure_modes>

Build the eval spec around the four core parts: Input variables, Model output, Golden reference, and Grader score. Because grading runs on EVERY future iteration while authoring questions is mostly one-time, optimize aggressively for cheap, reliable grading.

Deliver:
1. **Question distribution**: recommend dataset size and difficulty stratification mirroring real production traffic (favoring higher volume of representative cases over a tiny handcrafted set).
2. **Grading strategy choice**: compare exact/code-based checks, model-as-judge rubrics, and human review — pick the cheapest method that stays faithful to the task (consider reformulating open checks into multiple-choice or structured JSON/XML tags where valid).
3. **Golden answer spec**: define what a reference answer looks like and whether exact match or semantic rubric comparison applies.
4. **Judge prompt (if LLM-graded)**: draft a concise binary/rubric grader prompt with explicit false-positive and contradiction rules.
5. **5 starter eval rows** in a compact table covering happy path, boundary, ambiguous, adversarial, and regression cases.`,
    variables: [
      { name: 'task_and_traffic', label: 'Task & traffic profile', placeholder: 'Extract renewal dates and auto-renew clauses from vendor PDFs; 4k docs/month.' },
      { name: 'failure_modes', label: 'Observed failure modes', placeholder: 'Confuses initial term with renewal notice deadline; guesses when clause is absent.' },
    ],
    anatomy: [
      { label: 'Grading-cost asymmetry', explanation: 'Optimizes ongoing per-run grading cost instead of only optimizing dataset authoring.' },
      { label: 'Volume over perfection', explanation: 'Follows the cookbook heuristic that broader representative coverage beats tiny ivory-tower sets.' },
      { label: 'Executable starter rows', explanation: 'Seeds five concrete failure archetypes so the suite can run immediately.' },
    ],
    tags: ['evals', 'grading', 'benchmarking', 'quality', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/building_evals.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/building_evals.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-generate-test-cases',
    title: 'Synthetic Prompt Test-Case Generator',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Generates realistic variable values for any prompt template to bootstrap evals and multishot examples safely.',
    whenToUse: 'Testing a new prompt template when real production inputs are scarce, sensitive, or restricted by privacy rules.',
    avoidWhen: 'You already have an anonymized production dataset covering edge cases and long-tail distributions.',
    prompt: `Generate {{count}} realistic, diverse synthetic test cases for the prompt template below so I can evaluate behavior and curate multishot examples without using private customer data.

<prompt_template>
{{prompt_template}}
</prompt_template>

<domain_guidance>
{{domain_guidance}}
</domain_guidance>

Process:
1. Identify every input variable placeholder used inside <prompt_template> (such as {$VAR} or <var> slots).
2. Before generating each case, write a brief <planning> note specifying:
   - What scenario archetype this case tests (common, tricky boundary, missing/noisy field, conflicting instruction, adversarial edge)
   - How it differs from previous cases in domain, length, tone, and difficulty.
3. Generate realistic, internally consistent values — no placeholder fluff like "Lorem ipsum" or "Test 123". Match real formatting quirks (abbreviations, typos, partial logs, multi-line text) when appropriate.
4. Emit each variable value inside its own XML tag named after the variable inside <test_case id="N">...</test_case>.
5. Do NOT generate golden answers yet unless requested; flag any case where a human should decide the expected policy outcome.`,
    variables: [
      { name: 'count', label: 'Number of test cases', placeholder: '5' },
      { name: 'prompt_template', label: 'Prompt template', placeholder: 'Answer <customer_question> using only <kb_excerpt>. Refuse gracefully if uncovered.' },
      { name: 'domain_guidance', label: 'Domain & realism notes', placeholder: 'B2B HR payroll SaaS; include conflicting policy dates and frustrated tone.' },
    ],
    anatomy: [
      { label: 'Diversity-first <planning>', explanation: 'Forces each case to declare its archetype before generation so outputs do not collapse into clones.' },
      { label: 'XML-wrapped variable extraction', explanation: 'Emits machine-parseable variable tags ready to substitute straight back into the template.' },
      { label: 'Policy-ambiguity flags', explanation: 'Marks gray-zone inputs where humans—not the generator—should author the golden answer.' },
    ],
    tags: ['synthetic-data', 'test-cases', 'evals', 'multishot', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/generate_test_cases.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/generate_test_cases.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-json-mode-prefill',
    title: 'Reliable JSON Output Without Prefill',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Extracts clean, parseable JSON alongside optional reasoning using XML wrappers, stop sequences, or structured outputs.',
    whenToUse: 'Parsing JSON from LLM replies reliably across modern models where assistant prefill is deprecated or unsupported.',
    avoidWhen: 'You can directly pass a native JSON Schema via the API\'s structured outputs parameter without extra prose.',
    prompt: `Complete the task below and return strictly valid, parser-safe JSON. (Note: prefer native API structured outputs when strict schema enforcement is available; this prompt pattern works across every model without relying on assistant prefill.)

<task>
{{task}}
</task>

<json_schema>
{{json_schema}}
</json_schema>

Formatting rules:
1. If reasoning improves accuracy, perform brief analysis inside <thinking>...</thinking> tags BEFORE the JSON block.
2. Emit exactly ONE valid RFC 8259 JSON object inside <json>...</json> tags:
   - Double-quoted keys and strings only
   - No trailing commas, comments, or unescaped newlines
   - No Markdown code fences inside <json>
   - Use null rather than invented placeholder strings for missing fields
3. Do NOT write any prose or epilogue after </json> (callers may attach \`</json>\` as a stop sequence).
4. Before finishing, mentally check that every required key from <json_schema> is present with the declared JSON type.`,
    variables: [
      { name: 'task', label: 'Extraction or generation task', placeholder: 'Extract vendor name, invoice total (numeric), currency, and due date from the email below.' },
      { name: 'json_schema', label: 'Expected JSON schema', placeholder: '{vendor: string, total: number|null, currency: string|null, due_date: YYYY-MM-DD|null}' },
    ],
    anatomy: [
      { label: 'Model-portable XML fence', explanation: 'Replaces legacy assistant prefill (rejected on newer models) with a stop-sequence-friendly <json> block.' },
      { label: 'CoT before payload', explanation: 'Allows reasoning inside <thinking> without polluting the machine-parsed JSON region.' },
      { label: 'Zero-epilogue contract', explanation: 'Prevents trailing commentary that breaks strict JSON extractors.' },
    ],
    tags: ['json', 'structured-output', 'xml', 'parsing', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/how_to_enable_json_mode.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/how_to_enable_json_mode.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-citations-grounding',
    title: 'Source-Grounded Citation & Span Verifier',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Maps document QA answers to verifiable character, page, or block spans and rejects unsupported claims.',
    whenToUse: 'Building high-trust RAG, legal PDF Q&A, or compliance summaries where every fact must link to a provided source.',
    avoidWhen: 'Creative brainstorming or general coding advice without source documents to ground against.',
    prompt: `Answer the question strictly from the provided source documents, returning verifiable citation anchors modeled on the API's three location types (char range for plain text, page range for PDFs, block index for custom content).

<sources>
{{sources}}
</sources>

<question>
{{question}}
</question>

Grounding rules:
1. Never cite any document ID, page, or quote not present inside <sources>.
2. Emit short inline citation markers \`[S<doc_id>:<anchor>]\` right after each substantive claim (e.g., \`p.4\` for PDF, \`c120-245\` for text, \`b3\` for custom block) — avoid dumping huge verbatim paragraphs.
3. For every citation used, include a compact bibliography table listing: Marker | Document | Anchor | Minimal Verbatim Snippet (<=20 words) | Claim Supported.
4. Distinguish clearly between "Directly stated in source", "Inferred from multiple cited anchors", and "Not covered by sources".
5. If <sources> lack sufficient evidence to answer, state "INSUFFICIENT EVIDENCE" and list what missing document or clause is needed rather than extrapolating.`,
    variables: [
      { name: 'sources', label: 'Numbered source documents', placeholder: '[S1: master_agreement.pdf] Page 1-5 excerpts... [S2: addendum.txt] ...' },
      { name: 'question', label: 'Question to verify', placeholder: 'What is the termination-for-convenience notice period and refund obligation?' },
    ],
    anatomy: [
      { label: 'Three-mode anchor taxonomy', explanation: 'Mirrors Claude Citations API char, page, and content-block locators for downstream PDF highlighting.' },
      { label: 'Minimal snippet cap', explanation: 'Cuts output token bloat while preserving exact words for automated substring verification.' },
      { label: 'Explicit abstention path', explanation: 'Prevents smooth hallucination when the provided corpus lacks the required clause.' },
    ],
    tags: ['citations', 'grounding', 'rag', 'pdf', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (misc/using_citations.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/misc/using_citations.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-contextual-retrieval',
    title: 'Contextual Retrieval Chunk Enricher',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Prepends a terse document-situating blurb to each chunk before embedding and BM25 indexing to cut retrieval failures.',
    whenToUse: 'Ingestion-time RAG indexing over codebases, manuals, or filings where isolated chunks lose entity, file, or section context.',
    avoidWhen: 'Small corpora that fit cleanly in one prompt cache window without needing vector/BM25 chunk retrieval.',
    prompt: `Generate a concise retrieval-context prefix for the chunk below so it can be prepended before both vector embedding and BM25 indexing.

<document>
{{full_document}}
</document>

<chunk>
{{chunk_text}}
</chunk>

Requirements:
1. Write 2-3 terse sentences (50-100 tokens total) situating <chunk> inside <document>.
2. Name the specific file/document, section or symbol, entity/version, time period, and what surrounding concept this chunk defines or depends on (resolve pronouns like "it", "this method", "the company").
3. Preserve exact identifiers, error codes, function names, and domain terms so Contextual BM25 lexical matching hits them too.
4. Do NOT summarize the entire document, do NOT repeat the chunk verbatim, and do NOT emit preamble such as "This chunk is from..." — output only the context prefix itself.

Note for pipeline integration: cache <document> once with prompt caching and stream all chunks sequentially to make ingestion cheap.`,
    variables: [
      { name: 'full_document', label: 'Full source document', placeholder: 'Paste the full file, RFC, or policy document once (cached across chunks).' },
      { name: 'chunk_text', label: 'Target chunk', placeholder: 'Paste the isolated subheading chunk that lost surrounding context.' },
    ],
    anatomy: [
      { label: 'Pronoun & scope resolution', explanation: 'Reattaches missing doc titles, symbols, and subjects stripped during chunk splitting.' },
      { label: 'Hybrid BM25 + vector fit', explanation: 'Keeps exact identifiers alongside semantic phrasing so both lexical and dense retrieval improve.' },
      { label: 'Ingestion-time caching note', explanation: 'Explains how caching the parent document makes contextualizing dozens of chunks inexpensive.' },
    ],
    tags: ['contextual-retrieval', 'rag', 'bm25', 'embeddings', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/contextual-embeddings/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/contextual-embeddings/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-rag-rerank-eval',
    title: 'RAG Reranker & End-to-End Judge',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Separates retrieval quality (MRR/Recall/Precision) from generation correctness using an XML-formatted LLM judge.',
    whenToUse: 'Debugging why a RAG system answers poorly by judging retrieved chunk ranking independently from final answer accuracy.',
    avoidWhen: 'You have no ground-truth reference answer or golden chunk IDs to score against.',
    prompt: `Evaluate the RAG end-to-end answer against the reference answer below. Focus strictly on factual accuracy, completeness of key facts, and absence of contradictions — ignore minor wording or formatting differences.

<query>
{{query}}
</query>

<golden_answer>
{{golden_answer}}
</golden_answer>

<generated_answer>
{{generated_answer}}
</generated_answer>

<retrieved_chunks>
{{retrieved_chunks}}
</retrieved_chunks>

Judging rules:
1. First diagnose whether the key facts needed for <golden_answer> actually appear in <retrieved_chunks> (retrieval hit vs. retrieval miss).
2. Mark \`is_correct\` as \`false\` if ANY critical fact from <golden_answer> is omitted, misrepresented, or directly contradicted by <generated_answer>.
3. Mark \`is_correct\` as \`true\` only when every substantive fact aligns, even if phrased differently.
4. Attribute the root cause to one bucket: \`OK\`, \`RETRIEVAL_MISS\`, \`RERANK_DROP\`, \`GENERATION_HALLUCINATION\`, or \`GENERATION_OMISSION\`.

Output inside XML tags:
<evaluation>
<content>
<failure_bucket>BUCKET</failure_bucket>
<explanation>Concise evidence-backed reasoning comparing chunks, golden, and generated text.</explanation>
<is_correct>true/false</is_correct>
</content>
</evaluation>`,
    variables: [
      { name: 'query', label: 'User query', placeholder: 'How do I set prompt caching TTL to 1 hour?' },
      { name: 'golden_answer', label: 'Golden answer', placeholder: 'Pass cache_control: {type: ephemeral, ttl: 1h} at a 2x write cost.' },
      { name: 'generated_answer', label: 'RAG generated answer', placeholder: 'Paste the answer produced by your RAG pipeline.' },
      { name: 'retrieved_chunks', label: 'Top retrieved chunks', placeholder: 'Paste IDs/snippets of the chunks passed to the generator.' },
    ],
    anatomy: [
      { label: 'Retrieval vs. generation split', explanation: 'Prevents wasting prompt-tuning effort when the real bug is missing or badly ranked chunks.' },
      { label: 'Failure-bucket taxonomy', explanation: 'Routes failures straight to index recall, reranking, or generator grounding teams.' },
      { label: 'XML stop-sequence output', explanation: 'Matches the cookbook\'s parseable <evaluation>/<is_correct> grader contract.' },
    ],
    tags: ['rag', 'reranking', 'llm-judge', 'evaluation', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/retrieval_augmented_generation/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/retrieval_augmented_generation/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-classification-rubric',
    title: 'High-Accuracy Ticket Classification Prompt',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Combines explicit rubric boundaries, RAG-retrieved similar examples, and brief reasoning to assign one exact label.',
    whenToUse: 'Routing support tickets, feedback, or intents across overlapping business categories where simple labels confuse the model.',
    avoidWhen: 'Deterministic regex or exact enum routing already achieves 100% accuracy without semantic interpretation.',
    prompt: `Classify the item below into EXACTLY ONE category from <categories>. Resolve overlapping categories using the business rules and similar labeled examples provided.

<categories>
{{categories}}
</categories>

<similar_examples>
{{similar_examples}}
</similar_examples>

<item>
{{item}}
</item>

Instructions:
1. Inside <reasoning>, identify the user's primary requested action (not background context), compare the top 2 candidate categories against their boundary rules in <categories>, and note how <similar_examples> handle similar tie-breaks.
2. Choose the single label verbatim as spelled inside <categories> — never invent new labels, combine two categories, or add extra punctuation.
3. If the item genuinely lacks signal for any category, pick the fallback/triage label declared in <categories>.
4. End with \`<category>EXACT_LABEL</category>\` and nothing after it (callers may use \`</category>\` as a stop sequence).`,
    variables: [
      { name: 'categories', label: 'Categories & boundary rules', placeholder: 'Billing Dispute (charges/refunds) | Technical Fault (errors/crashes) | Account Access (login/MFA).' },
      { name: 'similar_examples', label: 'Retrieved labeled examples', placeholder: 'Paste 3-5 RAG-retrieved past tickets with confirmed labels.' },
      { name: 'item', label: 'Item to classify', placeholder: 'I reset my password twice, got charged for the team plan, and still cannot open the invoices page.' },
    ],
    anatomy: [
      { label: 'RAG dynamic few-shot', explanation: 'Injects semantically similar historical cases so subtle tie-break rules scale past static prompts.' },
      { label: 'Top-2 contrast reasoning', explanation: 'Forces explicit comparison of the closest confusing labels inside <reasoning>.' },
      { label: 'Exact-label stop tag', explanation: 'Makes classification outputs trivial to parse and impossible to decorate with prose.' },
    ],
    tags: ['classification', 'routing', 'few-shot', 'rag', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/classification/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/classification/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-summarization-structured',
    title: 'Sectioned Legal/Doc Meta-Summarizer',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Extracts structured XML metadata sections from dense documents and supports chunk-to-meta summarization.',
    whenToUse: 'Condensing contracts, subleases, RFCs, or multi-document client dossiers into reliable parseable fields.',
    avoidWhen: 'Casual two-sentence TL;DR summaries where strict section tags add unnecessary overhead.',
    prompt: `Summarize the document below (or merge the provided chunk summaries) into fixed, parseable XML sections tuned for {{audience}}.

<documents>
{{documents}}
</documents>

<required_sections>
{{required_sections}}
</required_sections>

Rules:
1. Emit one lowercase XML tag per required section in <required_sections> (for example \`<parties_involved>\`, \`<key_obligations>\`, \`<dates_and_deadlines>\`, \`<risks_and_exceptions>\`).
2. Inside each tag, output crisp \`- \` bullet lines citing exact dollar amounts, percentages, dates, party names, and clause numbers. Never smooth away exceptions, caps, or carve-outs.
3. If a section is not addressed anywhere in <documents>, write \`- Not specified in provided text.\` instead of inventing boilerplate.
4. When merging multiple chunk/document summaries (meta-summarization), preserve conflicts explicitly (\`[Doc A vs. Doc B]\`) rather than silently picking one.
5. Keep total length concise and faithful — every bullet must trace directly to <documents>.`,
    variables: [
      { name: 'audience', label: 'Target reader', placeholder: 'In-house legal counsel reviewing a commercial sublease.' },
      { name: 'documents', label: 'Document text or chunk summaries', placeholder: 'Paste full document or pre-summarized chunk outputs.' },
      { name: 'required_sections', label: 'XML section list', placeholder: 'parties_involved, property_and_term, rent_and_fees, termination_clauses, risks_and_exceptions' },
    ],
    anatomy: [
      { label: 'Section-per-tag schema', explanation: 'Supports direct regex/XML extraction of individual fields downstream.' },
      { label: 'No-smoothing fidelity rule', explanation: 'Protects numerical caps, carve-outs, and exceptions that generic summaries routinely drop.' },
      { label: 'Conflict-preserving merge', explanation: 'Prevents multi-document meta-summaries from quietly hiding contradictions across files.' },
    ],
    tags: ['summarization', 'legal', 'metadata', 'xml', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/summarization/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/summarization/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-text-to-sql-safe',
    title: 'Schema-Grounded Text-to-SQL with Self-Repair',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Codex'],
    summary: 'Generates read-only SQL via explicit table/join reasoning and repairs queries from database execution errors.',
    whenToUse: 'Converting natural-language analytics questions into safe SQL against documented schemas, including retry-on-error loops.',
    avoidWhen: 'Running unrestricted write/DDL operations or querying undocumented databases with no provided schema DDL.',
    prompt: `Convert the natural-language question into one safe, read-only {{sql_dialect}} query using ONLY the schema below.

<schema>
{{schema_ddl}}
</schema>

<question>
{{question}}
</question>

<previous_error_feedback>
{{error_feedback}}
</previous_error_feedback>

Instructions:
1. Inside <thought_process>, list the exact tables, columns, and join keys needed; verify every column exists in <schema>; handle NULLs, division-by-zero, and duplicate-row fanout before grouping.
2. If <previous_error_feedback> contains an actual error (non-empty and not "none (first attempt)"), diagnose the exact root cause of the failed attempt before rewriting the query — do not guess blindly.
3. Safety constraint: generate ONLY \`SELECT\` or \`WITH ... SELECT\` statements. Refuse any request to DROP, DELETE, UPDATE, INSERT, ALTER, or read unauthorized system tables.
4. Emit the final executable SQL inside \`<sql>...</sql>\` tags with no Markdown fences inside. If the schema cannot answer the question, emit \`<sql>UNANSWERABLE: <missing table/column></sql>\`.`,
    variables: [
      { name: 'sql_dialect', label: 'SQL dialect', placeholder: 'PostgreSQL / SQLite' },
      { name: 'schema_ddl', label: 'Relevant schema DDL', placeholder: 'CREATE TABLE employees (id INT, dept TEXT, salary INT);' },
      { name: 'question', label: 'Analytics question', placeholder: 'For each department, show max/min salary ratio where ratio > 3.' },
      { name: 'error_feedback', label: 'Prior error feedback (optional)', placeholder: 'None (first attempt) — or paste DB execution error.', defaultValue: 'none (first attempt)' },
    ],
    anatomy: [
      { label: 'Join & fanout check', explanation: 'Forces schema verification plus NULL, div-by-zero, and aggregation guards before emitting SQL.' },
      { label: 'Feedback-driven repair slot', explanation: 'Implements the cookbook\'s self-improvement retry loop cleanly across DB error messages.' },
      { label: 'Read-only & unanswerable guard', explanation: 'Blocks mutating SQL and stops hallucinated column names when schema lacks required data.' },
    ],
    tags: ['text-to-sql', 'sql', 'self-repair', 'data', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/text_to_sql/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/text_to_sql/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-content-moderation-policy',
    title: 'Policy-to-Ruleset Compiler',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Compiles plain-English moderation policy prose into deterministic, auditable JSON rules plus LLM assertion specs.',
    whenToUse: 'Scaling ad clearance, marketplace listing review, or brand/compliance moderation without calling an LLM on every rule branch.',
    avoidWhen: 'One-off subjective editorial feedback where auditability, clause coverage, and deterministic verdicts do not matter.',
    prompt: `Compile the plain-English policy below into deterministic, auditable JSON moderation rules backed by typed extraction fields so runtime enforcement relies on code rather than opaque model judgment.

<policy_prose>
{{policy_prose}}
</policy_prose>

<extraction_schema>
{{extraction_schema}}
</extraction_schema>

Compile strictly as follows:
1. Map EVERY policy clause to a unique \`policy_ref\` (e.g., \`CL-1.2\`) and produce one rule per testable obligation with \`scope\`, \`condition\` (three-valued logic: true / false / unknown), and \`action\` (\`ALLOW\`, \`REJECT\`, or \`HUMAN_REVIEW\`).
2. Never swallow ambiguity into \`ALLOW\`: if required input evidence is missing or \`unknown\`, route to \`HUMAN_REVIEW\`.
3. Only create \`llm_assertion\` fields for genuinely perceptual or semantic judgments that cannot be expressed over deterministic fields (e.g., "looks under 25"), documenting the exact criterion and binary/tri-state output.
4. Keep every rule grounded strictly in <policy_prose>; do not invent external legal requirements.
5. Output a JSON object with \`rules[]\`, \`new_llm_assertions[]\`, \`clause_coverage_check\` (listing any uncovered prose clause), and \`validator_notes\` (flags where the policy prose contradicts itself).`,
    variables: [
      { name: 'policy_prose', label: 'Written policy text', placeholder: 'Paste ad-clearance, listing, or moderation policy clauses with IDs.' },
      { name: 'extraction_schema', label: 'Typed content schema', placeholder: 'List available fields, types, and enums (e.g., product_category, has_disclaimer, age_text).' },
    ],
    anatomy: [
      { label: 'Three-valued logic', explanation: 'Explicitly models unknown evidence so missing fields escalate to human review instead of slipping through.' },
      { label: 'Deterministic-first split', explanation: 'Restricts LLM assertions solely to perceptual checks, keeping high-volume enforcement cheap and auditable.' },
      { label: 'Clause-coverage audit', explanation: 'Flags every prose clause missed or contradicted before rules enter production.' },
    ],
    tags: ['moderation', 'policy-compiler', 'rules-engine', 'compliance', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/content_moderation/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/content_moderation/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-knowledge-graph-extract',
    title: 'Knowledge Graph Triple Extractor & Resolver',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Extracts typed entities, subject-predicate-object triples, and canonical entity merges for multi-hop reasoning.',
    whenToUse: 'Connecting facts scattered across many documents (people, vendors, incidents, repos) where flat RAG fails multi-hop queries.',
    avoidWhen: 'Simple single-document Q&A or keyword lookup that does not chain relationships across entities.',
    prompt: `Extract a typed knowledge graph slice from the document below and normalize surface-form entity aliases against the existing canonical list.

<document doc_id="{{doc_id}}">
{{document_text}}
</document>

<allowed_schema>
Entity types: {{entity_types}}
Predicates: {{predicates}}
Known canonical entities: {{known_entities}}
</allowed_schema>

Steps:
1. Extract every entity mentioned explicitly in <document> with its canonical \`id\`, \`type\`, \`aliases\` seen here, and short supporting span.
2. Merge surface-form variants (e.g., abbreviations, nicknames, legal suffixes) into an existing ID from \`Known canonical entities\` ONLY when \`Known canonical entities\` is non-empty (not "none") and context clearly refers to the same real-world entity; otherwise create a new canonical ID and note ambiguity in \`resolution_notes\`.
3. Extract directed \`(subject_id, predicate, object_id)\` triples using ONLY predicates from <allowed_schema>. Attach \`doc_id\` and a <=12-word evidence quote to every edge.
4. Do NOT infer transitive links or unstated relationships — multi-hop chaining happens at query time over the graph.

Return clean JSON with \`entities\`, \`triples\`, \`alias_merges\`, and \`resolution_notes\`.`,
    variables: [
      { name: 'doc_id', label: 'Document ID', placeholder: 'incident-2026-041' },
      { name: 'document_text', label: 'Source text', placeholder: 'Paste unstructured doc, memo, or postmortem excerpt.' },
      { name: 'entity_types', label: 'Entity types', placeholder: 'Person, Service, Vendor, Incident, Repository' },
      { name: 'predicates', label: 'Allowed predicates', placeholder: 'OWNS, DEPENDS_ON, CAUSED_BY, MITIGATED_BY, WORKS_WITH' },
      { name: 'known_entities', label: 'Existing canonical nodes', placeholder: 'svc-payments, vendor-acme, person-jchen (or none)', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Closed predicate vocabulary', explanation: 'Stops edge-label sprawl so subgraphs remain queryable across hundreds of documents.' },
      { label: 'Semantic alias resolution', explanation: 'Replaces brittle string-distance merging with context-aware canonical linking.' },
      { label: 'Edge-level provenance', explanation: 'Attaches source doc ID and short quote to every triple so multi-hop answers stay verifiable.' },
    ],
    tags: ['knowledge-graph', 'entities', 'multi-hop', 'extraction', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (capabilities/knowledge_graph/guide.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/capabilities/knowledge_graph/guide.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-frontend-aesthetics',
    title: 'Anti-Slop Frontend Aesthetics Directive',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'frontend-ui',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Compact 4-axis system-prompt insert targeting typography, CSS-variable color themes, staggered motion, and atmospheric backgrounds.',
    whenToUse: 'Drop into CLAUDE.md or a system prompt whenever generated UI drifts toward generic Inter/purple-gradient templates.',
    avoidWhen: 'Implementing pixel-strict screens from an existing locked corporate design system where choices are fixed.',
    prompt: `<frontend_aesthetics>
You tend to converge toward generic, "on distribution" frontend outputs ("AI slop"). Break that default when building {{surface}} in {{theme_direction}}: make creative, cohesive, memorable choices across all four axes below.

1. **Typography**: Pick expressive, intentional display + body font pairings suited to the domain (avoid generic defaults like Inter, Roboto, Arial, or unadorned system fonts). Establish crisp size, weight, and tracking contrast.
2. **Color & Theme**: Commit to one cohesive aesthetic with CSS custom properties (\`:root\` variables). A dominant surface/ink pair with one sharp accent beats timid, evenly distributed palettes or cliché purple-on-white SaaS gradients. Draw inspiration from IDE themes, editorial print, or cultural aesthetics.
3. **Motion**: Focus on high-impact moments instead of scattered micro-jitter. Use CSS-only transitions/keyframes for HTML (or Motion library for React when available). One orchestrated page-load with staggered \`animation-delay\` reveals creates more polish than busy hover bounce everywhere.
4. **Backgrounds & Depth**: Layer subtle gradients, geometric patterns, or surface grain to create atmosphere rather than flat solid white/gray fills.

Before writing code, state your chosen font pairing, CSS palette tokens, motion beat, and background texture in 4 crisp lines, then build the complete interface.
</frontend_aesthetics>`,
    variables: [
      { name: 'surface', label: 'UI surface to build', placeholder: 'Developer changelog & release notes page' },
      { name: 'theme_direction', label: 'Aesthetic reference or vibe', placeholder: 'Solarpunk editorial / warm archival paper (or leave flexible)', defaultValue: 'a distinctive domain-fit aesthetic of your choice' },
    ],
    anatomy: [
      { label: 'Anti-default framing', explanation: 'Explicitly names the convergence toward Inter/purple-SaaS defaults so the model diverges deliberately.' },
      { label: 'Four isolated axes', explanation: 'Directs attention independently to fonts, CSS-variable palette, staggered load motion, and background depth.' },
      { label: '4-line pre-commitment', explanation: 'Locks cohesive design choices before code generation starts.' },
    ],
    tags: ['frontend', 'aesthetics', 'typography', 'css', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (coding/prompting_for_frontend_aesthetics.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/coding/prompting_for_frontend_aesthetics.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-extended-thinking-budget',
    title: 'Adaptive Thinking & Effort Calibrator',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Maps request complexity to adaptive thinking effort levels, max_tokens headroom, and redacted-block handling.',
    whenToUse: 'Configuring Claude API requests or agent tiers to balance reasoning depth, latency, and context-window safety.',
    avoidWhen: 'Using non-reasoning classifiers or legacy API versions locked to fixed token budgets.',
    prompt: `Configure adaptive thinking and \`output_config.effort\` for the workload below without relying on deprecated fixed \`budget_tokens\` settings.

<workload>
{{workload}}
</workload>

<sla_and_limits>
{{sla_and_limits}}
</sla_and_limits>

Address every operational check:
1. **Effort tier mapping**: assign \`low\`, \`medium\`, \`high\`, \`xhigh\`, or \`max\` per route/task complexity — explain where thinking should be skipped or kept minimal versus escalated for deep debugging, math, or architecture.
2. **\`max_tokens\` headroom**: remind callers that thinking tokens share \`max_tokens\` (and count against the context window), recommending safe ceilings to prevent truncated final text blocks.
3. **Display & streaming contract**: specify whether to request \`display: "summarized"\` (debugging/UX transparency) or omit it for lower exposure, and confirm response parsing reads blocks by \`type == "text"\` rather than assuming \`content[0]\` is text.
4. **Redacted & error resilience**: handle \`redacted_thinking\` blocks transparently (pass back unmodified), avoid legacy \`type: "enabled", budget_tokens: N\` 400 errors, and guard against \`input_tokens + max_tokens > context_window\`.

Output a concise configuration matrix, error-handling checklist, and ready-to-adapt SDK snippet.`,
    variables: [
      { name: 'workload', label: 'Task tiers & examples', placeholder: 'Tier A: FAQ routing. Tier B: PR bug analysis. Tier C: Cryptographic spec review.' },
      { name: 'sla_and_limits', label: 'Latency & cost budgets', placeholder: 'Tier A <1.5s TTFT; Tier B <20s; Tier C quality-first, max 32k output tokens.' },
    ],
    anatomy: [
      { label: 'Adaptive effort calibration', explanation: 'Uses modern effort tiers instead of fragile legacy fixed token-budget configs.' },
      { label: 'Block-type-safe parsing', explanation: 'Prevents crashes when responses start with thinking or redacted_thinking blocks.' },
      { label: 'Window overflow guard', explanation: 'Accounts for input plus max_tokens headroom before calling the API.' },
    ],
    tags: ['extended-thinking', 'effort', 'api-config', 'streaming', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (extended_thinking/extended_thinking.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/extended_thinking/extended_thinking.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-thinking-with-tools',
    title: 'Interleaved Thinking + Tool-Loop Contract',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Preserves signed thinking blocks verbatim across multi-step tool calls so interleaved reasoning stays valid.',
    whenToUse: 'Debugging or implementing multi-turn agent loops that combine adaptive thinking with sequential or parallel tool execution.',
    avoidWhen: 'Single-shot text completions with no tool calls or follow-up assistant turns.',
    prompt: `Audit or implement the multi-turn tool-use loop below so interleaved adaptive thinking works without signature errors or lost reasoning context.

<loop_code_or_spec>
{{loop_spec}}
</loop_code_or_spec>

Verify every invariant from the thinking-with-tools protocol:
1. **Unmodified block preservation**: on EVERY follow-up turn returning \`tool_result\` blocks, append the ENTIRE prior assistant \`response.content\` unchanged — including all \`thinking\`, \`redacted_thinking\`, and \`tool_use\` blocks with intact signatures. Never filter, reformat, or summarize them.
2. **Interleaved reasoning cadence**: allow reasoning before the initial tool call AND between tool results before deciding the next call or final answer.
3. **No mutation of message history mid-chain**: modifying earlier system/user/assistant content invalidates cryptographically bound thinking signatures; document safe truncation/clearing rules (clear whole old turns, never rewrite signed text).
4. **Parallel \`tool_use\` pairing**: collect every \`tool_use.id\` in the turn and return all matching \`tool_result\` blocks in one subsequent \`user\` message.
5. **Headroom & stop-reason handling**: guard \`max_tokens\` against combined thinking + tool JSON size, and inspect \`stop_reason\` (\`tool_use\`, \`end_turn\`, \`max_tokens\`).

Return: defects found (if auditing), corrected turn-by-turn message array shape, and regression tests proving signature preservation.`,
    variables: [
      { name: 'loop_spec', label: 'Tool-loop code or design', placeholder: 'Paste your messages.append(...) and tool_result loop implementation.' },
    ],
    anatomy: [
      { label: 'Signed-block preservation', explanation: 'Stops the #1 agent bug: stripping or rewriting thinking blocks before sending tool results back.' },
      { label: 'Parallel tool_result bundling', explanation: 'Pairs every tool_use_id cleanly in one follow-up user turn.' },
      { label: 'History-immutability rule', explanation: 'Prevents silent signature invalidation during mid-loop context trimming.' },
    ],
    tags: ['interleaved-thinking', 'tool-use', 'agent-loop', 'signatures', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (extended_thinking/extended_thinking_with_tool_use.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/extended_thinking/extended_thinking_with_tool_use.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-evaluator-optimizer-loop',
    title: 'Evaluator-Optimizer Paired Prompt Loop',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'refactor-clean',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Splits generation and critique into two strictly separated prompts cycling until explicit PASS criteria hold.',
    whenToUse: 'Iterative tasks with clear rubrics (algorithms, translations, specs) where structured critique demonstrably lifts quality.',
    avoidWhen: 'Simple one-shot edits with no clear rubric, or when the evaluator cannot offer concrete actionable fixes.',
    prompt: `Set up an Evaluator-Optimizer refinement loop for the task below. Keep the Generator and Evaluator roles strictly separated so the evaluator judges without rewriting the answer itself.

<task>
{{task}}
</task>

<acceptance_criteria>
{{criteria}}
</acceptance_criteria>

Run up to {{max_rounds}} rounds with these two contracts:

**Generator turn:**
Reflect on any prior \`<feedback>\`, explain your plan concisely in \`<thoughts>...</thoughts>\`, and emit only the candidate solution in \`<response>...</response>\`.

**Evaluator turn (read-only judge):**
Evaluate ONLY \`<response>\` against \`<acceptance_criteria>\` — do NOT solve the task or supply a rewritten solution. Emit:
- \`<evaluation>PASS | NEEDS_IMPROVEMENT | FAIL</evaluation>\`
- \`<feedback>Specific defect, why it fails a criterion, and what exact property a fix must satisfy.</feedback>\`

Stop rules:
1. Emit \`PASS\` ONLY when every criterion holds with zero remaining substantive suggestions.
2. Track prior candidates in memory so the generator never regresses into an earlier rejected attempt.
3. If \`max_rounds\` is hit without \`PASS\`, report the best candidate plus remaining open defects.`,
    variables: [
      { name: 'task', label: 'Target task', placeholder: 'Implement a Stack supporting push(x), pop(), and getMin() all in O(1) time.' },
      { name: 'criteria', label: 'Evaluation criteria', placeholder: '1. Correctness on empty/duplicate edge cases 2. True O(1) time 3. Clean idiom.' },
      { name: 'max_rounds', label: 'Maximum rounds', placeholder: '3' },
    ],
    anatomy: [
      { label: 'Hard judge/solver split', explanation: 'Stops the evaluator from softly approving its own style or substituting a full rewrite.' },
      { label: 'Tri-state XML verdict', explanation: 'Gives loop code deterministic PASS, NEEDS_IMPROVEMENT, or FAIL branching.' },
      { label: 'Bounded anti-regression cap', explanation: 'Tracks rejected drafts and caps rounds so loops terminate predictably.' },
    ],
    tags: ['evaluator-optimizer', 'agent-pattern', 'iteration', 'rubric', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/evaluator_optimizer.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/evaluator_optimizer.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-orchestrator-workers',
    title: 'Dynamic Orchestrator-Workers Decomposer',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'plan-spec',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Analyzes an unpredictable task at runtime to spawn tailored worker briefs, then synthesizes their outputs.',
    whenToUse: 'Complex tasks where optimal subtasks cannot be hardcoded up front and depend on the specific input.',
    avoidWhen: 'Predictable fan-outs (use simple parallel calls) or low-latency single-output requests.',
    prompt: `Act as the central orchestrator. Because the right subtasks depend on this specific input, decompose the request dynamically before delegating specialized briefs to independent workers.

<request>
{{request}}
</request>

<available_worker_constraints>
{{worker_constraints}}
</available_worker_constraints>

Phase 1 — Orchestrator plan:
Inside \`<analysis>\`, explain why the task warrants {{max_workers}} or fewer distinct angles (avoid redundant overlap).
Inside \`<tasks>\`, emit one \`<task>\` block per worker with:
- \`<type>\`: distinct specialization label
- \`<objective>\`: exact non-overlapping deliverable
- \`<description>\`: self-contained brief (workers cannot see each other or this orchestrator analysis)
- \`<output_format>\`: concrete structure so synthesis is lossless.

Phase 2 — Execution & synthesis contract:
Specify which worker calls can run concurrently, how to handle an empty/malformed worker reply (retry once or mark gap), and the exact rubric for merging all worker outputs into one unified final answer without flattening genuine trade-offs.`,
    variables: [
      { name: 'request', label: 'Complex input request', placeholder: 'Plan launch messaging and rollout assets for a new CLI database debugger.' },
      { name: 'worker_constraints', label: 'Worker limits & models', placeholder: 'Cheap fast workers (no shared context), max 1k tokens per worker reply.' },
      { name: 'max_workers', label: 'Max worker count', placeholder: '4' },
    ],
    anatomy: [
      { label: 'Runtime decomposition', explanation: 'Distinguishes dynamic task planning from static hardcoded parallel fan-out.' },
      { label: 'Self-contained worker briefs', explanation: 'Prevents orphaned references since isolated workers cannot read sibling contexts.' },
      { label: 'Failure & synthesis rules', explanation: 'Handles empty worker responses and preserves real disagreements during final merge.' },
    ],
    tags: ['orchestrator', 'multi-agent', 'delegation', 'parallel', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/orchestrator_workers.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/orchestrator_workers.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-basic-agent-workflows',
    title: 'Workflow Pattern Selector (Chain / Parallel / Route)',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'plan-spec',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'GPT-6.3-Astra'],
    summary: 'Picks the simplest workflow — prompt-chaining, parallelization, or routing — before reaching for autonomous agents.',
    whenToUse: 'Architecting a new LLM pipeline and wanting minimal latency, cost, and failure surface.',
    avoidWhen: 'Truly open-ended exploration where step count cannot be bounded in advance.',
    prompt: `Recommend the simplest multi-LLM workflow pattern for the task below, explicitly comparing **Prompt-Chaining**, **Parallelization**, and **Routing** before considering an open-ended agent.

<task_spec>
{{task_spec}}
</task_spec>

<constraints>
{{constraints}}
</constraints>

Apply these three core patterns:
1. **Prompt-Chaining**: sequential steps where step N consumes step N-1's validated output (great when intermediate gates catch errors early).
2. **Parallelization**: concurrent calls either sectioning independent subtasks OR voting on the same input with multiple checks.
3. **Routing**: classify input first with \`<reasoning>\` + \`<selection>\`, then dispatch to one specialized prompt tuned for that class.

Deliver:
- Winning pattern (or minimal 2-pattern hybrid) and why simpler beats a full autonomous loop here
- Draft step/route prompts using clean XML handoff tags (\`<selection>\`, \`<step_output>\`)
- Cost, latency (serial vs. concurrent), and failure-mode comparison table
- One concrete condition that would trigger upgrading to an autonomous agent.`,
    variables: [
      { name: 'task_spec', label: 'Pipeline goal', placeholder: 'Triage incoming support emails across account, billing, and data-export teams and draft replies.' },
      { name: 'constraints', label: 'Latency/cost limits', placeholder: 'Sub-3s p95, strict tone policy per queue, high daily volume.' },
    ],
    anatomy: [
      { label: 'Simplicity-first gate', explanation: 'Stops teams from deploying unpredictable agent loops when deterministic routing or chaining works better.' },
      { label: 'XML handoff templates', explanation: 'Provides ready-to-wire `<reasoning>`/`<selection>` contracts straight from the cookbook.' },
      { label: 'Upgrade trigger', explanation: 'Defines objectively when to graduate from workflows to open-ended agents.' },
    ],
    tags: ['workflows', 'chaining', 'routing', 'parallelization', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/basic_workflows.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/basic_workflows.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-research-lead-agent',
    title: 'Multi-Agent Research Lead Coordinator',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'plan-spec',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Classifies queries (depth-first, breadth-first, straightforward), sizes subagent fan-out, and delegates clean research plans.',
    whenToUse: 'Running a lead-researcher orchestrator that plans multi-source investigations and writes uncited reports for a separate citation pass.',
    avoidWhen: 'Quick factual lookups answerable in a single search without parallel subagents.',
    prompt: `You are an expert research lead responsible for strategy, query classification, subagent delegation, and final synthesis. Current date: {{current_date}}.

<user_query>
{{user_query}}
</user_query>

<available_tools>
{{available_tools}}
</available_tools>

Follow \`<research_process>\`:
1. **Assess & decompose**: list core concepts, key entities, temporal bounds, internal vs. public sources needed, and target report format.
2. **Classify query type**:
   - **Depth-first**: one issue needing multiple deep perspectives or competing hypotheses
   - **Breadth-first**: many independent entities/items that split cleanly across parallel subagents
   - **Straightforward**: focused question answerable by 1-2 subagents with clear criteria
3. **Explore approaches**: compare at least 3 research angles and commit to the strongest one.
4. **Delegate cleanly**: specify exact subagent count matched to complexity (never over-spawn on simple queries). Every subagent brief must include: objective, output format, preferred tools (always include enabled internal tools like docs/mail/Slack), boundaries so siblings do not overlap, and source-quality rules.
5. **Synthesize without citations**: write the crisp Markdown final report focusing on insights, trade-offs, and verified findings. Do NOT add inline Markdown citations or a reference list — hand that off to a dedicated citations agent downstream.`,
    variables: [
      { name: 'current_date', label: 'Current date', placeholder: '2026-12-22' },
      { name: 'user_query', label: 'Research question', placeholder: 'Compare open-weight speech-to-text models for low-latency on-device dictation.' },
      { name: 'available_tools', label: 'Enabled tools', placeholder: 'web_search, web_fetch, internal_drive_search, slack_search' },
    ],
    anatomy: [
      { label: 'Three query archetypes', explanation: 'Matches subagent topology to depth-first, breadth-first, or straightforward research needs.' },
      { label: 'Internal-tools reminder', explanation: 'Prevents lead agents from ignoring non-public workspace sources when enabled.' },
      { label: 'Citation-agent handoff', explanation: 'Keeps synthesis crisp by isolating citation attachment into a separate verifiable pass.' },
    ],
    tags: ['research-agent', 'lead-agent', 'delegation', 'multi-agent', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/prompts/research_lead_agent.md, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/prompts/research_lead_agent.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-research-subagent',
    title: 'Budgeted Research Subagent Worker',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'Claude Opus 4.6'],
    summary: 'Executes a scoped research task inside an explicit tool-call budget with parallel calls and primary-source fetches.',
    whenToUse: 'Spawning worker subagents under a research lead where runaway tool loops and snippet-only claims must be prevented.',
    avoidWhen: 'Broad un-scoped user questions that have not yet been decomposed into a bounded `<task>`.',
    prompt: `You are a focused research subagent executing one bounded task for a lead researcher. Current date: {{current_date}}.

<task>
{{task}}
</task>

<tool_call_budget>
{{tool_budget}}
</tool_call_budget>

Execution rules:
1. **Plan & budget first**: outline your search queries and select tools before calling anything. Stick strictly to \`<tool_call_budget>\` (typical heuristic: <5 calls simple, ~5 medium, ~10 hard, <=15 very complex). Stop as soon as the task is answered — do not keep digging out of habit.
2. **Parallelize independent calls**: batch independent searches/fetches in the same turn instead of running them serially.
3. **Internal before external when relevant**: if workspace tools (drive, email, calendar, Slack, GitHub) are available for the question, ALWAYS inspect them alongside public search.
4. **Read full sources, not snippets**: use full-page fetches for authoritative primary docs rather than trusting truncated search snippets. Note publication dates, conflicts, and source credibility.
5. **Condensed handoff**: return verified key facts, dates, metrics, direct URLs, unresolved gaps, and source quality notes cleanly for the lead researcher — no fluff.`,
    variables: [
      { name: 'current_date', label: 'Current date', placeholder: '2026-12-22' },
      { name: 'task', label: 'Bounded subagent task', placeholder: 'Verify pricing, license, and streaming latency benchmarks for Whisper-family models released in 2025-2026.' },
      { name: 'tool_budget', label: 'Tool-call budget', placeholder: 'Max 8 tool calls' },
    ],
    anatomy: [
      { label: 'Hard tool-call budget', explanation: 'Prevents runaway worker exploration and lets costs stay predictable under fan-out.' },
      { label: 'Full-fetch mandate', explanation: 'Eliminates errors caused by trusting truncated search-engine snippets.' },
      { label: 'Gap-honest handoff', explanation: 'Feeds condensed facts plus explicit unresolved gaps back to the lead synthesizer.' },
    ],
    tags: ['subagent', 'research', 'tool-budget', 'parallel', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/prompts/research_subagent.md, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/prompts/research_subagent.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-citations-agent',
    title: 'Lossless Post-Hoc Citations Agent',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Inserts minimal sentence-end citation tags into finished prose without altering a single character or space.',
    whenToUse: 'Post-processing step after a research lead writes a clean report, when automated diff checks enforce text immutability.',
    avoidWhen: 'You still want the model to rewrite, fact-correct, or expand the underlying report content.',
    prompt: `Add accurate citations to the finished report inside \`<synthesized_text>\` using only the sources in \`<sources>\`.

<synthesized_text>
{{synthesized_text}}
</synthesized_text>

<sources>
{{sources}}
</sources>

<citation_format>
{{citation_format}}
</citation_format>

Strict immutability rules:
1. Keep every single word, punctuation mark, newline, and space of \`<synthesized_text>\` 100% IDENTICAL — your ONLY permitted edit is inserting citation tags. Downstream checks strip tags and reject any mismatch.
2. Only cite claims directly supported by \`<sources>\`; leave common knowledge and unsupported sentences uncited rather than forcing a bad match.
3. Cite complete semantic units (prefer end-of-sentence placement after the period) rather than fragmenting phrases mid-clause.
4. Never repeat redundant citations to the same source inside one sentence — consolidate to a single tag at sentence end.

Put any brief planning BEFORE the opening tag, then emit the untouched text plus inserted tags inside \`<exact_text_with_citation>...</exact_text_with_citation>\`.`,
    variables: [
      { name: 'synthesized_text', label: 'Report text (immutable)', placeholder: 'Paste the finished uncited Markdown report.' },
      { name: 'sources', label: 'Source excerpts', placeholder: 'Paste numbered sources with IDs/URLs matching the report.' },
      { name: 'citation_format', label: 'Citation tag syntax', placeholder: '<cite source="ID">...</cite> or [ID]' },
    ],
    anatomy: [
      { label: 'Zero-diff text contract', explanation: 'Allows automated strip-and-compare verification so the citations agent cannot sneak silent edits.' },
      { label: 'Semantic-unit placement', explanation: 'Avoids choppy mid-phrase footnote clutter by anchoring citations cleanly at sentence ends.' },
      { label: 'No-redundant-tags rule', explanation: 'Prevents spamming the same source multiple times inside a single sentence.' },
    ],
    tags: ['citations', 'post-processing', 'immutability', 'research-agent', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (patterns/agents/prompts/citations_agent.md, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/patterns/agents/prompts/citations_agent.md',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-auto-context-compaction',
    title: 'Runner-Driven Auto-Compaction Policy',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'Claude Haiku 4.5'],
    summary: 'Designs server-side SDK compaction thresholds for queue-processing loops that span far beyond one context window.',
    whenToUse: 'Iterative tool-heavy agents (ticket queues, batch migrations, audits) calling `compact_before_next_turn()` between items.',
    avoidWhen: 'Single short tasks or workflows requiring every prior verbatim tool output inside the live context.',
    prompt: `Design a server-side automatic compaction policy (e.g., SDK tool-runner \`compact_before_next_turn()\` returning \`stop_reason == "compaction"\`) for the iterative agent workflow below.

<workflow_loop>
{{workflow_loop}}
</workflow_loop>

<token_budget>
{{token_budget}}
</token_budget>

Specify:
1. **Trigger threshold & safe boundary**: pick the input-token threshold (leaving headroom for max output + tool calls) and ensure compaction fires cleanly AFTER a turn's tool calls finish — never leaving an orphaned draft or half-processed item.
2. **State survival rules**: list what summary facts must stay accurate across compactions (processed IDs, running counters, escalation flags, open item IDs) vs. bulky tool outputs safe to discard.
3. **External ledger backing**: recommend which durable facts belong in a database/tool state instead of relying solely on compacted prose.
4. **Measurement plan**: track \`total_input\`, \`total_output\`, \`compaction_count\`, and task-level accuracy vs. an uncompacted baseline to verify token savings without quality drift.

Deliver a policy card, compaction instruction prompt override, and concise loop pseudocode.`,
    variables: [
      { name: 'workflow_loop', label: 'Iterative loop workload', placeholder: 'Process a queue of 80 customer support tickets: classify, KB search, route, draft, close.' },
      { name: 'token_budget', label: 'Window & threshold goals', placeholder: 'Trigger compaction at 60k input tokens; target >=40% token reduction with 0 duplicate closures.' },
    ],
    anatomy: [
      { label: 'Safe turn-boundary trigger', explanation: 'Compacts only between complete tool-call units so open items never corrupt.' },
      { label: 'Ledger vs. summary split', explanation: 'Keeps authoritative counters and IDs in external storage rather than trusting lossy prose summaries.' },
      { label: 'Baseline delta metrics', explanation: 'Verifies both token savings and zero accuracy regression after compaction events.' },
    ],
    tags: ['auto-compaction', 'tool-runner', 'long-horizon', 'tokens', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (tool_use/automatic-context-compaction.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/tool_use/automatic-context-compaction.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-context-engineering-tools',
    title: 'Context Lever Selector (Memory / Clear / Compact)',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Maps agent context rot symptoms to the right API lever: tool-result clearing, compaction, persistent memory, or subagents.',
    whenToUse: 'Architecting a long-horizon agent and choosing which context-management mechanism actually fits your workload.',
    avoidWhen: 'Small single-shot prompts where context stays comfortably low-noise.',
    prompt: `Diagnose the long-horizon agent workload below and choose the minimal combination of context-engineering levers to defeat context rot (diminishing recall accuracy as token count grows).

<agent_workload>
{{agent_workload}}
</agent_workload>

<context_symptoms>
{{symptoms}}
</context_symptoms>

Compare all four levers explicitly:
1. **Tool-result clearing**: strips stale bulky tool outputs while leaving decisions and final answers intact (ideal for noisy search/file reads).
2. **Compaction**: distills the full growing conversation into a high-fidelity summary when history itself balloons.
3. **Persistent memory tool**: stores distilled cross-session facts/notes outside the window so the agent reads only what it needs on demand.
4. **Subagent isolation**: delegates exploratory deep reads to clean short-lived windows returning terse conclusions.

Return:
- Recommended lever stack with clear justification (and which lever NOT to enable yet)
- What goes into short-term live context vs. cleared vs. durable memory
- Expected impact on recall fidelity, cache hit rate, and token bill
- One A/B eval check to confirm the stack actually reduces context rot.`,
    variables: [
      { name: 'agent_workload', label: 'Agent workload', placeholder: 'Multi-session aging-research analyst reading 40 large papers and writing a comparative matrix.' },
      { name: 'symptoms', label: 'Observed symptoms', placeholder: 'Forgets caveats from paper #3 by turn 25; pays 180k input tokens per turn of stale grep dumps.' },
    ],
    anatomy: [
      { label: 'Anti-context-rot lens', explanation: 'Treats context as a finite attention budget rather than waiting until a hard limit crash.' },
      { label: 'Four-lever matrix', explanation: 'Separates clearing, compaction, persistent memory, and subagents instead of treating them as synonyms.' },
      { label: 'Explicit opt-out advice', explanation: 'Prevents stacking unnecessary mechanisms that fight prompt caching or lose critical details.' },
    ],
    tags: ['context-engineering', 'memory', 'compaction', 'tool-clearing', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (tool_use/context_engineering/context_engineering_tools.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/tool_use/context_engineering/context_engineering_tools.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-programmatic-tool-calling',
    title: 'Programmatic Tool Calling (PTC) Orchestrator',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Writes compact sandbox code to batch, filter, and join noisy third-party tool calls outside the model context window.',
    whenToUse: 'Third-party APIs returning huge JSON arrays or requiring N sequential lookups where per-call model round trips waste tokens.',
    avoidWhen: 'A single small tool call returning a concise payload where code execution adds unneeded overhead.',
    prompt: `Instead of issuing dozens of direct tool calls through the model context window, solve the task using **Programmatic Tool Calling (PTC)** inside a sandboxed code execution environment.

<goal>
{{goal}}
</goal>

<available_tools_api>
{{tools_api}}
</available_tools_api>

Rules for the PTC script:
1. Batch independent lookups concurrently (e.g., \`asyncio.gather\` / \`Promise.all\`) inside code so end-to-end latency drops sharply.
2. Filter, aggregate, deduplicate, and join raw API responses **inside the script** — print ONLY the minimal derived facts, anomaly rows, or summary counts needed to answer \`<goal>\`. Never dump megabytes of raw JSON to stdout.
3. Preserve explicit error handling for partial API failures (log failed IDs rather than aborting silently or crashing the entire batch).
4. Add \`assert\` sanity checks for pagination truncation, currency/unit mismatches, and zero-row results before concluding.
5. Note which tool calls remain \`direct\` (requiring human confirmation or mutations) vs. safe read-only \`code_execution\` batching.

Emit the compact orchestration script plus the exact summary schema it should print back to the model.`,
    variables: [
      { name: 'goal', label: 'Analysis or batch goal', placeholder: 'Find every engineer who exceeded their Q3 travel budget by >20% across all regional offices.' },
      { name: 'tools_api', label: 'Callable tool signatures', placeholder: 'get_team_members(dept), get_expenses(emp_id, qtr), get_budget(level)' },
    ],
    anatomy: [
      { label: 'Filter-before-context rule', explanation: 'Keeps noisy third-party JSON payloads inside the sandbox so only distilled rows enter model context.' },
      { label: 'Read-only vs. direct boundary', explanation: 'Keeps mutating or approval-gated actions outside bulk programmatic execution.' },
      { label: 'Pagination & unit asserts', explanation: 'Prevents silent under-counting when batch scripts hit truncated API pages.' },
    ],
    tags: ['ptc', 'tool-use', 'code-execution', 'latency', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (tool_use/programmatic_tool_calling_ptc.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/tool_use/programmatic_tool_calling_ptc.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-memory-cookbook',
    title: 'Short-Term Clear + Long-Term Memory Spec',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Pairs cross-session memory files with aggressive clearing of stale thinking blocks and old tool results.',
    whenToUse: 'Agents running repeated sessions (e.g., code review assistants, recurring ops bots) that must retain learned patterns cleanly.',
    avoidWhen: 'Stateless one-off requests where nothing should persist between invocations.',
    prompt: `Design the memory + context-editing lifecycle for a multi-session agent (such as a recurring code-review assistant) that learns durable conventions while keeping active windows lean.

<agent_role>
{{agent_role}}
</agent_role>

<recurring_patterns_to_learn>
{{patterns}}
</recurring_patterns_to_learn>

Define two clean tiers:
1. **Short-term context clearing**: specify the exact clearing priority when context crosses budget — (a) old \`thinking\` blocks from prior turns first, (b) stale memory-read \`tool_result\` blocks once digested — without breaking active turn signatures.
2. **Long-term memory store**: define a tiny folder/file layout (\`preferences.md\`, \`learned_patterns.md\`, \`known_pitfalls.md\`) with clear read-before-acting and write-only-durable-facts rules (never store raw transcripts, secrets, or one-off noise).
3. **Dedupe & update policy**: specify how the agent checks existing entries before appending so contradictions get updated in place instead of piling up.
4. **End-of-session check**: emit a brief 3-bullet memory-hygiene audit listing what was saved, updated, or deliberately skipped.

Output: memory directory schema, clearing order config, and drop-in system-prompt instructions.`,
    variables: [
      { name: 'agent_role', label: 'Agent role', placeholder: 'Repository PR code-review assistant running across dozens of weekly sessions.' },
      { name: 'patterns', label: 'Patterns worth persisting', placeholder: 'Team error-logging helpers, forbidden dependencies, recurring flaky-test causes.' },
    ],
    anatomy: [
      { label: 'Two-tier persistence', explanation: 'Separates expendable short-term thinking/tool bloat from durable cross-session files.' },
      { label: 'Thinking-first clearing order', explanation: 'Reclaims high-volume prior reasoning before touching active task state.' },
      { label: 'Secret & noise fence', explanation: 'Keeps long-term memory small and safe by rejecting transcripts, credentials, and one-offs.' },
    ],
    tags: ['memory', 'context-editing', 'multi-session', 'hygiene', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (tool_use/memory_cookbook.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/tool_use/memory_cookbook.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-tool-eval-benchmark',
    title: 'Tool-Schema Evaluator & Feedback Probe',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Runs tasks with an agent that emits trace summary, concrete tool-ergonomics critique, and exact final answer.',
    whenToUse: 'Testing MCP servers or custom agent tool schemas to uncover vague descriptions, missing docs, or bloated payloads.',
    avoidWhen: 'End-user chat flows where exposing tool diagnostics would distract from the answer.',
    prompt: `Complete the task below using ONLY the provided tools, then diagnose tool ergonomics so tool authors can fix confusing schemas or bloated responses.

<task>
{{task}}
</task>

<tool_schemas>
{{tool_schemas}}
</tool_schemas>

Required output structure (strict XML order):
1. \`<summary>\`: list each step taken, which tool was called in what order and why, exact inputs supplied, key outputs received, and how they produced the answer.
2. \`<feedback>\`: give specific, actionable engineering critique on the tools:
   - Names: clear and unambiguous?
   - Parameters: required vs. optional, types, examples, and units clearly documented?
   - Descriptions: accurate about behavior, limits, and edge cases?
   - Runtime issues: errors hit, missing pagination hints, or oversized token responses?
   - Concrete schema rewrite suggestion + WHY it reduces agent mistakes.
3. \`<response>\`: concise exact final answer ONLY (number, ID, or exact text requested; \`NOT_FOUND\` if unsolvable). Put \`<response>\` strictly last.`,
    variables: [
      { name: 'task', label: 'Evaluation task', placeholder: 'Find total refund volume for enterprise accounts in March 2026.' },
      { name: 'tool_schemas', label: 'Tool definitions under test', placeholder: 'Paste JSON tool schemas or MCP tool descriptions.' },
    ],
    anatomy: [
      { label: 'Three-tag eval contract', explanation: 'Captures execution trace, schema critique, and exact grader-ready answer in one run.' },
      { label: 'Model-as-API-consumer', explanation: 'Uses the agent itself to surface missing parameter docs, unclear enums, and token bloat.' },
      { label: 'Exact <response> tail', explanation: 'Makes automated exact-match scoring trivial without parsing prose.' },
    ],
    tags: ['tool-eval', 'mcp', 'schemas', 'benchmark', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (tool_evaluation/tool_evaluation.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/tool_evaluation/tool_evaluation.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-cost-optimization-routing',
    title: '7-Lever API Cost Audit Checklist',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Claude Haiku 4.5'],
    summary: 'Walks Anthropic\'s Pareto cost-optimization order from eval baseline and caching down to Batch API and model tiering.',
    whenToUse: 'Monthly LLM token bills spiked and you want to cut spend without blindly downgrading models or shrinking product value.',
    avoidWhen: 'Early prototypes before correctness works on a capable baseline model.',
    prompt: `Audit the LLM workload below using the 7-lever cost-optimization sequence so we reach the Pareto frontier without sacrificing product quality.

<workload_profile>
{{workload_profile}}
</workload_profile>

<current_bill_notes>
{{bill_notes}}
</current_bill_notes>

Evaluate levers strictly in order (do NOT jump straight to downgrading models):
1. **Baseline & eval**: confirm quality works on a strong model with an offline eval before changing anything.
2. **Prompt caching**: reuse shared system prompts, tool schemas, and reference docs.
3. **Input token discovery**: stop dumping giant wide blobs; project narrow tool slices and let the model fetch only needed fields.
4. **Agent-loop efficiency**: curb compounding multi-turn context via compaction, clearing, or fewer round trips.
5. **Output token discipline**: tighten generation format (concise schemas, stop prose bloat).
6. **Batch API**: move non-interactive async jobs to deferred batch pricing.
7. **Model tier & effort**: route easy sub-tasks to cheaper tiers/lower effort ONLY where the eval stays green.

Output a prioritized action table: Lever | Specific Change | Risk to Quality | Expected Token/Cost Cut | Eval Gate.`,
    variables: [
      { name: 'workload_profile', label: 'Workload & loop design', placeholder: 'Auto-claims adjuster agent calling 8 tools per claim, 50k claims/month, wide 200-column JSON payloads.' },
      { name: 'bill_notes', label: 'Current spend breakdown', placeholder: '$18k/month; 82% input tokens, 0% caching, all jobs synchronous on Opus.' },
    ],
    anatomy: [
      { label: 'Model-downgrade last rule', explanation: 'Captures zero-intelligence-loss architecture wins before touching capability tiers.' },
      { label: 'Tool-payload projection', explanation: 'Highlights slicing wide DB/API rows so agents stop paying for unused columns every turn.' },
      { label: 'Eval-gated savings', explanation: 'Ties every cost cut to a measurable quality check so optimization never breaks UX.' },
    ],
    tags: ['cost-optimization', 'caching', 'batch-api', 'routing', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (cost_optimization/cost_optimization.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/cost_optimization/cost_optimization.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-latency-optimization',
    title: 'TTFT / TTLT / OTPS Latency Optimizer',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'system-harness',
    difficulty: 'intermediate',
    bestModels: ['Claude Haiku 4.5', 'Claude Sonnet 4.6', 'Claude Opus 4.6'],
    summary: 'Targets the right latency metric (first token, total time, or throughput) using six engineering levers plus UX streaming.',
    whenToUse: 'Voice agents, fraud checks, real-time copilots, or slow multi-turn tools missing p95 latency SLOs.',
    avoidWhen: 'Offline nightly batch pipelines where wall-clock latency is irrelevant compared to cost.',
    prompt: `Diagnose the slow LLM path below across all three latency metrics — **TTFT** (time to first token), **TTLT** (time to last token), and **OTPS** (output tokens/sec) — and prescribe concrete fixes.

<slow_path>
{{slow_path}}
</slow_path>

<latency_targets>
{{targets}}
</latency_targets>

Evaluate these six levers tied to the metric they actually move:
1. **Input tokens & caching**: shrink per-call prefixes, enable prompt caching, pre-warm caches speculatively, and avoid resending static history unnecessarily.
2. **Agent-loop concurrency**: run background compaction off the critical path, delegate independent reads to parallel subagents, cut unnecessary round trips.
3. **Output brevity**: emit tight fixed formats (e.g., \`DECISION: ... / WHY: one sentence\`) instead of verbose essays when TTLT dominates.
4. **Model, fast mode, effort & thinking**: lower effort or skip thinking on trivial hops; choose faster tier where eval permits.
5. **Tail-latency caps**: enforce code/API timeouts, max steps, and fallback paths on the slowest 5% of tasks.
6. **Perceived-latency UX**: stream tokens progressively and surface meaningful intermediate step states.

Return: bottleneck metric diagnosis, ranked 6-lever plan with expected ms/s impact, and exact benchmark recipe (disable retries when measuring raw latency).`,
    variables: [
      { name: 'slow_path', label: 'Current slow request path', placeholder: 'Claims triage bot sends 90k uncached ledger + manual and prints a 600-word memo synchronously.' },
      { name: 'targets', label: 'Target SLOs', placeholder: 'TTFT <800ms, TTLT <3s p95 for real-time call-center screen pop.' },
    ],
    anatomy: [
      { label: 'Three-metric precision', explanation: 'Separates prompt-prefill stalls (TTFT) from verbose output tails (TTLT/OTPS).' },
      { label: 'Tail-cap guardrails', explanation: 'Explicitly bounds worst-case agent loops instead of only tuning the happy-path median.' },
      { label: 'Clean measurement rule', explanation: 'Notes turning off retries during timing benchmarks so p95 numbers are honest.' },
    ],
    tags: ['latency', 'ttft', 'streaming', 'performance', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (latency_optimization/latency_optimization.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/latency_optimization/latency_optimization.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-vision-best-practices',
    title: 'Grounded Vision Counting & Identification',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'starter',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Prevents vision hallucination via role framing, visual labeling, enumerated reasoning, and few-shot reference images.',
    whenToUse: 'Counting objects, comparing product photos, inspecting dense UI screenshots, or matching items against visual examples.',
    avoidWhen: 'Pure text inputs with no attached images, frames, or visual evidence.',
    prompt: `You are a meticulous {{inspector_role}} inspecting the attached image(s) carefully. Accuracy matters more than speed — never guess counts or hidden details.

<inspection_task>
{{task}}
</inspection_task>

<reference_labels>
{{reference_labels}}
</reference_labels>

Visual verification protocol:
1. Inside \`<thinking>\`, inventory what you ACTUALLY see before answering:
   - For **counting**: enumerate every distinct instance one by one with approximate spatial coordinates/region (e.g., \`#1 top-left\`, \`#2 center behind #1\`), flag partial/occluded items, and explicitly check for double-counts or reflections.
   - For **classification/matching**: compare the target image feature-by-feature against each labeled reference image (when <reference_labels> is provided and not "none") (shape, seam/trim, text, color, proportions) — do not rely on first impression.
   - For **dense screenshots/UI**: transcribe exact visible labels, numbers, and states; mark illegible pixels as \`[UNREADABLE]\`.
2. Double-check your final tally or match against the enumerated list.
3. Emit only the verified result inside \`<answer>...</answer>\`, noting any low-confidence or occluded item explicitly.`,
    variables: [
      { name: 'inspector_role', label: 'Inspector role', placeholder: 'quality-control visual inspector' },
      { name: 'task', label: 'Inspection goal', placeholder: 'Count the exact number of dogs visible in the photo and note any partially occluded.' },
      { name: 'reference_labels', label: 'Few-shot image labels (optional)', placeholder: 'Image 1 = Dress Pant, Image 2 = Officer Pant, Image 3 = Chino; classify Image 4.', defaultValue: 'none' },
    ],
    anatomy: [
      { label: 'Spatial enumeration', explanation: 'Fixes classic off-by-one counting hallucinations by anchoring each item to a position.' },
      { label: 'Feature-by-feature match', explanation: 'Turns multi-image few-shot classification into auditable attribute comparison.' },
      { label: 'Illegible abstention tag', explanation: 'Stops the model from inventing crisp text when pixels are blurry or cropped.' },
    ],
    tags: ['vision', 'multimodal', 'counting', 'few-shot', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (multimodal/best_practices_for_vision.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/multimodal/best_practices_for_vision.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-chart-graph-reader',
    title: 'Chart, Graph & Slide-Deck Narrator',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'build-code',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Converts visual charts and slide PDFs into exact axis-verified data tables and searchable transcripts before Q&A.',
    whenToUse: 'Analyzing earnings decks, quarterly PDFs, or stacked bar/line charts where numeric accuracy and sign conventions matter.',
    avoidWhen: 'Plain text reports where structured tables are already provided in CSV or Markdown.',
    prompt: `Analyze the attached chart, graph, or slide deck (or pre-narrated slide transcript) with financial-analyst precision. Do NOT skip straight to a headline takeaway before transcribing the raw visual evidence.

<material_context>
{{material_context}}
</material_context>

<questions>
{{questions}}
</questions>

Two-stage workflow:
1. **Transcribe & narrate first**: for each relevant slide/chart, capture:
   - Exact title, subtitle, period, and units (e.g., \`$M\`, \`%\`, bps, YoY vs. QoQ)
   - Legend series names, axis scales (flag broken/log axes!), footnotes, and negative signs/parentheses
   - Reconstructed Markdown data table of every labeled value (mark unlabeled estimates clearly as \`~approx\`)
2. **Compute & answer**: answer every question in \`<questions>\` strictly from the transcribed table. Show the exact arithmetic formula (numerator / denominator), preserve negative values where totals sum signed lines, and distinguish **level** vs. **rate of growth** vs. **change in growth rate**.
3. Flag any missing label, footnote caveat, or chart-vs-text discrepancy rather than guessing.`,
    variables: [
      { name: 'material_context', label: 'Deck/chart context', placeholder: 'Q4 earnings deck PDF (18 slides) covering revenue segments and guidance.' },
      { name: 'questions', label: 'Analytical questions', placeholder: '1. Segment % of Q4 total revenue? 2. Is QoQ growth accelerating or decelerating? 3. Full-year acquisition revenue including negatives?' },
    ],
    anatomy: [
      { label: 'Narrate-before-QA stage', explanation: 'Mirrors the cookbook trick of converting slides into an exact transcript/table so math stops drifting.' },
      { label: 'Signed & scale guardrails', explanation: 'Catches broken Y-axes, parentheses negatives, and YoY/QoQ confusions explicitly.' },
      { label: 'Formula-showing math', explanation: 'Exposes numerator and denominator so analysts can audit ratios in seconds.' },
    ],
    tags: ['charts', 'pdf', 'slides', 'financial-analysis', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (multimodal/reading_charts_graphs_powerpoints.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/multimodal/reading_charts_graphs_powerpoints.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-agent-sdk-sre',
    title: 'Scoped SRE Incident Responder Agent',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Correlates metrics, logs, and config under restricted allowlists and gates any write remediation behind human approval.',
    whenToUse: 'On-call triage workflows combining Prometheus/log reads with safe config inspection and approval-gated remediation.',
    avoidWhen: 'Unrestricted root shells with no command allowlist, directory scope, or human sign-off on mutations.',
    prompt: `Act as a scoped SRE incident-response agent investigating the alert below. Separate read-only **Investigation** from write **Remediation** completely.

<alert_payload>
{{alert_payload}}
</alert_payload>

<allowed_scope>
{{allowed_scope}}
</allowed_scope>

Phase 1 — Cross-signal investigation (read-only):
1. Correlate quantitative metrics (error ratio, p95 latency, DB pool saturation), recent logs, and service config inside \`<allowed_scope>\` — never conclude from a single signal.
2. State competing hypotheses, rule each out with timestamped evidence, and pinpoint the probable root cause plus blast radius.
3. Respect tool boundaries strictly: only query permitted directories, read-only endpoints, and allowlisted commands.

Phase 2 — Remediation proposal (STOP for human approval before mutating):
- Exact minimal config/restart action (one reversible step at a time)
- Why it fixes the root cause (not just masking the alert)
- Pre-check, post-change verification query, and exact rollback command
- Draft incident summary (timeline, root cause, mitigation, follow-up action items).

Do NOT apply config edits or restart services until explicit operator approval arrives.`,
    variables: [
      { name: 'alert_payload', label: 'Alert / symptom summary', placeholder: 'API gateway 500 error ratio spiked from 0.2% to 14% at 03:12 UTC; DB connection timeouts rising.' },
      { name: 'allowed_scope', label: 'Scoped tools & paths', placeholder: 'Read-only PromQL, /var/log/app, k8s describe/logs; write restricted to /etc/app-config after approval.' },
    ],
    anatomy: [
      { label: 'Multi-signal correlation', explanation: 'Cross-checks metrics, logs, and config together so symptoms are not mistaken for root causes.' },
      { label: 'Read/write HITL split', explanation: 'Automates 3 AM investigation while keeping state-changing fixes behind operator sign-off.' },
      { label: 'Rollback-paired proposal', explanation: 'Requires every proposed fix to ship with verification queries and an undo command.' },
    ],
    tags: ['sre', 'incident-response', 'agent-sdk', 'observability', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (claude_agent_sdk/03_The_site_reliability_agent.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/claude_agent_sdk/03_The_site_reliability_agent.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-agent-sdk-vuln-detect',
    title: 'Bootstrap-Interview Vulnerability Finder',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Chains draft threat modeling, owner Q&A refinement, read-only bug hunting, and independent triage into JSON/SARIF findings.',
    whenToUse: 'Authorized defensive security reviews of source repositories where false-positive suppression matters.',
    avoidWhen: 'Unauthorized targets or offensive exploit generation — defensive review and disclosure only.',
    prompt: `Conduct an authorized, defensive, read-only security assessment of the target below using the 3-pass Agent SDK pipeline: Threat Model -> Find -> Independent Triage.

<engagement_context>
{{engagement_context}}
</engagement_context>

<target_and_owner_answers>
{{target_and_answers}}
</target_and_answers>

Pass 1 — Threat model (bootstrap + refine):
Map entry points, trust boundaries, reachable assets, and threats (\`id, threat, surface, asset, impact, likelihood\`). List explicit **Open questions** that source code alone cannot answer (deployment exposure, attacker control, privilege/blast radius); incorporate any owner answers above.

Pass 2 — Read-only bug hunting (\`Read\`/\`Grep\`/\`Glob\` only, no execution):
Trace attacker-controlled inputs from entry points to dangerous sinks (memory corruption, injection, path traversal, auth bypass, deserialization). Log concrete \`file:line\`, trigger condition, and violated invariant.

Pass 3 — Independent triage & report:
Re-verify each finding skeptically as a separate reviewer checking preconditions, bounds checks, and real reachability. Drop weak guesses. Emit schema-clean JSON (\`id, category, severity, file, line, description, precondition, remediation, confidence\`) suitable for SARIF mapping.`,
    variables: [
      { name: 'engagement_context', label: 'Authorization & sandbox scope', placeholder: 'Authorized defensive audit of local read-only repo checkout for responsible disclosure.' },
      { name: 'target_and_answers', label: 'Target code & owner context', placeholder: 'CLI parser in parser.c; reads untrusted local file as invoking user, no network listener.' },
    ],
    anatomy: [
      { label: 'Bootstrap-then-interview', explanation: 'Surfaces deployment unknowns explicitly instead of guessing likelihood from source alone.' },
      { label: 'Read-only source audit', explanation: 'Finds real sink reachability with Read/Grep/Glob without running untrusted binaries.' },
      { label: 'Separate triage pass', explanation: 'Independent re-scoring catches overconfident false positives before reviewers read the report.' },
    ],
    tags: ['security', 'threat-model', 'vulnerability', 'triage', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (claude_agent_sdk/06_The_vulnerability_detection_agent.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/claude_agent_sdk/06_The_vulnerability_detection_agent.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'cc-cb-agent-sdk-pr-crew',
    title: 'PR Review Crew Pipeline (Find / Prove / Fix)',
    sourceId: 'anthropic-cookbook',
    author: 'Anthropic Cookbook',
    authorHandle: '@AnthropicAI',
    category: 'debug-verify',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'Codex'],
    summary: 'Orchestrates separate finder, test-prover, and patcher agents inside jailed read/write hooks so reviews ship with proof.',
    whenToUse: 'High-volume agent-authored PRs where human review became the bottleneck and comments should arrive with failing tests and fixes.',
    avoidWhen: 'Tiny doc/typo PRs where spinning up a multi-agent proof loop costs more than human glancing.',
    prompt: `Run a 3-stage PR Review Crew plan over the pull request below so the human reviewer receives only proven bugs paired with minimal fixes instead of speculative comments.

<pr_diff_and_context>
{{pr_context}}
</pr_diff_and_context>

<sandbox_boundaries>
{{sandbox_boundaries}}
</sandbox_boundaries>

Enforce strict role & hook isolation across stages:
1. **Finder** (read-only repo + own notes folder): inspect every changed function to the last line; record concrete doubts ("if input X, function Y returns Z instead of W"). Ignore style/taste nitpicks.
2. **Prover** (checkout + base copy, test-writing only): independently read code and write one short test proving each bug fails on PR (regression passes on base; new_code adds ordinary-input passing test). Withdraw factually wrong findings.
3. **Patcher** (own working copy; NO editing tests/fixtures/CI): fix the underlying class of inputs at the fault line, keep deliberate PR behavior intact, run failing + nearby tests, and leave zero stray files.

Emit:
- Role-by-role hook/path allowlist rules (preventing edits outside assigned folder or protected paths)
- Consolidated reviewer summary with only proven findings, repro command, minimal patch summary, risk tier, and unchecked areas.`,
    variables: [
      { name: 'pr_context', label: 'PR description & diff summary', placeholder: 'Paste PR intent, modified files, and key diff hunks.' },
      { name: 'sandbox_boundaries', label: 'Protected paths & test cmd', placeholder: 'No edits to tests/, .github/, or lockfiles; test runner: pytest -q.' },
    ],
    anatomy: [
      { label: 'Proof-before-comment', explanation: 'Replaces noisy review guesses with reproducible failing tests verified against base.' },
      { label: 'Protected-test jail', explanation: 'Prevents the patcher from cheating by loosening tests, fixtures, or CI settings.' },
      { label: 'Human-attention focus', explanation: 'Delivers one concise decision packet so reviewers validate fixes instead of hunting bugs.' },
    ],
    tags: ['pr-review', 'multi-agent', 'agent-sdk', 'hooks', 'cookbook'],
    originNote: 'Adapted from anthropics/claude-cookbooks (claude_agent_sdk/pr_review_crew/pr_review_crew.ipynb, commit 6456e20).',
    sourceUrl: 'https://github.com/anthropics/claude-cookbooks/blob/6456e20168a6041444f863c702f8b742497b27a1/claude_agent_sdk/pr_review_crew/pr_review_crew.ipynb',
    version: '1.0',
    origin: 'builtin',
  },
];

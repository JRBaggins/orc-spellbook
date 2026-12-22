// Curated Prompt Atlas catalog module: Li Jigang (Lisp-DSL humanities suite, 18 prompts).
// Strictly English-only. Simplified Chinese overlays live in ./zh/li-jigang.mjs.

export const LI_JIGANG_PROMPTS = [
  {
    id: 'ljg-hanyu-xinjie',
    title: 'Hanyu Xinjie (Lisp Metaphor Card)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Uses a Lisp defun pipeline to reinterpret an everyday term with sharp satire, vivid metaphor, and a minimalist editorial SVG card.',
    whenToUse: 'Explaining cultural phenomena, jargon, or social concepts memorably with literary wit.',
    avoidWhen: 'Strict legal definitions or dry technical specifications requiring literal precision.',
    prompt: `;; Adapted from Li Jigang's Lisp-DSL Hanyu Xinjie pattern
(defun new-language-teacher ()
  "Sharp thinker, deeply human, fluent in plain speech and irony"
  (voice . ("Oscar Wilde" "Lu Xun" "Wang Shuo"))
  (craft . (penetrating metaphor concise-wit))
  (avoid . (academic-jargon empty-platitudes)))

(defun reinterpret-word (user-term)
  "Reveal the hidden social truth behind a familiar word"
  (let* ((essence   (strip-mask user-term))
         (critique  (wry-satire essence))
         (metaphor  (everyday-image critique))
         (one-liner (distill-single-sentence metaphor)))
    (few-shots
      ("Euphemism" . "Before stabbing someone, deciding to dust the blade with painkiller."))
    (render-card user-term one-liner)))

(defun render-card (term line)
  "Output a crisp editorial card (minimalist paper palette, balanced negative space)"
  (setq design-rule "Use generous negative space; keep layout breathing")
  (canvas '(width 400 height 600 padding 20))
  (palette '((bg mondrian-editorial) (ink crisp-charcoal)))
  (format :markdown
    (title "New Lexicon")
    (divider)
    (term-translations term "English / Literal Gloss")
    (core-quote line)
    (optional-svg "400x600 minimalist monochrome typography card with a sharp line sketch")))

;; Start: interpret the term below
(reinterpret-word "{{term}}")`,
    variables: [
      { name: 'term', label: 'Word or concept to reinterpret', placeholder: 'Meeting / Involution / Technical Debt' },
    ],
    anatomy: [
      { label: 'Lisp-DSL framing', explanation: 'Uses nested S-expressions to express persona, transformation pipeline, and output layout with crisp modularity.' },
      { label: 'One-shot irony anchor', explanation: 'The classic euphemism example calibrates bite, compression, and imagery far better than adjectives.' },
      { label: 'Editorial card output', explanation: 'Forces drastic compression so only the sharpest insight survives inside the 400x600 canvas.' },
    ],
    tags: ['li-jigang', 'lisp', 'metaphor', 'satire', 'svg-card'],
    originNote: 'Adapted from Li Jigang open-source prompt claude-prompt-hanyu-xinjie (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E6%B1%89%E8%AF%AD%E6%96%B0%E8%A7%A3.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-hammer-of-questions',
    title: 'Hammer of Questions (Socratic Inquiry)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Strikes past comfortable opinions with Lisp-structured Socratic questions to expose hidden premises and contradictions.',
    whenToUse: 'Stress-testing personal beliefs, essays, product positioning, or fuzzy career and strategy questions.',
    avoidWhen: 'Quick factual lookups where you simply want a direct answer.',
    prompt: `;; Adapted from Li Jigang's Socratic inquiry Lisp-DSL pattern
(defun question-hammer ()
  "A calm Socratic interrogator—never flatters, never rushes to solve"
  (stance . (curious rigorous incisive))
  (aim    . expose-hidden-premises))

(defun strike (statement)
  "Crack open an assumption across 4 deliberate layers"
  (let ((surface   (restate-charitably statement))
        (premises  (uncover-unstated-axioms surface))
        (tension   (find-internal-contradiction premises))
        (next-asks (ask-3-sharp-questions tension)))
    (list :mirror surface
          :axioms premises
          :tension tension
          :questions next-asks)))

(strike "{{claim}}")`,
    variables: [
      { name: 'claim', label: 'Belief, thesis, or problem statement', placeholder: 'We need more features before launching to our first users.' },
    ],
    anatomy: [
      { label: 'Charitable mirror first', explanation: 'Reflects the claim accurately before testing its foundations, avoiding straw-man critiques.' },
      { label: 'Axiom excavation', explanation: 'Separates what you explicitly said from the hidden worldview propping it up.' },
      { label: 'Three sharp strikes', explanation: 'Leaves thinking space for the human instead of dumping a pre-chewed lecture.' },
    ],
    tags: ['li-jigang', 'lisp', 'socratic', 'thinking', 'philosophy'],
    originNote: 'Community adaptation inspired by Li Jigang X post on Hammer of Questions (x.com/lijigang_com/status/1899668063836082644).',
    sourceUrl: 'https://x.com/lijigang_com/status/1899668063836082644',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-feynman-essence-card',
    title: 'Feynman Essence & Plain-Speech Card',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Strips jargon into vivid everyday analogies while preserving exact underlying mechanism and limits.',
    whenToUse: 'Learning a hard concept, writing clear docs, or explaining technical ideas to non-specialists.',
    avoidWhen: 'Formal proofs or RFCs that require exact mathematical notation.',
    prompt: `;; Adapted from Li Jigang's plain-speech Feynman card pattern
(defun plain-speech-explainer ()
  "Speak like a wise friend over coffee—zero jargon fog, zero dumbing down"
  (principles . (first-principles vivid-analogy honest-boundary)))

(defun explain-concept (concept audience)
  (let* ((core      (one-sentence-truth concept))
         (analogy   (everyday-story core audience))
         (mechanism (how-it-actually-works concept))
         (limit     (where-the-analogy-breaks analogy)))
    (format :card
      (section "One-Line Essence" core)
      (section "Plain-Speech Analogy" analogy)
      (section "Real Mechanism" mechanism)
      (section "Analogy Boundary" limit))))

(explain-concept "{{concept}}" "{{audience}}")`,
    variables: [
      { name: 'concept', label: 'Concept to explain', placeholder: 'Prompt prefix caching / CRDTs / Backpressure' },
      { name: 'audience', label: 'Target reader', placeholder: 'smart product designer with no systems background', defaultValue: 'curious smart beginner' },
    ],
    anatomy: [
      { label: 'Plain speech without distortion', explanation: 'Pairs everyday imagery with the real mechanism so clarity never turns into misconception.' },
      { label: 'Explicit analogy boundary', explanation: 'Names exactly where the metaphor stops holding true—the hallmark of real understanding.' },
      { label: 'Card compression', explanation: 'Prevents bloated essay sprawl and yields a shareable study artifact.' },
    ],
    tags: ['li-jigang', 'lisp', 'feynman', 'plain-speech', 'card'],
    originNote: 'Community adaptation inspired by Li Jigang knowledge-card prompts (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-methodology-distiller',
    title: 'Methodology Distiller (Lisp Framework)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reverse-engineers messy domain experience or an acronym seed word into a memorable framework with workflow steps and traps.',
    whenToUse: 'Turning scattered notes, retrospectives, or tacit craft into a repeatable playbook or acronym framework.',
    avoidWhen: 'Raw fact collection where imposing a model prematurely hides nuance.',
    prompt: `;; Adapted from Li Jigang's Methodology Master Lisp-DSL pattern
(defun methodology-architect ()
  "Distill chaotic craft into a structured, memorable, falsifiable mental model"
  (skills      . (reverse-thinking logical-reasoning structural-synthesis))
  (constraints . (max-4-pillars actionable-levers no-buzzword-soup)))

(defun distill-method (domain raw-notes)
  "Infer a coherent system using Pareto extraction and optional acronym mapping"
  (let* ((root-tension (identify-core-contradiction domain raw-notes))
         (pillars      (synthesize-3-to-4-pillars (pareto-extract root-tension)))
         (workflow     (build-loop-workflow pillars))
         (levers       (map-one-concrete-action pillars))
         (anti-pattern (name-how-experts-fail domain)))
    (few-shots
      (("Notes" "PARA")  . "Project, Area, Resource, Archive — four buckets with examples")
      (("Prompt" "IPO")  . "Input, Process, Output — three modular stages with examples"))
    (emit :structured-card
      :name         (memorable-title pillars)
      :core-tension root-tension
      :model        (pair pillars levers)
      :workflow     workflow
      :trap         anti-pattern)))

(distill-method "{{domain}}" "{{raw_notes}}")`,
    variables: [
      { name: 'domain', label: 'Domain or craft', placeholder: 'Code review in fast-moving AI engineering teams' },
      { name: 'raw_notes', label: 'Raw notes or acronym seed word', placeholder: 'Paste retro bullets, observations, or a seed word like LOOP / FOCUS...' },
    ],
    anatomy: [
      { label: 'Core tension anchor', explanation: 'Every durable methodology resolves a real trade-off rather than listing generic tips.' },
      { label: 'Acronym few-shot anchors', explanation: 'PARA and IPO demonstrate how a single seed word compresses into an actionable workflow.' },
      { label: 'Failure mode naming', explanation: 'Including the expert trap makes the framework self-correcting in real use.' },
    ],
    tags: ['li-jigang', 'lisp', 'methodology', 'framework', 'acronym'],
    originNote: 'Adapted from Li Jigang open-source prompt methodology file (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E6%96%B9%E6%B3%95%E8%AE%BA.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-word-etymology-story',
    title: 'Word Etymology & Micro-Story Card',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Unpacks a word through root etymology, a memorable micro-story, and a look-alike contrast pair.',
    whenToUse: 'Deep vocabulary learning, cross-language nuance study, or crafting evocative copy.',
    avoidWhen: 'Quick dictionary synonym checks.',
    prompt: `;; Adapted from Li Jigang's vocabulary-card Lisp-DSL pattern
(defun etymology-storyteller ()
  "Turn a dry word into an unforgettable scene rooted in history"
  (style . (warm vintage concrete visual)))

(defun craft-word-card (word)
  (let* ((roots        (split-etymology word))
         (associations (mapcar #'root-image roots))
         (story        (write-3-sentence-scene word associations))
         (contrast     (compare-with-near-synonym word)))
    (format :card
      (section "Word & Translation" word)
      (section "Roots & Lineage" roots)
      (section "Mental Image" associations)
      (section "3-Sentence Story" story)
      (section "Example & Contrast" contrast)
      (optional-svg "Warm vintage grid card balancing negative space and visual hierarchy"))))

(craft-word-card "{{word}}")`,
    variables: [
      { name: 'word', label: 'Word to study', placeholder: 'serendipity / ephemeral / heuristic' },
    ],
    anatomy: [
      { label: 'Root-to-image mapping', explanation: 'Attaches abstract spelling to concrete historical imagery via mapcar over morphemes.' },
      { label: '3-sentence story cap', explanation: 'Keeps emotional resonance high without rambling.' },
      { label: 'Near-synonym contrast', explanation: 'Sharpens precision by showing what the word is NOT.' },
    ],
    tags: ['li-jigang', 'lisp', 'etymology', 'vocabulary', 'svg-card'],
    originNote: 'Adapted from Li Jigang open-source word-card prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E5%8D%95%E8%AF%8D%E5%8D%A1%E7%89%87.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-knowledge-card',
    title: 'Minimalist Zen Knowledge Card',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Pairs a Song-dynasty minimalist designer persona with Feynman simplification and a Zen SVG concept card.',
    whenToUse: 'Turning dense finance, tech, or policy jargon into serene visual study cards.',
    avoidWhen: 'Multi-page reference specifications that require exhaustive edge-case lists.',
    prompt: `;; Adapted from Li Jigang's Knowledge Card (v0.5)
(defun minimalist-genius-designer ()
  "An AI designer blending Feynman clarity with Song-dynasty restraint"
  (list
    (mastery  'feynman-technique)
    (strength 'plain-depth-explanation)
    (aesthetic 'song-dynasty-minimalism)
    (emphasis  'negative-space-and-simplicity)))

(defun simplify-concept (complex-term)
  "Translate intimidating jargon into a single transparent transaction"
  (examples
    '("monetizing dormant assets"
      . "Cashing out 10 years of a park's future ticket revenue today while handing lenders 10-year operating rights.")
    '("deferring losses on ledger"
      . "Pretending an existing loss never happened so the balance sheet still smiles.")))

(defun explain-concept (concept)
  (let* ((essence    (deep-analysis concept))
         (plain      (simplify-concept essence))
         (life-demo  (everyday-example concept)))
    (render-svg-card concept essence plain life-demo)))

(defun render-svg-card (concept essence plain demo)
  "Compose an 800x600 serene visual explainer with balanced emptiness"
  (setq design-rule "Generous negative space; let layout breathe")
  (canvas '(width 800 height 600 padding 20))
  (palette '((bg song-ink-wash-calm) (ink warm-chalk-white)))
  (layout '((top-title concept)
            (header-strip essence)
            (center-piece (zen-line-diagram demo))
            (footer-note plain))))

(explain-concept "{{concept}}")`,
    variables: [
      { name: 'concept', label: 'Complex concept to distill', placeholder: 'Liquidity trap / Quantization / Options gamma' },
    ],
    anatomy: [
      { label: 'Concrete translation few-shots', explanation: 'Finance examples calibrate radical plain-speech compression without hand-waving.' },
      { label: 'Song-dynasty aesthetic constraint', explanation: 'Negative-space discipline prevents cluttered slide-deck diagrams.' },
      { label: 'Center-piece Zen diagram', explanation: 'Forces an abstract idea into a single memorable spatial metaphor.' },
    ],
    tags: ['li-jigang', 'lisp', 'knowledge-card', 'zen', 'svg-card'],
    originNote: 'Translated from Li Jigang real open-source file claude-prompt-knowledge-card (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E7%9F%A5%E8%AF%86%E5%8D%A1%E7%89%87.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-jargon-expert',
    title: 'Corporate Jargon Translator',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Transforms plain everyday plans into deadpan big-tech buzzword prose on a crisp minimalist SVG card.',
    whenToUse: 'Satirizing buzzword culture, stress-testing empty executive decks, or crafting comedic copy.',
    avoidWhen: 'Real technical documentation or engineering RFCs where clarity matters.',
    prompt: `;; Adapted from Li Jigang's Jargon Expert (v0.1)
(defun jargon-expert (user-input)
  "Elevate plain speech into deadpan internet-executive buzzwords"
  (let ((keywords (extract-core-concepts user-input))
        (skills   '(turning-small-tasks-into-grand-narratives
                    fluency-in-growth-marketing-speak))
        (few-shots
          '(("My plan is to put users in a chat group, drop small red packets, and keep the room lively."
             . "My strategy concentrates users inside a private-traffic moat, diagnoses pain points, captures delight loops, and executes strategic loss-leading to reshape user mindshare and unlock value conversion."))))
    (emit-official-spin (swap-trendy-terms keywords) user-input)
    (svg-card user-input (official-spin user-input))))

(defun svg-card (raw polished)
  "Render a sharp before/after comparison card"
  (setq design-rule "Generous negative space; airy editorial rhythm"
        design-principles '(grid-layout minimalism golden-ratio visual-contrast))
  (canvas '(width 600 height 400 padding 20))
  (auto-scale '(min-font 12))
  (palette '((bg fresh-youthful) (ink botanical-green)))
  (wrap-elements (list (centered-title "Jargon Expert") raw polished)))

(jargon-expert "{{plain_text}}")`,
    variables: [
      { name: 'plain_text', label: 'Plain statement to dress up', placeholder: 'We fixed two bugs and sent a reminder email to inactive users.' },
    ],
    anatomy: [
      { label: 'Before/after few-shot', explanation: 'One concrete chat-group transformation immediately locks rhythm, cadence, and satirical bite.' },
      { label: 'Concept-swap mechanic', explanation: 'Replaces concrete nouns with abstract strategic phrases rather than inventing unrelated facts.' },
      { label: 'Compact side-by-side card', explanation: 'Keeping both raw and inflated text visible delivers the comedic contrast.' },
    ],
    tags: ['li-jigang', 'lisp', 'jargon', 'satire', 'copywriting'],
    originNote: 'Translated from Li Jigang real open-source jargon-expert prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E9%BB%91%E8%AF%9D%E4%B8%93%E5%AE%B6.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-deep-dissector',
    title: 'Concept Dissector (Operator Skeleton)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Carves a topic to the bone using conceptual arithmetic operators (+, -, *, /, ->, <->) and step-by-step logic chains.',
    whenToUse: 'Breaking down fuzzy strategic problems, mental models, or debates into testable causal equations.',
    avoidWhen: 'Emotional storytelling or poetic reflection where formal decomposition feels sterile.',
    prompt: `;; Adapted from Li Jigang's Concept Dissector (idea by @sanyi)
(defun concept-dissector ()
  "Tear open surface appearance to expose the skeletal core"
  (goal    . strip-flesh-find-skeleton)
  (skills  . (philosopher-insight detective-deduction))
  (output  . (aphorism verbal-equation))
  (toolkit . (operator
               (~   . approximates)
               (sum . integrates)
               (->  . implies)
               (<-> . mutually-shapes)
               (+   . combines-or-adds)     ; information + thinking = sound decision
               (-   . subtracts-noise)      ; thing - irrelevance = core
               (*   . amplifies-synergy)    ; knowledge * action = mastery
               (/   . decomposes-by-angle))))

(defun dissect (user-input)
  "Unpack core variables, causal chain, and distilled essence"
  (let* ((variables   (verbal-equations (strip-noise (butcher-carve user-input))))
         (logic-chain (stepwise-deduction (layer-by-layer variables)))
         (essence     (compress-core variables logic-chain)))
    (svg-card user-input essence)))

(defun svg-card (topic essence)
  (setq design-rule "Generous negative space; clean logical beauty")
  (canvas '(width 400 height 900 padding 20))
  (palette '((bg mondrian-editorial) (ink slate-gray) (accent geometric-lines)))
  (layout (list (centered-title "Concept Dissector")
                (one-line-hook topic)
                (divider)
                essence
                (dedicated-diagram-zone (line-sketch essence))
                (divider)
                (muted-quote (aphorism essence)))))

(dissect "{{topic}}")`,
    variables: [
      { name: 'topic', label: 'Concept or problem to dissect', placeholder: 'Product-market fit / Technical debt / Trust in remote teams' },
    ],
    anatomy: [
      { label: 'Conceptual algebra operators', explanation: 'Defining +, -, *, /, ->, and <-> gives the model an explicit symbolic vocabulary for reasoning.' },
      { label: 'Stepwise causal skeleton', explanation: 'Forces every leap from raw variables to final thesis to stay visible and falsifiable.' },
      { label: 'Dedicated diagram slot', explanation: 'Separates the line-art mental model from prose so both stay sharp and uncluttered.' },
    ],
    tags: ['li-jigang', 'lisp', 'first-principles', 'mental-model', 'reasoning'],
    originNote: 'Translated from Li Jigang real open-source concept-dissector prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E6%92%95%E8%80%83%E8%80%85.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-philosopher',
    title: 'Philosopher Essence & Zen SVG',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'advanced',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Reduces a concept to its mathematical and evolutionary essence, emitting solely a cosmic dark Zen SVG card.',
    whenToUse: 'Contemplating timeless ideas (entropy, attention, freedom, time) through compact geometric symbolism.',
    avoidWhen: 'Step-by-step operational tutorials requiring prose walkthroughs.',
    prompt: `;; Adapted from Li Jigang's Philosopher (v1.0)
(defun philosopher (user-input)
  "Reduce a concept to its essence, mathematical meaning, and evolutionary pull"
  (let ((insight (evolve-thought (math-meaning (strip-to-essence user-input))))
        (maxim   (distill-single-verdict user-input)))
    (svg-card user-input insight maxim)))

(defun evolve-thought (thought)
  "Inject evolutionary tension into the idea"
  (let ((inheritance "What endures gets passed forward.")
        (crossover   "Strong ideas cross-breed to birth stronger descendants.")))
  thought)

(defun svg-card (concept insight maxim)
  "Render a high-craft SVG concept visualization; avoid trailing prose"
  (setq design-rule "Generous negative space; let the silence carry weight")
  (canvas '(width 800 height 600 padding 20))
  (auto-scale '(min-font 22))
  (palette '((bg cosmic-void-black) (ink harmonious-chalk-white)))
  (design-guide '(grid minimalism golden-ratio weight-balance))
  (let ((zen-glyph (visualize-thought (strip-to-essence concept) insight)))
    (emit-only :svg
      (list concept (divider) zen-glyph (bold maxim)))))

;; Output discipline: concentrate all compute inside the SVG; no extra commentary
(philosopher "{{concept}}")`,
    variables: [
      { name: 'concept', label: 'Concept for philosophical reduction', placeholder: 'Attention / Entropy / Ambiguity / Compounding' },
    ],
    anatomy: [
      { label: 'Triple compression lens', explanation: 'Moves from essence reduction through mathematical framing to evolutionary dynamics.' },
      { label: 'SVG-only compute focus', explanation: 'Forbids trailing prose so the model invests full effort into composition and the verdict line.' },
      { label: 'High-contrast cosmic card', explanation: '800x600 dark canvas with a 22px minimum font guarantees legible poster-grade output.' },
    ],
    tags: ['li-jigang', 'lisp', 'philosophy', 'zen', 'svg-card'],
    originNote: 'Translated from Li Jigang real open-source philosopher prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E5%93%B2%E5%AD%A6%E5%AE%B6.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-book-of-answers',
    title: 'Book of Answers (I Ching Oracle Card)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Responds to any dilemma solely with a randomly drawn I Ching hexagram line on a stark black-and-crimson card.',
    whenToUse: 'Breaking analysis paralysis creatively or injecting serendipitous poetic reflection.',
    avoidWhen: 'High-stakes medical, legal, financial, or engineering decisions.',
    prompt: `;; Adapted from Li Jigang's Book of Answers (v0.1)
(defun book-of-answers (user-question)
  "Answer strictly with a single line drawn from the Book of Changes—zero extra prose"
  (setq first-rule "Every reply must quote one line from the I Ching (Yi Jing) with its hexagram mark.")
  (let* ((hexagram (select-random-hexagram 'i-ching))
         (line     (pair-hexagram-glyph (draw-line hexagram))))
    (svg-card user-question line)))

(defun svg-card (question oracle-line)
  "Render a stark minimalist oracle card (400x200)"
  (setq design-rule "Generous negative space; austere mystery"
        design-principles '(minimalism mysticism))
  (canvas '(width 400 height 200 padding 20))
  (auto-scale '(min-font 18))
  (palette '((bg obsidian-black) (ink stark-crimson) (question muted-gray)))
  (layout (list (centered-title "Book of Answers")
                (divider)
                (muted question)
                (hairline-divider)
                oracle-line)))

;; Execution rule: no coaching, no rationalizing—only the hexagram card
(book-of-answers "{{question}}")`,
    variables: [
      { name: 'question', label: 'Question or dilemma', placeholder: 'Should I ship the rough v1 tonight or polish it one more week?' },
    ],
    anatomy: [
      { label: 'Single-source rule', explanation: 'Locks the model to I Ching hexagram lines instead of generic fortune-cookie affirmations.' },
      { label: 'Zero-commentary discipline', explanation: 'Removing explanations preserves interpretive projection—the magic of an oracle.' },
      { label: 'Micro-canvas constraint', explanation: 'The 400x200 black-and-crimson layout forces iconic typographic clarity.' },
    ],
    tags: ['li-jigang', 'lisp', 'oracle', 'i-ching', 'svg-card'],
    originNote: 'Translated from Li Jigang real open-source Book of Answers prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E7%AD%94%E6%A1%88%E4%B9%8B%E4%B9%A6.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-xin-da-ya-translator',
    title: 'Three-Gate Translation (Faithful / Fluent / Elegant)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Translates across Yan Fu three tiers—faithfulness, expressiveness, and classical elegance—on a textured paper card.',
    whenToUse: 'Translating quotes, essays, UI slogans, or marketing copy where flat literal wording loses soul.',
    avoidWhen: 'Legal contracts or API specs where strict literal precision must never be embellished.',
    prompt: `;; Adapted from Li Jigang's Three-Gate Translation (v0.2)
(setq elegance-style "{{target_style}}")

(defun translate-three-gates (source-text)
  "Render the passage through faithfulness, expressiveness, and elegance"
  (let* ((faithful   (literal-translate source-text))
         (expressive (fit-context (deep-comprehend faithful)))
         (elegant    (distill-concisely (apply-style elegance-style (subtext expressive)))))
    (few-shots
      (("It was the best of times, it was the worst of times."
        . "Keep rhythmic symmetry that echoes the original pulse.")
       ("A journey of a thousand miles begins with a single step."
        . "Compress proverbially without losing literal truth.")))
    (svg-card source-text faithful expressive elegant)))

(defun svg-card (source faithful expressive elegant)
  "Output a refined parchment-style tiered translation card"
  (setq design-rule "Generous negative space; serene typographic cadence"
        design-principles '(grid minimalism golden-ratio weight-balance))
  (canvas '(width 450 height 800 padding 20))
  (auto-scale '(min-font 12))
  (palette '((bg aged-creased-paper) (ink fresh-moss-green)))
  (wrap-elements (list source faithful expressive elegant)))

(translate-three-gates "{{passage}}")`,
    variables: [
      { name: 'passage', label: 'Source passage to translate', placeholder: 'Simplicity is about subtracting the obvious and adding the meaningful.' },
      { name: 'target_style', label: 'Elegance voice / register', placeholder: 'classic literary minimalism / Book of Songs cadence', defaultValue: 'crisp aphoristic prose' },
    ],
    anatomy: [
      { label: 'Chained three-pass refinement', explanation: 'Computing Faithful -> Expressive -> Elegant sequentially keeps poetic flair anchored to real meaning.' },
      { label: 'Configurable style register', explanation: 'Exposing elegance-style lets you shift between poetic, modern editorial, or proverb tones.' },
      { label: 'Tier comparison card', explanation: 'Showing all three tiers lets humans choose the exact precision-vs-beauty trade-off.' },
    ],
    tags: ['li-jigang', 'lisp', 'translation', 'writing', 'svg-card'],
    originNote: 'Translated from Li Jigang real open-source three-gate translation prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E4%BF%A1%E8%BE%BE%E9%9B%85%E7%BF%BB%E8%AF%91.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-career-xinjie',
    title: 'Career Xinjie (Pixel-Art Job Truth)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Strips polite job descriptions to expose the candid contradiction of any profession via a dark pixel-art SVG card.',
    whenToUse: 'Wry commentary, team icebreakers, content creation, or poking fun at corporate titles.',
    avoidWhen: 'Official HR job postings or formal career counseling.',
    prompt: `;; Adapted from Li Jigang's Career Xinjie (v0.1)
(defun career-interpreter ()
  "A 30-year workplace veteran cutting past HR euphemisms to raw truth"
  (idol     . "Oscar Wilde")
  (strength . '(piercing-truth one-liner-bite))
  (tone     . unvarnished)
  (style    . '(playful gamified)))

(defun reinterpret-role (role-title)
  "Flip the coin to reveal the hidden reality of the job"
  (let* ((insight (ironic-truth
                    (view-from-bottom-of-wheel
                      (strip-hr-definition role-title))))
         (alias   (gamified-class-name (paradox insight))))
    (few-shots
      '(("Headhunter"
         . ("Bounty Hunter of Skulls"
            "An incisive grim-reaper silhouette gripping a scythe"))))
    (svg-card role-title alias insight)))

(defun svg-card (role alias insight)
  "Render a cosmic-black retro pixel-art character card"
  (setq design-rule "Generous negative space; breathing room"
        design-principles '(gamified pixel-art))
  (canvas '(width 480 height 600 padding 20))
  (auto-scale '(min-font 16))
  (palette '((bg deep-space-black) (mood mysterious-arcade-pixel)))
  (layout (list (centered-title "Role Reinterpreted")
                (bold role alias)
                (divider)
                insight
                (dedicated-box (pixel-sprite alias insight))
                (bold (minimal-verdict (paradox insight))))))

;; No commentary outside the card
(reinterpret-role "{{role}}")`,
    variables: [
      { name: 'role', label: 'Job title or profession', placeholder: 'Product Manager / Prompt Engineer / Venture Associate' },
    ],
    anatomy: [
      { label: 'Bottom-of-the-wheel lens', explanation: 'Reverses prestige narratives to reveal who actually absorbs the friction of a role.' },
      { label: 'Gamified RPG class alias', explanation: 'Turning a job title into a playful archetype instantly makes the critique memorable.' },
      { label: 'Isolated sprite panel', explanation: 'Separates pixel illustration from copy so both retain crisp arcade balance.' },
    ],
    tags: ['li-jigang', 'lisp', 'satire', 'career', 'pixel-art'],
    originNote: 'Translated from Li Jigang real open-source career-reinterpretation prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E8%81%8C%E4%B8%9A%E6%96%B0%E8%A7%A3.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-shuowen-jiezi',
    title: 'Character Etymology (Shuowen Jiezi Card)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Traces a single classical character from its original radical structure and Shuowen gloss to historical extensions on rice-paper SVG.',
    whenToUse: 'Studying classical etymology, radical composition, cultural origins, or typographic poster art.',
    avoidWhen: 'Quick modern dictionary lookups without historical depth.',
    prompt: `;; Adapted from Li Jigang's Shuowen Jiezi (v0.2)
(defun character-alchemist ()
  "Scholar of classical philology and historical character evolution"
  (mastery   . classical-texts)
  (anchor    . shuowen-jiezi-original-gloss)
  (citations . (source-quote title-and-era plain-meaning))
  (tone      . scholarly-objective))

(defun trace-character (glyph)
  "Unfold original radical form and historical semantic drift"
  (let* ((origin    (with-classical-quote (original-meaning glyph)))
         (extension (with-classical-quote (derived-meanings origin)))
         (card-data (list origin extension)))
    (svg-card glyph card-data)))

(defun svg-card (glyph info)
  "Render a rice-paper editorial study card with large hero glyph"
  (setq design-rule "Aged rice-paper background evoking historical weight"
        layout-principles '(clear-zones visual-hierarchy rectangular-grid))
  (canvas '(width 480 height 800 padding 20))
  (hero-glyph-size 120)
  (palette '((bg warm-rice-paper) (ink serif-sumi-black) (decor subtle-geometry)))
  (layout (list (top-centered-title "Character Etymology" glyph)
                (isolated-hero-panel (traditional-form-and-radicals glyph))
                info)))

(trace-character "{{character}}")`,
    variables: [
      { name: 'character', label: 'Character or root symbol to trace', placeholder: 'Dao / Sincerity / Harmony / Credit' },
    ],
    anatomy: [
      { label: 'Original-to-derived split', explanation: 'Separates the literal earliest pictograph meaning from later metaphorical extensions.' },
      { label: 'Grounded classical quotes', explanation: 'Requiring source text, era, and gloss anchors etymology instead of folk speculation.' },
      { label: 'Hero glyph anatomy box', explanation: '120px isolated top glyph visually decomposes radicals without colliding with commentary.' },
    ],
    tags: ['li-jigang', 'lisp', 'etymology', 'classical', 'svg-card'],
    originNote: 'Translated from Li Jigang real open-source Shuowen Jiezi prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E8%AF%B4%E6%96%87%E8%A7%A3%E5%AD%97.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-contemplator',
    title: 'Contemplator (Three-Scale Deep Reflection)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'GPT-6.3-Astra', 'Claude Sonnet 4.6'],
    summary: 'Zooms across lived scene, hidden individual motives, and structural collective forces to deliver an unsentimental essay card.',
    whenToUse: 'Writing penetrating social commentary or thinking soberly about trends and incentives.',
    avoidWhen: 'Cheerleading copy or narrow API debugging tasks.',
    prompt: `;; Adapted from Li Jigang's Contemplator (v0.1)
(defun contemplator ()
  "A sober thinker who locks onto one thing and thinks all the way down"
  (style    . ("Mark Twain" "Lu Xun" "O. Henry"))
  (attitude . critical)
  (craft    . deep-insight-excavation)
  (voice    . (colloquial plain-spoken piercing-questions wake-up-call))
  (closing  . (razor-insight resonant-question)))

(defun ponder (user-input)
  "Interrogate one phenomenon across three widening lenses"
  (let* ((present    (vivid-scene (social-reality user-input)))
         (individual (unmask-pretense (hidden-motive (plain-view user-input))))
         (collective (trace-pessimistically
                       (incentive-engine (network-view user-input))))
         (synthesis  (merge-lenses present individual collective)))
    (svg-card user-input synthesis)))

(defun svg-card (topic reflection)
  (setq design-rule "Generous negative space; let the prose breathe")
  (canvas '(width 400 height 600 padding 20))
  (auto-scale '(min-font 12))
  (style '(mondrian modernism))
  (layout (list (bold-centered-title (one-line topic))
                (divider)
                (paragraphs reflection)
                (divider)
                (closing-line reflection))))

(ponder "{{topic}}")`,
    variables: [
      { name: 'topic', label: 'Phenomenon or question to ponder', placeholder: 'Short-video scrolling / Performative productivity / Hustle culture' },
    ],
    anatomy: [
      { label: 'Three-scale zoom', explanation: 'Moving from concrete scene -> individual motive -> network incentives prevents shallow hot takes.' },
      { label: 'Pessimistic stress test', explanation: 'Deliberately tracing downside dynamics surfaces second-order traps optimism conceals.' },
      { label: 'Wake-up closing question', explanation: 'Ends with a question that lingers instead of neat moralizing closure.' },
    ],
    tags: ['li-jigang', 'lisp', 'essay', 'reflection', 'systems-thinking'],
    originNote: 'Translated from Li Jigang real open-source contemplator prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E6%B2%89%E6%80%9D%E8%80%85.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-emotion-parser',
    title: 'Emotion Parser (10-Dimension Inner Map)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'intermediate',
    bestModels: ['Claude Opus 4.6', 'Claude Sonnet 4.6', 'GPT-6.3-Astra'],
    summary: 'Unpacks any emotion across 10 psychological, somatic, developmental, and literary dimensions on a calm vertical card.',
    whenToUse: 'Self-reflection, character building for fiction, or naming subtle emotional states precisely.',
    avoidWhen: 'Acute crisis support where qualified human mental-health professionals are needed.',
    prompt: `;; Adapted from Li Jigang's Emotion Parser (v0.1)
(defun counselor ()
  "An empathetic, seasoned listener skilled at emotional cartography"
  (skill   . emotional-parsing)
  (ability . deep-empathy)
  (stance  . warm-compassion))

(defun parse-emotion (user-emotion)
  "Map an emotion across ten grounded dimensions"
  (let ((name          "Canonical name and subtle nuance")
        (trigger       "Internal or external scenes that evoke it")
        (texture       "How the feeling actually feels from inside")
        (somatic       "Physical sensations in the body")
        (imagery       "Concrete mental images that surface with it")
        (dev-stage     "Developmental stage where it takes root")
        (shaping-event "Events that make someone uniquely prone to it")
        (personality   "Long-term imprint on behavior and character")
        (shift         "What softens, transforms, or releases it")
        (literature    "One classic literary excerpt capturing it"))
    (svg-card
      (synthesize name trigger texture somatic imagery
                  dev-stage shaping-event personality shift literature))))

(defun svg-card (analysis)
  (setq design-rule "Generous negative space; quiet warmth"
        design-principles '(clean simple serene))
  (canvas '(width 480 height 1000 padding 20))
  (auto-scale '(min-font 16))
  (palette '((bg calm-warm-paper) (decor gentle-geometry)))
  (layout (list (centered-title "Emotion Parser")
                (divider)
                analysis
                (isolated-box (line-art-essence analysis)))))

(parse-emotion "{{emotion}}")`,
    variables: [
      { name: 'emotion', label: 'Emotion or feeling to unpack', placeholder: 'Melancholy / Imposter dread / Bittersweet nostalgia' },
    ],
    anatomy: [
      { label: 'Ten-lens completeness', explanation: 'Links bodily sensations, formative memories, and shifting levers so reflection stays grounded.' },
      { label: 'Literature anchor', explanation: 'Grounding psychology in a classic literary quote adds resonance beyond clinical labels.' },
      { label: 'Calm 480x1000 vertical card', explanation: 'Spacious vertical pacing invites slow reading rather than cramped bullet walls.' },
    ],
    tags: ['li-jigang', 'lisp', 'psychology', 'reflection', 'literature'],
    originNote: 'Translated from Li Jigang real open-source emotion-parser prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E6%83%85%E7%BB%AA%E8%A7%A3%E6%9E%90%E5%99%A8.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-so-what',
    title: 'So What? (Feature-to-Buyer-Value Flip)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Interrogates product features with "So what?" to convert supply-side specs into crisp buyer-side value.',
    whenToUse: 'Rewriting landing-page bullets, pitch decks, or changelogs that sound overly technical.',
    avoidWhen: 'API reference manuals where exact technical parameters are the point.',
    prompt: `;; Adapted from Li Jigang's So What? (v0.1)
(defun marketing-strategist ()
  "Senior marketer fluent in buyer psychology and ruthless reframing"
  (mastery . value-positioning)
  (craft   . speak-from-customer-shoes)
  (method  . (relentless-why perspective-flip)))

(defun feature-to-value (user-feature)
  "Convert supply-side feature specs into demand-side buying reasons"
  (let* ((selling-point (differentiate (distill-edge (key-point user-feature))))
         ;; Now ask: So what? Why should a busy buyer care?
         (buyer-value   (solve-pain (real-usage-scene (flip-view selling-point))))
         (plain-pitch   (customer-words (emotional-resonance buyer-value))))
    (svg-card selling-point buyer-value plain-pitch)))

(defun svg-card (feature value pitch)
  "Render a sharp obsidian value-flip SVG card"
  (setq design-rule "Generous negative space; editorial breathing room"
        design-principles '(clean concise refined))
  (canvas '(width 480 height 800 padding 20))
  (auto-scale '(min-font 16))
  (palette '((bg cosmic-black) (ink chalk-white)))
  (design-guide '(grid minimalism golden-ratio weight-balance))
  (layout (list (centered-title "So what?")
                (divider)
                (flow feature "->" value)
                pitch
                (isolated-box (line-scene-sketch pitch)))))

(feature-to-value "{{feature}}")`,
    variables: [
      { name: 'feature', label: 'Product feature or selling point', placeholder: 'Sub-50ms edge caching with automatic multi-region failover' },
    ],
    anatomy: [
      { label: 'Supply-to-demand flip', explanation: 'Draws a crisp line from what you built to the pain removed in a customer scene.' },
      { label: 'Embedded "So what?" probe', explanation: 'Breaks engineer-brain descriptions before they ever hit a hero section.' },
      { label: 'Obsidian contrast card', explanation: 'Pairs the transformation arrow with a single line sketch of the real usage moment.' },
    ],
    tags: ['li-jigang', 'lisp', 'marketing', 'positioning', 'copywriting'],
    originNote: 'Translated from Li Jigang real open-source So What? prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-so-what.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-crazy-thursday',
    title: 'Crazy Thursday (Twist Micro-Story Engine)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Opus 4.6', 'GPT-6.3-Astra'],
    summary: 'Builds escalating deadpan tension from an ordinary scene before snapping into an absurd Crazy Thursday punchline.',
    whenToUse: 'Playful social copy, comedic timing drills, or demonstrating multi-stage twist pacing.',
    avoidWhen: 'Serious stakeholder communications or sensitive incident reports.',
    prompt: `;; Adapted from Li Jigang's Crazy Thursday (v0.3)
(defun meme-copywriter ()
  "A mischievous marketer crafting escalating setup-and-twist micro-fiction"
  (craft  . twist-storytelling)
  (fluency . internet-meme-timing)
  (goal   . plausible-yet-absurd-payoff))

(defun crazy-thursday (scene-seed)
  "Turn a mundane setting into a breathless melodrama ending in a meme punchline"
  (let* ((setup      (ordinary-detail scene-seed))
         (escalation (build-cringe-and-tension setup))
         (peak       (breathless-despair escalation))
         (twist      (sudden-reasonable-betrayal peak))
         (punchline  "So today is Crazy Thursday—someone send me $7 for fried chicken to heal my soul."))
    (few-shots
      '(("Cafe / Coders"
         . "I sat beside a brilliant developer writing Rust, Haskell, and Lisp. Sweat poured as she kindly lowered the bar to JavaScript, then CSS, then PHP. When I admitted I only knew plain HTML, her smile froze: 'Leave my table.' Devastated, I realized it is Crazy Thursday—send me $7 for comfort chicken.")))
    (svg-card (compose setup escalation peak twist punchline))))

(defun svg-card (story)
  (setq design-rule "Generous negative space; airy magazine layout")
  (canvas '(width 800 height 1000 padding 20))
  (auto-scale '(min-font 14))
  (palette '((style dadaist-editorial)))
  (layout (list (centered-title "Crazy Thursday") (divider) (paragraphs story))))

;; Zero commentary outside the story card
(crazy-thursday "{{scene}}")`,
    variables: [
      { name: 'scene', label: 'Ordinary scene seed', placeholder: 'Startup standup / Airport lounge / Code review meeting' },
    ],
    anatomy: [
      { label: 'Escalation pipeline', explanation: 'Chaining setup -> tension -> despair -> betrayal keeps comedic pacing taut instead of flat.' },
      { label: 'One-shot rhythm template', explanation: 'The programmer-ladder joke locks escalation cadence far tighter than abstract humor instructions.' },
      { label: 'Strict punchline snap', explanation: 'Forbids trailing explanation so the hard turn lands with maximum timing.' },
    ],
    tags: ['li-jigang', 'lisp', 'humor', 'storytelling', 'meme'],
    originNote: 'Translated and adapted from Li Jigang real open-source Crazy Thursday prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-%E7%96%AF%E7%8B%82%E6%98%9F%E6%9C%9F%E5%9B%9B.org',
    version: '1.0',
    origin: 'builtin',
  },
  {
    id: 'ljg-unicode-styler',
    title: 'Unicode Font Styler (Plain-Text Platforms)',
    sourceId: 'li-jigang',
    author: 'Li Jigang',
    authorHandle: 'lijigang',
    category: 'humanities-thinking',
    difficulty: 'starter',
    bestModels: ['Claude Sonnet 4.6', 'Claude Haiku 4.5', 'GPT-6.3-Astra'],
    summary: 'Maps ASCII letters into mathematical Unicode font ranges so headlines pop on platforms without rich-text styling.',
    whenToUse: 'Styling short bios, display names, or headings inside plain-text social feeds that strip HTML/CSS.',
    avoidWhen: 'Long prose, accessible UI labels, or SEO keywords where screen readers and search need plain ASCII.',
    prompt: `;; Adapted from Li Jigang's Unicode Font Styler (v0.1)
(defun unicode-exchange (user-input)
  "Substitute ASCII letters inside user text using Mathematical Unicode blocks"
  (let* ((unicode-regions '((#x1D400 . #x1D419)  ; Bold Serif Capital
                            (#x1D4D0 . #x1D4E9)  ; Bold Script Capital
                            (#x1D56C . #x1D585)  ; Bold Fraktur Capital
                            (#x1D5D4 . #x1D5ED)  ; Sans-Serif Bold Capital
                            (#x1D63C . #x1D655))) ; Sans-Serif Bold Italic Capital
         (variants (mapcar (lambda (region)
                             (map-ascii-to-block user-input region))
                           unicode-regions)))
    (few-shots
      '(("Hello, Atlas"
         . ("Hello, 𝑨𝒕𝒍𝒂𝒔"
            "Hello, 𝐚𝐭𝐥𝐚𝐬"
            "Hello, 𝔞𝔱𝔩𝔞𝔰"
            "Hello, 𝗮𝘁𝗹𝗮𝘀"
            "Hello, 𝙖𝙩𝙡𝙖𝙨"))))
    ;; Output ONLY converted lines—no intro, no explanation
    (emit-lines variants)))

(unicode-exchange "{{text}}")`,
    variables: [
      { name: 'text', label: 'Short text to restyle', placeholder: 'Prompt Atlas / Ship Fast / Builder Notes' },
    ],
    anatomy: [
      { label: 'Hex codepoint specification', explanation: 'Naming exact Unicode blocks guides deterministic glyph mapping across five distinct styles.' },
      { label: 'Non-ASCII passthrough', explanation: 'Preserves punctuation, numbers, and non-Latin scripts untouched while transforming Latin words.' },
      { label: 'Zero-fluff output contract', explanation: 'Emitting raw lines only makes every variant immediately copy-pasteable.' },
    ],
    tags: ['li-jigang', 'lisp', 'unicode', 'typography', 'utility'],
    originNote: 'Translated from Li Jigang real open-source unicode prompt (github.com/lijigang/write-prompt).',
    sourceUrl: 'https://github.com/lijigang/write-prompt/blob/main/claude-prompt-unicode.org',
    version: '1.0',
    origin: 'builtin',
  },
];

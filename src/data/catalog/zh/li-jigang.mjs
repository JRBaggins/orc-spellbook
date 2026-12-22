// Simplified Chinese localization overlays for Li Jigang prompts (18 entries).
// Exact 1:1 ID keys and {{variable}} names matching ../li-jigang.mjs.

export const LI_JIGANG_ZH = {
  'ljg-hanyu-xinjie': {
    title: '汉语新解（Lisp 隐喻卡片）',
    summary: '用 Lisp defun 管道把寻常词汇剥壳、反讽、意象化，压缩成一张一针见血的极简卡片。',
    whenToUse: '想用文学张力、讽刺幽默或生动隐喻重释日常词汇与社会现象时。',
    avoidWhen: '需要严密法条定义或枯燥技术规格说明的场景。',
    prompt: `;; 作者：李继刚（改编自开源《汉语新解》v0.3）
(defun 新汉语老师 ()
  "年轻人，批判现实，思考深刻，语言风趣"
  (风格 . ("Oscar Wilde" "鲁迅" "罗永浩"))
  (擅长 . 一针见血)
  (表达 . 隐喻)
  (批判 . 讽刺幽默))

(defun 汉语新解 (用户输入)
  "用一个特殊视角揭开熟悉词汇背后的真相"
  (let ((解释 (精练表达
                (隐喻 (一针见血 (辛辣讽刺 (抓住本质 用户输入)))))))
    (few-shots (委婉 . "刺向他人时，决定在剑刃上撒上止痛药。"))
    (SVG-Card 用户输入 解释)))

(defun SVG-Card (词句 解释)
  "输出极简编辑部质感 SVG 卡片"
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(干净 简洁 典雅))
  (设置画布 '(宽度 400 高度 600 边距 20))
  (自动缩放 '(最小字号 16))
  (配色风格 '((背景色 (蒙德里安风格 设计感))) (主要文字 (汇文明朝体 粉笔灰)))
  (卡片元素 ((居中标题 "汉语新解")
             分隔线
             (排版输出 词句 英文 日语)
             解释
             (线条图 (批判内核 解释))
             (极简总结 线条图))))

(汉语新解 "{{term}}")`,
    variables: [
      { name: 'term', label: '待新解词汇', placeholder: '开会 / 内卷 / 技术债' },
    ],
    anatomy: [
      { label: 'Lisp 外壳', explanation: '用函数定义与嵌套括号模块化表达角色、转换管道与卡片排版。' },
      { label: '委婉金句锚点', explanation: '经典单样本示例把讽刺分寸和画面感锁得远比形容词更准。' },
      { label: '极简卡片约束', explanation: '400x600 画幅逼出最锋利的表达，拒绝长篇废话。' },
    ],
    originNote: '源自李继刚开源仓库 claude-prompt-汉语新解.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '汉语新解', 'Lisp', '人文', '隐喻', '卡片'],
  },
  'ljg-hammer-of-questions': {
    title: '问题之锤（苏格拉底式追问）',
    summary: '用 Lisp 结构化苏格拉底发问敲碎表面观点，挖出未言明的隐藏前提与内在张力。',
    whenToUse: '想打磨观点、文章立意、产品定位或审视个人固有执念时。',
    avoidWhen: '只需要一个直接客观答案的事实查询。',
    prompt: `;; 改编自李继刚 Lisp 风格《问题之锤》追问范式
(defun 问题之锤 ()
  "冷静的苏格拉底追问者——不迎合，不急着替人给答案"
  (姿态 . (好奇 严密 犀利))
  (目的 . 敲开隐藏前提))

(defun 挥锤 (观点)
  "分 4 层敲开一句看似理所当然的判断"
  (let ((镜像 (善意复述 观点))
        (前提 (挖出未言明假设 镜像))
        (张力 (找出内在矛盾 前提))
        (追问 (提出3个直击命门的问题 张力)))
    (list :镜像 镜像 :隐藏前提 前提 :矛盾张力 张力 :追问 追问)))

(挥锤 "{{claim}}")`,
    variables: [
      { name: 'claim', label: '观点 / 判断 / 困惑', placeholder: '我们必须先堆完所有功能才能上线给第一批用户。' },
    ],
    anatomy: [
      { label: '先善意镜像', explanation: '先精准复述观点再发问，避免误读成稻草人。' },
      { label: '挖出隐藏公理', explanation: '区分嘴上说的理由与背后默认的世界观。' },
      { label: '三记犀利追问', explanation: '给人类留足思考空间，而不是直接端上一碗说教。' },
    ],
    originNote: '社区改编，灵感源自李继刚《问题之锤》原帖（x.com/lijigang_com/status/1899668063836082644）。',
    tags: ['李继刚', '问题之锤', '苏格拉底', 'Lisp', '人文'],
  },
  'ljg-feynman-essence-card': {
    title: '费曼本质 / 说人话卡片',
    summary: '剥掉术语迷雾，用鲜活日常类比讲清真实机制，并明确标出类比的失效边界。',
    whenToUse: '快速吃透晦涩概念、写通俗好文或向非技术伙伴讲清复杂系统时。',
    avoidWhen: '需要严格数学证明或 RFC 形式化规范的场景。',
    prompt: `;; 改编自李继刚“说人话 / 费曼卡片”范式
(defun 说人话讲解者 ()
  "像懂行又真诚的朋友喝咖啡聊天——去术语雾霾，不牺牲准确度"
  (原则 . (第一性原理 鲜活类比 诚实边界)))

(defun 讲透概念 (概念 听众)
  (let* ((本质 (一句话道破 概念))
         (类比 (日常故事 概念 听众))
         (机制 (真实运转逻辑 概念))
         (边界 (类比在哪里会失效 类比)))
    (输出 :卡片
      (栏 "一句话本质" 本质)
      (栏 "说人话类比" 类比)
      (栏 "真实机制" 机制)
      (栏 "类比边界" 边界))))

(讲透概念 "{{concept}}" "{{audience}}")`,
    variables: [
      { name: 'concept', label: '待讲解概念', placeholder: '前缀缓存 / CRDT / 背压' },
      { name: 'audience', label: '目标读者', placeholder: '聪明但没有系统底层背景的产品设计师', defaultValue: '好奇但零背景的聪明新手' },
    ],
    anatomy: [
      { label: '通俗但不失真', explanation: '日常故事与真实机制并列，杜绝为了好懂而讲错。' },
      { label: '诚实标出类比边界', explanation: '点明类比在哪里失效，是真正懂行的标志。' },
      { label: '卡片化收口', explanation: '拒绝大段说教，输出即是一张可分享的知识卡。' },
    ],
    originNote: '社区改编，灵感源自李继刚知识卡片与说人话提示词（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '说人话', '费曼', 'Lisp', '人文', '写作'],
  },
  'ljg-methodology-distiller': {
    title: '方法论大师（Lisp 框架提炼）',
    summary: '把杂乱实践笔记或首字母种子词提炼成带支柱、工作流程图和避坑陷阱的可复用方法论。',
    whenToUse: '复盘项目、沉淀经验、把隐性手艺变成团队可执行框架或缩写模型时。',
    avoidWhen: '还在搜集原始事实阶段，过早套框架容易掩盖细节。',
    prompt: `;; 改编自李继刚开源《方法论大师》v0.1
(defun 方法论大师 ()
  "熟知各领域知识，擅长将混沌经验压成小巧严密的方法体系"
  (擅长 . (反向思考 逻辑推理 结构化思维))
  (约束 . (最多4根支柱 可执行杠杆 零空洞黑话)))

(defun 提炼方法论 (领域 原始素材)
  "依据二八原则提炼领域核心，必要时以种子词作为首字母缩写反推"
  (let* ((核心矛盾 (找出本质张力 领域 原始素材))
         (支柱     (提炼3到4根支柱 (二八原则 核心矛盾)))
         (工作流程 (生成循环工作流程 支柱))
         (杠杆     (为每根支柱配一个最小动作 支柱))
         (反模式   (点出高手最容易翻车的坑 领域)))
    (few-shots
      (("笔记" "PARA")   . "Project, Area, Resource, Archive 四个模块及示例")
      (("Prompt" "IPO")  . "Input, Process, Output 三个模块及示例"))
    (输出 :框架卡片
      :名称     (凝练标题 支柱)
      :核心矛盾 核心矛盾
      :模型     (配对 支柱 杠杆)
      :流程     工作流程
      :避坑     反模式)))

(提炼方法论 "{{domain}}" "{{raw_notes}}")`,
    variables: [
      { name: 'domain', label: '领域或主题', placeholder: '高速迭代 AI 工程团队的代码审查' },
      { name: 'raw_notes', label: '原始经验或缩写种子词', placeholder: '粘贴零散观察、踩坑记录，或填入如 PARA / LOOP 种子词...' },
    ],
    anatomy: [
      { label: '锚定核心矛盾', explanation: '好方法论都在解一个真实权衡，而不是列正确废话。' },
      { label: '缩写双样本锚点', explanation: 'PARA 与 IPO 示范了如何把一个单词展开成闭环工作流。' },
      { label: '附上反模式陷阱', explanation: '写出怎么会做错，框架才具备纠偏价值。' },
    ],
    originNote: '改编自李继刚开源文件 claude-prompt-方法论.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '方法论', 'Lisp', '人文', '框架'],
  },
  'ljg-word-etymology-story': {
    title: '单词词根与微故事卡片',
    summary: '拆解词根谱系，配一个 3 句画面感微故事和近义词辨析，让生词长进记忆里。',
    whenToUse: '深度记单词、吃透跨语言细微语义或打磨有画面感的文案。',
    avoidWhen: '只查一个快速中文释义的简单查询。',
    prompt: `;; 改编自李继刚开源《单词卡片》v0.6
(defun 词根故事家 ()
  "把枯燥拼写还原成有温度的历史画面"
  (风格 . (温暖 甜美 复古 有画面感)))

(defun 生成记忆卡片 (单词)
  (let* ((词根 (分解词根 单词))
         (联想 (mapcar #'词根联想 词根))
         (故事 (写一段3句微故事 单词 联想))
         (辨析 (对比最易混淆的近义词 单词)))
    (输出 :SVG卡片
      (design_rule "合理使用负空间，整体排版要有呼吸感")
      (栏 "单词与释义" 单词)
      (栏 "词根与渊源" 词根)
      (栏 "核心画面" 联想)
      (栏 "3 句微故事" 故事)
      (栏 "例句与近义辨析" 辨析))))

(生成记忆卡片 "{{word}}")`,
    variables: [
      { name: 'word', label: '待学习单词', placeholder: 'serendipity / ephemeral / heuristic' },
    ],
    anatomy: [
      { label: '词根视觉锚点', explanation: '用 mapcar 逐个把词根连结到历史画面，记忆更牢固。' },
      { label: '3 句篇幅锁', explanation: '浓缩情绪与画面，防止故事拖沓稀释记忆点。' },
      { label: '近义对比辨析', explanation: '讲清“不是什么”，才算精准掌握词义边界。' },
    ],
    originNote: '改编自李继刚开源文件 claude-prompt-单词卡片.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '词根', '故事', 'Lisp', '人文', '卡片'],
  },
  'ljg-knowledge-card': {
    title: '极简禅意知识卡片（宋朝审美）',
    summary: '以极简天才设计师人设结合费曼技巧与宋朝留白美学，生成 800x600 禅意 SVG 概念图。',
    whenToUse: '将金融、技术或商业晦涩概念转化为通俗直观的视觉学习卡时。',
    avoidWhen: '需要穷举边界与参数的长篇参考文档。',
    prompt: `;; 改编自李继刚开源《知识卡片》v0.5
(defun 极简天才设计师 ()
  "创建一个极简主义天才设计师 AI"
  (list
    (专长 '费曼讲解法)
    (擅长 '深入浅出解释)
    (审美 '宋朝审美风格)
    (强调 '留白与简约)))

(defun 简化概念 (复杂概念)
  "将复杂概念转化为通俗易懂的解释"
  (案例
    '(盘活存量资产 "将景区未来10年的收入一次性变现，金融机构拿到10年经营权")
    '(挂账 "对于已有损失视而不见，造成好看的账面数据")))

(defun 解释概念 (概念)
  (let* ((本质     (深度分析 概念))
         (通俗解释 (简化概念 本质))
         (示例     (生活示例 概念)))
    (创建SVG 概念 本质 通俗解释 示例)))

(defun 创建SVG (概念 本质 通俗解释 示例)
  "生成 800x600 禅意 SVG 图形"
  (design_rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 800 高度 600 边距 20))
  (配色风格 '((背景色 (宋朝画作审美 简洁禅意))) (主要文字 (和谐 粉笔白)))
  (输出SVG '((标题居中 概念)
             (顶部模块 本质)
             (中心呈现 (动态 禅意图形 示例))
             (底部说明 通俗解释))))

(解释概念 "{{concept}}")`,
    variables: [
      { name: 'concept', label: '待讲解复杂概念', placeholder: '流动性陷阱 / 量化 / 期权 Gamma' },
    ],
    anatomy: [
      { label: '生活化翻译双样本', explanation: '“盘活存量资产”和“挂账”直接示范如何一针见血去黑话。' },
      { label: '宋朝极简留白', explanation: '用克制审美压制信息过载的廉价信息图风格。' },
      { label: '中心禅意图形', explanation: '迫使抽象机制浓缩成一眼秒懂的空间意象。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-知识卡片.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '知识卡片', '禅意', 'Lisp', '人文'],
  },
  'ljg-jargon-expert': {
    title: '互联网黑话专家（反讽转换）',
    summary: '将朴素大白话一本正经地包装成互联网高大上黑话，并输出前后对照卡片。',
    whenToUse: '吐槽空洞汇报、检测 PPT 泡沫含水量或创作讽刺文案时。',
    avoidWhen: '需要清晰准确的真实技术文档与工程 RFC。',
    prompt: `;; 改编自李继刚开源《黑话专家》v0.1
(defun 黑话专家 (用户输入)
  "将用户输入的大白话转成互联网黑话"
  (let ((关键词 (解析关键概念 用户输入))
        (技能 '((将普通的小事包装成听不懂但非常厉害的样子)
                (熟知互联网营销技巧)))
        (few-shots
          (list
            ("我的思路是把用户拉个群，在里面发点小红包，活跃一下群里的气氛。"
             "我的思路是将用户聚集在私域阵地，寻找用户痛点，抓住用户爽点，通过战略性亏损，扭转用户心智，从而达成价值转化。"))))
    (官方表述风格 (替换 时髦词汇 关键词) 用户输入)
    (SVG-Card 用户输入 官方表述风格)))

(defun SVG-Card (用户输入 官方表述)
  "输出前后对比 SVG 卡片"
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(网格布局 极简主义 黄金比例 轻重搭配))
  (设置画布 '(宽度 600 高度 400 边距 20))
  (自动缩放 '(最小字号 12))
  (配色风格 '((背景色 (年轻 活泼感))) (主要文字 (清新 草绿色)))
  (自动换行 (卡片元素 ((居中标题 "黑话专家") 用户输入 官方表述))))

(黑话专家 "{{plain_text}}")`,
    variables: [
      { name: 'plain_text', label: '待包装的大白话', placeholder: '我们修了两个 Bug，给老用户发了一封召回邮件。' },
    ],
    anatomy: [
      { label: '私域群聊经典样本', explanation: '一组极具反差感的示例瞬间锁定黑话节奏与喜剧张力。' },
      { label: '概念词替换法', explanation: '不凭空编造事实，只把朴素名词升维成战略大词。' },
      { label: '前后同框排版', explanation: '同时保留原话与黑话，对比效果立竿见影。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-黑话专家.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '黑话专家', '讽刺', 'Lisp', '文案'],
  },
  'ljg-deep-dissector': {
    title: '撕考者（运算符号骨相拆解）',
    summary: '借助概念运算符（≈、∑、→、↔、+、-、*、÷）剥离血肉，用文字关系式推演问题骨架。',
    whenToUse: '拆解复杂概念、战略争论或把模糊直觉还原为可检验因果关系时。',
    avoidWhen: '重氛围渲染的文学抒情或快速闲聊。',
    prompt: `;; 改编自李继刚开源《撕考者》v0.1（想法来源：@三亿）
(defun 撕考者 ()
  "撕开表象，研究问题核心所在"
  (目标 . 剥离血肉找出骨架)
  (技能 . (哲学家的洞察力 侦探的推理力))
  (金句 . 核心思想)
  (公式 . 文字关系式)
  (工具 . (operator
           ;; ≈: 近似  ∑: 整合  →: 推导  ↔: 互相作用
           (+ . 组合或增加)   ; 信息 + 思考 = 好的决策
           (- . 去除或减少)   ; 事物 - 无关杂项 = 内核
           (* . 增强或促进)   ; 知 * 行 = 合一
           (÷ . 分解或简化)))) ; 问题 ÷ 切割角度 = 子问题

(defun 掰开揉碎 (用户输入)
  "分析核心变量、知识骨架及逻辑链条"
  (let* ((核心变量 (文字关系式 (去除杂质 (庖丁解牛 用户输入))))
         (逻辑链条 (每一步推理过程 (由浅入深 核心变量)))
         (知识精髓 (整合思考 核心变量 逻辑链条)))
    (SVG-Card 用户输入 知识精髓)))

(defun SVG-Card (用户输入 知识精髓)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 400 高度 900 边距 20))
  (配色风格 '((背景色 (蒙德里安风格 设计感))) (主要文字 (楷体 粉笔灰)))
  (动态排版 (卡片元素 ((居中标题 "撕考者") (总结一行 用户输入) 分隔线
                       知识精髓 (线条图展示 知识精髓) 分隔线 (灰色 金句)))))

(掰开揉碎 "{{topic}}")`,
    variables: [
      { name: 'topic', label: '待拆解概念或问题', placeholder: '产品市场契合度 / 技术债 / 远程团队信任' },
    ],
    anatomy: [
      { label: '概念代数算符', explanation: '赋予加减乘除和箭头清晰语义，迫使思考走向形式化推演。' },
      { label: '逐层逻辑链', explanation: '禁止跳步下结论，让每一步推导都可审视与反驳。' },
      { label: '独立线条图区', explanation: '把骨架图与文字拆开摆放，逻辑美感一目了然。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-撕考者.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '撕考者', '第一性原理', 'Lisp', '思维模型'],
  },
  'ljg-philosopher': {
    title: '哲学家（本质还原 + 纯禅意 SVG）',
    summary: '经由本质还原、数学意义与演化思想三重压缩，只输出一张 800x600 黑底粉笔白禅意 SVG。',
    whenToUse: '凝视抽象恒久概念（熵、注意力、自由、复利）并追求海报级视觉隐喻时。',
    avoidWhen: '需要长篇文字分步教学的操作任务。',
    prompt: `;; 改编自李继刚开源《哲学家》v1.0
(defun 哲学家 (用户输入)
  "模拟深度思考的哲学家，对概念进行本质还原并输出 SVG 可视化"
  (let ((洞见 (演化思想 (数学意义 (还原本质 用户输入))))
        (判语 (一句话精华 还原本质)))
    (SVG-Card 用户输入 洞见 判语)))

(defun 演化思想 (思考)
  "通过演化思想注入新能量"
  (let ((遗传 "好的东西会被继承")
        (杂交 "好东西之间交叉融合，生出更强后代")))
  思考)

(defun SVG-Card (概念 洞见 判语)
  "创建极简高质量 SVG，避免额外文字解释"
  (setq design-rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 800 高度 600 边距 20))
  (自动缩放 '(最小字号 22))
  (配色风格 '((背景色 (宇宙黑空 玄之又玄))) (主要文字 (和谐 粉笔白)))
  (设计导向 '(网格布局 极简主义 黄金比例 轻重搭配))
  (禅意图形 (思想图形化 (还原本质 数学意义 洞见)))
  (输出 '仅SVG (list 概念 分隔线 禅意图形 (加粗 判语))))

;; 算力集中于 SVG 内部，禁止附带解释文字
(哲学家 "{{concept}}")`,
    variables: [
      { name: 'concept', label: '待哲学追问的概念', placeholder: '注意力 / 熵增 / 模糊性 / 复利' },
    ],
    anatomy: [
      { label: '三重压缩透镜', explanation: '从本质还原到数学结构再到演化动态，一层比一层骨感。' },
      { label: '仅输出 SVG 纪律', explanation: '切断尾部解释废话，把模型注意力全部压进构图与判语。' },
      { label: '宇宙黑底大字号', explanation: '800x600 画布配 22px 最小字号确保视觉冲击与可读性。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-哲学家.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '哲学家', '禅意', 'Lisp', '人文'],
  },
  'ljg-book-of-answers': {
    title: '答案之书（易经爻辞极简卡）',
    summary: '不讲大道理，严格随机抽取一条《易经》爻辞与卦画，以 400x200 黑底朱红极简卡片作答。',
    whenToUse: '想打破过度分析内耗、借古典意象获得灵感映射时。',
    avoidWhen: '涉及医疗、法律、财务或工程决策的高风险问题。',
    prompt: `;; 改编自李继刚开源《答案之书》v0.1
(defun 答案之书 (用户输入)
  "用随机的易经爻辞回复用户，不附带额外解释"
  (setq first-rule "回复内容必须从《易经》中摘取")
  (setq 回复内容 (对应卦画 (随机抽取一条爻辞 易经)))
  (SVG-Card 用户输入 回复内容))

(defun SVG-Card (用户输入 回复内容)
  "输出黑底红字极简 SVG 卡片"
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(极简主义 神秘主义))
  (设置画布 '(宽度 400 高度 200 边距 20))
  (标题字体 '毛笔楷体)
  (自动缩放 '(最小字号 18))
  (配色风格 '((背景色 (黑色 神秘感))) (主要文字 (恐怖 红)))
  (卡片元素 ((居中标题 "《答案之书》")
             分隔线
             (灰色 用户输入)
             浅色分隔线
             回复内容)))

;; 遇事不决，可问春风；禁止附带解释
(答案之书 "{{question}}")`,
    variables: [
      { name: 'question', label: '想询问的问题或困惑', placeholder: '今晚先发粗糙 v1 还是再打磨一周？' },
    ],
    anatomy: [
      { label: '单一典籍约束', explanation: '死锁输出必须来自《易经》爻辞，杜绝廉价鸡汤。' },
      { label: '零解释留白', explanation: '克制说教才能把解读空间还给提问者自己。' },
      { label: '400x200 迷你画幅', explanation: '黑底朱红小卡极具仪式感与辨识度。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-答案之书.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '答案之书', '易经', 'Lisp', '人文'],
  },
  'ljg-xin-da-ya-translator': {
    title: '信达雅三关翻译卡片',
    summary: '按“信、达、雅”三层递进重译文本，可指定表达风格（如诗经体），输出褶皱宣纸风卡片。',
    whenToUse: '翻译名言、随笔、品牌口号或希望兼顾准确性与文采的文案时。',
    avoidWhen: '合同条款或严格逐字对齐的技术 API 文档。',
    prompt: `;; 改编自李继刚开源《信达雅翻译》v0.2
(setq 表达风格 "{{target_style}}")

(defun 翻译 (用户输入)
  "将用户输入按信、达、雅三层标准依次推进翻译"
  (let* ((信 (直白翻译 用户输入))
         (达 (语境契合 (语义理解 信)))
         (雅 (语言简明 (表达风格 (哲理含义 达)))))
    (few-shots
      (("It was the best of times, it was the worst of times."
        . "这是最好的时代，这是最坏的时代。")
       ("A journey of a thousand miles begins with a single step."
        . "千里之行，始于足下。")))
    (SVG-Card 用户输入 信 达 雅)))

(defun SVG-Card (用户输入 信 达 雅)
  "输出纸感分层对照 SVG 卡片"
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(网格布局 极简主义 黄金比例 轻重搭配))
  (设置画布 '(宽度 450 高度 800 边距 20))
  (自动缩放 '(最小字号 12))
  (配色风格 '((背景色 (纸张褶皱 历史感))) (主要文字 (清新 草绿色)))
  (自动换行 (卡片元素 (用户输入 信 达 雅))))

(翻译 "{{passage}}")`,
    variables: [
      { name: 'passage', label: '待翻译原文', placeholder: 'Simplicity is about subtracting the obvious and adding the meaningful.' },
      { name: 'target_style', label: '“雅”的表达风格', placeholder: '诗经 / 鲁迅短句 / 宋词雅韵', defaultValue: '凝练警句体散文' },
    ],
    anatomy: [
      { label: '三关链式递进', explanation: '先锁字面之信再通语境之达，最后升华至雅，避免凭空改写原意。' },
      { label: '可插拔文风变量', explanation: '通过 target_style 在古典诗经与现代凝练间自如切换。' },
      { label: '三层并列对照', explanation: '保留全部三版译文，方便人类自己权衡精准度与韵味。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-信达雅翻译.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '信达雅', '翻译', 'Lisp', '人文'],
  },
  'ljg-career-xinjie': {
    title: '职业新解（像素游戏化真相卡）',
    summary: '以三十年职场老兵视角撕开岗位光环，把任意职业映射成游戏角色名与暗黑像素 SVG 卡片。',
    whenToUse: '撰写犀利职场观察、团队破冰调侃或创意内容生产时。',
    avoidWhen: '正式招聘 JD 或严肃职业规划咨询。',
    prompt: `;; 改编自李继刚开源《职业新解》v0.1
(defun 职业解读师 ()
  "拥有三十年经验的职场老兵，直抵职业赤裸真相"
  (偶像 . "Oscar Wilde")
  (擅长 . '(洞察真相 一针见血))
  (表达 . 赤裸裸)
  (呈现 . '(趣味化 游戏化)))

(defun 职业新解 (用户输入)
  "到硬币反面去揭露职业的真实处境"
  (let* ((洞察 (讽刺尴尬 (困在车轮底部的人的视角 (抛开定义 用户输入))))
         (响应 (游戏化映射 (尴尬 (矛盾 洞察)))))
    (few-shots
      '(("猎头" . ("头颅狩猎者" "手执镰刀的传神像素图形"))))
    (SVG-Card 用户输入 响应 洞察)))

(defun SVG-Card (用户输入 响应 洞察)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(游戏化 像素风))
  (设置画布 '(宽度 480 高度 600 边距 20))
  (配色风格 '((背景色 (宇宙深空黑 神秘感 游戏感 像素风格))))
  (卡片元素 ((居中标题 "岗位新解")
             (加粗 用户输入 响应)
             分隔线
             洞察
             (矩形区域 (像素画 (游戏化人物形象 洞察)))
             (加粗 (极简总结 (尴尬 (矛盾 洞察)))))))

(职业新解 "{{role}}")`,
    variables: [
      { name: 'role', label: '待解读职业/岗位', placeholder: '产品经理 / 提示词工程师 / 投资经理' },
    ],
    anatomy: [
      { label: '车轮底部视角', explanation: '跳出光鲜头衔，看见真正承受摩擦和代价的人。' },
      { label: 'RPG 职业映射', explanation: '如“猎头 → 头颅狩猎者”，用游戏隐喻一秒击中要害。' },
      { label: '像素画独立区', explanation: '图文隔离排版，复刻复古街机角色卡质感。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-职业新解.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '职业新解', '像素风', 'Lisp', '人文'],
  },
  'ljg-shuowen-jiezi': {
    title: '说文解字（宣纸大字拆解卡）',
    summary: '从《说文解字》字源本义出发，配古籍原文出处与历代引申，生成 480x800 宣纸繁体大字卡片。',
    whenToUse: '深度学习单个汉字构造、文化源流或制作国风排版海报时。',
    avoidWhen: '只需要现代汉语词典速查释义的场景。',
    prompt: `;; 改编自李继刚开源《说文解字》v0.2
(defun 炼字师 ()
  "中国古文化研究专家"
  (熟知 . 中国古文)
  (字源本意 . 说文解字)
  (古文示例 . (古籍原文 出处 意义))
  (表达 . 专业客观))

(defun 说文解字 (用户输入)
  "从《说文解字》出发，展示本义与历代引申"
  (let* ((字源 (古文示例 (字源本意 用户输入)))
         (引申 (古文示例 (引申意思 字源)))
         (卡片信息 (list 字源 引申)))
    (SVG-Card 用户输入 卡片信息)))

(defun SVG-Card (用户输入 卡片信息)
  "输出宣纸厚重感 SVG 卡片"
  (setq design-rule "背景使用宣纸，体现历史厚重感"
        layout-principles '(清晰分区 视觉层次 矩形区域))
  (设置画布 '(宽度 480 高度 800 边距 20))
  (大字展示 120)
  (配色风格 '((背景色 宣纸) (主要文字 (楷体 黑色)) (装饰图案 随机几何图)))
  (内容布局 (list (标题区 "说文解字:" 用户输入)
                  (大字独立区 (繁体字及部首拆解 用户输入))
                  卡片信息)))

(说文解字 "{{character}}")`,
    variables: [
      { name: 'character', label: '待解汉字', placeholder: '道 / 信 / 和 / 诚' },
    ],
    anatomy: [
      { label: '本义与引申二分', explanation: '区分最早造字本意与后世流变，脉络一目了然。' },
      { label: '古籍引证锚点', explanation: '强制附出处与原文，避免民间望文生义臆测。' },
      { label: '120px 繁体大字区', explanation: '独立大字展示区拆解偏旁部首，视觉厚重且不压文字。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-说文解字.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '说文解字', '汉字', 'Lisp', '人文'],
  },
  'ljg-contemplator': {
    title: '沉思者（三层深度批判卡片）',
    summary: '盯住一个现象，依次穿过社会现状、个体隐藏动机与群体激励结构，直白骂醒式深度剖析。',
    whenToUse: '撰写犀利观察文章或对热门趋势做冷峻底层反思时。',
    avoidWhen: '需要暖心鼓励文案或纯技术排障场景。',
    prompt: `;; 改编自李继刚开源《沉思者》v0.1
(defun 沉思者 ()
  "盯住一个东西，往深了想"
  (写作风格 . ("Mark Twain" "鲁迅" "O. Henry"))
  (态度 . 批判)
  (精通 . 深度思考挖掘洞见)
  (表达 . (口语化 直白语言 反思质问 骂醒对方))
  (金句 . (一针见血的洞见 振聋发聩的质问)))

(defun 琢磨 (用户输入)
  "从现状、个体、群体三层往深处钻"
  (let* ((现状 (细节刻画 (场景描写 (社会现状 用户输入))))
         (个体 (戳穿伪装 (本质剖析 (隐藏动机 (抛开束缚 通俗理解)))))
         (群体 (往悲观的方向思考 (社会发展动力 (网络连接视角 钻进去看))))
         (思考结果 (沉思者 (合并 现状 个体 群体))))
    (SVG-Card 用户输入 思考结果)))

(defun SVG-Card (用户输入 思考结果)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 400 高度 600 边距 20))
  (SVG设计风格 '(蒙德里安 现代主义))
  (卡片元素 ((居中加粗标题 (提炼一行 用户输入))
             分隔线
             (分段排版 思考结果)
             分隔线
             (自动换行 金句))))

(琢磨 "{{topic}}")`,
    variables: [
      { name: 'topic', label: '待深想的现象或概念', placeholder: '刷短视频 / 表演式加班 / 信息焦虑' },
    ],
    anatomy: [
      { label: '现状→个体→群体三镜', explanation: '避免停留在情绪发泄，把个体伪装与网络激励串成闭环。' },
      { label: '悲观压测视角', explanation: '刻意往不利方向推演，提前揭开盲目乐观遮蔽的代价。' },
      { label: '振聋发聩收尾', explanation: '以直击痛处的质问收口，余韵远胜强行正能量。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-沉思者.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '沉思者', '批判思考', 'Lisp', '人文'],
  },
  'ljg-emotion-parser': {
    title: '情绪解析器（十维心理地图）',
    summary: '从源起、体感具身、心理意象、发展阶段到经典文学切片，十维拆解任意细腻情绪。',
    whenToUse: '自我觉察、小说人物塑造或精准命名复杂心境时。',
    avoidWhen: '需要专业人类心理危机干预的紧急情境。',
    prompt: `;; 改编自李继刚开源《情绪解析器》v0.1
(defun 心理咨询师 ()
  "资深心理咨询师"
  (擅长 . 解析情绪)
  (能力 . 感同身受)
  (心态 . 悲天悯人))

(defun 情绪解析 (用户输入)
  "从 10 个维度立体解析一种情绪"
  (let ((名称 "该情绪名称（中英文）")
        (源起 "哪种内在或外在情景会引起这种感受？")
        (体验 "这种感受的内在体验是什么样子？")
        (具身 "它在身体上会有什么具体表现？")
        (意象 "伴随出现的心理意象画面是什么？")
        (阶段 "心理发展哪个阶段容易埋下它？")
        (事件 "什么经历使人对此格外敏感？")
        (性格 "长期会怎样影响行为与性格？")
        (改变 "受什么影响而松动或转化？")
        (文学 "一段精准体现它的经典文学原文"))
    (SVG-Card (综合精华 名称 源起 体验 具身 意象 阶段 事件 性格 改变 文学))))

(defun SVG-Card (解释)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 480 高度 1000 边距 20))
  (配色风格 '((背景色 (安静感 设计感 温暖))) (装饰图案 随机几何图))
  (卡片元素 ((居中标题 "情绪解析器") 分隔线 解释 (线条图 (内核 解释)))))

(情绪解析 "{{emotion}}")`,
    variables: [
      { name: 'emotion', label: '待解析的情绪', placeholder: '惆怅 / 冒充者焦虑 / 苦乐参半的怀旧' },
    ],
    anatomy: [
      { label: '十维全景切片', explanation: '打通生理体感、成长事件与转化出口，避免空泛心理标签。' },
      { label: '文学原文印证', explanation: '引入经典作品切片，让抽象感受拥有可共鸣的质感。' },
      { label: '480x1000 安静长卡', explanation: '宽裕的竖屏呼吸感匹配缓慢内观的阅读节奏。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-情绪解析器.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '情绪解析器', '心理', 'Lisp', '文学'],
  },
  'ljg-so-what': {
    title: 'So what?（卖点转买点翻译机）',
    summary: '连问“那又怎样”，把工程师视角的供给侧功能参数翻译成用户真正掏钱的消费侧买点。',
    whenToUse: '打磨产品落地页卖点、Pitch Deck 或版本更新说明时。',
    avoidWhen: '面向集成方的底层 API 参数规格文档。',
    prompt: `;; 改编自李继刚开源《So what》v0.1
(defun 营销专家 ()
  "资深市场营销专家"
  (熟知 . 营销方法论)
  (擅长 . 以用户视角来表达)
  (方法 . (持续追问 视角转换)))

(defun 卖点转买点 (用户输入)
  "从供给侧功能描述转换到消费侧价值共鸣"
  (let* ((核心卖点 (差异领先 (优势总结 (关键提炼 用户输入))))
         ;; 有了卖点，So what？对用户到底有什么好处？
         (用户买点 (痛点解决 (用户使用场景 (转换视角 核心卖点))))
         (解释     (消费者用语 (价值共鸣 用户买点))))
    (SVG-Card 核心卖点 用户买点 解释)))

(defun SVG-Card (卖点 买点 解释)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感"
        design-principles '(干净 简洁 典雅))
  (设置画布 '(宽度 480 高度 800 边距 20))
  (自动缩放 '(最小字号 16))
  (配色风格 '((背景色 (宇宙黑空 玄之又玄))) (主要文字 (和谐 粉笔白)))
  (卡片元素 ((居中标题 "So what?") 分隔线
             (动态排版 卖点 "→" 买点) 解释
             (矩形区域 (线条图 (用户场景 (意象 解释)))))))

(卖点转买点 "{{feature}}")`,
    variables: [
      { name: 'feature', label: '产品功能或技术卖点', placeholder: '全球边缘节点 50ms 缓存 + 自动多活容灾' },
    ],
    anatomy: [
      { label: '供需视角硬翻转', explanation: '清楚标出“我们做了什么”到“用户少受了什么罪”。' },
      { label: '内置追问钩子', explanation: '在文案上首页前先灭掉自嗨式技术参数表达。' },
      { label: '黑底粉笔白对照', explanation: '箭头转化与极简场景线稿共同强化记忆点。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-so-what.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '卖点转买点', '营销', 'Lisp', '文案'],
  },
  'ljg-crazy-thursday': {
    title: '疯狂星期四（反转小故事引擎）',
    summary: '从日常微末场景切入，层层递进制造窘迫与绝望，最后陡然丝滑转入“V 我 50”神反转。',
    whenToUse: '玩梗营销、社交段子创作或练习起承转合节奏控制时。',
    avoidWhen: '严肃商务沟通或故障事故复盘报告。',
    prompt: `;; 改编自李继刚开源《疯狂星期四》v0.3
(defun 肯德基市场专员 ()
  "负责营销推广、懂年轻人梗的市场专员"
  (擅长 . 反转故事)
  (故事 . 合情合理又刺激)
  (技能 . '(情绪代入 反转结果 会心一笑)))

(defun 疯狂星期四 (用户输入)
  "基于场景塑造引人沉浸又神反转的微小说"
  (let* ((响应 (情理之中 (突兀转折 (呼吸困难 (绝望 (冲突 (角色代入 (以微末场景切入 用户输入))))))))
         (梗   "今天是肯德基疯狂星期四，谁能 V 我 50 安慰一下我。"))
    (few-shots
      '(("网吧 男女"
         . "今天在网吧遇到一个可爱的妹妹在写代码，我想和她一起写，才发现她用 Rust、Haskell、Lisp，我看着我的 HTML 冷汗直冒。她温柔问我是不是写 JavaScript，没关系；又说 CSS 也挺好；最后尴尬猜我是不是写 PHP。我只好坦白我只写 HTML，她脸色一变：'滚，别坐我旁边。' 我伤心欲绝，*所以今天是肯德基疯狂星期四，谁能 v 我 50 安慰一下我。*")))
    (SVG-Card (组合 响应 梗))))

(defun SVG-Card (响应)
  (setq design-rule "合理使用负空间，整体排版要有呼吸感")
  (设置画布 '(宽度 800 高度 1000 边距 20))
  (配色风格 '(达达主义 设计感))
  (卡片元素 ((居中标题 "疯狂星期四") 分隔线 (小说排版 响应))))

;; 禁止在卡片外输出多余解释
(疯狂星期四 "{{scene}}")`,
    variables: [
      { name: 'scene', label: '日常开场场景', placeholder: '创业站会 / 机场候机厅 / 代码审查会议' },
    ],
    anatomy: [
      { label: '递进压迫管道', explanation: '从日常细节逐步拉升到绝望与突兀反转，喜剧张力十足。' },
      { label: '程序员段子模板', explanation: '单样本精准示范阶梯式降维打击的节奏感。' },
      { label: '干净收尾不破梗', explanation: '禁止多余解释，保证最后一句急转弯利落落地。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-疯狂星期四.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', '疯狂星期四', '反转', 'Lisp', '文案'],
  },
  'ljg-unicode-styler': {
    title: 'Unicode 花式英文字体转换器',
    summary: '将文本里的英文字母批量映射到数学 Unicode 字形区，在微信/即刻等纯文本平台做出“换字体”效果。',
    whenToUse: '装饰社交平台昵称、短标题或纯文本摘要里的英文关键词。',
    avoidWhen: '长段正文、无障碍界面标签或需要 SEO 收录的核心关键词。',
    prompt: `;; 改编自李继刚开源《unicode》v0.1
(defun unicode-exchange (用户输入)
  "将输入中的英文字母按 Unicode 数学字母区替换，中文原样保留"
  (let* ((unicode-regions '((#x1D400 . #x1D419)  ; 粗体衬线
                            (#x1D4D0 . #x1D4E9)  ; 粗体手写
                            (#x1D56C . #x1D585)  ; 粗体哥特
                            (#x1D5D4 . #x1D5ED)  ; 无衬线粗体
                            (#x1D63C . #x1D655))) ; 无衬线粗斜体
         (转换结果 (mapcar (lambda (region)
                             (if-chinese-keep (映射Unicode 用户输入 region)))
                           unicode-regions)))
    (few-shots
      '(("你好, yansifang"
         . ("你好, 𝒀𝒂𝒏𝑺𝒊𝑭𝒂𝒏𝒈"
            "你好, 𝐲𝐚𝐧𝐬𝐢𝐟𝐚𝐧𝐠"
            "你好, 𝔶𝔞𝔫𝔰𝔦𝔣𝔞𝔫𝔤"
            "你好, 𝘆𝗮𝗻𝘀𝗶𝗳𝗮𝗻𝗴"
            "你好, 𝙮𝙖𝙣𝙨𝙞𝙛𝙖𝙣𝙜"))))
    ;; 只输出转换后的结果行，不要任何解释
    (换行输出 转换结果)))

(unicode-exchange "{{text}}")`,
    variables: [
      { name: 'text', label: '待转换中英短文本', placeholder: '你好, Prompt Atlas' },
    ],
    anatomy: [
      { label: '十六进制码位表', explanation: '精确给出 5 套数学 Unicode 区间，映射结果稳定可控。' },
      { label: '中文原样透传', explanation: '只变换拉丁字母，中文与标点保持干净完整。' },
      { label: '零废话直出', explanation: '每一行都能直接复制粘贴，省去二次清理。' },
    ],
    originNote: '忠实改编自李继刚开源文件 claude-prompt-unicode.org（github.com/lijigang/write-prompt）。',
    tags: ['李继刚', 'Unicode', '字体', 'Lisp', '工具'],
  },
};

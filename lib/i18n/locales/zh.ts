import type { MessageKey } from './en';

export const zh: Record<MessageKey, string> = {
  'app.starting': '正在启动…',

  'onboarding.tagline': '把当前页面变成对话上下文',
  'onboarding.step1': '打开侧边栏，自动读取当前页面正文。',
  'onboarding.step2.before': '输入',
  'onboarding.step2.after': '选择内置 Prompt，一键总结、解释或分析讨论。',
  'onboarding.step3': '也可以自己写 Prompt，随时复用。',
  'onboarding.persistKey': '保存 Key 到浏览器本地。关闭则只在本次会话中保留。',
  'onboarding.privacyTitle': '隐私说明',
  'onboarding.privacyBody':
    '页面内容只在你勾选“附带”并发送消息时才会传给模型服务商。API Key 保存在浏览器扩展的本地存储中，不会经过 PageTalk 的服务器。',
  'onboarding.start': '开始使用',
  'onboarding.footer':
    '支持任何 OpenAI 兼容接口，包括 OpenAI、DeepSeek、OpenRouter、Ollama 等。',
  'onboarding.errorBaseURL': '请填写 Base URL',
  'onboarding.errorApiKey': '请填写 API Key',
  'onboarding.errorModelId': '请填写模型 ID',

  'workspace.loading': '正在读取页面…',
  'workspace.unsupported': '当前页面不支持读取',

  'chat.newChat': '新对话',
  'chat.promptLibrary': 'Prompt 库',
  'chat.settings': '设置',
  'chat.notice.reloaded': '已重新读取页面',
  'chat.notice.noSelection': '没有选中文本',
  'chat.notice.selectionAttached': '已附加选区，发送时不带页面全文',
  'chat.notice.selectionFailed': '无法读取选中文本',
  'chat.notice.refreshFailed': '刷新页面失败，消息未发送',
  'chat.notice.sendFailed': '发送失败',
  'chat.notice.retryFailed': '重试失败',
  'chat.confirmBusy': '正在生成回答，清空会中断。继续？',
  'chat.confirmClear': '清空当前对话？此操作不可恢复。',
  'chat.attachment.page': '页面内容',
  'chat.attachment.selection': '选中文本',

  'context.unreadTitle': '尚未读取页面内容',
  'context.unsupportedTitle': '此页面无法读取内容',
  'context.unreadHint': '自动读取已关闭，或该站点在排除列表中。仍可以直接聊天。',
  'context.unsupportedHint':
    '浏览器内部页面或权限受限的页面不支持读取，仍然可以直接聊天。',
  'context.read': '读取',
  'context.retry': '重试',
  'context.untitledPage': '当前页面',
  'context.truncated': '已截断',
  'context.attached': '已附带',
  'context.detached': '未附带',
  'context.selectionOnly': '仅发送选区，本回合不发送页面正文',
  'context.attachPageTitle': '附带页面内容',
  'context.detachPageTitle': '移除页面附件',
  'context.attach': '附加',
  'context.attachedShort': '附带',
  'context.refreshTitle': '重新读取页面',
  'context.stale': '页面已经变化，上下文可能过期',
  'context.refresh': '刷新',
  'context.collapsePreview': '收起将发送的内容',
  'context.expandPreview': '查看将发送的内容',

  'message.copyTitle': '复制回答',
  'message.copied': '已复制',
  'message.copy': '复制',
  'message.emptyTitle': '问当前页面任何问题',
  'message.emptyBefore': '输入',
  'message.emptyAfter': '选择 Prompt，或直接开始提问。',
  'message.preparing': '正在准备回答…',
  'message.noContent': '没有返回内容',
  'message.thinking': '正在思考…',
  'message.requestFailed': '请求失败',
  'message.retry': '重试',
  'message.dismiss': '关闭',

  'composer.placeholder': '输入 / 选择 Prompt，或直接提问…',
  'composer.removeSelection': '移除选中文本',
  'composer.attachSelectionTitle': '仅附加选中的文本，不发送页面全文',
  'composer.selection': '仅选区',
  'composer.enterToSend': 'Enter 发送',
  'composer.stopTitle': '停止生成',
  'composer.sendTitle': '发送',

  'slash.matching': '匹配 “{query}”',
  'slash.choose': '选择一个 Prompt',
  'slash.keyboard': '↑↓ 选择 · Enter 插入',
  'slash.noMatch': '没有匹配的 Prompt',
  'slash.create': '新建一个 Prompt',

  'drawer.title': 'Prompt 库',
  'drawer.subtitle': '在输入框输入 / 即可调用',
  'drawer.close': '关闭',
  'drawer.new': '新建',
  'drawer.search': '搜索名称或描述',
  'drawer.tab.all': '全部',
  'drawer.tab.builtin': '内置',
  'drawer.tab.mine': '我的',
  'drawer.noMatch': '没有匹配的 Prompt',
  'drawer.empty': '这里还没有内容',
  'drawer.create': '新建一个 Prompt',
  'drawer.disabled': '已停用',
  'drawer.disableLibrary': '停用这个库',
  'drawer.enableLibrary': '启用这个库',
  'drawer.usage': '用过 {count} 次',
  'drawer.usageOne': '用过 1 次',
  'drawer.editTitle': '编辑',
  'drawer.deleteTitle': '删除',
  'drawer.deleteConfirm': '删除 “{name}”？',
  'drawer.copy': '复制',
  'drawer.copyTitle': '复制到我的 Prompt',
  'drawer.copyName': '{name} 副本',

  'editor.back': '返回',
  'editor.newTitle': '新建 Prompt',
  'editor.editTitle': '编辑 Prompt',
  'editor.subtitle': '用 /名称 在输入框中快速调用',
  'editor.save': '保存',
  'editor.icon': '图标',
  'editor.name': '名称',
  'editor.namePlaceholder': '例如：速读判断',
  'editor.duplicate': '已有同名 Prompt，保存后可通过库名区分。',
  'editor.description': '描述',
  'editor.descriptionPlaceholder': '一句话说明这个 Prompt 做什么',
  'editor.body': '正文',
  'editor.bodyPlaceholder':
    '写清楚要模型做什么、按什么结构输出。页面正文和选区在聊天界面手动附带；正文按原样发送，不解析变量。',
  'editor.errorName': '请填写 Prompt 名称',
  'editor.errorNameSlash': '名称不能包含 “/”，避免和命令冲突',
  'editor.errorBody': '请填写 Prompt 正文',
  'editor.cancel': '取消',
  'editor.savePrompt': '保存 Prompt',

  'settings.title': '设置',
  'settings.subtitle': '模型、上下文与隐私',
  'settings.section.model': '模型',
  'settings.section.chat': '对话',
  'settings.section.context': '上下文',
  'settings.section.language': '界面语言',
  'settings.language': '语言',
  'settings.languageAuto': '自动（跟随浏览器）',
  'settings.languageZh': '简体中文',
  'settings.languageEn': 'English',
  'settings.languageHint': '目前仅支持英文和简体中文，保存后生效。',
  'settings.persistKey': '保存 API Key 到本地',
  'settings.persistKeyHint': '关闭后仅在本次面板会话中保留，浏览器重启即失效。',
  'settings.autoRead': '打开面板时自动读取页面',
  'settings.autoReadHint': '只有勾选附带时，内容才会随消息发送。',
  'settings.clickToSend': '选择 Prompt 后立即发送',
  'settings.clickToSendHint': '默认关闭，先填入输入框方便补充自己的问题。',
  'settings.temperature': '温度：{value}',
  'settings.maxChars': '页面上限（字符）',
  'settings.maxCharsHint': '超出部分会保留开头和结尾并标注截断，范围 {min} - {max}。',
  'settings.excluded': '不自动读取的站点',
  'settings.excludedHint': '每行一个域名，仅做精确匹配。',
  'settings.cancel': '取消',
  'settings.save': '保存设置',
  'settings.close': '关闭',

  'provider.provider': '服务商',
  'provider.baseURL': 'Base URL',
  'provider.apiKey': 'API Key',
  'provider.modelId': '模型 ID',
  'provider.modelPlaceholder': '输入或获取模型列表',
  'provider.fetching': '获取中…',
  'provider.fetchModels': '获取模型',
  'provider.connected': '连接成功，可用模型 {count} 个',
  'provider.connectionFailed': '连接失败',

  'errors.readPageFailed': '读取页面失败',
  'errors.missingBaseURL': '请先填写 Base URL',
  'errors.requestFailed': '请求失败：{status} {statusText}',
  'errors.emptyModelList': '接口没有返回模型列表，请手动填写模型 ID。',
  'errors.missingApiKey': '缺少 API Key，请在设置中填写。',
  'errors.missingModelId': '缺少模型 ID，请在设置中选择模型。',

  'common.chars': '{value} 字',
  'common.noDescription': '没有描述',

  'library.user.name': '我的 Prompt',
  'library.user.description': '你自己创建和保存的 Prompt。',

  'builtin.general.name': '通用阅读',
  'builtin.general.description': '总结、解释、翻译和提取要点，适用于任何页面。',
  'builtin.forum.name': '论坛讨论',
  'builtin.forum.description': '看懂评论区在争什么，挑出真正有信息量的回复。',
  'builtin.longform.name': '长文报告',
  'builtin.longform.description': '拆解长文结构，区分事实与观点，提炼行动项。',

  'builtin.quickRead.name': '速读判断',
  'builtin.quickRead.description': '判断值不值得读，并给出三个要点。',
  'builtin.quickRead.body': `请阅读页面内容，用中文回答：

1. 一句话结论：这个页面值得细读吗？为什么？
2. 三个核心要点，每条不超过 20 字。
3. 一个盲点、缺失视角或未说明的假设。`,

  'builtin.explain.name': '讲给我听',
  'builtin.explain.description': '用大白话解释全文，术语保留并加注。',
  'builtin.explain.body': `用高中生能听懂的中文解释这个页面：

- 先用一句话说清楚它在讲什么。
- 再分 3-5 点展开。
- 保留关键术语，并在术语后用括号做简短解释。
- 遇到抽象概念，举一个生活中的例子。`,

  'builtin.keyPoints.name': '提取要点',
  'builtin.keyPoints.description': '整理成层级清晰的中文要点。',
  'builtin.keyPoints.body': `把页面内容整理成层级要点，用中文输出：

- 一级要点不超过 5 条。
- 每条下面最多 3 个二级要点。
- 每条控制在 20 字以内。
- 不要加入页面里没有的信息。`,

  'builtin.translate.name': '翻译并保留术语',
  'builtin.translate.description': '按原文结构翻译，专业术语中英对照。',
  'builtin.translate.body': `把页面的核心内容翻译成中文：

- 按原文结构分段翻译，不要逐字直译。
- 专业术语保留英文原文，并用括号给出中文解释。
- 最后列出 5 个关键词的中英对照。`,

  'builtin.debate.name': '大家在争什么',
  'builtin.debate.description': '拆分观点阵营、论据和争议焦点。',
  'builtin.debate.body': `这是一个论坛或讨论页。请用中文分析：

1. 讨论的核心问题是什么？
2. 主要观点分成几个阵营？每个阵营的核心论据是什么？
3. 争议最大的焦点是什么？
4. 哪一方论据更强？说明理由。`,

  'builtin.bestReplies.name': '只看高价值回复',
  'builtin.bestReplies.description': '挑出 3 条真正有信息量的回复。',
  'builtin.bestReplies.body': `从讨论中挑出 3 条信息量最大的回复：

- 引用或概括回复内容。
- 说明它为什么有价值（新事实、关键反驳、一手经验等）。
- 忽略纯情绪表达和重复观点。`,

  'builtin.draftReply.name': '帮我回复',
  'builtin.draftReply.description': '基于讨论写一条克制、有理由的回复。',
  'builtin.draftReply.body': `基于当前讨论，帮我写一条回复：

- 先表明立场，再给出 1-2 个具体理由。
- 语气克制、就事论事，不阴阳怪气。
- 不超过 150 字。
- 如果讨论中已有相同观点，指出并补充新的角度。`,

  'builtin.outline.name': '结构化大纲',
  'builtin.outline.description': '按原文逻辑生成层级大纲。',
  'builtin.outline.body': `为页面内容生成中文层级大纲：

- 按原文逻辑组织，不要按出现顺序硬切。
- 每一节用一句话概括。
- 标注作者的重点和大致篇幅占比。`,

  'builtin.factVsOpinion.name': '事实与观点',
  'builtin.factVsOpinion.description': '区分可验证事实、作者观点和可疑论断。',
  'builtin.factVsOpinion.body': `分析页面内容，用中文分三栏输出：

1. 可验证的事实（数据、事件、引用）
2. 作者的观点和判断
3. 可疑或缺乏依据的论断

每条注明原文依据。如果页面主要是观点，直接说明。`,

  'builtin.nextActions.name': '读完该做什么',
  'builtin.nextActions.description': '提炼待办、待查证问题和值得记住的结论。',
  'builtin.nextActions.body': `读完这个页面后，我应该做什么？用中文列出：

- 明确的待办事项（如果有）
- 需要进一步查证的问题
- 值得记住的 1-2 个结论

没有待办就直说，不要硬凑。`,

  'error.title': 'PageTalk 遇到了问题',
  'error.reload': '重新加载面板',
};

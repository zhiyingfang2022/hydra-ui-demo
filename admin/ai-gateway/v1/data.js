/* =========================================================
 * admin/ai-gateway/v1/data.js —— 智能路由 v1 mock（独立，与 v2 无联动）
 * 暴露为 window.HydraAIGatewayV1
 * =======================================================*/
(function () {
  const WORKSPACES = [
    { id: 'ws-platform', name: 'platform-default' },
    { id: 'ws-rd', name: 'auto-rd-workspace' },
    { id: 'ws-finance', name: 'finance-lab' },
  ];

  const CLUSTERS = [
    { id: 'prod-shanghai', name: 'prod-shanghai', region: 'shanghai-prod' },
    { id: 'prod-beijing', name: 'prod-beijing', region: 'beijing-prod' },
    { id: 'staging-ai-lab', name: 'staging-ai-lab', region: 'staging-ai-lab' },
    { id: 'dev-guangzhou', name: 'dev-guangzhou', region: 'guangzhou-dev' },
    { id: 'qa-hangzhou', name: 'qa-hangzhou', region: 'hangzhou-qa' },
  ];

  const SIGNAL_META = {
    embeddings: {
      type: 'embeddings',
      title: '语义嵌入',
      icon: 'fa-solid fa-vector-square',
      desc: '将用户请求编码为向量，与规则中的候选语句计算余弦相似度；相似度超过阈值即命中。需部署 vsr Embedding 模型（如 mmbert-embed-32k-2d-matryoshka）。典型场景：按意图分流（代码调试、写作、客服问候等）。',
    },
    domains: {
      type: 'domains',
      title: '领域分类',
      icon: 'fa-solid fa-graduation-cap',
      desc: '基于 vsr 官方 domain 分类模型（mmbert32k-intent-classifier-merged）将请求归入 14 个固定领域之一。领域名与 category_mapping.json 一致，不可自定义。适合按学科选择专用模型。',
    },
    complexity: {
      type: 'complexity',
      title: '请求复杂度',
      icon: 'fa-solid fa-layer-group',
      desc: '判断用户请求属于「简单问答」还是「需要深度推理的复杂任务」。与语义嵌入共用 Embedding 模型，通过困难/简单样本与阈值判定复杂度。适合将轻量模型用于简单请求、将强推理模型留给难题。',
    },
    context: {
      type: 'context',
      title: '上下文长度',
      icon: 'fa-solid fa-sliders',
      desc: '按请求 token 数量区间匹配，无需部署分类模型。例如：0~50 token 走低成本模型，8K 以上走长上下文模型。适合根据输入长短做成本与窗口能力分流，规则通过最小/最大 Token 数及 K/M 单位定义区间。',
    },
  };

  const SIGNAL_FIELD_HELP = {
    embeddings: {
      threshold: '余弦相似度下限（0–100%）。用户请求与候选语句的相似度需达到该值才视为命中；越高匹配越严格，误报更少但可能漏掉边界表达。',
      aggregation: '多条候选语句相似度如何合并：均值——整体意图判断；最大值——任一条很像即命中；最小值——要求所有候选都达到底线。',
      candidates: '代表性示例语句，每行一条。系统会将用户请求向量化后与这些句子比较，请覆盖该信号要捕捉的典型问法或场景。',
    },
    domains: {
      mmluCategories: 'vsr 官方 14 类 domain（与 category_mapping.json 一致）。分类模型预测请求所属领域，命中任一勾选项即触发该规则。',
    },
    complexity: {
      threshold: '复杂度判定阈值（0–0.5）。模型输出与困难样本的接近程度超过该值时倾向判定为复杂请求；可根据业务对推理深度与成本的权衡调节。',
      hard: '代表高复杂度、需要强推理或长链思考的示例，每行一条。用于界定「难题」边界，如系统设计、算法证明等。',
      easy: '代表低复杂度、可用轻量模型处理的示例，每行一条。与困难样本形成对比，帮助区分简单问答与复杂任务。',
    },
    context: {
      minTokens: '命中区间的下限（含）。请求预估 token 数低于此值则不匹配；填 0 表示不限制下限。单位 K=千、M=百万；无单位时按原始 token 计数。',
      maxTokens: '命中区间的上限（含）。超过此值的请求不命中。示例：0~50 引导至轻量模型，8K~1024K 引导至长上下文模型。',
    },
    classifier: {
      model: '向量化或 domain 分类模型（vsr 官方）。Embedding 用于语义嵌入与请求复杂度；Domain 分类器用于领域信号。选择后需完成部署或离线放置。',
      deployMode: '在线部署：由平台自动拉取模型至所选 PVC 的 /models 目录。离线部署：需自行下载模型并放入 PVC /models 目录后检查。',
      pvc: '选择存放分类模型的 PVC 卷。模型文件必须位于该 PVC 的 /models 目录下（在线部署由平台写入，离线部署需手动放置）。',
    },
  };

  const OFFLINE_MODEL_DOWNLOAD_URL = 'https://huggingface.co/llm-semantic-router/models';

  const PVC_VOLUMES = [
    { id: 'pvc-shanghai-maas', label: 'maas-models', clusterId: 'prod-shanghai', basePath: 'pvc://prod-shanghai/maas-models' },
    { id: 'pvc-beijing-maas', label: 'maas-models', clusterId: 'prod-beijing', basePath: 'pvc://prod-beijing/maas-models' },
    { id: 'pvc-staging-maas', label: 'maas-models', clusterId: 'staging-ai-lab', basePath: 'pvc://staging-ai-lab/maas-models' },
  ];

  /** vsr category_mapping.json — 14 个固定 domain（key 含空格须与模型一致） */
  const MMLU_CATEGORIES = [
    { key: 'biology', label: '生物学' },
    { key: 'business', label: '商业' },
    { key: 'chemistry', label: '化学' },
    { key: 'computer science', label: '计算机科学' },
    { key: 'economics', label: '经济学' },
    { key: 'engineering', label: '工程学' },
    { key: 'health', label: '健康' },
    { key: 'history', label: '历史学' },
    { key: 'law', label: '法律' },
    { key: 'math', label: '数学' },
    { key: 'other', label: '其他' },
    { key: 'philosophy', label: '哲学' },
    { key: 'physics', label: '物理学' },
    { key: 'psychology', label: '心理学' },
  ];

  const EMBEDDING_MODELS = [
    { key: 'models/mmbert-embed-32k-2d-matryoshka', name: 'mmbert-embed-32k-2d-matryoshka（vsr 默认）', source: 'marketplace' },
    { key: 'Qwen/Qwen3-Embedding-0.6B', name: 'Qwen3-Embedding-0.6B', source: 'marketplace' },
    { key: 'google/embeddinggemma-300m', name: 'embeddinggemma-300m', source: 'marketplace' },
    { key: 'sentence-transformers/all-MiniLM-L12-v2', name: 'all-MiniLM-L12-v2', source: 'marketplace' },
  ];

  const DOMAIN_CLASSIFIER_MODELS = [
    { key: 'models/mmbert32k-intent-classifier-merged', name: 'mmbert32k-intent-classifier-merged（14 类 domain）', source: 'marketplace' },
  ];

  const CLASSIFIER_MODELS = {
    embeddings: EMBEDDING_MODELS,
    complexity: EMBEDDING_MODELS,
    domains: DOMAIN_CLASSIFIER_MODELS,
  };

  const MARKETPLACE_MODELS = [
    { key: 'public/vsr-chinese', name: 'vsr-chinese', tags: ['zh'] },
    { key: 'public/vsr-complex', name: 'vsr-complex', tags: ['hard', 'reasoning'] },
    { key: 'public/vsr-cs', name: 'vsr-cs', tags: ['code', 'cs'] },
    { key: 'public/vsr-economics', name: 'vsr-economics', tags: ['economics'] },
    { key: 'public/vsr-fallback', name: 'vsr-fallback', tags: ['fallback'] },
    { key: 'public/vsr-greeting', name: 'vsr-greeting', tags: ['greeting'] },
    { key: 'public/vsr-law', name: 'vsr-law', tags: ['law'] },
    { key: 'public/vsr-math', name: 'vsr-math', tags: ['math'] },
  ];

  const CUSTOM_MODELS = [
    { key: 'custom/finance-llm-13b', name: 'finance-llm-13b（自定义）', tags: ['finance'] },
    { key: 'custom/code-sft-7b', name: 'code-sft-7b（自定义）', tags: ['code'] },
    { key: 'custom/zh-writer-14b', name: 'zh-writer-14b（自定义）', tags: ['writing'] },
  ];

  const STATUS_BADGE = {
    unknown: { cls: 'bg-gray-100 text-gray-500', label: '未知' },
    not_ready: { cls: 'bg-amber-100 text-amber-700', label: '未就绪' },
    enabled: { cls: 'bg-green-100 text-green-700', label: '启用' },
    disabled: { cls: 'bg-gray-100 text-gray-500', label: '禁用' },
    error: { cls: 'bg-red-100 text-red-700', label: '异常' },
  };

  const READY_BADGE = {
    ready: { cls: 'bg-green-100 text-green-700', label: 'Ready' },
    deploying: { cls: 'bg-blue-100 text-blue-700', label: 'Deploying' },
    pending: { cls: 'bg-gray-100 text-gray-500', label: 'Pending' },
    failed: { cls: 'bg-red-100 text-red-700', label: 'Failed' },
  };

  const RECORD_STATUS = {
    success: { cls: 'text-green-600', label: '成功' },
    fallback: { cls: 'text-yellow-600', label: 'Fallback' },
    failed: { cls: 'text-red-600', label: '失败' },
  };

  const SOURCE_LABEL = { marketplace: 'MaaS 模型', custom: '自部署模型' };
  const REASONING_EFFORT = ['default', 'low', 'medium', 'high'];
  const STRATEGY_MODE_META = {
    basic: {
      label: '基础策略',
      cls: 'bg-sky-50 text-sky-700 border-sky-100',
      desc: '平台内置轻量规则，适合时间段、请求长度等可解释路由。',
    },
    advanced: {
      label: '高级策略',
      cls: 'bg-purple-50 text-purple-700 border-purple-100',
      desc: '语义路由引擎，适合领域分类、语义嵌入、复杂度判断等语义选模。',
    },
  };
  const BASIC_POLICY_TYPES = [
    { key: 'time_window', title: '时间段路由', icon: 'fa-solid fa-clock', desc: '按工作时间、夜间或周末选择不同模型。' },
    { key: 'context_length', title: '按请求长度', icon: 'fa-solid fa-ruler-horizontal', desc: '短请求走轻量模型，长请求走长上下文模型。' },
  ];
  const WEEKDAY_LABELS = {
    mon: '周一',
    tue: '周二',
    wed: '周三',
    thu: '周四',
    fri: '周五',
    sat: '周六',
    sun: '周日',
  };

  function pvcVolumesForCluster(clusterId) {
    return PVC_VOLUMES.filter(item => item.clusterId === clusterId);
  }

  function pvcLabel(pvcId) {
    const pvc = PVC_VOLUMES.find(item => item.id === pvcId);
    return pvc ? pvc.label : '—';
  }

  function classifierModelPath(pvcId, modelKey) {
    const pvc = PVC_VOLUMES.find(item => item.id === pvcId);
    const modelDir = String(modelKey || '').replace(/^models\//, '').split('/').pop() || 'model';
    if (!pvc) return `/models/${modelDir}`;
    return `${pvc.basePath}/models/${modelDir}`;
  }

  function defaultPvcId(clusterId) {
    return (pvcVolumesForCluster(clusterId)[0] || PVC_VOLUMES[0] || {}).id || '';
  }

  function classifier(type, modelKey, ready, extra) {
    const model = (CLASSIFIER_MODELS[type] || []).find(item => item.key === modelKey) || {};
    const clusterId = (extra && extra.clusterId) || '';
    return {
      type,
      modelKey,
      modelName: model.name || modelKey,
      source: model.source || 'marketplace',
      ready,
      deployMode: (extra && extra.deployMode) || 'online',
      pvcId: (extra && extra.pvcId) || defaultPvcId(clusterId),
    };
  }

  function migrateClassifier(cls, clusterId) {
    if (!cls) return null;
    const next = { ...cls };
    if (next.downloadUrl) next.deployMode = 'offline';
    else if (next.prepareMode === 'deploy') next.deployMode = next.deployMode || 'online';
    else if (next.prepareMode === 'pvc' && next.pvcPath && !next.deployMode) next.deployMode = 'offline';
    if (!next.deployMode) next.deployMode = 'online';
    if (!next.pvcId) {
      const matched = PVC_VOLUMES.find(item => next.pvcPath && next.pvcPath.includes(item.clusterId));
      next.pvcId = matched?.id || defaultPvcId(clusterId);
    }
    delete next.prepareMode;
    delete next.pvcPath;
    delete next.downloadUrl;
    return next;
  }

  const ROUTES = [
    {
      id: 'prod-shanghai-auto',
      workspaceId: 'ws-platform',
      workspaceName: 'platform-default',
      clusterId: 'prod-shanghai',
      clusterName: 'prod-shanghai',
      externalModel: 'auto',
      status: 'enabled',
      strategyMode: 'advanced',
      createdAt: '2026-05-12 10:20',
      updatedAt: '2026-06-10 14:30',
      services: { router: 'healthy', dashboard: 'healthy', classifiers: 'healthy' },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'models/mmbert-embed-32k-2d-matryoshka', 'ready', { clusterId: 'prod-shanghai', deployMode: 'online', pvcId: 'pvc-shanghai-maas' }),
          rules: [
            { id: 'code_debug', type: 'embeddings', name: 'code_debug', description: '代码调试与工程问题', threshold: 0.7, aggregation: 'mean', candidates: ['My code is not working, help me debug it', 'Why does this SQL query scan the whole table?', 'Refactor this Go function to use generics'] },
            { id: 'deep_analysis', type: 'embeddings', name: 'deep_analysis', description: '需要深度分析的复杂问题', threshold: 0.75, aggregation: 'mean', candidates: ['Analyze the tradeoffs of this architecture', 'Compare multiple technical approaches in detail'] },
            { id: 'casual_greeting', type: 'embeddings', name: 'casual_greeting', description: '寒暄问候', threshold: 0.85, aggregation: 'mean', candidates: ['hello', 'hi there', 'how are you'] },
          ],
        },
        domains: {
          classifier: classifier('domains', 'models/mmbert32k-intent-classifier-merged', 'ready', { clusterId: 'prod-shanghai', deployMode: 'offline', pvcId: 'pvc-shanghai-maas' }),
          rules: [
            { id: 'math', type: 'domains', name: 'math', description: '数学领域', mmluCategories: ['math'] },
            { id: 'law', type: 'domains', name: 'law', description: '法律领域', mmluCategories: ['law'] },
            { id: 'economics', type: 'domains', name: 'economics', description: '经济学领域', mmluCategories: ['economics'] },
          ],
        },
        complexity: {
          classifier: classifier('complexity', 'models/mmbert-embed-32k-2d-matryoshka', 'ready', { clusterId: 'prod-shanghai', deployMode: 'online', pvcId: 'pvc-shanghai-maas' }),
          rules: [
            { id: 'query-complexity', type: 'complexity', name: 'query-complexity', description: '判断请求复杂度', threshold: 0.3, composerOperator: 'AND', composerConditions: ['embeddings:deep_analysis'], hard: ['design distributed system', 'implement consensus algorithm', 'optimize for scale'], easy: ['print hello world', 'loop through array', 'summarize this text'] },
          ],
        },
        context: {
          enabled: true,
          rules: [
            { id: 'low_token_count', type: 'context', name: 'low_token_count', description: 'Short requests (≤50 tokens) → cheap model', minTokens: '0', minTokenUnit: '', maxTokens: '50', maxTokenUnit: '' },
            { id: 'long_context', type: 'context', name: 'long_context', description: 'Long requests (≥8K tokens) → long-context model', minTokens: '8', minTokenUnit: 'K', maxTokens: '1024', maxTokenUnit: 'K' },
          ],
        },
      },
      decisions: [
        { id: 'math-domain', name: 'math-domain', description: '数学领域优先走数学模型', priority: 95, operator: 'AND', conditions: [{ type: 'domains', name: 'math' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-math', weight: 1, useReasoning: true, reasoningEffort: 'medium' }] },
        { id: 'code-debug', name: 'code-debug', description: '代码调试走代码模型', priority: 90, operator: 'AND', conditions: [{ type: 'embeddings', name: 'code_debug' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-cs', weight: 1, useReasoning: true, reasoningEffort: 'high' }] },
        { id: 'hard-route', name: 'hard-route', description: '复杂请求走强推理模型', priority: 50, operator: 'AND', conditions: [{ type: 'complexity', name: 'query-complexity', complexityLevel: 'hard' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-complex', weight: 1, useReasoning: true, reasoningEffort: 'high' }] },
        { id: 'greeting', name: 'greeting', description: '问候请求走轻量模型', priority: 10, operator: 'AND', conditions: [{ type: 'embeddings', name: 'casual_greeting' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-greeting', weight: 1, useReasoning: false, reasoningEffort: 'default' }] },
        { id: 'fallback', name: 'fallback', description: '兜底决策', priority: 0, operator: 'OR', conditions: [], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-fallback', weight: 1, useReasoning: false, reasoningEffort: 'default' }], fixed: true },
      ],
      todayCalls: 128430,
      availability: 99.96,
    },
    {
      id: 'prod-beijing-auto',
      workspaceId: 'ws-rd',
      workspaceName: 'auto-rd-workspace',
      clusterId: 'prod-beijing',
      clusterName: 'prod-beijing',
      externalModel: 'auto',
      status: 'not_ready',
      statusMessage: 'Domain 分类器 Deploying；Embedding 模型 Pending，路由暂未就绪。',
      strategyMode: 'basic',
      createdAt: '2026-05-28 09:10',
      updatedAt: '2026-06-09 18:12',
      services: { router: 'healthy', dashboard: 'healthy', classifiers: 'degraded' },
      basicPolicy: {
        type: 'time_window',
        timezone: 'Asia/Shanghai',
        timeRules: [
          { id: 'workday-peak', name: '工作时间高质量模型', enabled: true, startTime: '09:00', endTime: '18:00', days: ['mon', 'tue', 'wed', 'thu', 'fri'], targetModel: 'public/vsr-complex' },
          { id: 'night-cost', name: '夜间成本优先', enabled: true, startTime: '18:00', endTime: '09:00', days: ['mon', 'tue', 'wed', 'thu', 'fri', 'sat', 'sun'], targetModel: 'public/vsr-greeting' },
        ],
        lengthRules: [],
        customRules: [
          { id: 'vip-header', name: 'pro-tenant', expression: 'headers["x-tenant-tier"] == "pro"', targetModel: 'custom/code-sft-7b', enabled: true },
        ],
        fallbackModel: 'public/vsr-fallback',
      },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'Qwen/Qwen3-Embedding-0.6B', 'ready', { clusterId: 'prod-beijing', deployMode: 'offline', pvcId: 'pvc-beijing-maas' }),
          rules: [
            { id: 'math_query', type: 'embeddings', name: 'math_query', description: '数学问题语义匹配', threshold: 0.7, aggregation: 'mean', candidates: ['solve this equation', 'calculate the derivative', 'prove this theorem'] },
            { id: 'cs_query', type: 'embeddings', name: 'cs_query', description: '计算机科学问题', threshold: 0.7, aggregation: 'mean', candidates: ['explain this algorithm', 'debug this code', 'optimize database index'] },
          ],
        },
        domains: {
          classifier: classifier('domains', 'models/mmbert32k-intent-classifier-merged', 'deploying', { clusterId: 'prod-beijing', deployMode: 'online', pvcId: 'pvc-beijing-maas' }),
          rules: [
            { id: 'math', type: 'domains', name: 'math', description: '数学领域', mmluCategories: ['math'] },
          ],
        },
        complexity: {
          classifier: classifier('complexity', 'Qwen/Qwen3-Embedding-0.6B', 'pending', { clusterId: 'prod-beijing', deployMode: 'offline', pvcId: 'pvc-beijing-maas' }),
          rules: [],
        },
        context: {
          enabled: false,
          rules: [],
        },
      },
      decisions: [
        { id: 'math', name: 'math', description: '数学请求', priority: 90, operator: 'OR', conditions: [{ type: 'domains', name: 'math' }, { type: 'embeddings', name: 'math_query' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-math', weight: 1, useReasoning: true, reasoningEffort: 'medium' }] },
        { id: 'cs', name: 'cs', description: '代码与 CS 请求', priority: 80, operator: 'AND', conditions: [{ type: 'embeddings', name: 'cs_query' }], modelRefs: [{ source: 'custom', modelKey: 'custom/code-sft-7b', weight: 1, useReasoning: true, reasoningEffort: 'high' }] },
        { id: 'fallback', name: 'fallback', description: '兜底决策', priority: 0, operator: 'OR', conditions: [], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-fallback', weight: 1, useReasoning: false, reasoningEffort: 'default' }], fixed: true },
      ],
      todayCalls: 64280,
      availability: 99.81,
    },
    {
      id: 'staging-ai-lab-auto',
      workspaceId: 'ws-finance',
      workspaceName: 'finance-lab',
      clusterId: 'staging-ai-lab',
      clusterName: 'staging-ai-lab',
      externalModel: 'auto',
      status: 'disabled',
      strategyMode: 'basic',
      createdAt: '2026-06-01 11:00',
      updatedAt: '2026-06-08 16:45',
      services: { router: 'failed', dashboard: 'healthy', classifiers: 'pending' },
      basicPolicy: {
        type: 'context_length',
        timeRules: [],
        lengthRules: [
          { id: 'short-query', name: '短请求轻量模型', enabled: true, minTokens: '0', minTokenUnit: '', maxTokens: '50', maxTokenUnit: '', targetModel: 'public/vsr-greeting' },
          { id: 'long-context', name: '长上下文模型', enabled: true, minTokens: '8', minTokenUnit: 'K', maxTokens: '1024', maxTokenUnit: 'K', targetModel: 'public/vsr-complex' },
        ],
        customRules: [],
        fallbackModel: 'public/vsr-fallback',
      },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'models/mmbert-embed-32k-2d-matryoshka', 'pending', { clusterId: 'staging-ai-lab', deployMode: 'offline', pvcId: 'pvc-staging-maas' }),
          rules: [{ id: 'writing', type: 'embeddings', name: 'writing', description: '写作类请求', threshold: 0.72, aggregation: 'mean', candidates: ['write a product announcement', 'draft a cover letter', 'rewrite this paragraph'] }],
        },
        domains: {
          classifier: classifier('domains', 'models/mmbert32k-intent-classifier-merged', 'pending', { clusterId: 'staging-ai-lab', deployMode: 'offline', pvcId: 'pvc-staging-maas' }),
          rules: [],
        },
        complexity: {
          classifier: classifier('complexity', 'models/mmbert-embed-32k-2d-matryoshka', 'pending', { clusterId: 'staging-ai-lab', deployMode: 'online', pvcId: 'pvc-staging-maas' }),
          rules: [],
        },
        context: {
          enabled: false,
          rules: [],
        },
      },
      decisions: [
        { id: 'writing', name: 'writing', description: '写作请求', priority: 50, operator: 'AND', conditions: [{ type: 'embeddings', name: 'writing' }], modelRefs: [{ source: 'custom', modelKey: 'custom/zh-writer-14b', weight: 1, useReasoning: false, reasoningEffort: 'default' }] },
        { id: 'fallback', name: 'fallback', description: '兜底决策', priority: 0, operator: 'OR', conditions: [], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-fallback', weight: 1, useReasoning: false, reasoningEffort: 'default' }], fixed: true },
      ],
      todayCalls: 0,
      availability: 0,
    },
    {
      id: 'dev-guangzhou-auto',
      workspaceId: 'ws-rd',
      workspaceName: 'auto-rd-workspace',
      clusterId: 'dev-guangzhou',
      clusterName: 'dev-guangzhou',
      externalModel: 'auto',
      status: 'unknown',
      statusMessage: '路由健康状态尚未上报，无法确认 semantic-router / classifier 是否可用。',
      strategyMode: 'basic',
      createdAt: '2026-06-09 08:30',
      updatedAt: '2026-06-10 09:15',
      services: { router: 'unknown', dashboard: 'unknown', classifiers: 'unknown' },
      basicPolicy: {
        timeRules: [],
        lengthRules: [
          { id: 'short-query', name: '短请求', enabled: true, minTokens: '0', minTokenUnit: '', maxTokens: '50', maxTokenUnit: '', targetModel: 'public/vsr-greeting' },
        ],
        customRules: [],
        fallbackModel: 'public/vsr-fallback',
      },
      signalGroups: {
        embeddings: { rules: [] },
        domains: { rules: [] },
        complexity: { rules: [] },
        context: { enabled: false, rules: [] },
      },
      decisions: [
        { id: 'fallback', name: 'fallback', description: '兜底决策', priority: 0, operator: 'OR', conditions: [], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-fallback', weight: 1, useReasoning: false, reasoningEffort: 'default' }], fixed: true },
      ],
      todayCalls: 0,
      availability: 0,
    },
    {
      id: 'qa-hangzhou-auto',
      workspaceId: 'ws-platform',
      workspaceName: 'platform-default',
      clusterId: 'qa-hangzhou',
      clusterName: 'qa-hangzhou',
      externalModel: 'auto',
      status: 'error',
      statusMessage: 'semantic-router Pod CrashLoopBackOff：vsr classifier 加载 config.yaml 失败（invalid model reference: public/vsr-math）。',
      strategyMode: 'advanced',
      createdAt: '2026-06-07 14:20',
      updatedAt: '2026-06-10 11:42',
      services: { router: 'failed', dashboard: 'healthy', classifiers: 'failed' },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'models/mmbert-embed-32k-2d-matryoshka', 'failed', { clusterId: 'qa-hangzhou', deployMode: 'online', pvcId: 'pvc-shanghai-maas' }),
          rules: [{ id: 'qa_query', type: 'embeddings', name: 'qa_query', description: 'QA 测试请求', threshold: 0.7, aggregation: 'mean', candidates: ['test routing request'] }],
        },
        domains: { rules: [] },
        complexity: { rules: [] },
        context: { enabled: false, rules: [] },
      },
      decisions: [
        { id: 'fallback', name: 'fallback', description: '兜底决策', priority: 0, operator: 'OR', conditions: [], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-fallback', weight: 1, useReasoning: false, reasoningEffort: 'default' }], fixed: true },
      ],
      todayCalls: 128,
      availability: 62.4,
    },
  ];

  const RECORDS = [
    { time: '2026-06-10 15:21:03', routeId: 'prod-shanghai-auto', clusterName: 'prod-shanghai', prompt: 'Help me debug this async Python function', matchedSignals: ['embeddings:code_debug'], decisionName: 'code-debug', priority: 90, selectedModel: 'public/vsr-cs', reason: 'code_debug similarity 0.82 matched; decision code-debug P90 selected', latency: '820ms', status: 'success' },
    { time: '2026-06-10 15:19:48', routeId: 'prod-shanghai-auto', clusterName: 'prod-shanghai', prompt: 'Prove this theorem step by step', matchedSignals: ['domains:math', 'complexity:query-complexity'], decisionName: 'math-domain', priority: 95, selectedModel: 'public/vsr-math', reason: 'math-domain P95 outranks hard-route P50', latency: '1.4s', status: 'success' },
    { time: '2026-06-10 15:18:11', routeId: 'prod-beijing-auto', clusterName: 'prod-beijing', prompt: 'Optimize this SQL index', matchedSignals: ['embeddings:cs_query'], decisionName: 'cs', priority: 80, selectedModel: 'custom/code-sft-7b', reason: 'cs_query similarity 0.77 matched decision cs', latency: '1.1s', status: 'fallback' },
    { time: '2026-06-10 15:15:10', routeId: 'staging-ai-lab-auto', clusterName: 'staging-ai-lab', prompt: 'Rewrite this paragraph in a poetic style', matchedSignals: ['embeddings:writing'], decisionName: 'writing', priority: 50, selectedModel: 'custom/zh-writer-14b', reason: 'writing signal matched, route disabled in staging', latency: '—', status: 'failed' },
  ];

  function escapeHtml(value) {
    return String(value == null ? '' : value)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }
  function getQueryParam(name) {
    return new URLSearchParams(window.location.search).get(name);
  }
  function findRoute(id) {
    return ROUTES.find(route => route.id === id) || null;
  }
  function findCluster(id) {
    return CLUSTERS.find(cluster => cluster.id === id) || null;
  }
  function findWorkspace(id) {
    return WORKSPACES.find(workspace => workspace.id === id) || null;
  }
  function workspaceLabel(route) {
    if (!route) return '—';
    if (route.workspaceName) return route.workspaceName;
    const ws = findWorkspace(route.workspaceId);
    return ws ? ws.name : '—';
  }
  function formatNumber(n) {
    return new Intl.NumberFormat('zh-CN').format(n || 0);
  }
  function modelName(key) {
    const hit = MARKETPLACE_MODELS.concat(CUSTOM_MODELS).find(model => model.key === key);
    return hit ? hit.name : key;
  }
  function strategyModeMeta(mode) {
    return STRATEGY_MODE_META[mode || 'advanced'] || STRATEGY_MODE_META.advanced;
  }
  function weekdayText(days) {
    const list = days || [];
    if (list.length === 7) return '每天';
    if (list.join(',') === 'mon,tue,wed,thu,fri') return '工作日';
    if (list.join(',') === 'sat,sun') return '周末';
    return list.map(day => WEEKDAY_LABELS[day] || day).join('、') || '未选择';
  }
  function basicPolicyActiveRules(policy) {
    if (!policy) return [];
    const timeRules = policy.timeRules || policy.rules || [];
    const lengthRules = policy.lengthRules || [];
    const customRules = policy.customRules || [];
    return [...timeRules, ...lengthRules, ...customRules];
  }
  function basicLengthRuleSummary(rule) {
    if (!rule) return '—';
    const min = contextTokenLabel(rule.minTokens, rule.minTokenUnit || '');
    const max = contextTokenLabel(rule.maxTokens, rule.maxTokenUnit || '');
    return `${min} 至 ${max} Token`;
  }
  function basicPolicySummary(route) {
    const policy = route.basicPolicy || {};
    const timeCount = (policy.timeRules || policy.rules || []).length;
    const lengthCount = (policy.lengthRules || []).length;
    const customCount = (policy.customRules || []).length;
    const parts = [`时间段 ${timeCount}`, `长度 ${lengthCount}`];
    if (customCount) parts.push(`自定义 ${customCount}`);
    return parts.join(' / ');
  }
  function signalCounts(route) {
    return Object.keys(SIGNAL_META).reduce((acc, type) => {
      acc[type] = (((route.signalGroups || {})[type] || {}).rules || []).length;
      return acc;
    }, {});
  }
  function allSignals(route) {
    return Object.keys(SIGNAL_META).flatMap(type =>
      ((((route.signalGroups || {})[type] || {}).rules || []).map(rule => ({
        type,
        name: rule.name,
        label: `${type}:${rule.name}`,
      })))
    );
  }
  function classifierSummary(route) {
    const groups = route.signalGroups || {};
    const list = Object.keys(SIGNAL_META).map(type => (groups[type] || {}).classifier).filter(Boolean);
    const ready = list.filter(item => item.ready === 'ready').length;
    return { ready, total: list.length, list };
  }
  function serviceSummary(route) {
    const services = route.services || {};
    const list = Object.values(services);
    const healthy = list.filter(status => status === 'healthy').length;
    return { healthy, total: list.length };
  }
  function contextTokenLabel(value, unit) {
    const v = String(value ?? '').trim();
    if (!v) return '—';
    return unit ? `${v}${unit}` : v;
  }

  function signalRuleSummary(rule) {
    if (!rule) return '—';
    if (rule.type === 'embeddings') return `阈值 ${Math.round(rule.threshold * 100)}%，${rule.candidates.length} 条候选`;
    if (rule.type === 'domains') return `${(rule.mmluCategories || []).length} 个领域类目`;
    if (rule.type === 'complexity') return `阈值 ${rule.threshold}，困难 ${rule.hard.length} / 简单 ${rule.easy.length}`;
    if (rule.type === 'context') {
      const min = rule.minTokenUnit !== undefined
        ? contextTokenLabel(rule.minTokens, rule.minTokenUnit)
        : (rule.minTokens || '0');
      const max = rule.maxTokenUnit !== undefined
        ? contextTokenLabel(rule.maxTokens, rule.maxTokenUnit)
        : (rule.maxTokens || '—');
      return `${min} 至 ${max} Token`;
    }
    return '—';
  }
  function conditionText(decision) {
    if (!decision.conditions || !decision.conditions.length) return 'fallback';
    return decision.conditions.map(item => `${item.type}:${item.name}`).join(` ${decision.operator} `);
  }
  function modelRefText(ref) {
    if (!ref) return '—';
    const reasoning = ref.useReasoning ? ` · reasoning ${ref.reasoningEffort || 'default'}` : '';
    return `${modelName(ref.modelKey)} ×${ref.weight}${reasoning}`;
  }

  function routeStatusMeta(route) {
    return STATUS_BADGE[route?.status] || STATUS_BADGE.unknown;
  }
  function routeStatusDiagnosable(status) {
    return ['unknown', 'not_ready', 'error'].includes(status);
  }
  function mmluLabel(key) {
    const item = MMLU_CATEGORIES.find(cat => cat.key === key);
    return item ? item.label : key;
  }

  const API = {
    WORKSPACES, CLUSTERS, ROUTES, RECORDS,
    SIGNAL_META, SIGNAL_FIELD_HELP, MMLU_CATEGORIES, EMBEDDING_MODELS, CLASSIFIER_MODELS,
    MARKETPLACE_MODELS, CUSTOM_MODELS, STATUS_BADGE, READY_BADGE, RECORD_STATUS,
    SOURCE_LABEL, REASONING_EFFORT, STRATEGY_MODE_META, BASIC_POLICY_TYPES, WEEKDAY_LABELS,
    OFFLINE_MODEL_DOWNLOAD_URL, PVC_VOLUMES,
    escapeHtml, getQueryParam, findRoute, findCluster, findWorkspace, workspaceLabel, formatNumber, modelName, mmluLabel,
    pvcVolumesForCluster, pvcLabel, classifierModelPath, defaultPvcId, migrateClassifier,
    signalCounts, allSignals, classifierSummary, serviceSummary, signalRuleSummary,
    conditionText, modelRefText, strategyModeMeta, weekdayText,
    routeStatusMeta, routeStatusDiagnosable,
    basicPolicyActiveRules, basicLengthRuleSummary, basicPolicySummary,
  };
  window.HydraAIGatewayV1 = API;
})();

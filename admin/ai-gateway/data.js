/* =========================================================
 * admin/ai-gateway/data.js —— 智能路由 v2 备份 mock（独立，与 v1 无联动）
 * 暴露为 window.HydraAIGatewayV2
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
  ];

  const SIGNAL_META = {
    embeddings: {
      type: 'embeddings',
      title: 'Embeddings',
      icon: 'fa-solid fa-vector-square',
      desc: '语义相似度信号。字段参考 Add Signal：name、description、threshold、aggregation method、candidates。',
    },
    domains: {
      type: 'domains',
      title: 'Domains',
      icon: 'fa-solid fa-graduation-cap',
      desc: 'MMLU 领域分类信号。字段参考 Add Signal：name、description、MMLU categories。',
    },
    complexity: {
      type: 'complexity',
      title: 'Complexity',
      icon: 'fa-solid fa-layer-group',
      desc: '复杂度信号。字段参考 Add Signal：threshold、composer conditions、hard/easy candidates。',
    },
  };

  const MMLU_CATEGORIES = [
    'abstract_algebra', 'college_mathematics', 'computer_science',
    'professional_law', 'economics', 'business_ethics', 'medicine',
    'physics', 'chemistry', 'biology', 'history', 'philosophy',
  ];

  const CLASSIFIER_MODELS = {
    embeddings: [
      { key: 'text-embedding-3-small', name: 'text-embedding-3-small', source: 'marketplace' },
      { key: 'bge-m3', name: 'BGE-M3', source: 'marketplace' },
      { key: 'custom/embedding-router-ft', name: 'embedding-router-ft（自定义）', source: 'custom' },
    ],
    domains: [
      { key: 'models/mmbert32k-intent-classifier-merged', name: 'mmbert32k-intent-classifier-merged', source: 'marketplace' },
      { key: 'custom/domain-router-14cat', name: 'domain-router-14cat（自定义）', source: 'custom' },
    ],
    complexity: [
      { key: 'models/query-complexity-classifier', name: 'query-complexity-classifier', source: 'marketplace' },
      { key: 'custom/complexity-router-ft', name: 'complexity-router-ft（自定义）', source: 'custom' },
    ],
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
    enabled: { cls: 'bg-green-100 text-green-700', label: '启用' },
    preview: { cls: 'bg-blue-100 text-blue-700', label: '预览' },
    disabled: { cls: 'bg-gray-100 text-gray-500', label: '停用' },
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

  const SOURCE_LABEL = { marketplace: '广场模型', custom: '租户自定义模型' };
  const REASONING_EFFORT = ['default', 'low', 'medium', 'high'];

  function classifier(type, modelKey, ready, prepareMode, extra) {
    const model = (CLASSIFIER_MODELS[type] || []).find(item => item.key === modelKey) || {};
    return {
      type,
      modelKey,
      modelName: model.name || modelKey,
      source: model.source || 'marketplace',
      ready,
      prepareMode,
      pvcPath: extra && extra.pvcPath || '',
      deployMode: extra && extra.deployMode || 'online',
      downloadUrl: extra && extra.downloadUrl || '',
    };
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
      createdAt: '2026-05-12 10:20',
      updatedAt: '2026-06-10 14:30',
      services: { router: 'healthy', dashboard: 'healthy', classifiers: 'healthy' },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'text-embedding-3-small', 'ready', 'pvc', { pvcPath: 'pvc://prod-shanghai/router/text-embedding-3-small' }),
          rules: [
            { id: 'code_debug', type: 'embeddings', name: 'code_debug', description: '代码调试与工程问题', threshold: 0.7, aggregation: 'mean', candidates: ['My code is not working, help me debug it', 'Why does this SQL query scan the whole table?', 'Refactor this Go function to use generics'] },
            { id: 'deep_analysis', type: 'embeddings', name: 'deep_analysis', description: '需要深度分析的复杂问题', threshold: 0.75, aggregation: 'mean', candidates: ['Analyze the tradeoffs of this architecture', 'Compare multiple technical approaches in detail'] },
            { id: 'casual_greeting', type: 'embeddings', name: 'casual_greeting', description: '寒暄问候', threshold: 0.85, aggregation: 'mean', candidates: ['hello', 'hi there', 'how are you'] },
          ],
        },
        domains: {
          classifier: classifier('domains', 'models/mmbert32k-intent-classifier-merged', 'ready', 'pvc', { pvcPath: 'pvc://prod-shanghai/router/mmbert32k' }),
          rules: [
            { id: 'math', type: 'domains', name: 'math', description: '数学领域', mmluCategories: ['abstract_algebra', 'college_mathematics'] },
            { id: 'law', type: 'domains', name: 'law', description: '法律领域', mmluCategories: ['professional_law'] },
            { id: 'economics', type: 'domains', name: 'economics', description: '经济学领域', mmluCategories: ['economics'] },
          ],
        },
        complexity: {
          classifier: classifier('complexity', 'models/query-complexity-classifier', 'ready', 'deploy', { deployMode: 'online' }),
          rules: [
            { id: 'query-complexity', type: 'complexity', name: 'query-complexity', description: '判断请求复杂度', threshold: 0.3, composerOperator: 'AND', composerConditions: ['embeddings:deep_analysis'], hard: ['design distributed system', 'implement consensus algorithm', 'optimize for scale'], easy: ['print hello world', 'loop through array', 'summarize this text'] },
          ],
        },
      },
      decisions: [
        { id: 'math-domain', name: 'math-domain', description: '数学领域优先走数学模型', priority: 95, operator: 'AND', conditions: [{ type: 'domains', name: 'math' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-math', weight: 1, useReasoning: true, reasoningEffort: 'medium' }] },
        { id: 'code-debug', name: 'code-debug', description: '代码调试走代码模型', priority: 90, operator: 'AND', conditions: [{ type: 'embeddings', name: 'code_debug' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-cs', weight: 1, useReasoning: true, reasoningEffort: 'high' }] },
        { id: 'hard-route', name: 'hard-route', description: '复杂请求走强推理模型', priority: 50, operator: 'AND', conditions: [{ type: 'complexity', name: 'query-complexity' }], modelRefs: [{ source: 'marketplace', modelKey: 'public/vsr-complex', weight: 1, useReasoning: true, reasoningEffort: 'high' }] },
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
      status: 'preview',
      createdAt: '2026-05-28 09:10',
      updatedAt: '2026-06-09 18:12',
      services: { router: 'healthy', dashboard: 'healthy', classifiers: 'degraded' },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'bge-m3', 'ready', 'deploy', { deployMode: 'offline', downloadUrl: 's3://models/bge-m3' }),
          rules: [
            { id: 'math_query', type: 'embeddings', name: 'math_query', description: '数学问题语义匹配', threshold: 0.7, aggregation: 'mean', candidates: ['solve this equation', 'calculate the derivative', 'prove this theorem'] },
            { id: 'cs_query', type: 'embeddings', name: 'cs_query', description: '计算机科学问题', threshold: 0.7, aggregation: 'mean', candidates: ['explain this algorithm', 'debug this code', 'optimize database index'] },
          ],
        },
        domains: {
          classifier: classifier('domains', 'models/mmbert32k-intent-classifier-merged', 'deploying', 'deploy', { deployMode: 'online' }),
          rules: [
            { id: 'math', type: 'domains', name: 'math', description: '数学领域', mmluCategories: ['college_mathematics'] },
          ],
        },
        complexity: {
          classifier: classifier('complexity', 'custom/complexity-router-ft', 'pending', 'pvc', { pvcPath: '' }),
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
      createdAt: '2026-06-01 11:00',
      updatedAt: '2026-06-08 16:45',
      services: { router: 'failed', dashboard: 'healthy', classifiers: 'pending' },
      signalGroups: {
        embeddings: {
          classifier: classifier('embeddings', 'custom/embedding-router-ft', 'pending', 'pvc', { pvcPath: '' }),
          rules: [{ id: 'writing', type: 'embeddings', name: 'writing', description: '写作类请求', threshold: 0.72, aggregation: 'mean', candidates: ['write a product announcement', 'draft a cover letter', 'rewrite this paragraph'] }],
        },
        domains: {
          classifier: classifier('domains', 'custom/domain-router-14cat', 'pending', 'pvc', { pvcPath: '' }),
          rules: [],
        },
        complexity: {
          classifier: classifier('complexity', 'models/query-complexity-classifier', 'pending', 'deploy', { deployMode: 'online' }),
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
  function signalRuleSummary(rule) {
    if (!rule) return '—';
    if (rule.type === 'embeddings') return `Threshold ${Math.round(rule.threshold * 100)}%, ${rule.candidates.length} candidates`;
    if (rule.type === 'domains') return `${rule.mmluCategories.length} MMLU categories`;
    if (rule.type === 'complexity') return `Threshold ${rule.threshold}, ${rule.hard.length} hard / ${rule.easy.length} easy`;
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

  const API = {
    WORKSPACES, CLUSTERS, ROUTES, RECORDS,
    SIGNAL_META, MMLU_CATEGORIES, CLASSIFIER_MODELS,
    MARKETPLACE_MODELS, CUSTOM_MODELS, STATUS_BADGE, READY_BADGE, RECORD_STATUS,
    SOURCE_LABEL, REASONING_EFFORT,
    escapeHtml, getQueryParam, findRoute, findCluster, findWorkspace, workspaceLabel, formatNumber, modelName,
    signalCounts, allSignals, classifierSummary, serviceSummary, signalRuleSummary,
    conditionText, modelRefText,
  };
  window.HydraAIGatewayV2 = API;
})();

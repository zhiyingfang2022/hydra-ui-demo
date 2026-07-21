/**
 * 模型广场 v2 mock 数据
 * 字段规范见 docs/PRD-模型广场v2.md
 */
(function () {

  var MODEL_TYPES = [
    { id: 'text', name: '文本生成' },
    { id: 'image-gen', name: '图片生成' },
    { id: 'image-understanding', name: '图像理解' },
    { id: 'video', name: '视频生成' },
    { id: 'embedding', name: '文本向量化' },
    { id: 'rerank', name: '重排序' }
  ];

  var CONTEXT_LENGTHS = [
    { id: '256k-1m', name: '256K-1M' },
    { id: '128k-256k', name: '128K-256K' },
    { id: '32k-128k', name: '32K-128K' },
    { id: '0-32k', name: '0-32K' }
  ];

  var FEATURES = [
    { id: 'experience', name: '支持体验' },
    { id: 'finetune', name: '支持微调' },
    { id: 'deploy', name: '支持部署' }
  ];

  var CAPABILITIES = [
    { id: 'function-call', name: 'Function Call' },
    { id: 'deep-thinking', name: '深度思考' }
  ];

  var FEATURE_LABELS = {
    experience: '体验',
    finetune: '微调',
    deploy: '部署'
  };

  var CONTEXT_LABELS = {
    '256k-1m': '256K-1M',
    '128k-256k': '128K-256K',
    '32k-128k': '32K-128K',
    '0-32k': '0-32K'
  };

  var TYPE_LABELS = {};
  MODEL_TYPES.forEach(function (t) { TYPE_LABELS[t.id] = t.name; });

  var CAP_LABELS = {};
  CAPABILITIES.forEach(function (c) { CAP_LABELS[c.id] = c.name; });

  var MODELS_V2 = [
    {
      id: 'glm-5.2',
      name: 'GLM-5.2',
      series: 'GLM',
      badge: 'hot',
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '开源 SOTA 编码与长程任务能力，减少复杂任务中的上下文漂移。',
      shortDesc: '长程任务能力显著提升',
      featuredReason: '开源 SOTA 的编码与长程任务能力，显著减少复杂任务中的上下文漂移与目标遗忘。',
      provider: '智谱 AI',
      providerId: 'zhipu',
      updatedAt: '2026-06-17',
      logo: '/assets/repositories/glm-logo.png',
      featured: true,
      category: 'text',
      defaultRank: 10
    },
    {
      id: 'deepseek-v4-pro',
      name: 'DeepSeek-V4-Pro',
      series: 'DeepSeek',
      badge: 'hot',
      modelType: 'text',
      contextLength: '256k-1m',
      capabilities: ['function-call', 'deep-thinking'],
      features: ['experience', 'deploy'],
      description: '超万亿参数 MoE，1M 超长上下文，支持深度思考模式。',
      shortDesc: '支持思考模式，适配高复杂度专业任务',
      featuredReason: '超万亿参数 MoE 架构，1M 超长上下文，支持深度思考模式，适配高复杂度专业任务。',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      featured: true,
      category: 'text',
      defaultRank: 20
    },
    {
      id: 'minimax-m3',
      name: 'MiniMax-M3',
      series: 'MiniMax',
      badge: 'hot',
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '第三代旗舰模型，多轮对话、长文本与复杂推理显著提升。',
      shortDesc: '第三代旗舰模型，多轮对话与推理能力大幅提升',
      featuredReason: '第三代旗舰大模型，多轮对话、长文本理解、代码生成和复杂推理方面均有显著提升。',
      provider: '稀宇科技',
      providerId: 'minimax',
      updatedAt: '2026-07-15',
      logo: 'https://public-resources.d.run/models/logos/minimax-logo.webp',
      featured: true,
      category: 'text',
      defaultRank: 30
    },
    {
      id: 'kimi-k2.7-code',
      name: 'Kimi-K2.7-Code',
      series: 'Kimi',
      badge: 'hot',
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call'],
      features: ['experience', 'deploy'],
      description: '代码专用大模型，支持超长代码上下文与跨文件推理。',
      shortDesc: '专注代码生成与审查的编程专家',
      featuredReason: '代码专用大模型，专注代码生成、补全、审查，支持超长代码上下文理解与跨文件推理。',
      provider: '月之暗面',
      providerId: 'moonshot',
      updatedAt: '2026-07-15',
      logo: 'https://public-resources.d.run/models/logos/kimi-model-logo.svg',
      featured: true,
      category: 'text',
      defaultRank: 40
    },
    {
      id: 'qwen3.7-plus',
      name: 'Qwen3.7-Plus',
      series: 'Qwen',
      badge: 'hot',
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call', 'deep-thinking'],
      features: ['experience', 'finetune', 'deploy'],
      description: '通义最新旗舰，推理、代码与多语言理解全面升级。',
      shortDesc: '最新旗舰模型，推理与代码能力全面升级',
      featuredReason: '通义千问最新旗舰，推理、代码、数学和多语言理解全面超越前代，支持深度思考与 Agent 场景。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-12',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 50
    },
    {
      id: 'kimi-k2.6',
      name: 'Kimi-K2.6',
      series: 'Kimi',
      badge: 'hot',
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call'],
      features: ['experience', 'deploy'],
      description: '通用 Agent、代码与视觉理解全面提升的旗舰模型。',
      shortDesc: '更强、更稳的长程代码编写能力',
      provider: '月之暗面',
      providerId: 'moonshot',
      updatedAt: '2026-04-21',
      logo: 'https://public-resources.d.run/models/logos/kimi-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 60
    },
    {
      id: 'glm-5.1',
      name: 'GLM-5.1',
      series: 'GLM',
      badge: null,
      modelType: 'text',
      contextLength: '128k-256k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '旗舰级代码模型，专为长程 Coding 与工程交付设计。',
      shortDesc: '代码能力重磅升级，长程任务性能跃升',
      provider: '智谱 AI',
      providerId: 'zhipu',
      updatedAt: '2026-04-08',
      logo: '/assets/repositories/glm-logo.png',
      featured: false,
      category: 'text',
      defaultRank: 70
    },
    {
      id: 'deepseek-v4-flash',
      name: 'DeepSeek-V4-Flash',
      series: 'DeepSeek',
      badge: null,
      modelType: 'text',
      contextLength: '256k-1m',
      capabilities: ['function-call'],
      features: ['experience', 'deploy'],
      description: '1M 上下文轻量高效版本，推理更快、成本更低。',
      shortDesc: '低耗高效，是开发者与企业普惠首选',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 80
    },
    {
      id: 'qwen3-32b',
      name: 'Qwen3-32B',
      series: 'Qwen',
      badge: null,
      modelType: 'text',
      contextLength: '32k-128k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '320 亿参数，中英文理解、推理与代码能力均衡。',
      shortDesc: '320亿参数，中英文理解与推理能力突出',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-08',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 90
    },
    {
      id: 'deepseek-r1-0528',
      name: 'DeepSeek-R1-0528',
      series: 'DeepSeek',
      badge: null,
      modelType: 'text',
      contextLength: '32k-128k',
      capabilities: ['function-call', 'deep-thinking'],
      features: ['experience', 'deploy'],
      description: '强化学习驱动的推理模型，擅长数学与代码推理。',
      shortDesc: '强化学习驱动的推理专家',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 100
    },
    {
      id: 'minimax-2.7',
      name: 'MiniMax-2.7',
      series: 'MiniMax',
      badge: null,
      modelType: 'text',
      contextLength: '32k-128k',
      capabilities: [],
      features: ['experience', 'deploy'],
      description: '面向复杂智能体、软件工程与多轮任务执行。',
      shortDesc: '面向复杂智能体与软件工程',
      provider: '稀宇科技',
      providerId: 'minimax',
      updatedAt: '2026-07-08',
      logo: 'https://public-resources.d.run/models/logos/minimax-logo.webp',
      featured: false,
      category: 'text',
      defaultRank: 110
    },
    {
      id: 'qwen2.5-coder-32b',
      name: 'Qwen2.5-Coder-32B',
      series: 'Qwen',
      badge: null,
      modelType: 'text',
      contextLength: '32k-128k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '专为代码生成与理解优化的指令模型。',
      shortDesc: '专为代码生成和理解优化',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-07',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 120
    },
    {
      id: 'qwen-image',
      name: 'Qwen-Image',
      series: 'Qwen',
      badge: null,
      modelType: 'image-gen',
      contextLength: '0-32k',
      capabilities: [],
      features: ['experience', 'deploy'],
      description: '文生图风格多样，细节表现强。',
      shortDesc: '文生图风格多样细节表现强',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-01',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      featured: false,
      category: 'image-gen',
      defaultRank: 130
    },
    {
      id: 'qwen-image-edit',
      name: 'Qwen-Image-Edit',
      series: 'Qwen',
      badge: null,
      modelType: 'image-gen',
      contextLength: '0-32k',
      capabilities: [],
      features: ['experience'],
      description: '图像编辑与内容精细修改，适合创意工作流。',
      shortDesc: '图像编辑与内容精细修改',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-01',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      featured: false,
      category: 'image-gen',
      defaultRank: 140
    },
    {
      id: 'llama-3.2-11b-vision',
      name: 'Llama-3.2-11B-Vision',
      series: 'Llama',
      badge: null,
      modelType: 'image-understanding',
      contextLength: '32k-128k',
      capabilities: ['function-call'],
      features: ['experience', 'finetune', 'deploy'],
      description: '11B 视觉指令模型，适用于多模态理解任务。',
      shortDesc: '结合视觉和语言的多模态模型',
      provider: 'Meta',
      providerId: 'meta',
      updatedAt: '2026-07-07',
      logo: 'https://public-resources.d.run/models/logos/llama-model-logo.svg',
      featured: false,
      category: 'image-understanding',
      defaultRank: 150
    },
    {
      id: 'phi-4',
      name: 'Phi-4',
      series: 'Phi',
      badge: 'deprecated',
      modelType: 'text',
      contextLength: '0-32k',
      capabilities: [],
      features: ['experience'],
      description: '14B 小参数模型，计划逐步下线，建议迁移至新一代模型。',
      shortDesc: '14B 小参数模型，即将下线',
      provider: '微软',
      providerId: 'microsoft',
      updatedAt: '2026-07-07',
      logo: 'https://public-resources.d.run/models/logos/phi-model-logo.svg',
      featured: false,
      category: 'text',
      defaultRank: 900
    }
  ];

  function getProviders() {
    var map = {};
    MODELS_V2.forEach(function (m) {
      if (!map[m.providerId]) {
        map[m.providerId] = { id: m.providerId, name: m.provider };
      }
    });
    return Object.keys(map).map(function (k) { return map[k]; })
      .sort(function (a, b) { return a.name.localeCompare(b.name, 'zh-CN'); });
  }

  function matchKeyword(m, keyword) {
    if (!keyword) return true;
    var kw = keyword.toLowerCase();
    var hay = [
      m.name,
      m.series,
      m.provider,
      m.description,
      m.shortDesc || '',
      TYPE_LABELS[m.modelType] || '',
      (m.capabilities || []).map(function (c) { return CAP_LABELS[c] || c; }).join(' ')
    ].join(' ').toLowerCase();
    return hay.indexOf(kw) >= 0;
  }

  function matchFilters(m, filters, skipGroup) {
    var f = filters || {};
    if (skipGroup !== 'modelTypes' && f.modelTypes && f.modelTypes.length) {
      if (f.modelTypes.indexOf(m.modelType) < 0) return false;
    }
    if (skipGroup !== 'providers' && f.providers && f.providers.length) {
      if (f.providers.indexOf(m.providerId) < 0) return false;
    }
    if (skipGroup !== 'contextLengths' && f.contextLengths && f.contextLengths.length) {
      if (f.contextLengths.indexOf(m.contextLength) < 0) return false;
    }
    if (skipGroup !== 'features' && f.features && f.features.length) {
      var hitFeature = f.features.some(function (id) {
        return (m.features || []).indexOf(id) >= 0;
      });
      if (!hitFeature) return false;
    }
    if (skipGroup !== 'capabilities' && f.capabilities && f.capabilities.length) {
      var hitCap = f.capabilities.some(function (id) {
        return (m.capabilities || []).indexOf(id) >= 0;
      });
      if (!hitCap) return false;
    }
    if (!matchKeyword(m, f.keyword)) return false;
    return true;
  }

  function filterModels(filters) {
    return MODELS_V2.filter(function (m) { return matchFilters(m, filters); });
  }

  function sortModels(models, sortBy) {
    var list = models.slice();
    if (sortBy === 'updatedAt') {
      list.sort(function (a, b) {
        if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
      });
      return list;
    }
    if (sortBy === 'name') {
      list.sort(function (a, b) {
        return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
      });
      return list;
    }
    // 默认：热门优先，即将下线最后，其余按 defaultRank / 更新时间
    list.sort(function (a, b) {
      var aDep = a.badge === 'deprecated' ? 1 : 0;
      var bDep = b.badge === 'deprecated' ? 1 : 0;
      if (aDep !== bDep) return aDep - bDep;
      var aHot = a.badge === 'hot' ? 0 : 1;
      var bHot = b.badge === 'hot' ? 0 : 1;
      if (aHot !== bHot) return aHot - bHot;
      if ((a.defaultRank || 999) !== (b.defaultRank || 999)) {
        return (a.defaultRank || 999) - (b.defaultRank || 999);
      }
      if (a.updatedAt !== b.updatedAt) return a.updatedAt < b.updatedAt ? 1 : -1;
      return a.name.localeCompare(b.name, 'en', { sensitivity: 'base' });
    });
    return list;
  }

  function getFilterCounts(filters) {
    function countOption(group, itemId, matcher) {
      var other = Object.assign({}, filters);
      other[group] = [];
      return MODELS_V2.filter(function (m) {
        return matchFilters(m, other, group) && matcher(m, itemId);
      }).length;
    }

    return {
      modelTypes: MODEL_TYPES.reduce(function (acc, t) {
        acc[t.id] = countOption('modelTypes', t.id, function (m, id) { return m.modelType === id; });
        return acc;
      }, {}),
      providers: getProviders().reduce(function (acc, p) {
        acc[p.id] = countOption('providers', p.id, function (m, id) { return m.providerId === id; });
        return acc;
      }, {}),
      contextLengths: CONTEXT_LENGTHS.reduce(function (acc, c) {
        acc[c.id] = countOption('contextLengths', c.id, function (m, id) { return m.contextLength === id; });
        return acc;
      }, {}),
      features: FEATURES.reduce(function (acc, f) {
        acc[f.id] = countOption('features', f.id, function (m, id) {
          return (m.features || []).indexOf(id) >= 0;
        });
        return acc;
      }, {}),
      capabilities: CAPABILITIES.reduce(function (acc, c) {
        acc[c.id] = countOption('capabilities', c.id, function (m, id) {
          return (m.capabilities || []).indexOf(id) >= 0;
        });
        return acc;
      }, {})
    };
  }

  function getDisplayBadge(m) {
    if (m.badge === 'deprecated') return 'deprecated';
    if (m.badge === 'hot') return 'hot';
    return null;
  }

  function formatUpdatedAt(dateStr) {
    return dateStr + ' 更新';
  }

  window.HydraRepositoriesV2 = {
    MODEL_TYPES: MODEL_TYPES,
    CONTEXT_LENGTHS: CONTEXT_LENGTHS,
    FEATURES: FEATURES,
    CAPABILITIES: CAPABILITIES,
    FEATURE_LABELS: FEATURE_LABELS,
    CONTEXT_LABELS: CONTEXT_LABELS,
    TYPE_LABELS: TYPE_LABELS,
    CAP_LABELS: CAP_LABELS,
    MODELS: MODELS_V2,
    getProviders: getProviders,
    getFeaturedModels: function () {
      return MODELS_V2.filter(function (m) {
        return m.featured && m.badge !== 'deprecated';
      }).sort(function (a, b) {
        return (a.defaultRank || 999) - (b.defaultRank || 999);
      });
    },
    getModelsByCategory: function (cat) {
      return MODELS_V2.filter(function (m) { return m.category === cat; });
    },
    filterModels: filterModels,
    sortModels: sortModels,
    getFilterCounts: getFilterCounts,
    getDisplayBadge: getDisplayBadge,
    formatUpdatedAt: formatUpdatedAt
  };
})();

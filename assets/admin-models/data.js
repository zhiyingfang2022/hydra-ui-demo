/**
 * 模型广场管理 mock 数据
 * 字段贴近 hydra-ui AdminModelsList / AdminModelsCreate
 */
(function () {
  const MODEL_FEATURES = {
    TEXT_GENERATION: { label: '文本生成', color: 'bg-blue-100 text-blue-700' },
    TEXT_TO_IMAGE: { label: '图片生成', color: 'bg-cyan-100 text-cyan-700' },
    IMAGE_TO_TEXT: { label: '图片理解', color: 'bg-cyan-100 text-cyan-700' },
    IMAGE_TO_IMAGE: { label: '图片处理', color: 'bg-cyan-100 text-cyan-700' },
    TEXT_TO_VIDEO: { label: '视频生成', color: 'bg-orange-100 text-orange-700' },
    VIDEO_TO_TEXT: { label: '视频理解', color: 'bg-orange-100 text-orange-700' },
    AUDIO_TO_TEXT: { label: '语音识别', color: 'bg-pink-100 text-pink-700' },
    AUDIO_TO_AUDIO: { label: '语音合成', color: 'bg-pink-100 text-pink-700' },
    EMBEDDING: { label: '向量模型', color: 'bg-purple-100 text-purple-700' },
    RERANK_MODEL: { label: '重排模型', color: 'bg-violet-100 text-violet-700' },
    TOOLS: { label: '函数调用', color: 'bg-amber-100 text-amber-700' },
  };

  const CONTEXT_LENGTHS = [
    { id: '256k-1m', label: '256K-1M' },
    { id: '128k-256k', label: '128K-256K' },
    { id: '32k-128k', label: '32K-128K' },
    { id: '0-32k', label: '0-32K' },
  ];

  const PROVIDERS = [
    { providerId: 'tongyi', providerName: { zhCn: '通义千问', enUs: 'Qwen' }, providerLogo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'deepseek', providerName: { zhCn: '深度求索', enUs: 'DeepSeek' }, providerLogo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'minimax', providerName: { zhCn: '稀宇科技', enUs: 'MinMax' }, providerLogo: '', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'moonshot', providerName: { zhCn: '月之暗面', enUs: 'Moonshot' }, providerLogo: '', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'zhipu', providerName: { zhCn: '智谱AI', enUs: 'Zhipu AI' }, providerLogo: 'https://public-resources.d.run/models/logos/glm-model-logo.png', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'baichuan', providerName: { zhCn: '百川智能', enUs: 'Baichuan' }, providerLogo: '', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'meta', providerName: { zhCn: 'Meta', enUs: 'Meta' }, providerLogo: '', creationTimestamp: '2025-07-03 14:50:00' },
    { providerId: 'daocloud', providerName: { zhCn: 'DaoCloud', enUs: 'DaoCloud' }, providerLogo: '', creationTimestamp: '2025-07-03 14:50:00' },
  ];

  const MODELS = [
    {
      modelId: 'baize-qwen3-06b',
      modelName: 'baize-qwen3-06b',
      hidden: false,
      modelSupportFeature: ['TEXT_GENERATION'],
      modelSize: '0.6B',
      contextLength: '32k-128k',
      providerId: 'tongyi',
      providerName: { zhCn: '通义千问', enUs: 'Qwen' },
      modelDescription: { zhCn: 'baize推理流程demo', enUs: 'Baize inference demo' },
      modelAvatar: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      creationTimestamp: '2026-03-19 11:19:08',
    },
    {
      modelId: 'mock-text-to-audio',
      modelName: 'mock-text-to-audio',
      hidden: false,
      modelSupportFeature: ['AUDIO_TO_TEXT', 'AUDIO_TO_AUDIO'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '语音识别与合成联调模型', enUs: 'ASR + TTS mock model' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:17:48',
    },
    {
      modelId: 'mock-rerank',
      modelName: 'mock-rerank',
      hidden: false,
      modelSupportFeature: ['RERANK_MODEL'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '重排模型联调样例', enUs: 'Rerank mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:17:20',
    },
    {
      modelId: 'mock-embedding',
      modelName: 'mock-embedding',
      hidden: false,
      modelSupportFeature: ['EMBEDDING'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '向量模型联调样例', enUs: 'Embedding mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:16:52',
    },
    {
      modelId: 'mock-text-to-image',
      modelName: 'mock-text-to-image',
      hidden: false,
      modelSupportFeature: ['TEXT_TO_IMAGE'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '图片生成联调样例', enUs: 'Text-to-image mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:16:20',
    },
    {
      modelId: 'mock-image-to-text',
      modelName: 'mock-image-to-text',
      hidden: false,
      modelSupportFeature: ['IMAGE_TO_TEXT'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '图片理解联调样例', enUs: 'Image-to-text mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:15:49',
    },
    {
      modelId: 'mock-image-to-image',
      modelName: 'mock-image-to-image',
      hidden: false,
      modelSupportFeature: ['IMAGE_TO_IMAGE'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '图片处理联调样例', enUs: 'Image-to-image mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:15:20',
    },
    {
      modelId: 'mock-text-to-video',
      modelName: 'mock-text-to-video',
      hidden: false,
      modelSupportFeature: ['TEXT_TO_VIDEO'],
      modelSize: '',
      contextLength: '0-32k',
      providerId: '',
      providerName: null,
      modelDescription: { zhCn: '视频生成联调样例', enUs: 'Text-to-video mock' },
      modelAvatar: '',
      creationTimestamp: '2026-03-19 11:14:49',
    },
    {
      modelId: 'deepseek-v4-pro',
      modelName: 'DeepSeek-V4-Pro',
      hidden: false,
      modelSupportFeature: ['TEXT_GENERATION', 'TOOLS'],
      modelSize: '671B',
      contextLength: '256k-1m',
      providerId: 'deepseek',
      providerName: { zhCn: '深度求索', enUs: 'DeepSeek' },
      modelDescription: {
        zhCn: 'DeepSeek V4 Pro 旗舰大语言模型，面向高强度推理与代码生成。',
        enUs: 'DeepSeek V4 Pro flagship LLM for reasoning and coding.',
      },
      modelAvatar: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      creationTimestamp: '2026-07-10 09:30:00',
    },
    {
      modelId: 'glm-5-2',
      modelName: 'GLM 5.2',
      hidden: true,
      modelSupportFeature: ['TEXT_GENERATION'],
      modelSize: '',
      contextLength: '128k-256k',
      providerId: 'zhipu',
      providerName: { zhCn: '智谱AI', enUs: 'Zhipu AI' },
      modelDescription: {
        zhCn: 'GLM 5.2 面向长任务与智能体协作，待运营确认后上线。',
        enUs: 'GLM 5.2 for long-horizon agent tasks (draft offline).',
      },
      modelAvatar: 'https://public-resources.d.run/models/logos/glm-model-logo.png',
      creationTimestamp: '2026-07-12 14:22:11',
    },
    {
      modelId: 'qwen3-32b',
      modelName: 'Qwen3 32B',
      hidden: false,
      modelSupportFeature: ['TEXT_GENERATION'],
      modelSize: '32B',
      contextLength: '128k-256k',
      providerId: 'tongyi',
      providerName: { zhCn: '通义千问', enUs: 'Qwen' },
      modelDescription: {
        zhCn: '通义千问 Qwen3-32B，适合智能问答与编程辅助。',
        enUs: 'Qwen3-32B for Q&A and coding assistance.',
      },
      modelAvatar: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      creationTimestamp: '2026-07-08 16:05:33',
    },
    {
      modelId: 'error-model-sim',
      modelName: 'error-model-sim',
      hidden: true,
      modelSupportFeature: ['TEXT_GENERATION'],
      modelSize: '7B',
      contextLength: '0-32k',
      providerId: 'daocloud',
      providerName: { zhCn: 'DaoCloud', enUs: 'DaoCloud' },
      modelDescription: { zhCn: '用于触发列表异常态的占位项', enUs: 'Error simulation item' },
      modelAvatar: '',
      creationTimestamp: '2026-01-01 00:00:00',
      __simulateError: true,
    },
  ];

  function escapeHtml(str) {
    return String(str == null ? '' : str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function i18nName(obj) {
    if (!obj) return '';
    if (typeof obj === 'string') return obj;
    return obj.zhCn || obj.enUs || '';
  }

  function featureBadge(feature) {
    const meta = MODEL_FEATURES[feature] || { label: feature, color: 'bg-gray-100 text-gray-600' };
    return `<span class="inline-flex items-center px-2 py-0.5 rounded text-xs font-medium ${meta.color}">${escapeHtml(meta.label)}</span>`;
  }

  function featureBadges(features, maxVisible) {
    const list = features || [];
    const max = maxVisible == null ? 3 : maxVisible;
    const shown = list.slice(0, max).map(featureBadge).join(' ');
    const rest = list.length - max;
    if (rest > 0) {
      return `${shown} <span class="text-xs text-gray-400">+${rest}</span>`;
    }
    return shown || '<span class="text-gray-400">—</span>';
  }

  function isValidModelId(id) {
    return /^[a-z0-9]([a-z0-9.-]*[a-z0-9])?$/.test(id || '');
  }

  function getModelById(modelId) {
    return MODELS.find((m) => m.modelId === modelId) || null;
  }

  function getProviderById(providerId) {
    return PROVIDERS.find((p) => p.providerId === providerId) || null;
  }

  function slugifyProviderId(name) {
    const base = String(name || '')
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '');
    if (!base) return 'provider-' + Date.now();
    let id = base;
    let n = 1;
    while (PROVIDERS.some((p) => p.providerId === id)) {
      id = base + '-' + n;
      n += 1;
    }
    return id;
  }

  function listProviders(opts) {
    const options = opts || {};
    const q = (options.search || '').trim().toLowerCase();
    let items = PROVIDERS.slice();
    if (q) {
      items = items.filter((p) => {
        const zh = (p.providerName && p.providerName.zhCn) || '';
        const en = (p.providerName && p.providerName.enUs) || '';
        return zh.toLowerCase().includes(q) || en.toLowerCase().includes(q);
      });
    }
    items.sort((a, b) => {
      const ta = a.creationTimestamp || '';
      const tb = b.creationTimestamp || '';
      return tb > ta ? 1 : tb < ta ? -1 : 0;
    });
    return items;
  }

  function countListedModelsByProvider(providerId) {
    return MODELS.filter((m) => m.providerId === providerId && !m.hidden).length;
  }

  function syncModelProviderNames(providerId, providerName) {
    MODELS.forEach((m) => {
      if (m.providerId === providerId) {
        m.providerName = providerName ? { zhCn: providerName.zhCn, enUs: providerName.enUs } : null;
      }
    });
  }

  function providerLogoHtml(logo, cls) {
    const imgCls = cls || 'provider-logo-img';
    if (!logo) {
      return `<span class="${imgCls} provider-logo-fallback"><i class="fa-solid fa-building"></i></span>`;
    }
    return `<img class="${imgCls}" src="${escapeHtml(logo)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex'"><span class="${imgCls} provider-logo-fallback" style="display:none"><i class="fa-solid fa-building"></i></span>`;
  }

  function createProvider(payload) {
    const zhCn = (payload.zhCn || '').trim();
    const enUs = (payload.enUs || '').trim();
    if (!zhCn || !enUs) return { ok: false, error: '请填写提供商中英文名称' };
    const providerId = slugifyProviderId(enUs);
    const item = {
      providerId,
      providerName: { zhCn, enUs },
      providerLogo: (payload.providerLogo || '').trim(),
      creationTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
    };
    PROVIDERS.unshift(item);
    return { ok: true, provider: item };
  }

  function updateProvider(providerId, payload) {
    const provider = getProviderById(providerId);
    if (!provider) return { ok: false, error: '提供商不存在' };
    const zhCn = (payload.zhCn || '').trim();
    const enUs = (payload.enUs || '').trim();
    if (!zhCn || !enUs) return { ok: false, error: '请填写提供商中英文名称' };
    provider.providerName = { zhCn, enUs };
    if (payload.providerLogo !== undefined) {
      provider.providerLogo = (payload.providerLogo || '').trim();
    }
    syncModelProviderNames(providerId, provider.providerName);
    return { ok: true, provider };
  }

  function deleteProvider(providerId) {
    const provider = getProviderById(providerId);
    if (!provider) return { ok: false, error: '提供商不存在' };
    if (countListedModelsByProvider(providerId) > 0) {
      return { ok: false, error: '该提供商下存在已上架模型，不支持删除' };
    }
    const idx = PROVIDERS.findIndex((p) => p.providerId === providerId);
    if (idx >= 0) PROVIDERS.splice(idx, 1);
    MODELS.forEach((m) => {
      if (m.providerId === providerId) {
        m.providerId = '';
        m.providerName = null;
      }
    });
    return { ok: true };
  }

  function listModels(opts) {
    const options = opts || {};
    const q = (options.search || '').trim().toLowerCase();
    const page = Math.max(1, options.page || 1);
    const pageSize = options.pageSize || 10;
    const sortDesc = options.sortDesc !== false;

    let items = MODELS.filter((m) => !m.__simulateError || options.includeError);
    if (options.__simulateError) {
      return { items: [], page: { total: 0, page, pageSize }, error: true };
    }

    if (q) {
      items = items.filter((m) => {
        const id = (m.modelId || '').toLowerCase();
        const name = (m.modelName || '').toLowerCase();
        return id.includes(q) || name.includes(q);
      });
    }

    items = items.slice().sort((a, b) => {
      const ta = a.creationTimestamp || '';
      const tb = b.creationTimestamp || '';
      return sortDesc ? (tb > ta ? 1 : tb < ta ? -1 : 0) : (ta > tb ? 1 : ta < tb ? -1 : 0);
    });

    const total = items.length;
    const start = (page - 1) * pageSize;
    return {
      items: items.slice(start, start + pageSize),
      page: { total, page, pageSize },
      error: false,
    };
  }

  window.HydraAdminModels = {
    MODEL_FEATURES,
    CONTEXT_LENGTHS,
    PROVIDERS,
    MODELS,
    escapeHtml,
    i18nName,
    featureBadge,
    featureBadges,
    providerLogoHtml,
    isValidModelId,
    getModelById,
    getProviderById,
    listProviders,
    countListedModelsByProvider,
    createProvider,
    updateProvider,
    deleteProvider,
    listModels,
  };
})();

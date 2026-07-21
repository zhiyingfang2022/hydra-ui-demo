/**
 * 模型广场 mock 数据
 */
(function () {
  const PROVIDERS = [
    { id: 'all', name: '全部' },
    { id: 'tongyi', name: '通义千问' },
    { id: 'baichuan', name: '百川智能' },
    { id: 'daocloud', name: 'DaoCloud' },
    { id: 'deepseek', name: '深度求索' },
    { id: 'meta', name: 'Meta' },
    { id: 'microsoft', name: '微软' },
    { id: 'minimax', name: '稀宇科技' },
    { id: 'moonshot', name: '月之暗面' },
    { id: 'zhipu', name: '智谱AI' }
  ];

  const TAGS = [
    { id: 'all', name: '全部' },
    { id: 'text', name: '文本生成' },
    { id: 'image-gen', name: '图片生成' },
    { id: 'image-understanding', name: '图片理解' }
  ];

  const MODELS = [
    {
      id: 'deepseek-v4-pro',
      name: 'DeepSeek-V4-Pro',
      hot: true,
      tags: ['文本生成'],
      description: 'DeepSeek V4 Pro 是 DeepSeek V4 系列的旗舰大语言模型，面向高强度推理、代码生成、长上下文理解与复杂任务处理。公开资料显示，该模型为预览版，采用 MoE 架构，并支持超长上下文，适合科研、企业智能体、编程辅助和知识密集型应用。参考：DeepSeek-V4、Tom\'s Hardware',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      actions: ['详情', '体验']
    },
    {
      id: 'glm-5.2',
      name: 'GLM 5.2',
      hot: true,
      tags: ['文本生成'],
      description: 'GLM 5.2 是智谱/Z.ai GLM 系列的新一代大语言模型，面向长任务、智能体协作、代码生成与复杂推理场景，适合企业应用、研发助手、内容创作和自动化工作流。',
      provider: '智谱AI',
      providerId: 'zhipu',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/glm-model-logo.png',
      actions: ['详情', '体验']
    },
    {
      id: 'minimax-2.7',
      name: 'MiniMax 2.7',
      hot: true,
      tags: ['文本生成'],
      description: 'MiniMax M2.7 是 MiniMax 推出的新一代大语言模型，面向复杂智能体、软件工程、办公文档处理和多轮任务执行场景，强调模型自我改进、工具使用、代码开发、日志分析与高质量任务交付能力。',
      provider: '稀宇科技',
      providerId: 'minimax',
      updatedAt: '2026-07-08 更新',
      logo: 'https://public-resources.d.run/models/logos/minimax-logo.webp',
      actions: ['详情', '体验']
    },
    {
      id: 'minimax-m3',
      name: 'MiniMax-M3',
      hot: true,
      tags: ['文本生成'],
      description: 'MiniMax-M3 是稀宇科技推出的第三代旗舰大语言模型，在多轮对话、长文本理解、代码生成和复杂推理方面均有显著提升，支持超长上下文窗口，适用于企业级智能体和复杂工作流场景。',
      provider: '稀宇科技',
      providerId: 'minimax',
      updatedAt: '2026-07-15 更新',
      logo: 'https://public-resources.d.run/models/logos/minimax-logo.webp',
      actions: ['详情', '体验']
    },
    {
      id: 'qwen3-32b',
      name: 'Qwen3 32B',
      hot: true,
      tags: ['文本生成'],
      description: 'Qwen/Qwen3-32B 是通义千问 Qwen3 系列的 320 亿参数大语言模型，具备较强的中英文理解、推理、代码生成与复杂任务处理能力，适合智能问答、内容创作、编程辅助和企业级应用场景。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-08 更新',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      actions: ['详情', '体验']
    },
    {
      id: 'baichuan2-13b-chat',
      name: 'baichuan2-13b-Chat',
      hot: false,
      tags: ['文本生成'],
      description: 'Baichuan2 系列的 13B 参数聊天模型，专注于中文对话生成，具备强大的语言理解能力。',
      provider: '百川智能',
      providerId: 'baichuan',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/baichuan-model-logo.svg',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'deepseek-r1-0528',
      name: 'DeepSeek-R1-0528',
      hot: true,
      tags: ['文本生成'],
      description: 'DeepSeek-R1，是幻方量化旗下AI公司深度求索（DeepSeek）研发的推理模型。DeepSeek-R1采用强化学习进行后训练，旨在提升推理能力，尤其擅长数学、代码和自然语言推理等复杂任务。',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'deepseek-r1-distill-qwen-32b',
      name: 'DeepSeek-R1-Distill-Qwen-32B',
      hot: false,
      tags: ['文本生成'],
      description: 'DeepSeek-R1-Distill-Qwen-32B 是一个基于 Qwen-32B 的优化版本，通过基于DeepSeek-R1的知识蒸馏技术对模型进行了优化，使其在保持高效性能的同时，具备更轻量化的结构。它在多种自然语言处理任务中表现出色，尤其擅长文本生成、对话理解和多语言翻译等任务。',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'deepseek-v3-0324',
      name: 'DeepSeek-V3-0324',
      hot: true,
      tags: ['文本生成'],
      description: 'DeepSeek-V3 是一个拥有 6710 亿参数的专家混合语言模型，每个 token 激活 370 亿参数，在 14.8 万亿个 token 上训练，具备高级语言理解能力。',
      provider: '深度求索',
      providerId: 'deepseek',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/deepseek-model-logo.svg',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'dzoo',
      name: 'DZoo',
      hot: false,
      tags: ['文本生成'],
      description: 'DZoo 是 DaoCloud 的大模型，专注于解答关于 DaoCloud 的产品问题。',
      provider: 'DaoCloud',
      providerId: 'daocloud',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/daocloud-model-logo.svg',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'glm-4-9b-chat',
      name: 'glm-4-9b-chat',
      hot: false,
      tags: ['文本生成'],
      description: 'GLM-4 系列的9B参数聊天模型，优化用于对话生成和自然语言理解。',
      provider: '智谱AI',
      providerId: 'zhipu',
      updatedAt: '2026-07-10 更新',
      logo: 'https://public-resources.d.run/models/logos/glm-model-logo.png',
      actions: ['详情', '部署', '体验']
    },
    {
      id: 'kimi-k2-instruct',
      name: 'Kimi-K2-Instruct',
      hot: false,
      tags: ['文本生成', '函数调用'],
      description: 'Kimi-K2-Instruct 是由月之暗面（Moonshot AI）开发的先进指令调优语言模型，专为增强推理、长上下文理解和多轮对话而设计。',
      provider: '月之暗面',
      providerId: 'moonshot',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/kimi-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'kimi-k2.7-code',
      name: 'Kimi-K2.7-Code',
      hot: true,
      tags: ['文本生成', '函数调用'],
      description: 'Kimi-K2.7-Code 是月之暗面推出的代码专用大模型，基于 K2.7 架构优化，专注于代码生成、代码补全、代码审查和多语言编程任务，支持超长代码上下文理解与跨文件推理。',
      provider: '月之暗面',
      providerId: 'moonshot',
      updatedAt: '2026-07-15 更新',
      logo: 'https://public-resources.d.run/models/logos/kimi-model-logo.svg',
      actions: ['详情', '体验']
    },
    {
      id: 'llama-3.2-11b-vision-instruct',
      name: 'Llama-3.2-11B-Vision-Instruct',
      hot: false,
      tags: ['文本生成', '图片理解', '函数调用'],
      description: 'Llama 系列的 11B 参数视觉指令模型，结合视觉和语言处理能力，适用于多模态任务。',
      provider: 'Meta',
      providerId: 'meta',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/llama-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'minimax-text-01',
      name: 'MiniMax-Text-01',
      hot: false,
      tags: ['文本生成'],
      description: 'MiniMax-Text-01 是一个强大的语言模型，共有 4560 亿个参数，其中每个 token 激活 459 亿个参数。',
      provider: '稀宇科技',
      providerId: 'minimax',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/minimax-logo.webp',
      actions: ['详情', '部署']
    },
    {
      id: 'phi-3.5-mini-instruct',
      name: 'Phi-3.5-mini-instruct',
      hot: false,
      tags: ['文本生成'],
      description: 'Phi 系列的迷你指令模型，轻量级设计，适用于多种自然语言处理任务。',
      provider: '微软',
      providerId: 'microsoft',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/phi-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'phi-4',
      name: 'Phi-4',
      hot: false,
      tags: ['文本生成'],
      description: 'phi-4，参数只有140亿性能却极强，在GPQA研究生水平、MATH数学基准测试中，超过了OpenAI的GPT-4o，也超过了同类顶级开源模型Qwen2.5-14B和Llama-3.3-70B',
      provider: '微软',
      providerId: 'microsoft',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/phi-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'qwen2.5-72b-instruct-awq',
      name: 'Qwen2.5-72B-Instruct-AWQ',
      hot: false,
      tags: ['文本生成'],
      description: 'Qwen2.5 系列的 72B 参数指令模型，采用 AWQ 量化，兼顾性能和效率，适用于复杂任务。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'qwen2.5-coder-32b-instruct',
      name: 'Qwen2.5-Coder-32B-Instruct',
      hot: false,
      tags: ['文本生成', '函数调用'],
      description: 'Qwen2.5 系列的 32B 参数编码指令模型，专为代码生成和理解优化。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'qwen3-coder-30b-a3b-instruct',
      name: 'Qwen3-Coder-30B-A3B-Instruct',
      hot: false,
      tags: ['文本生成', '函数调用'],
      description: 'Qwen3 系列的 30B 参数编码指令模型，采用 A3B 优化，专为高级代码生成、理解和调试任务设计。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      actions: ['详情', '部署']
    },
    {
      id: 'qwq-32b',
      name: 'QwQ-32B',
      hot: false,
      tags: ['文本生成', '函数调用'],
      description: 'QwQ 是 Qwen 系列的推理模型，推理能力超越传统指令模型，在复杂任务上表现突出。',
      provider: '通义千问',
      providerId: 'tongyi',
      updatedAt: '2026-07-07 更新',
      logo: 'https://public-resources.d.run/models/logos/qwen-model-logo.svg',
      actions: ['详情', '部署']
    }
  ];

  window.HydraRepositories = {
    PROVIDERS: PROVIDERS,
    TAGS: TAGS,
    MODELS: MODELS,
    getModelById: function (id) {
      return MODELS.find(function (m) { return m.id === id; });
    },
    filterModels: function (providerId, tagId, keyword) {
      return MODELS.filter(function (m) {
        if (providerId && providerId !== 'all' && m.providerId !== providerId) return false;
        if (tagId && tagId !== 'all') {
          if (tagId === 'text' && !m.tags.includes('文本生成')) return false;
          if (tagId === 'image-gen' && !m.tags.includes('图片生成')) return false;
          if (tagId === 'image-understanding' && !m.tags.includes('图片理解')) return false;
        }
        if (keyword) {
          var kw = keyword.toLowerCase();
          return m.name.toLowerCase().includes(kw) ||
            m.description.toLowerCase().includes(kw) ||
            m.provider.toLowerCase().includes(kw);
        }
        return true;
      });
    }
  };
})();

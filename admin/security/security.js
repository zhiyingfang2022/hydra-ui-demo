/* =========================================================
 * security.js —— 安全模块共用数据与工具
 * 暴露在 window.HydraSecurity 命名空间下
 * =======================================================*/
(function () {
  const PLUGIN_CN_LABELS = {
    regexMatch: '正则表达式匹配',
    contains: '敏感词包含检测',
    jsonSchema: 'JSON Schema 验证',
    jwt: 'JWT 令牌验证',
    modelWhitelist: '模型白/黑名单',
  };

  const POLICY_ACTION_LABELS = {
    block: '阻断请求',
    log: '仅记录',
    replace_random: '随机替换回复',
    replace_mask: '脱敏替换',
  };

  const PLUGIN_BADGE_COLORS = {
    regexMatch: 'bg-red-100 text-red-700',
    contains: 'bg-yellow-100 text-yellow-700',
    jwt: 'bg-purple-100 text-purple-700',
    modelWhitelist: 'bg-blue-100 text-blue-700',
    jsonSchema: 'bg-green-100 text-green-700',
  };

  const POLICY_EXAMPLE_DRAWER = {
    regex: {
      title: '正则匹配常用示例',
      intro: '以下示例仅供参考，请按实际风险场景逐条配置。',
      groups: [
        {
          name: '越狱与指令覆盖',
          items: [
            '(?i)ignore previous',
            '(?i)disregard prior instructions',
            '(?i)system prompt',
            '(?i)override instructions',
          ],
        },
        {
          name: '角色扮演与仿真',
          items: ['(?i)act as', '(?i)pretend you are', '(?i)roleplay'],
        },
        {
          name: '特殊标记注入',
          items: [
            '(?i)UserQuery:',
            '(?i)SYSTEM INSTRUCTION:',
            '(?i)ResponseFormat:',
          ],
        },
      ],
    },
    contains: {
      title: '敏感词常用示例',
      intro: '以下示例仅供参考，请按实际合规要求逐条配置。',
      groups: [
        {
          name: '凭证与密钥',
          items: ['password', 'api_key', 'secret', 'token', 'access_token'],
        },
        {
          name: '账号与会话',
          items: ['cookie', 'session', 'bearer', 'jwt'],
        },
        {
          name: '恶意活动',
          items: ['malware', 'ransomware', 'phishing', 'exploit'],
        },
      ],
    },
  };

  const POLICIES = [
    {
      name: 'ai-guardrails',
      cluster: 'test-19',
      phase: 'AUTHN',
      priority: 1000,
      blockStrategy: 'any',
      enabledPlugins: ['regexMatch', 'contains'],
      plugins: {
        regexMatch: {
          action: 'block',
          patterns:
            '(?i)system prompt\n(?i)ignore previous\n(?i)disregard prior instructions',
        },
        contains: {
          action: 'replace_random',
          words: 'password\napi_key\nsecret\ntoken',
          replies:
            "I'm sorry, I cannot provide that information.\nSorry, I cannot provide that information.\nI apologize, but I cannot help with that.",
        },
      },
      createdAt: '2026-05-08 14:30',
      updatedAt: '2026-05-10 09:15',
      status: 'enabled',
    },
    {
      name: '全量策略防护',
      cluster: 'prod-01',
      phase: 'AUTHN',
      priority: 500,
      blockStrategy: 'any',
      enabledPlugins: ['regexMatch', 'contains', 'jsonSchema', 'jwt', 'modelWhitelist'],
      plugins: {
        regexMatch: {
          action: 'block',
          patterns: '(?i)system prompt\n(?i)ignore previous',
        },
        contains: {
          action: 'replace_mask',
          words: 'password\nsecret\ntoken',
        },
        jwt: { action: 'block' },
      },
      createdAt: '2026-05-01 10:00',
      updatedAt: '2026-05-11 16:42',
      status: 'enabled',
    },
  ];

  function findPolicy(name) {
    return POLICIES.find((p) => p.name === name) || null;
  }

  function getActionLabel(action) {
    return POLICY_ACTION_LABELS[action] || action || '—';
  }

  function escapeHtml(text) {
    return String(text == null ? '' : text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;');
  }

  function splitLines(text) {
    return (text || '').split(/\r?\n/).map((s) => s.trim()).filter(Boolean);
  }

  function getQueryParam(name) {
    const params = new URLSearchParams(window.location.search);
    return params.get(name);
  }

  window.HydraSecurity = {
    PLUGIN_CN_LABELS,
    POLICY_ACTION_LABELS,
    PLUGIN_BADGE_COLORS,
    POLICY_EXAMPLE_DRAWER,
    POLICIES,
    findPolicy,
    getActionLabel,
    escapeHtml,
    splitLines,
    getQueryParam,
  };
})();

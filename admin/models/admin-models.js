/**
 * 模型广场管理 —— 列表 / 创建业务脚本
 */
(function () {
  function toast(msg) {
    let el = document.getElementById('hydra-toast');
    if (!el) {
      el = document.createElement('div');
      el.id = 'hydra-toast';
      document.body.appendChild(el);
    }
    el.textContent = msg;
    el.classList.add('show');
    clearTimeout(el._timer);
    el._timer = setTimeout(() => el.classList.remove('show'), 2200);
  }

  function M() {
    return window.HydraAdminModels;
  }

  /* -------------------- 列表页 -------------------- */
  const listState = {
    search: '',
    page: 1,
    pageSize: 10,
    sortDesc: true,
    simulateError: false,
  };

  function closeAllMenus() {
    document.querySelectorAll('.row-action-menu.open').forEach((m) => m.classList.remove('open'));
  }

  function renderStatus(hidden) {
    if (hidden) {
      return '<span class="text-gray-500 whitespace-nowrap"><span class="status-dot offline"></span>未上线</span>';
    }
    return '<span class="text-gray-700 whitespace-nowrap"><span class="status-dot online"></span>已上线</span>';
  }

  function renderAvatar(model) {
    const H = M();
    if (model.modelAvatar) {
      return `<img class="model-avatar" src="${H.escapeHtml(model.modelAvatar)}" alt="" onerror="this.style.display='none';this.nextElementSibling.style.display='inline-flex'"><span class="model-avatar-fallback" style="display:none"><i class="fa-solid fa-cube"></i></span>`;
    }
    return '<span class="model-avatar-fallback"><i class="fa-solid fa-cube"></i></span>';
  }

  function renderList() {
    const H = M();
    const tbody = document.getElementById('models-table-body');
    const pager = document.getElementById('models-pagination');
    if (!H || !tbody) return;

    const res = H.listModels({
      search: listState.search,
      page: listState.page,
      pageSize: listState.pageSize,
      sortDesc: listState.sortDesc,
      __simulateError: listState.simulateError,
    });

    if (res.error) {
      tbody.innerHTML = '<tr><td colspan="8" class="py-10 px-4 text-center text-red-500 text-sm">获取模型列表失败（mock）</td></tr>';
      if (pager) pager.innerHTML = '';
      return;
    }

    if (!res.items.length) {
      tbody.innerHTML = '<tr><td colspan="8" class="py-10 px-4 text-center text-gray-400 text-sm">暂无数据</td></tr>';
    } else {
      tbody.innerHTML = res.items.map((m) => {
        const editHref = `/admin/models/model-create.html?modelId=${encodeURIComponent(m.modelId)}`;
        const provider = H.i18nName(m.providerName) || '—';
        const desc = H.i18nName(m.modelDescription) || '—';
        return `
          <tr class="border-b border-gray-100 hover:bg-gray-50" data-model-id="${H.escapeHtml(m.modelId)}">
            <td class="py-3.5 px-4">
              <a href="${editHref}" class="text-blue-600 hover:underline">${H.escapeHtml(m.modelId)}</a>
            </td>
            <td class="py-3.5 px-4">
              <div class="flex items-center gap-2 min-w-0">
                ${renderAvatar(m)}
                <span class="truncate">${H.escapeHtml(m.modelName)}</span>
              </div>
            </td>
            <td class="py-3.5 px-4">${renderStatus(m.hidden)}</td>
            <td class="py-3.5 px-4"><div class="flex flex-wrap gap-1">${H.featureBadges(m.modelSupportFeature)}</div></td>
            <td class="py-3.5 px-4 text-gray-600 whitespace-nowrap">${H.escapeHtml(provider)}</td>
            <td class="py-3.5 px-4 text-gray-500 max-w-[220px]"><div class="truncate" title="${H.escapeHtml(desc)}">${H.escapeHtml(desc)}</div></td>
            <td class="py-3.5 px-4 text-gray-500 whitespace-nowrap">${H.escapeHtml(m.creationTimestamp || '—')}</td>
            <td class="py-3.5 px-4 text-right">
              <div class="row-action-wrap inline-block">
                <button type="button" class="w-8 h-8 rounded hover:bg-gray-100 text-gray-500" data-action="menu" title="更多">
                  <i class="fa-solid fa-ellipsis-vertical"></i>
                </button>
                <div class="row-action-menu">
                  <button type="button" data-action="edit">编辑</button>
                  <button type="button" data-action="toggle">${m.hidden ? '上线到模型广场' : '从模型广场下线'}</button>
                  <div class="divider"></div>
                  <button type="button" class="danger" data-action="delete">删除</button>
                </div>
              </div>
            </td>
          </tr>`;
      }).join('');
    }

    if (pager) {
      const total = res.page.total;
      const totalPages = Math.max(1, Math.ceil(total / listState.pageSize));
      if (listState.page > totalPages) listState.page = totalPages;
      pager.innerHTML = `
        <div>共 ${total} 项</div>
        <div class="pagination-controls">
          <button type="button" data-page-action="prev" ${listState.page <= 1 ? 'disabled' : ''} title="上一页">
            <i class="fa-solid fa-chevron-left text-xs"></i>
          </button>
          <span>${listState.page} / ${totalPages}</span>
          <button type="button" data-page-action="next" ${listState.page >= totalPages ? 'disabled' : ''} title="下一页">
            <i class="fa-solid fa-chevron-right text-xs"></i>
          </button>
          <select data-page-action="size">
            <option value="10" ${listState.pageSize === 10 ? 'selected' : ''}>10 项</option>
            <option value="20" ${listState.pageSize === 20 ? 'selected' : ''}>20 项</option>
            <option value="50" ${listState.pageSize === 50 ? 'selected' : ''}>50 项</option>
          </select>
        </div>`;
    }
  }

  function bindListPage() {
    const root = document.getElementById('page-content');
    const tbody = document.getElementById('models-table-body');
    if (!root || !tbody) return;
    if (root.dataset.adminModelsListBound === '1') {
      renderList();
      return;
    }
    root.dataset.adminModelsListBound = '1';

    const searchEl = document.getElementById('models-search');
    if (searchEl) {
      searchEl.addEventListener('input', () => {
        listState.search = searchEl.value || '';
        listState.page = 1;
        renderList();
      });
    }

    const refreshBtn = document.getElementById('models-refresh');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        listState.simulateError = false;
        renderList();
        toast('已刷新（mock）');
      });
    }

    const importBtn = document.getElementById('models-batch-import');
    if (importBtn) {
      importBtn.addEventListener('click', () => toast('批量导入（mock）'));
    }

    const sortBtn = document.getElementById('models-sort-created');
    if (sortBtn) {
      sortBtn.addEventListener('click', () => {
        listState.sortDesc = !listState.sortDesc;
        const icon = sortBtn.querySelector('i');
        if (icon) {
          icon.className = listState.sortDesc
            ? 'fa-solid fa-sort-down ml-1 text-gray-400'
            : 'fa-solid fa-sort-up ml-1 text-gray-400';
        }
        renderList();
      });
    }

    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-action]');
        if (!btn) return;
        const row = btn.closest('tr[data-model-id]');
        if (!row) return;
        const modelId = row.getAttribute('data-model-id');
        const action = btn.getAttribute('data-action');
        const H = M();
        const model = H.getModelById(modelId);
        if (!model) return;

        if (action === 'menu') {
          e.stopPropagation();
          const menu = row.querySelector('.row-action-menu');
          const wasOpen = menu && menu.classList.contains('open');
          closeAllMenus();
          if (menu && !wasOpen) menu.classList.add('open');
          return;
        }

        if (action === 'edit') {
          location.href = `/admin/models/model-create.html?modelId=${encodeURIComponent(modelId)}`;
          return;
        }

        if (action === 'toggle') {
          model.hidden = !model.hidden;
          closeAllMenus();
          renderList();
          toast(model.hidden ? '模型下线成功（mock）' : '模型上线成功（mock）');
          return;
        }

        if (action === 'delete') {
          closeAllMenus();
          if (!confirm(`确认删除模型 ${model.modelName}？删除不可恢复。`)) return;
          const idx = H.MODELS.findIndex((m) => m.modelId === modelId);
          if (idx >= 0) H.MODELS.splice(idx, 1);
          renderList();
          toast(`删除模型 ${model.modelName} 成功（mock）`);
        }
      });
    }

    const pager = document.getElementById('models-pagination');
    if (pager) {
      pager.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-page-action]');
        if (!btn || btn.tagName === 'SELECT') return;
        const action = btn.getAttribute('data-page-action');
        if (action === 'prev' && listState.page > 1) {
          listState.page -= 1;
          renderList();
        } else if (action === 'next') {
          listState.page += 1;
          renderList();
        }
      });
      pager.addEventListener('change', (e) => {
        const sel = e.target.closest('[data-page-action="size"]');
        if (!sel) return;
        listState.pageSize = Number(sel.value) || 10;
        listState.page = 1;
        renderList();
      });
    }

    if (!window.__hydraAdminModelsDocClickBound) {
      window.__hydraAdminModelsDocClickBound = true;
      document.addEventListener('click', closeAllMenus);
    }
    renderList();
  }

  /* -------------------- 创建 / 编辑页 -------------------- */
  const formState = {
    modelId: '',
    modelName: '',
    modelSupportFeature: ['TEXT_GENERATION'],
    modelSize: '',
    contextLength: '',
    modelAvatar: '',
    avatarMode: 'upload',
    providerId: '',
    modelDescription: { zhCn: '', enUs: '' },
    online: false,
    isEditing: false,
  };

  function syncDescCounter(lang) {
    const ta = document.getElementById(`f-desc-${lang}`);
    const counter = document.getElementById(`f-desc-${lang}-count`);
    if (!ta || !counter) return;
    const len = (ta.value || '').length;
    counter.textContent = `${len}/800`;
    counter.classList.toggle('text-red-500', len > 800);
  }

  function renderFeatureSelect() {
    const H = M();
    const trigger = document.getElementById('feature-trigger');
    const dropdown = document.getElementById('feature-dropdown');
    if (!H || !trigger || !dropdown) return;

    const selected = formState.modelSupportFeature || [];
    if (!selected.length) {
      trigger.innerHTML = '<span class="text-gray-400 text-sm">请选择模型标签</span>';
    } else {
      trigger.innerHTML = selected.map((f) => H.featureBadge(f)).join(' ');
    }

    dropdown.innerHTML = Object.keys(H.MODEL_FEATURES).map((key) => {
      const checked = selected.includes(key) ? 'checked' : '';
      return `
        <label class="feature-option">
          <input type="checkbox" value="${key}" ${checked}>
          ${H.featureBadge(key)}
        </label>`;
    }).join('');
  }

  function renderAvatarPreview() {
    const preview = document.getElementById('avatar-preview');
    const uploadPanel = document.getElementById('avatar-upload-panel');
    const urlPanel = document.getElementById('avatar-url-panel');
    if (!preview || !uploadPanel || !urlPanel) return;

    const isUpload = formState.avatarMode === 'upload';
    uploadPanel.classList.toggle('hidden', !isUpload);
    urlPanel.classList.toggle('hidden', isUpload);

    if (isUpload && formState.modelAvatar) {
      preview.classList.remove('hidden');
      preview.querySelector('img').src = formState.modelAvatar;
    } else if (isUpload) {
      preview.classList.add('hidden');
    }
  }

  function applyProviderLogoToModel(providerId) {
    const H = M();
    if (!H || !providerId) return;
    const provider = H.getProviderById(providerId);
    if (!provider || !provider.providerLogo) return;

    formState.modelAvatar = provider.providerLogo;
    if (provider.providerLogo.startsWith('data:image/')) {
      formState.avatarMode = 'upload';
    } else {
      formState.avatarMode = 'url';
    }

    document.querySelectorAll('input[name="avatar-mode"]').forEach((r) => {
      r.checked = r.value === formState.avatarMode;
    });
    const urlInput = document.getElementById('f-avatar-url');
    if (urlInput) {
      urlInput.value = formState.avatarMode === 'url' ? formState.modelAvatar : '';
    }
    setFieldError('err-avatar', '');
    renderAvatarPreview();
  }

  function fillProviders() {
    const H = M();
    const sel = document.getElementById('f-provider');
    if (!H || !sel) return;
    const current = sel.value;
    sel.innerHTML = '<option value="">请选择提供商</option>' + H.PROVIDERS.map((p) =>
      `<option value="${H.escapeHtml(p.providerId)}">${H.escapeHtml(H.i18nName(p.providerName))}</option>`
    ).join('');
    if (current && H.getProviderById(current)) {
      sel.value = current;
    }
  }

  /* -------------------- 管理提供商弹框 -------------------- */
  const providerModalState = {
    open: false,
    search: '',
    formMode: 'create',
    editingId: '',
    logo: '',
    logoMode: 'upload',
  };

  function renderProviderLogoPreview() {
    const preview = document.getElementById('provider-logo-preview');
    const uploadPanel = document.getElementById('provider-logo-upload-panel');
    const urlPanel = document.getElementById('provider-logo-url-panel');
    if (!preview || !uploadPanel || !urlPanel) return;

    const isUpload = providerModalState.logoMode === 'upload';
    uploadPanel.classList.toggle('hidden', !isUpload);
    urlPanel.classList.toggle('hidden', isUpload);

    if (isUpload && providerModalState.logo) {
      preview.classList.remove('hidden');
      preview.querySelector('img').src = providerModalState.logo;
    } else if (isUpload) {
      preview.classList.add('hidden');
    }
  }

  function resetProviderLogoForm() {
    providerModalState.logo = '';
    providerModalState.logoMode = 'upload';
    document.querySelectorAll('input[name="provider-logo-mode"]').forEach((r) => {
      r.checked = r.value === 'upload';
    });
    const urlInput = document.getElementById('provider-form-logo-url');
    const fileInput = document.getElementById('provider-logo-file');
    if (urlInput) urlInput.value = '';
    if (fileInput) fileInput.value = '';
    setFieldError('err-provider-logo', '');
    renderProviderLogoPreview();
  }

  function loadProviderLogoToForm(provider) {
    providerModalState.logo = (provider && provider.providerLogo) || '';
    if (providerModalState.logo && !providerModalState.logo.startsWith('data:image/')) {
      providerModalState.logoMode = 'url';
    } else {
      providerModalState.logoMode = 'upload';
    }
    document.querySelectorAll('input[name="provider-logo-mode"]').forEach((r) => {
      r.checked = r.value === providerModalState.logoMode;
    });
    const urlInput = document.getElementById('provider-form-logo-url');
    if (urlInput) {
      urlInput.value = providerModalState.logoMode === 'url' ? providerModalState.logo : '';
    }
    setFieldError('err-provider-logo', '');
    renderProviderLogoPreview();
  }

  function getProviderModalEls() {
    return {
      overlay: document.getElementById('provider-mgmt-overlay'),
      stack: document.getElementById('provider-modal-stack'),
      tbody: document.getElementById('provider-table-body'),
      searchInput: document.getElementById('provider-search-input'),
      formTitle: document.getElementById('provider-form-title'),
      editWarning: document.getElementById('provider-edit-warning'),
      formZh: document.getElementById('provider-form-zh'),
      formEn: document.getElementById('provider-form-en'),
    };
  }

  function renderProviderTable() {
    const H = M();
    const { tbody } = getProviderModalEls();
    if (!H || !tbody) return;

    const items = H.listProviders({ search: providerModalState.search });
    if (!items.length) {
      tbody.innerHTML = '<tr><td colspan="4" class="py-10 text-center text-gray-400">暂无数据</td></tr>';
      return;
    }

    tbody.innerHTML = items.map((p) => {
      const listedCount = H.countListedModelsByProvider(p.providerId);
      const canDelete = listedCount === 0;
      const deleteBtn = canDelete
        ? `<button type="button" class="provider-row-btn" data-provider-action="delete" data-provider-id="${H.escapeHtml(p.providerId)}" title="删除"><i class="fa-regular fa-trash-can"></i></button>`
        : `<span class="provider-tooltip-wrap">
            <button type="button" class="provider-row-btn is-disabled" disabled title="删除"><i class="fa-regular fa-trash-can"></i></button>
            <span class="provider-tooltip">该提供商下存在已上架模型，不支持删除</span>
          </span>`;
      return `
        <tr data-provider-id="${H.escapeHtml(p.providerId)}">
          <td>
            <div class="provider-name-cell">
              ${H.providerLogoHtml(p.providerLogo, 'provider-logo-img')}
              <span>${H.escapeHtml(p.providerName.zhCn || '—')}</span>
            </div>
          </td>
          <td>${H.escapeHtml(p.providerName.enUs || '—')}</td>
          <td class="whitespace-nowrap text-gray-500">${H.escapeHtml(p.creationTimestamp || '—')}</td>
          <td>
            <div class="provider-row-actions">
              <button type="button" class="provider-row-btn" data-provider-action="edit" data-provider-id="${H.escapeHtml(p.providerId)}" title="编辑"><i class="fa-regular fa-pen-to-square"></i></button>
              ${deleteBtn}
            </div>
          </td>
        </tr>`;
    }).join('');
  }

  function collectProviderLogo() {
    if (providerModalState.logoMode === 'url') {
      const urlInput = document.getElementById('provider-form-logo-url');
      providerModalState.logo = urlInput ? (urlInput.value || '').trim() : '';
    }
  }

  function validateProviderLogo() {
    collectProviderLogo();
    if (!providerModalState.logo) return true;
    if (providerModalState.logoMode === 'url' && !/^https:\/\//.test(providerModalState.logo)) {
      setFieldError('err-provider-logo', '请输入以 https:// 开头的图片地址');
      return false;
    }
    return true;
  }

  function clearProviderFormErrors() {
    ['err-provider-zh', 'err-provider-en', 'err-provider-logo'].forEach((id) => setFieldError(id, ''));
  }

  function showProviderForm(mode, providerId) {
    const H = M();
    const { stack, formTitle, editWarning, formZh, formEn } = getProviderModalEls();
    if (!stack || !formTitle || !editWarning || !formZh || !formEn) return;

    providerModalState.formMode = mode;
    providerModalState.editingId = providerId || '';
    clearProviderFormErrors();

    if (mode === 'edit') {
      const provider = H.getProviderById(providerId);
      if (!provider) return;
      formTitle.textContent = '编辑提供商';
      editWarning.classList.remove('hidden');
      formZh.value = provider.providerName.zhCn || '';
      formEn.value = provider.providerName.enUs || '';
      loadProviderLogoToForm(provider);
    } else {
      formTitle.textContent = '新增提供商';
      editWarning.classList.add('hidden');
      formZh.value = '';
      formEn.value = '';
      resetProviderLogoForm();
    }

    stack.classList.add('show-form');
    formZh.focus();
  }

  function hideProviderForm() {
    const { stack } = getProviderModalEls();
    if (!stack) return;
    stack.classList.remove('show-form');
    providerModalState.formMode = 'create';
    providerModalState.editingId = '';
    resetProviderLogoForm();
    clearProviderFormErrors();
  }

  function openProviderModal() {
    const { overlay, searchInput } = getProviderModalEls();
    if (!overlay) return;
    providerModalState.search = '';
    if (searchInput) searchInput.value = '';
    hideProviderForm();
    renderProviderTable();
    overlay.classList.remove('hidden');
    overlay.setAttribute('aria-hidden', 'false');
    providerModalState.open = true;
  }

  function closeProviderModal() {
    const { overlay } = getProviderModalEls();
    if (!overlay) return;
    hideProviderForm();
    overlay.classList.add('hidden');
    overlay.setAttribute('aria-hidden', 'true');
    providerModalState.open = false;
  }

  function confirmProviderForm() {
    const H = M();
    const { formZh, formEn } = getProviderModalEls();
    if (!H || !formZh || !formEn) return;

    clearProviderFormErrors();
    const zhCn = (formZh.value || '').trim();
    const enUs = (formEn.value || '').trim();
    let ok = true;
    if (!zhCn) {
      setFieldError('err-provider-zh', '请输入提供商中文名称');
      ok = false;
    }
    if (!enUs) {
      setFieldError('err-provider-en', '请输入提供商英文名称');
      ok = false;
    }
    if (!ok) return;
    if (!validateProviderLogo()) return;

    collectProviderLogo();
    const logoPayload = { zhCn, enUs, providerLogo: providerModalState.logo };

    let res;
    const wasEdit = providerModalState.formMode === 'edit';
    if (wasEdit) {
      res = H.updateProvider(providerModalState.editingId, logoPayload);
    } else {
      res = H.createProvider(logoPayload);
    }

    if (!res.ok) {
      toast(res.error || '操作失败');
      return;
    }

    hideProviderForm();
    renderProviderTable();
    fillProviders();
    if (!wasEdit && res.provider) {
      const sel = document.getElementById('f-provider');
      if (sel) {
        sel.value = res.provider.providerId;
        applyProviderLogoToModel(res.provider.providerId);
      }
    }
    toast(wasEdit ? '提供商已更新（mock）' : '提供商已新增（mock）');
  }

  function bindProviderLogoEvents() {
    document.querySelectorAll('input[name="provider-logo-mode"]').forEach((r) => {
      r.addEventListener('change', () => {
        providerModalState.logoMode = r.value;
        if (providerModalState.logoMode === 'url') {
          const urlInput = document.getElementById('provider-form-logo-url');
          providerModalState.logo = urlInput ? (urlInput.value || '').trim() : '';
        } else if (!providerModalState.logo.startsWith('data:image/')) {
          providerModalState.logo = '';
        }
        setFieldError('err-provider-logo', '');
        renderProviderLogoPreview();
      });
    });

    const addBtn = document.getElementById('btn-add-provider-logo');
    const fileInput = document.getElementById('provider-logo-file');
    if (addBtn && fileInput) {
      addBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        const allowed = ['svg', 'png', 'jpg', 'jpeg'];
        if (!allowed.includes(ext)) {
          setFieldError('err-provider-logo', '图标格式不支持，仅支持 SVG，PNG，JPG，JPEG 格式');
          fileInput.value = '';
          return;
        }
        if (file.size > 40 * 1024) {
          setFieldError('err-provider-logo', '图标大小超过 40 KB ，请压缩后重试');
          fileInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          providerModalState.logo = ev.target.result || '';
          setFieldError('err-provider-logo', '');
          renderProviderLogoPreview();
        };
        reader.readAsDataURL(file);
      });
    }

    const removeBtn = document.getElementById('btn-remove-provider-logo');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        providerModalState.logo = '';
        if (fileInput) fileInput.value = '';
        renderProviderLogoPreview();
      });
    }

    const urlInput = document.getElementById('provider-form-logo-url');
    if (urlInput) {
      urlInput.addEventListener('input', () => {
        providerModalState.logo = (urlInput.value || '').trim();
        setFieldError('err-provider-logo', '');
      });
    }
  }

  function bindProviderModal() {
    const overlay = document.getElementById('provider-mgmt-overlay');
    if (!overlay || overlay.dataset.bound === '1') return;
    overlay.dataset.bound = '1';

    const manageBtn = document.getElementById('btn-manage-providers');
    if (manageBtn) manageBtn.addEventListener('click', openProviderModal);

    const closeBtn = document.getElementById('provider-modal-close');
    if (closeBtn) closeBtn.addEventListener('click', closeProviderModal);

    const listCancel = document.getElementById('provider-list-cancel');
    if (listCancel) listCancel.addEventListener('click', closeProviderModal);

    const listConfirm = document.getElementById('provider-list-confirm');
    if (listConfirm) {
      listConfirm.addEventListener('click', () => {
        fillProviders();
        const sel = document.getElementById('f-provider');
        if (sel && sel.value) applyProviderLogoToModel(sel.value);
        closeProviderModal();
      });
    }

    const refreshBtn = document.getElementById('provider-refresh-btn');
    if (refreshBtn) {
      refreshBtn.addEventListener('click', () => {
        renderProviderTable();
        toast('已刷新（mock）');
      });
    }

    const addBtn = document.getElementById('provider-add-btn');
    if (addBtn) addBtn.addEventListener('click', () => showProviderForm('create'));

    const formBack = document.getElementById('provider-form-back');
    if (formBack) formBack.addEventListener('click', hideProviderForm);

    const formCancel = document.getElementById('provider-form-cancel');
    if (formCancel) formCancel.addEventListener('click', hideProviderForm);

    const formConfirm = document.getElementById('provider-form-confirm');
    if (formConfirm) formConfirm.addEventListener('click', confirmProviderForm);

    const searchInput = document.getElementById('provider-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        providerModalState.search = searchInput.value || '';
        renderProviderTable();
      });
    }

    const tbody = document.getElementById('provider-table-body');
    if (tbody) {
      tbody.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-provider-action]');
        if (!btn || btn.disabled) return;
        const action = btn.getAttribute('data-provider-action');
        const providerId = btn.getAttribute('data-provider-id');
        const H = M();
        if (!H || !providerId) return;

        if (action === 'edit') {
          showProviderForm('edit', providerId);
          return;
        }

        if (action === 'delete') {
          if (!confirm('确认删除该提供商？')) return;
          const res = H.deleteProvider(providerId);
          if (!res.ok) {
            toast(res.error || '删除失败');
            return;
          }
          renderProviderTable();
          fillProviders();
          toast('提供商已删除（mock）');
        }
      });
    }

    overlay.addEventListener('click', (e) => {
      if (e.target === overlay) closeProviderModal();
    });

    bindProviderLogoEvents();
  }

  function fillContextLengths() {
    const H = M();
    const sel = document.getElementById('f-context-length');
    if (!H || !sel) return;
    sel.innerHTML = '<option value="">请选择上下文长度</option>' + (H.CONTEXT_LENGTHS || []).map((c) =>
      `<option value="${H.escapeHtml(c.id)}">${H.escapeHtml(c.label)}</option>`
    ).join('');
  }

  function parseModelSizeValue(size) {
    if (!size) return '';
    const m = String(size).trim().match(/^([\d.]+)\s*[Bb]?$/);
    return m ? m[1] : '';
  }

  function formatModelSizeValue(raw) {
    const v = String(raw || '').trim();
    if (!v) return '';
    return /[Bb]$/.test(v) ? v.toUpperCase().replace(/b$/i, 'B') : v + 'B';
  }

  function loadFormFromModel(model) {
    formState.modelId = model.modelId || '';
    formState.modelName = model.modelName || '';
    formState.modelSupportFeature = (model.modelSupportFeature || []).slice();
    formState.modelSize = model.modelSize || '';
    formState.contextLength = model.contextLength || '';
    formState.modelAvatar = model.modelAvatar || '';
    formState.avatarMode = formState.modelAvatar && !formState.modelAvatar.startsWith('data:image/')
      ? 'url'
      : 'upload';
    formState.providerId = model.providerId || '';
    formState.modelDescription = {
      zhCn: (model.modelDescription && model.modelDescription.zhCn) || '',
      enUs: (model.modelDescription && model.modelDescription.enUs) || '',
    };
    formState.online = !model.hidden;

    document.getElementById('f-model-id').value = formState.modelId;
    document.getElementById('f-model-name').value = formState.modelName;
    document.getElementById('f-model-size').value = parseModelSizeValue(formState.modelSize);
    document.getElementById('f-context-length').value = formState.contextLength;
    document.getElementById('f-provider').value = formState.providerId;
    document.getElementById('f-desc-zh').value = formState.modelDescription.zhCn;
    document.getElementById('f-desc-en').value = formState.modelDescription.enUs;
    document.getElementById('f-online').checked = formState.online;
    document.getElementById('f-avatar-url').value =
      formState.avatarMode === 'url' ? formState.modelAvatar : '';

    document.querySelectorAll('input[name="avatar-mode"]').forEach((r) => {
      r.checked = r.value === formState.avatarMode;
    });

    syncDescCounter('zh');
    syncDescCounter('en');
    renderFeatureSelect();
    renderAvatarPreview();
    syncOnlineLabel();
  }

  function syncOnlineLabel() {
    const input = document.getElementById('f-online');
    const label = document.getElementById('online-label');
    if (!input || !label) return;
    label.textContent = input.checked ? '已启用' : '未启用';
    label.className = input.checked ? 'text-sm text-blue-600' : 'text-sm text-gray-500';
  }

  function clearFieldErrors() {
    document.querySelectorAll('.form-error').forEach((el) => {
      el.textContent = '';
      el.classList.add('hidden');
    });
  }

  function setFieldError(id, msg) {
    const el = document.getElementById(id);
    if (!el) return;
    el.textContent = msg;
    el.classList.toggle('hidden', !msg);
  }

  function validateForm() {
    const H = M();
    clearFieldErrors();
    let ok = true;

    if (!formState.isEditing) {
      const id = (document.getElementById('f-model-id').value || '').trim();
      if (!id) {
        setFieldError('err-model-id', '请输入模型 ID');
        ok = false;
      } else if (!H.isValidModelId(id)) {
        setFieldError('err-model-id', '以小写字母和数字开头和结尾，支持小写字母、数字、- 和 .');
        ok = false;
      }
    }

    const name = (document.getElementById('f-model-name').value || '').trim();
    if (!name) {
      setFieldError('err-model-name', '请输入模型名称');
      ok = false;
    }

    const sizeRaw = (document.getElementById('f-model-size').value || '').trim();
    if (sizeRaw && (!/^[\d.]+$/.test(sizeRaw) || Number.isNaN(Number(sizeRaw)) || Number(sizeRaw) <= 0)) {
      setFieldError('err-model-size', '请输入大于 0 的数字');
      ok = false;
    }

    const providerId = document.getElementById('f-provider').value || '';
    if (!providerId) {
      setFieldError('err-provider', '请选择提供商');
      ok = false;
    }

    const zh = document.getElementById('f-desc-zh').value || '';
    const en = document.getElementById('f-desc-en').value || '';
    if (zh.length > 800) {
      setFieldError('err-desc-zh', '中文说明不能超过 800 字');
      ok = false;
    }
    if (en.length > 800) {
      setFieldError('err-desc-en', '英文说明不能超过 800 字');
      ok = false;
    }

    if (formState.avatarMode === 'url' && formState.modelAvatar) {
      if (!/^https:\/\//.test(formState.modelAvatar)) {
        setFieldError('err-avatar', '请输入以 https:// 开头的图片地址');
        ok = false;
      }
    }

    return ok;
  }

  function collectForm() {
    formState.modelId = (document.getElementById('f-model-id').value || '').trim();
    formState.modelName = (document.getElementById('f-model-name').value || '').trim();
    formState.modelSize = formatModelSizeValue(document.getElementById('f-model-size').value);
    formState.contextLength = document.getElementById('f-context-length').value || '';
    formState.providerId = document.getElementById('f-provider').value || '';
    formState.modelDescription = {
      zhCn: document.getElementById('f-desc-zh').value || '',
      enUs: document.getElementById('f-desc-en').value || '',
    };
    formState.online = !!document.getElementById('f-online').checked;
    if (formState.avatarMode === 'url') {
      formState.modelAvatar = (document.getElementById('f-avatar-url').value || '').trim();
    }
  }

  function bindCreatePage() {
    const H = M();
    const root = document.getElementById('page-content');
    if (!H || !root || !document.getElementById('f-model-id')) return;
    if (root.dataset.adminModelsCreateBound === '1') return;
    root.dataset.adminModelsCreateBound = '1';

    fillProviders();
    fillContextLengths();
    bindProviderModal();

    const params = new URLSearchParams(location.search);
    const editId = params.get('modelId') || '';
    formState.isEditing = !!editId;

    const titleEl = document.getElementById('form-page-title');
    const idInput = document.getElementById('f-model-id');
    if (formState.isEditing) {
      if (titleEl) titleEl.textContent = '编辑';
      document.title = '编辑模型';
      idInput.readOnly = true;
      idInput.classList.add('bg-gray-100', 'cursor-not-allowed', 'text-gray-500');
      const model = H.getModelById(editId);
      if (model) {
        loadFormFromModel(model);
      } else {
        toast('模型不存在');
        setTimeout(() => { location.href = '/admin/models/models.html'; }, 800);
        return;
      }
    } else {
      if (titleEl) titleEl.textContent = '创建';
      renderFeatureSelect();
      renderAvatarPreview();
      syncDescCounter('zh');
      syncDescCounter('en');
    }

    const featureWrap = document.getElementById('feature-select-wrap');
    const featureTrigger = document.getElementById('feature-trigger');
    const featureDropdown = document.getElementById('feature-dropdown');
    if (featureTrigger && featureDropdown) {
      featureTrigger.addEventListener('click', (e) => {
        e.stopPropagation();
        featureDropdown.classList.toggle('open');
      });
      featureDropdown.addEventListener('change', (e) => {
        const cb = e.target;
        if (cb.type !== 'checkbox') return;
        const val = cb.value;
        if (cb.checked) {
          if (!formState.modelSupportFeature.includes(val)) formState.modelSupportFeature.push(val);
        } else {
          formState.modelSupportFeature = formState.modelSupportFeature.filter((f) => f !== val);
        }
        renderFeatureSelect();
        // keep dropdown open after re-render of options - need to re-open and rebind isn't needed since we replace innerHTML
        featureDropdown.classList.add('open');
      });
      featureDropdown.addEventListener('click', (e) => e.stopPropagation());
      document.addEventListener('click', (e) => {
        if (featureWrap && !featureWrap.contains(e.target)) {
          featureDropdown.classList.remove('open');
        }
      });
    }

    document.querySelectorAll('input[name="avatar-mode"]').forEach((r) => {
      r.addEventListener('change', () => {
        formState.avatarMode = r.value;
        if (formState.avatarMode === 'url') {
          formState.modelAvatar = (document.getElementById('f-avatar-url').value || '').trim();
        } else if (!formState.modelAvatar.startsWith('data:image/')) {
          formState.modelAvatar = '';
        }
        renderAvatarPreview();
        setFieldError('err-avatar', '');
      });
    });

    const fileInput = document.getElementById('f-avatar-file');
    const addIconBtn = document.getElementById('btn-add-icon');
    if (addIconBtn && fileInput) {
      addIconBtn.addEventListener('click', () => fileInput.click());
      fileInput.addEventListener('change', () => {
        const file = fileInput.files && fileInput.files[0];
        if (!file) return;
        const ext = (file.name.split('.').pop() || '').toLowerCase();
        const allowed = ['svg', 'png', 'jpg', 'jpeg'];
        if (!allowed.includes(ext)) {
          setFieldError('err-avatar', '图标格式不支持，仅支持 SVG，PNG，JPG，JPEG 格式');
          fileInput.value = '';
          return;
        }
        if (file.size > 40 * 1024) {
          setFieldError('err-avatar', '图标大小超过 40 KB ，请压缩后重试');
          fileInput.value = '';
          return;
        }
        const reader = new FileReader();
        reader.onload = (ev) => {
          formState.modelAvatar = ev.target.result || '';
          setFieldError('err-avatar', '');
          renderAvatarPreview();
        };
        reader.readAsDataURL(file);
      });
    }

    const removeBtn = document.getElementById('btn-remove-avatar');
    if (removeBtn) {
      removeBtn.addEventListener('click', () => {
        formState.modelAvatar = '';
        if (fileInput) fileInput.value = '';
        renderAvatarPreview();
      });
    }

    const urlInput = document.getElementById('f-avatar-url');
    if (urlInput) {
      urlInput.addEventListener('input', () => {
        formState.modelAvatar = (urlInput.value || '').trim();
        setFieldError('err-avatar', '');
      });
    }

    ['zh', 'en'].forEach((lang) => {
      const ta = document.getElementById(`f-desc-${lang}`);
      if (ta) ta.addEventListener('input', () => syncDescCounter(lang));
    });

    const onlineInput = document.getElementById('f-online');
    if (onlineInput) {
      onlineInput.addEventListener('change', syncOnlineLabel);
      syncOnlineLabel();
    }

    const providerSelect = document.getElementById('f-provider');
    if (providerSelect) {
      providerSelect.addEventListener('change', () => {
        applyProviderLogoToModel(providerSelect.value || '');
      });
    }

    const cancelBtn = document.getElementById('btn-cancel');
    if (cancelBtn) {
      cancelBtn.addEventListener('click', () => {
        location.href = '/admin/models/models.html';
      });
    }

    const confirmBtn = document.getElementById('btn-confirm');
    if (confirmBtn) {
      confirmBtn.addEventListener('click', () => {
        collectForm();
        if (!validateForm()) return;

        const provider = H.PROVIDERS.find((p) => p.providerId === formState.providerId);
        const payload = {
          modelId: formState.modelId,
          modelName: formState.modelName,
          hidden: !formState.online,
          modelSupportFeature: formState.modelSupportFeature.slice(),
          modelSize: formState.modelSize,
          contextLength: formState.contextLength,
          providerId: formState.providerId,
          providerName: provider ? provider.providerName : null,
          modelDescription: {
            zhCn: formState.modelDescription.zhCn,
            enUs: formState.modelDescription.enUs,
          },
          modelAvatar: formState.modelAvatar,
          creationTimestamp: new Date().toISOString().replace('T', ' ').slice(0, 19),
        };

        if (formState.isEditing) {
          const existing = H.getModelById(formState.modelId);
          if (existing) {
            Object.assign(existing, payload, {
              creationTimestamp: existing.creationTimestamp,
            });
          }
        } else {
          if (H.getModelById(formState.modelId)) {
            setFieldError('err-model-id', '模型 ID 已存在');
            return;
          }
          H.MODELS.unshift(payload);
        }

        toast('已提交（mock）');
        setTimeout(() => { location.href = '/admin/models/models.html'; }, 600);
      });
    }
  }

  function isListPage() {
    return !!document.getElementById('models-table-body');
  }

  function isCreatePage() {
    return !!document.getElementById('f-model-id');
  }

  function boot() {
    if (!isListPage() && !isCreatePage()) return true;
    if (!M()) return false;
    if (isListPage()) bindListPage();
    else bindCreatePage();
    return true;
  }

  function scheduleBoot() {
    if (!isListPage() && !isCreatePage()) return;
    if (boot()) return;
    let tries = 0;
    const timer = setInterval(() => {
      tries += 1;
      if (boot() || tries > 40) clearInterval(timer);
    }, 25);
  }

  if (!window.__hydraAdminModelsBooted) {
    window.__hydraAdminModelsBooted = true;
    document.addEventListener('shell:mounted', scheduleBoot);
    document.addEventListener('shell:content-swapped', scheduleBoot);
    document.addEventListener('shell:app-switched', scheduleBoot);
  }
  scheduleBoot();

  window.HydraAdminModelsUI = { toast, renderList, listState, boot: scheduleBoot };
})();

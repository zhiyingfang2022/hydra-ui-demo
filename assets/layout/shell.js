/* =========================================================
 * shell.js —— hydra-ui-demo 共享布局注入
 *
 * 在 <head> 中以 defer 方式引入：
 *   <script defer src="/assets/layout/shell.js"
 *           data-app="admin|csp|ws"
 *           data-active="菜单项 id"
 *           data-page-title="浏览器标题"></script>
 *
 * 同端菜单：只换主内容；跨端（CSP↔WS、普通用户↔运维管理）：无刷新重建顶栏+侧栏+内容。
 * =======================================================*/
(function () {
  const STORAGE_MODE_KEY = 'hydraDemo.mode';
  const STORAGE_USER_MODE_KEY = 'hydraDemo.userMode';
  const MENU_CACHE_KEY = 'hydraDemo.menuCache.v9';
  const MENU_URL = '/assets/layout/menu.json';

  const script = document.currentScript
    || document.querySelector('script[src*="shell.js"]');

  const state = {
    app: (script && script.dataset.app) || 'ws',
    active: (script && script.dataset.active) || '',
    pageTitle: (script && script.dataset.pageTitle) || '',
  };

  let menuDataCache = null;
  let navigating = false;
  const pageHtmlCache = new Map();

  document.documentElement.classList.add('shell-pending');

  // 兜底：挂载异常时 3s 后仍显示页面
  setTimeout(() => {
    document.documentElement.classList.remove('shell-pending');
    if (!document.body.classList.contains('shell-body')) {
      document.body.style.visibility = 'visible';
    }
  }, 3000);

  document.addEventListener('DOMContentLoaded', boot);
  window.addEventListener('popstate', onPopState);

  async function boot() {
    if (state.pageTitle) document.title = `${state.pageTitle} · Hydra UI Demo`;
    rememberMode(state.app);

    const menu = await loadMenu();
    if (!menu || !menu.apps || !menu.apps[state.app]) {
      console.error('[shell] menu.json 加载失败或缺少 app 配置:', state.app);
      finishShellReady();
      return;
    }
    mount(menu.apps[state.app]);
    bindInAppNavigation();
  }

  function finishShellReady() {
    document.documentElement.classList.remove('shell-pending');
  }

  function rememberMode(app) {
    try {
      const mode = app === 'admin' ? 'admin' : app;
      localStorage.setItem(STORAGE_MODE_KEY, mode);
      if (app === 'csp' || app === 'ws') {
        localStorage.setItem(STORAGE_USER_MODE_KEY, app);
      }
    } catch (_) { /* ignore */ }
  }

  function readUserViewMode() {
    try {
      const saved = localStorage.getItem(STORAGE_USER_MODE_KEY);
      if (saved === 'csp' || saved === 'ws') return saved;
      const last = localStorage.getItem(STORAGE_MODE_KEY);
      if (last === 'csp') return 'csp';
    } catch (_) { /* ignore */ }
    return 'ws';
  }

  async function loadMenu() {
    if (menuDataCache) return menuDataCache;
    try {
      const cached = sessionStorage.getItem(MENU_CACHE_KEY);
      if (cached) {
        menuDataCache = JSON.parse(cached);
        return menuDataCache;
      }
    } catch (_) { /* ignore */ }

    try {
      const resp = await fetch(`${MENU_URL}?v=9`, { cache: 'no-store' });
      if (!resp.ok) return null;
      menuDataCache = await resp.json();
      try {
        sessionStorage.setItem(MENU_CACHE_KEY, JSON.stringify(menuDataCache));
      } catch (_) { /* ignore */ }
      return menuDataCache;
    } catch (e) {
      console.warn('[shell] fetch menu.json 失败:', e);
      return null;
    }
  }

  function mount(appConf) {
    const pageContent = document.getElementById('page-content');
    if (!pageContent) {
      console.warn('[shell] 页面缺少 #page-content，跳过 shell 注入');
      finishShellReady();
      return;
    }

    pageContent.parentNode.removeChild(pageContent);

    const preserved = Array.from(document.body.children).filter(
      (el) => el.tagName === 'SCRIPT'
    );
    document.body.innerHTML = '';
    document.body.classList.add('shell-body');

    document.body.appendChild(buildHeader(appConf));

    const layout = document.createElement('div');
    layout.className = 'shell-layout';
    layout.appendChild(buildAside(appConf));

    const main = document.createElement('main');
    main.className = 'shell-main';
    main.appendChild(pageContent);
    layout.appendChild(main);

    document.body.appendChild(layout);

    if (!document.getElementById('annotation-root')) {
      const annRoot = document.createElement('div');
      annRoot.id = 'annotation-root';
      document.body.appendChild(annRoot);
    }

    preserved.forEach((s) => document.body.appendChild(s));

    finishShellReady();

    const currentHref = window.location.pathname + window.location.search;
    if (!history.state || !history.state.shellHref) {
      history.replaceState(
        { shellHref: currentHref, shellApp: state.app },
        '',
        window.location.href
      );
    }

    document.dispatchEvent(new CustomEvent('shell:mounted', { detail: { app: state.app } }));
  }

  // ----------------------------------------
  // 同端软切换（不整页刷新）
  // ----------------------------------------
  function bindInAppNavigation() {
    document.body.addEventListener('click', onDocumentClick, true);
  }

  function onDocumentClick(event) {
    const link = event.target.closest('a[href]');
    if (!link || link.target === '_blank' || event.defaultPrevented) return;
    if (link.classList.contains('shell-aside-footer-link')) return;

    const rawHref = link.getAttribute('href');
    if (!rawHref || rawHref.startsWith('#') || rawHref.startsWith('javascript:')) return;

    let url;
    try {
      url = new URL(rawHref, window.location.origin);
    } catch (_) {
      return;
    }
    if (url.origin !== window.location.origin) return;
    if (!isSameAppPath(url.pathname)) return;

    event.preventDefault();
    softNavigate(url.pathname + url.search + url.hash);
  }

  function onPopState(event) {
    const href = event.state && event.state.shellHref;
    if (!href) return;
    const pathOnly = href.split('#')[0];
    const targetApp = event.state.shellApp || getAppFromPath(pathOnly);
    if (targetApp && targetApp !== state.app) {
      softSwitchApp(targetApp, href, { history: 'replace' });
      return;
    }
    softNavigate(href, { history: 'replace' });
  }

  function isSameAppPath(pathname) {
    return getAppFromPath(pathname) === state.app;
  }

  function getAppFromPath(pathname) {
    if (pathname.startsWith('/admin')) return 'admin';
    if (pathname.startsWith('/csp')) return 'csp';
    if (pathname.startsWith('/ws')) return 'ws';
    return null;
  }

  async function softNavigate(href, options) {
    const historyMode = (options && options.history) || 'push';
    const normalized = href.split('#')[0];
    if (navigating) return;
    if (normalized === window.location.pathname + window.location.search) return;

    const main = document.querySelector('.shell-main');
    if (!main) {
      window.location.href = href;
      return;
    }

    navigating = true;
    main.classList.add('is-navigating');

    try {
      const doc = await fetchPageDocument(normalized);
      const newContent = doc.getElementById('page-content');
      if (!newContent) {
        window.location.href = href;
        return;
      }

      const shellScript = doc.querySelector('script[src*="shell.js"]');
      const nextActive = (shellScript && shellScript.dataset.active) || state.active;
      const nextTitle = (shellScript && shellScript.dataset.pageTitle) || '';

      removeStrayPageNodes();

      const oldContent = document.getElementById('page-content');
      newContent.id = 'page-content';
      oldContent.replaceWith(newContent);

      state.active = nextActive;
      if (nextTitle) {
        state.pageTitle = nextTitle;
        document.title = `${nextTitle} · Hydra UI Demo`;
      }

      updateActiveMenu(nextActive);
      await runPageScripts(doc);

      pushShellHistory(href, normalized, historyMode);

      document.dispatchEvent(new CustomEvent('shell:content-swapped', {
        detail: { href: normalized, app: state.app },
      }));
    } catch (err) {
      console.warn('[shell] 软切换失败，回退整页跳转', err);
      window.location.href = href;
    } finally {
      main.classList.remove('is-navigating');
      navigating = false;
    }
  }

  async function fetchPageDocument(url) {
    const resp = await fetch(url, { cache: 'no-store' });
    if (!resp.ok) throw new Error(`HTTP ${resp.status}`);
    const html = await resp.text();
    pageHtmlCache.set(url, html);
    return new DOMParser().parseFromString(html, 'text/html');
  }

  function prefetchPage(href) {
    const url = href.split('#')[0];
    if (pageHtmlCache.has(url)) return;
    fetch(url)
      .then((r) => (r.ok ? r.text() : null))
      .then((html) => { if (html) pageHtmlCache.set(url, html); })
      .catch(() => {});
  }

  function shouldRunPageScript(scriptEl) {
    const src = scriptEl.getAttribute('src') || '';
    if (src.includes('shell.js') || src.includes('annotation.js')) return false;
    if (src.includes('cdn.tailwindcss.com') && document.querySelector('script[src*="cdn.tailwindcss.com"]')) {
      return false;
    }
    if (!src && !scriptEl.textContent.trim()) return false;
    return true;
  }

  async function runPageScripts(doc) {
    await loadPageStylesheets(doc);

    const scripts = [
      ...doc.head.querySelectorAll('script'),
      ...doc.body.querySelectorAll('script'),
    ].filter(shouldRunPageScript);

    for (const oldScript of scripts) {
      const src = oldScript.getAttribute('src');
      if (src) {
        if (document.querySelector(`script[src="${src}"]`)) continue;
        await new Promise((resolve, reject) => {
          const el = document.createElement('script');
          el.src = src;
          if (oldScript.defer) el.defer = true;
          el.onload = resolve;
          el.onerror = reject;
          document.body.appendChild(el);
        });
      } else if (oldScript.textContent.trim()) {
        const el = document.createElement('script');
        el.textContent = oldScript.textContent;
        document.body.appendChild(el);
      }
    }

  }

  async function loadPageStylesheets(doc) {
    const links = doc.head.querySelectorAll('link[rel="stylesheet"]');
    const promises = [];
    for (const link of links) {
      const href = link.getAttribute('href');
      if (!href) continue;
      if (href.includes('shell.css') || href.includes('annotation.css')) continue;
      if (href.includes('cdnjs.cloudflare.com')) continue;
      if (document.querySelector(`link[href="${href}"]`)) continue;
      promises.push(new Promise((resolve) => {
        const el = document.createElement('link');
        el.rel = 'stylesheet';
        el.href = href;
        el.onload = resolve;
        el.onerror = resolve;
        document.head.appendChild(el);
      }));
    }
    if (promises.length) await Promise.all(promises);
  }

  function pushShellHistory(href, normalized, mode) {
    const payload = { shellHref: normalized, shellApp: state.app };
    if (mode === 'replace') {
      history.replaceState(payload, '', href);
    } else {
      history.pushState(payload, '', href);
    }
  }

  // ----------------------------------------
  // 跨端软切换（CSP↔WS、普通用户↔运维管理）
  // ----------------------------------------
  async function softSwitchApp(targetApp, href, options) {
    const historyMode = (options && options.history) || 'push';
    const normalized = href.split('#')[0];
    if (navigating) return;

    const menu = await loadMenu();
    if (!menu || !menu.apps || !menu.apps[targetApp]) {
      window.location.href = href;
      return;
    }

    const samePlace =
      targetApp === state.app &&
      normalized === window.location.pathname + window.location.search;
    if (samePlace) return;

    navigating = true;
    const header = document.querySelector('.shell-header');
    const layout = document.querySelector('.shell-layout');
    header?.classList.add('is-app-switching');
    layout?.classList.add('is-app-switching');

    try {
      const doc = await fetchPageDocument(normalized);
      const newContent = doc.getElementById('page-content');
      if (!newContent) {
        window.location.href = href;
        return;
      }

      const shellScript = doc.querySelector('script[src*="shell.js"]');
      const nextActive = (shellScript && shellScript.dataset.active) || '';
      const nextTitle = (shellScript && shellScript.dataset.pageTitle) || '';
      const appConf = menu.apps[targetApp];

      removeStrayPageNodes();

      state.app = targetApp;
      state.active = nextActive;
      if (nextTitle) state.pageTitle = nextTitle;
      rememberMode(targetApp);

      const newHeader = buildHeader(appConf);
      const newAside = buildAside(appConf);
      const newMain = el('main', 'shell-main');
      newContent.id = 'page-content';
      newMain.appendChild(newContent);

      const newLayout = el('div', 'shell-layout');
      newLayout.appendChild(newAside);
      newLayout.appendChild(newMain);

      if (header) header.replaceWith(newHeader);
      if (layout) layout.replaceWith(newLayout);

      if (nextTitle) {
        document.title = `${nextTitle} · Hydra UI Demo`;
      }

      await runPageScripts(doc);

      pushShellHistory(href, normalized, historyMode);

      document.dispatchEvent(new CustomEvent('shell:content-swapped', {
        detail: { href: normalized, app: targetApp },
      }));
      document.dispatchEvent(new CustomEvent('shell:app-switched', {
        detail: { href: normalized, app: targetApp },
      }));
    } catch (err) {
      console.warn('[shell] 跨端软切换失败，回退整页跳转', err);
      window.location.href = href;
    } finally {
      header?.classList.remove('is-app-switching');
      document.querySelector('.shell-layout')?.classList.remove('is-app-switching');
      navigating = false;
    }
  }

  function removeStrayPageNodes() {
    ['example-drawer-overlay', 'example-drawer'].forEach((id) => {
      const node = document.getElementById(id);
      if (node && !document.getElementById('page-content')?.contains(node)) {
        node.remove();
      }
    });
  }

  function updateActiveMenu(activeId) {
    document.querySelectorAll('.shell-menu-item').forEach((el) => {
      el.classList.toggle('active', el.dataset.menuId === activeId);
    });
    document.querySelectorAll('.shell-menu-parent').forEach((head) => {
      const sub = head.nextElementSibling;
      if (!sub || !sub.classList.contains('shell-submenu')) return;
      const hasActive = !!sub.querySelector(`.shell-menu-item[data-menu-id="${activeId}"]`);
      head.classList.toggle('collapsed', !hasActive);
      sub.classList.toggle('collapsed', !hasActive);
    });
  }

  // ----------------------------------------
  // 顶栏
  // ----------------------------------------
  function buildHeader(appConf) {
    const header = el('header', 'shell-header');

    const left = el('div', 'shell-brand');
    left.innerHTML = `
      <i class="fa-solid fa-bars text-lg cursor-pointer text-gray-300"></i>
      <div class="shell-brand-logo">
        <i class="fa-solid fa-cube text-2xl"></i>
        <span>DaoCloud</span>
      </div>
      <div class="shell-brand-path">
        <span>${escapeHtml(appConf.title || '大模型服务平台')}</span>
        <i class="fa-solid fa-chevron-right"></i>
        <span>${escapeHtml(appConf.subtitle || '')}</span>
      </div>
    `;
    header.appendChild(left);

    const right = el('div', 'shell-right');

    if (appConf.showModeTabs) {
      const tabs = el('div', 'shell-mode-tabs');
      ['csp', 'ws'].forEach((m) => {
        const b = el('button', 'shell-mode-tab');
        b.type = 'button';
        b.textContent = m === 'csp' ? 'CSP' : 'Workspace';
        if (state.app === m) b.classList.add('active');
        b.addEventListener('click', () => switchMode(m));
        b.addEventListener('mouseenter', () => prefetchPage(entryUrlOf(m)));
        tabs.appendChild(b);
      });
      right.appendChild(tabs);
    }

    const utils = el('div', 'flex items-center gap-3');
    utils.innerHTML = `
      <i class="fa-regular fa-circle-question text-lg"></i>
      <i class="fa-regular fa-bell text-lg"></i>
    `;
    right.appendChild(utils);

    const user = el('div', 'shell-user');
    user.innerHTML = `
      <i class="fa-solid fa-circle-user text-xl"></i>
      <span class="shell-user-name">admin</span>
      <i class="fa-solid fa-chevron-down text-xs"></i>
    `;
    right.appendChild(user);

    header.appendChild(right);
    return header;
  }

  // ----------------------------------------
  // 侧栏
  // ----------------------------------------
  function buildAside(appConf) {
    const aside = el('aside', 'shell-aside');

    const brand = el('div', 'shell-aside-brand');
    brand.innerHTML = `
      <i class="${appConf.icon || 'fa-solid fa-brain'}"></i>
      <div>
        <div class="shell-aside-brand-title">${escapeHtml(appConf.title || '')}</div>
        <div class="shell-aside-brand-sub">${escapeHtml(appConf.subtitle || '')}</div>
      </div>
    `;
    aside.appendChild(brand);

    if (appConf.workspaceSwitcher) {
      const ws = el('div', 'shell-workspace-switch');
      ws.innerHTML = `
        <span><i class="fa-regular fa-building mr-2 text-gray-500"></i>研发工作空间</span>
        <i class="fa-solid fa-chevron-down"></i>
      `;
      aside.appendChild(ws);
    }

    aside.appendChild(el('div', 'shell-aside-divider'));

    const ul = el('ul', 'shell-menu');
    (appConf.items || []).forEach((item) => renderMenuItem(ul, item));
    aside.appendChild(ul);

    if (appConf.footer) aside.appendChild(buildAsideFooter(appConf.footer));

    return aside;
  }

  function renderMenuItem(parentUl, item) {
    if (item.children && item.children.length) {
      const childActive = item.children.some((c) => c.id === state.active);
      const parent = el('li');
      const head = el('div', 'shell-menu-parent');
      if (!childActive) head.classList.add('collapsed');
      head.innerHTML = `
        <i class="shell-menu-icon ${item.icon || ''}"></i>
        <span>${escapeHtml(item.title)}</span>
        <i class="fa-solid fa-chevron-down shell-menu-caret"></i>
      `;
      parent.appendChild(head);

      const sub = el('ul', 'shell-submenu');
      if (!childActive) sub.classList.add('collapsed');
      item.children.forEach((c) => sub.appendChild(buildLeafItem(c)));
      parent.appendChild(sub);

      head.addEventListener('click', () => {
        head.classList.toggle('collapsed');
        sub.classList.toggle('collapsed');
      });

      parentUl.appendChild(parent);
      return;
    }

    parentUl.appendChild(buildLeafItem(item));
  }

  function buildLeafItem(item) {
    const li = el('li');
    const a = document.createElement('a');
    a.className = 'shell-menu-item';
    a.dataset.menuId = item.id || '';

    if (item.icon) {
      const i = el('i', `shell-menu-icon ${item.icon}`);
      a.appendChild(i);
    }
    const titleSpan = el('span');
    titleSpan.textContent = item.title;
    a.appendChild(titleSpan);

    const isActive = item.id === state.active;
    const isLanding = !!item.landing;
    const clickable = !!item.href && (item.isNew || item.isDraft || isLanding);

    if (isActive) a.classList.add('active');

    if (clickable) {
      a.href = item.href;
      a.addEventListener('mouseenter', () => prefetchPage(item.href));
    } else {
      a.classList.add('disabled');
      a.setAttribute('data-tooltip', '本功能已上线，详见生产环境');
      a.href = 'javascript:void(0)';
      a.addEventListener('click', (e) => e.preventDefault());
    }

    if (item.isDraft) {
      const badge = el('span', 'shell-menu-badge draft');
      badge.textContent = '草稿';
      a.appendChild(badge);
    } else if (item.isNew) {
      const badge = el('span', 'shell-menu-badge');
      badge.textContent = '新';
      a.appendChild(badge);
    }

    li.appendChild(a);
    return li;
  }

  function buildAsideFooter(footer) {
    const wrap = el('div', 'shell-aside-footer');

    if (footer.sectionTitle) {
      const t = el('div', 'shell-aside-footer-title');
      t.textContent = footer.sectionTitle;
      wrap.appendChild(t);
    }

    const link = document.createElement('a');
    link.className = 'shell-aside-footer-link';
    link.href = 'javascript:void(0)';
    link.innerHTML = `
      <i class="${footer.icon || 'fa-solid fa-arrow-right-from-bracket'}"></i>
      <span>${escapeHtml(footer.label || '')}</span>
    `;
    link.addEventListener('click', () => switchPortal(footer.targetMode));

    wrap.appendChild(link);
    return wrap;
  }

  // ----------------------------------------
  // 跨端切换入口
  // ----------------------------------------
  function switchMode(targetApp) {
    if (state.app === targetApp) return;
    const dest = entryUrlOf(targetApp);
    if (!dest) return;
    softSwitchApp(targetApp, dest, { history: 'push' });
  }

  function switchPortal(target) {
    if (target === 'admin') {
      softSwitchApp('admin', entryUrlOf('admin'), { history: 'push' });
      return;
    }
    const targetApp = readUserViewMode();
    softSwitchApp(targetApp, entryUrlOf(targetApp), { history: 'push' });
  }

  function entryUrlOf(app) {
    if (app === 'admin') return '/admin/security/policies.html';
    if (app === 'csp') return '/csp/repositories.html';
    return '/ws/repositories.html';
  }

  function readStoredMode() {
    try { return localStorage.getItem(STORAGE_MODE_KEY); } catch (_) { return null; }
  }

  function el(tag, className) {
    const node = document.createElement(tag);
    if (className) node.className = className;
    return node;
  }

  function escapeHtml(text) {
    if (text == null) return '';
    return String(text)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }
})();

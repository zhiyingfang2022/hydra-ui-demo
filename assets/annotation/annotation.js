(function () {
    const STORAGE_ENABLED_KEY = "hydra.annotation.enabled";
    const STORAGE_EDIT_KEY = "hydra.annotation.edit";
    const STORAGE_DATA_PREFIX = "hydra.annotations:";
    const DATA_URL = "/assets/annotation/annotations.json";
    const DEFAULT_TYPE_OPTIONS = ["交互", "视觉", "文案", "业务规则", "可用性", "信息架构"];

    const FALLBACK_DATA = {
        "/index.html": [
            {
                id: "A-01",
                anchorType: "selector",
                viewId: "view-policy-list",
                target: "[data-anno-id='policy-list-title']",
                title: "策略列表标题",
                type: "信息架构",
                spec: "页面主标题统一使用 20px 粗体，标题文案与侧边导航名称保持一致。",
                acceptance: "进入策略列表后，用户在 3 秒内可识别当前页面定位。",
                placement: "right"
            },
            {
                id: "A-02",
                anchorType: "selector",
                viewId: "view-policy-list",
                target: "[data-anno-id='policy-search-input']",
                title: "策略搜索输入框",
                type: "交互",
                spec: "输入时实时过滤，不需要额外点击搜索按钮；输入内容为空时恢复全部列表。",
                acceptance: "输入关键词后列表即时更新，清空内容后结果恢复完整。",
                placement: "bottom"
            },
            {
                id: "A-03",
                anchorType: "selector",
                viewId: "view-policy-create",
                target: "[data-anno-id='policy-plugin-regex']",
                title: "正则策略配置卡片",
                type: "业务规则",
                spec: "策略开关开启时默认展开参数区；关闭时参数区折叠并置灰展示。",
                acceptance: "切换开关后，卡片状态与文案标签始终一致，无交互冲突。",
                placement: "right"
            },
            {
                id: "A-04",
                anchorType: "selector",
                viewId: "view-audit-log",
                target: "[data-anno-id='audit-filter-bar']",
                title: "审计日志筛选区",
                type: "交互",
                spec: "筛选条件按集群、级别、关键词、时间进行分组，刷新与导出按钮放在同一操作区。",
                acceptance: "用户可从左到右快速完成筛选并执行刷新或导出操作。",
                placement: "bottom"
            },
            {
                id: "A-05",
                anchorType: "selector",
                viewId: "view-audit-log",
                target: "[data-anno-id='audit-export-button']",
                title: "导出操作按钮",
                type: "可用性",
                spec: "导出按钮使用次强调色，与刷新按钮有视觉区分，保持在筛选区右侧固定顺序。",
                acceptance: "用户可在不滚动页面的情况下找到导出入口并触发导出。",
                placement: "left"
            }
        ]
    };

    const state = {
        pagePath: "",
        enabled: false,
        editMode: false,
        placingMode: false,
        annotations: [],
        dots: [],
        activeId: null,
        initialized: false,
        drag: null,
        lastDragAt: 0
    };

    const dom = {
        root: null,
        overlay: null,
        toggleButton: null,
        editButton: null,
        addButton: null,
        exportButton: null,
        hint: null,
        card: null
    };

    function normalizePath(pathname) {
        if (!pathname) return "/index.html";
        return pathname.endsWith("/") ? pathname + "index.html" : pathname;
    }

    function currentPagePath() {
        return normalizePath(window.location.pathname || "/index.html");
    }

    /** 单页内多视图：与当前可见的 .view-section 对齐，批注只在该视图显示 */
    function getActiveViewId() {
        const active = document.querySelector(".view-section.active");
        return active && active.id ? active.id : null;
    }

    function inferViewIdFromElement(el) {
        if (!el || !el.closest) return null;
        const section = el.closest(".view-section[id]");
        return section && section.id ? section.id : null;
    }

    function inferViewIdForSelector(selector) {
        if (!selector || typeof document === "undefined" || !document.querySelector) return null;
        try {
            const el = document.querySelector(selector);
            return el ? inferViewIdFromElement(el) : null;
        } catch (e) {
            return null;
        }
    }

    function storageDataKey() {
        return STORAGE_DATA_PREFIX + state.pagePath;
    }

    function locatePageAnnotations(map) {
        const pathname = state.pagePath;
        if (map[pathname]) return map[pathname];

        const fileName = pathname.split("/").filter(Boolean).pop() || "index.html";
        const slashName = "/" + fileName;
        if (map[slashName]) return map[slashName];
        if (map[fileName]) return map[fileName];

        const matchedKey = Object.keys(map).find((key) => pathname.endsWith(key));
        return matchedKey ? map[matchedKey] : [];
    }

    function normalizeTypes(item) {
        if (Array.isArray(item.types) && item.types.length) {
            return [...new Set(item.types.filter((t) => typeof t === "string" && t.trim()))];
        }
        if (typeof item.type === "string" && item.type.trim()) {
            return [item.type.trim()];
        }
        return ["交互"];
    }

    function normalizeAnnotation(raw) {
        const item = { ...raw };
        item.anchorType = item.anchorType || (item.target ? "selector" : "absolute");
        item.id = item.id || buildNextId([]);
        item.title = item.title || "新批注";
        item.types = normalizeTypes(item);
        delete item.type;
        item.spec = item.spec || "";
        delete item.acceptance;
        item.placement = item.placement || "right";
        if (!item.viewId && item.anchorType === "selector" && item.target) {
            const inferred = inferViewIdForSelector(item.target);
            if (inferred) item.viewId = inferred;
        }
        if (item.anchorType === "absolute") {
            item.x = clamp01(typeof item.x === "number" ? item.x : 0.5);
            item.y = clamp01(typeof item.y === "number" ? item.y : 0.5);
            if (!item.positionSpace) item.positionSpace = "viewport";
            delete item.target;
        }
        return item;
    }

    function annotationVisibleForCurrentView(annotation) {
        if (!annotation.viewId) return true;
        const active = getActiveViewId();
        if (!active) return true;
        return annotation.viewId === active;
    }

    function readStoredAnnotations() {
        try {
            const raw = localStorage.getItem(storageDataKey());
            if (!raw) return null;
            const parsed = JSON.parse(raw);
            if (!Array.isArray(parsed)) return null;
            return parsed.map(normalizeAnnotation);
        } catch (error) {
            console.warn("annotation local data parse failed", error);
            return null;
        }
    }

    async function loadRemoteAnnotations() {
        try {
            const resp = await fetch(DATA_URL, { cache: "no-store" });
            if (!resp.ok) return locatePageAnnotations(FALLBACK_DATA);
            const data = await resp.json();
            if (!data || typeof data !== "object") return locatePageAnnotations(FALLBACK_DATA);
            return locatePageAnnotations(data);
        } catch (error) {
            console.warn("annotation data load failed", error);
            return locatePageAnnotations(FALLBACK_DATA);
        }
    }

    async function loadAnnotations() {
        const stored = readStoredAnnotations();
        if (stored) return stored;
        const remote = await loadRemoteAnnotations();
        return Array.isArray(remote) ? remote.map(normalizeAnnotation) : [];
    }

    function persistAnnotations() {
        try {
            localStorage.setItem(storageDataKey(), JSON.stringify(state.annotations));
        } catch (error) {
            console.warn("annotation local save failed", error);
        }
    }

    function createNode(tag, className) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        return node;
    }

    function clamp01(value) {
        if (value < 0) return 0;
        if (value > 1) return 1;
        return value;
    }

    /** 当前视图所在的主滚动容器（如 main 内容区） */
    function getAnnotationScrollRoot() {
        const activeView = document.querySelector(".view-section.active");
        let el = activeView || document.querySelector("main");
        while (el && el !== document.body) {
            const style = window.getComputedStyle(el);
            const oy = style.overflowY;
            const ox = style.overflowX;
            const scrollableY = (oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1;
            const scrollableX = (ox === "auto" || ox === "scroll") && el.scrollWidth > el.clientWidth + 1;
            if (scrollableY || scrollableX) return el;
            el = el.parentElement;
        }
        return document.scrollingElement || document.documentElement;
    }

    function getScrollContentMetrics(root) {
        const contentWidth = Math.max(root.scrollWidth, root.clientWidth, 1);
        const contentHeight = Math.max(root.scrollHeight, root.clientHeight, 1);
        return { contentWidth, contentHeight };
    }

    function clientToContentRatio(clientX, clientY, root) {
        const scrollRoot = root || getAnnotationScrollRoot();
        const rect = scrollRoot.getBoundingClientRect();
        const { contentWidth, contentHeight } = getScrollContentMetrics(scrollRoot);
        const contentX = scrollRoot.scrollLeft + (clientX - rect.left);
        const contentY = scrollRoot.scrollTop + (clientY - rect.top);
        return {
            x: clamp01(contentX / contentWidth),
            y: clamp01(contentY / contentHeight)
        };
    }

    function viewportRectFromContentRatio(annotation) {
        const root = getAnnotationScrollRoot();
        const rect = root.getBoundingClientRect();
        const { contentWidth, contentHeight } = getScrollContentMetrics(root);
        const contentX = annotation.x * contentWidth;
        const contentY = annotation.y * contentHeight;
        const viewportLeft = rect.left + contentX - root.scrollLeft;
        const viewportTop = rect.top + contentY - root.scrollTop;
        const hidden =
            viewportTop < rect.top - 48 ||
            viewportTop > rect.bottom + 48 ||
            viewportLeft < rect.left - 64 ||
            viewportLeft > rect.right + 64;
        return {
            top: viewportTop - 12,
            left: viewportLeft - 18,
            width: 36,
            height: 24,
            hidden
        };
    }

    function viewportRectFromViewportRatio(annotation) {
        const x = Math.round(annotation.x * window.innerWidth);
        const y = Math.round(annotation.y * window.innerHeight);
        return { top: y - 12, left: x - 18, width: 36, height: 24, hidden: false };
    }

    function getAnnotationById(id) {
        return state.annotations.find((item) => item.id === id) || null;
    }

    function getDotEntryById(id) {
        return state.dots.find((item) => item.annotation.id === id) || null;
    }

    function buildNextId(existing) {
        const ids = existing.map((item) => item.id || "");
        let max = 0;
        ids.forEach((id) => {
            const match = /^A-(\d+)$/.exec(id);
            if (!match) return;
            max = Math.max(max, Number(match[1]));
        });
        return `A-${String(max + 1).padStart(2, "0")}`;
    }

    function clearHighlights() {
        document.querySelectorAll(".ann-target-highlight").forEach((el) => {
            el.classList.remove("ann-target-highlight");
        });
    }

    function closeCard() {
        if (dom.card) dom.card.remove();
        dom.card = null;
        state.activeId = null;
        state.dots.forEach(({ dot }) => dot.classList.remove("active"));
        clearHighlights();
    }

    function resolveCardPosition(dotRect, placement) {
        const margin = 10;
        const cardWidth = Math.min(360, window.innerWidth - 32);
        const cardHeight = state.editMode ? 300 : 200;
        let top = dotRect.top + dotRect.height + margin;
        let left = dotRect.left;

        if (placement === "top") top = dotRect.top - cardHeight - margin;
        if (placement === "left") {
            left = dotRect.left - cardWidth - margin;
            top = dotRect.top;
        }
        if (placement === "right") {
            left = dotRect.left + dotRect.width + margin;
            top = dotRect.top;
        }

        if (left + cardWidth > window.innerWidth - 8) left = window.innerWidth - cardWidth - 8;
        if (left < 8) left = 8;
        if (top + cardHeight > window.innerHeight - 8) top = window.innerHeight - cardHeight - 8;
        if (top < 8) top = 8;
        return { top, left };
    }

    function dotRectByAnnotation(annotation) {
        if (annotation.anchorType === "absolute") {
            if (annotation.positionSpace === "content") {
                return viewportRectFromContentRatio(annotation);
            }
            return viewportRectFromViewportRatio(annotation);
        }

        const target = document.querySelector(annotation.target || "");
        if (!target || !target.isConnected) return null;
        const rect = target.getBoundingClientRect();
        if (rect.width === 0 || rect.height === 0) return null;
        return {
            top: Math.max(8, rect.top - 10),
            left: Math.min(window.innerWidth - 52, Math.max(8, rect.right - 18)),
            width: 36,
            height: 24,
            hidden: false
        };
    }

    function formatTypesDisplay(annotation) {
        const types = normalizeTypes(annotation);
        return types.length ? types.join("、") : "-";
    }

    function openReadonlyCard(annotation, dotEl, targetEl) {
        const card = createNode("div", "ann-card");
        card.innerHTML = `
            <div class="ann-card-title">
                <span class="ann-card-id">${annotation.id}</span>
                <span>${annotation.title || "模块标注"}</span>
            </div>
            <div class="ann-card-field"><span class="ann-card-label">类型</span>${formatTypesDisplay(annotation)}</div>
            <div class="ann-card-field ann-card-field-block">
                <span class="ann-card-label">标准</span>
                <div class="ann-card-multiline">${escapeHtml(annotation.spec || "-")}</div>
            </div>
        `;
        if (targetEl) targetEl.classList.add("ann-target-highlight");
        return card;
    }

    function buildTypeCheckboxesHtml(annotation) {
        const selected = new Set(normalizeTypes(annotation));
        const options = [...new Set([...DEFAULT_TYPE_OPTIONS, ...selected])];
        return options
            .map((opt) => {
                const checked = selected.has(opt) ? "checked" : "";
                return `<label class="ann-type-option"><input type="checkbox" value="${escapeHtml(opt)}" ${checked}>${escapeHtml(opt)}</label>`;
            })
            .join("");
    }

    function readTypesFromCard(card) {
        const wrap = card.querySelector("[data-field='types']");
        if (!wrap) return ["交互"];
        const checked = Array.from(wrap.querySelectorAll('input[type="checkbox"]:checked')).map((input) => input.value);
        return checked.length ? checked : ["交互"];
    }

    function openEditCard(annotation, targetEl, dotEl) {
        const card = createNode("div", "ann-card ann-card-edit");
        card.innerHTML = `
            <div class="ann-card-title">
                <span class="ann-card-id">${annotation.id}</span>
                <span>编辑批注</span>
            </div>
            <label class="ann-form-label">标题</label>
            <input class="ann-form-input" data-field="title" value="${escapeHtml(annotation.title || "")}">
            <label class="ann-form-label">类型（可多选）</label>
            <div class="ann-type-checkboxes" data-field="types">${buildTypeCheckboxesHtml(annotation)}</div>
            <label class="ann-form-label">标准说明</label>
            <textarea class="ann-form-input ann-form-textarea" data-field="spec">${escapeHtml(annotation.spec || "")}</textarea>
            <div class="ann-card-actions">
                <button type="button" data-action="delete" class="ann-btn danger">删除</button>
                <div class="ann-card-actions-right">
                    <button type="button" data-action="cancel" class="ann-btn">取消</button>
                    <button type="button" data-action="save" class="ann-btn primary">保存</button>
                </div>
            </div>
        `;
        if (targetEl) targetEl.classList.add("ann-target-highlight");

        function applySave() {
            const titleEl = card.querySelector("[data-field='title']");
            const specEl = card.querySelector("[data-field='spec']");
            annotation.title = titleEl ? titleEl.value.trim() || "新批注" : annotation.title;
            annotation.types = readTypesFromCard(card);
            delete annotation.type;
            delete annotation.acceptance;
            annotation.spec = specEl ? specEl.value.trim() : annotation.spec;
            annotation.updatedAt = Date.now();
            persistAnnotations();
            if (dotEl) setDotVisual(dotEl, annotation);
            closeCard();
        }

        card.addEventListener("click", (event) => {
            const actionEl = event.target && event.target.closest ? event.target.closest("[data-action]") : null;
            if (!actionEl || !card.contains(actionEl)) return;
            const action = actionEl.dataset.action;
            if (!action) return;
            event.preventDefault();
            event.stopPropagation();
            if (action === "cancel") {
                closeCard();
                return;
            }
            if (action === "delete") {
                deleteAnnotation(annotation.id);
                closeCard();
                return;
            }
            if (action === "save") {
                applySave();
            }
        });
        return card;
    }

    function escapeHtml(text) {
        return String(text)
            .replace(/&/g, "&amp;")
            .replace(/</g, "&lt;")
            .replace(/>/g, "&gt;")
            .replace(/"/g, "&quot;");
    }

    function openCard(annotation, dotEl) {
        closeCard();

        state.activeId = annotation.id;
        dotEl.classList.add("active");

        let targetEl = null;
        if (annotation.anchorType === "selector" && annotation.target) {
            targetEl = document.querySelector(annotation.target);
        }

        const card = state.editMode ? openEditCard(annotation, targetEl, dotEl) : openReadonlyCard(annotation, dotEl, targetEl);
        const dotRect = dotEl.getBoundingClientRect();
        const { top, left } = resolveCardPosition(dotRect, annotation.placement || "right");
        card.style.top = `${top}px`;
        card.style.left = `${left}px`;
        dom.overlay.appendChild(card);
        dom.card = card;
    }

    function deleteAnnotation(id) {
        const index = state.annotations.findIndex((item) => item.id === id);
        if (index < 0) return;
        state.annotations.splice(index, 1);
        persistAnnotations();
        renderDots();
    }

    function setDotVisual(dot, annotation) {
        dot.textContent = annotation.id;
        dot.title = annotation.title || annotation.id;
        dot.classList.toggle("editable", state.editMode && annotation.anchorType === "absolute");
    }

    function startDrag(event, annotation) {
        if (!state.enabled || !state.editMode || annotation.anchorType !== "absolute") return;
        event.preventDefault();
        event.stopPropagation();
        state.drag = {
            id: annotation.id,
            moved: false
        };
        document.body.classList.add("ann-dragging");
    }

    function updateDrag(clientX, clientY) {
        if (!state.drag) return;
        const annotation = getAnnotationById(state.drag.id);
        if (!annotation) return;
        if (annotation.positionSpace === "content") {
            const coords = clientToContentRatio(clientX, clientY);
            annotation.x = coords.x;
            annotation.y = coords.y;
        } else {
            annotation.x = clamp01(clientX / window.innerWidth);
            annotation.y = clamp01(clientY / window.innerHeight);
        }
        state.drag.moved = true;
        reflow();
    }

    function stopDrag() {
        if (!state.drag) return;
        if (state.drag.moved) {
            const annotation = getAnnotationById(state.drag.id);
            if (annotation) annotation.updatedAt = Date.now();
            persistAnnotations();
            state.lastDragAt = Date.now();
        }
        state.drag = null;
        document.body.classList.remove("ann-dragging");
    }

    function bindDotEvents(dot, annotation) {
        dot.addEventListener("click", (event) => {
            event.stopPropagation();
            if (Date.now() - state.lastDragAt < 150) return;
            openCard(annotation, dot);
        });
        dot.addEventListener("pointerdown", (event) => startDrag(event, annotation));
    }

    function reflow() {
        if (!state.enabled || !dom.overlay) return;

        state.dots.forEach(({ annotation, dot }) => {
            if (!annotationVisibleForCurrentView(annotation)) {
                dot.style.display = "none";
                return;
            }
            const rect = dotRectByAnnotation(annotation);
            if (!rect || rect.hidden) {
                dot.style.display = "none";
                return;
            }
            dot.style.display = "inline-flex";
            dot.style.alignItems = "center";
            dot.style.justifyContent = "center";
            dot.style.top = `${rect.top}px`;
            dot.style.left = `${rect.left}px`;

            if (state.activeId === annotation.id && dom.card) {
                const pos = resolveCardPosition(dot.getBoundingClientRect(), annotation.placement || "right");
                dom.card.style.top = `${pos.top}px`;
                dom.card.style.left = `${pos.left}px`;
            }
        });

        if (state.activeId && dom.card) {
            const ann = getAnnotationById(state.activeId);
            if (ann && !annotationVisibleForCurrentView(ann)) closeCard();
        }
    }

    function renderDots(keepActiveId) {
        closeCard();
        dom.overlay.innerHTML = "";
        state.dots = [];

        state.annotations.forEach((annotation) => {
            const dot = createNode("button", "ann-dot");
            dot.type = "button";
            setDotVisual(dot, annotation);
            bindDotEvents(dot, annotation);
            dom.overlay.appendChild(dot);
            state.dots.push({ annotation, dot });
        });

        reflow();
        if (keepActiveId) {
            const entry = getDotEntryById(keepActiveId);
            if (entry) openCard(entry.annotation, entry.dot);
        }
    }

    function setHint(text) {
        if (!dom.hint) return;
        dom.hint.textContent = text;
        dom.hint.style.display = text ? "block" : "none";
    }

    function setEnabled(enabled) {
        state.enabled = enabled;
        if (dom.overlay) dom.overlay.style.display = enabled ? "block" : "none";
        if (dom.toggleButton) {
            dom.toggleButton.classList.toggle("active", enabled);
            dom.toggleButton.textContent = enabled ? "批注开启" : "批注关闭";
        }
        if (!enabled) {
            closeCard();
            state.placingMode = false;
            setHint("");
        } else {
            reflow();
        }
        updateToolButtons();
        localStorage.setItem(STORAGE_ENABLED_KEY, enabled ? "1" : "0");
    }

    function setEditMode(enabled) {
        state.editMode = enabled;
        if (!enabled) {
            state.placingMode = false;
            setHint("");
        }
        dom.root.classList.toggle("ann-edit-mode", enabled);
        updateToolButtons();
        renderDots(state.activeId);
        localStorage.setItem(STORAGE_EDIT_KEY, enabled ? "1" : "0");
    }

    function setPlacingMode(enabled) {
        if (!state.enabled || !state.editMode) return;
        state.placingMode = enabled;
        dom.root.classList.toggle("ann-placing-mode", enabled);
        setHint(enabled ? "编辑模式：点击页面任意位置添加新批注" : "");
        updateToolButtons();
    }

    function updateToolButtons() {
        if (dom.editButton) {
            dom.editButton.classList.toggle("active", state.editMode);
            dom.editButton.disabled = !state.enabled;
        }
        if (dom.addButton) {
            dom.addButton.classList.toggle("active", state.placingMode);
            dom.addButton.disabled = !state.enabled || !state.editMode;
        }
        if (dom.exportButton) dom.exportButton.disabled = !state.enabled;
    }

    function createToolbar() {
        const wrap = createNode("div", "ann-toggle-wrap");
        const label = createNode("span", "ann-label");
        label.textContent = "原型批注";

        const toggleBtn = createNode("button", "ann-toggle-btn");
        toggleBtn.type = "button";
        toggleBtn.addEventListener("click", () => setEnabled(!state.enabled));

        const editBtn = createNode("button", "ann-toggle-btn");
        editBtn.type = "button";
        editBtn.textContent = "编辑模式";
        editBtn.addEventListener("click", () => {
            if (!state.enabled) return;
            setEditMode(!state.editMode);
        });

        const addBtn = createNode("button", "ann-toggle-btn");
        addBtn.type = "button";
        addBtn.textContent = "新增批注";
        addBtn.addEventListener("click", () => {
            if (!state.enabled || !state.editMode) return;
            setPlacingMode(!state.placingMode);
        });

        const exportBtn = createNode("button", "ann-toggle-btn");
        exportBtn.type = "button";
        exportBtn.textContent = "导出";
        exportBtn.addEventListener("click", exportCurrentPageAnnotations);

        const hint = createNode("div", "ann-hint");
        hint.style.display = "none";

        wrap.appendChild(label);
        wrap.appendChild(toggleBtn);
        wrap.appendChild(editBtn);
        wrap.appendChild(addBtn);
        wrap.appendChild(exportBtn);
        dom.root.appendChild(wrap);
        dom.root.appendChild(hint);

        dom.toggleButton = toggleBtn;
        dom.editButton = editBtn;
        dom.addButton = addBtn;
        dom.exportButton = exportBtn;
        dom.hint = hint;
    }

    function addAnnotationAt(clientX, clientY) {
        const coords = clientToContentRatio(clientX, clientY);
        const annotation = normalizeAnnotation({
            id: buildNextId(state.annotations),
            anchorType: "absolute",
            positionSpace: "content",
            viewId: getActiveViewId() || "view-policy-list",
            x: coords.x,
            y: coords.y,
            title: "新批注",
            types: ["交互"],
            spec: "",
            placement: "right",
            updatedAt: Date.now()
        });

        state.annotations.push(annotation);
        persistAnnotations();
        setPlacingMode(false);
        renderDots(annotation.id);
    }

    function exportCurrentPageAnnotations() {
        const payload = { [state.pagePath]: state.annotations };
        const blob = new Blob([JSON.stringify(payload, null, 2)], { type: "application/json" });
        const fileName = `annotations-${state.pagePath.replace(/[\\/]/g, "_")}-${Date.now()}.json`;
        const url = URL.createObjectURL(blob);
        const link = document.createElement("a");
        link.href = url;
        link.download = fileName;
        document.body.appendChild(link);
        link.click();
        link.remove();
        URL.revokeObjectURL(url);
    }

    function bindEvents() {
        window.addEventListener("resize", reflow);
        window.addEventListener("scroll", reflow, true);

        document.addEventListener("pointermove", (event) => {
            if (!state.drag) return;
            updateDrag(event.clientX, event.clientY);
        });
        document.addEventListener("pointerup", stopDrag);
        document.addEventListener("pointercancel", stopDrag);

        document.addEventListener(
            "click",
            (event) => {
                if (!state.enabled) return;

                if (state.placingMode) {
                    const target = event.target;
                    if (dom.card && dom.card.contains(target)) return;
                    if (target.closest && (target.closest(".ann-toggle-wrap") || target.closest(".ann-hint") || target.closest(".ann-dot"))) return;
                    event.preventDefault();
                    event.stopPropagation();
                    addAnnotationAt(event.clientX, event.clientY);
                    return;
                }

                if (!dom.card) return;
                const target = event.target;
                if (dom.card.contains(target)) return;
                if (target.classList && target.classList.contains("ann-dot")) return;
                closeCard();
            },
            true
        );

        document.addEventListener("keydown", (event) => {
            if (event.key !== "Escape") return;
            if (dom.card) {
                closeCard();
                return;
            }
            if (state.placingMode) setPlacingMode(false);
        });

        if (typeof window.navTo === "function") {
            const originalNavTo = window.navTo;
            window.navTo = function patchedNavTo(viewId) {
                originalNavTo(viewId);
                window.requestAnimationFrame(reflow);
            };
        }
    }

    async function init() {
        if (state.initialized) return;
        state.pagePath = currentPagePath();
        dom.root = document.getElementById("annotation-root");
        if (!dom.root) return; // 等待 shell.js 注入后再 init
        state.initialized = true;

        dom.overlay = createNode("div", "ann-overlay");
        dom.root.appendChild(dom.overlay);
        createToolbar();
        bindEvents();

        state.annotations = await loadAnnotations();
        state.annotations = state.annotations.map((a) => normalizeAnnotation(a));
        persistAnnotations();
        renderDots();

        const storedEnabled = localStorage.getItem(STORAGE_ENABLED_KEY);
        const storedEdit = localStorage.getItem(STORAGE_EDIT_KEY);
        setEnabled(storedEnabled === "1");
        setEditMode(storedEdit === "1");
    }

    async function reloadForPage() {
        if (!state.initialized || !dom.root) {
            await init();
            return;
        }
        state.pagePath = currentPagePath();
        closeCard();
        state.annotations = await loadAnnotations();
        state.annotations = state.annotations.map((a) => normalizeAnnotation(a));
        persistAnnotations();
        renderDots();
        reflow();
    }

    // 首次尝试：DOM 就绪后（页面如果自己有 #annotation-root，立刻初始化）
    document.addEventListener("DOMContentLoaded", init);
    // 兼容 shell.js 异步注入 #annotation-root 的场景
    document.addEventListener("shell:mounted", init);
    // 同端软切换后刷新当前页批注
    document.addEventListener("shell:content-swapped", reloadForPage);
    document.addEventListener("shell:app-switched", reloadForPage);
})();

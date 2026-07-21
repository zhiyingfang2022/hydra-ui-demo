# AGENTS.md — hydra-ui-demo

> 本文件面向在大模型服务平台（DaoCloud Hydra）原型 demo 仓库内执行任务的 AI Agent。  
> README.md 是给人看的，本文件是给 Agent 看的 SOP。

---

## 1. 项目定位

`hydra-ui-demo` 是大模型服务平台（Hydra）的 **PM 用静态高保真原型 demo**，不是生产前端、不接后端。

仓库根目录：`edgecode/hydra-ui-demo/`（相对 `edgecode/`）

三项目对应关系（**全部只读参考，禁止在本任务中改动**）：

| 仓库 | 角色 | 本 Agent 行为 |
| --- | --- | --- |
| `hydra/` | 大模型服务平台**后端**（Go 微服务 + K8s Operator；DCE 5 AI Lab 子产品；atlas 数据库迁移） | 只读，作为字段命名 / 接口形态的参考来源 |
| `hydra-ui/` | 大模型服务平台**生产前端**（Vue 3 + TS + Rsbuild；三端 `csp` / `ws` / `admin`；qiankun 微前端） | 只读，作为菜单结构、模块命名、字段类型的参考来源 |
| `hydra-ui-demo/` | **PM 原型 demo**（纯静态 HTML + Tailwind CSS + Font Awesome；`shell.js` 注入顶栏/侧栏） | 本任务主战场 |

边界（**严禁违反**）：

- 只改 demo 内的 HTML / CSS / JS / 静态资源；**不接后端 API**，所有数据走 mock。
- 不动 `hydra/`、`hydra-ui/` 任何文件，不向 `hydra-ui` 提交任何代码。
- 不引入 Vue / React / 任何打包工具 / 任何包管理器运行时（保持纯静态）。
- 不删除 `assets/layout/menu.json` 中 `implemented: true` 的菜单项（代表已上线功能）。

---

## 2. 三端约定

`hydra-ui` 与 `hydra-ui-demo` 共用三端：`admin`（运维管理） / `ws`（普通用户 · Workspace） / `csp`（普通用户 · CSP）。

目录与 `menu.json` 路径对应：

| 端 | 目录 | `menu.json` 节点 |
| --- | --- | --- |
| admin | `hydra-ui-demo/admin/<feature>/` | `apps.admin.items` |
| ws | `hydra-ui-demo/ws/<feature>/` | `apps.ws.items` |
| csp | `hydra-ui-demo/csp/<feature>/` | `apps.csp.items` |

跨端复用模块（如 `ai-gateway` 在 admin 与 ws 都存在）放 `hydra-ui-demo/assets/<feature>/`，各端页面只放端特有内容。

入口落地页：
- admin → `/admin/security/policies.html`（demo 中"安全"是 isNew 簇，目前用其作为 admin 入口）
- ws → `/ws/repositories.html`
- csp → `/csp/repositories.html`

根入口 `index.html` 读 `localStorage.hydraDemo.mode` 自动跳转，默认 ws。

---

## 3. 菜单系统

**单一数据源**：[assets/layout/menu.json](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/assets/layout/menu.json)

`shell.js` 通过 `fetch('/assets/layout/menu.json')` 加载菜单（**这就是 demo 必须 HTTP 协议访问、不能 `file://` 双击** 的根本原因）。

菜单项字段：

| 字段 | 含义 | 副作用 |
| --- | --- | --- |
| `id` | 唯一标识；必须与页面 `data-active` 完全一致 | 决定 `shell.js` 中高亮、软切换后的 active 项 |
| `title` | 菜单显示文字 | — |
| `icon` | Font Awesome 类名（如 `fa-solid fa-shield-halved`） | 渲染在菜单项左侧 |
| `href` | 目标 html 路径 | 不填 → 不可点（已上线占位） |
| `implemented: true` | 真实已上线功能 | 菜单项不可点，hover tooltip "本功能已上线，详见生产环境" |
| `isNew: true` | demo 新增/迭代功能 | 菜单项加蓝色「新」角标，可点 |
| `landing: true` | 模式入口落地页 | 可点但 hover 显示已上线提示（已上线入口） |
| `children: []` | 二级子菜单 | 父节点不可点，子项继承 `href`/`implemented`/`isNew` 行为 |
| `footer.targetMode` | 侧栏底部跳转目标，`user` / `admin` | 普通用户 ↔ 运维管理 切换 |

新增/迭代菜单项最小集：

```json
{
  "id": "AdminSecurityXxx",
  "title": "新增功能",
  "href": "/admin/security/xxx.html",
  "isNew": true
}
```

`id` 命名规范：`<端前缀><模块名><功能>`，例 `AdminSecurityPolicies`、`AdminAIGatewayPools`、`CspApiKeys`。

---

## 4. HTML 模板

页面文件位于 `<端目录>/<feature>/<page>.html`。

`<head>` 引入顺序（**严格遵守**，否则 shell / annotation / tailwind 初始化时机会乱）：

```html
<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>页面名</title>

  <!-- 1. Tailwind CDN -->
  <script src="https://cdn.tailwindcss.com"></script>
  <!-- 2. Font Awesome -->
  <link rel="stylesheet" href="https://cdnjs.cloudflare.com/ajax/libs/font-awesome/6.4.0/css/all.min.css">
  <!-- 3. 共享布局样式 -->
  <link rel="stylesheet" href="/assets/layout/shell.css">
  <!-- 4. 批注样式 -->
  <link rel="stylesheet" href="/assets/annotation/annotation.css">
  <!-- 5. 业务样式（模块级） -->
  <link rel="stylesheet" href="/assets/<feature>/<feature>.css">
  <link rel="stylesheet" href="/<端>/<feature>/<feature>.css">

  <!-- 6. shell 注入：data-app / data-active / data-page-title 三件套 -->
  <script defer src="/assets/layout/shell.js"
          data-app="admin|ws|csp"
          data-active="<与 menu.json 的 id 完全一致>"
          data-page-title="<浏览器标题>"></script>
  <!-- 7. 业务脚本（数据 / 工具） -->
  <script defer src="/<端>/<feature>/<feature>.js"></script>
  <!-- 8. 批注系统 -->
  <script defer src="/assets/annotation/annotation.js"></script>
</head>
<body>
  <!-- 9. 正文只能写这一个 div，顶栏/侧栏由 shell.js 注入 -->
  <div id="page-content" class="p-6">
    <!-- 业务内容；关键节点加 data-anno-id 用于挂批注锚点 -->
  </div>
</body>
</html>
```

可复制的参考模板：
- 列表页：[admin/security/policies.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policies.html)
- 详情页：[admin/security/policy-detail.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policy-detail.html)
- 表单/创建页：[admin/security/policy-create.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policy-create.html)
- 复杂表单：[admin/ai-gateway/pool-create.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/ai-gateway/pool-create.html)

---

## 5. 标准开发流程（每次原型迭代任务都走一遍）

```
① 对齐需求：与 PM 明确目标用户、入口、关键交互、状态/异常
② 写 PRD：在 docs/PRD-xxx.md 落地（参考现有 PRD 章节结构）
③ 加菜单：assets/layout/menu.json 的 apps.<端>.items 增加 {id,title,href,isNew:true}；二级放 children
④ 建 HTML：按 §4 模板新建 <href 路径>.html，挂 data-anno-id
⑤ 写 mock：assets/<feature>/data.js 暴露 window.Hydra<Feature>；表单调入参、列表分页、详情聚合
⑥ 写业务脚本：<端>/<feature>/<feature>.js 渲染列表/表单/详情，调用 window.Hydra<Feature>
⑦ 预置批注：assets/annotation/annotations.json 增加该 html 路径下的批注数组
⑧ 自检：跑 §11 验收清单
⑨ 部署：pnpm install && npm run deploy:cf
```

PRD 文档位置与命名：`docs/PRD-<中文功能名>.md`，与 html 路径一一对应（例：[PRD-策略管理.md](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/docs/PRD-策略管理.md) → `/admin/security/policies.html`）。

---

## 6. Mock 数据约定

- 禁用真实 API（含 `fetch` 到任何后端）；所有数据来自 `assets/<feature>/data.js`。
- 数据对象挂到 `window.Hydra<Feature>`（参考 `window.HydraSecurity`）。
- 字段命名贴近 `hydra-ui/src/apps/<端>/views/<模块>/service.ts` 的入参/出参名，方便后续生产端对接。
- 列表型数据至少 6 条，覆盖正常 / 异常 / 边界（如：进行中 / 失败 / 已停用）。
- 详情型数据可由列表项的 `id` 索引查得。
- 表单提交无需持久化，弹 toast "已提交（mock）" 即可。

---

## 7. 交互与样式

- 仅使用 Tailwind utility class + `shell.css` 提供的设计 token（颜色、圆角、字号变量）。
- Font Awesome 6.4+ 图标，类名格式 `fa-solid fa-<name>` / `fa-regular fa-<name>`。
- 表格：使用 `overflow-x-auto` 包裹，移动端横向滚动，不引入响应式表格库。
- 状态徽标：参考 `security.js` 中 `PLUGIN_BADGE_COLORS` 模式（`bg-<color>-100 text-<color>-600`）。
- 抽屉/弹窗：自实现（参考 `ai-gateway-auto-routing.html` 里的 `example-drawer`），**不引第三方 UI 库**。
- 国际化：当前 demo 不做多语，文案直接中文写在 HTML/JS 里。

---

## 8. 本地预览

由于 `shell.js` 通过 `fetch('/assets/layout/menu.json')` 加载菜单，必须 HTTP 协议访问。

```bash
# 方式 A：Python 自带
python3 -m http.server 8080

# 方式 B：Node
npx serve . -l 8080
```

进入 `http://localhost:8080/` 会自动跳到默认入口（ws 模式）。  
**禁止**用 `file://` 双击 html，会因为跨域/CORS 拿不到 menu.json 而菜单空白。

---

## 9. 部署

Cloudflare Pages，项目名 `hydra-ui-demo`，分支 `main`。

```bash
pnpm install            # 仅首次或 wrangler 升级时
npm run deploy:cf       # = wrangler pages deploy . --project-name=hydra-ui-demo --branch=main
```

生效后访问：
- 入口：`https://hydra-ui-demo.pages.dev/`
- 策略管理：`https://hydra-ui-demo.pages.dev/admin/security/policies.html`
- AI 网关（admin）：`https://hydra-ui-demo.pages.dev/admin/ai-gateway/pools.html`

PR → `main` 即触发部署。

---

## 10. 严禁清单

1. **不接后端**（不写 fetch 到任何业务后端，mock 数据只来自 `assets/`）。
2. **不引入** Vue / React / 任何打包工具 / 任何包管理器运行时（保持纯静态）。
3. **不改** `hydra/`、`hydra-ui/`、根目录其他子项目。
4. **不删** `assets/layout/menu.json` 中 `implemented: true` 的菜单项（代表已上线功能）。
5. **不绕过** `shell.js` 手写顶栏 / 侧栏；页面正文必须只写 `<div id="page-content">`。
6. **不直接编辑** `assets/layout/menu.json` 的 `_doc` 字段（流程说明，写在 AGENTS.md）。
7. **不引入** 第三方 UI 组件库（Element Plus、Ant Design 等）。
8. **不写入** 真实凭证、API Key、生产地址到任何文件。

---

## 11. 验收清单（每页必跑）

落地新页面/新功能后逐项确认：

- [ ] `data-app` / `data-active` / `data-page-title` 三件套与 `menu.json` 对应项完全一致
- [ ] 顶栏三端切换（admin ↔ ws ↔ csp）可用，软切换后侧栏高亮正确
- [ ] 浏览器后退/前进按钮工作正常
- [ ] 关键节点已挂 `data-anno-id`（标题、搜索、操作按钮、表单字段、状态徽标等）
- [ ] mock 数据能驱动列表 / 详情 / 创建 / 编辑 / 删除五条链路
- [ ] 表单提交弹 toast，不刷整页
- [ ] 空数据态有占位（"暂无数据"）
- [ ] 异常态有占位（接口失败占位用 mock 中 `__simulateError: true` 项触发）
- [ ] 移动端（窄屏 ≤ 375px）表格横向滚动不崩
- [ ] 浏览器 DevTools Console 无 404、无未捕获异常
- [ ] `python3 -m http.server 8080` 启动后用浏览器真实跑通一遍

---

## 12. 已有参考（可复制的模板页）

| 类型 | 路径 | 说明 |
| --- | --- | --- |
| 入口跳转页 | [index.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/index.html) | 按 localStorage 模式跳转到三端入口 |
| 普通用户 WS 落地 | [ws/repositories.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/ws/repositories.html) | WS 端入口页 |
| 普通用户 CSP 落地 | [csp/repositories.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/csp/repositories.html) | CSP 端入口页 |
| 列表页 | [admin/security/policies.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policies.html) | 策略管理列表 |
| 详情页 | [admin/security/policy-detail.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policy-detail.html) | 策略管理详情 |
| 表单/创建页 | [admin/security/policy-create.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/security/policy-create.html) | 策略创建/编辑 |
| 复杂表单 | [admin/ai-gateway/pool-create.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/admin/ai-gateway/pool-create.html) | 自动路由池创建 |
| 跨端软切换范例 | [ai-gateway-auto-routing.html](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/ai-gateway-auto-routing.html) | 抽屉/复杂交互参考 |

已有 PRD 文档：

- [PRD-策略管理.md](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/docs/PRD-策略管理.md)
- [PRD-安全审计日志.md](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/docs/PRD-安全审计日志.md)
- [PRD-AI网关Auto路由.md](file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/docs/PRD-AI网关Auto路由.md)

---

## 13. 接到原型迭代任务时的最小执行模板

```
1. 对齐需求 → 写 docs/PRD-xxx.md
2. 改 assets/layout/menu.json（id + href + isNew:true）
3. 新建 <href 路径>.html（按 §4 模板）
4. assets/<feature>/ 下加 css/js/mock
5. 在 assets/annotation/annotations.json 预置批注（或在浏览器里加）
6. 跑 §11 验收清单
7. python3 -m http.server 8080 浏览器自测
8. npm run deploy:cf
```

---

读 `README.md` 给人看的部分，读 `AGENTS.md` 给 Agent 用的 SOP。两者互补，不重复。

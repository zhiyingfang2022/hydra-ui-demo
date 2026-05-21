# hydra-ui-demo

DaoCloud 大模型平台（Hydra）原型工程。承载新增功能 / 功能迭代的 **PRD + 高保真原型**，菜单结构与生产环境 `hydra-ui` 保持一致，便于研发、测试评审。

## 目录结构

```
hydra-ui-demo/
├── index.html                       # 入口跳转页：按 localStorage 中的模式跳到对应入口（默认 WS）
├── admin/                           # 运维管理（对齐 hydra-ui /admin）
│   └── security/                    # 安全（新增）
│       ├── policies.html            # 策略管理 · 列表
│       ├── policy-create.html       # 策略管理 · 创建 / 编辑（?name=xxx）
│       ├── policy-detail.html       # 策略管理 · 详情（?name=xxx）
│       ├── audit-log.html           # 安全审计日志
│       ├── security.css             # 安全模块共用样式
│       └── security.js              # 安全模块共用数据与工具
├── ws/                              # 普通用户视图 · Workspace
│   └── repositories.html            # 模型广场（已上线占位 + 入口落地页）
├── csp/                             # 普通用户视图 · CSP
│   └── repositories.html            # 模型广场（已上线占位）
├── ai-gateway-auto-routing.html     # AI 网关 Auto 路由原型（待 Phase 2 重构，菜单暂不挂）
├── assets/
│   ├── layout/                      # 共享布局
│   │   ├── menu.json                # ★ 单一菜单数据源（admin / ws / csp 三套）
│   │   ├── shell.css                # 顶栏 + 侧边栏 + 占位页样式
│   │   └── shell.js                 # 注入顶栏 + 侧边栏 + 模式切换
│   └── annotation/                  # 批注系统（评审用）
└── docs/                            # PRD 文档
    ├── PRD-策略管理.md
    ├── PRD-安全审计日志.md
    └── PRD-AI网关Auto路由.md
```

## 菜单与导航

* **三个端**：与真实 `hydra-ui` 一致 —— `admin`（运维管理）、`ws`（普通用户视图 / Workspace）、`csp`（普通用户视图 / CSP）。
* **顶部右上角**：在普通用户视图下显示 `CSP / Workspace` 切换。
* **侧栏底部**：普通用户视图 ↔ 运维管理 切换（demo 中**默认最高权限**，无须模拟登录）。
* **已上线功能**：菜单项样式与普通菜单一致、不可点击，hover 显示提示「本功能已上线，详见生产环境」。
* **新增 / 迭代功能**：菜单项带蓝色「新」角标，正常跳转。

## 新增 / 迭代功能的开发流程

1. **写 PRD**：在 `docs/` 下加一份 `PRD-xxx.md`。
2. **加菜单项**：在 `assets/layout/menu.json` 对应 app 下的 `items` 中添加：
   ```json
   { "id": "AdminSecurityXxx", "title": "新增功能", "href": "/admin/security/xxx.html", "isNew": true }
   ```
3. **加原型 html**：参考 `admin/security/policies.html` 的模板，关键 `<head>` 引用：
   ```html
   <script defer src="/assets/layout/shell.js"
           data-app="admin"                  <!-- admin / ws / csp -->
           data-active="AdminSecurityXxx"    <!-- 与 menu.json 的 id 一致 -->
           data-page-title="新增功能"></script>
   <script defer src="/assets/annotation/annotation.js"></script>
   ```
   页面正文只写 `<div id="page-content">...</div>`，顶栏 / 侧边栏由 `shell.js` 注入。
4. **批注（可选）**：在 `assets/annotation/annotations.json` 增加该 html 路径下的批注数组，或者在浏览器里通过批注工具直接添加（自动存到 localStorage，刷新仍在）。

## 本地预览

由于 `shell.js` 通过 `fetch('/assets/layout/menu.json')` 加载菜单，必须 HTTP 协议访问，**不能直接双击 html**。任选其一：

```bash
# Python 自带
python3 -m http.server 8080

# 或 Node 生态
npx serve .
```

打开 `http://localhost:8080/`，会自动跳转到 `普通用户视图 · Workspace · 模型广场`。

## 部署（Cloudflare Pages）

```bash
pnpm install        # 或 npm install
npm run deploy:cf
```

生效后访问：

* 入口：`https://hydra-ui-demo.pages.dev/`
* 策略管理：`https://hydra-ui-demo.pages.dev/admin/security/policies.html`
* AI 网关 Auto 路由原型（Phase 2 重构前为独立页）：`https://hydra-ui-demo.pages.dev/ai-gateway-auto-routing.html`

## 与生产 `hydra-ui` 的对应关系

| Demo 路径                    | 真实 hydra-ui 路由              | 状态                             |
|------------------------------|--------------------------------|----------------------------------|
| `/admin/security/policies`   | （生产无，本 demo 新增）         | 新增原型                          |
| `/admin/security/audit-log`  | （生产无，本 demo 新增）         | 新增原型                          |
| `/admin`                     | `/admin` 下 models / maas-servings / files-storage | 菜单占位、不可点 |
| `/ws`                        | `/ws/:wsId` 下全部菜单           | 仅 `repositories` 落地，其余菜单占位 |
| `/csp`                       | `/` 根路由下 CSP 菜单            | 仅 `repositories` 落地，其余菜单占位 |

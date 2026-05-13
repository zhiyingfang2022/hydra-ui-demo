# Cursor 内置浏览器打开本地 HTML

在 Cursor（与 VS Code 同源）中预览本地 `index.html`，可使用 **Simple Browser（简单浏览器）**，在编辑器内嵌打开页面。

## 操作步骤

1. 按 **⌘⇧P**（macOS）或 **Ctrl+Shift+P**（Windows / Linux）打开**命令面板**。
2. 输入并选择：**Simple Browser: Show**（中文界面可能显示为「简单浏览器: 显示」）。
3. 在地址栏输入本地文件 URL，回车打开：
   - 格式：`file:///绝对路径/文件名.html`
   - 本仓库示例（按你本机实际路径修改）：

     ```text
     file:///Users/fangzhiying/Documents/DC/edgecode/hydra-ui-demo/index.html
     ```

**注意：** `file://` 后必须是三个斜杠 `///`，再接从根目录开始的绝对路径。

## 若 `file://` 下页面异常

部分脚本、模块或安全策略在 `file://` 协议下会受限。可本地起一个静态服务，再在 Simple Browser 里访问 `http://127.0.0.1:端口/`（例如用 `npx serve`、`python -m http.server` 等，按项目习惯选择）。

## 其他方式

- 若安装了 **Live Preview** 等扩展，可在 `index.html` 上通过右键或命令使用扩展提供的预览，效果类似内置预览。
- 使用系统默认浏览器：在访达/资源管理器中双击 HTML，或在终端执行 `open index.html`（macOS），与「内置浏览器」不同，但适合快速查看。

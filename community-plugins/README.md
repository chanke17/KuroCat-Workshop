# 🧩 向 KuroCat 插件市场投稿（`.kuroplugin` v1 开放规范）

KuroCat 插件市场采用与皮肤/饰品/键盘广场一致的 **每款插件独立目录、零冲突 Fork + PR** 架构。请不要手动修改 `community-plugins/index.json`——PR 合并进 `main` 后，GitHub Actions 会自动校验并重建索引上线。

## 两阶段演进设计

同一份 `.kuroplugin` v1 插件包，面向两个阶段无缝复用：

1. **阶段一 · 网页端 WebViewer 实时预览（现已上线）**：插件以独立透明 HTML 浮层运行在 `sandbox="allow-scripts"`（**严禁 `allow-same-origin`**）沙箱 `iframe` 中，通过 `postMessage` 桥接协议与宿主 2.5D 小猫画布双向通信，打开插件市场即可零安装实时试玩、调参和触发事件。
2. **阶段二 · 桌面端可选加载器（后续演进）**：桌面端（macOS `WKWebView` / Windows `WebView2` / Linux `WebKitGTK`）将以完全相同的 `manifest.json`、最小权限白名单和 `KuroPlugin` SDK 协议加载 `.kuroplugin` 单文件包，实现「一次编写，网页预览与桌宠运行双端一致」。

---

## 目录规范

```text
community-plugins/
└── your-plugin-slug/        # 仅小写字母、数字和连字符（2–49 字符），须与 manifest.id 一致
    ├── manifest.json        # 必填：插件元数据、权限声明、默认配置与动态设置 Schema（≤ 32 KB）
    ├── plugin.html          # 必填：沙箱浮层入口，严禁外链远程脚本与网络请求（≤ 256 KB）
    └── preview.png          # 可选：自定义静态/动图预览（.png / .gif / .webp / .jpg，≤ 5 MB）
```

---

## 最小权限白名单安全模型

为彻底保护用户隐私，KuroCat `.kuroplugin` v1 实行 **最小权限白名单** 策略，**严禁提供任何明文按键内容或原始键码读取权限**。插件只能在以下 8 项白名单中按需声明：

| 权限标识 | 说明 |
| --- | --- |
| `events:typing-rhythm` | 仅接收击键节拍、连击数与估算 KPM（绝不含任何明文字符、按键名或键码） |
| `events:hover` | 接收鼠标是否悬停在小猫区域及命中部位（`head` / `body` / `keyboard` / `mouse`） |
| `events:password-state` | 接收当前是否聚焦密码输入框的布尔状态（仅状态信号，不含输入内容） |
| `events:capslock` | 接收 CapsLock 大小写锁定开关状态 |
| `events:skin-swap` | 接收小猫换肤切换事件（前后皮肤 ID 与名称） |
| `events:audio-level` | 接收脱敏后的音量振幅归一化数值（`0.0`–`1.0`） |
| `overlay:render` | 允许在透明沙箱浮层内绘制 UI 组件或特效画布 |
| `cat:visual-state` | 允许向宿主请求受控的小猫视觉状态（如透明度、隐私捂眼、情绪反馈、换肤转场） |

### 沙箱硬约束
- WebViewer 仅开启 `sandbox="allow-scripts"`，**绝不授予 `allow-same-origin`**；
- 宿主同时注入严格 CSP（`default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:`）；
- 校验脚本禁止在 `plugin.html` 中引入外链 `<script src="http...">`、远程 CSS、`fetch` / `XMLHttpRequest` / `WebSocket` / `sendBeacon`、`eval` / `new Function` 或访问 `parent.document` / `window.top`。

---

## `manifest.json` 规范示例

```json
{
  "formatVersion": 1,
  "id": "my-focus-badge",
  "name": "专注状态徽章",
  "nameEn": "Focus Status Badge",
  "version": "1.0.0",
  "author": "你的昵称",
  "authorUrl": "https://github.com/your-id",
  "category": "productivity",
  "description": "根据打字节拍在小猫角落显示专注状态胶囊。",
  "descriptionEn": "Displays a cozy focus pill in the corner based on typing rhythm.",
  "tags": ["效率", "极简"],
  "permissions": ["events:typing-rhythm", "overlay:render"],
  "defaultConfig": {
    "accentColor": "#B45309",
    "showKpm": true
  },
  "settingsSchema": [
    {
      "key": "accentColor",
      "type": "color",
      "label": "主题色",
      "labelEn": "Accent Color"
    },
    {
      "key": "showKpm",
      "type": "boolean",
      "label": "显示实时节拍 KPM",
      "labelEn": "Show Live KPM"
    }
  ],
  "webPreview": {
    "supported": true
  },
  "entry": "plugin.html",
  "createdAt": "2026-12-12"
}
```

- `category` 仅支持：`productivity`（效率）、`fx`（特效）、`visual`（视觉）、`privacy`（隐私）、`stream`（直播）。
- `settingsSchema` 支持控件类型：`boolean`（开关）、`number`（滑块，可设 `min` / `max` / `step` / `unit`）、`select`（下拉/胶囊，需提供 `options`）、`color`（取色器）。
- `webPreview`：声明网页端 WebViewer 预览支持状态：
  - 支持网页预览时填 `{ "supported": true }`，且必须提供合法可加载的 `plugin.html`；
  - 若因依赖操作系统原生能力（如读取前台应用进程、全局窗口置顶等）无法在浏览器沙箱实时预览，必须设置 `"supported": false`，并提供非空中文 `reason`、英文 `reasonEn` 及 `requiredNativeCapabilities` 数组，插件市场会在 WebViewer 舞台向用户明确展示不可预览原因与所需桌面端能力。

---

## 本地校验与索引构建

提交 PR 前请运行零依赖 Node.js 校验脚本（Node 18+）：

```bash
node scripts/validate-plugins.mjs
node scripts/build-plugin-index.mjs
```

> 提 PR 时只需提交 `community-plugins/<your-slug>/` 内的文件，无需手动提交 `community-plugins/index.json` 的变更。

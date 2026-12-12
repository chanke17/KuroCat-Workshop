# 🧩 KuroCat 插件开发与投稿规范（`.kuroplugin` v1）

KuroCat 插件市场采用与皮肤/饰品/键盘广场一致的每款插件独立目录架构。请勿手动修改 `community-plugins/index.json`——合并到 `main` 后，GitHub Actions 会自动校验并重建索引。

## 目录结构

```text
community-plugins/
└── your-plugin-slug/        # 小写字母、数字和连字符（2–49 字符），须与 manifest.id 一致
    ├── manifest.json        # 必填：插件元数据、权限声明、默认配置与 settingsSchema（≤ 32 KB）
    ├── plugin.html          # 支持网页预览时必填：沙箱浮层入口（≤ 256 KB）
    ├── preview.png          # 可选：自定义封面（.png / .gif / .webp / .jpg，≤ 5 MB）
    └── README.md            # 可选：插件说明文档（≤ 64 KB）
```

## 权限白名单与安全边界

为保护用户隐私，宿主按最小权限白名单向插件分发脱敏信号，**宿主不提供明文按键内容或原始键码读取权限**：

| 权限标识 | 说明 |
| --- | --- |
| `events:typing-rhythm` | 接收打字节奏与估算速度（宿主不发送输入字符或键码） |
| `events:hover` | 接收指针是否命中猫咪本体与部位（`head` / `body` / `keyboard` / `mouse`） |
| `events:password-state` | 接收宿主密码体验框是否活跃的布尔信号（不含输入内容） |
| `events:capslock` | 接收大写锁定开关状态（`unknown` / `on` / `off`） |
| `events:skin-swap` | 接收猫咪换肤切换事件 |
| `overlay:render` | 允许在沙箱浮层内渲染界面或特效（设置 `interactiveOverlay: true` 时必须声明） |
| `cat:visual-state` | 允许请求受控的猫咪视觉状态（透明度、隐私姿态、表情情绪、换肤转场） |

### 网页端沙箱边界说明
- 网页预览使用 `<iframe sandbox="allow-scripts">`（**不授予 `allow-same-origin`**），并在可信壳最先注入严格 CSP（`default-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; connect-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline'`），剥离 `<meta http-equiv="refresh">` 与 `<base>`。
- 密码体验框始终由可信宿主 DOM 原生渲染，绝不放入插件 iframe。
- 静态校验（`scripts/validate-plugins.mjs`）用于拦截明显外链、动态执行与导航脚本；请注意静态正则属于辅助检查，社区投稿仍需代码审查。当 `interactiveOverlay: true` 且用户主动聚焦浮窗内部时，浏览器本身允许子文档监听自身焦点内事件，因此不对外宣称浏览器 iframe 可完全拦截焦点内键盘事件。

## `KuroPlugin` SDK v1.1 常用接口

- `KuroPlugin.onInit(cb)`：会话初始化（仅触发一次，不因切换语言重复触发）。
- `KuroPlugin.onConfigChange(cb)`：配置更新回调。
- `KuroPlugin.onStateSync(cb)`：接收宿主确认后的规范 `{ config, runtime, revision, source }` 快照。
- `KuroPlugin.onLocaleChange(cb)`：中英文切换回调（仅重绘文案，不重置运行态）。
- `KuroPlugin.onEvent(name, cb)`：订阅已授权的宿主事件（`typingBeat` / `mouseHover` / `passwordFocus` / `capsLock` / `skinSwap`）。
- `KuroPlugin.patchConfig(patch)` / `KuroPlugin.sendCommand(cmd, payload)`：向宿主提交配置变更或运行命令。
- `KuroPlugin.setCatState(patch)`：请求受控小猫视觉态（需 `cat:visual-state`）。
- `KuroPlugin.requestResize({ width, height })`：可交互浮窗请求宿主有界调整尺寸（宿主按安全边界裁剪并回报 `onResizeAck`）。
- `KuroPlugin.toast(message)`：显示轻提示。

## `settingsSchema` 扩展字段

- `type`：`boolean` / `number` / `select` / `color`（3 位 `#RGB` 自动归一化为 6 位 `#RRGGBB`）
- `widget`：`number` 类型可选 `"duration"`（小时 + 分钟输入与快捷时长预设，配合 `presets: [...]`）
- `group`：可选 `"main"` 或 `"appearance"`（外观组在设置气泡中默认折叠）
- `visibleWhen`：可选 `{ "key": "mode", "equals": "pomodoro" }` 或 `{ "key": "...", "in": [...] }`，按模式动态显隐参数。

## 本地校验与索引检查

```bash
node scripts/validate-plugins.mjs
node scripts/build-plugin-index.mjs --check
```

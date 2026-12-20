# KuroCat Workshop · 皮肤工坊、社区广场与插件市场 🐾

为桌面互动小猫 **[KuroCat](https://github.com/chanke17/KuroCat)** 打造的纯前端创作工坊、社区广场与插件市场。  
无需安装依赖、无需后端服务器，打开网页就能用**自家猫照片**、**手绘插画**或**多图层画笔**做出专属 `.kurocat` 皮肤，在**皮肤 / 饰品 / 键盘广场**一键试玩与下载，还能在全新上线的 **「插件市场（`#plugins`）」** 上传、在线实时预览并投稿 `.kuroplugin` 社区插件！

- 🌐 **[KuroCat 官网 (kurocat.cc)](https://kurocat.cc/)**（[English · KuroCat Official Website](https://kurocat.cc/en/) · [OBS 直播指南](https://kurocat.cc/obs-guide/)）
- 🎨 **在线皮肤工坊**：https://workshop.kurocat.cc/
- ✨ **社区皮肤广场**：https://workshop.kurocat.cc/#plaza
- 🎀 **社区饰品广场**：https://workshop.kurocat.cc/#accessories
- ⌨️ **社区键盘广场**：https://workshop.kurocat.cc/#keyboards
- 🧩 **社区插件市场**：https://workshop.kurocat.cc/#plugins
- 📖 **在线投稿指南（含皮肤 / 饰品 / 键盘 / 插件与 AI Agent 提示词）**：https://workshop.kurocat.cc/#guide

---

## 功能亮点

- **🧩 插件市场（`.kuroplugin` 上传、在线实时预览与社区投稿）**：
  - **4 层极简拖拽实时预览舞台**：以经典小黑猫为中心舞台，点击右上角 **「展开全部插件」** 多选插件后，卡片悬浮在小猫两侧，直接拖拽到小猫身上即可实时叠装生效，底部管理栏支持一键开关、参数调节与下载插件包；
  - **网页沙箱即时体验 & 桌面端能力提示**：网页预览运行在隔离沙箱与最小权限白名单下（不发送明文按键内容），连击粒子、番茄钟、隐私遮眼、大写锁定提示、换肤演出等插件均可在线试玩；依赖系统桌面能力的插件（如前台应用识别）会清晰提示「仅桌面端」及具体原因；
  - **内置「制作插件包」工具**：在插件市场进入 **「展开全部插件 → 制作插件包」**，填写插件信息、声明所需权限并编写或上传 `plugin.html`，实时校验格式后一键导出 `manifest.json`、`plugin.html` 或 `.kuroplugin` 插件包。
- **📷 真猫照片 + 🎨 手绘/板绘猫图一键生成**：
  - **真实猫照片模式**：浏览器本地执行前景分割、双边平滑、抗阴影 CIE Lab 聚类与轮廓拟合，还原自家猫咪的刘海、白肚皮、三花斑块与瞳色；
  - **手绘 / 板绘猫图模式**：专为手绘插画或透明底 PNG 优化，保留平涂原色与清晰边界，自动裁切背景并生成可动 2.5D 小猫。
- **🖌️ 全可见区透明像素图层 & 自由画笔 / 钢笔工具**：
  - 支持分部位透明图层直绘、裁剪蒙版、Alpha 锁定、混合模式、油漆桶、选区变换、自由画笔、钢笔路径与**左右对称镜像**，全程支持 `Ctrl/⌘ + Z` 撤销重做。
- **🎀 18 款内置配饰 + 自定义贴纸上传 + 饰品 / 键盘广场**：
  - 支持上传 **PNG / WebP / JPG / SVG** 贴纸（带自动去纯色底抠图），在 2.5D 画布上直接拖动、缩放、旋转；
  - 在 **饰品广场** 点击 **「佩戴到当前小猫」** 立即试戴，在 **键盘广场** 一键切换与导出 `.kurokb` 65% 机械键盘配色。
- **✨ 社区广场零冲突共建（Fork + PR）**：
  - 支持展示制作人昵称/主页链接、作品简介与标签，皮肤支持 **7 动作在线试玩**、**在工坊二次编辑** 与 **一键下载 `.kurocat`**；未传静态封面图时自动启用实时 2.5D 互动预览。
- **📦 严格规范导出**：与 KuroCat 原生 macOS / Windows / Linux 渲染器 100% 同步。

---

## 仓库目录结构

```text
KuroCat-Workshop/
├── index.html                  # 主页面（工坊、皮肤/饰品/键盘广场、插件市场、投稿指南）
├── styles.css                  # 全站样式与移动端响应式布局
├── i18n.js                     # 简体中文 / English 双语支持
├── app.js / plaza.js           # 工坊主逻辑、路由导航、社区广场与投稿指南
├── renderer.js / spec.js       # 2.5D 小猫渲染引擎与 .kurocat 规范校验
├── plugins.js                  # 插件市场 4 层预览舞台与「制作插件包」工具
├── plugin-viewer.js            # 网页端隔离沙箱预览运行时
├── plugin-sdk.js               # 注入插件沙箱的 KuroPlugin SDK v1.1
├── plugin-schema.js            # .kuroplugin v1 清单与静态安全校验规则
├── community/<slug>/           # 社区皮肤投稿目录（skin.kurocat + meta.json）
├── community-accessories/<slug>/ # 社区饰品投稿目录（accessory.png + meta.json）
├── community-keyboards/<slug>/ # 社区键盘投稿目录（keyboard.json + meta.json）
├── community-plugins/<slug>/   # 社区插件投稿目录（manifest.json + plugin.html），详见 community-plugins/README.md
└── scripts/
    ├── validate-community.mjs  # 校验皮肤 / 饰品 / 键盘投稿
    ├── build-plaza-index.mjs   # 重建社区广场索引
    ├── validate-plugins.mjs    # 校验社区插件清单与入口安全规则
    └── build-plugin-index.mjs  # 检查 / 重建插件市场索引（支持 --check）
```

---

## 向社区广场与插件市场投稿（Fork + PR 或无代码 Issue）

- **皮肤 / 饰品 / 键盘**：点击网页左下角 **「打包投稿文件」**（或广场右上角 **「打包投稿」**）可自动生成对应资源文件与 `meta.json`。
- **插件（`.kuroplugin`）**：进入 **[插件市场](https://workshop.kurocat.cc/#plugins) → 展开全部插件 → 制作插件包**，填写信息、勾选权限并编写或上传 `plugin.html`，即可一键校验并导出 `manifest.json`、`plugin.html` 或 `.kuroplugin`；也可查看 [在线投稿指南](https://workshop.kurocat.cc/#guide) 获取完整分步说明与 AI Agent 一键投稿提示词。

### 方式一：Fork + Pull Request（推荐，合并后自动上架）

每位创作者只需新增自己独立的子目录（`slug` 仅允许小写字母、数字和连字符，2–49 字符）。**皮肤 / 饰品 / 键盘**广场无需修改或提交 `index.json`（合并后由 CI 自动重建）；**社区插件（`community-plugins/`）** 请勿手工编辑 `index.json`，提 PR 前运行 `node scripts/build-plugin-index.mjs` 自动同步 `community-plugins/index.json` 并提交：

- **投稿皮肤**：新增目录 `community/<你的英文slug>/`，放入：
  - `skin.kurocat`（必填，≤ 2 MB）
  - `meta.json`（必填，含 `title`、`author`、`authorUrl` 可选、`description`、`tags`、`createdAt`）
  - `preview.gif` / `preview.webp` / `preview.png`（可选，≤ 5 MB；不放则自动实时 2.5D 预览）
- **投稿饰品**：新增目录 `community-accessories/<你的英文slug>/`，放入：
  - `accessory.png`（必填，透明底 PNG，≤ 1 MB，建议 2× 分辨率 ≤ 1024×1024）
  - `meta.json`（必填，含 `title`、`author`、`description`、`anchor`、`offsetX`、`offsetY`、`scale`、`rotation`、`tags`、`createdAt`）
- **投稿键盘**：新增目录 `community-keyboards/<你的英文slug>/`，放入：
  - `keyboard.json`（必填，≤ 128 KB，`formatVersion: 1`，含 `colors` 8 个 `#RRGGBB` 色值与布尔值 `darkText`）
  - `meta.json`（必填，含 `title`、`author`、`description`、`tags`、`createdAt`）
- **投稿插件（`.kuroplugin`）**：新增目录 `community-plugins/<你的英文slug>/`（目录名须与 `manifest.id` 一致），放入：
  - `manifest.json`（必填，≤ 32 KB，符合 `.kuroplugin` v1 规范；支持网页预览时权限列表须包含 `overlay:render`）
  - `plugin.html`（支持网页预览时必填，≤ 256 KB，不得包含外链脚本/样式、网络请求、`eval`/`new Function`、`<iframe>` 或页面跳转脚本）
  - `preview.png` / `preview.gif` / `preview.webp` / `preview.jpg`（可选，≤ 5 MB）与 `README.md`（可选，≤ 64 KB）；不可放入未允许的额外文件
  - 提 PR 前运行 `node scripts/build-plugin-index.mjs` 同步生成 `community-plugins/index.json`，再运行 `node scripts/validate-plugins.mjs && node scripts/build-plugin-index.mjs --check` 确认零差异

提 PR 后 GitHub Actions（`Validate Community Plaza PR`）会自动运行 `node scripts/validate-community.mjs`、`node scripts/validate-plugins.mjs` 与 `node scripts/build-plugin-index.mjs --check` 校验规范与插件索引一致性；PR 合并到 `main` 后会自动部署到 GitHub Pages！

- 皮肤投稿规范详见：[community/README.md](./community/README.md)
- 插件开发、权限白名单与 SDK v1.1 规范详见：[community-plugins/README.md](./community-plugins/README.md)

### 方式二：不会用 Git？直接填表单或用 AI Agent 投稿

- 🐱 [投稿皮肤 Issue 表单](https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-skin.yml)
- 🎀 [投稿饰品 Issue 表单](https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-accessory.yml)
- ⌨️ [投稿键盘 Issue 表单](https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-keyboard.yml)
- 🧩 **投稿插件**：因插件包含可执行前端代码需经 CI 校验与代码审查，推荐在 [插件市场](https://workshop.kurocat.cc/#plugins) 使用内置 **「制作插件包」** 生成文件，再搭配 [在线投稿指南](https://workshop.kurocat.cc/#guide) 中的 **「投稿插件」AI Agent 提示词** 自动完成 Fork、校验与提交 PR。

---

## 本地运行与索引校验

项目为纯静态 HTML / CSS / JS，零前端构建依赖（校验脚本需 Node.js >= 18）：

```bash
git clone https://github.com/chanke17/KuroCat-Workshop.git
cd KuroCat-Workshop

# 校验社区皮肤 / 饰品 / 键盘投稿（本地预览可再运行 build-plaza-index.mjs，但勿提交其 index.json 变动）
node scripts/validate-community.mjs
node scripts/build-plaza-index.mjs

# 新增或修改社区插件后：先同步生成索引，再校验清单、安全规则与索引零差异（PR 必跑）
node scripts/build-plugin-index.mjs
node scripts/validate-plugins.mjs && node scripts/build-plugin-index.mjs --check

# 本地预览
python3 -m http.server 8765
```

然后在浏览器打开 `http://127.0.0.1:8765/` 即可（访问 `/#plugins` 进入插件市场，访问 `/#guide` 查看投稿指南）。

---

## 导入到 KuroCat 桌面端

1. 点击右上角 **「导出 .kurocat」**（或在皮肤广场点击 **「下载 .kurocat」**、在键盘广场下载 **`.kurokb`**、在插件市场下载 **`.kuroplugin`**）；
2. 对于皮肤：在桌面右键小猫 → **「猫咪皮肤 🐱 → 导入皮肤…」** 打开 **「换装间」**，把 `.kurocat` 文件拖进去（或双击 `.kurocat` 文件直接打开）；
3. 导入的皮肤保存在系统用户数据目录（与软件本体分离），**KuroCat 后续版本更新会自动保留你上传的所有皮肤**，也可以在「猫咪皮肤 → 打开皮肤文件夹（备份）」中随时备份。

---

## 授权协议 / License

[![License: MITNC-1.0](https://img.shields.io/badge/License-MITNC--1.0-red.svg)](./LICENSE)

[MITNC-1.0 (MIT + NO CLAUDE License)](./LICENSE) — `SPDX-License-Identifier: LicenseRef-MITNC-1.0`

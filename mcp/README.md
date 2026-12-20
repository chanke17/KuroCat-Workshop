# KuroCat MCP Server (`kurocat-mcp` v2.0.0)

**[KuroCat](https://kurocat.cc/)** & **[KuroCat 皮肤工坊 / Skin Workshop](https://workshop.kurocat.cc/)** 官方 **Model Context Protocol (MCP)** 服务。

零第三方运行时依赖（纯 Node.js 18+ ESM），直接复用工坊核心规范 [`spec.js`](../spec.js) 作为唯一数据源，确保与桌面端与皮肤工坊 100% 同步。接入任意支持 MCP 的 AI 客户端（**Claude Desktop** / **Cursor** / **Windsurf** / **Antigravity**），即可用自然语言创作、校验并一键安装 **`.kurocat` v2** 2.5D 猫咪皮肤（支持最多 **1024** 条花纹、9 大身体部位坐标系、部位渐变与透明贴图）与 **`.kurokb` v1** 65% 机械键盘主题，或浏览安装社区广场免费作品。

> Official **Model Context Protocol (MCP)** server for **[KuroCat](https://kurocat.cc/)** and **[KuroCat Workshop](https://workshop.kurocat.cc/)**. Zero external npm dependencies (Node.js 18+ ESM), directly powered by `../spec.js` as the single source of truth for `.kurocat` v2 (up to 1024 marks, all v2 parts/gradients/textures) and `.kurokb` v1 keyboard themes.

---

## 快速配置 / Quick Start

### 方式 1：通过 `npx` 一键运行（推荐 / Recommended）

适用于 **Claude Desktop**、**Cursor**、**Windsurf**、**Antigravity** 的 MCP 配置文件：

```json
{
  "mcpServers": {
    "kurocat": {
      "command": "npx",
      "args": ["-y", "kurocat-mcp"]
    }
  }
}
```

### 方式 2：从本地 `KuroCat-Workshop` 仓库运行 / Run from Source

```bash
git clone https://github.com/chanke17/KuroCat-Workshop.git
node KuroCat-Workshop/mcp/server.mjs
```

MCP 客户端配置示例：

```json
{
  "mcpServers": {
    "kurocat": {
      "command": "node",
      "args": ["/path/to/KuroCat-Workshop/mcp/server.mjs"]
    }
  }
}
```

- **Claude Desktop**: `~/Library/Application Support/Claude/claude_desktop_config.json` (macOS) 或 `%APPDATA%\Claude\claude_desktop_config.json` (Windows)
- **Cursor**: `.cursor/mcp.json` 或 Settings → MCP Servers
- **Windsurf**: `~/.codeium/windsurf/mcp_config.json`
- **Antigravity**: MCP Servers 配置面板添加以上 JSON 即可

---

## 可用工具 / Available MCP Tools

| Tool | 说明 / Description |
| :--- | :--- |
| `generate_cat_skin` | 生成并校验 `.kurocat` **v2**（向下兼容 v1）2.5D 猫咪皮肤：支持品种预设、27 项调色板（含异瞳/瞳孔/后腿/肉垫）、19 项体型滑块、64 个贝塞尔分区、最多 **1024** 条笔刷花纹、`partGradients`、`partTextures`、`partTextureOptions` 及贴纸配饰，可选一键安装到本地 KuroCat。 |
| `generate_keyboard_theme` | 生成并校验 `.kurokb` **v1** 65% 机械键盘与鼠标配色主题，自动补全符合工坊广场规范的完整色板，支持一键安装。 |
| `browse_community_plaza` | 实时搜索 `https://workshop.kurocat.cc/` 社区广场的免费猫咪皮肤（`skins`）、2.5D 配饰（`accessories`）、机械键盘主题（`keyboards`）与官方插件（`plugins`）。 |
| `install_community_asset` | 按 `slug` 从社区广场下载并校验 `.kurocat` 或 `.kurokb`，直接安装到 macOS / Windows / Linux 本地 KuroCat 目录。 |
| `list_installed_skins` | 列出当前电脑本地 KuroCat 已安装的自定义 `.kurocat` 皮肤与 `.kurokb` 键盘主题。 |
| `validate_kurocat_json` | 依据 `spec.js` 严格校验任意 `.kurocat`（v1/v2）或 `.kurokb`（v1）JSON，适合导入桌面端或向 `KuroCat-Workshop` 提 PR 前自检。 |

## Resources & Prompts
- **Resources**:
  - `kurocat://spec/skin-format` — 实时同步自 `spec.js` 的 `.kurocat` v2 与 `.kurokb` v1 格式规范摘要
  - `kurocat://plaza/catalog` — `workshop.kurocat.cc` 社区广场实时索引（皮肤 / 配饰 / 键盘 / 插件）
- **Prompts**:
  - `design_my_cat` — 根据真实猫咪描述设计 `.kurocat` v2 皮肤
  - `design_matching_setup` — 设计同风格猫咪皮肤 + 机械键盘桌面套装

## 本地自测 / Running Tests

无需联网，零外部测试框架依赖：

```bash
node mcp/test.mjs
# 或在 mcp/ 目录下运行
npm test
```

## 官方链接 / Official Links
- 皮肤工坊与社区广场 / Workshop & Plaza: https://workshop.kurocat.cc/
- 官网 / Official Website: https://kurocat.cc/
- 仓库 / Repository: https://github.com/chanke17/KuroCat-Workshop

## 协议 / License

[MITNC-1.0 (MIT + NO CLAUDE License)](./LICENSE) — `SPDX-License-Identifier: LicenseRef-MITNC-1.0`

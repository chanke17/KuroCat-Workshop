#!/usr/bin/env node
/**
 * Validates every community plugin submission under:
 *   community-plugins/<slug>/
 *     - manifest.json  (required, <= 32 KB, validated via shared plugin-schema.js)
 *     - plugin.html    (required for webPreview.supported !== false, <= 256 KB, static lint)
 *     - preview.{png,gif,webp,jpg,jpeg} (optional, <= 5 MB)
 *     - README.md      (optional plugin notes, <= 64 KB)
 * Zero third-party dependencies (Node 18+).
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PLUGINS_DIR = path.join(ROOT, 'community-plugins');

const require = createRequire(import.meta.url);
const Schema = require('../plugin-schema.js');

export const ALLOWED_CATEGORIES = Schema.ALLOWED_CATEGORIES;
export const ALLOWED_PERMISSIONS = Schema.ALLOWED_PERMISSIONS;
export const KNOWN_NATIVE_CAPABILITIES = Schema.KNOWN_NATIVE_CAPABILITIES;

const ALLOWED_PREVIEWS = ['preview.png', 'preview.gif', 'preview.webp', 'preview.jpg', 'preview.jpeg'];
const MAX_README_BYTES = 64 * 1024;

export function validatePluginHtmlContent(html, prefix, errors) {
  return Schema.validatePluginHtmlContent(html, prefix, errors);
}

export function validateManifestObject(raw, expectedSlug, prefix) {
  return Schema.validateManifestObject(raw, expectedSlug, prefix);
}

export function validateMcpSpecSync(errors) {
  const mcpDir = path.join(ROOT, 'mcp');
  const rootSpecPath = path.join(ROOT, 'spec.js');
  if (!fs.existsSync(mcpDir) || !fs.existsSync(rootSpecPath)) return;
  const mcpSpecPath = path.join(mcpDir, 'spec.js');
  if (!fs.existsSync(mcpSpecPath)) {
    errors.push('mcp/spec.js: 缺失同步副本，请运行 npm --prefix mcp run sync-spec');
    return;
  }
  const rootBuf = fs.readFileSync(rootSpecPath);
  const mcpBuf = fs.readFileSync(mcpSpecPath);
  if (!rootBuf.equals(mcpBuf)) {
    errors.push('mcp/spec.js: 与根目录 spec.js 字节不一致，请运行 npm --prefix mcp run sync-spec 同步');
  }
}

export function scanAndValidatePlugins() {
  const errors = [];
  const entries = [];
  validateMcpSpecSync(errors);
  if (!fs.existsSync(PLUGINS_DIR)) {
    return { entries, errors: ['缺少 community-plugins/ 目录'] };
  }

  const seenIds = new Set();

  for (const d of fs.readdirSync(PLUGINS_DIR, { withFileTypes: true })) {
    if (!d.isDirectory()) {
      if (d.name !== 'index.json' && d.name !== 'README.md' && d.name !== '.DS_Store') {
        errors.push(`community-plugins/${d.name}: 请放进单独子目录 community-plugins/<slug>/`);
      }
      continue;
    }

    const slug = d.name;
    const prefix = `community-plugins/${slug}`;
    const dirPath = path.join(PLUGINS_DIR, slug);

    if (!Schema.SLUG_RE.test(slug)) {
      errors.push(`${prefix}: 目录名仅支持小写字母、数字和连字符（2–49 字符）`);
      continue;
    }

    const files = fs.readdirSync(dirPath).filter((f) => f !== '.DS_Store');
    const manifestFile = path.join(dirPath, 'manifest.json');
    if (!fs.existsSync(manifestFile)) {
      errors.push(`${prefix}: 缺少 manifest.json`);
      continue;
    }

    const manifestStat = fs.statSync(manifestFile);
    if (manifestStat.size > Schema.MAX_MANIFEST_BYTES) {
      errors.push(`${prefix}/manifest.json: 超过 32 KB 上限`);
      continue;
    }

    let raw;
    try {
      raw = JSON.parse(fs.readFileSync(manifestFile, 'utf8'));
    } catch (e) {
      errors.push(`${prefix}/manifest.json: JSON 解析失败 (${e.message})`);
      continue;
    }

    const result = Schema.validateManifestObject(raw, slug, prefix);
    for (const err of result.errors) errors.push(err);
    if (!result.normalized) continue;

    const norm = result.normalized;
    if (seenIds.has(norm.id)) {
      errors.push(`${prefix}/manifest.json: id "${norm.id}" 重复`);
    }
    seenIds.add(norm.id);

    const entryFile = path.join(dirPath, 'plugin.html');
    const hasEntryFile = fs.existsSync(entryFile);
    const supportsWebPreview = norm.webPreview.supported !== false;
    if (supportsWebPreview && !hasEntryFile) {
      errors.push(`${prefix}: 声明支持网页预览但缺少入口文件 plugin.html`);
      continue;
    }

    let previewFile = null;
    for (const f of files) {
      if (f === 'manifest.json' || f === 'plugin.html') continue;
      if (f === 'README.md') {
        const rStat = fs.statSync(path.join(dirPath, f));
        if (rStat.size > MAX_README_BYTES) {
          errors.push(`${prefix}/README.md: 超过 64 KB 上限`);
        }
        continue;
      }
      if (ALLOWED_PREVIEWS.includes(f)) {
        if (previewFile) errors.push(`${prefix}: 只能提供一个预览文件`);
        previewFile = f;
      } else {
        errors.push(`${prefix}/${f}: 不允许的额外文件`);
      }
    }

    let entrySize = 0;
    if (hasEntryFile) {
      const entryStat = fs.statSync(entryFile);
      entrySize = entryStat.size;
      if (entryStat.size > Schema.MAX_ENTRY_BYTES) {
        errors.push(`${prefix}/plugin.html: 超过 256 KB 上限`);
      } else {
        const htmlContent = fs.readFileSync(entryFile, 'utf8');
        Schema.validatePluginHtmlContent(htmlContent, prefix, errors);
      }
    }

    if (previewFile) {
      const pStat = fs.statSync(path.join(dirPath, previewFile));
      if (pStat.size > Schema.MAX_PREVIEW_BYTES) {
        errors.push(`${prefix}/${previewFile}: 预览文件超过 5 MB 上限`);
      }
    }

    entries.push({
      slug: norm.slug,
      id: norm.id,
      name: norm.name,
      nameEn: norm.nameEn,
      version: norm.version,
      author: norm.author,
      authorUrl: norm.authorUrl,
      category: norm.category,
      description: norm.description,
      descriptionEn: norm.descriptionEn,
      tags: norm.tags,
      tagsEn: norm.tagsEn,
      permissions: norm.permissions,
      defaultConfig: norm.defaultConfig,
      settingsSchema: norm.settingsSchema,
      webPreview: norm.webPreview,
      interactiveOverlay: norm.interactiveOverlay,
      entry: hasEntryFile ? 'plugin.html' : (norm.entry || ''),
      createdAt: norm.createdAt,
      manifestPath: `./community-plugins/${slug}/manifest.json`,
      entryPath: hasEntryFile ? `./community-plugins/${slug}/plugin.html` : null,
      previewPath: previewFile ? `./community-plugins/${slug}/${previewFile}` : null,
      sizeBytes: manifestStat.size + entrySize
    });
  }

  entries.sort((a, b) => (b.createdAt.localeCompare(a.createdAt) || a.slug.localeCompare(b.slug)));
  return { entries, errors };
}

// CLI execution
if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { entries, errors } = scanAndValidatePlugins();
  if (errors.length > 0) {
    console.error('❌ 插件市场校验失败：\n');
    for (const err of errors) console.error('  - ' + err);
    process.exit(1);
  }
  console.log(`✅ 插件校验通过！共 ${entries.length} 款插件符合 KuroCat .kuroplugin v1 规范。`);
}

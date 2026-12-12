#!/usr/bin/env node
/**
 * Validates every community plugin submission under:
 *   community-plugins/<slug>/
 *     - manifest.json  (required, <= 32 KB)
 *     - plugin.html    (required, <= 256 KB, sandbox-safe static checks)
 *     - preview.{png,gif,webp,jpg,jpeg} (optional, <= 5 MB)
 * Zero third-party dependencies (Node 18+).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const PLUGINS_DIR = path.join(ROOT, 'community-plugins');

export const ALLOWED_CATEGORIES = new Set([
  'productivity',
  'fx',
  'visual',
  'privacy',
  'stream'
]);

export const ALLOWED_PERMISSIONS = new Set([
  'events:typing-rhythm',
  'events:hover',
  'events:password-state',
  'events:capslock',
  'events:skin-swap',
  'events:audio-level',
  'overlay:render',
  'cat:visual-state'
]);

const ALLOWED_SETTING_TYPES = new Set(['boolean', 'number', 'select', 'color']);
const ALLOWED_PREVIEWS = ['preview.png', 'preview.gif', 'preview.webp', 'preview.jpg', 'preview.jpeg'];

const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,48}$/;
const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
const DATE_RE = /^\d{4}-\d{2}-\d{2}$/;
const HEX_COLOR_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;

const MAX_MANIFEST_BYTES = 32 * 1024;
const MAX_ENTRY_BYTES = 256 * 1024;
const MAX_PREVIEW_BYTES = 5 * 1024 * 1024;

// Static security rules for plugin.html: disallow external untrusted scripts/resources,
// network exfiltration APIs, dynamic code execution, and parent/top DOM escape attempts.
const FORBIDDEN_HTML_PATTERNS = [
  {
    name: '外部远程脚本 (<script src="http(s)://"> 或 //)',
    re: /<script\b[^>]*\bsrc\s*=\s*["']?\s*(?:https?:)?\/\//i
  },
  {
    name: '外部脚本文件引用 (<script src="...">)',
    re: /<script\b[^>]*\bsrc\s*=/i
  },
  {
    name: '外部远程样式或资源 (<link href="http(s)://"> 或 //)',
    re: /<link\b[^>]*\bhref\s*=\s*["']?\s*(?:https?:)?\/\//i
  },
  {
    name: '外部 CSS @import URL',
    re: /@import\s+(?:url\(\s*)?["']?\s*(?:https?:)?\/\//i
  },
  {
    name: '远程 ES Module import',
    re: /\bimport\s*(?:\([^)]*|\s+[\s\S]*?\s+from\s+)["']\s*(?:https?:)?\/\//i
  },
  {
    name: '禁止外联网络请求 (fetch / XMLHttpRequest / WebSocket / EventSource / sendBeacon)',
    re: /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\b|navigator\.sendBeacon\b/
  },
  {
    name: '禁止动态代码执行 (eval / new Function)',
    re: /\beval\s*\(|\bnew\s+Function\s*\(/
  },
  {
    name: '禁止跨沙箱访问宿主上下文 (window.top / parent.document / document.cookie)',
    re: /\b(?:window\.top|top\.document|parent\.document|document\.cookie|document\.domain)\b/
  },
  {
    name: '禁止内嵌远程 iframe / object / embed',
    re: /<(?:iframe|object|embed)\b/i
  }
];

function validateSettingsSchema(schema, defaultConfig, prefix, errors) {
  if (!Array.isArray(schema)) {
    errors.push(`${prefix}/manifest.json: settingsSchema 必须是数组`);
    return [];
  }
  if (schema.length > 24) {
    errors.push(`${prefix}/manifest.json: settingsSchema 最多包含 24 个配置项`);
    return [];
  }

  const seenKeys = new Set();
  const normalized = [];

  for (let i = 0; i < schema.length; i++) {
    const item = schema[i];
    const tag = `${prefix}/manifest.json: settingsSchema[${i}]`;
    if (!item || typeof item !== 'object' || Array.isArray(item)) {
      errors.push(`${tag} 必须是对象`);
      continue;
    }
    const key = typeof item.key === 'string' ? item.key.trim() : '';
    if (!key || !/^[a-zA-Z][a-zA-Z0-9_]{0,39}$/.test(key)) {
      errors.push(`${tag}.key 必须是合法的字母开头标识符`);
      continue;
    }
    if (seenKeys.has(key)) {
      errors.push(`${tag}.key "${key}" 重复`);
      continue;
    }
    seenKeys.add(key);

    if (!ALLOWED_SETTING_TYPES.has(item.type)) {
      errors.push(`${tag}.type 必须是 boolean / number / select / color 之一`);
      continue;
    }
    const label = typeof item.label === 'string' ? item.label.trim() : '';
    const labelEn = typeof item.labelEn === 'string' ? item.labelEn.trim() : '';
    if (!label || label.length > 36) errors.push(`${tag}.label 必填且不超过 36 字`);
    if (!labelEn || labelEn.length > 56) errors.push(`${tag}.labelEn 必填且不超过 56 字符`);

    if (!(key in defaultConfig)) {
      errors.push(`${prefix}/manifest.json: defaultConfig 缺少与 settingsSchema[${i}] ("${key}") 对应的默认值`);
    }

    const entry = { key, type: item.type, label, labelEn };

    if (item.type === 'number') {
      if (typeof item.min !== 'number' || typeof item.max !== 'number' || !Number.isFinite(item.min) || !Number.isFinite(item.max) || item.min >= item.max) {
        errors.push(`${tag} (number) 必须提供有效的 min < max`);
      } else {
        entry.min = item.min;
        entry.max = item.max;
      }
      if (item.step !== undefined) {
        if (typeof item.step !== 'number' || !Number.isFinite(item.step) || item.step <= 0) {
          errors.push(`${tag}.step 必须是正数`);
        } else {
          entry.step = item.step;
        }
      }
      if (typeof item.unit === 'string' && item.unit.trim()) {
        entry.unit = item.unit.trim().slice(0, 12);
      }
      if (key in defaultConfig && (typeof defaultConfig[key] !== 'number' || !Number.isFinite(defaultConfig[key]))) {
        errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是数字`);
      }
    } else if (item.type === 'boolean') {
      if (key in defaultConfig && typeof defaultConfig[key] !== 'boolean') {
        errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是布尔值`);
      }
    } else if (item.type === 'color') {
      if (key in defaultConfig && (typeof defaultConfig[key] !== 'string' || !HEX_COLOR_RE.test(defaultConfig[key]))) {
        errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是 #RRGGBB 色值`);
      }
    } else if (item.type === 'select') {
      if (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 12) {
        errors.push(`${tag} (select) 必须包含 2–12 个 options`);
      } else {
        const vals = new Set();
        entry.options = [];
        for (let j = 0; j < item.options.length; j++) {
          const opt = item.options[j];
          if (!opt || typeof opt !== 'object') {
            errors.push(`${tag}.options[${j}] 必须是对象`);
            continue;
          }
          const val = typeof opt.value === 'string' ? opt.value.trim() : '';
          const optLabel = typeof opt.label === 'string' ? opt.label.trim() : '';
          const optLabelEn = typeof opt.labelEn === 'string' ? opt.labelEn.trim() : '';
          if (!val || !optLabel || !optLabelEn) {
            errors.push(`${tag}.options[${j}] 需要 value / label / labelEn`);
            continue;
          }
          vals.add(val);
          entry.options.push({ value: val, label: optLabel, labelEn: optLabelEn });
        }
        if (key in defaultConfig && !vals.has(defaultConfig[key])) {
          errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是 options 中的有效值`);
        }
      }
    }

    normalized.push(entry);
  }

  return normalized;
}

export function validatePluginHtmlContent(html, prefix, errors) {
  if (typeof html !== 'string' || !html.trim()) {
    errors.push(`${prefix}/plugin.html: 内容不能为空`);
    return;
  }
  for (const rule of FORBIDDEN_HTML_PATTERNS) {
    if (rule.re.test(html)) {
      errors.push(`${prefix}/plugin.html: 安全检查未通过 — 检测到 ${rule.name}`);
    }
  }
}

export function scanAndValidatePlugins() {
  const errors = [];
  const entries = [];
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

    if (!SLUG_RE.test(slug)) {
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
    if (manifestStat.size > MAX_MANIFEST_BYTES) {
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

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      errors.push(`${prefix}/manifest.json: 必须是 JSON 对象`);
      continue;
    }

    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    const nameEn = typeof raw.nameEn === 'string' ? raw.nameEn.trim() : '';
    const version = typeof raw.version === 'string' ? raw.version.trim() : '';
    const author = typeof raw.author === 'string' ? raw.author.trim() : '';
    const category = typeof raw.category === 'string' ? raw.category.trim() : '';
    const description = typeof raw.description === 'string' ? raw.description.trim() : '';
    const descriptionEn = typeof raw.descriptionEn === 'string' ? raw.descriptionEn.trim() : '';
    const entry = typeof raw.entry === 'string' ? raw.entry.trim() : '';
    const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt.trim() : '';

    // Validate webPreview schema
    let webPreview = { supported: true };
    if ('webPreview' in raw) {
      const wp = raw.webPreview;
      if (!wp || typeof wp !== 'object' || Array.isArray(wp) || typeof wp.supported !== 'boolean') {
        errors.push(`${prefix}/manifest.json: webPreview 必须是对象且包含布尔字段 supported`);
      } else {
        webPreview = { supported: wp.supported };
        if (wp.supported === false) {
          const reason = typeof wp.reason === 'string' ? wp.reason.trim() : '';
          const reasonEn = typeof wp.reasonEn === 'string' ? wp.reasonEn.trim() : '';
          const caps = Array.isArray(wp.requiredNativeCapabilities)
            ? wp.requiredNativeCapabilities.map((c) => String(c).trim()).filter(Boolean)
            : [];
          if (!reason || reason.length > 260) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供非空中文 reason（≤ 260 字）`);
          }
          if (!reasonEn || reasonEn.length > 320) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供非空英文 reasonEn（≤ 320 字符）`);
          }
          if (caps.length === 0 || caps.length > 10) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供 1–10 项 requiredNativeCapabilities`);
          }
          webPreview.reason = reason;
          webPreview.reasonEn = reasonEn;
          webPreview.requiredNativeCapabilities = caps;
        } else {
          if (typeof wp.reason === 'string' && wp.reason.trim()) webPreview.reason = wp.reason.trim();
          if (typeof wp.reasonEn === 'string' && wp.reasonEn.trim()) webPreview.reasonEn = wp.reasonEn.trim();
          if (Array.isArray(wp.requiredNativeCapabilities) && wp.requiredNativeCapabilities.length) {
            webPreview.requiredNativeCapabilities = wp.requiredNativeCapabilities.map((c) => String(c).trim()).filter(Boolean);
          }
        }
      }
    }

    if (id !== slug) {
      errors.push(`${prefix}/manifest.json: id ("${id}") 必须与目录名 "${slug}" 一致`);
    }
    if (seenIds.has(id)) {
      errors.push(`${prefix}/manifest.json: id "${id}" 重复`);
    }
    seenIds.add(id);

    if (!name || name.length > 40) errors.push(`${prefix}/manifest.json: name 必填且不超过 40 字`);
    if (!nameEn || nameEn.length > 60) errors.push(`${prefix}/manifest.json: nameEn 必填且不超过 60 字符`);
    if (!SEMVER_RE.test(version)) errors.push(`${prefix}/manifest.json: version 必须符合语义化版本（如 1.0.0）`);
    if (!author || author.length > 40) errors.push(`${prefix}/manifest.json: author 必填且不超过 40 字`);

    let authorUrl = '';
    if (!('authorUrl' in raw)) {
      errors.push(`${prefix}/manifest.json: 缺少 authorUrl 字段（可为空字符串或 https:// 链接）`);
    } else if (raw.authorUrl !== '') {
      if (typeof raw.authorUrl !== 'string' || !/^https?:\/\/\S+$/i.test(raw.authorUrl.trim())) {
        errors.push(`${prefix}/manifest.json: authorUrl 必须是 http(s):// 开头的链接或空字符串`);
      } else {
        authorUrl = raw.authorUrl.trim();
      }
    }

    if (!ALLOWED_CATEGORIES.has(category)) {
      errors.push(`${prefix}/manifest.json: category 必须是 ${Array.from(ALLOWED_CATEGORIES).join(' / ')} 之一`);
    }
    if (!description || description.length > 180) errors.push(`${prefix}/manifest.json: description 必填且不超过 180 字`);
    if (!descriptionEn || descriptionEn.length > 220) errors.push(`${prefix}/manifest.json: descriptionEn 必填且不超过 220 字符`);

    const tags = Array.isArray(raw.tags)
      ? raw.tags.map((t) => String(t).trim()).filter(Boolean)
      : [];
    if (tags.length === 0 || tags.length > 6) {
      errors.push(`${prefix}/manifest.json: tags 需包含 1–6 个标签`);
    }
    for (const t of tags) {
      if (t.length > 16) errors.push(`${prefix}/manifest.json: 标签 "${t}" 超过 16 字`);
    }

    const permissions = Array.isArray(raw.permissions) ? raw.permissions : null;
    if (!permissions || permissions.length === 0) {
      errors.push(`${prefix}/manifest.json: permissions 必须是非空权限数组`);
    } else {
      const seenPerm = new Set();
      for (const p of permissions) {
        if (typeof p !== 'string' || !ALLOWED_PERMISSIONS.has(p)) {
          errors.push(`${prefix}/manifest.json: 权限 "${p}" 不在最小安全白名单内（严禁声明明文按键读取或未知权限）`);
        } else if (seenPerm.has(p)) {
          errors.push(`${prefix}/manifest.json: 权限 "${p}" 重复声明`);
        } else {
          seenPerm.add(p);
        }
      }
    }

    const defaultConfig = raw.defaultConfig && typeof raw.defaultConfig === 'object' && !Array.isArray(raw.defaultConfig)
      ? raw.defaultConfig
      : null;
    if (!defaultConfig) {
      errors.push(`${prefix}/manifest.json: defaultConfig 必须是 JSON 对象`);
    }

    const settingsSchema = defaultConfig
      ? validateSettingsSchema(raw.settingsSchema, defaultConfig, prefix, errors)
      : [];

    const supportsWebPreview = webPreview.supported !== false;
    if (supportsWebPreview) {
      if (entry !== 'plugin.html') {
        errors.push(`${prefix}/manifest.json: 支持网页预览的插件 entry 必须为 "plugin.html"`);
      }
    } else if (entry && entry !== 'plugin.html') {
      errors.push(`${prefix}/manifest.json: entry 若填写则必须为 "plugin.html"`);
    }
    if (!DATE_RE.test(createdAt)) {
      errors.push(`${prefix}/manifest.json: createdAt 必填且格式应为 YYYY-MM-DD`);
    }

    const entryFile = path.join(dirPath, 'plugin.html');
    const hasEntryFile = fs.existsSync(entryFile);
    if (supportsWebPreview && !hasEntryFile) {
      errors.push(`${prefix}: 声明支持网页预览但缺少入口文件 plugin.html`);
      continue;
    }

    let previewFile = null;
    for (const f of files) {
      if (f === 'manifest.json' || f === 'plugin.html') continue;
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
      if (entryStat.size > MAX_ENTRY_BYTES) {
        errors.push(`${prefix}/plugin.html: 超过 256 KB 上限`);
      } else {
        const htmlContent = fs.readFileSync(entryFile, 'utf8');
        validatePluginHtmlContent(htmlContent, prefix, errors);
      }
    }

    if (previewFile) {
      const pStat = fs.statSync(path.join(dirPath, previewFile));
      if (pStat.size > MAX_PREVIEW_BYTES) {
        errors.push(`${prefix}/${previewFile}: 预览文件超过 5 MB 上限`);
      }
    }

    entries.push({
      slug,
      id,
      name,
      nameEn,
      version,
      author,
      authorUrl,
      category,
      description,
      descriptionEn,
      tags: tags.slice(0, 6),
      permissions: Array.isArray(permissions) ? permissions.slice() : [],
      defaultConfig: defaultConfig || {},
      settingsSchema,
      webPreview,
      interactiveOverlay: Boolean(raw.interactiveOverlay),
      entry: hasEntryFile ? 'plugin.html' : (entry || ''),
      createdAt,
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
  console.log(`✅ 插件校验通过！共 ${entries.length} 款插件符合 KuroCat .kuroplugin v1 安全规范。`);
}

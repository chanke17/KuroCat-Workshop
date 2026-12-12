/* KuroCat Plugin Market — Shared .kuroplugin v1 Schema Validator & Normalizer
 * Zero-dependency UMD module shared between Browser UI (Submission Packager / Host Runtime)
 * and Node.js CLI (scripts/validate-plugins.mjs & scripts/build-plugin-index.mjs).
 */
(function (root, factory) {
  const api = factory();
  if (typeof module !== 'undefined' && module.exports) {
    module.exports = api;
  }
  if (root && typeof root === 'object') {
    root.KuroPluginSchema = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : (typeof window !== 'undefined' ? window : this), function () {
  'use strict';

  const FORMAT_VERSION = 1;

  const ALLOWED_CATEGORIES = new Set([
    'productivity',
    'fx',
    'visual',
    'privacy',
    'stream'
  ]);

  const ALLOWED_PERMISSIONS = new Set([
    'events:typing-rhythm',
    'events:hover',
    'events:password-state',
    'events:capslock',
    'events:skin-swap',
    'overlay:render',
    'cat:visual-state'
  ]);

  const KNOWN_NATIVE_CAPABILITIES = new Set([
    'os:active-window-process',
    'os:frontmost-app-bundle-id',
    'desktop:auto-skin-switcher',
    'desktop:always-on-top',
    'desktop:global-shortcut',
    'desktop:system-tray',
    'os:media-session'
  ]);

  const ALLOWED_SETTING_TYPES = new Set(['boolean', 'number', 'select', 'color']);
  const ALLOWED_SETTING_GROUPS = new Set(['main', 'appearance']);
  const ALLOWED_SETTING_WIDGETS = new Set(['duration']);

  const SLUG_RE = /^[a-z0-9][a-z0-9-]{1,48}$/;
  const SEMVER_RE = /^\d+\.\d+\.\d+(?:-[0-9A-Za-z.-]+)?$/;
  const DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
  const HEX_COLOR_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{3})$/;
  const SETTING_KEY_RE = /^[a-zA-Z][a-zA-Z0-9_]{0,39}$/;

  const MAX_MANIFEST_BYTES = 32 * 1024;
  const MAX_ENTRY_BYTES = 256 * 1024;
  const MAX_PREVIEW_BYTES = 5 * 1024 * 1024;

  // Static HTML lint rules (complementary to iframe sandbox + strict CSP, not sole security proof)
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
      name: '网络请求 API (fetch / XMLHttpRequest / WebSocket / EventSource / sendBeacon)',
      re: /\b(?:fetch|XMLHttpRequest|WebSocket|EventSource)\b|navigator\.sendBeacon\b/
    },
    {
      name: '动态代码执行 (eval / new Function)',
      re: /\beval\s*\(|\bnew\s+Function\s*\(/
    },
    {
      name: '跨沙箱宿主上下文访问 (window.top / parent.document / document.cookie)',
      re: /\b(?:window\.top|top\.document|parent\.document|document\.cookie|document\.domain)\b/
    },
    {
      name: '内嵌子帧或外部对象 (<iframe / object / embed>)',
      re: /<(?:iframe|object|embed)\b/i
    },
    {
      name: '文档跳转或元刷新 (<meta http-equiv="refresh"> / <base>)',
      re: /<meta\b[^>]*http-equiv\s*=\s*["']?\s*refresh\b|<base\b/i
    },
    {
      name: '脚本导航或弹窗 (location.href / assign / replace / window.open)',
      re: /\b(?:location\.(?:href|assign|replace)|window\.open)\b/
    }
  ];

  function isValidCalendarDate(dateStr) {
    const m = DATE_RE.exec(dateStr);
    if (!m) return false;
    const y = Number(m[1]);
    const mo = Number(m[2]);
    const d = Number(m[3]);
    if (y < 2020 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
    const dt = new Date(Date.UTC(y, mo - 1, d));
    return dt.getUTCFullYear() === y && dt.getUTCMonth() === mo - 1 && dt.getUTCDate() === d;
  }

  function normalizeHexColor(val) {
    if (typeof val !== 'string') return null;
    const trimmed = val.trim();
    if (!HEX_COLOR_RE.test(trimmed)) return null;
    if (trimmed.length === 4) {
      const r = trimmed[1], g = trimmed[2], b = trimmed[3];
      return `#${r}${r}${g}${g}${b}${b}`.toUpperCase();
    }
    return trimmed.toUpperCase();
  }

  function isStepAligned(value, min, step) {
    if (typeof step !== 'number' || !Number.isFinite(step) || step <= 0) return true;
    const offset = (value - min) / step;
    return Math.abs(offset - Math.round(offset)) < 1e-6;
  }

  function validateSettingsSchema(schema, defaultConfig, prefix, errors) {
    if (!Array.isArray(schema)) {
      errors.push(`${prefix}/manifest.json: settingsSchema 必须是数组`);
      return { settingsSchema: [], normalizedConfig: {} };
    }
    if (schema.length > 24) {
      errors.push(`${prefix}/manifest.json: settingsSchema 最多包含 24 个配置项`);
      return { settingsSchema: [], normalizedConfig: {} };
    }

    const seenKeys = new Set();
    const normalized = [];
    const normalizedConfig = {};
    const pendingVisibleWhen = [];

    for (let i = 0; i < schema.length; i++) {
      const item = schema[i];
      const tag = `${prefix}/manifest.json: settingsSchema[${i}]`;
      if (!item || typeof item !== 'object' || Array.isArray(item)) {
        errors.push(`${tag} 必须是对象`);
        continue;
      }
      const key = typeof item.key === 'string' ? item.key.trim() : '';
      if (!key || !SETTING_KEY_RE.test(key)) {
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

      const hasDefault = Object.prototype.hasOwnProperty.call(defaultConfig, key);
      if (!hasDefault) {
        errors.push(`${prefix}/manifest.json: defaultConfig 缺少与 settingsSchema[${i}] ("${key}") 对应的默认值`);
      }

      const entry = { key, type: item.type, label, labelEn };

      if (item.group !== undefined) {
        if (typeof item.group !== 'string' || !ALLOWED_SETTING_GROUPS.has(item.group)) {
          errors.push(`${tag}.group 必须是 main 或 appearance`);
        } else {
          entry.group = item.group;
        }
      }

      if (item.type === 'number') {
        const hasValidRange = typeof item.min === 'number' && typeof item.max === 'number' &&
          Number.isFinite(item.min) && Number.isFinite(item.max) && item.min < item.max;
        if (!hasValidRange) {
          errors.push(`${tag} (number) 必须提供有效的 min < max`);
        } else {
          entry.min = item.min;
          entry.max = item.max;
        }

        let stepVal;
        if (item.step !== undefined) {
          if (typeof item.step !== 'number' || !Number.isFinite(item.step) || item.step <= 0) {
            errors.push(`${tag}.step 必须是正数`);
          } else {
            entry.step = item.step;
            stepVal = item.step;
          }
        }

        if (typeof item.unit === 'string' && item.unit.trim()) {
          entry.unit = item.unit.trim().slice(0, 12);
        }

        if (item.widget !== undefined) {
          if (typeof item.widget !== 'string' || !ALLOWED_SETTING_WIDGETS.has(item.widget)) {
            errors.push(`${tag}.widget 仅支持 duration`);
          } else {
            entry.widget = item.widget;
          }
        }

        if (item.presets !== undefined) {
          if (!Array.isArray(item.presets) || item.presets.length === 0 || item.presets.length > 10) {
            errors.push(`${tag}.presets 必须包含 1–10 个数字`);
          } else {
            const validPresets = [];
            for (const pv of item.presets) {
              if (typeof pv !== 'number' || !Number.isFinite(pv)) {
                errors.push(`${tag}.presets 包含非数字值`);
              } else if (hasValidRange && (pv < item.min || pv > item.max || !isStepAligned(pv, item.min, stepVal))) {
                errors.push(`${tag}.presets 中的 ${pv} 超出范围或未对齐步进`);
              } else if (!validPresets.includes(pv)) {
                validPresets.push(pv);
              }
            }
            if (validPresets.length) entry.presets = validPresets;
          }
        }

        if (hasDefault) {
          const dv = defaultConfig[key];
          if (typeof dv !== 'number' || !Number.isFinite(dv)) {
            errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是有限数字`);
          } else if (hasValidRange) {
            if (dv < item.min || dv > item.max) {
              errors.push(`${prefix}/manifest.json: defaultConfig.${key} (${dv}) 超出 [${item.min}, ${item.max}] 范围`);
            } else if (!isStepAligned(dv, item.min, stepVal)) {
              errors.push(`${prefix}/manifest.json: defaultConfig.${key} (${dv}) 未对齐步进 step=${stepVal}`);
            } else {
              normalizedConfig[key] = dv;
            }
          }
        }
      } else if (item.type === 'boolean') {
        if (hasDefault) {
          if (typeof defaultConfig[key] !== 'boolean') {
            errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是布尔值`);
          } else {
            normalizedConfig[key] = defaultConfig[key];
          }
        }
      } else if (item.type === 'color') {
        if (hasDefault) {
          const normColor = normalizeHexColor(defaultConfig[key]);
          if (!normColor) {
            errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是合法的 #RRGGBB 或 #RGB 色值`);
          } else {
            normalizedConfig[key] = normColor;
          }
        }
      } else if (item.type === 'select') {
        if (!Array.isArray(item.options) || item.options.length < 2 || item.options.length > 12) {
          errors.push(`${tag} (select) 必须包含 2–12 个 options`);
        } else {
          const vals = new Set();
          entry.options = [];
          for (let j = 0; j < item.options.length; j++) {
            const opt = item.options[j];
            if (!opt || typeof opt !== 'object' || Array.isArray(opt)) {
              errors.push(`${tag}.options[${j}] 必须是对象`);
              continue;
            }
            const val = typeof opt.value === 'string' ? opt.value.trim() : '';
            const optLabel = typeof opt.label === 'string' ? opt.label.trim() : '';
            const optLabelEn = typeof opt.labelEn === 'string' ? opt.labelEn.trim() : '';
            if (!val || !optLabel || !optLabelEn) {
              errors.push(`${tag}.options[${j}] 需要非空 value / label / labelEn`);
              continue;
            }
            if (vals.has(val)) {
              errors.push(`${tag}.options[${j}].value "${val}" 重复`);
              continue;
            }
            vals.add(val);
            entry.options.push({ value: val, label: optLabel, labelEn: optLabelEn });
          }
          if (hasDefault) {
            if (typeof defaultConfig[key] !== 'string' || !vals.has(defaultConfig[key])) {
              errors.push(`${prefix}/manifest.json: defaultConfig.${key} 必须是 options 中的有效值`);
            } else {
              normalizedConfig[key] = defaultConfig[key];
            }
          }
        }
      }

      if (item.visibleWhen !== undefined) {
        pendingVisibleWhen.push({ entry, vw: item.visibleWhen, tag });
      }

      normalized.push(entry);
    }

    // Check for unknown extra keys in defaultConfig
    for (const k of Object.keys(defaultConfig)) {
      if (!seenKeys.has(k)) {
        errors.push(`${prefix}/manifest.json: defaultConfig 包含未在 settingsSchema 中声明的字段 "${k}"`);
      }
    }

    // Validate visibleWhen references against declared keys
    for (const { entry, vw, tag } of pendingVisibleWhen) {
      if (!vw || typeof vw !== 'object' || Array.isArray(vw)) {
        errors.push(`${tag}.visibleWhen 必须是对象`);
        continue;
      }
      const refKey = typeof vw.key === 'string' ? vw.key.trim() : '';
      if (!refKey || !seenKeys.has(refKey) || refKey === entry.key) {
        errors.push(`${tag}.visibleWhen.key 必须引用同一 schema 中其他已定义的字段`);
        continue;
      }
      const hasEquals = Object.prototype.hasOwnProperty.call(vw, 'equals');
      const hasIn = Object.prototype.hasOwnProperty.call(vw, 'in');
      if (!hasEquals && !hasIn) {
        errors.push(`${tag}.visibleWhen 必须包含 equals 或 in 条件`);
        continue;
      }
      const normVw = { key: refKey };
      if (hasEquals) {
        const t = typeof vw.equals;
        if (t !== 'string' && t !== 'number' && t !== 'boolean') {
          errors.push(`${tag}.visibleWhen.equals 必须是基本类型值`);
          continue;
        }
        normVw.equals = vw.equals;
      }
      if (hasIn) {
        if (!Array.isArray(vw.in) || vw.in.length === 0 || vw.in.length > 12 ||
            vw.in.some((x) => typeof x !== 'string' && typeof x !== 'number' && typeof x !== 'boolean')) {
          errors.push(`${tag}.visibleWhen.in 必须是包含 1–12 个基本类型值的数组`);
          continue;
        }
        normVw.in = vw.in.slice();
      }
      entry.visibleWhen = normVw;
    }

    return { settingsSchema: normalized, normalizedConfig };
  }

  function validateManifestObject(raw, expectedSlug, prefixOverride) {
    const errors = [];
    const prefix = prefixOverride || (expectedSlug ? `community-plugins/${expectedSlug}` : 'manifest');

    if (!raw || typeof raw !== 'object' || Array.isArray(raw)) {
      errors.push(`${prefix}/manifest.json: 必须是 JSON 对象`);
      return { valid: false, errors, normalized: null };
    }

    if (raw.formatVersion !== FORMAT_VERSION) {
      errors.push(`${prefix}/manifest.json: formatVersion 必须严格等于 ${FORMAT_VERSION}`);
    }

    const id = typeof raw.id === 'string' ? raw.id.trim() : '';
    const slug = expectedSlug || id;
    if (!SLUG_RE.test(id)) {
      errors.push(`${prefix}/manifest.json: id 仅支持小写字母、数字和连字符（2–49 字符）`);
    }
    if (expectedSlug && id !== expectedSlug) {
      errors.push(`${prefix}/manifest.json: id ("${id}") 必须与目录名 "${expectedSlug}" 一致`);
    }

    const name = typeof raw.name === 'string' ? raw.name.trim() : '';
    const nameEn = typeof raw.nameEn === 'string' ? raw.nameEn.trim() : '';
    const version = typeof raw.version === 'string' ? raw.version.trim() : '';
    const author = typeof raw.author === 'string' ? raw.author.trim() : '';
    const category = typeof raw.category === 'string' ? raw.category.trim() : '';
    const description = typeof raw.description === 'string' ? raw.description.trim() : '';
    const descriptionEn = typeof raw.descriptionEn === 'string' ? raw.descriptionEn.trim() : '';
    const entry = typeof raw.entry === 'string' ? raw.entry.trim() : '';
    const createdAt = typeof raw.createdAt === 'string' ? raw.createdAt.trim() : '';

    if (!name || name.length > 40) errors.push(`${prefix}/manifest.json: name 必填且不超过 40 字`);
    if (!nameEn || nameEn.length > 60) errors.push(`${prefix}/manifest.json: nameEn 必填且不超过 60 字符`);
    if (!SEMVER_RE.test(version)) errors.push(`${prefix}/manifest.json: version 必须符合语义化版本（如 1.0.0）`);
    if (!author || author.length > 40) errors.push(`${prefix}/manifest.json: author 必填且不超过 40 字`);

    let authorUrl = '';
    if (!Object.prototype.hasOwnProperty.call(raw, 'authorUrl')) {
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
      ? raw.tags.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean)
      : [];
    if (tags.length === 0 || tags.length > 6) {
      errors.push(`${prefix}/manifest.json: tags 需包含 1–6 个非空字符串标签`);
    }
    for (const t of tags) {
      if (t.length > 16) errors.push(`${prefix}/manifest.json: 标签 "${t}" 超过 16 字`);
    }

    let tagsEn = [];
    if (raw.tagsEn !== undefined) {
      if (!Array.isArray(raw.tagsEn)) {
        errors.push(`${prefix}/manifest.json: tagsEn 必须是字符串数组`);
      } else {
        tagsEn = raw.tagsEn.map((t) => (typeof t === 'string' ? t.trim() : '')).filter(Boolean);
        if (tagsEn.length === 0 || tagsEn.length > 6) {
          errors.push(`${prefix}/manifest.json: tagsEn 若提供需包含 1–6 个标签`);
        }
        for (const t of tagsEn) {
          if (t.length > 24) errors.push(`${prefix}/manifest.json: 英文标签 "${t}" 超过 24 字符`);
        }
      }
    }

    const permissions = Array.isArray(raw.permissions) ? raw.permissions : null;
    const permSet = new Set();
    if (!permissions || permissions.length === 0) {
      errors.push(`${prefix}/manifest.json: permissions 必须是非空权限数组`);
    } else {
      for (const p of permissions) {
        if (typeof p !== 'string' || !ALLOWED_PERMISSIONS.has(p)) {
          errors.push(`${prefix}/manifest.json: 权限 "${p}" 不在允许的白名单内`);
        } else if (permSet.has(p)) {
          errors.push(`${prefix}/manifest.json: 权限 "${p}" 重复声明`);
        } else {
          permSet.add(p);
        }
      }
    }

    let interactiveOverlay = false;
    if (Object.prototype.hasOwnProperty.call(raw, 'interactiveOverlay')) {
      if (typeof raw.interactiveOverlay !== 'boolean') {
        errors.push(`${prefix}/manifest.json: interactiveOverlay 必须是严格布尔值`);
      } else {
        interactiveOverlay = raw.interactiveOverlay;
        if (interactiveOverlay && !permSet.has('overlay:render')) {
          errors.push(`${prefix}/manifest.json: interactiveOverlay 为 true 时必须声明 overlay:render 权限`);
        }
      }
    }

    let webPreview = { supported: true };
    if (Object.prototype.hasOwnProperty.call(raw, 'webPreview')) {
      const wp = raw.webPreview;
      if (!wp || typeof wp !== 'object' || Array.isArray(wp) || typeof wp.supported !== 'boolean') {
        errors.push(`${prefix}/manifest.json: webPreview 必须是对象且包含布尔字段 supported`);
      } else {
        webPreview = { supported: wp.supported };
        if (wp.supported === false) {
          const reason = typeof wp.reason === 'string' ? wp.reason.trim() : '';
          const reasonEn = typeof wp.reasonEn === 'string' ? wp.reasonEn.trim() : '';
          if (!reason || reason.length > 260) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供非空中文 reason（≤ 260 字）`);
          }
          if (!reasonEn || reasonEn.length > 320) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供非空英文 reasonEn（≤ 320 字符）`);
          }
          if (!Array.isArray(wp.requiredNativeCapabilities) || wp.requiredNativeCapabilities.length === 0 || wp.requiredNativeCapabilities.length > 10) {
            errors.push(`${prefix}/manifest.json: 当 webPreview.supported 为 false 时，必须提供 1–10 项 requiredNativeCapabilities`);
          } else {
            const caps = [];
            for (const c of wp.requiredNativeCapabilities) {
              if (typeof c !== 'string' || !KNOWN_NATIVE_CAPABILITIES.has(c.trim())) {
                errors.push(`${prefix}/manifest.json: 未知的桌面原生能力 "${c}"`);
              } else if (!caps.includes(c.trim())) {
                caps.push(c.trim());
              }
            }
            webPreview.requiredNativeCapabilities = caps;
          }
          webPreview.reason = reason;
          webPreview.reasonEn = reasonEn;
        } else {
          if (typeof wp.reason === 'string' && wp.reason.trim()) webPreview.reason = wp.reason.trim();
          if (typeof wp.reasonEn === 'string' && wp.reasonEn.trim()) webPreview.reasonEn = wp.reasonEn.trim();
        }
      }
    }

    const defaultConfig = raw.defaultConfig && typeof raw.defaultConfig === 'object' && !Array.isArray(raw.defaultConfig)
      ? raw.defaultConfig
      : null;
    if (!defaultConfig) {
      errors.push(`${prefix}/manifest.json: defaultConfig 必须是 JSON 对象`);
    }

    const { settingsSchema, normalizedConfig } = defaultConfig
      ? validateSettingsSchema(raw.settingsSchema, defaultConfig, prefix, errors)
      : { settingsSchema: [], normalizedConfig: {} };

    const supportsWebPreview = webPreview.supported !== false;
    if (supportsWebPreview && !permSet.has('overlay:render') && !interactiveOverlay) {
      errors.push(`${prefix}/manifest.json: 支持网页预览的插件必须声明 overlay:render 权限`);
    }
    if (supportsWebPreview) {
      if (entry !== 'plugin.html') {
        errors.push(`${prefix}/manifest.json: 支持网页预览的插件 entry 必须为 "plugin.html"`);
      }
    } else if (entry && entry !== 'plugin.html') {
      errors.push(`${prefix}/manifest.json: entry 若填写则必须为 "plugin.html"`);
    }

    if (!isValidCalendarDate(createdAt)) {
      errors.push(`${prefix}/manifest.json: createdAt 必须是真实有效的 YYYY-MM-DD 日期`);
    }

    const normalized = {
      formatVersion: FORMAT_VERSION,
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
      tagsEn: tagsEn.length ? tagsEn.slice(0, 6) : tags.slice(0, 6),
      permissions: Array.from(permSet),
      defaultConfig: normalizedConfig,
      settingsSchema,
      webPreview,
      interactiveOverlay,
      entry,
      createdAt
    };

    return {
      valid: errors.length === 0,
      errors,
      normalized
    };
  }

  function validatePluginHtmlContent(html, prefix, errorsOut) {
    const errors = errorsOut || [];
    const label = prefix ? `${prefix}/plugin.html` : 'plugin.html';
    if (typeof html !== 'string' || !html.trim()) {
      errors.push(`${label}: 内容不能为空`);
      return errors;
    }
    const byteLength = typeof TextEncoder !== 'undefined'
      ? new TextEncoder().encode(html).length
      : html.length;
    if (byteLength > MAX_ENTRY_BYTES) {
      errors.push(`${label}: 超过 256 KB 上限`);
      return errors;
    }
    for (const rule of FORBIDDEN_HTML_PATTERNS) {
      if (rule.re.test(html)) {
        errors.push(`${label}: 静态安全检查未通过 — 检测到 ${rule.name}`);
      }
    }
    return errors;
  }

  function coerceSettingValue(item, rawVal, fallbackVal) {
    if (!item) return fallbackVal;
    if (item.type === 'boolean') {
      return typeof rawVal === 'boolean' ? rawVal : Boolean(fallbackVal);
    }
    if (item.type === 'number') {
      const n = Number(rawVal);
      if (!Number.isFinite(n)) return fallbackVal;
      const clamped = Math.max(item.min, Math.min(item.max, n));
      if (typeof item.step === 'number' && item.step > 0) {
        const steps = Math.round((clamped - item.min) / item.step);
        const snapped = item.min + steps * item.step;
        // Clean floating point noise (e.g. 0.30000000000000004 -> 0.3)
        const decimals = (String(item.step).split('.')[1] || '').length;
        return Number(Math.max(item.min, Math.min(item.max, snapped)).toFixed(Math.min(6, decimals + 1)));
      }
      return clamped;
    }
    if (item.type === 'color') {
      const norm = normalizeHexColor(rawVal);
      return norm || normalizeHexColor(fallbackVal) || '#B45309';
    }
    if (item.type === 'select') {
      const validSet = new Set((item.options || []).map((o) => o.value));
      return validSet.has(rawVal) ? rawVal : fallbackVal;
    }
    return fallbackVal;
  }

  function normalizeConfigWithSchema(schema, defaults, patch) {
    const out = {};
    const list = Array.isArray(schema) ? schema : [];
    const base = defaults && typeof defaults === 'object' ? defaults : {};
    const incoming = patch && typeof patch === 'object' ? patch : {};
    for (const item of list) {
      const defVal = coerceSettingValue(item, base[item.key], base[item.key]);
      if (Object.prototype.hasOwnProperty.call(incoming, item.key)) {
        out[item.key] = coerceSettingValue(item, incoming[item.key], defVal);
      } else {
        out[item.key] = defVal;
      }
    }
    return out;
  }

  function evaluateVisibleWhen(item, config) {
    if (!item || !item.visibleWhen) return true;
    const vw = item.visibleWhen;
    const current = config ? config[vw.key] : undefined;
    if (Object.prototype.hasOwnProperty.call(vw, 'equals')) {
      return current === vw.equals;
    }
    if (Array.isArray(vw.in)) {
      return vw.in.includes(current);
    }
    return true;
  }

  return {
    FORMAT_VERSION,
    ALLOWED_CATEGORIES,
    ALLOWED_PERMISSIONS,
    KNOWN_NATIVE_CAPABILITIES,
    ALLOWED_SETTING_TYPES,
    SLUG_RE,
    SEMVER_RE,
    MAX_MANIFEST_BYTES,
    MAX_ENTRY_BYTES,
    MAX_PREVIEW_BYTES,
    isValidCalendarDate,
    normalizeHexColor,
    isStepAligned,
    validateManifestObject,
    validatePluginHtmlContent,
    coerceSettingValue,
    normalizeConfigWithSchema,
    evaluateVisibleWhen
  };
});

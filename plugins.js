/* KuroCat Plugin Market — Catalog, Filtering, Mini Previews & Submission Packager */
(function () {
  'use strict';

  const Spec = window.KuroSpec;
  const Renderer = window.KuroRenderer;

  let pluginsData = [];
  let dataLoaded = false;
  let activeCategory = 'all';
  let searchQuery = '';
  let pendingSlug = '';
  let customPluginHtml = '';
  let miniCatResolved = null;

  const STARTER_PLUGIN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body { width: 100%; height: 100%; background: transparent; pointer-events: none; font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif; }
    .badge {
      position: fixed; top: 14px; right: 14px;
      padding: 6px 12px; border-radius: 999px;
      background: rgba(255, 252, 248, 0.92);
      border: 1px solid rgba(23, 25, 30, 0.14);
      color: #17191E; font-size: 12px; font-weight: 600;
      box-shadow: 0 6px 18px rgba(23, 25, 30, 0.08);
    }
  </style>
</head>
<body>
  <div class="badge" id="badge">🧩 KuroCat Plugin Ready</div>
  <script>
    (function () {
      const api = window.KuroPlugin;
      const badge = document.getElementById('badge');
      api.onInit((ctx) => {
        badge.textContent = '🧩 ' + (ctx.manifest ? ctx.manifest.name : 'My Plugin');
      });
      api.onEvent('typingBeat', (ev) => {
        badge.textContent = '⚡ ' + (ev.combo || 0) + ' Combo · ' + Math.round(ev.kpm || 0) + ' KPM';
      });
    })();
  </script>
</body>
</html>
`;

  function isEn() {
    return window.KuroI18n && window.KuroI18n.lang === 'en';
  }

  function tr(zh, en) {
    return isEn() ? en : zh;
  }

  function escapeHtml(str) {
    return String(str || '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  function safeUrl(url) {
    if (!url || typeof url !== 'string') return '';
    return /^https?:\/\//i.test(url.trim()) ? url.trim() : '';
  }

  function showToast(msg) {
    if (window.KuroWorkshopAPI && window.KuroWorkshopAPI.showToast) {
      window.KuroWorkshopAPI.showToast(msg);
    }
  }

  function triggerBlobDownload(blob, filename) {
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  }

  function getMiniCatResolved() {
    if (miniCatResolved) return miniCatResolved;
    const tpl = (Spec && Spec.OFFICIAL_TEMPLATES && Spec.OFFICIAL_TEMPLATES[0]) || null;
    if (tpl && tpl.fallback) {
      miniCatResolved = Spec.resolveSkin(tpl.fallback);
    }
    return miniCatResolved;
  }

  function drawMiniCatThumbnail(canvas, skinIdx, opts) {
    if (!canvas || !Renderer || !Spec) return;
    const ctx = canvas.getContext('2d');
    const list = Spec.OFFICIAL_TEMPLATES || [];
    const tpl = list[skinIdx % Math.max(1, list.length)];
    const resolved = tpl && tpl.fallback ? Spec.resolveSkin(tpl.fallback) : getMiniCatResolved();
    if (!resolved) return;

    const st = Renderer.createDefaultState();
    st.time = 0.8 + skinIdx * 0.4;
    st.tailPhase = 1.1;
    if (opts && opts.headYaw) st.headYaw = opts.headYaw;
    if (opts && opts.blink) st.blinkProgress = 1;
    if (opts && opts.earFold) st.earFold = opts.earFold;

    ctx.clearRect(0, 0, canvas.width, canvas.height);
    ctx.save();
    if (opts && typeof opts.opacity === 'number') {
      ctx.globalAlpha = opts.opacity;
    }
    Renderer.drawScene(ctx, resolved, st, {
      kbTheme: 'classicMilk',
      eyeTheme: resolved.colorpoint ? 'siameseBlue' : 'neonChartreuse'
    });
    ctx.restore();
  }

  function buildCardOverlaySnippet(item) {
    const id = item.id || item.slug;
    if (id === 'pomodoro-timer') {
      return `<div class="pm-mini-widget pm-mini-pomo"><span class="pm-dot"></span><span>🍅 24:58</span></div>`;
    }
    if (id === 'hover-transparent') {
      return `<div class="pm-mini-widget pm-mini-ghost">${escapeHtml(tr('👻 透明度 28%', '👻 Opacity 28%'))}</div>`;
    }
    if (id === 'paw-cover-privacy') {
      return `<div class="pm-mini-widget pm-mini-privacy">${escapeHtml(tr('🙈 隐私守护中', '🙈 Privacy Shield'))}</div>`;
    }
    if (id === 'caps-lock-indicator') {
      return `<div class="pm-mini-widget pm-mini-caps">⇪ CAPS ON</div>`;
    }
    if (id === 'typing-combo-fx') {
      return `<div class="pm-mini-widget pm-mini-combo"><strong>32</strong> <span>COMBO ✨</span></div>`;
    }
    if (id === 'skin-swap-theater') {
      return `<div class="pm-mini-widget pm-mini-theater">${escapeHtml(tr('🎭 小黑猫交班 → 暹罗上线', '🎭 Shift Handover'))}</div>`;
    }
    if (item.webPreview && item.webPreview.supported === false) {
      return `<div class="pm-mini-widget pm-mini-desktop">${escapeHtml(tr('🖥️ 需桌面进程能力', '🖥️ Desktop Native'))}</div>`;
    }
    return '';
  }

  function getCategoryMeta(catId) {
    const map = window.KuroPluginViewer ? window.KuroPluginViewer.CATEGORY_META : {};
    return map[catId] || { zh: catId, en: catId, badge: catId };
  }

  function getPermissionShortLabel(permId) {
    const map = window.KuroPluginViewer ? window.KuroPluginViewer.PERMISSION_META : {};
    const m = map[permId];
    return m ? tr(m.shortZh, m.shortEn) : permId;
  }

  function getPermissionDesc(permId) {
    const map = window.KuroPluginViewer ? window.KuroPluginViewer.PERMISSION_META : {};
    const m = map[permId];
    return m ? `${permId} — ${tr(m.descZh, m.descEn)}` : permId;
  }

  function syncCounts() {
    const countStr = String(pluginsData.length);
    for (const id of ['nav-count-plugins', 'plaza-plugins-count', 'plugins-tab-plugins-count']) {
      const el = document.getElementById(id);
      if (el) el.textContent = countStr;
    }
    const meta = document.getElementById('topbar-page-meta');
    const pluginsView = document.getElementById('plugins-view');
    if (meta && pluginsView && !pluginsView.hidden) {
      const previewableCount = pluginsData.filter((p) => !p.webPreview || p.webPreview.supported !== false).length;
      meta.textContent = tr(
        `${pluginsData.length} 款插件 · ${previewableCount} 款支持 WebViewer 实时预览`,
        `${pluginsData.length} plugins · ${previewableCount} live WebViewer previews`
      );
    }
  }

  function renderCategoryFilters() {
    const row = document.getElementById('plugins-filter-row');
    if (!row) return;
    row.innerHTML = '';

    const categories = [
      { id: 'all',          zh: `全部 (${pluginsData.length})`, en: `All (${pluginsData.length})` },
      { id: 'productivity', zh: '效率', en: 'Productivity' },
      { id: 'fx',           zh: '特效', en: 'FX' },
      { id: 'visual',       zh: '视觉', en: 'Visual' },
      { id: 'privacy',      zh: '隐私', en: 'Privacy' },
      { id: 'stream',       zh: '直播', en: 'Stream' }
    ];

    for (const cat of categories) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pill' + (activeCategory === cat.id ? ' active' : '');
      btn.dataset.pluginCat = cat.id;
      btn.textContent = tr(cat.zh, cat.en);
      btn.addEventListener('click', () => {
        activeCategory = cat.id;
        renderCategoryFilters();
        renderPluginsGrid();
      });
      row.appendChild(btn);
    }
  }

  function matchesQuery(item, q) {
    if (!q) return true;
    const hay = [
      item.name,
      item.nameEn,
      item.author,
      item.description,
      item.descriptionEn,
      item.slug,
      item.category,
      ...(item.tags || []),
      ...(item.permissions || [])
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function createPluginCard(item, idx) {
    const card = document.createElement('article');
    const supportsWeb = !(item.webPreview && item.webPreview.supported === false);
    card.className = 'plaza-card plugin-card' + (supportsWeb ? '' : ' is-desktop-only');
    card.dataset.pluginSlug = item.slug;

    // Top preview stage
    const media = document.createElement('div');
    media.className = 'plaza-card-media plugin-card-media' + (supportsWeb ? '' : ' is-desktop-only');

    if (item.previewPath) {
      const img = document.createElement('img');
      img.src = item.previewPath;
      img.alt = tr(item.name, item.nameEn || item.name);
      img.loading = 'lazy';
      media.appendChild(img);
    } else {
      const canvas = document.createElement('canvas');
      canvas.width = 360;
      canvas.height = 240;
      canvas.className = 'plaza-live-canvas plugin-card-canvas';
      media.appendChild(canvas);
      const thumbOpts = item.id === 'hover-transparent'
        ? { opacity: 0.34 }
        : item.id === 'paw-cover-privacy'
          ? { blink: true, earFold: 0.45 }
          : !supportsWeb
            ? { opacity: 0.55 }
            : { headYaw: idx % 2 === 0 ? 0.16 : -0.14 };
      drawMiniCatThumbnail(canvas, idx, thumbOpts);

      const snippet = buildCardOverlaySnippet(item);
      if (snippet) {
        const wrap = document.createElement('div');
        wrap.className = 'plugin-card-overlay-preview';
        wrap.innerHTML = snippet;
        media.appendChild(wrap);
      }
    }

    const statusBadge = document.createElement('span');
    statusBadge.className = 'media-badge plugin-preview-badge ' + (supportsWeb ? 'live-ok' : 'desktop-only');
    statusBadge.textContent = supportsWeb
      ? tr('🟢 WebViewer 实时预览', '🟢 Live WebViewer')
      : tr('⚠️ 仅限桌面端 · 查看原因', '⚠️ Desktop Only · Why?');
    media.appendChild(statusBadge);

    const catMeta = getCategoryMeta(item.category);
    const catBadge = document.createElement('span');
    catBadge.className = 'media-badge deco-count plugin-cat-badge';
    catBadge.textContent = tr(catMeta.badge || catMeta.zh, catMeta.en);
    media.appendChild(catBadge);

    media.addEventListener('click', () => {
      if (window.KuroPluginViewer) window.KuroPluginViewer.open(item);
    });

    // Body
    const body = document.createElement('div');
    body.className = 'plaza-card-body';

    const titleText = tr(item.name, item.nameEn || item.name);
    const descText = tr(item.description, item.descriptionEn || item.description);
    const url = safeUrl(item.authorUrl);
    const authorHtml = url
      ? `<a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="author-link">${escapeHtml(item.author)}</a>`
      : `<span>${escapeHtml(item.author)}</span>`;

    const permsHtml = (item.permissions || []).slice(0, 4).map((p) => (
      `<span class="plugin-perm-chip" title="${escapeHtml(getPermissionDesc(p))}">${escapeHtml(getPermissionShortLabel(p))}</span>`
    )).join('');

    const tagsHtml = (item.tags || []).map((t) => `<span class="plaza-tag" data-no-i18n>#${escapeHtml(t)}</span>`).join('');

    const primaryBtnLabel = supportsWeb
      ? tr('WebViewer 实时预览', 'Live WebViewer')
      : tr('查看原因 / 详情', 'See Reason');

    body.innerHTML = `
      <div class="plaza-card-head">
        <h3 data-no-i18n>${escapeHtml(titleText)}</h3>
        <span class="plugin-ver-pill tabular">v${escapeHtml(item.version || '1.0.0')}</span>
      </div>
      <div class="plaza-author-row">
        <span class="plaza-author-text">${escapeHtml(tr('作者：', 'By '))}${authorHtml}</span>
        <span class="plaza-date">${escapeHtml(item.createdAt || '')}</span>
      </div>
      <p class="plaza-desc" data-no-i18n title="${escapeHtml(descText)}">${escapeHtml(descText)}</p>
      <div class="plugin-perm-row" aria-label="${escapeHtml(tr('权限声明', 'Permissions'))}">
        ${permsHtml}
      </div>
      <div class="plaza-tags">${tagsHtml}</div>
      <div class="plaza-card-actions">
        <button type="button" class="btn ${supportsWeb ? 'btn-primary' : 'btn-secondary'} btn-xs" data-act="preview">${escapeHtml(primaryBtnLabel)}</button>
        <button type="button" class="btn btn-secondary btn-xs" data-act="download">${escapeHtml(tr('下载 .kuroplugin', 'Download .kuroplugin'))}</button>
      </div>
    `;

    body.querySelector('[data-act="preview"]').addEventListener('click', () => {
      if (window.KuroPluginViewer) window.KuroPluginViewer.open(item);
    });
    body.querySelector('[data-act="download"]').addEventListener('click', () => {
      if (window.KuroPluginViewer) window.KuroPluginViewer.packageKuroplugin(item);
    });

    card.appendChild(media);
    card.appendChild(body);
    return card;
  }

  function renderPluginsGrid() {
    const grid = document.getElementById('plugins-grid');
    const empty = document.getElementById('plugins-empty');
    if (!grid || !empty) return;

    const FEATURED_ORDER = [
      'pomodoro-timer',
      'typing-combo-fx',
      'paw-cover-privacy',
      'hover-transparent',
      'caps-lock-indicator',
      'app-focus-mood',
      'skin-swap-theater'
    ];
    const filtered = pluginsData
      .filter((item) => {
        if (activeCategory !== 'all' && item.category !== activeCategory) return false;
        return matchesQuery(item, searchQuery);
      })
      .slice()
      .sort((a, b) => {
        const ia = FEATURED_ORDER.indexOf(a.slug);
        const ib = FEATURED_ORDER.indexOf(b.slug);
        if (ia !== -1 && ib !== -1) return ia - ib;
        if (ia !== -1) return -1;
        if (ib !== -1) return 1;
        return String(b.createdAt || '').localeCompare(String(a.createdAt || ''));
      });

    grid.innerHTML = '';
    empty.hidden = filtered.length > 0;
    filtered.forEach((item, idx) => grid.appendChild(createPluginCard(item, idx)));
  }

  async function loadPluginsData() {
    dataLoaded = true;
    try {
      const res = await fetch(`./community-plugins/index.json?v=${Date.now()}`, { cache: 'no-store' });
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      const json = await res.json();
      pluginsData = Array.isArray(json.plugins) ? json.plugins : [];
    } catch (_) {
      pluginsData = [];
    }

    syncCounts();
    renderCategoryFilters();
    renderPluginsGrid();

    if (pendingSlug && pluginsData.length) {
      const target = pendingSlug.toLowerCase();
      pendingSlug = '';
      const matched = pluginsData.find((p) => String(p.slug || '').toLowerCase() === target);
      if (matched && window.KuroPluginViewer) {
        window.KuroPluginViewer.open(matched, { skipHash: true });
      }
    }
  }

  // --- Plugin Submission Packager Modal ---
  function sanitizeSlug(raw) {
    return String(raw || '')
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, '-')
      .replace(/-+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 48);
  }

  function buildSubmitManifestObject() {
    const slug = sanitizeSlug(document.getElementById('psub-slug').value) || 'my-kuro-plugin';
    const name = document.getElementById('psub-name').value.trim() || '我的 KuroCat 插件';
    const nameEn = document.getElementById('psub-name-en').value.trim() || 'My KuroCat Plugin';
    const author = document.getElementById('psub-author').value.trim() || '社区创作者';
    const authorUrl = safeUrl(document.getElementById('psub-author-url').value.trim());
    const category = document.getElementById('psub-category').value || 'productivity';
    const desc = document.getElementById('psub-desc').value.trim() || '一款安全轻量的 KuroCat 桌宠沙箱插件。';
    const descEn = document.getElementById('psub-desc-en').value.trim() || 'A lightweight sandboxed KuroCat desktop pet plugin.';
    const tagsRaw = document.getElementById('psub-tags').value.trim();
    const tags = tagsRaw
      ? tagsRaw.split(/[\s,，、#]+/).map((s) => s.trim()).filter(Boolean).slice(0, 6)
      : ['社区插件'];

    const permInputs = document.querySelectorAll('#psub-perms-grid input[type="checkbox"]:checked');
    const permissions = Array.from(permInputs).map((el) => el.value);
    if (permissions.length === 0) permissions.push('overlay:render');

    const supportsWeb = document.getElementById('psub-web-supported').checked;
    const webPreview = supportsWeb
      ? { supported: true }
      : {
          supported: false,
          reason: document.getElementById('psub-unavail-reason').value.trim() || '该插件依赖操作系统原生能力，浏览器沙箱无法访问。',
          reasonEn: document.getElementById('psub-unavail-reason-en').value.trim() || 'Requires OS native capabilities unavailable inside browser sandboxes.',
          requiredNativeCapabilities: (document.getElementById('psub-native-caps').value.trim() || 'os:active-window-process')
            .split(/[\s,，]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        };

    return {
      formatVersion: 1,
      id: slug,
      name,
      nameEn,
      version: '1.0.0',
      author,
      authorUrl,
      category,
      description: desc,
      descriptionEn: descEn,
      tags,
      permissions,
      defaultConfig: {
        accentColor: '#B45309'
      },
      settingsSchema: [
        {
          key: 'accentColor',
          type: 'color',
          label: '主题强调色',
          labelEn: 'Accent Color'
        }
      ],
      webPreview,
      entry: 'plugin.html',
      createdAt: new Date().toISOString().slice(0, 10)
    };
  }

  function updatePluginSubmitPreview() {
    const manifest = buildSubmitManifestObject();
    const pathEl = document.getElementById('psub-target-path');
    const preEl = document.getElementById('psub-manifest-preview');
    const extraEl = document.getElementById('psub-unavail-extra');
    if (pathEl) pathEl.textContent = `community-plugins/${manifest.id}/`;
    if (preEl) preEl.textContent = JSON.stringify(manifest, null, 2);
    if (extraEl) extraEl.hidden = manifest.webPreview.supported !== false;
  }

  function openPluginSubmitModal() {
    const modal = document.getElementById('plugin-submit-modal');
    if (!modal) return;
    const htmlEditor = document.getElementById('psub-html-code');
    if (htmlEditor && !htmlEditor.value.trim()) {
      htmlEditor.value = customPluginHtml || STARTER_PLUGIN_HTML;
    }
    updatePluginSubmitPreview();
    modal.hidden = false;
  }

  function closePluginSubmitModal() {
    const modal = document.getElementById('plugin-submit-modal');
    if (modal) modal.hidden = true;
  }

  function initEvents() {
    const searchInput = document.getElementById('plugins-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderPluginsGrid();
      });
    }

    const openSubmitBtns = [
      document.getElementById('btn-plugins-submit'),
      document.getElementById('btn-plugins-submit-inline')
    ];
    for (const btn of openSubmitBtns) {
      if (btn) btn.addEventListener('click', openPluginSubmitModal);
    }

    const submitModal = document.getElementById('plugin-submit-modal');
    const closeBtn = document.getElementById('btn-close-plugin-submit');
    if (closeBtn) closeBtn.addEventListener('click', closePluginSubmitModal);
    if (submitModal) {
      submitModal.addEventListener('click', (e) => {
        if (e.target === submitModal) closePluginSubmitModal();
      });
    }

    [
      'psub-slug', 'psub-name', 'psub-name-en', 'psub-author', 'psub-author-url',
      'psub-category', 'psub-desc', 'psub-desc-en', 'psub-tags',
      'psub-web-supported', 'psub-unavail-reason', 'psub-unavail-reason-en', 'psub-native-caps'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('input', updatePluginSubmitPreview);
      if (el) el.addEventListener('change', updatePluginSubmitPreview);
    });

    document.querySelectorAll('#psub-perms-grid input[type="checkbox"]').forEach((cb) => {
      cb.addEventListener('change', updatePluginSubmitPreview);
    });

    const uploadHtmlInput = document.getElementById('psub-html-file');
    if (uploadHtmlInput) {
      uploadHtmlInput.addEventListener('change', (e) => {
        const file = e.target.files && e.target.files[0];
        if (!file) return;
        const reader = new FileReader();
        reader.onload = () => {
          customPluginHtml = String(reader.result || '');
          const ta = document.getElementById('psub-html-code');
          if (ta) ta.value = customPluginHtml;
          showToast(tr('已载入 plugin.html 源码', 'Loaded plugin.html source'));
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    const dlManifestBtn = document.getElementById('btn-psub-dl-manifest');
    if (dlManifestBtn) {
      dlManifestBtn.addEventListener('click', () => {
        const manifest = buildSubmitManifestObject();
        triggerBlobDownload(
          new Blob([JSON.stringify(manifest, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }),
          'manifest.json'
        );
        showToast(tr('已下载 manifest.json', 'Downloaded manifest.json'));
      });
    }

    const dlHtmlBtn = document.getElementById('btn-psub-dl-html');
    if (dlHtmlBtn) {
      dlHtmlBtn.addEventListener('click', () => {
        const ta = document.getElementById('psub-html-code');
        const html = (ta && ta.value.trim()) ? ta.value : STARTER_PLUGIN_HTML;
        triggerBlobDownload(new Blob([html], { type: 'text/html;charset=utf-8' }), 'plugin.html');
        showToast(tr('已下载 plugin.html', 'Downloaded plugin.html'));
      });
    }

    const dlBundleBtn = document.getElementById('btn-psub-dl-bundle');
    if (dlBundleBtn) {
      dlBundleBtn.addEventListener('click', () => {
        const manifest = buildSubmitManifestObject();
        const ta = document.getElementById('psub-html-code');
        const html = (ta && ta.value.trim()) ? ta.value : STARTER_PLUGIN_HTML;
        const bundle = {
          format: 'kuroplugin',
          formatVersion: 1,
          manifest,
          pluginHtml: html,
          files: { 'plugin.html': html },
          exportedAt: new Date().toISOString()
        };
        triggerBlobDownload(
          new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }),
          `${manifest.id}.kuroplugin`
        );
        showToast(tr(`已打包下载 ${manifest.id}.kuroplugin`, `Packaged ${manifest.id}.kuroplugin`));
      });
    }

    window.addEventListener('kurocat:langchange', () => {
      syncCounts();
      renderCategoryFilters();
      renderPluginsGrid();
    });
  }

  window.KuroPlugins = {
    load: loadPluginsData,
    getCount: () => pluginsData.length,
    onEnter(slug) {
      if (slug) pendingSlug = slug;
      if (!dataLoaded) {
        loadPluginsData();
      } else {
        syncCounts();
        renderCategoryFilters();
        renderPluginsGrid();
        if (pendingSlug) {
          const target = pendingSlug.toLowerCase();
          pendingSlug = '';
          const matched = pluginsData.find((p) => String(p.slug || '').toLowerCase() === target);
          if (matched && window.KuroPluginViewer) {
            window.KuroPluginViewer.open(matched, { skipHash: true });
          }
        }
      }
    },
    onLeave() {
      if (window.KuroPluginViewer && window.KuroPluginViewer.isOpen()) {
        window.KuroPluginViewer.close(true);
      }
    },
    openBySlug(slug) {
      if (!slug) {
        if (window.KuroPluginViewer && window.KuroPluginViewer.isOpen()) {
          window.KuroPluginViewer.close(true);
        }
        return;
      }
      if (!dataLoaded || pluginsData.length === 0) {
        pendingSlug = slug;
        if (!dataLoaded) loadPluginsData();
        return;
      }
      const matched = pluginsData.find((p) => String(p.slug || '').toLowerCase() === slug.toLowerCase());
      if (matched && window.KuroPluginViewer) {
        window.KuroPluginViewer.open(matched, { skipHash: true });
      }
    },
    openSubmitModal: openPluginSubmitModal,
    handleEscape() {
      const submitModal = document.getElementById('plugin-submit-modal');
      if (submitModal && !submitModal.hidden) {
        closePluginSubmitModal();
        return true;
      }
      if (window.KuroPluginViewer && window.KuroPluginViewer.isOpen()) {
        window.KuroPluginViewer.close();
        return true;
      }
      return false;
    }
  };

  initEvents();
  loadPluginsData();
})();

/* KuroCat Plugin Marketplace v3 — Clean Flat Card Grid + Sleek Split Detail Modal
 * - Flat responsive grid with clean covers (zero corner pill badges) & crisp short titles
 * - Click any card -> Split Modal: Left = Live 2.5D Real-Cat WebViewer, Right = Info, Guide & Actions
 * - Preserves Spec Modal, Validated Submission Packager Modal, and deep-link #plugins/<slug>
 */
(function () {
  'use strict';

  const Viewer = window.KuroPluginViewer;
  const Schema = window.KuroPluginSchema;

  let pluginsData = [];
  let loadStatus = 'idle'; // 'idle' | 'loading' | 'success' | 'error'
  let loadingPromise = null;
  let routeEpoch = 0;

  let activeCategory = 'all';
  let searchQuery = '';
  let activeModalPlugin = null;
  let activeEdgeSide = 'right';
  let voiceAutoActive = false;
  let musicPlaying = true;

  let lastModalOpener = null;
  let lastSpecOpener = null;
  let lastSubmitOpener = null;
  let customPluginHtml = '';
  let stageSlotResizeObserver = null;

  const FEATURED_ORDER = [
    'edge-peek-hide',
    'ear-boing-pet',
    'music-beat-pulse',
    'voice-mouth-sync',
    'pomodoro-timer',
    'paw-cover-privacy',
    'typing-combo-fx',
    'hover-transparent',
    'caps-lock-indicator',
    'skin-swap-theater',
    'app-focus-mood'
  ];

  const CARD_SHORT_TITLE = {
    'edge-peek-hide': { zh: '贴边探头', en: 'Edge Peek' },
    'ear-boing-pet': { zh: '摸耳弹跳', en: 'Ear Boing' },
    'music-beat-pulse': { zh: '音乐律动', en: 'Music Pulse' },
    'voice-mouth-sync': { zh: '说话张嘴', en: 'Voice Sync' },
    'pomodoro-timer': { zh: '番茄专注', en: 'Pomodoro' },
    'paw-cover-privacy': { zh: '隐私捂眼', en: 'Privacy Paws' },
    'typing-combo-fx': { zh: '连击特效', en: 'Typing Combo' },
    'hover-transparent': { zh: '悬停透明', en: 'Hover Ghost' },
    'caps-lock-indicator': { zh: '大小写徽章', en: 'Caps Badge' },
    'skin-swap-theater': { zh: '换肤剧场', en: 'Skin Theater' },
    'app-focus-mood': { zh: '应用换装', en: 'App Mood' }
  };

  const CARD_SHORT_SUBTITLE = {
    'edge-peek-hide': { zh: '藏起键鼠，四边扒框探头看你', en: 'Tuck desk & peek from any screen edge' },
    'ear-boing-pet': { zh: '轻抚猫耳柔软折弹，飘出小爱心', en: 'Soft elastic ear bend with pink hearts' },
    'music-beat-pulse': { zh: '戴上珊瑚耳机，随节拍泛起低音波纹', en: 'Coral headphones with gentle bass waves' },
    'voice-mouth-sync': { zh: '随音量粉嫩张嘴，颊畔绽放轻声波', en: 'Cute open-mouth voice sync & wave arcs' },
    'pomodoro-timer': { zh: '桌边番茄钟、倒计时与正计时', en: 'Pomodoro, countdown & stopwatch' },
    'paw-cover-privacy': { zh: '输入密码时自动举起双爪捂眼', en: 'Covers eyes automatically on passwords' },
    'typing-combo-fx': { zh: '敲击键盘绽放连击星光与打字速度', en: 'Sparkling typing combos & WPM speed' },
    'hover-transparent': { zh: '鼠标靠近自动半透明，不挡画面', en: 'Turns translucent when cursor hovers' },
    'caps-lock-indicator': { zh: '大写锁定开启时亮起醒目微徽章', en: 'Shows a subtle badge when Caps Lock is on' },
    'skin-swap-theater': { zh: '切换猫咪皮肤时播放舞台换装演出', en: 'Smooth stage transition when swapping skins' },
    'app-focus-mood': { zh: '随前台应用自动切换猫咪状态与外观', en: 'Adapts cat look to active desktop app' }
  };

  const STARTER_PLUGIN_HTML = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <style>
    :root { --accent: #B45309; }
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; background: transparent; pointer-events: none;
      font-family: -apple-system, BlinkMacSystemFont, "PingFang SC", sans-serif;
    }
    .badge {
      position: fixed; top: 14px; right: 14px;
      padding: 6px 12px; border-radius: 999px;
      background: rgba(255, 253, 249, 0.94);
      border: 1.5px solid var(--accent);
      color: #17191E; font-size: 12px; font-weight: 600;
      display: inline-flex; align-items: center; gap: 6px;
    }
    .dot { width: 7px; height: 7px; border-radius: 50%; background: var(--accent); }
  </style>
</head>
<body>
  <div class="badge" id="badge"><span class="dot"></span><span id="txt">KuroCat 插件已就绪</span></div>
  <script>
    (function () {
      const api = window.KuroPlugin;
      const txt = document.getElementById('txt');
      let locale = 'zh';
      let beats = 0;
      let kpm = 0;
      let pluginName = 'My Plugin';
      function applyAccent(c) {
        document.documentElement.style.setProperty('--accent', c || '#B45309');
      }
      function render() {
        if (beats > 0) {
          txt.textContent = locale === 'en' ? beats + ' beats · ' + kpm + ' KPM' : '已敲击 ' + beats + ' 下 · ' + kpm + ' KPM';
        } else {
          txt.textContent = pluginName;
        }
      }
      api.onInit((ctx) => {
        locale = ctx.locale || 'zh';
        pluginName = ctx.manifest ? (locale === 'en' ? ctx.manifest.nameEn : ctx.manifest.name) : 'My Plugin';
        applyAccent(ctx.config && ctx.config.accentColor);
        render();
      });
      api.onConfigChange((next) => applyAccent(next && next.accentColor));
      api.onLocaleChange((nextLocale) => {
        locale = nextLocale === 'en' ? 'en' : 'zh';
        const m = api.getManifest();
        if (m) pluginName = locale === 'en' ? (m.nameEn || m.name) : m.name;
        render();
      });
      api.onEvent('typingBeat', (ev) => {
        beats += 1;
        kpm = Math.round((ev && ev.kpm) || 0);
        render();
      });
    })();
  </script>
</body>
</html>
`;

  function isEn() {
    return Boolean(window.KuroI18n && window.KuroI18n.lang === 'en');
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

  function showToast(msg) {
    if (window.KuroWorkshopAPI && typeof window.KuroWorkshopAPI.showToast === 'function') {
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

  function findPlugin(slug) {
    if (!slug) return null;
    const low = String(slug).toLowerCase();
    return pluginsData.find((p) => String(p.slug || p.id || '').toLowerCase() === low) || null;
  }

  function supportsWebPreview(plugin) {
    return !(plugin && plugin.webPreview && plugin.webPreview.supported === false);
  }

  function cardShortTitle(plugin) {
    if (!plugin) return '';
    const custom = CARD_SHORT_TITLE[plugin.slug || plugin.id];
    if (custom) return tr(custom.zh, custom.en);
    return tr(plugin.name, plugin.nameEn || plugin.name);
  }

  function cardShortSubtitle(plugin) {
    if (!plugin) return '';
    const custom = CARD_SHORT_SUBTITLE[plugin.slug || plugin.id];
    if (custom) return tr(custom.zh, custom.en);
    return tr(plugin.description, plugin.descriptionEn || plugin.description);
  }

  function pluginFullDesc(plugin) {
    if (!plugin) return '';
    return tr(plugin.description, plugin.descriptionEn || plugin.description);
  }

  function formatUnit(unit) {
    if (!unit) return '';
    if (unit === 'min') return tr('分钟', 'min');
    if (unit === 'ms') return tr('毫秒', 'ms');
    if (unit === 's') return tr('秒', 's');
    if (unit === 'x') return tr('倍', 'x');
    return unit;
  }

  function setBackgroundInert(inert) {
    const shell = document.querySelector('.studio-shell');
    if (shell && 'inert' in shell) {
      shell.inert = Boolean(inert);
    }
  }

  function getFocusableElements(root) {
    if (!root) return [];
    const selector = 'a[href], button:not([disabled]), input:not([disabled]):not([type="hidden"]), select:not([disabled]), textarea:not([disabled]), summary, [tabindex]:not([tabindex="-1"])';
    return Array.from(root.querySelectorAll(selector)).filter((el) => {
      if (el.hidden || el.closest('[hidden]')) return false;
      const style = window.getComputedStyle(el);
      return style.display !== 'none' && style.visibility !== 'hidden';
    });
  }

  function bindModalFocusTrap(modalEl) {
    if (!modalEl || modalEl.dataset.focusTrapBound === '1') return;
    modalEl.dataset.focusTrapBound = '1';
    modalEl.addEventListener('keydown', (e) => {
      if (e.key !== 'Tab' || modalEl.hidden) return;
      const focusables = getFocusableElements(modalEl);
      if (focusables.length === 0) {
        e.preventDefault();
        return;
      }
      const first = focusables[0];
      const last = focusables[focusables.length - 1];
      const active = document.activeElement;
      if (e.shiftKey) {
        if (active === first || !modalEl.contains(active)) {
          e.preventDefault();
          last.focus();
        }
      } else if (active === last || !modalEl.contains(active)) {
        e.preventDefault();
        first.focus();
      }
    });
  }

  function updateCatStageBoxSize() {
    const slot = document.getElementById('plugins-cat-slot');
    const box = document.getElementById('plugins-stage-box');
    if (!slot || !box) return;
    const availW = slot.clientWidth;
    const availH = slot.clientHeight;
    if (availW <= 0 || availH <= 0) return;
    const ratio = 360 / 320;
    const w = Math.max(160, Math.min(500, Math.floor(Math.min(availW, availH * ratio))));
    const h = Math.round(w / ratio);
    box.style.width = `${w}px`;
    box.style.height = `${h}px`;
    if (Viewer && typeof Viewer.relayoutInteractiveOverlays === 'function') {
      Viewer.relayoutInteractiveOverlays();
    }
  }

  // --- Counts & Topbar Meta ---
  function syncCounts() {
    const total = pluginsData.length;
    const countStr = String(total);
    for (const id of ['nav-count-plugins', 'plaza-plugins-count']) {
      const el = document.getElementById(id);
      if (el) el.textContent = countStr;
    }
    const meta = document.getElementById('topbar-page-meta');
    const pluginsView = document.getElementById('plugins-view');
    if (meta && pluginsView && !pluginsView.hidden) {
      const playable = pluginsData.filter((p) => supportsWebPreview(p)).length;
      const desktopOnly = Math.max(0, total - playable);
      meta.textContent = desktopOnly > 0
        ? tr(
            `${total} 款插件 · ${playable} 款可在线体验 · ${desktopOnly} 款仅桌面端`,
            `${total} plugins · ${playable} playable online · ${desktopOnly} desktop-only`
          )
        : tr(
            `${total} 款插件 · ${playable} 款可在线体验`,
            `${total} plugins · ${playable} playable online`
          );
    }
  }

  // --- Data Loader ---
  async function loadPluginsData(forceReload) {
    if (loadStatus === 'success' && !forceReload) return pluginsData;
    if (loadingPromise && !forceReload) return loadingPromise;

    loadStatus = 'loading';
    renderMarketGrid();

    loadingPromise = (async () => {
      try {
        const res = await fetch(`./community-plugins/index.json?v=${Date.now()}`, { cache: 'no-store' });
        if (!res.ok) throw new Error(`HTTP ${res.status}`);
        const json = await res.json();
        pluginsData = Array.isArray(json.plugins) ? json.plugins : [];
        loadStatus = 'success';
      } catch (_) {
        pluginsData = [];
        loadStatus = 'error';
      } finally {
        loadingPromise = null;
      }

      syncCounts();
      renderCategoryFilters();
      renderMarketGrid();
      return pluginsData;
    })();

    return loadingPromise;
  }

  function renderFallbackPluginCoverDataUrl(plugin) {
    if (!Viewer || typeof Viewer.renderPluginCoverCanvas !== 'function') return '';
    try {
      const off = document.createElement('canvas');
      off.width = 540;
      off.height = 360;
      Viewer.renderPluginCoverCanvas(off, plugin);
      const url = off.toDataURL('image/webp', 0.88);
      off.width = 0;
      off.height = 0;
      return url;
    } catch (_) {
      return '';
    }
  }

  // --- Flat Marketplace Filters & Grid ---
  function renderCategoryFilters() {
    const row = document.getElementById('plugins-filter-row');
    if (!row) return;
    row.innerHTML = '';

    const cats = [
      { id: 'all', zh: `全部 (${pluginsData.length})`, en: `All (${pluginsData.length})` },
      { id: 'visual', zh: '视觉', en: 'Visual' },
      { id: 'fx', zh: '特效', en: 'FX' },
      { id: 'productivity', zh: '效率', en: 'Productivity' },
      { id: 'privacy', zh: '隐私', en: 'Privacy' },
      { id: 'stream', zh: '直播', en: 'Stream' }
    ];

    for (const c of cats) {
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'pmarket-pill' + (activeCategory === c.id ? ' active' : '');
      btn.setAttribute('role', 'tab');
      btn.setAttribute('aria-selected', activeCategory === c.id ? 'true' : 'false');
      btn.textContent = tr(c.zh, c.en);
      btn.addEventListener('click', () => {
        activeCategory = c.id;
        renderCategoryFilters();
        renderMarketGrid();
      });
      row.appendChild(btn);
    }
  }

  function matchesSearch(item, q) {
    if (!q) return true;
    const hay = [
      cardShortTitle(item),
      cardShortSubtitle(item),
      item.name,
      item.nameEn,
      item.author,
      item.description,
      item.descriptionEn,
      item.slug,
      ...(item.tags || []),
      ...(item.tagsEn || [])
    ].join(' ').toLowerCase();
    return hay.includes(q);
  }

  function createMarketCard(plugin, index) {
    const supportsWeb = supportsWebPreview(plugin);

    const card = document.createElement('button');
    card.type = 'button';
    card.className = 'pmarket-card';
    card.dataset.pluginSlug = plugin.slug;
    card.setAttribute('aria-label', `${cardShortTitle(plugin)} — ${cardShortSubtitle(plugin)}`);

    const media = document.createElement('div');
    media.className = 'pmarket-card-media';

    const img = document.createElement('img');
    img.className = 'pmarket-cover-img';
    img.width = 540;
    img.height = 360;
    img.decoding = 'async';
    img.loading = index < 6 ? 'eager' : 'lazy';
    if (index < 6) img.fetchPriority = 'high';
    img.alt = `${cardShortTitle(plugin)} — ${cardShortSubtitle(plugin)}`;
    const primarySrc = plugin.previewPath
      ? (plugin.previewPath.startsWith('./') || plugin.previewPath.startsWith('/') ? plugin.previewPath : `./${plugin.previewPath}`)
      : `./assets/covers/plugins/${plugin.slug}.webp`;
    img.src = primarySrc;
    img.addEventListener('error', () => {
      if (img.dataset.fallbackDone === '1') return;
      img.dataset.fallbackDone = '1';
      const dataUrl = renderFallbackPluginCoverDataUrl(plugin);
      if (dataUrl) img.src = dataUrl;
    });
    media.appendChild(img);

    const body = document.createElement('div');
    body.className = 'pmarket-card-body';

    const titleRow = document.createElement('div');
    titleRow.className = 'pmarket-card-title-row';

    const title = document.createElement('h3');
    title.className = 'pmarket-card-title';
    title.setAttribute('data-no-i18n', '');
    title.textContent = cardShortTitle(plugin);
    titleRow.appendChild(title);

    if (!supportsWeb) {
      const desktopNote = document.createElement('span');
      desktopNote.className = 'pmarket-desktop-tag';
      desktopNote.setAttribute('data-no-i18n', '');
      desktopNote.textContent = tr('仅桌面端', 'Desktop only');
      titleRow.appendChild(desktopNote);
    }

    const desc = document.createElement('p');
    desc.className = 'pmarket-card-desc';
    desc.setAttribute('data-no-i18n', '');
    desc.textContent = cardShortSubtitle(plugin);

    body.appendChild(titleRow);
    body.appendChild(desc);

    card.appendChild(media);
    card.appendChild(body);

    card.addEventListener('click', () => {
      openPluginModal(plugin, card);
    });

    return card;
  }

  function renderMarketGrid() {
    const grid = document.getElementById('plugins-grid');
    const stateBox = document.getElementById('plugins-catalog-state');
    if (!grid || !stateBox) return;

    if (loadStatus === 'loading') {
      grid.innerHTML = '';
      stateBox.hidden = false;
      stateBox.innerHTML = `<p>${escapeHtml(tr('正在加载插件列表…', 'Loading plugins…'))}</p>`;
      return;
    }

    if (loadStatus === 'error') {
      grid.innerHTML = '';
      stateBox.hidden = false;
      stateBox.innerHTML = `
        <p>${escapeHtml(tr('插件列表加载失败，请重试。', 'Could not load plugins. Please try again.'))}</p>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-plugins-retry-load">${escapeHtml(tr('重新加载', 'Retry'))}</button>
      `;
      const retryBtn = stateBox.querySelector('#btn-plugins-retry-load');
      if (retryBtn) retryBtn.addEventListener('click', () => loadPluginsData(true));
      return;
    }

    const filtered = pluginsData
      .filter((item) => {
        if (activeCategory !== 'all' && item.category !== activeCategory) return false;
        return matchesSearch(item, searchQuery);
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
    if (filtered.length === 0) {
      stateBox.hidden = false;
      stateBox.innerHTML = `
        <p>${escapeHtml(tr('没有找到匹配的插件。', 'No matching plugins found.'))}</p>
        <button type="button" class="btn btn-secondary btn-sm" id="btn-plugins-clear-filters">${escapeHtml(tr('清空筛选', 'Clear filters'))}</button>
      `;
      const clearBtn = stateBox.querySelector('#btn-plugins-clear-filters');
      if (clearBtn) {
        clearBtn.addEventListener('click', () => {
          activeCategory = 'all';
          searchQuery = '';
          const inp = document.getElementById('plugins-search-input');
          if (inp) inp.value = '';
          renderCategoryFilters();
          renderMarketGrid();
        });
      }
      return;
    }

    stateBox.hidden = true;
    const frag = document.createDocumentFragment();
    filtered.forEach((item, idx) => {
      frag.appendChild(createMarketCard(item, idx));
    });
    grid.appendChild(frag);
  }

  // --- Split Detail Modal (Left = Live 2.5D Real-Cat WebViewer, Right = Info + Guide + Actions) ---
  function syncModalControls(plugin) {
    const slug = plugin ? plugin.slug : '';
    const webOk = plugin ? supportsWebPreview(plugin) : false;

    const barMap = [
      ['pstage-edge-bar', 'edge-peek-hide'],
      ['pstage-ear-bar', 'ear-boing-pet'],
      ['pstage-music-bar', 'music-beat-pulse'],
      ['pstage-voice-bar', 'voice-mouth-sync'],
      ['pstage-pomo-bar', 'pomodoro-timer'],
      ['pstage-password-bar', 'paw-cover-privacy'],
      ['pstage-hover-bar', 'hover-transparent'],
      ['pstage-combo-bar', 'typing-combo-fx'],
      ['pstage-caps-bar', 'caps-lock-indicator'],
      ['pstage-skin-bar', 'skin-swap-theater']
    ];

    for (const [id, barSlug] of barMap) {
      const el = document.getElementById(id);
      if (el) el.hidden = !(webOk && slug === barSlug);
    }

    // Sync edge-peek-hide segmented direction buttons
    const edgeBar = document.getElementById('pstage-edge-bar');
    if (edgeBar && !edgeBar.hidden) {
      edgeBar.querySelectorAll('[data-edge-side]').forEach((btn) => {
        const active = btn.dataset.edgeSide === activeEdgeSide;
        btn.classList.toggle('active', active);
        btn.setAttribute('aria-pressed', active ? 'true' : 'false');
      });
    }

    // Sync voice-mouth-sync button state
    const voiceBtn = document.getElementById('btn-pstage-voice-demo');
    if (voiceBtn) {
      voiceBtn.classList.toggle('is-active', voiceAutoActive);
      voiceBtn.setAttribute('aria-pressed', voiceAutoActive ? 'true' : 'false');
      voiceBtn.textContent = voiceAutoActive ? tr('停止模拟', 'Stop Demo') : tr('模拟说话', 'Simulate');
    }

    // Sync music-beat-pulse button state
    const musicBtn = document.getElementById('btn-pstage-music-toggle');
    if (musicBtn) {
      musicBtn.textContent = musicPlaying ? tr('暂停节拍', 'Pause Beat') : tr('播放节拍', 'Play Beat');
    }

    // Sync caps-lock keycap state
    const capsBtn = document.getElementById('btn-pstage-caps-toggle');
    if (capsBtn && Viewer) {
      const capsOn = Viewer.getEffectiveCapsState && Viewer.getEffectiveCapsState() === 'on';
      capsBtn.classList.toggle('is-active', capsOn);
      capsBtn.setAttribute('aria-pressed', capsOn ? 'true' : 'false');
    }

    // Sync hover-transparent button state
    const hoverBtn = document.getElementById('btn-pstage-hover-toggle');
    if (hoverBtn && Viewer && typeof Viewer.isHoverDemoActive === 'function') {
      const active = Viewer.isHoverDemoActive();
      hoverBtn.classList.toggle('is-active', active);
      hoverBtn.setAttribute('aria-pressed', active ? 'true' : 'false');
      hoverBtn.textContent = active ? tr('恢复实体', 'Restore') : tr('模拟悬停', 'Simulate Hover');
    }

    // Sync skin-swap-theater buttons
    const skinBar = document.getElementById('pstage-skin-bar');
    if (skinBar && Viewer && typeof Viewer.getActiveSkinId === 'function') {
      const activeSkin = Viewer.getActiveSkinId();
      skinBar.querySelectorAll('[data-stage-skin]').forEach((btn) => {
        const act = btn.dataset.stageSkin === activeSkin;
        btn.classList.toggle('active', act);
        btn.setAttribute('aria-pressed', act ? 'true' : 'false');
      });
    }
  }

  function renderModalSettings(plugin) {
    const details = document.getElementById('pmodal-settings-details');
    const body = document.getElementById('pmodal-settings-body');
    const summary = document.getElementById('pmodal-settings-summary');
    if (!details || !body) return;

    if (summary) summary.textContent = tr('调整预览参数', 'Customize Preview Settings');

    const webOk = supportsWebPreview(plugin);
    const schema = Array.isArray(plugin.settingsSchema) ? plugin.settingsSchema : [];
    if (!webOk || schema.length === 0) {
      details.hidden = true;
      details.open = false;
      body.innerHTML = '';
      return;
    }

    const session = Viewer ? Viewer.getSession(plugin.slug) : null;
    const cfg = (session && session.config) || plugin.defaultConfig || {};
    body.innerHTML = '';

    for (const item of schema) {
      const visible = Schema ? Schema.evaluateVisibleWhen(item, cfg) : true;
      if (!visible) continue;
      const val = cfg[item.key] !== undefined ? cfg[item.key] : (plugin.defaultConfig ? plugin.defaultConfig[item.key] : undefined);

      const row = document.createElement('label');
      row.className = 'pmodal-setting-row';
      const lbl = document.createElement('span');
      lbl.textContent = tr(item.label, item.labelEn || item.label);
      row.appendChild(lbl);

      if (item.type === 'boolean') {
        const inp = document.createElement('input');
        inp.type = 'checkbox';
        inp.checked = Boolean(val);
        inp.addEventListener('change', () => {
          if (Viewer) Viewer.updatePluginConfig(plugin.slug, { [item.key]: inp.checked }, 'host');
        });
        row.appendChild(inp);
      } else if (item.type === 'select') {
        const sel = document.createElement('select');
        for (const opt of (item.options || [])) {
          const o = document.createElement('option');
          o.value = opt.value;
          o.textContent = tr(opt.label, opt.labelEn || opt.label);
          if (opt.value === val) o.selected = true;
          sel.appendChild(o);
        }
        sel.addEventListener('change', () => {
          if (plugin.slug === 'edge-peek-hide' && item.key === 'side') {
            activeEdgeSide = sel.value;
            syncModalControls(plugin);
          }
          if (Viewer) Viewer.updatePluginConfig(plugin.slug, { [item.key]: sel.value }, 'host');
        });
        row.appendChild(sel);
      } else if (item.type === 'color') {
        const inp = document.createElement('input');
        inp.type = 'color';
        inp.value = (Schema && Schema.normalizeHexColor(val)) || '#EA6B4E';
        inp.addEventListener('input', () => {
          if (Viewer) Viewer.updatePluginConfig(plugin.slug, { [item.key]: inp.value }, 'host');
        });
        row.appendChild(inp);
      } else if (item.type === 'number') {
        const wrap = document.createElement('span');
        wrap.className = 'pmodal-setting-range-wrap';
        const range = document.createElement('input');
        range.type = 'range';
        range.min = String(item.min);
        range.max = String(item.max);
        range.step = String(item.step || 1);
        range.value = String(val);
        const valEl = document.createElement('span');
        valEl.className = 'pmodal-setting-val tabular';
        const fmt = (n) => `${n}${formatUnit(item.unit)}`;
        valEl.textContent = fmt(val);
        range.addEventListener('input', () => {
          const num = Number(range.value);
          valEl.textContent = fmt(num);
          if (Viewer) Viewer.updatePluginConfig(plugin.slug, { [item.key]: num }, 'host');
        });
        wrap.appendChild(range);
        wrap.appendChild(valEl);
        row.appendChild(wrap);
      }

      body.appendChild(row);
    }

    details.hidden = body.children.length === 0;
  }

  function renderModalInfo(plugin) {
    const titleEl = document.getElementById('pmodal-title');
    const metaEl = document.getElementById('pmodal-meta');
    const descEl = document.getElementById('pmodal-desc');
    const howtoTitle = document.getElementById('pmodal-howto-title');
    const howtoSteps = document.getElementById('pmodal-howto-steps');
    const capTitle = document.getElementById('pmodal-cap-title');
    const capText = document.getElementById('pmodal-cap-text');
    const capList = document.getElementById('pmodal-cap-list');
    const desktopCard = document.getElementById('pmodal-desktop-only-card');
    const desktopTitle = document.getElementById('pmodal-desktop-only-title');
    const desktopReason = document.getElementById('pmodal-desktop-only-reason');
    const desktopCaps = document.getElementById('pmodal-desktop-only-caps');
    const dlBtn = document.getElementById('btn-pmodal-download');
    const shareBtn = document.getElementById('btn-pmodal-share');

    const webOk = supportsWebPreview(plugin);
    if (titleEl) titleEl.textContent = cardShortTitle(plugin);
    if (metaEl) {
      const full = tr(plugin.name, plugin.nameEn || plugin.name);
      const short = cardShortTitle(plugin);
      const suffix = full && full !== short ? ` · ${full}` : '';
      const modeTag = webOk ? tr('可在线体验', 'Live Web Preview') : tr('仅桌面端', 'Desktop Only');
      metaEl.textContent = `v${plugin.version || '1.0.0'} · ${plugin.author || 'KuroCat'} · ${modeTag}${suffix}`;
    }
    if (descEl) descEl.textContent = pluginFullDesc(plugin);

    if (howtoTitle) howtoTitle.textContent = tr('使用方法', 'How to Install');
    if (howtoSteps) {
      howtoSteps.innerHTML = isEn()
        ? '<li>Click <strong>Download .kuroplugin</strong> below to save the package.</li><li>Drag and drop the file directly onto your desktop KuroCat pet to install.</li>'
        : '<li>点击下方「下载 <code>.kuroplugin</code>」保存插件文件</li><li>直接拖放到桌面运行中的 KuroCat 小猫身上松手即可安装</li>';
    }

    if (capTitle) capTitle.textContent = tr('运行能力说明', 'Web & Desktop Capabilities');

    const wp = plugin.webPreview || {};
    const caps = Array.isArray(wp.requiredNativeCapabilities) ? wp.requiredNativeCapabilities : [];
    const capLabels = caps.map((key) => {
      const m = Viewer && Viewer.NATIVE_CAP_META && Viewer.NATIVE_CAP_META[key];
      return m ? tr(m.zh, m.en) : key;
    });

    if (capText) {
      if (wp.reason || wp.reasonEn) {
        capText.textContent = tr(wp.reason || '', wp.reasonEn || wp.reason || '');
      } else if (webOk) {
        capText.textContent = tr(
          '网页端 WebViewer 与桌面端视觉表现一致，可直接在左侧真猫舞台实时交互体验。',
          'Runs live in the left WebViewer stage with full interactive parity.'
        );
      } else {
        capText.textContent = tr(
          '该插件依赖操作系统原生桌面接口，无法在网页浏览器中直接读取系统信息。',
          'Requires native OS desktop APIs unavailable inside web browsers.'
        );
      }
    }

    if (capList) {
      if (capLabels.length > 0) {
        capList.hidden = false;
        capList.innerHTML = capLabels.map((txt) => `<li>${escapeHtml(txt)}</li>`).join('');
      } else {
        capList.hidden = true;
        capList.innerHTML = '';
      }
    }

    // Left-stage honest desktop-only card for non-web-previewable plugins (e.g. app-focus-mood)
    if (desktopCard) {
      desktopCard.hidden = webOk;
      if (!webOk) {
        if (desktopTitle) desktopTitle.textContent = tr('无法网页预览 · 仅支持桌面端运行', 'Web Preview Unavailable · Desktop Only');
        if (desktopReason) {
          desktopReason.textContent = tr(
            wp.reason || '浏览器出于隐私安全沙盒限制，无法读取电脑当前前台窗口与应用进程，因此该插件需在桌面端安装体验。',
            wp.reasonEn || wp.reason || 'Web browsers cannot read active OS windows or foreground apps due to sandbox limits. Install on KuroCat desktop to use.'
          );
        }
        if (desktopCaps) {
          desktopCaps.innerHTML = capLabels.map((txt) => `<li>${escapeHtml(txt)}</li>`).join('');
        }
      }
    }

    if (dlBtn) dlBtn.textContent = tr('下载 .kuroplugin', 'Download .kuroplugin');
    if (shareBtn) shareBtn.textContent = tr('分享链接', 'Share Link');

    renderModalSettings(plugin);
    syncModalControls(plugin);
  }

  async function openPluginModal(plugin, openerEl) {
    if (!plugin) return;
    const modal = document.getElementById('plugin-detail-modal');
    if (!modal) return;

    activeModalPlugin = plugin;
    lastModalOpener = openerEl || document.activeElement;
    activeEdgeSide = 'right';
    voiceAutoActive = false;
    musicPlaying = true;

    // Reset voice slider & password input cleanly
    const voiceSlider = document.getElementById('pstage-voice-slider');
    const voiceVal = document.getElementById('pstage-voice-val');
    if (voiceSlider) voiceSlider.value = '72';
    if (voiceVal) voiceVal.textContent = '72%';
    const pwInput = document.getElementById('pstage-password-input');
    if (pwInput) pwInput.value = '';

    const details = document.getElementById('pmodal-settings-details');
    if (details) details.open = false;

    modal.hidden = false;
    renderModalInfo(plugin);

    if (Viewer) {
      Viewer.unmountAllPlugins();
      if (typeof Viewer.selectStageSkin === 'function') {
        Viewer.selectStageSkin('black', { silent: true });
      }
      await Viewer.startStage();
      requestAnimationFrame(updateCatStageBoxSize);
      if (supportsWebPreview(plugin)) {
        await Viewer.mountPlugin(plugin);
      }
    }

    const closeBtn = document.getElementById('btn-close-plugin-modal');
    if (closeBtn) closeBtn.focus();
  }

  function closePluginModal(restoreFocus) {
    const modal = document.getElementById('plugin-detail-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    activeModalPlugin = null;

    if (Viewer) {
      Viewer.unmountAllPlugins();
      Viewer.stopStage();
    }

    if (window.location.hash && window.location.hash.startsWith('#plugins/')) {
      try {
        history.replaceState(null, '', '#plugins');
      } catch (_) {}
    }

    if (restoreFocus !== false && lastModalOpener && typeof lastModalOpener.focus === 'function') {
      try { lastModalOpener.focus(); } catch (_) {}
    }
    lastModalOpener = null;
  }

  // --- Plugin Spec Modal (Bilingual Player Guide + Developer Docs) ---
  function renderSpecModalContent() {
    const titleEl = document.getElementById('pspec-modal-title');
    const subEl = document.getElementById('pspec-modal-sub');
    const pPane = document.getElementById('pspec-pane-player');
    const dPane = document.getElementById('pspec-pane-developer');
    const modal = document.getElementById('plugin-spec-modal');

    if (titleEl) titleEl.textContent = tr('插件说明', 'Plugin Guide');
    if (subEl) subEl.textContent = tr('了解如何在线试玩、安装到桌面端及开发者规范', 'How to preview online, install on desktop, and build plugins');

    if (modal) {
      const pTab = modal.querySelector('[data-spec-tab="player"]');
      const dTab = modal.querySelector('[data-spec-tab="developer"]');
      if (pTab) pTab.textContent = tr('玩家指南', 'For Players');
      if (dTab) dTab.textContent = tr('开发者文档', 'For Developers');
    }

    if (pPane) {
      pPane.setAttribute('data-no-i18n', '');
      pPane.innerHTML = isEn()
        ? `
          <h4>Try &amp; install in 2 steps</h4>
          <ol class="pspec-list">
            <li><strong>Click any plugin card:</strong> Opens a split preview modal with a live 2.5D KuroCat WebViewer on the left and details on the right.</li>
            <li><strong>Install on desktop:</strong> Click <em>Download .kuroplugin</em> and drag the file directly onto your running KuroCat desktop pet.</li>
          </ol>
          <h4>Privacy &amp; browser limits</h4>
          <ul class="pspec-list">
            <li>Plugins never receive your typed text and never auto-request microphone permissions in the browser.</li>
            <li>Plugins requiring OS-level desktop APIs (such as frontmost app detection) are clearly labeled Desktop Only.</li>
          </ul>
        `
        : `
          <h4>两步体验并安装插件</h4>
          <ol class="pspec-list">
            <li><strong>点击任意插件卡片：</strong>立即打开左右分栏详情窗，左侧直接用真实 2.5D 黑猫实时预览动画效果，右侧查看能力说明与参数。</li>
            <li><strong>拖放到桌面安装：</strong>点击「下载 .kuroplugin」，将下载的文件直接拖到桌面运行的 KuroCat 小猫身上松手即可生效。</li>
          </ol>
          <h4>隐私与网页端边界</h4>
          <ul class="pspec-list">
            <li>宿主绝不向插件发送具体输入字符，也不会在网页端自动弹窗申请麦克风权限。</li>
            <li>需要读取系统前台应用、全局热键或系统音轨的桌面能力均会在详情页中如实标明。</li>
          </ul>
        `;
    }

    if (dPane) {
      dPane.setAttribute('data-no-i18n', '');
      dPane.innerHTML = isEn()
        ? `
          <h4>.kuroplugin v1 Package Structure</h4>
          <p>Each community plugin lives in <code>community-plugins/&lt;slug&gt;/</code> with <code>manifest.json</code> and <code>plugin.html</code>.</p>
          <ul class="pspec-list">
            <li>Web previews run inside <code>&lt;iframe sandbox="allow-scripts"&gt;</code> with a strict host-injected CSP (<code>default-src 'none'</code>).</li>
            <li>SDK v1.1 exposes <code>onInit</code>, <code>onConfigChange</code>, <code>onStateSync</code>, <code>onLocaleChange</code>, <code>onEvent</code>, <code>setCatState</code>, and <code>toast</code>.</li>
          </ul>
          <div class="pspec-dev-links">
            <a class="btn btn-secondary btn-sm" href="https://github.com/chanke17/KuroCat-Workshop/blob/main/community-plugins/README.md" target="_blank" rel="noopener">Read Developer Docs</a>
            <button type="button" class="btn btn-primary btn-sm" id="btn-spec-open-submit">Open Package Builder</button>
          </div>
        `
        : `
          <h4>.kuroplugin v1 目录与协议</h4>
          <p>每款插件位于 <code>community-plugins/&lt;slug&gt;/</code>，包含 <code>manifest.json</code> 与 <code>plugin.html</code>。</p>
          <ul class="pspec-list">
            <li>网页预览采用 <code>&lt;iframe sandbox="allow-scripts"&gt;</code> 并由宿主注入严格 CSP（<code>default-src 'none'</code>）。</li>
            <li>SDK v1.1 提供 <code>onInit</code>、<code>onConfigChange</code>、<code>onStateSync</code>、<code>onEvent</code>、<code>setCatState</code> 等接口驱动舞台真猫。</li>
          </ul>
          <div class="pspec-dev-links">
            <a class="btn btn-secondary btn-sm" href="https://github.com/chanke17/KuroCat-Workshop/blob/main/community-plugins/README.md" target="_blank" rel="noopener">查看完整开发文档</a>
            <button type="button" class="btn btn-primary btn-sm" id="btn-spec-open-submit">打开制作插件包</button>
          </div>
        `;
      const btn = dPane.querySelector('#btn-spec-open-submit');
      if (btn) {
        btn.addEventListener('click', () => {
          closeSpecModal();
          openPluginSubmitModal(document.getElementById('btn-open-plugin-spec'));
        });
      }
    }
  }

  function openSpecModal(openerEl) {
    const modal = document.getElementById('plugin-spec-modal');
    if (!modal) return;
    renderSpecModalContent();
    lastSpecOpener = openerEl || document.activeElement;
    modal.hidden = false;
    setBackgroundInert(true);
    const closeBtn = document.getElementById('btn-close-plugin-spec');
    if (closeBtn) closeBtn.focus();
  }

  function closeSpecModal() {
    const modal = document.getElementById('plugin-spec-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    setBackgroundInert(false);
    if (lastSpecOpener && typeof lastSpecOpener.focus === 'function') {
      try { lastSpecOpener.focus(); } catch (_) {}
    }
    lastSpecOpener = null;
  }

  // --- Validated Plugin Submission Packager Modal ---
  function buildSubmitManifestDraft() {
    const rawSlug = (document.getElementById('psub-slug').value || '').trim().toLowerCase();
    const name = (document.getElementById('psub-name').value || '').trim();
    const nameEn = (document.getElementById('psub-name-en').value || '').trim();
    const author = (document.getElementById('psub-author').value || '').trim();
    const authorUrl = (document.getElementById('psub-author-url').value || '').trim();
    const category = document.getElementById('psub-category').value || 'productivity';
    const desc = (document.getElementById('psub-desc').value || '').trim();
    const descEn = (document.getElementById('psub-desc-en').value || '').trim();

    const tagsRaw = (document.getElementById('psub-tags').value || '').trim();
    const tags = tagsRaw ? tagsRaw.split(/[\s,，、#]+/).map((s) => s.trim()).filter(Boolean) : [];
    const tagsEnRaw = (document.getElementById('psub-tags-en').value || '').trim();
    const tagsEn = tagsEnRaw ? tagsEnRaw.split(/[\s,，、#]+/).map((s) => s.trim()).filter(Boolean) : undefined;

    const permInputs = document.querySelectorAll('#psub-perms-grid input[type="checkbox"]:checked');
    const permissions = Array.from(permInputs).map((el) => el.value);

    const interactiveOverlay = Boolean(document.getElementById('psub-interactive-overlay').checked);
    const supportsWeb = Boolean(document.getElementById('psub-web-supported').checked);

    const webPreview = supportsWeb
      ? { supported: true }
      : {
          supported: false,
          reason: (document.getElementById('psub-unavail-reason').value || '').trim(),
          reasonEn: (document.getElementById('psub-unavail-reason-en').value || '').trim(),
          requiredNativeCapabilities: (document.getElementById('psub-native-caps').value || '')
            .split(/[\s,，]+/)
            .map((s) => s.trim())
            .filter(Boolean)
        };

    const manifest = {
      formatVersion: 1,
      id: rawSlug,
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
      interactiveOverlay,
      defaultConfig: { accentColor: '#B45309' },
      settingsSchema: [{ key: 'accentColor', type: 'color', label: '主题强调色', labelEn: 'Accent Color' }],
      webPreview,
      entry: 'plugin.html',
      createdAt: new Date().toISOString().slice(0, 10)
    };
    if (tagsEn && tagsEn.length) manifest.tagsEn = tagsEn;
    return manifest;
  }

  function validateSubmitDraft() {
    const manifest = buildSubmitManifestDraft();
    const htmlEditor = document.getElementById('psub-html-code');
    const html = htmlEditor ? htmlEditor.value : '';
    const errors = [];
    let normalized = manifest;
    if (Schema) {
      const mRes = Schema.validateManifestObject(manifest, manifest.id || undefined, 'plugin');
      for (const e of mRes.errors) errors.push(e);
      if (mRes.normalized) normalized = mRes.normalized;
      if (manifest.webPreview.supported !== false || html.trim()) {
        Schema.validatePluginHtmlContent(html, 'plugin', errors);
      }
    }
    return { valid: errors.length === 0, errors, manifest, normalized, html };
  }

  function updatePluginSubmitPreview() {
    const res = validateSubmitDraft();
    const pathEl = document.getElementById('psub-target-path');
    const preEl = document.getElementById('psub-manifest-preview');
    const extraEl = document.getElementById('psub-unavail-extra');
    const errBox = document.getElementById('psub-errors');

    if (pathEl) pathEl.textContent = `community-plugins/${res.manifest.id || 'my-kuro-plugin'}/`;
    if (preEl) preEl.textContent = JSON.stringify(res.manifest, null, 2);
    if (extraEl) extraEl.hidden = res.manifest.webPreview.supported !== false;

    if (errBox) {
      if (res.errors.length > 0) {
        errBox.hidden = false;
        errBox.innerHTML = `
          <strong>${escapeHtml(tr(`请先修正以下 ${res.errors.length} 项校验问题：`, `Please fix ${res.errors.length} validation issue(s):`))}</strong>
          <ul>${res.errors.slice(0, 6).map((err) => `<li>${escapeHtml(err)}</li>`).join('')}</ul>
        `;
      } else {
        errBox.hidden = true;
        errBox.innerHTML = '';
      }
    }
  }

  function openPluginSubmitModal(openerEl) {
    const modal = document.getElementById('plugin-submit-modal');
    if (!modal) return;
    lastSubmitOpener = openerEl || document.activeElement;
    const defaults = {
      'psub-slug': 'my-kuro-plugin',
      'psub-name': '专注节拍小胶囊',
      'psub-name-en': 'Focus Rhythm Pill',
      'psub-author': '社区创作者',
      'psub-desc': '随打字节拍在小猫角落显示柔和状态胶囊。',
      'psub-desc-en': 'Shows a gentle status pill beside KuroCat synced to your typing rhythm.',
      'psub-tags': '效率 极简',
      'psub-tags-en': 'Focus, Minimal'
    };
    for (const [id, val] of Object.entries(defaults)) {
      const el = document.getElementById(id);
      if (el && !el.value.trim()) el.value = val;
    }
    const htmlEditor = document.getElementById('psub-html-code');
    if (htmlEditor && !htmlEditor.value.trim()) {
      htmlEditor.value = customPluginHtml || STARTER_PLUGIN_HTML;
    }
    updatePluginSubmitPreview();
    modal.hidden = false;
    setBackgroundInert(true);
    const closeBtn = document.getElementById('btn-close-plugin-submit');
    if (closeBtn) closeBtn.focus();
  }

  function closePluginSubmitModal() {
    const modal = document.getElementById('plugin-submit-modal');
    if (!modal || modal.hidden) return;
    modal.hidden = true;
    setBackgroundInert(false);
    if (lastSubmitOpener && typeof lastSubmitOpener.focus === 'function') {
      try { lastSubmitOpener.focus(); } catch (_) {}
    }
    lastSubmitOpener = null;
  }

  // --- Static Labels Localization ---
  function syncStaticLabels() {
    const searchInp = document.getElementById('plugins-search-input');
    if (searchInp) {
      searchInp.placeholder = tr('搜索插件…', 'Search plugins…');
      searchInp.setAttribute('aria-label', tr('搜索插件', 'Search plugins'));
    }
    const specBtn = document.getElementById('btn-open-plugin-spec');
    if (specBtn) specBtn.textContent = tr('插件说明', 'Guide');
    const subBtn = document.getElementById('btn-plugins-submit');
    if (subBtn) subBtn.textContent = tr('制作插件包', 'Create Package');

    const edgeLabels = {
      right: tr('右', 'Right'),
      bottom: tr('下', 'Bottom'),
      left: tr('左', 'Left'),
      top: tr('上', 'Top'),
      off: tr('恢复桌面', 'Desktop')
    };
    document.querySelectorAll('#pstage-edge-bar [data-edge-side]').forEach((b) => {
      if (edgeLabels[b.dataset.edgeSide]) b.textContent = edgeLabels[b.dataset.edgeSide];
    });

    const textMap = [
      ['pstage-ear-hint', '点击真猫左右耳体验', 'Click the cat ears directly'],
      ['btn-pstage-ear-left', '摸左耳', 'Left Ear'],
      ['btn-pstage-ear-right', '摸右耳', 'Right Ear'],
      ['pstage-music-hint', '内置模拟节拍演示', 'Simulated BPM demo'],
      ['pstage-voice-hint', '音量', 'Level'],
      ['pstage-pomo-hint', '可直接点击舞台计时器操作', 'Click the timer widget on stage'],
      ['btn-pstage-pomo-alert', '模拟到点', 'Test Alert'],
      ['pstage-hover-hint', '悬停到小猫身上自动半透明', 'Hover over the cat to fade'],
      ['pstage-combo-hint', '直接敲击键盘或点模拟连击', 'Type or trigger a combo burst'],
      ['btn-pstage-combo-burst', '模拟连击', 'Typing Burst'],
      ['btn-pstage-pw-clear', '清空', 'Clear']
    ];
    for (const [id, zh, en] of textMap) {
      const el = document.getElementById(id);
      if (el) el.textContent = tr(zh, en);
    }

    const pwInput = document.getElementById('pstage-password-input');
    if (pwInput) {
      pwInput.placeholder = tr('输入示例密码预览捂眼（勿填真实密码）', 'Type a sample phrase to preview eye-cover');
    }

    if (activeModalPlugin) {
      renderModalInfo(activeModalPlugin);
    }
    renderSpecModalContent();
  }

  // --- Deep Link Handler ---
  async function applyDeepLinkSlug(slug, myEpoch) {
    if (!slug) return;
    if (loadStatus !== 'success') {
      await loadPluginsData();
    }
    if (myEpoch !== routeEpoch) return;
    const pluginsView = document.getElementById('plugins-view');
    if (!pluginsView || pluginsView.hidden) return;
    const matched = findPlugin(slug);
    if (matched) {
      openPluginModal(matched);
    }
  }

  // --- Event Wiring ---
  function initEvents() {
    const searchInput = document.getElementById('plugins-search-input');
    if (searchInput) {
      searchInput.addEventListener('input', () => {
        searchQuery = searchInput.value.trim().toLowerCase();
        renderMarketGrid();
      });
    }

    // Detail Modal close & backdrop
    const detailModal = document.getElementById('plugin-detail-modal');
    const closeDetailBtn = document.getElementById('btn-close-plugin-modal');
    if (closeDetailBtn) closeDetailBtn.addEventListener('click', () => closePluginModal(true));
    if (detailModal) {
      detailModal.addEventListener('click', (e) => {
        if (e.target === detailModal) closePluginModal(true);
      });
      bindModalFocusTrap(detailModal);
    }

    // Download & Share buttons inside Detail Modal
    const dlBtn = document.getElementById('btn-pmodal-download');
    if (dlBtn) {
      dlBtn.addEventListener('click', () => {
        if (activeModalPlugin && Viewer && typeof Viewer.packageKuroplugin === 'function') {
          Viewer.packageKuroplugin(activeModalPlugin);
        }
      });
    }

    const shareBtn = document.getElementById('btn-pmodal-share');
    if (shareBtn) {
      shareBtn.addEventListener('click', async () => {
        if (!activeModalPlugin) return;
        const shareUrl = `${window.location.origin}/plugins/${activeModalPlugin.slug}/`;
        try {
          if (navigator.clipboard && navigator.clipboard.writeText) {
            await navigator.clipboard.writeText(shareUrl);
          }
          showToast(tr(`已复制插件链接：${cardShortTitle(activeModalPlugin)}`, `Copied link: ${cardShortTitle(activeModalPlugin)}`));
        } catch (_) {
          showToast(shareUrl);
        }
      });
    }

    // Minimal stage controls inside Split Modal
    const edgeBar = document.getElementById('pstage-edge-bar');
    if (edgeBar && Viewer) {
      edgeBar.querySelectorAll('[data-edge-side]').forEach((btn) => {
        btn.addEventListener('click', () => {
          const side = btn.dataset.edgeSide || 'right';
          activeEdgeSide = side;
          if (side !== 'off') {
            Viewer.updatePluginConfig('edge-peek-hide', { side }, 'host');
          }
          Viewer.triggerDemoAction('edge-peek-hide', 'edgeSide', { side });
          syncModalControls(activeModalPlugin);
        });
      });
    }

    const bindClick = (id, fn) => {
      const el = document.getElementById(id);
      if (el && Viewer) el.addEventListener('click', fn);
    };

    bindClick('btn-pstage-ear-left', () => Viewer.triggerEarTap('left'));
    bindClick('btn-pstage-ear-right', () => Viewer.triggerEarTap('right'));
    bindClick('btn-pstage-music-toggle', () => {
      musicPlaying = !musicPlaying;
      Viewer.triggerDemoAction('music-beat-pulse', 'toggleBeat');
      syncModalControls(activeModalPlugin);
    });
    bindClick('btn-pstage-voice-demo', () => {
      voiceAutoActive = !voiceAutoActive;
      Viewer.triggerDemoAction('voice-mouth-sync', 'toggleVoiceDemo');
      syncModalControls(activeModalPlugin);
    });

    const voiceSlider = document.getElementById('pstage-voice-slider');
    if (voiceSlider && Viewer) {
      voiceSlider.addEventListener('input', () => {
        const val = Math.max(0, Math.min(100, Number(voiceSlider.value) || 0));
        voiceAutoActive = false;
        const lbl = document.getElementById('pstage-voice-val');
        if (lbl) lbl.textContent = `${val}%`;
        Viewer.triggerDemoAction('voice-mouth-sync', 'setLevel', { level: val / 100 });
        syncModalControls(activeModalPlugin);
      });
    }

    bindClick('btn-pstage-pomo-alert', () => {
      if (typeof Viewer.triggerPomodoroTestAlert === 'function') Viewer.triggerPomodoroTestAlert();
    });
    bindClick('btn-pstage-hover-toggle', () => {
      if (typeof Viewer.setHoverDemoActive === 'function' && typeof Viewer.isHoverDemoActive === 'function') {
        Viewer.setHoverDemoActive(!Viewer.isHoverDemoActive());
      }
    });
    bindClick('btn-pstage-combo-burst', () => {
      if (typeof Viewer.triggerTypingBurst === 'function') Viewer.triggerTypingBurst(12);
    });
    bindClick('btn-pstage-caps-toggle', () => {
      const isOn = Viewer.getEffectiveCapsState && Viewer.getEffectiveCapsState() === 'on';
      if (typeof Viewer.setCapsDemoState === 'function') Viewer.setCapsDemoState(!isOn);
    });

    const pwInput = document.getElementById('pstage-password-input');
    const pwClear = document.getElementById('btn-pstage-pw-clear');
    if (pwInput && Viewer) {
      pwInput.addEventListener('focus', () => Viewer.setPasswordExperienceActive(true));
      pwInput.addEventListener('input', () => Viewer.setPasswordExperienceActive(pwInput.value.length > 0));
      pwInput.addEventListener('blur', () => Viewer.setPasswordExperienceActive(false));
    }
    if (pwClear && pwInput && Viewer) {
      pwClear.addEventListener('click', () => {
        pwInput.value = '';
        Viewer.setPasswordExperienceActive(false);
        pwInput.blur();
      });
    }

    const skinBar = document.getElementById('pstage-skin-bar');
    if (skinBar && Viewer) {
      skinBar.querySelectorAll('[data-stage-skin]').forEach((btn) => {
        btn.addEventListener('click', () => Viewer.selectStageSkin(btn.dataset.stageSkin));
      });
    }
    bindClick('btn-pstage-replay-swap', () => {
      if (typeof Viewer.selectStageSkin === 'function' && typeof Viewer.getActiveSkinId === 'function') {
        Viewer.selectStageSkin(Viewer.getActiveSkinId(), { replay: true });
      }
    });

    // Spec Modal
    const openSpecBtn = document.getElementById('btn-open-plugin-spec');
    if (openSpecBtn) openSpecBtn.addEventListener('click', () => openSpecModal(openSpecBtn));
    const closeSpecBtn = document.getElementById('btn-close-plugin-spec');
    if (closeSpecBtn) closeSpecBtn.addEventListener('click', closeSpecModal);
    const specModal = document.getElementById('plugin-spec-modal');
    if (specModal) {
      specModal.addEventListener('click', (e) => { if (e.target === specModal) closeSpecModal(); });
      specModal.querySelectorAll('[data-spec-tab]').forEach((tab) => {
        tab.addEventListener('click', () => {
          const id = tab.dataset.specTab;
          specModal.querySelectorAll('[data-spec-tab]').forEach((t) => {
            const act = t.dataset.specTab === id;
            t.classList.toggle('active', act);
            t.setAttribute('aria-selected', act ? 'true' : 'false');
          });
          const pPane = document.getElementById('pspec-pane-player');
          const dPane = document.getElementById('pspec-pane-developer');
          if (pPane) pPane.hidden = id !== 'player';
          if (dPane) dPane.hidden = id !== 'developer';
        });
      });
      bindModalFocusTrap(specModal);
    }

    // Submission Packager Modal
    const openSubmitBtn = document.getElementById('btn-plugins-submit');
    if (openSubmitBtn) openSubmitBtn.addEventListener('click', () => openPluginSubmitModal(openSubmitBtn));
    const closeSubmitBtn = document.getElementById('btn-close-plugin-submit');
    if (closeSubmitBtn) closeSubmitBtn.addEventListener('click', closePluginSubmitModal);
    const submitModal = document.getElementById('plugin-submit-modal');
    if (submitModal) {
      submitModal.addEventListener('click', (e) => { if (e.target === submitModal) closePluginSubmitModal(); });
      bindModalFocusTrap(submitModal);
    }

    [
      'psub-slug', 'psub-name', 'psub-name-en', 'psub-author', 'psub-author-url',
      'psub-category', 'psub-desc', 'psub-desc-en', 'psub-tags', 'psub-tags-en',
      'psub-interactive-overlay', 'psub-web-supported',
      'psub-unavail-reason', 'psub-unavail-reason-en', 'psub-native-caps', 'psub-html-code'
    ].forEach((id) => {
      const el = document.getElementById(id);
      if (el) {
        el.addEventListener('input', updatePluginSubmitPreview);
        el.addEventListener('change', updatePluginSubmitPreview);
      }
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
          updatePluginSubmitPreview();
          showToast(tr('已载入 HTML 源码', 'Loaded HTML source'));
        };
        reader.readAsText(file);
        e.target.value = '';
      });
    }

    const guardValid = () => {
      const res = validateSubmitDraft();
      updatePluginSubmitPreview();
      if (!res.valid) {
        showToast(tr(`校验未通过（${res.errors.length} 项错误），请先修正`, `Validation failed (${res.errors.length} errors)`));
        return null;
      }
      return res;
    };

    const dlManifestBtn = document.getElementById('btn-psub-dl-manifest');
    if (dlManifestBtn) {
      dlManifestBtn.addEventListener('click', () => {
        const res = guardValid();
        if (!res) return;
        triggerBlobDownload(new Blob([JSON.stringify(res.manifest, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }), 'manifest.json');
        showToast(tr('已下载 manifest.json', 'Downloaded manifest.json'));
      });
    }
    const dlHtmlBtn = document.getElementById('btn-psub-dl-html');
    if (dlHtmlBtn) {
      dlHtmlBtn.addEventListener('click', () => {
        const res = guardValid();
        if (!res) return;
        triggerBlobDownload(new Blob([res.html], { type: 'text/html;charset=utf-8' }), 'plugin.html');
        showToast(tr('已下载 plugin.html', 'Downloaded plugin.html'));
      });
    }
    const dlBundleBtn = document.getElementById('btn-psub-dl-bundle');
    if (dlBundleBtn) {
      dlBundleBtn.addEventListener('click', () => {
        const res = guardValid();
        if (!res) return;
        const bundle = {
          format: 'kuroplugin',
          formatVersion: 1,
          manifest: res.manifest,
          pluginHtml: res.html,
          files: { 'plugin.html': res.html },
          exportedAt: new Date().toISOString()
        };
        triggerBlobDownload(new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }), `${res.manifest.id}.kuroplugin`);
        showToast(tr(`已打包下载 ${res.manifest.id}.kuroplugin`, `Packaged ${res.manifest.id}.kuroplugin`));
      });
    }

    const catSlot = document.getElementById('plugins-cat-slot');
    if (catSlot && typeof ResizeObserver !== 'undefined') {
      stageSlotResizeObserver = new ResizeObserver(() => updateCatStageBoxSize());
      stageSlotResizeObserver.observe(catSlot);
    }
    window.addEventListener('resize', updateCatStageBoxSize);

    if (Viewer && typeof Viewer.onStateChange === 'function') {
      Viewer.onStateChange(({ reason }) => {
        if (!activeModalPlugin) return;
        if (reason === 'sessionLive' || reason === 'skinChanged' || reason === 'capsChanged' || reason === 'hoverDemoChanged' || reason === 'configUpdated') {
          syncModalControls(activeModalPlugin);
          if (reason === 'sessionLive') {
            renderModalSettings(activeModalPlugin);
            requestAnimationFrame(updateCatStageBoxSize);
          }
        }
      });
    }

    window.addEventListener('kurocat:langchange', () => {
      syncCounts();
      syncStaticLabels();
      renderCategoryFilters();
      renderMarketGrid();
    });
  }

  window.KuroPlugins = {
    load: loadPluginsData,
    getCount: () => pluginsData.length,
    getPlayableCount: () => pluginsData.filter((p) => supportsWebPreview(p)).length,
    openPluginModal: (slug) => {
      const matched = findPlugin(slug);
      if (matched) openPluginModal(matched);
    },
    onEnter(slug) {
      routeEpoch += 1;
      const myEpoch = routeEpoch;
      syncStaticLabels();
      if (loadStatus === 'idle' || loadStatus === 'error') {
        loadPluginsData();
      } else {
        syncCounts();
        renderCategoryFilters();
        renderMarketGrid();
      }
      if (slug) {
        applyDeepLinkSlug(slug, myEpoch);
      }
    },
    onLeave() {
      routeEpoch += 1;
      closePluginModal(false);
      closeSpecModal();
      closePluginSubmitModal();
    },
    openSubmitModal: openPluginSubmitModal,
    handleEscape() {
      const sub = document.getElementById('plugin-submit-modal');
      if (sub && !sub.hidden) { closePluginSubmitModal(); return true; }
      const spec = document.getElementById('plugin-spec-modal');
      if (spec && !spec.hidden) { closeSpecModal(); return true; }
      const detail = document.getElementById('plugin-detail-modal');
      if (detail && !detail.hidden) { closePluginModal(true); return true; }
      return false;
    }
  };

  initEvents();
  syncStaticLabels();
  loadPluginsData();
})();

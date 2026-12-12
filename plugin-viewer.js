/* KuroCat Plugin WebViewer Engine — Live 2.5D Cat Stage + Sandboxed iframe Bridge */
(function () {
  'use strict';

  const Spec = window.KuroSpec;
  const Renderer = window.KuroRenderer;

  const WEB_HOST_PERMISSIONS = new Set([
    'events:typing-rhythm',
    'events:hover',
    'events:password-state',
    'events:capslock',
    'events:skin-swap',
    'events:audio-level',
    'overlay:render',
    'cat:visual-state'
  ]);

  const CATEGORY_META = {
    productivity: { zh: '效率工具', en: 'Productivity', badge: '效率' },
    fx:           { zh: '互动特效', en: 'Visual FX',    badge: '特效' },
    visual:       { zh: '视觉外观', en: 'Visual',       badge: '视觉' },
    privacy:      { zh: '隐私守护', en: 'Privacy',      badge: '隐私' },
    stream:       { zh: '直播互动', en: 'Streaming',    badge: '直播' }
  };

  const PERMISSION_META = {
    'events:typing-rhythm': {
      zh: '击键节拍（零明文）',
      en: 'Typing Rhythm (No Text)',
      shortZh: '击键节拍',
      shortEn: 'Typing Beat',
      descZh: '仅接收连击数、手部节奏与 KPM，绝不含任何明文字符或键码',
      descEn: 'Receives only beat/combo/KPM timing, never characters or keycodes'
    },
    'events:hover': {
      zh: '鼠标悬停感知',
      en: 'Cat Hover Sensing',
      shortZh: '悬停感知',
      shortEn: 'Hover',
      descZh: '感知指针是否停留在小猫区域及命中部位',
      descEn: 'Detects whether the pointer hovers over the cat stage and zone'
    },
    'events:password-state': {
      zh: '密码框聚焦信号',
      en: 'Password Focus Signal',
      shortZh: '密码态',
      shortEn: 'Password State',
      descZh: '仅接收是否聚焦密码框的布尔信号，不读取任何输入内容',
      descEn: 'Boolean password-field focus signal only, never input content'
    },
    'events:capslock': {
      zh: 'CapsLock 锁定状态',
      en: 'CapsLock Toggle State',
      shortZh: '大小写锁',
      shortEn: 'CapsLock',
      descZh: '监听大小写锁定开关状态变化',
      descEn: 'Tracks CapsLock active/inactive toggle state'
    },
    'events:skin-swap': {
      zh: '换肤切换事件',
      en: 'Skin Swap Event',
      shortZh: '换肤事件',
      shortEn: 'Skin Swap',
      descZh: '在切换小猫皮肤时接收前后皮肤名称与 ID',
      descEn: 'Receives previous and next skin names on skin change'
    },
    'events:audio-level': {
      zh: '语音音量波动',
      en: 'Audio Level Meter',
      shortZh: '音量波动',
      shortEn: 'Audio Level',
      descZh: '仅接收 0–1 归一化振幅值，绝不录屏或录音',
      descEn: 'Receives normalized 0–1 amplitude only, never audio streams'
    },
    'overlay:render': {
      zh: '透明浮层渲染',
      en: 'Transparent Overlay UI',
      shortZh: '浮层渲染',
      shortEn: 'Overlay',
      descZh: '在沙箱隔离的透明 WebViewer 层绘制组件与特效',
      descEn: 'Renders widgets or FX inside the isolated transparent WebViewer'
    },
    'cat:visual-state': {
      zh: '受控小猫视觉状态',
      en: 'Controlled Cat Visuals',
      shortZh: '小猫状态',
      shortEn: 'Cat State',
      descZh: '受控调整预览小猫的透明度、捂眼守护、情绪与换肤动画',
      descEn: 'Adjusts cat opacity, paw-cover pose, mood, and swap effects'
    }
  };

  const NATIVE_CAP_META = {
    'os:active-window-process': {
      zh: '操作系统前台活跃窗口进程监听',
      en: 'OS Frontmost Window Process Watcher'
    },
    'os:frontmost-app-bundle-id': {
      zh: '当前聚焦应用 Bundle ID / 可执行文件名读取',
      en: 'Focused Application Bundle ID / Executable Inspection'
    },
    'desktop:auto-skin-switcher': {
      zh: 'KuroCat 桌面端本地皮肤库自动热切换接口',
      en: 'KuroCat Desktop Local Skin Library Auto-Switcher'
    },
    'os:global-window-level': {
      zh: '系统级窗口置顶与鼠标穿透控制',
      en: 'OS-Level Always-on-Top & Click-Through Control'
    }
  };

  const TRIGGER_PERMISSION_MAP = {
    typing: 'events:typing-rhythm',
    hover: 'events:hover',
    password: 'events:password-state',
    capslock: 'events:capslock',
    skinSwap: 'events:skin-swap',
    audio: 'events:audio-level'
  };

  const BUILTIN_SKIN_ORDER = ['black', 'siamese', 'shorthair', 'orangeWhite'];
  const officialSkinCache = new Map();
  let sdkSourceCache = null;

  // Viewer session state
  let activePlugin = null;
  let activeConfig = {};
  let activeSkinId = 'black';
  let activeResolvedSkin = null;
  let activeBackdrop = 'cream';
  let sessionSeq = 0;
  let currentSessionId = '';
  let iframeReady = false;
  let handshakeTimer = 0;
  let lastToastAt = 0;

  // 2.5D Cat Animation & Sim State
  let catState = null;
  let rafId = 0;
  let lastTs = 0;
  let nextBlinkAt = 2.2;
  let pointerState = { active: false, hovering: false, zone: 'none', yaw: 0, pitch: 0, gazeX: 0, gazeY: 0, nx: 0.5, ny: 0.5 };
  let simHoverLocked = false;
  let simPasswordActive = false;
  let simCapsLockActive = false;
  let simAudioActive = false;
  let simTypingBurstTimer = 0;
  let simAudioTimer = 0;
  let typingTimestamps = [];
  let typingCombo = 0;
  let lastTypingMs = 0;
  let lastHand = 'left';

  // Controlled Cat Visual State from plugin
  let catVisual = {
    opacity: 1,
    transitionMs: 180,
    privacyCover: false,
    privacyStyle: 'paws',
    privacyProgress: 0,
    mood: 'normal',
    earFold: 0,
    bounceVel: 0,
    bounceOffset: 0,
    swapFlash: 0
  };

  // DOM references (resolved lazily on init)
  let dom = null;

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

  async function copyText(str) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      try {
        await navigator.clipboard.writeText(str);
        return true;
      } catch (_) {}
    }
    const ta = document.createElement('textarea');
    ta.value = str;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    let ok = false;
    try { ok = document.execCommand('copy'); } catch (_) {}
    ta.remove();
    return ok;
  }

  function getOfficialTemplate(skinId) {
    const list = (Spec && Spec.OFFICIAL_TEMPLATES) || [];
    return list.find((t) => t.id === skinId) || list[0] || null;
  }

  function getOfficialSkinLabel(skinId) {
    const labels = {
      black:       { zh: '经典小黑猫', en: 'Black Cat' },
      siamese:     { zh: '挖煤暹罗猫', en: 'Siamese' },
      shorthair:   { zh: '美短银虎斑', en: 'Shorthair' },
      orangeWhite: { zh: '橘白猫',     en: 'Orange & White' }
    };
    const item = labels[skinId];
    return item ? tr(item.zh, item.en) : skinId;
  }

  async function loadOfficialSkin(skinId) {
    const tpl = getOfficialTemplate(skinId);
    if (!tpl) return null;
    if (officialSkinCache.has(tpl.id)) {
      return officialSkinCache.get(tpl.id);
    }
    const fallbackResolved = Spec.resolveSkin(tpl.fallback);
    try {
      const res = await fetch(tpl.file, { cache: 'no-cache' });
      if (res.ok) {
        const raw = await res.json();
        const resolved = Spec.resolveSkin(raw);
        officialSkinCache.set(tpl.id, resolved);
        return resolved;
      }
    } catch (_) {
      // Fallback to built-in template object
    }
    officialSkinCache.set(tpl.id, fallbackResolved);
    return fallbackResolved;
  }

  async function loadSdkSource() {
    if (sdkSourceCache !== null) return sdkSourceCache;
    const res = await fetch('./plugin-sdk.js?v=20261212a', { cache: 'no-cache' });
    if (!res.ok) throw new Error(`HTTP ${res.status} loading plugin-sdk.js`);
    sdkSourceCache = await res.text();
    return sdkSourceCache;
  }

  function buildSandboxedSrcdoc(pluginHtml, sdkSource, sessionId) {
    const cspMeta = `<meta http-equiv="Content-Security-Policy" content="default-src 'none'; script-src 'unsafe-inline'; style-src 'unsafe-inline'; img-src data: blob:; font-src data:;" />`;
    const baseStyle = `<style>html,body{background:transparent!important;}</style>`;
    const safeSdk = String(sdkSource).replace(/<\/script/gi, '<\\/script');
    const sdkBlock = `${cspMeta}${baseStyle}<script>window.__KURO_SESSION_ID__=${JSON.stringify(sessionId)};</script><script>${safeSdk}</script>`;

    if (/<head\b[^>]*>/i.test(pluginHtml)) {
      return pluginHtml.replace(/<head\b[^>]*>/i, (m) => `${m}\n${sdkBlock}\n`);
    }
    if (/<html\b[^>]*>/i.test(pluginHtml)) {
      return pluginHtml.replace(/<html\b[^>]*>/i, (m) => `${m}\n<head>${sdkBlock}</head>\n`);
    }
    return `<!DOCTYPE html><html><head>${sdkBlock}</head><body>${pluginHtml}</body></html>`;
  }

  function hasPerm(perm) {
    return Boolean(activePlugin && Array.isArray(activePlugin.permissions) && activePlugin.permissions.includes(perm));
  }

  function setBridgeLog(text, tone) {
    if (!dom || !dom.bridgeLog) return;
    dom.bridgeLog.textContent = text;
    dom.bridgeLog.dataset.tone = tone || 'info';
  }

  function setStageStatus(mode, text) {
    if (!dom || !dom.stageStatus) return;
    dom.stageStatus.dataset.state = mode;
    dom.stageStatus.textContent = text;
  }

  function postToIframe(payload) {
    if (!dom || !dom.iframe || !dom.iframe.contentWindow || !iframeReady) return;
    try {
      dom.iframe.contentWindow.postMessage(
        Object.assign({ __kuroHost: 1, sessionId: currentSessionId }, payload),
        '*'
      );
    } catch (_) {}
  }

  function dispatchPluginEvent(eventName, requiredPerm, payload) {
    if (!activePlugin) return;
    if (activePlugin.webPreview && activePlugin.webPreview.supported === false) {
      setBridgeLog(tr('当前为仅限桌面端插件，网页端不挂载沙箱事件桥', 'Desktop-only plugin — web sandbox bridge inactive'), 'warn');
      return;
    }
    if (!hasPerm(requiredPerm)) {
      setBridgeLog(
        tr(`已按白名单拦截 ${eventName}（插件未声明 ${requiredPerm}）`, `Blocked ${eventName} (missing permission ${requiredPerm})`),
        'muted'
      );
      return;
    }
    if (!iframeReady) return;
    postToIframe({ type: 'event', event: eventName, payload });
    setBridgeLog(
      tr(`已派发 ${eventName} → WebViewer 沙箱`, `Dispatched ${eventName} → WebViewer sandbox`),
      'ok'
    );
  }

  function applyCatVisualDefaults() {
    catVisual = {
      opacity: 1,
      transitionMs: 180,
      privacyCover: false,
      privacyStyle: 'paws',
      privacyProgress: 0,
      mood: 'normal',
      earFold: 0,
      bounceVel: 0,
      bounceOffset: 0,
      swapFlash: 0
    };
    if (dom && dom.canvas) {
      dom.canvas.style.transition = 'opacity 180ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)';
      dom.canvas.style.opacity = '1';
      dom.canvas.style.transform = '';
    }
  }

  function applyPluginCatState(patch) {
    if (!hasPerm('cat:visual-state')) {
      setBridgeLog(
        tr('已拦截 catState 请求（插件未声明 cat:visual-state）', 'Blocked catState request (missing cat:visual-state)'),
        'warn'
      );
      return;
    }
    if (!patch || typeof patch !== 'object') return;

    if (typeof patch.transitionMs === 'number' && Number.isFinite(patch.transitionMs)) {
      catVisual.transitionMs = Math.max(0, Math.min(1500, Math.round(patch.transitionMs)));
    }
    if (typeof patch.opacity === 'number' && Number.isFinite(patch.opacity)) {
      catVisual.opacity = Math.max(0.15, Math.min(1.0, patch.opacity));
      if (dom && dom.canvas) {
        dom.canvas.style.transition = `opacity ${catVisual.transitionMs}ms ease, transform 220ms cubic-bezier(0.22, 1, 0.36, 1)`;
        dom.canvas.style.opacity = String(catVisual.opacity);
      }
    }
    if (typeof patch.privacyCover === 'boolean') {
      catVisual.privacyCover = patch.privacyCover;
    }
    if (typeof patch.privacyStyle === 'string' && ['paws', 'peek', 'closedEyes'].includes(patch.privacyStyle)) {
      catVisual.privacyStyle = patch.privacyStyle;
    }
    if (typeof patch.mood === 'string' && ['normal', 'happy', 'shy', 'focused', 'excited', 'angry', 'dizzy', 'sleepy'].includes(patch.mood)) {
      catVisual.mood = patch.mood;
    }
    if (typeof patch.earFold === 'number' && Number.isFinite(patch.earFold)) {
      catVisual.earFold = Math.max(0, Math.min(1, patch.earFold));
    }
    if (patch.bounce) {
      catVisual.bounceVel = -7.5;
      if (catState) catState.bodySquash = 0.91;
    }
    if (typeof patch.skinSwapAnim === 'string' && patch.skinSwapAnim !== 'none') {
      catVisual.swapFlash = 1.0;
      catVisual.bounceVel = -6.5;
    }
    setBridgeLog(
      tr('已应用受控小猫状态 (cat:visual-state)', 'Applied controlled catState (cat:visual-state)'),
      'ok'
    );
  }

  function drawPrivacyPawsOverlay(ctx, resolved, st, progress, style) {
    if (progress <= 0.02 || style === 'closedEyes') return;
    const scaleX = ctx.canvas.width / 360;
    const scaleY = ctx.canvas.height / 320;
    const p = Math.min(1, Math.max(0, progress));
    const ease = 1 - Math.pow(1 - p, 3);

    const pal = (resolved && resolved.palette) || {};
    const furCss = Spec.rgbaToCss(pal.paws || pal.body || { r: 0.14, g: 0.14, b: 0.16, a: 1 });
    const padCss = Spec.rgbaToCss(pal.pawPads || { r: 0.91, g: 0.62, b: 0.67, a: 1 });
    const outlineCss = Spec.rgbaToCss(pal.outline || { r: 0.18, g: 0.16, b: 0.15, a: 0.42 });

    ctx.save();
    ctx.scale(scaleX, scaleY);

    const headX = 182 + (st.headYaw || 0) * 14;
    const headY = 122 + (st.headPitch || 0) * 8 + (st.headOffsetY || 0);

    const drawPaw = (side) => {
      // side: -1 left, +1 right
      const peekDrop = (style === 'peek' && side === 1) ? 14 : 0;
      const targetX = headX + side * 24;
      const targetY = headY + 3 + peekDrop;
      const startX = headX + side * 44;
      const startY = headY + 62;
      const x = startX + (targetX - startX) * ease;
      const y = startY + (targetY - startY) * ease;
      const rot = side * (-0.28 * ease);

      ctx.save();
      ctx.translate(x, y);
      ctx.rotate(rot);

      // Arm stub lifting upward
      ctx.fillStyle = furCss;
      ctx.strokeStyle = outlineCss;
      ctx.lineWidth = 1.6;
      ctx.beginPath();
      ctx.roundRect(-12, 2, 24, 34, 11);
      ctx.fill();
      ctx.stroke();

      // Round paw mitten covering eye
      ctx.beginPath();
      ctx.ellipse(0, 0, 15.5, 13.5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();

      // Cute pink toe beans facing gently inward/outward
      ctx.fillStyle = padCss;
      ctx.beginPath();
      ctx.ellipse(0, 3.2, 5.2, 4.0, 0, 0, Math.PI * 2);
      ctx.fill();
      for (const [bx, by] of [[-5.6, -3.2], [0, -5.0], [5.6, -3.2]]) {
        ctx.beginPath();
        ctx.ellipse(bx, by, 2.3, 2.7, 0, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.restore();
    };

    drawPaw(-1);
    drawPaw(1);
    ctx.restore();
  }

  function tickStage(ts) {
    if (!dom || dom.modal.hidden || !activeResolvedSkin || !catState) {
      rafId = 0;
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (ts - lastTs) / 1000));
    lastTs = ts;

    const st = catState;
    st.time += dt;
    const moodTailMul = catVisual.mood === 'excited' ? 4.6 : catVisual.mood === 'happy' ? 3.4 : 2.1;
    st.tailPhase += dt * moodTailMul;

    // Smooth decay of key glows
    for (const k of Object.keys(st.keyGlow)) {
      st.keyGlow[k] = Math.max(0, st.keyGlow[k] - dt * 3.6);
      if (st.keyGlow[k] <= 0.01) delete st.keyGlow[k];
    }

    // Privacy cover progress
    const targetPrivacy = catVisual.privacyCover ? 1 : 0;
    catVisual.privacyProgress += (targetPrivacy - catVisual.privacyProgress) * Math.min(1, dt * 11);

    // Bounce spring
    catVisual.bounceOffset += catVisual.bounceVel * dt * 20;
    catVisual.bounceVel += (-catVisual.bounceOffset * 0.45 - catVisual.bounceVel * 0.22);
    if (Math.abs(catVisual.bounceOffset) < 0.05 && Math.abs(catVisual.bounceVel) < 0.05) {
      catVisual.bounceOffset = 0;
      catVisual.bounceVel = 0;
    }
    catVisual.swapFlash = Math.max(0, catVisual.swapFlash - dt * 2.4);

    // Blinking
    if (catVisual.privacyProgress > 0.35) {
      const targetBlink = catVisual.privacyStyle === 'peek' ? 0.8 : 1.0;
      st.blinkProgress += (targetBlink - st.blinkProgress) * Math.min(1, dt * 14);
    } else if (st.time >= nextBlinkAt) {
      const el = st.time - nextBlinkAt;
      if (el < 0.08) st.blinkProgress = el / 0.08;
      else if (el < 0.17) st.blinkProgress = 1 - (el - 0.08) / 0.09;
      else { st.blinkProgress = 0; nextBlinkAt = st.time + 2.4 + Math.random() * 2.4; }
    } else {
      st.blinkProgress += (0 - st.blinkProgress) * Math.min(1, dt * 10);
    }

    const nowMs = performance.now();
    const recentType = nowMs - lastTypingMs < 240;
    let tYaw = pointerState.active ? pointerState.yaw : Math.sin(st.time * 0.75) * 0.12;
    let tPitch = pointerState.active ? pointerState.pitch : 0;
    let tPetH = 0;
    let tEarFold = catVisual.earFold || 0;
    let tSleep = 0;
    let tSquash = 1;
    let tHeadY = catVisual.bounceOffset * 0.6;
    let effectivePose = recentType ? 'typing' : 'idle';

    if (catVisual.privacyCover) {
      tYaw *= 0.25;
      tPitch = 0.18;
      tEarFold = Math.max(tEarFold, 0.42);
      st.leftPawActive = false;
      st.rightPawActive = false;
    } else if (recentType) {
      tPitch = Math.max(tPitch, 0.2);
      tSquash = 0.96;
    } else {
      st.leftPawActive = false;
      st.rightPawActive = false;
    }

    if (catVisual.mood === 'happy') {
      tPetH = 0.78;
      tEarFold = Math.max(tEarFold, 0.36);
      tSquash = Math.min(tSquash, 0.96);
    } else if (catVisual.mood === 'shy') {
      tEarFold = Math.max(tEarFold, 0.48);
    } else if (catVisual.mood === 'focused') {
      tPitch = Math.max(tPitch, 0.14);
    } else if (catVisual.mood === 'excited') {
      tSquash = Math.min(tSquash, 0.95);
      tHeadY -= Math.abs(Math.sin(st.time * 8)) * 2.4;
    } else if (catVisual.mood === 'angry') {
      effectivePose = 'anger';
    } else if (catVisual.mood === 'dizzy') {
      effectivePose = 'dizzy';
    } else if (catVisual.mood === 'sleepy') {
      tSleep = 0.9;
      tPitch = 0.3;
    }

    const k = Math.min(1, dt * 9);
    const lerp = (a, b) => a + (b - a) * k;
    st.headYaw = lerp(st.headYaw, tYaw);
    st.headPitch = lerp(st.headPitch, tPitch);
    st.headTilt = lerp(st.headTilt, tYaw * 0.06);
    st.bodyTilt = lerp(st.bodyTilt, tYaw * 0.04);
    st.eyeGazeX = lerp(st.eyeGazeX, pointerState.active ? pointerState.gazeX : tYaw);
    st.eyeGazeY = lerp(st.eyeGazeY, pointerState.active ? pointerState.gazeY : tPitch);
    st.petHead = lerp(st.petHead, tPetH);
    st.sleepiness = lerp(st.sleepiness, tSleep);
    st.earFold = lerp(st.earFold, tEarFold);
    st.earTwitch = lerp(st.earTwitch, 0);
    st.bodySquash = lerp(st.bodySquash, tSquash);
    st.headOffsetY = lerp(st.headOffsetY, tHeadY);
    Renderer.stepPhysicsExtras(st, activeResolvedSkin, effectivePose, dt);

    if (!st.leftPawActive) {
      st.leftPaw.x = lerp(st.leftPaw.x, Renderer.LEFT_PAW_REST.x);
      st.leftPaw.y = lerp(st.leftPaw.y, Renderer.LEFT_PAW_REST.y);
    }
    if (!st.rightPawActive) {
      st.rightPaw.x = lerp(st.rightPaw.x, Renderer.RIGHT_PAW_REST.x);
      st.rightPaw.y = lerp(st.rightPaw.y, Renderer.RIGHT_PAW_REST.y);
    }

    const ctx = dom.canvasCtx;
    ctx.clearRect(0, 0, dom.canvas.width, dom.canvas.height);
    Renderer.drawScene(ctx, activeResolvedSkin, st, {
      kbTheme: 'classicMilk',
      eyeTheme: activeResolvedSkin.colorpoint ? 'siameseBlue' : 'neonChartreuse'
    });

    if (catVisual.privacyProgress > 0.02) {
      drawPrivacyPawsOverlay(ctx, activeResolvedSkin, st, catVisual.privacyProgress, catVisual.privacyStyle);
    }

    if (catVisual.swapFlash > 0.02) {
      ctx.save();
      const grad = ctx.createRadialGradient(
        dom.canvas.width * 0.5, dom.canvas.height * 0.46, 12,
        dom.canvas.width * 0.5, dom.canvas.height * 0.46, dom.canvas.width * 0.42
      );
      grad.addColorStop(0, `rgba(254, 240, 138, ${(catVisual.swapFlash * 0.45).toFixed(3)})`);
      grad.addColorStop(1, 'rgba(254, 240, 138, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, dom.canvas.width, dom.canvas.height);
      ctx.restore();
    }

    rafId = requestAnimationFrame(tickStage);
  }

  function recordTypingBeat(cap) {
    const now = performance.now();
    if (now - lastTypingMs > 3000) typingCombo = 0;
    typingCombo += 1;
    lastTypingMs = now;
    typingTimestamps.push(now);
    const cutoff = now - 5000;
    while (typingTimestamps.length && typingTimestamps[0] < cutoff) typingTimestamps.shift();
    const kpm = Math.round((typingTimestamps.length / 5) * 60);
    const hand = lastHand === 'left' ? 'right' : 'left';
    lastHand = hand;

    if (catState && activeResolvedSkin) {
      Renderer.triggerKeyTap(catState, activeResolvedSkin, cap);
    }
    // Strictly rhythm/metrics ONLY — NEVER plaintext character or keyCode
    dispatchPluginEvent('typingBeat', 'events:typing-rhythm', {
      kpm,
      combo: typingCombo,
      intensity: Math.min(1.5, 0.5 + kpm / 220),
      hand,
      timestamp: Date.now()
    });
  }

  function updateHoverFromNormalized(nx, ny, hovering) {
    pointerState.active = hovering;
    pointerState.hovering = hovering;
    pointerState.nx = nx;
    pointerState.ny = ny;
    const x = nx * 360;
    const y = ny * 320;
    pointerState.yaw = hovering ? Spec.clamp((x - 184) / 145, -1, 1) : 0;
    pointerState.pitch = hovering ? Spec.clamp((y - 130) / 135, -1, 1) : 0;
    pointerState.gazeX = hovering ? Spec.clamp((x - 184) / 110, -1, 1) : 0;
    pointerState.gazeY = hovering ? Spec.clamp((y - 130) / 110, -1, 1) : 0;

    let zone = 'none';
    if (hovering && activeResolvedSkin && catState) {
      zone = Renderer.hitTestCat({ x, y }, activeResolvedSkin, catState) || 'stage';
    }
    const prevZone = pointerState.zone;
    pointerState.zone = zone;

    if (!simHoverLocked && (hovering !== (prevZone !== 'none') || zone !== prevZone)) {
      dispatchPluginEvent('mouseHover', 'events:hover', {
        hovering,
        zone,
        nx: Math.round(nx * 1000) / 1000,
        ny: Math.round(ny * 1000) / 1000
      });
    }
  }

  async function selectStageSkin(skinId, emitSwapEvent, reason) {
    const prevId = activeSkinId;
    const prevName = getOfficialSkinLabel(prevId);
    activeSkinId = BUILTIN_SKIN_ORDER.includes(skinId) ? skinId : 'black';

    if (dom && dom.skinPills) {
      dom.skinPills.querySelectorAll('[data-viewer-skin]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.viewerSkin === activeSkinId);
      });
    }

    const resolved = await loadOfficialSkin(activeSkinId);
    if (resolved) {
      activeResolvedSkin = resolved;
      Renderer.preloadDecorations(resolved.decorations);
      if (Renderer.preloadSpecialAssets) Renderer.preloadSpecialAssets(resolved.renderStyle);
    }

    if (emitSwapEvent && prevId !== activeSkinId) {
      catVisual.swapFlash = 0.85;
      dispatchPluginEvent('skinSwap', 'events:skin-swap', {
        fromSkinId: prevId,
        fromSkinName: prevName,
        toSkinId: activeSkinId,
        toSkinName: getOfficialSkinLabel(activeSkinId),
        reason: reason || 'user'
      });
    }
  }

  function setStageBackdrop(bg) {
    activeBackdrop = ['cream', 'slate', 'dark', 'checker'].includes(bg) ? bg : 'cream';
    if (dom && dom.stageFrame) {
      dom.stageFrame.classList.remove('bg-cream', 'bg-slate', 'bg-dark', 'bg-checker');
      dom.stageFrame.classList.add(`bg-${activeBackdrop}`);
    }
    if (dom && dom.bgPills) {
      dom.bgPills.querySelectorAll('[data-viewer-bg]').forEach((btn) => {
        btn.classList.toggle('active', btn.dataset.viewerBg === activeBackdrop);
      });
    }
  }

  function stopSimulationLoops() {
    if (simTypingBurstTimer) {
      clearInterval(simTypingBurstTimer);
      simTypingBurstTimer = 0;
    }
    if (simAudioTimer) {
      clearInterval(simAudioTimer);
      simAudioTimer = 0;
    }
    simHoverLocked = false;
    simPasswordActive = false;
    simCapsLockActive = false;
    simAudioActive = false;
    syncTriggerButtons();
  }

  function syncTriggerButtons() {
    if (!dom || !dom.triggerGrid) return;
    const isUnavailable = Boolean(activePlugin && activePlugin.webPreview && activePlugin.webPreview.supported === false);
    dom.triggerGrid.querySelectorAll('[data-sim-trigger]').forEach((btn) => {
      const kind = btn.dataset.simTrigger;
      const perm = TRIGGER_PERMISSION_MAP[kind];
      btn.classList.toggle('relevant', Boolean(perm && hasPerm(perm) && !isUnavailable));
      btn.disabled = isUnavailable;
      let active = false;
      if (kind === 'typing') active = Boolean(simTypingBurstTimer);
      else if (kind === 'hover') active = simHoverLocked;
      else if (kind === 'password') active = simPasswordActive;
      else if (kind === 'capslock') active = simCapsLockActive;
      else if (kind === 'audio') active = simAudioActive;
      btn.classList.toggle('active', active);
      btn.setAttribute('aria-pressed', active ? 'true' : 'false');
    });
  }

  function handleSimTrigger(kind) {
    if (!activePlugin) return;
    if (activePlugin.webPreview && activePlugin.webPreview.supported === false) return;

    if (kind === 'typing') {
      if (simTypingBurstTimer) {
        clearInterval(simTypingBurstTimer);
        simTypingBurstTimer = 0;
        syncTriggerButtons();
        return;
      }
      let remaining = 18;
      recordTypingBeat();
      remaining -= 1;
      simTypingBurstTimer = setInterval(() => {
        if (!activePlugin || dom.modal.hidden || remaining <= 0) {
          clearInterval(simTypingBurstTimer);
          simTypingBurstTimer = 0;
          syncTriggerButtons();
          return;
        }
        recordTypingBeat();
        remaining -= 1;
      }, 135);
      syncTriggerButtons();
    } else if (kind === 'hover') {
      simHoverLocked = !simHoverLocked;
      dispatchPluginEvent('mouseHover', 'events:hover', {
        hovering: simHoverLocked,
        zone: simHoverLocked ? 'body' : 'none',
        nx: 0.5,
        ny: 0.45
      });
      syncTriggerButtons();
    } else if (kind === 'password') {
      simPasswordActive = !simPasswordActive;
      dispatchPluginEvent('passwordFocus', 'events:password-state', { active: simPasswordActive });
      syncTriggerButtons();
    } else if (kind === 'capslock') {
      simCapsLockActive = !simCapsLockActive;
      dispatchPluginEvent('capsLock', 'events:capslock', { active: simCapsLockActive });
      syncTriggerButtons();
    } else if (kind === 'skinSwap') {
      const idx = BUILTIN_SKIN_ORDER.indexOf(activeSkinId);
      const nextId = BUILTIN_SKIN_ORDER[(idx + 1) % BUILTIN_SKIN_ORDER.length];
      selectStageSkin(nextId, true, 'simulator');
    } else if (kind === 'audio') {
      simAudioActive = !simAudioActive;
      if (simAudioActive) {
        let phase = 0;
        simAudioTimer = setInterval(() => {
          if (!activePlugin || dom.modal.hidden || !simAudioActive) {
            clearInterval(simAudioTimer);
            simAudioTimer = 0;
            return;
          }
          phase += 0.38;
          const level = Math.max(0.08, Math.min(0.98, 0.48 + Math.sin(phase) * 0.28 + Math.cos(phase * 2.3) * 0.2));
          dispatchPluginEvent('audioLevel', 'events:audio-level', {
            level: Math.round(level * 1000) / 1000,
            peak: level > 0.72,
            speaking: level > 0.25
          });
        }, 70);
      } else if (simAudioTimer) {
        clearInterval(simAudioTimer);
        simAudioTimer = 0;
        dispatchPluginEvent('audioLevel', 'events:audio-level', { level: 0, peak: false, speaking: false });
      }
      syncTriggerButtons();
    }
  }

  // --- Unavailable / Error Diagnostic Card inside Stage ---
  function hideUnavailableOverlay() {
    if (!dom || !dom.unavailableCard) return;
    dom.unavailableCard.hidden = true;
    dom.unavailableCard.innerHTML = '';
  }

  function renderUnavailableOverlay(opts) {
    if (!dom || !dom.unavailableCard) return;
    const isRuntimeError = opts.kind === 'runtime-error';
    const title = isRuntimeError
      ? tr('网页端实时预览未能启动', 'WebViewer Preview Failed to Start')
      : tr('当前插件无法在网页端实时预览', 'Web Live Preview Unavailable for This Plugin');
    const badgeText = isRuntimeError
      ? tr('运行时兜底诊断', 'Runtime Diagnostic')
      : tr('仅限桌面端能力', 'Desktop Native Required');
    const caps = Array.isArray(opts.capabilities) ? opts.capabilities : [];
    const capsHtml = caps.length
      ? `<div class="pv-unavail-section">
           <div class="pv-unavail-subtitle">${escapeHtml(tr('所需桌面端原生能力清单', 'Required Desktop Native Capabilities'))}</div>
           <ul class="pv-unavail-caps">
             ${caps.map((capId) => {
               const meta = NATIVE_CAP_META[capId];
               const label = meta ? tr(meta.zh, meta.en) : capId;
               return `<li><span class="pv-cap-dot"></span><span class="pv-cap-label">${escapeHtml(label)}</span><code>${escapeHtml(capId)}</code></li>`;
             }).join('')}
           </ul>
         </div>`
      : '';
    const detailHtml = opts.detail
      ? `<div class="pv-unavail-detail"><strong>${escapeHtml(tr('错误详情：', 'Details:'))}</strong> <code>${escapeHtml(opts.detail)}</code></div>`
      : '';
    const noteText = isRuntimeError
      ? tr('WebViewer 沙箱已安全拦截该异常，不会影响工坊其他功能。你可以重试加载或下载 .kuroplugin 检查源码。', 'The WebViewer sandbox isolated this error safely. You can retry loading or download the .kuroplugin bundle to inspect it.')
      : tr('同一份 .kuroplugin v1 包遵循最小权限白名单规范；下载后可在后续 KuroCat 桌面端可选插件加载器中完整运行。', 'This .kuroplugin v1 package follows the same open spec and can be downloaded for the KuroCat Desktop optional plugin loader.');

    dom.unavailableCard.innerHTML = `
      <div class="pv-unavail-box ${isRuntimeError ? 'is-error' : 'is-desktop'}" role="status">
        <div class="pv-unavail-head">
          <span class="pv-unavail-icon" aria-hidden="true">${isRuntimeError ? '⚠️' : '🖥️'}</span>
          <div>
            <span class="pv-unavail-pill">${escapeHtml(badgeText)}</span>
            <h4>${escapeHtml(title)}</h4>
          </div>
        </div>
        <div class="pv-unavail-reason">
          <div class="pv-unavail-subtitle">${escapeHtml(tr('不可预览原因', 'Why Web Preview Is Unavailable'))}</div>
          <p>${escapeHtml(opts.reason || '')}</p>
        </div>
        ${capsHtml}
        ${detailHtml}
        <p class="pv-unavail-note">${escapeHtml(noteText)}</p>
        <div class="pv-unavail-actions">
          <button type="button" class="btn btn-primary btn-sm" data-unavail-act="download">${escapeHtml(tr('下载 .kuroplugin', 'Download .kuroplugin'))}</button>
          ${isRuntimeError ? `<button type="button" class="btn btn-secondary btn-sm" data-unavail-act="retry">${escapeHtml(tr('重试加载', 'Retry'))}</button>` : ''}
          <button type="button" class="mini-btn" data-unavail-act="share">${escapeHtml(tr('复制深链', 'Copy Link'))}</button>
        </div>
      </div>
    `;
    dom.unavailableCard.hidden = false;

    const dlBtn = dom.unavailableCard.querySelector('[data-unavail-act="download"]');
    if (dlBtn) dlBtn.addEventListener('click', () => { if (activePlugin) packageKuroplugin(activePlugin); });
    const retryBtn = dom.unavailableCard.querySelector('[data-unavail-act="retry"]');
    if (retryBtn) retryBtn.addEventListener('click', () => { if (activePlugin) mountPluginSandbox(activePlugin); });
    const shareBtn = dom.unavailableCard.querySelector('[data-unavail-act="share"]');
    if (shareBtn) shareBtn.addEventListener('click', () => copyPluginDeepLink());
  }

  async function mountPluginSandbox(plugin) {
    clearTimeout(handshakeTimer);
    handshakeTimer = 0;
    iframeReady = false;
    applyCatVisualDefaults();
    hideUnavailableOverlay();

    dom.iframe.hidden = true;
    dom.iframe.removeAttribute('srcdoc');
    dom.iframe.style.pointerEvents = 'none';

    const seq = ++sessionSeq;
    currentSessionId = `kp_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;

    // Tier 1: Declarative webPreview.supported === false
    if (plugin.webPreview && plugin.webPreview.supported === false) {
      setStageStatus('desktop', tr('⚠️ 仅限桌面端 · 查看原因', '⚠️ Desktop Only · See Reason'));
      setBridgeLog(tr('该插件声明需要桌面原生能力，已展示原因说明', 'Desktop-only plugin — showing explanation card'), 'warn');
      renderUnavailableOverlay({
        kind: 'desktop-only',
        reason: tr(plugin.webPreview.reason, plugin.webPreview.reasonEn || plugin.webPreview.reason),
        capabilities: plugin.webPreview.requiredNativeCapabilities || []
      });
      return;
    }

    // Tier 2a: Check whether plugin requests any permission unsupported by WebViewer host
    const unsupportedPerms = (plugin.permissions || []).filter((p) => !WEB_HOST_PERMISSIONS.has(p));
    if (unsupportedPerms.length > 0) {
      setStageStatus('error', tr('❌ 权限不受网页宿主支持', '❌ Unsupported Web Permissions'));
      setBridgeLog(tr('已拦截不受网页端宿主支持的权限声明', 'Blocked unsupported web host permissions'), 'warn');
      renderUnavailableOverlay({
        kind: 'runtime-error',
        reason: tr(
          '该插件申请了当前网页端 WebViewer 宿主尚未实现的权限或系统能力，为保证安全已停止加载。',
          'This plugin requests permissions not implemented by the WebViewer host and was halted for safety.'
        ),
        capabilities: unsupportedPerms
      });
      return;
    }

    // Tier 2b: Check entry path presence
    if (!plugin.entryPath) {
      setStageStatus('error', tr('❌ 缺少入口文件', '❌ Missing Entry HTML'));
      renderUnavailableOverlay({
        kind: 'runtime-error',
        reason: tr('插件清单未提供可加载的 plugin.html 入口文件，无法启动 WebViewer 沙箱。', 'Plugin manifest does not provide a loadable plugin.html entry file.'),
        detail: 'manifest.entryPath is empty'
      });
      return;
    }

    setStageStatus('loading', tr('⏳ 正在初始化沙箱…', '⏳ Loading Sandbox…'));
    setBridgeLog(tr('正在加载 plugin.html 并注入沙箱安全策略…', 'Fetching plugin.html & injecting sandbox CSP…'), 'info');

    try {
      const [sdkSrc, entryRes] = await Promise.all([
        loadSdkSource(),
        fetch(`${plugin.entryPath}?v=${Date.now()}`, { cache: 'no-store' })
      ]);
      if (seq !== sessionSeq || !activePlugin || activePlugin.slug !== plugin.slug) return;
      if (!entryRes.ok) {
        throw new Error(`HTTP ${entryRes.status} (${plugin.entryPath})`);
      }
      const htmlText = await entryRes.text();
      if (!htmlText || !htmlText.trim()) {
        throw new Error('plugin.html content is empty');
      }

      const srcdoc = buildSandboxedSrcdoc(htmlText, sdkSrc, currentSessionId);
      dom.iframe.style.pointerEvents = plugin.interactiveOverlay ? 'auto' : 'none';
      dom.iframe.hidden = false;
      dom.iframe.srcdoc = srcdoc;

      handshakeTimer = setTimeout(() => {
        if (seq !== sessionSeq || iframeReady) return;
        dom.iframe.hidden = true;
        setStageStatus('error', tr('❌ 沙箱握手超时', '❌ Sandbox Timeout'));
        setBridgeLog(tr('插件在 3.5 秒内未完成 KuroPlugin SDK 握手', 'Plugin handshake timed out after 3.5s'), 'warn');
        renderUnavailableOverlay({
          kind: 'runtime-error',
          reason: tr(
            'WebViewer 沙箱在 3.5 秒内未收到插件的就绪握手信号（可能因插件脚本异常或未正确接入 KuroPlugin SDK）。',
            'The WebViewer sandbox did not receive a ready handshake within 3.5s (script crash or missing KuroPlugin SDK init).'
          ),
          detail: 'Handshake timeout (3500ms)'
        });
      }, 3500);
    } catch (err) {
      if (seq !== sessionSeq) return;
      dom.iframe.hidden = true;
      setStageStatus('error', tr('❌ 入口加载失败', '❌ Entry Load Failed'));
      setBridgeLog(tr('加载插件入口文件失败', 'Failed to load plugin entry'), 'warn');
      renderUnavailableOverlay({
        kind: 'runtime-error',
        reason: tr(
          '无法读取该插件的沙箱入口文件 plugin.html（文件缺失、网络中断或静态资源不可达）。',
          'Unable to fetch the plugin entry file plugin.html (missing file or unreachable static asset).'
        ),
        detail: err && err.message ? err.message : String(err)
      });
    }
  }

  // --- Dynamic Settings Schema Rendering ---
  function renderSettingsControls(plugin) {
    if (!dom || !dom.settingsList) return;
    const schema = Array.isArray(plugin.settingsSchema) ? plugin.settingsSchema : [];
    dom.settingsList.innerHTML = '';

    if (schema.length === 0) {
      dom.settingsList.innerHTML = `<div class="muted-note">${escapeHtml(tr('该插件暂无可调参数', 'No configurable settings for this plugin'))}</div>`;
      return;
    }

    const disabled = Boolean(plugin.webPreview && plugin.webPreview.supported === false);

    for (const field of schema) {
      const row = document.createElement('div');
      row.className = 'pv-setting-row';
      const labelText = tr(field.label, field.labelEn || field.label);
      const curVal = activeConfig[field.key];

      if (field.type === 'boolean') {
        row.classList.add('is-bool');
        const id = `pv-set-${field.key}`;
        row.innerHTML = `
          <label class="pv-setting-label" for="${escapeHtml(id)}">${escapeHtml(labelText)}</label>
          <label class="pv-switch">
            <input type="checkbox" id="${escapeHtml(id)}" ${curVal ? 'checked' : ''} ${disabled ? 'disabled' : ''} />
            <span class="pv-switch-track"></span>
          </label>
        `;
        row.querySelector('input').addEventListener('change', (e) => {
          updateConfigKey(field.key, Boolean(e.target.checked));
        });
      } else if (field.type === 'number') {
        const min = typeof field.min === 'number' ? field.min : 0;
        const max = typeof field.max === 'number' ? field.max : 100;
        const step = typeof field.step === 'number' ? field.step : 1;
        const unit = field.unit ? ` ${field.unit}` : '';
        const valStr = Number(curVal !== undefined ? curVal : min);
        row.innerHTML = `
          <div class="pv-setting-top">
            <span class="pv-setting-label">${escapeHtml(labelText)}</span>
            <span class="pv-setting-val tabular" data-val-out>${escapeHtml(String(valStr) + unit)}</span>
          </div>
          <input type="range" min="${min}" max="${max}" step="${step}" value="${valStr}" ${disabled ? 'disabled' : ''} />
        `;
        const input = row.querySelector('input');
        const out = row.querySelector('[data-val-out]');
        input.addEventListener('input', () => {
          const num = parseFloat(input.value);
          out.textContent = `${num}${unit}`;
          updateConfigKey(field.key, num);
        });
      } else if (field.type === 'color') {
        row.classList.add('is-color');
        const hexVal = typeof curVal === 'string' ? curVal : '#B45309';
        row.innerHTML = `
          <span class="pv-setting-label">${escapeHtml(labelText)}</span>
          <div class="pv-color-ctrl">
            <input type="color" value="${escapeHtml(hexVal)}" ${disabled ? 'disabled' : ''} />
            <span class="pv-color-hex tabular" data-hex-out>${escapeHtml(hexVal.toUpperCase())}</span>
          </div>
        `;
        const input = row.querySelector('input');
        const out = row.querySelector('[data-hex-out]');
        input.addEventListener('input', () => {
          const v = input.value.toUpperCase();
          out.textContent = v;
          updateConfigKey(field.key, v);
        });
      } else if (field.type === 'select') {
        const opts = Array.isArray(field.options) ? field.options : [];
        if (opts.length <= 3) {
          row.innerHTML = `
            <span class="pv-setting-label">${escapeHtml(labelText)}</span>
            <div class="pv-seg-group"></div>
          `;
          const grp = row.querySelector('.pv-seg-group');
          for (const opt of opts) {
            const btn = document.createElement('button');
            btn.type = 'button';
            btn.className = 'pv-seg-btn' + (curVal === opt.value ? ' active' : '');
            btn.textContent = tr(opt.label, opt.labelEn || opt.label);
            btn.disabled = disabled;
            btn.addEventListener('click', () => {
              grp.querySelectorAll('.pv-seg-btn').forEach((b) => b.classList.toggle('active', b === btn));
              updateConfigKey(field.key, opt.value);
            });
            grp.appendChild(btn);
          }
        } else {
          row.innerHTML = `
            <span class="pv-setting-label">${escapeHtml(labelText)}</span>
            <select class="pv-select" ${disabled ? 'disabled' : ''}>
              ${opts.map((opt) => `<option value="${escapeHtml(opt.value)}" ${curVal === opt.value ? 'selected' : ''}>${escapeHtml(tr(opt.label, opt.labelEn || opt.label))}</option>`).join('')}
            </select>
          `;
          row.querySelector('select').addEventListener('change', (e) => {
            updateConfigKey(field.key, e.target.value);
          });
        }
      }

      dom.settingsList.appendChild(row);
    }
  }

  function updateConfigKey(key, value) {
    activeConfig[key] = value;
    postToIframe({ type: 'configChange', config: Object.assign({}, activeConfig) });
    setBridgeLog(tr(`参数已热更新：${key}`, `Hot-updated config: ${key}`), 'ok');
  }

  function renderPermissionsList(plugin) {
    if (!dom || !dom.permList) return;
    const perms = Array.isArray(plugin.permissions) ? plugin.permissions : [];
    dom.permList.innerHTML = perms.map((p) => {
      const meta = PERMISSION_META[p];
      const title = meta ? tr(meta.zh, meta.en) : p;
      const desc = meta ? tr(meta.descZh, meta.descEn) : '';
      return `
        <li class="pv-perm-item" title="${escapeHtml(desc)}">
          <div class="pv-perm-main">
            <span class="pv-perm-name">${escapeHtml(title)}</span>
            <code>${escapeHtml(p)}</code>
          </div>
          ${desc ? `<span class="pv-perm-desc">${escapeHtml(desc)}</span>` : ''}
        </li>
      `;
    }).join('');
  }

  async function packageKuroplugin(plugin) {
    if (!plugin) return;
    try {
      const manifestRes = await fetch(plugin.manifestPath, { cache: 'no-cache' });
      if (!manifestRes.ok) throw new Error(`HTTP ${manifestRes.status} (manifest.json)`);
      const manifestObj = await manifestRes.json();

      let pluginHtml = '';
      if (plugin.entryPath) {
        const htmlRes = await fetch(plugin.entryPath, { cache: 'no-cache' });
        if (htmlRes.ok) pluginHtml = await htmlRes.text();
      }

      const bundle = {
        format: 'kuroplugin',
        formatVersion: 1,
        manifest: manifestObj,
        pluginHtml,
        files: pluginHtml ? { 'plugin.html': pluginHtml } : {},
        exportedAt: new Date().toISOString()
      };
      const safeName = (plugin.slug || plugin.id || 'plugin').replace(/[\\/:*?"<>|]/g, '_');
      triggerBlobDownload(
        new Blob([JSON.stringify(bundle, null, 2) + '\n'], { type: 'application/json;charset=utf-8' }),
        `${safeName}.kuroplugin`
      );
      showToast(tr(
        `已打包下载「${safeName}.kuroplugin」（含 manifest 与内联 pluginHtml）`,
        `Downloaded "${safeName}.kuroplugin" (manifest + inline pluginHtml)`
      ));
    } catch (err) {
      showToast(tr('下载插件包失败：', 'Failed to package plugin: ') + err.message);
    }
  }

  async function copyPluginDeepLink() {
    if (!activePlugin || !activePlugin.slug) return;
    const url = `${window.location.origin}${window.location.pathname}#plugins/${activePlugin.slug}`;
    const ok = await copyText(url);
    showToast(ok
      ? tr('已复制插件直达深链', 'Copied plugin deep link')
      : tr('复制失败，请手动复制地址栏链接', 'Copy failed, please copy from address bar'));
  }

  function renderPluginMeta(plugin) {
    const cat = CATEGORY_META[plugin.category] || { zh: plugin.category, en: plugin.category };
    dom.title.textContent = tr(plugin.name, plugin.nameEn || plugin.name);
    dom.version.textContent = `v${plugin.version || '1.0.0'}`;
    dom.category.textContent = tr(cat.zh, cat.en);
    dom.desc.textContent = tr(plugin.description, plugin.descriptionEn || plugin.description);

    const url = safeUrl(plugin.authorUrl);
    dom.author.innerHTML = url
      ? `${escapeHtml(tr('作者：', 'By '))}<a href="${escapeHtml(url)}" target="_blank" rel="noopener" class="author-link">${escapeHtml(plugin.author)}</a>`
      : `${escapeHtml(tr('作者：', 'By '))}<span>${escapeHtml(plugin.author)}</span>`;

    dom.tags.innerHTML = (plugin.tags || [])
      .map((t) => `<span class="plaza-tag" data-no-i18n>#${escapeHtml(t)}</span>`)
      .join('');
  }

  async function open(plugin, options) {
    ensureDom();
    if (!dom || !plugin) return;

    stopSimulationLoops();
    activePlugin = plugin;
    activeConfig = Object.assign({}, plugin.defaultConfig || {});
    typingCombo = 0;
    typingTimestamps = [];

    renderPluginMeta(plugin);
    renderSettingsControls(plugin);
    renderPermissionsList(plugin);
    syncTriggerButtons();

    dom.modal.hidden = false;
    document.body.classList.add('modal-open');

    if (!(options && options.skipHash) && plugin.slug) {
      const targetHash = `#plugins/${plugin.slug}`;
      if (window.location.hash !== targetHash) {
        history.replaceState(null, '', targetHash);
      }
    }

    // Start 2.5D cat renderer loop
    catState = Renderer.createDefaultState();
    lastTs = performance.now();
    nextBlinkAt = 2.2;
    await selectStageSkin(activeSkinId, false);
    if (!rafId) rafId = requestAnimationFrame(tickStage);

    // Mount sandbox iframe or unavailable explanation card
    mountPluginSandbox(plugin);
  }

  function close(skipHashRestore) {
    if (!dom || dom.modal.hidden) return;
    sessionSeq += 1;
    clearTimeout(handshakeTimer);
    handshakeTimer = 0;
    stopSimulationLoops();
    iframeReady = false;
    activePlugin = null;

    dom.iframe.hidden = true;
    dom.iframe.removeAttribute('srcdoc');
    hideUnavailableOverlay();
    applyCatVisualDefaults();

    dom.modal.hidden = true;
    document.body.classList.remove('modal-open');

    if (rafId) {
      cancelAnimationFrame(rafId);
      rafId = 0;
    }

    if (!skipHashRestore && window.location.hash.toLowerCase().startsWith('#plugins/')) {
      history.replaceState(null, '', '#plugins');
    }
  }

  function handleIframeMessage(e) {
    if (!dom || !dom.iframe || !activePlugin) return;
    if (e.source !== dom.iframe.contentWindow) return;
    const data = e.data;
    if (!data || data.__kuroPlugin !== 1) return;
    if (data.sessionId && currentSessionId && data.sessionId !== currentSessionId) return;

    if (data.type === 'ready') {
      clearTimeout(handshakeTimer);
      handshakeTimer = 0;
      iframeReady = true;
      setStageStatus('live', tr('🟢 WebViewer 实时运行中', '🟢 WebViewer Live'));
      setBridgeLog(tr('沙箱握手成功 · 已下发初始配置', 'Sandbox ready · Sent init config'), 'ok');
      postToIframe({
        type: 'init',
        manifest: activePlugin,
        config: Object.assign({}, activeConfig),
        locale: isEn() ? 'en' : 'zh',
        permissions: (activePlugin.permissions || []).slice(),
        skin: { id: activeSkinId, name: getOfficialSkinLabel(activeSkinId) },
        stage: { width: dom.canvas.width, height: dom.canvas.height }
      });
    } else if (data.type === 'catState') {
      applyPluginCatState(data.state);
    } else if (data.type === 'resize') {
      setBridgeLog(tr('插件请求调整浮层布局', 'Plugin requested overlay resize'), 'info');
    } else if (data.type === 'toast') {
      const now = Date.now();
      if (now - lastToastAt > 900 && typeof data.message === 'string' && data.message.trim()) {
        lastToastAt = now;
        showToast(data.message.trim().slice(0, 140));
      }
    } else if (data.type === 'pointerProxy') {
      if (typeof data.nx === 'number' && typeof data.ny === 'number') {
        updateHoverFromNormalized(data.nx, data.ny, Boolean(data.hovering));
      }
    } else if (data.type === 'runtimeError') {
      clearTimeout(handshakeTimer);
      handshakeTimer = 0;
      iframeReady = false;
      dom.iframe.hidden = true;
      setStageStatus('error', tr('❌ 插件运行时异常', '❌ Plugin Runtime Error'));
      setBridgeLog(tr('捕获到插件运行时错误并已安全隔离', 'Caught & isolated plugin runtime error'), 'warn');
      renderUnavailableOverlay({
        kind: 'runtime-error',
        reason: tr(
          '该插件在 WebViewer 沙箱执行期间抛出了未捕获异常，宿主已自动熔断并展示诊断信息。',
          'This plugin threw an uncaught exception inside the WebViewer sandbox and was safely halted.'
        ),
        detail: String(data.message || 'Unknown error')
      });
    }
  }

  function ensureDom() {
    if (dom) return;
    const modal = document.getElementById('plugin-viewer-modal');
    if (!modal) return;
    const canvas = document.getElementById('plugin-viewer-canvas');
    dom = {
      modal,
      canvas,
      canvasCtx: canvas.getContext('2d'),
      stageFrame: document.getElementById('plugin-viewer-stage-frame'),
      iframe: document.getElementById('plugin-viewer-iframe'),
      unavailableCard: document.getElementById('plugin-viewer-unavailable'),
      stageStatus: document.getElementById('pv-stage-status'),
      skinPills: document.getElementById('pv-skin-pills'),
      bgPills: document.getElementById('pv-bg-pills'),
      title: document.getElementById('pv-title'),
      version: document.getElementById('pv-version'),
      category: document.getElementById('pv-category'),
      author: document.getElementById('pv-author'),
      desc: document.getElementById('pv-desc'),
      tags: document.getElementById('pv-tags'),
      triggerGrid: document.getElementById('pv-trigger-grid'),
      settingsList: document.getElementById('pv-settings-list'),
      permList: document.getElementById('pv-perm-list'),
      bridgeLog: document.getElementById('pv-bridge-log'),
      btnClose: document.getElementById('btn-close-plugin-viewer'),
      btnResetCfg: document.getElementById('btn-pv-reset-config'),
      btnDownload: document.getElementById('btn-pv-download'),
      btnShare: document.getElementById('btn-pv-share')
    };

    window.addEventListener('message', handleIframeMessage);

    dom.btnClose.addEventListener('click', () => close());
    dom.modal.addEventListener('click', (e) => {
      if (e.target === dom.modal) close();
    });
    dom.btnDownload.addEventListener('click', () => {
      if (activePlugin) packageKuroplugin(activePlugin);
    });
    dom.btnShare.addEventListener('click', () => copyPluginDeepLink());
    dom.btnResetCfg.addEventListener('click', () => {
      if (!activePlugin) return;
      activeConfig = Object.assign({}, activePlugin.defaultConfig || {});
      renderSettingsControls(activePlugin);
      postToIframe({ type: 'configChange', config: Object.assign({}, activeConfig) });
      showToast(tr('已恢复插件默认参数', 'Reset plugin settings to defaults'));
    });

    if (dom.skinPills) {
      dom.skinPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-viewer-skin]');
        if (!btn) return;
        selectStageSkin(btn.dataset.viewerSkin, true, 'stage-switcher');
      });
    }

    if (dom.bgPills) {
      dom.bgPills.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-viewer-bg]');
        if (!btn) return;
        setStageBackdrop(btn.dataset.viewerBg);
      });
    }

    if (dom.triggerGrid) {
      dom.triggerGrid.addEventListener('click', (e) => {
        const btn = e.target.closest('[data-sim-trigger]');
        if (!btn || btn.disabled) return;
        handleSimTrigger(btn.dataset.simTrigger);
      });
    }

    // Real pointer & click interaction on underlying 2.5D cat canvas
    dom.canvas.addEventListener('pointermove', (e) => {
      const rect = dom.canvas.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      const nx = Spec.clamp((e.clientX - rect.left) / rect.width, 0, 1);
      const ny = Spec.clamp((e.clientY - rect.top) / rect.height, 0, 1);
      updateHoverFromNormalized(nx, ny, true);
    });

    dom.canvas.addEventListener('pointerleave', () => {
      updateHoverFromNormalized(0.5, 0.5, false);
    });

    dom.canvas.addEventListener('pointerdown', (e) => {
      if (!activeResolvedSkin || !catState) return;
      const rect = dom.canvas.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width) * 360;
      const y = ((e.clientY - rect.top) / rect.height) * 320;
      const zone = Renderer.hitTestCat({ x, y }, activeResolvedSkin, catState);
      if (zone === 'keyboard') {
        const cap = Renderer.findNearestKeycap({ x, y }, activeResolvedSkin);
        recordTypingBeat(cap);
      } else if (zone === 'mouse') {
        Renderer.triggerMouseClick(catState, activeResolvedSkin, e.button === 2);
      } else if (zone === 'head' || zone === 'body') {
        catState.earTwitch = 1.4;
        catState.bodySquash = 0.93;
      }
    });

    // Real physical keyboard rhythm & CapsLock capture (strictly NO plaintext characters forwarded!)
    document.addEventListener('keydown', (e) => {
      if (!dom || dom.modal.hidden || !activePlugin) return;
      const t = e.target;
      const isEditing = t && (t.tagName === 'INPUT' || t.tagName === 'TEXTAREA' || t.tagName === 'SELECT' || t.isContentEditable);
      if (isEditing || e.key === 'Escape') return;
      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.code === 'CapsLock') {
        const active = typeof e.getModifierState === 'function' ? e.getModifierState('CapsLock') : !simCapsLockActive;
        simCapsLockActive = active;
        dispatchPluginEvent('capsLock', 'events:capslock', { active });
        syncTriggerButtons();
        return;
      }

      if (!e.repeat) {
        const cap = Renderer.mapKeyboardEventToCap(e);
        recordTypingBeat(cap);
      }
    });

    window.addEventListener('kurocat:langchange', () => {
      if (!activePlugin || dom.modal.hidden) return;
      renderPluginMeta(activePlugin);
      renderSettingsControls(activePlugin);
      renderPermissionsList(activePlugin);
      if (activePlugin.webPreview && activePlugin.webPreview.supported === false) {
        renderUnavailableOverlay({
          kind: 'desktop-only',
          reason: tr(activePlugin.webPreview.reason, activePlugin.webPreview.reasonEn || activePlugin.webPreview.reason),
          capabilities: activePlugin.webPreview.requiredNativeCapabilities || []
        });
      } else {
        postToIframe({ type: 'localeChange', locale: isEn() ? 'en' : 'zh' });
      }
    });
  }

  window.KuroPluginViewer = {
    open,
    close,
    isOpen: () => Boolean(dom && !dom.modal.hidden),
    packageKuroplugin,
    CATEGORY_META,
    PERMISSION_META,
    NATIVE_CAP_META,
    WEB_HOST_PERMISSIONS
  };
})();

/* KuroCat Plugin SDK v1.1.0 — Sandboxed iframe <-> Host postMessage Bridge
 * Runs inside <iframe sandbox="allow-scripts"> (strictly NO allow-same-origin).
 * Same SDK contract is designed for KuroCat Desktop WebView loaders.
 */
(function (global) {
  'use strict';

  const PROTOCOL_VERSION = 1;

  // If accidentally included in top-level page, expose version info without binding postMessage handlers
  if (global === global.parent) {
    global.KuroPluginSDKInfo = { version: '1.1.0', protocol: PROTOCOL_VERSION };
    return;
  }

  const sessionId = typeof global.__KURO_SESSION_ID__ === 'string' && global.__KURO_SESSION_ID__.length >= 16
    ? global.__KURO_SESSION_ID__
    : '';
  let initialized = false;
  let readySent = false;
  let initPayload = null;
  let manifest = null;
  let config = {};
  let runtime = null;
  let revision = 0;
  let locale = 'zh';
  let permissions = [];
  let reqSeq = 0;

  const initListeners = [];
  const configListeners = [];
  const localeListeners = [];
  const stateSyncListeners = [];
  const resizeAckListeners = [];
  const eventListeners = new Map();

  function postToHost(payload) {
    if (!sessionId) return;
    try {
      global.parent.postMessage(
        Object.assign({ __kuroPlugin: 1, protocolVersion: PROTOCOL_VERSION, sessionId }, payload),
        '*'
      );
    } catch (_) {
      // Ignore postMessage failure if detached
    }
  }

  function safeInvoke(fn, arg1, arg2) {
    try {
      fn(arg1, arg2);
    } catch (err) {
      postToHost({
        type: 'runtimeError',
        message: err && err.message ? String(err.message) : String(err || 'Unknown plugin callback error')
      });
    }
  }

  global.addEventListener('error', (e) => {
    postToHost({
      type: 'runtimeError',
      message: (e && e.message) ? String(e.message) : 'Uncaught plugin script error'
    });
  });

  global.addEventListener('unhandledrejection', (e) => {
    const reason = e && e.reason;
    postToHost({
      type: 'runtimeError',
      message: reason && reason.message ? String(reason.message) : String(reason || 'Unhandled promise rejection')
    });
  });

  global.addEventListener('message', (e) => {
    if (!e || e.source !== global.parent) return;
    const data = e.data;
    if (!data || data.__kuroHost !== 1 || data.protocolVersion !== PROTOCOL_VERSION) return;
    if (!sessionId || typeof data.sessionId !== 'string' || data.sessionId !== sessionId) return;

    if (data.type === 'init') {
      if (initialized) return; // Init is strictly once per session
      manifest = data.manifest || null;
      config = Object.assign({}, data.config || {});
      runtime = data.runtime ? Object.assign({}, data.runtime) : null;
      revision = Number.isFinite(Number(data.revision)) ? Number(data.revision) : 0;
      locale = data.locale === 'en' ? 'en' : 'zh';
      permissions = Array.isArray(data.permissions) ? data.permissions.slice() : [];
      initPayload = {
        manifest,
        config: Object.assign({}, config),
        runtime: runtime ? Object.assign({}, runtime) : null,
        revision,
        locale,
        permissions: permissions.slice(),
        skin: data.skin || null,
        stage: data.stage || { width: 540, height: 480 }
      };
      initialized = true;
      for (const cb of initListeners) safeInvoke(cb, initPayload);
    } else if (data.type === 'stateSync') {
      if (!initialized) return;
      const incomingRev = Number(data.revision);
      if (Number.isFinite(incomingRev) && incomingRev < revision) return;
      if (Number.isFinite(incomingRev)) revision = incomingRev;
      const prevConfig = Object.assign({}, config);
      if (data.config && typeof data.config === 'object') {
        config = Object.assign({}, data.config);
      }
      if (data.runtime !== undefined) {
        runtime = data.runtime && typeof data.runtime === 'object' ? Object.assign({}, data.runtime) : null;
      }
      const syncPacket = {
        config: Object.assign({}, config),
        prevConfig,
        runtime: runtime ? Object.assign({}, runtime) : null,
        revision,
        source: typeof data.source === 'string' ? data.source : 'host'
      };
      for (const cb of stateSyncListeners) safeInvoke(cb, syncPacket);
      if (data.configChanged) {
        for (const cb of configListeners) safeInvoke(cb, Object.assign({}, config), prevConfig);
      }
    } else if (data.type === 'configChange') {
      if (!initialized) return;
      const prev = Object.assign({}, config);
      config = Object.assign({}, data.config || {});
      if (Number.isFinite(Number(data.revision))) revision = Number(data.revision);
      for (const cb of configListeners) safeInvoke(cb, Object.assign({}, config), prev);
    } else if (data.type === 'localeChange') {
      if (!initialized) return;
      locale = data.locale === 'en' ? 'en' : 'zh';
      if (initPayload) initPayload.locale = locale;
      // Never re-run onInit on localeChange! Only notify dedicated locale listeners.
      for (const cb of localeListeners) safeInvoke(cb, locale);
    } else if (data.type === 'resizeAck') {
      for (const cb of resizeAckListeners) safeInvoke(cb, { accepted: Boolean(data.accepted), width: data.width, height: data.height });
    } else if (data.type === 'event') {
      if (!initialized) return;
      const evName = data.event;
      const list = eventListeners.get(evName);
      if (list) {
        for (const cb of list) safeInvoke(cb, data.payload || {});
      }
      const wild = eventListeners.get('*');
      if (wild) {
        for (const cb of wild) safeInvoke(cb, { event: evName, payload: data.payload || {} });
      }
    }
  });

  // Forward iframe-local pointer coordinates so host maps them through exact iframe & cat contentRect
  let lastProxyTs = 0;
  document.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastProxyTs < 32) return;
    lastProxyTs = now;
    const x = Number(e.clientX);
    const y = Number(e.clientY);
    if (!Number.isFinite(x) || !Number.isFinite(y)) return;
    postToHost({
      type: 'pointerProxy',
      hovering: true,
      space: 'iframe',
      clientX: x,
      clientY: y
    });
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    postToHost({ type: 'pointerProxy', hovering: false, space: 'iframe', clientX: 0, clientY: 0 });
  }, { passive: true });

  // Capture-phase CapsLock state proxy (boolean only, zero key/code/char sent!) so host stays synced while iframe holds focus
  function proxyCapsLockState(e) {
    if (!e || typeof e.getModifierState !== 'function') return;
    const isOn = Boolean(e.getModifierState('CapsLock'));
    postToHost({ type: 'capsLockProxy', active: isOn });
  }
  window.addEventListener('keydown', proxyCapsLockState, true);
  window.addEventListener('keyup', proxyCapsLockState, true);

  // When an interactive overlay widget holds focus, forward Escape and sanitized typing beats (no raw chars!)
  const IGNORED_KEYS = new Set([
    'Shift', 'Control', 'Alt', 'Meta', 'CapsLock', 'Tab',
    'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight',
    'Home', 'End', 'PageUp', 'PageDown', 'Insert', 'NumLock', 'ScrollLock', 'Pause'
  ]);
  let proxyBeatParity = 0;
  document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
      postToHost({ type: 'escapeRequest' });
      return;
    }
    if (e.isComposing || e.repeat || e.ctrlKey || e.metaKey || e.altKey) return;
    if (IGNORED_KEYS.has(e.key)) return;
    const tag = e.target && e.target.tagName ? e.target.tagName.toLowerCase() : '';
    if (tag === 'input' || tag === 'textarea' || tag === 'select') return;
    proxyBeatParity = (proxyBeatParity + 1) & 1;
    postToHost({
      type: 'typingBeatProxy',
      hand: proxyBeatParity === 0 ? 'left' : 'right'
    });
  });

  const KuroPlugin = {
    version: '1.1.0',
    onInit(cb) {
      if (typeof cb !== 'function') return;
      initListeners.push(cb);
      if (initialized && initPayload) safeInvoke(cb, initPayload);
    },
    onConfigChange(cb) {
      if (typeof cb !== 'function') return;
      configListeners.push(cb);
    },
    onLocaleChange(cb) {
      if (typeof cb !== 'function') return;
      localeListeners.push(cb);
    },
    onStateSync(cb) {
      if (typeof cb !== 'function') return;
      stateSyncListeners.push(cb);
    },
    onResizeAck(cb) {
      if (typeof cb !== 'function') return;
      resizeAckListeners.push(cb);
    },
    onEvent(eventName, cb) {
      if (typeof eventName !== 'string' || typeof cb !== 'function') return;
      if (!eventListeners.has(eventName)) eventListeners.set(eventName, []);
      eventListeners.get(eventName).push(cb);
    },
    on(eventName, cb) {
      this.onEvent(eventName, cb);
    },
    patchConfig(patch) {
      if (!patch || typeof patch !== 'object' || Array.isArray(patch)) return;
      reqSeq += 1;
      postToHost({
        type: 'configPatch',
        requestId: reqSeq,
        baseRevision: revision,
        patch: Object.assign({}, patch)
      });
    },
    sendCommand(command, payload) {
      if (typeof command !== 'string' || !command.trim()) return;
      reqSeq += 1;
      postToHost({
        type: 'command',
        requestId: reqSeq,
        baseRevision: revision,
        command: command.trim(),
        payload: payload && typeof payload === 'object' ? Object.assign({}, payload) : {}
      });
    },
    setCatState(patch) {
      if (!patch || typeof patch !== 'object') return;
      postToHost({ type: 'catState', state: patch });
    },
    requestResize(info) {
      if (!info || typeof info !== 'object') return;
      const width = Number(info.width);
      const height = Number(info.height);
      if (!Number.isFinite(width) && !Number.isFinite(height)) return;
      postToHost({
        type: 'resize',
        width: Number.isFinite(width) ? Math.round(width) : undefined,
        height: Number.isFinite(height) ? Math.round(height) : undefined
      });
    },
    toast(message) {
      const text = String(message || '').trim().slice(0, 140);
      if (!text) return;
      postToHost({ type: 'toast', message: text });
    },
    getConfig() {
      return Object.assign({}, config);
    },
    getRuntime() {
      return runtime ? Object.assign({}, runtime) : null;
    },
    getRevision() {
      return revision;
    },
    getManifest() {
      return manifest;
    },
    getLocale() {
      return locale;
    },
    hasPermission(perm) {
      return permissions.includes(perm);
    }
  };

  global.KuroPlugin = KuroPlugin;

  function signalReady() {
    if (readySent) return;
    readySent = true;
    postToHost({ type: 'ready', sdkVersion: KuroPlugin.version });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', signalReady, { once: true });
  } else {
    setTimeout(signalReady, 0);
  }
})(window);

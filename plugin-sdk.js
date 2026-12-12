/* KuroCat Plugin SDK v1.0.0 — Sandboxed iframe <-> Host postMessage Bridge
 * Runs inside <iframe sandbox="allow-scripts"> (strictly NO allow-same-origin).
 * Same SDK contract is designed for future KuroCat Desktop WebView loaders.
 */
(function (global) {
  'use strict';

  // If accidentally included in top-level page, expose version info without binding postMessage handlers
  if (global === global.parent) {
    global.KuroPluginSDKInfo = { version: '1.0.0', protocol: 1 };
    return;
  }

  let sessionId = typeof global.__KURO_SESSION_ID__ === 'string' ? global.__KURO_SESSION_ID__ : '';
  let initialized = false;
  let initPayload = null;
  let manifest = null;
  let config = {};
  let locale = 'zh';
  let permissions = [];

  const initListeners = [];
  const configListeners = [];
  const eventListeners = new Map();

  function postToHost(payload) {
    try {
      global.parent.postMessage(
        Object.assign({ __kuroPlugin: 1, sessionId }, payload),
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
    const data = e && e.data;
    if (!data || data.__kuroHost !== 1) return;
    if (sessionId && data.sessionId && data.sessionId !== sessionId) return;
    if (!sessionId && typeof data.sessionId === 'string') {
      sessionId = data.sessionId;
    }

    if (data.type === 'init') {
      manifest = data.manifest || null;
      config = Object.assign({}, data.config || {});
      locale = data.locale === 'en' ? 'en' : 'zh';
      permissions = Array.isArray(data.permissions) ? data.permissions.slice() : [];
      initPayload = {
        manifest,
        config: Object.assign({}, config),
        locale,
        permissions: permissions.slice(),
        skin: data.skin || null,
        stage: data.stage || { width: 540, height: 480 }
      };
      initialized = true;
      for (const cb of initListeners) safeInvoke(cb, initPayload);
    } else if (data.type === 'configChange') {
      const prev = Object.assign({}, config);
      config = Object.assign({}, data.config || {});
      for (const cb of configListeners) safeInvoke(cb, Object.assign({}, config), prev);
    } else if (data.type === 'localeChange') {
      locale = data.locale === 'en' ? 'en' : 'zh';
      if (initPayload) {
        initPayload.locale = locale;
        for (const cb of initListeners) safeInvoke(cb, initPayload);
      }
    } else if (data.type === 'event') {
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

  // Forward normalized pointer coords for interactive overlays so the underlying 2.5D cat still tracks gaze & hover
  let lastProxyTs = 0;
  document.addEventListener('pointermove', (e) => {
    const now = performance.now();
    if (now - lastProxyTs < 32) return;
    lastProxyTs = now;
    const w = Math.max(1, global.innerWidth || 1);
    const h = Math.max(1, global.innerHeight || 1);
    postToHost({
      type: 'pointerProxy',
      hovering: true,
      nx: Math.max(0, Math.min(1, e.clientX / w)),
      ny: Math.max(0, Math.min(1, e.clientY / h))
    });
  }, { passive: true });

  document.addEventListener('pointerleave', () => {
    postToHost({ type: 'pointerProxy', hovering: false, nx: 0.5, ny: 0.5 });
  }, { passive: true });

  const KuroPlugin = {
    version: '1.0.0',
    onInit(cb) {
      if (typeof cb !== 'function') return;
      initListeners.push(cb);
      if (initialized && initPayload) safeInvoke(cb, initPayload);
    },
    onConfigChange(cb) {
      if (typeof cb !== 'function') return;
      configListeners.push(cb);
    },
    onEvent(eventName, cb) {
      if (typeof eventName !== 'string' || typeof cb !== 'function') return;
      if (!eventListeners.has(eventName)) eventListeners.set(eventName, []);
      eventListeners.get(eventName).push(cb);
    },
    on(eventName, cb) {
      this.onEvent(eventName, cb);
    },
    setCatState(patch) {
      if (!patch || typeof patch !== 'object') return;
      postToHost({ type: 'catState', state: patch });
    },
    requestResize(info) {
      if (!info || typeof info !== 'object') return;
      postToHost({
        type: 'resize',
        width: Number(info.width) || undefined,
        height: Number(info.height) || undefined,
        preferredAnchor: typeof info.preferredAnchor === 'string' ? info.preferredAnchor : undefined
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
    postToHost({ type: 'ready', sdkVersion: KuroPlugin.version });
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', signalReady, { once: true });
  } else {
    setTimeout(signalReady, 0);
  }
})(window);

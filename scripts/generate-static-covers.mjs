#!/usr/bin/env node
/**
 * Reproducible static cover generator for KuroCat-Workshop:
 *   - assets/covers/skins/<slug>.webp      (450x400, rendered via exact KuroRenderer.drawScene)
 *   - assets/covers/keyboards/<slug>.webp  (480x220, rendered via exact KuroRenderer.drawKeyboardCardPreview)
 *   - assets/covers/plugins/<slug>.webp    (540x360, rendered via exact KuroPluginViewer.renderPluginCoverCanvas)
 *
 * Zero third-party npm dependencies (Node 22+ built-in fetch & WebSocket + local Chromium headless shell / Chrome).
 * Usage:
 *   node scripts/generate-static-covers.mjs           # Generate missing or outdated covers (incremental)
 *   node scripts/generate-static-covers.mjs --force   # Regenerate all covers
 */
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const FORCE = process.argv.includes('--force');

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.kurocat': 'application/json; charset=utf-8',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.jpg': 'image/jpeg',
  '.jpeg': 'image/jpeg',
  '.gif': 'image/gif',
  '.svg': 'image/svg+xml'
};

function findChromiumBinary() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) {
    return process.env.CHROME_PATH;
  }
  const candidates = [
    '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome',
    '/Applications/Chromium.app/Contents/MacOS/Chromium',
    '/usr/bin/google-chrome',
    '/usr/bin/chromium',
    '/usr/bin/chromium-browser'
  ];
  for (const p of candidates) {
    if (fs.existsSync(p)) return p;
  }
  // Search Playwright Chromium cache on macOS / Linux
  const home = process.env.HOME || '';
  const pwRoots = [
    path.join(home, 'Library', 'Caches', 'ms-playwright'),
    path.join(home, '.cache', 'ms-playwright')
  ];
  for (const pwRoot of pwRoots) {
    if (!fs.existsSync(pwRoot)) continue;
    const dirs = fs.readdirSync(pwRoot).filter((d) => d.startsWith('chromium_headless_shell-') || d.startsWith('chromium-')).sort().reverse();
    for (const d of dirs) {
      const sub = path.join(pwRoot, d);
      const innerCandidates = [
        path.join(sub, 'chrome-headless-shell-mac-arm64', 'chrome-headless-shell'),
        path.join(sub, 'chrome-headless-shell-mac-x64', 'chrome-headless-shell'),
        path.join(sub, 'chrome-headless-shell-linux64', 'chrome-headless-shell'),
        path.join(sub, 'chrome-mac', 'headless_shell'),
        path.join(sub, 'chrome-linux', 'headless_shell'),
        path.join(sub, 'chrome-mac-arm64', 'Google Chrome for Testing.app', 'Contents', 'MacOS', 'Google Chrome for Testing'),
        path.join(sub, 'chrome-linux', 'chrome')
      ];
      for (const bin of innerCandidates) {
        if (fs.existsSync(bin)) return bin;
      }
    }
  }
  throw new Error('Could not find a local Chrome / Chromium binary. Set CHROME_PATH=/path/to/chrome.');
}

function startStaticServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = decodeURIComponent((req.url || '/').split('?')[0]);
      if (urlPath === '/__cover_harness__.html') {
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8' });
        res.end(`<!DOCTYPE html>
<html lang="zh-CN">
<head><meta charset="UTF-8" /><title>Cover Harness</title></head>
<body>
<script src="/spec.js"></script>
<script src="/renderer.js"></script>
<script src="/pixel-layers.js"></script>
<script src="/plugin-schema.js"></script>
<script src="/plugin-viewer.js"></script>
<script>
(function() {
  // Track every Image() created by renderer/viewer so we can await full decode cleanly
  const OrigImage = window.Image;
  const pendingImages = new Set();
  function TrackedImage(w, h) {
    const img = arguments.length ? new OrigImage(w, h) : new OrigImage();
    const track = () => {
      pendingImages.add(img);
      const done = () => pendingImages.delete(img);
      img.addEventListener('load', done, { once: true });
      img.addEventListener('error', done, { once: true });
    };
    const origDesc = Object.getOwnPropertyDescriptor(HTMLImageElement.prototype, 'src');
    if (origDesc && origDesc.set) {
      Object.defineProperty(img, 'src', {
        get() { return origDesc.get.call(this); },
        set(v) {
          track();
          origDesc.set.call(this, v);
        }
      });
    }
    return img;
  }
  TrackedImage.prototype = OrigImage.prototype;
  window.Image = TrackedImage;

  async function waitAllPendingImages(timeoutMs = 5000) {
    const deadline = Date.now() + timeoutMs;
    while (Date.now() < deadline) {
      const stillLoading = [];
      for (const img of pendingImages) {
        if (!img.complete) stillLoading.push(img);
        else pendingImages.delete(img);
      }
      if (stillLoading.length === 0) {
        await new Promise((r) => setTimeout(r, 20));
        let more = false;
        for (const img of pendingImages) {
          if (!img.complete) { more = true; break; }
        }
        if (!more) return;
      }
      await new Promise((r) => setTimeout(r, 25));
    }
  }

  window.__renderSkinCover = async function(skinPath, width, height) {
    const res = await fetch(skinPath);
    if (!res.ok) throw new Error('HTTP ' + res.status + ' for ' + skinPath);
    const raw = await res.json();
    const resolved = window.KuroSpec.resolveSkin(raw);
    const Renderer = window.KuroRenderer;
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    const st = Renderer.createDefaultState();
    st.time = 0.6;
    st.tailPhase = 0.9;
    const opts = {
      kbTheme: 'classicMilk',
      eyeTheme: resolved.colorpoint ? 'siameseBlue' : 'neonChartreuse'
    };

    Renderer.preloadDecorations(resolved.decorations);
    if (Renderer.preloadSpecialAssets) Renderer.preloadSpecialAssets(resolved.renderStyle);
    // Warm-up draw triggers lazy partTextures & special atlas Image() creation
    Renderer.drawScene(ctx, resolved, st, opts);
    await waitAllPendingImages(6000);
    // Second pass in case partTextures or alfie patches needed first image load to decode
    ctx.clearRect(0, 0, width, height);
    Renderer.drawScene(ctx, resolved, st, opts);
    await waitAllPendingImages(3000);
    ctx.clearRect(0, 0, width, height);
    Renderer.drawScene(ctx, resolved, st, opts);

    return canvas.toDataURL('image/webp', 0.88);
  };

  window.__renderKeyboardCover = async function(colors, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const ctx = canvas.getContext('2d');
    window.KuroRenderer.drawKeyboardCardPreview(ctx, colors);
    return canvas.toDataURL('image/webp', 0.88);
  };

  window.__preloadPluginCoverSkins = async function() {
    if (window.KuroPluginViewer && typeof window.KuroPluginViewer.preloadCoverSkins === 'function') {
      await window.KuroPluginViewer.preloadCoverSkins();
      await waitAllPendingImages(6000);
    }
  };

  window.__renderPluginCover = async function(plugin, width, height) {
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    window.KuroPluginViewer.renderPluginCoverCanvas(canvas, plugin);
    await waitAllPendingImages(3000);
    window.KuroPluginViewer.renderPluginCoverCanvas(canvas, plugin);
    return canvas.toDataURL('image/webp', 0.88);
  };

  window.__harnessReady = true;
})();
</script>
</body>
</html>`);
        return;
      }

      const rel = urlPath.replace(/^\/+/, '');
      const full = path.resolve(ROOT, rel);
      if (!full.startsWith(ROOT) || !fs.existsSync(full) || fs.statSync(full).isDirectory()) {
        res.writeHead(404);
        res.end('Not Found');
        return;
      }
      const ext = path.extname(full).toLowerCase();
      res.writeHead(200, { 'Content-Type': MIME[ext] || 'application/octet-stream' });
      fs.createReadStream(full).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => {
      resolve({ server, port: server.address().port });
    });
  });
}

function launchChromium(binPath) {
  return new Promise((resolve, reject) => {
    const proc = spawn(
      binPath,
      [
        '--headless=new',
        '--disable-gpu',
        '--no-sandbox',
        '--disable-dev-shm-usage',
        '--remote-debugging-port=0',
        'about:blank'
      ],
      { stdio: ['ignore', 'pipe', 'pipe'] }
    );
    let stderr = '';
    const timer = setTimeout(() => {
      proc.kill();
      reject(new Error('Timed out waiting for Chromium DevTools endpoint:\n' + stderr));
    }, 15000);

    proc.stderr.on('data', (chunk) => {
      stderr += chunk.toString();
      const m = stderr.match(/DevTools listening on (ws:\/\/[^\s]+)/);
      if (m) {
        clearTimeout(timer);
        const wsUrl = m[1];
        const portMatch = wsUrl.match(/:(\d+)\//);
        resolve({ proc, browserWsUrl: wsUrl, debugPort: Number(portMatch[1]) });
      }
    });
    proc.on('exit', (code) => {
      clearTimeout(timer);
      reject(new Error(`Chromium exited early (${code}):\n${stderr}`));
    });
  });
}

class CDPClient {
  constructor(wsUrl) {
    this.wsUrl = wsUrl;
    this.id = 0;
    this.pending = new Map();
  }
  async connect() {
    this.ws = new WebSocket(this.wsUrl);
    await new Promise((resolve, reject) => {
      this.ws.addEventListener('open', resolve, { once: true });
      this.ws.addEventListener('error', reject, { once: true });
    });
    this.ws.addEventListener('message', (ev) => {
      const msg = JSON.parse(String(ev.data));
      if (msg.id && this.pending.has(msg.id)) {
        const { resolve, reject } = this.pending.get(msg.id);
        this.pending.delete(msg.id);
        if (msg.error) reject(new Error(msg.error.message || JSON.stringify(msg.error)));
        else resolve(msg.result);
      }
    });
  }
  send(method, params = {}) {
    const id = ++this.id;
    return new Promise((resolve, reject) => {
      this.pending.set(id, { resolve, reject });
      this.ws.send(JSON.stringify({ id, method, params }));
    });
  }
  async evalAsync(expression) {
    const res = await this.send('Runtime.evaluate', {
      expression,
      awaitPromise: true,
      returnByValue: true
    });
    if (res.exceptionDetails) {
      throw new Error(res.exceptionDetails.exception?.description || res.exceptionDetails.text || 'JS eval error');
    }
    return res.result?.value;
  }
  close() {
    try { this.ws.close(); } catch (_) {}
  }
}

function writeDataUrl(dataUrl, outPath) {
  const m = /^data:image\/webp;base64,(.+)$/.exec(dataUrl || '');
  if (!m) throw new Error(`Invalid WebP data URL for ${outPath}`);
  const buf = Buffer.from(m[1], 'base64');
  fs.mkdirSync(path.dirname(outPath), { recursive: true });
  fs.writeFileSync(outPath, buf);
  return buf.length;
}

function needsRebuild(outPath, srcPaths) {
  if (FORCE || !fs.existsSync(outPath)) return true;
  const outMtime = fs.statSync(outPath).mtimeMs;
  for (const s of srcPaths) {
    if (fs.existsSync(s) && fs.statSync(s).mtimeMs > outMtime) return true;
  }
  return false;
}

async function main() {
  const skinsIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'community', 'index.json'), 'utf8'));
  const kbIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'community-keyboards', 'index.json'), 'utf8'));
  const pluginsIndex = JSON.parse(fs.readFileSync(path.join(ROOT, 'community-plugins', 'index.json'), 'utf8'));

  const skins = skinsIndex.skins || [];
  const keyboards = kbIndex.keyboards || [];
  const plugins = pluginsIndex.plugins || [];

  const skinJobs = skins.filter((s) => {
    const out = path.join(ROOT, 'assets', 'covers', 'skins', `${s.slug}.webp`);
    const src = path.join(ROOT, 'community', s.slug, 'skin.kurocat');
    return needsRebuild(out, [src]);
  });
  const kbJobs = keyboards.filter((k) => {
    const out = path.join(ROOT, 'assets', 'covers', 'keyboards', `${k.slug}.webp`);
    const src = path.join(ROOT, 'community-keyboards', k.slug, 'keyboard.json');
    return needsRebuild(out, [src]);
  });
  const pluginJobs = plugins.filter((p) => {
    const out = path.join(ROOT, 'assets', 'covers', 'plugins', `${p.slug}.webp`);
    const src = path.join(ROOT, 'community-plugins', p.slug, 'manifest.json');
    return needsRebuild(out, [src]);
  });

  if (skinJobs.length === 0 && kbJobs.length === 0 && pluginJobs.length === 0) {
    console.log('✅ All static covers are already up to date.');
    return;
  }

  console.log(`Generating static WebP covers: ${skinJobs.length} skins, ${kbJobs.length} keyboards, ${pluginJobs.length} plugins...`);

  const binPath = findChromiumBinary();
  const { server, port } = await startStaticServer();
  const { proc, debugPort } = await launchChromium(binPath);

  let client = null;
  try {
    const targets = await fetch(`http://127.0.0.1:${debugPort}/json/list`).then((r) => r.json());
    const pageTarget = targets.find((t) => t.type === 'page') || targets[0];
    client = new CDPClient(pageTarget.webSocketDebuggerUrl);
    await client.connect();
    await client.send('Page.enable');
    await client.send('Runtime.enable');
    await client.send('Page.navigate', { url: `http://127.0.0.1:${port}/__cover_harness__.html` });

    // Wait for harness ready
    for (let i = 0; i < 100; i++) {
      const ready = await client.evalAsync('Boolean(window.__harnessReady)');
      if (ready) break;
      await new Promise((r) => setTimeout(r, 50));
    }

    let skinBytes = 0;
    for (let i = 0; i < skinJobs.length; i++) {
      const s = skinJobs[i];
      const relUrl = `/community/${s.slug}/skin.kurocat`;
      const dataUrl = await client.evalAsync(`window.__renderSkinCover(${JSON.stringify(relUrl)}, 450, 400)`);
      const outPath = path.join(ROOT, 'assets', 'covers', 'skins', `${s.slug}.webp`);
      skinBytes += writeDataUrl(dataUrl, outPath);
      if ((i + 1) % 30 === 0 || i === skinJobs.length - 1) {
        console.log(`  skins: ${i + 1}/${skinJobs.length} (${(skinBytes / 1024).toFixed(0)} KB)`);
      }
    }

    let kbBytes = 0;
    for (const k of kbJobs) {
      const dataUrl = await client.evalAsync(`window.__renderKeyboardCover(${JSON.stringify(k.colors)}, 480, 220)`);
      const outPath = path.join(ROOT, 'assets', 'covers', 'keyboards', `${k.slug}.webp`);
      kbBytes += writeDataUrl(dataUrl, outPath);
    }
    if (kbJobs.length) {
      console.log(`  keyboards: ${kbJobs.length}/${kbJobs.length} (${(kbBytes / 1024).toFixed(0)} KB)`);
    }

    let pluginBytes = 0;
    if (pluginJobs.length) {
      await client.evalAsync('window.__preloadPluginCoverSkins()');
      for (const p of pluginJobs) {
        const dataUrl = await client.evalAsync(`window.__renderPluginCover(${JSON.stringify(p)}, 540, 360)`);
        const outPath = path.join(ROOT, 'assets', 'covers', 'plugins', `${p.slug}.webp`);
        pluginBytes += writeDataUrl(dataUrl, outPath);
      }
      console.log(`  plugins: ${pluginJobs.length}/${pluginJobs.length} (${(pluginBytes / 1024).toFixed(0)} KB)`);
    }

    // Prune stale covers for removed slugs
    const prune = (dir, validSet) => {
      if (!fs.existsSync(dir)) return;
      for (const f of fs.readdirSync(dir)) {
        if (!f.endsWith('.webp')) continue;
        const slug = f.slice(0, -5);
        if (!validSet.has(slug)) fs.unlinkSync(path.join(dir, f));
      }
    };
    prune(path.join(ROOT, 'assets', 'covers', 'skins'), new Set(skins.map((s) => s.slug)));
    prune(path.join(ROOT, 'assets', 'covers', 'keyboards'), new Set(keyboards.map((k) => k.slug)));
    prune(path.join(ROOT, 'assets', 'covers', 'plugins'), new Set(plugins.map((p) => p.slug)));

    const totalKB = (skinBytes + kbBytes + pluginBytes) / 1024;
    console.log(`✨ Generated ${skinJobs.length + kbJobs.length + pluginJobs.length} static WebP covers (${totalKB.toFixed(0)} KB total, avg ${(totalKB / Math.max(1, skinJobs.length + kbJobs.length + pluginJobs.length)).toFixed(1)} KB/cover).`);
  } finally {
    if (client) client.close();
    proc.kill('SIGKILL');
    server.close();
  }
}

main().catch((err) => {
  console.error('❌ Failed to generate static covers:', err);
  process.exit(1);
});

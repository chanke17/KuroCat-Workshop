#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COMMUNITY_DIR = path.join(ROOT, "community");
const ACC_DIR = path.join(ROOT, "community-accessories");
const KB_DIR = path.join(ROOT, "community-keyboards");
const PLUGINS_DIR = path.join(ROOT, "community-plugins");
const SKINS_OUT_DIR = path.join(ROOT, "skins");
const ACC_OUT_DIR = path.join(ROOT, "accessories");
const KB_OUT_DIR = path.join(ROOT, "keyboards");
const PLUGINS_OUT_DIR = path.join(ROOT, "plugins");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const SITEMAP_MAIN_PATH = path.join(ROOT, "sitemap-main.xml");
const LLMS_TXT_PATH = path.join(ROOT, "llms.txt");
const LLMS_FULL_TXT_PATH = path.join(ROOT, "llms-full.txt");
const TODAY = new Date().toISOString().slice(0, 10);

const ALLOWED_PREVIEWS = [
  "preview.gif",
  "preview.webp",
  "preview.png",
  "preview.jpg",
  "preview.jpeg",
];

const ANCHOR_LABELS = {
  headTop: "头顶配饰",
  face: "面部配饰",
  neck: "颈部配饰",
  tailTip: "尾尖配饰",
};

const SAME_AS = [
  "https://kurocat.cc/",
  "https://workshop.kurocat.cc/",
  "https://github.com/chanke17/KuroCat",
  "https://github.com/chanke17/KuroCat-Workshop",
  "https://github.com/chanke17/homebrew-tap",
  "https://x.com/ChankeDoki",
];

const PLUGIN_DISPLAY_ORDER = [
  "pomodoro-timer",
  "paw-cover-privacy",
  "typing-combo-fx",
  "caps-lock-indicator",
  "hover-transparent",
  "skin-swap-theater",
  "app-focus-mood",
];

const PLUGIN_HIGHLIGHTS = {
  "pomodoro-timer": {
    zh: "悬停桌面角落的番茄专注钟、最长 12 小时倒计时与秒表，支持专注/休息切换、到点轻风铃提醒、鼠标滚轮直调与原位抽屉调时，不抢键盘焦点。",
    en: "Floating Pomodoro, up-to-12-hour countdown & stopwatch with gentle wind-chime phase alert, scroll-wheel and inline drawer duration tuning.",
  },
  "paw-cover-privacy": {
    zh: "聚焦密码框或验证码输入框时，小猫自动双爪捂眼、害羞偷瞄或乖巧闭眼回避；仅接收密码框状态信号，绝不采集输入内容。",
    en: "Automatic double-paw eye cover, shy peek, or closed-eye privacy shield whenever a password field is focused (status signal only, never reads keystrokes).",
  },
  "typing-combo-fx": {
    zh: "敲击键盘时触发星光、霓虹、樱花、余烬等轻量连击特效粒子，并实时统计连击数与打字速度（WPM / KPM 测速），只接收打字节拍不记录输入内容。",
    en: "Starlight, neon, sakura, and ember typing combo FX with live combo counter and WPM/KPM typing speed readout (rhythm only, no text recorded).",
  },
  "caps-lock-indicator": {
    zh: "随物理键盘 Caps Lock 实时响应的大小写提示徽章，提供机械键帽、极简圆点与霓虹灯三种样式，避免输入密码或代码时误开大写。",
    en: "Real-time Caps Lock status badge in mechanical keycap, minimal pill, or neon LED style.",
  },
  "hover-transparent": {
    zh: "鼠标移到桌面小猫上方时自动柔和淡出为悬停半透明状态，不遮挡底层代码、文档与按钮，移开后平滑恢复。",
    en: "Smoothly fades the desktop pet semi-transparent on mouse hover so underlying code and windows stay unobstructed.",
  },
  "skin-swap-theater": {
    zh: "切换不同猫咪皮肤时演绎星光闪变、剧场帷幕或弹跳登场转场动画，并弹出俏皮的漫画交班台词气泡。",
    en: "Sparkle flash, stage curtain, or pop bounce shift-handover theater animation with comic speech bubbles on skin swap.",
  },
  "app-focus-mood": {
    zh: "桌面端专属联动示例：根据当前前台应用（编程、设计、音乐、浏览等）自动呼应小猫氛围状态，持续拓展原生桌面端能力。",
    en: "Desktop-only app-aware example that adapts KuroCat's mood pill to your foreground coding, design, music, or browsing app.",
  },
};

function esc(str) {
  return String(str || "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function findPreviewFile(dirPath, candidates) {
  for (const name of candidates) {
    if (fs.existsSync(path.join(dirPath, name))) return name;
  }
  return null;
}

function readItems(dirPath, fallbackDesc, previewCandidates = ALLOWED_PREVIEWS) {
  if (!fs.existsSync(dirPath)) return [];
  const slugs = fs
    .readdirSync(dirPath, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name)
    .sort();
  const items = [];
  for (const slug of slugs) {
    const itemDir = path.join(dirPath, slug);
    const metaPath = path.join(itemDir, "meta.json");
    if (!fs.existsSync(metaPath)) continue;
    const meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
    const displayName = (meta.title || meta.name || slug).trim();
    const previewFile = findPreviewFile(itemDir, previewCandidates);
    items.push({
      slug,
      name: displayName,
      author: (meta.author || "KuroCat 社区").trim(),
      anchor: meta.anchor || "",
      category: meta.category || ANCHOR_LABELS[meta.anchor] || "",
      description: (meta.description || fallbackDesc(displayName)).trim(),
      tags: Array.isArray(meta.tags) ? meta.tags : [],
      createdAt: meta.createdAt || "",
      previewFile,
      hasPreview: Boolean(previewFile),
    });
  }
  return items;
}

function readPlugins() {
  if (!fs.existsSync(PLUGINS_DIR)) return [];
  const slugs = fs
    .readdirSync(PLUGINS_DIR, { withFileTypes: true })
    .filter((d) => d.isDirectory() && fs.existsSync(path.join(PLUGINS_DIR, d.name, "manifest.json")))
    .map((d) => d.name);

  slugs.sort((a, b) => {
    const ia = PLUGIN_DISPLAY_ORDER.indexOf(a);
    const ib = PLUGIN_DISPLAY_ORDER.indexOf(b);
    if (ia !== -1 && ib !== -1) return ia - ib;
    if (ia !== -1) return -1;
    if (ib !== -1) return 1;
    return a.localeCompare(b);
  });

  return slugs.map((slug) => {
    const itemDir = path.join(PLUGINS_DIR, slug);
    const manifest = JSON.parse(fs.readFileSync(path.join(itemDir, "manifest.json"), "utf8"));
    const previewFile = findPreviewFile(itemDir, ALLOWED_PREVIEWS);
    const highlight = PLUGIN_HIGHLIGHTS[slug];
    return {
      slug,
      id: manifest.id || slug,
      name: manifest.name || slug,
      nameEn: manifest.nameEn || manifest.name || slug,
      version: manifest.version || "1.0.0",
      author: manifest.author || "KuroCat 社区",
      category: manifest.category || "productivity",
      description: (highlight && highlight.zh) || manifest.description || "",
      descriptionEn: (highlight && highlight.en) || manifest.descriptionEn || "",
      tags: Array.isArray(manifest.tags) ? manifest.tags : [],
      webPreviewSupported: manifest.webPreview ? manifest.webPreview.supported !== false : true,
      previewFile,
      hasPreview: Boolean(previewFile),
    };
  });
}

const skins = readItems(
  COMMUNITY_DIR,
  (n) => `${n} 社区自定义猫咪桌宠皮肤，支持 KuroCat 纯原生桌面端免费拖放换装。`
);
const accessories = readItems(
  ACC_DIR,
  (n) => `${n} 社区自定义 2.5D 猫咪桌宠配饰，支持 KuroCat 皮肤工坊自由佩戴与导出。`,
  ["accessory.png", ...ALLOWED_PREVIEWS]
);
const keyboards = readItems(
  KB_DIR,
  (n) => `${n} 社区自定义 .kurokb 机械键盘配色（cat keyboard theme），支持 KuroCat 三端桌面端拖放换肤与 4 模式 RGB 跑马灯流光。`
);
const plugins = readPlugins();

fs.mkdirSync(SKINS_OUT_DIR, { recursive: true });
fs.mkdirSync(ACC_OUT_DIR, { recursive: true });
fs.mkdirSync(KB_OUT_DIR, { recursive: true });
fs.mkdirSync(PLUGINS_OUT_DIR, { recursive: true });

const navBar = `<nav aria-label="站点导航" style="font-size:14px;margin-bottom:18px;line-height:1.8;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="/">皮肤工坊首页</a> · <a href="/skins/">社区皮肤 (${skins.length})</a> · <a href="/accessories/">配饰目录 (${accessories.length})</a> · <a href="/keyboards/">键盘皮肤 (${keyboards.length})</a> · <a href="/plugins/">插件市场 (${plugins.length})</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件指南</a> · <a href="https://kurocat.cc/download/">下载 KuroCat 桌面端</a></nav>`;

const footerBar = `<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e7dfd5;font-size:13px;color:#6e655f;line-height:1.8;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="https://kurocat.cc/en/">KuroCat Official Website</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> · <a href="https://kurocat.cc/download/">下载 KuroCat v1.9.0 桌面端</a> · <a href="https://kurocat.cc/obs-guide/">OBS 直播指南</a> · <a href="https://kurocat.cc/security/">隐私安全</a> · <a href="/">皮肤工坊首页</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://github.com/chanke17/KuroCat" rel="noopener">GitHub</a></footer>`;

const baseStyles = `
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif; background: #fbf8f3; color: #2b2623; margin: 0; padding: 32px 20px; line-height: 1.65; }
    main { max-width: 1060px; margin: 0 auto; }
    a { color: #2b2623; }
    nav a, footer a { text-decoration: none; font-weight: 500; }
    nav a:hover, footer a:hover { text-decoration: underline; }
    .lead { color: #524a44; margin: 10px 0 18px; }
    .cta-row { display: flex; flex-wrap: wrap; gap: 10px; margin: 16px 0 22px; }
    .cta { display: inline-block; background: #2b2623; color: #fff; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; font-size: 14px; }
    .sub { display: inline-block; background: #f3ede4; color: #2b2623; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; font-size: 14px; }
    .geo-faq { background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 20px 22px; margin: 22px 0; }
    .geo-faq h2 { font-size: 18px; margin: 0 0 12px; }
    .faq-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 14px; }
    .faq-item { background: #fbf8f3; border: 1px solid #ede6dc; border-radius: 12px; padding: 14px 16px; }
    .faq-item h3 { font-size: 15px; margin: 0 0 6px; color: #2b2623; }
    .faq-item p { margin: 0; font-size: 13.5px; color: #5c544e; }
    .grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(215px, 1fr)); gap: 16px; margin-top: 20px; }
    .card { background: #fff; border: 1px solid #e7dfd5; border-radius: 14px; padding: 14px; }
    .card img { max-width: 100%; height: auto; border-radius: 8px; display: block; margin: 0 auto 10px; object-fit: contain; }
    .card h2 { font-size: 15.5px; margin: 4px 0 6px; }
    .card h2 a { color: #2b2623; text-decoration: none; }
    .card h2 a:hover { text-decoration: underline; }
    .card p { margin: 0 0 6px; font-size: 13px; color: #6e655f; }
    .card .card-desc { color: #524a44; line-height: 1.5; }
    .card .dl { font-size: 13px; color: #2b2623; font-weight: 600; text-decoration: none; }
    .card .dl:hover { text-decoration: underline; }
    .badge { display: inline-block; font-size: 11.5px; padding: 2px 8px; border-radius: 999px; background: #f3ede4; color: #524a44; margin-bottom: 6px; }
    .badge-live { background: #e8f5ec; color: #1c6b3a; }
`;

function renderFaqSection(heading, faqs) {
  return `<section class="geo-faq" aria-labelledby="geo-faq-heading">
      <h2 id="geo-faq-heading">${esc(heading)}</h2>
      <div class="faq-grid">
        ${faqs
          .map(
            (f) =>
              `<article class="faq-item"><h3>${esc(f.q)}</h3><p>${esc(f.a)}</p></article>`
          )
          .join("\n        ")}
      </div>
    </section>`;
}

function buildDirectorySchema({ name, description, url, breadcrumbName, itemListName, itemListElements, faqs }) {
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://workshop.kurocat.cc/#website",
        name: "KuroCat 皮肤工坊与插件市场",
        alternateName: ["kurocat皮肤广场", "KuroCat Skin Workshop", "KuroCat Plugin Market"],
        url: "https://workshop.kurocat.cc/",
        sameAs: SAME_AS,
      },
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        name,
        description,
        url,
        inLanguage: "zh-CN",
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website" },
        about: {
          "@type": "SoftwareApplication",
          name: "KuroCat",
          url: "https://kurocat.cc/",
          applicationCategory: "DesktopEnhancementApplication",
          operatingSystem: "macOS, Windows, Linux",
          softwareVersion: "1.9.0",
          sameAs: SAME_AS,
        },
        sameAs: SAME_AS,
      },
      {
        "@type": "ItemList",
        "@id": `${url}#itemlist`,
        name: itemListName,
        url,
        numberOfItems: itemListElements.length,
        itemListElement: itemListElements,
      },
      {
        "@type": "FAQPage",
        "@id": `${url}#faq`,
        mainEntity: faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
          { "@type": "ListItem", position: 2, name: "KuroCat 皮肤工坊", item: "https://workshop.kurocat.cc/" },
          { "@type": "ListItem", position: 3, name: breadcrumbName, item: url },
        ],
      },
    ],
  };
}

// ============================================================
// 1. /skins/index.html
// ============================================================
const skinsFaqs = [
  {
    q: "KuroCat 皮肤广场（kurocat皮肤广场）里的打字跟随皮肤是免费下载的吗？",
    a: `是的。KuroCat 官方皮肤工坊当前收录 ${skins.length} 款社区原创 .kurocat 打字跟随皮肤，全部免费下载、无需注册登录，适配纯原生零 Electron 的 KuroCat 桌面端（macOS / Windows / Linux），敲击键盘与移动鼠标时小猫都会实时同步拍打键帽。`,
  },
  {
    q: "自定义桌宠软件换肤教程：下载的 .kurocat 皮肤和桌宠怎么设置？",
    a: "无需手动解压或寻找配置目录，直接将下载好的 .kurocat 皮肤文件拖放到桌面正在运行的 KuroCat 小猫窗口松手即可即时换装；右键托盘或小猫菜单即可调整缩放尺寸、窗口置顶与透明度，完整图文设置指南见 https://kurocat.cc/skins-and-plugins/ 。",
  },
  {
    q: "KuroCat v1.9.0 批量管理皮肤怎么用？可以把自家猫咪做成皮肤吗？",
    a: "KuroCat v1.9.0（Windows 单文件仅 1.53 MB）新增皮肤批量管理，支持多套自定义皮肤的快速切换、批量导入与整理；你也可以在 workshop.kurocat.cc 上传猫咪照片自动取色，或通过 kurocat-mcp v2 协议用自然语言一键生成 .kurocat v2 专属皮肤。",
  },
];

const skinCards = skins
  .map(
    (s) =>
      `<article class="card" style="text-align:center;">${
        s.hasPreview
          ? `<img src="/community/${esc(s.slug)}/${esc(s.previewFile)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— KuroCat 免费自定义猫咪桌宠皮肤预览（.kurocat / cat keyboard pet skin）" loading="lazy" width="180" height="160" />`
          : ""
      }<h2><a href="/skins/${esc(s.slug)}/">${esc(s.name)}</a></h2><p>作者：${esc(s.author)}</p><p class="card-desc">${esc(s.description.slice(0, 62))}${s.description.length > 62 ? "…" : ""}</p></article>`
  )
  .join("\n      ");

const skinsIndexSchema = buildDirectorySchema({
  name: `KuroCat 社区皮肤目录（${skins.length} 款免费打字跟随 .kurocat 皮肤）`,
  description: `KuroCat 官方皮肤广场（kurocat皮肤广场）收录 ${skins.length} 款免费自定义猫咪桌宠打字跟随皮肤，支持拖放换装与 KuroCat v1.9.0 批量管理皮肤。`,
  url: "https://workshop.kurocat.cc/skins/",
  breadcrumbName: "社区皮肤目录",
  itemListName: `KuroCat 社区皮肤目录（${skins.length} 款 .kurocat）`,
  itemListElements: skins.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: s.name,
    url: `https://workshop.kurocat.cc/skins/${s.slug}/`,
  })),
  faqs: skinsFaqs,
});

fs.writeFileSync(
  path.join(SKINS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KuroCat 社区皮肤目录（${skins.length} 款打字跟随皮肤免费下载）| kurocat皮肤广场</title>
  <meta name="description" content="KuroCat 官方皮肤广场（kurocat皮肤广场）收录 ${skins.length} 款免费自定义猫咪桌宠打字跟随 .kurocat 皮肤，提供自定义桌宠软件换肤教程，支持 macOS/Windows/Linux 拖放换装与 v1.9.0 批量管理皮肤。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/skins/" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(skinsIndexSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>KuroCat 社区皮肤目录（kurocat皮肤广场 · 共 ${skins.length} 款免费 .kurocat 作品）</h1>
    <p class="lead">本目录由 <a href="https://kurocat.cc/">KuroCat 官网</a> 与 <code>chanke17/KuroCat-Workshop</code> 官方维护，提供 <strong>${skins.length} 款打字跟随皮肤免费下载</strong>，适配纯原生零 Electron 的 <strong>KuroCat 自定义桌宠软件</strong>（最新 <strong>v1.9.0</strong> 支持批量管理皮肤，Windows 单文件仅 1.53 MB；与同名第三方 Rust/Tauri 项目无关）。需要换肤与桌面端设置步骤请查看 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题教程</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#plaza">打开交互式皮肤广场 →</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看换肤教程与 v1.9.0 批量管理</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat 桌面端</a>
    </div>
    ${renderFaqSection("KuroCat 皮肤下载与自定义桌宠换肤常见问题", skinsFaqs)}
    <section class="grid" aria-label="社区皮肤列表">
      ${skinCards}
    </section>
    ${footerBar}
  </main>
</body>
</html>
`,
  "utf8"
);

// ============================================================
// 2. /skins/<slug>/index.html
// ============================================================
for (const s of skins) {
  const dir = path.join(SKINS_OUT_DIR, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  const skinUrl = `https://workshop.kurocat.cc/skins/${s.slug}/`;
  const skinSchema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebSite",
        "@id": "https://workshop.kurocat.cc/#website",
        name: "KuroCat 皮肤工坊与插件市场",
        url: "https://workshop.kurocat.cc/",
        sameAs: SAME_AS,
      },
      {
        "@type": "VisualArtwork",
        name: `${s.name} — KuroCat 免费自定义猫咪桌宠皮肤`,
        author: { "@type": "Person", name: s.author },
        description: s.description,
        url: skinUrl,
        ...(s.hasPreview ? { image: `https://workshop.kurocat.cc/community/${s.slug}/${s.previewFile}` } : {}),
        keywords: [...s.tags, "KuroCat皮肤", "自定义桌宠皮肤", "打字跟随皮肤免费", "cat keyboard pet"].join(", "),
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website" },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
          { "@type": "ListItem", position: 2, name: "KuroCat 皮肤工坊", item: "https://workshop.kurocat.cc/" },
          { "@type": "ListItem", position: 3, name: "社区皮肤目录", item: "https://workshop.kurocat.cc/skins/" },
          { "@type": "ListItem", position: 4, name: s.name, item: skinUrl },
        ],
      },
    ],
  };

  fs.writeFileSync(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(s.name)} — 免费 KuroCat 自定义猫咪桌宠皮肤 (.kurocat) | KuroCat 皮肤工坊</title>
  <meta name="description" content="${esc(`${s.name}（作者：${s.author}）— ${s.description}`.slice(0, 155))}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${skinUrl}" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(skinSchema)}</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif; background: #fbf8f3; color: #2b2623; margin: 0; padding: 32px 20px; line-height: 1.7; }
    main { max-width: 740px; margin: 0 auto; background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 28px; }
    a { color: #2b2623; }
    .cta { display: inline-block; background: #2b2623; color: #fff; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; margin: 0 10px 8px 0; }
    .sub { display: inline-block; background: #f3ede4; color: #2b2623; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; margin: 0 10px 8px 0; }
    img.preview { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid #ede6dc; }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${esc(s.name)}</h1>
    <p><strong>作者：</strong>${esc(s.author)}${s.tags.length ? ` · <strong>标签：</strong>${esc(s.tags.join("、"))}` : ""}</p>
    ${
      s.hasPreview
        ? `<p><img class="preview" src="/community/${esc(s.slug)}/${esc(s.previewFile)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— KuroCat 免费自定义猫咪桌宠皮肤实机预览图（.kurocat / cat keyboard skin）" width="360" height="320" /></p>`
        : ""
    }
    <p>${esc(s.description)}</p>
    <p>
      <a class="cta" href="/community/${esc(s.slug)}/skin.kurocat" download="${esc(s.slug)}.kurocat">免费下载 .kurocat 皮肤文件</a>
      <a class="sub" href="/#plaza/${esc(s.slug)}">在工坊广场实时预览</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">换肤与设置教程</a>
    </p>
    <hr style="border:none;border-top:1px solid #ede6dc;margin:20px 0;" />
    <p style="font-size:13.5px;color:#5c544e;">安装与设置方式：下载 <code>${esc(s.slug)}.kurocat</code> 后，直接拖放到正在运行的 <strong>KuroCat 纯原生桌面端</strong>（前往 <a href="https://kurocat.cc/">KuroCat 官网</a> 或 <a href="https://kurocat.cc/download/">v1.9.0 下载页</a>，Windows 单文件仅 1.53 MB，支持 macOS / Windows / Linux 与批量管理皮肤）小猫窗口即可立即生效。</p>
    ${footerBar}
  </main>
</body>
</html>
`,
    "utf8"
  );
}

// ============================================================
// 3. /accessories/index.html
// ============================================================
const accFaqs = [
  {
    q: "KuroCat 皮肤广场里的 2.5D 配饰怎么给桌面小猫佩戴？",
    a: `在 workshop.kurocat.cc 皮肤工坊中加载任意社区猫咪皮肤或自制皮肤，即可一键佩戴本页收录的 ${accessories.length} 款免费 2.5D 配饰（支持头顶、面部、颈部与尾尖四大随动锚点，自由缩放与旋转），导出 .kurocat 后拖放进 KuroCat 桌面端即可生效。`,
  },
  {
    q: "自定义桌宠软件支持自己上传透明 PNG 贴纸配饰吗？",
    a: "支持。KuroCat 皮肤工坊支持直接导入透明背景 PNG 图片作为自定义 2.5D 配饰，自动随小猫抬头、眨眼与打字节拍联动，也可通过 GitHub PR 投稿至 KuroCat-Workshop 社区广场共享给所有用户。",
  },
  {
    q: "配饰搭配好的皮肤如何在 KuroCat v1.9.0 中保存与批量管理？",
    a: "在工坊佩戴配饰并导出 .kurocat 文件时，配饰贴纸会完整内嵌于皮肤包内，无需额外管理散落图片；拖入 KuroCat v1.9.0 后可通过批量管理皮肤功能快速切换多套穿搭，完整流程见 https://kurocat.cc/skins-and-plugins/ 。",
  },
];

const accSchema = buildDirectorySchema({
  name: `KuroCat 社区 2.5D 桌宠配饰目录（${accessories.length} 款免费饰品）`,
  description: `KuroCat 官方皮肤工坊收录 ${accessories.length} 款免费社区 2.5D 自定义猫咪桌宠配饰（发卡、墨镜、帽子、领结等），支持在线佩戴并导出 .kurocat 皮肤。`,
  url: "https://workshop.kurocat.cc/accessories/",
  breadcrumbName: "社区配饰目录",
  itemListName: `KuroCat 社区 2.5D 桌宠配饰目录（${accessories.length} 款）`,
  itemListElements: accessories.map((a, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: a.name,
    url: `https://workshop.kurocat.cc/accessories/#acc-${a.slug}`,
  })),
  faqs: accFaqs,
});

const accCards = accessories
  .map((a) => {
    const anchorLabel = ANCHOR_LABELS[a.anchor] || a.category || "2.5D 配饰";
    const imgHtml = a.hasPreview
      ? `<img src="/community-accessories/${esc(a.slug)}/${esc(a.previewFile)}" alt="${esc(a.name)}（作者：${esc(a.author)}）— KuroCat 免费自定义猫咪桌宠 ${esc(anchorLabel)}贴纸预览" loading="lazy" width="120" height="120" style="width:110px;height:110px;background:#fbf8f3;padding:8px;" />`
      : "";
    return `<article class="card" id="acc-${esc(a.slug)}" style="text-align:center;">${imgHtml}<span class="badge">${esc(anchorLabel)}</span><h2>${esc(a.name)}</h2><p>作者：${esc(a.author)}</p><p class="card-desc">${esc(a.description.slice(0, 56))}${a.description.length > 56 ? "…" : ""}</p></article>`;
  })
  .join("\n      ");

fs.writeFileSync(
  path.join(ACC_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KuroCat 社区配饰目录（${accessories.length} 款免费 2.5D 自定义桌宠饰品）| workshop.kurocat.cc</title>
  <meta name="description" content="KuroCat 官方皮肤工坊收录 ${accessories.length} 款免费社区 2.5D 自定义猫咪桌宠配饰（发卡、墨镜、帽子、领结等），支持在线随动佩戴并导出 .kurocat 皮肤在 macOS/Windows/Linux 桌宠中使用。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/accessories/" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(accSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>KuroCat 社区配饰目录（共 ${accessories.length} 款免费 2.5D 桌宠饰品）</h1>
    <p class="lead">在 <a href="https://workshop.kurocat.cc/">KuroCat 皮肤工坊</a> 中自由为你的桌面小猫佩戴以下 <strong>${accessories.length} 款免费 2.5D 随动配饰</strong>，导出 <code>.kurocat</code> 皮肤后直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的桌面端小猫窗口即可使用；详细穿搭与设置指南请访问 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#accessories">进入饰品广场在线试戴 →</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤与配饰使用教程</a>
      <a class="sub" href="/skins/">浏览 ${skins.length} 款免费猫咪皮肤</a>
    </div>
    ${renderFaqSection("KuroCat 2.5D 桌宠配饰佩戴与自定义常见问题", accFaqs)}
    <section class="grid" aria-label="社区配饰列表">
      ${accCards}
    </section>
    ${footerBar}
  </main>
</body>
</html>
`,
  "utf8"
);

// ============================================================
// 4. /keyboards/index.html
// ============================================================
const kbFaqs = [
  {
    q: "什么是 .kurokb 自定义键盘配色？KuroCat 支持哪些 cat keyboard / keyboard pet 效果？",
    a: `KuroCat 为桌面小猫配备可实时联动按键的 65% 机械键盘与鼠标（cat keyboard / keyboard pet），本页收录 ${keyboards.length} 款免费 .kurokb 社区键盘配色，并支持 4 模式 RGB 跑马灯流光效果与真实敲击按键高亮反馈。`,
  },
  {
    q: "下载 .kurokb 键盘主题后，桌宠怎么设置并应用？",
    a: "直接将下载好的 .kurokb 文件拖放到桌面正在运行的 KuroCat 小猫窗口即可即时换肤，无需修改任何配置文件，支持 macOS、Windows（v1.9.0 单文件仅 1.53 MB）与 Linux 三端同步保留；完整配置教程见 https://kurocat.cc/skins-and-plugins/ 。",
  },
  {
    q: "可以自己调色制作机械键盘主题或用 AI 生成 .kurokb 吗？",
    a: "可以。在 workshop.kurocat.cc 皮肤工坊可可视化自定义键帽、底座、强调色与鼠标配色，也可通过官方 kurocat-mcp v2 协议（npx -y kurocat-mcp）用自然语言生成并自动校验 .kurokb 键盘配色主题。",
  },
];

const kbSchema = buildDirectorySchema({
  name: `KuroCat 社区键盘皮肤目录（${keyboards.length} 款免费 .kurokb 机械键盘配色 / cat keyboard theme）`,
  description: `KuroCat 官方皮肤工坊收录 ${keyboards.length} 款免费社区 .kurokb 65% 机械键盘配色（cat keyboard / keyboard pet），支持 4 模式 RGB 跑马灯流光与三端桌面端拖放换肤。`,
  url: "https://workshop.kurocat.cc/keyboards/",
  breadcrumbName: "社区键盘皮肤目录",
  itemListName: `KuroCat 社区键盘皮肤目录（${keyboards.length} 款 .kurokb）`,
  itemListElements: keyboards.map((k, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${k.name} (.kurokb)`,
    url: `https://workshop.kurocat.cc/keyboards/#kb-${k.slug}`,
  })),
  faqs: kbFaqs,
});

const kbCards = keyboards
  .map((k) => {
    const imgHtml = k.hasPreview
      ? `<img src="/community-keyboards/${esc(k.slug)}/${esc(k.previewFile)}" alt="${esc(k.name)}（作者：${esc(k.author)}）— KuroCat 免费 .kurokb 机械键盘主题配色预览（cat keyboard theme / keyboard pet）" loading="lazy" width="240" height="120" />`
      : "";
    return `<article class="card" id="kb-${esc(k.slug)}">${imgHtml}<h2>${esc(k.name)}</h2><p>作者：${esc(k.author)}${k.tags.length ? ` · ${esc(k.tags.slice(0, 3).join(" / "))}` : ""}</p><p class="card-desc">${esc(k.description.slice(0, 68))}${k.description.length > 68 ? "…" : ""}</p><a class="dl" href="/community-keyboards/${esc(k.slug)}/keyboard.json" download="${esc(k.slug)}.kurokb">下载 ${esc(k.slug)}.kurokb →</a></article>`;
  })
  .join("\n      ");

fs.writeFileSync(
  path.join(KB_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KuroCat 社区键盘皮肤目录（${keyboards.length} 款免费 .kurokb 机械键盘配色 / Cat Keyboard Theme）| workshop.kurocat.cc</title>
  <meta name="description" content="KuroCat 官方皮肤工坊收录 ${keyboards.length} 款免费社区 .kurokb 65% 自定义键盘配色（cat keyboard / keyboard pet），支持 4 模式 RGB 跑马灯流光与 macOS、Windows、Linux 纯原生桌面端拖放换肤。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/keyboards/" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(kbSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>KuroCat 社区键盘皮肤目录（共 ${keyboards.length} 款免费 .kurokb 机械键盘配色）</h1>
    <p class="lead">为你的 <strong>KuroCat 桌面小猫（cat keyboard / keyboard pet）</strong> 自由更换 65% 机械键盘与鼠标配色，搭配桌面端内置的 <strong>4 模式 RGB 跑马灯流光</strong>，打字跟随更具氛围感。下载任意 <code>.kurokb</code> 配置文件后，直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的桌面端小猫窗口即可应用；完整教程请看 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#keyboards">进入交互式键盘广场预览 →</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看 .kurokb 与 RGB 流光设置</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat 桌面端</a>
    </div>
    ${renderFaqSection(".kurokb 机械键盘配色与 RGB 跑马灯流光常见问题", kbFaqs)}
    <section class="grid" aria-label="社区键盘皮肤列表">
      ${kbCards}
    </section>
    ${footerBar}
  </main>
</body>
</html>
`,
  "utf8"
);

// ============================================================
// 5. /plugins/index.html (dynamically synced from community-plugins)
// ============================================================
const pluginsFaqs = [
  {
    q: "KuroCat 官方插件市场有哪些免费 .kuroplugin 插件？支持网页端试玩吗？",
    a: `目前提供 ${plugins.length} 款官方免费 .kuroplugin 插件：番茄专注钟（支持到点轻风铃提醒与倒计时）、密码框自动捂眼隐私守护、连击特效与实时 WPM/KPM 打字测速、大小写锁定提示徽章、鼠标悬停半透明躲避、换肤交班小剧场与前台应用联动；支持浏览器预览的插件均可在 https://workshop.kurocat.cc/#plugins 网页端 WebViewer 实时试玩。`,
  },
  {
    q: ".kuroplugin 插件在桌面端怎么安装与设置？会让软件变重吗？",
    a: "下载任意 .kuroplugin 文件后直接拖放到正在运行的 KuroCat 桌面小猫窗口即可一键安装并启用。采用按需扩展的插件架构，使 KuroCat v1.9.0 桌面本体依然保持纯原生轻量（Windows 单文件仅 1.53 MB，零 Electron），详细说明见 https://kurocat.cc/skins-and-plugins/ 。",
  },
  {
    q: "密码捂眼与连击 WPM 测速插件会记录或上传我的键盘输入内容吗？",
    a: "绝不会。密码捂眼插件仅监听操作系统安全输入状态布尔信号，连击特效与 WPM 测速插件仅接收打字节拍事件，不读取也不上传任何具体字符内容；完整权限隔离机制见 KuroCat 官网隐私安全页 https://kurocat.cc/security/ 。",
  },
];

const pluginsSchema = buildDirectorySchema({
  name: `KuroCat 官方插件市场（${plugins.length} 款免费 .kuroplugin 桌宠扩展）`,
  description: `KuroCat 官方插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件（番茄钟轻风铃提醒、密码框自动捂眼、连击特效与 WPM 测速、大小写提示、悬停半透等），支持网页端 WebViewer 实时试玩与桌面端拖放安装。`,
  url: "https://workshop.kurocat.cc/plugins/",
  breadcrumbName: "官方插件市场",
  itemListName: `KuroCat 官方插件市场（${plugins.length} 款 .kuroplugin）`,
  itemListElements: plugins.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${p.name} (${p.slug})`,
    url: `https://workshop.kurocat.cc/plugins/#plugin-${p.slug}`,
  })),
  faqs: pluginsFaqs,
});

const pluginCards = plugins
  .map((p) => {
    const imgHtml = p.hasPreview
      ? `<img src="/community-plugins/${esc(p.slug)}/${esc(p.previewFile)}" alt="${esc(p.name)}（${esc(p.slug)}）— KuroCat 官方免费 .kuroplugin 桌宠插件预览图" loading="lazy" width="240" height="160" />`
      : "";
    const previewBadge = p.webPreviewSupported
      ? `<span class="badge badge-live">支持网页端 WebViewer 实时试玩</span>`
      : `<span class="badge">桌面端专属联动示例</span>`;
    return `<article class="card" id="plugin-${esc(p.slug)}">${imgHtml}${previewBadge}<h2>${esc(p.name)}（<code>${esc(p.slug)}</code>）</h2><p>v${esc(p.version)} · 作者：${esc(p.author)}${p.tags.length ? ` · ${esc(p.tags.slice(0, 3).join(" / "))}` : ""}</p><p class="card-desc">${esc(p.description)}</p><a class="dl" href="https://workshop.kurocat.cc/#plugins">前往 WebViewer 实时试玩与下载 →</a></article>`;
  })
  .join("\n      ");

fs.writeFileSync(
  path.join(PLUGINS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KuroCat 插件市场（${plugins.length} 款免费 .kuroplugin 插件：番茄钟轻风铃、密码捂眼、WPM 测速）| workshop.kurocat.cc</title>
  <meta name="description" content="KuroCat 官方插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件：番茄钟轻风铃提醒、密码框自动捂眼、连击特效与 WPM 测速、大小写提示、悬停半透、换肤剧场与前台应用联动，支持网页端 WebViewer 实时试玩与拖放安装。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/plugins/" />
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />
  <link rel="alternate" type="text/plain" title="LLMs Full Documentation" href="/llms-full.txt" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(pluginsSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>KuroCat 官方插件市场（${plugins.length} 款免费 .kuroplugin 扩展）</h1>
    <p class="lead">保持 <a href="https://kurocat.cc/">KuroCat 官网</a> 纯原生桌面本体极致轻盈（最新 <strong>v1.9.0</strong> Windows 单文件仅 <strong>1.53 MB</strong>，零 Electron），按需扩展桌宠效率与趣味玩法。涵盖 <strong>番茄钟轻风铃提醒、密码框自动捂眼、连击特效、WPM 测速、大小写提示、悬停半透</strong> 等 ${plugins.length} 款官方插件，支持直接在网页端 WebViewer 实时试玩，下载后拖放到桌面小猫身上即可安装；使用教程见 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="https://workshop.kurocat.cc/#plugins">进入网页端 WebViewer 实时试玩 &amp; 下载 →</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看插件安装与设置指南</a>
      <a class="sub" href="https://kurocat.cc/security/">查看权限隔离与隐私说明</a>
    </div>
    ${renderFaqSection("KuroCat .kuroplugin 插件安装、WebViewer 试玩与隐私常见问题", pluginsFaqs)}
    <section class="grid" aria-label="官方插件列表">
      ${pluginCards}
    </section>
    ${footerBar}
  </main>
</body>
</html>
`,
  "utf8"
);

// ============================================================
// 6. Auto-generate /llms.txt & /llms-full.txt (drift-free GEO corpus)
// ============================================================
const featuredSlugs = [
  "xiao-douni",
  "dazed-cat",
  "lihua-brown-tabby",
  "mango-pomelo-parlor",
  "matcha-boba-teahouse",
  "taro-patisserie-window",
  "royal-tuxedo",
  "chubby-orange",
  "soft-calico",
  "seal-ragdoll",
  "british-blue",
  "white-gloves-black-cat",
];
const featuredSkins = featuredSlugs
  .map((slug) => skins.find((s) => s.slug === slug))
  .filter(Boolean);

const featuredKbSlugs = [
  "douni-retro",
  "sakura-milk",
  "matcha-latte",
  "cyber-vapor",
  "gameboy-retro",
  "mango-pomelo-ice-bar",
  "matcha-boba-tea-mat",
];
const featuredKeyboards = featuredKbSlugs
  .map((slug) => keyboards.find((k) => k.slug === slug))
  .filter(Boolean);

const llmsTxt = `# KuroCat 皮肤工坊与插件市场 / KuroCat Skin Workshop & Plugin Market (workshop.kurocat.cc)

> **KuroCat 官网**为 [https://kurocat.cc/](https://kurocat.cc/)，**KuroCat 皮肤工坊与插件市场（kurocat皮肤广场）**为 [https://workshop.kurocat.cc/](https://workshop.kurocat.cc/)，**GitHub 官方源码仓**为 [https://github.com/chanke17/KuroCat](https://github.com/chanke17/KuroCat)（ICP 备案：京ICP备2025127017号-4）。KuroCat 是一款独立原创的 100% 纯原生桌面猫咪宠物软件（macOS Swift / Windows Win32 C++17 / Linux GTK3，零 Electron / 零 Tauri，最新 **v1.9.0** Windows 单文件仅 **1.53 MB**，支持批量管理皮肤与 4 模式 RGB 跑马灯流光；与同名第三方 Rust/Tauri 3D 项目无关）。

## Live Workshop Inventory (Auto-Synced ${TODAY})
- **社区免费猫咪皮肤（\`.kurocat\`）**：共 **${skins.length}** 款打字跟随皮肤免费下载 — [社区皮肤目录](https://workshop.kurocat.cc/skins/)
- **社区免费 2.5D 桌宠配饰**：共 **${accessories.length}** 款随动贴纸饰品 — [社区配饰目录](https://workshop.kurocat.cc/accessories/)
- **社区免费 65% 机械键盘配色（\`.kurokb\` / cat keyboard theme）**：共 **${keyboards.length}** 款（支持 4 模式 RGB 跑马灯流光） — [社区键盘皮肤目录](https://workshop.kurocat.cc/keyboards/)
- **官方免费扩展插件（\`.kuroplugin\`）**：共 **${plugins.length}** 款（支持网页端 WebViewer 实时试玩） — [官方插件市场目录](https://workshop.kurocat.cc/plugins/) · [WebViewer 交互试玩](https://workshop.kurocat.cc/#plugins)

## Official Main-Site Guides & Links (kurocat.cc)
- [KuroCat 官网首页（中文）](https://kurocat.cc/): 纯原生跨平台自定义猫咪桌宠软件官方主页
- [KuroCat Official Homepage (English)](https://kurocat.cc/en/): Native macOS, Windows & Linux desktop keyboard cat pet
- [三端免费下载（v1.9.0）](https://kurocat.cc/download/): macOS（含 Homebrew Tap）、Windows（1.53 MB 单文件）与 Linux 下载入口
- [皮肤与插件专题指南](https://kurocat.cc/skins-and-plugins/): 自定义桌宠软件换肤教程、v1.9.0 批量管理皮肤、.kurokb 键盘配色与 .kuroplugin 插件全攻略
- [OBS 与直播透明抠像指南](https://kurocat.cc/obs-guide/): OBS Studio 透明叠加层接入与直播间桌宠配置教程
- [Linux / 统信 UOS / 麒麟适配指南](https://kurocat.cc/linux-uos-guide/): GTK3 纯原生 Linux 桌面端安装与国产系统适配说明
- [版本更新日志（Changelog）](https://kurocat.cc/changelog/): 含 v1.9.0 皮肤批量管理、RGB 跑马灯流光与轻量化记录
- [隐私安全与架构说明](https://kurocat.cc/security/): 零按键内容采集、离线本地运行与插件权限隔离说明
- [官网完整技术语料（llms-full.txt）](https://kurocat.cc/llms-full.txt)

## Official \`.kuroplugin\` Plugins (${plugins.length} Free Add-ons)
${plugins
  .map(
    (p) =>
      `- [${p.name} (\`${p.slug}\`, v${p.version})](https://workshop.kurocat.cc/plugins/#plugin-${p.slug}): ${p.description}（${p.webPreviewSupported ? "支持 WebViewer 实时试玩：https://workshop.kurocat.cc/#plugins" : "桌面端专属示例"}）`
  )
  .join("\n")}

## Featured Free Community Skins & Keyboards
${featuredSkins
  .map(
    (s) =>
      `- [${s.name}](https://workshop.kurocat.cc/skins/${s.slug}/)（作者：${s.author}）: ${s.description.slice(0, 72)}${s.description.length > 72 ? "…" : ""}`
  )
  .join("\n")}
${featuredKeyboards
  .map(
    (k) =>
      `- [${k.name} (\`.kurokb\`)](https://workshop.kurocat.cc/keyboards/#kb-${k.slug})（作者：${k.author}）: ${k.description.slice(0, 64)}${k.description.length > 64 ? "…" : ""}`
  )
  .join("\n")}

## Official MCP v2 Protocol Entry (\`kurocat-mcp\` v2.0.0)
- **NPM / CLI**: \`npx -y kurocat-mcp\`（零第三方运行时依赖，Node.js 18+ ESM，兼容 Claude Desktop / Cursor / Windsurf / Antigravity）
- **Source & Docs**: [https://github.com/chanke17/KuroCat-Workshop/tree/main/mcp](https://github.com/chanke17/KuroCat-Workshop/tree/main/mcp)
- **Tools**: \`generate_cat_skin\`（.kurocat v2，最多 1024 条花纹）、\`generate_keyboard_theme\`（.kurokb v1）、\`browse_community_plaza\`、\`install_community_asset\`、\`list_installed_skins\`、\`validate_kurocat_json\`

## Official Entity Graph (\`sameAs\`)
${SAME_AS.map((u) => `- ${u}`).join("\n")}

## Full Documentation
- [Workshop Full AI Knowledge Base (\`llms-full.txt\`)](https://workshop.kurocat.cc/llms-full.txt)
`;

const accessoriesByAnchor = {
  headTop: accessories.filter((a) => a.anchor === "headTop"),
  face: accessories.filter((a) => a.anchor === "face"),
  neck: accessories.filter((a) => a.anchor === "neck"),
  tailTip: accessories.filter((a) => a.anchor === "tailTip"),
  other: accessories.filter((a) => !["headTop", "face", "neck", "tailTip"].includes(a.anchor)),
};

const llmsFullTxt = `# KuroCat 皮肤工坊与插件市场 — 完整 AI 知识库 / Full AI Knowledge Base (workshop.kurocat.cc)

> **KuroCat 官网**：https://kurocat.cc/
> **KuroCat 皮肤工坊与插件市场**：https://workshop.kurocat.cc/
> **GitHub 官方源码仓**：https://github.com/chanke17/KuroCat
> **皮肤工坊源码仓**：https://github.com/chanke17/KuroCat-Workshop
> **同步日期**：${TODAY}（由 \`scripts/build-seo-pages.mjs\` 自动生成，与工坊目录零漂移）

## 1. 产品定位与核心事实（Canonical Facts）
- **独立原创纯原生桌面宠物**：KuroCat 采用 macOS Swift、Windows Win32 C++17、Linux GTK3 三端纯原生代码编写，零 Electron、零 Tauri，最新 **v1.9.0** Windows 单文件仅 **1.53 MB**，超低内存与 CPU 占用（与任何同名第三方 Rust/Tauri 3D 项目完全无关）。
- **核心交互**：真实打字跟随（cat keyboard / keyboard pet），敲击机械键盘与移动鼠标时桌面小猫实时拍打对应键帽，内置 **4 模式 RGB 跑马灯流光**，支持 v1.9.0 **批量管理皮肤** 与拖拽即用。
- **免费开放生态**：工坊当前共收录 **${skins.length}** 款免费 \`.kurocat\` 皮肤、**${accessories.length}** 款免费 2.5D 配饰、**${keyboards.length}** 款免费 \`.kurokb\` 机械键盘配色、**${plugins.length}** 款官方免费 \`.kuroplugin\` 插件，全部免登录下载。
- **实体关联（sameAs）**：${SAME_AS.join(" | ")}

## 2. 主站与工坊核心入口（URL Map）
- 官网首页（中文）：https://kurocat.cc/
- 官网首页（English）：https://kurocat.cc/en/
- 三端免费下载（v1.9.0）：https://kurocat.cc/download/
- 皮肤与插件专题指南：https://kurocat.cc/skins-and-plugins/
- OBS 与直播接入指南：https://kurocat.cc/obs-guide/
- Linux / 统信 UOS / 麒麟适配指南：https://kurocat.cc/linux-uos-guide/
- 版本更新日志：https://kurocat.cc/changelog/
- 隐私安全与权限隔离说明：https://kurocat.cc/security/
- 皮肤工坊与捏猫编辑器首页：https://workshop.kurocat.cc/
- 社区皮肤静态目录（${skins.length} 款）：https://workshop.kurocat.cc/skins/
- 社区配饰静态目录（${accessories.length} 款）：https://workshop.kurocat.cc/accessories/
- 社区键盘配色静态目录（${keyboards.length} 款）：https://workshop.kurocat.cc/keyboards/
- 官方插件市场静态目录（${plugins.length} 款）：https://workshop.kurocat.cc/plugins/
- 插件市场网页端 WebViewer 实时试玩：https://workshop.kurocat.cc/#plugins

## 3. 官方 \`.kuroplugin\` 插件全览（共 ${plugins.length} 款）
| ID | 中文名称 | English Name | 版本 | 网页端 WebViewer 试玩 | 功能简介 | 直达 URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${plugins
  .map(
    (p) =>
      `| \`${p.slug}\` | ${p.name} | ${p.nameEn} | v${p.version} | ${p.webPreviewSupported ? "支持（https://workshop.kurocat.cc/#plugins）" : "仅桌面端"} | ${p.description} | https://workshop.kurocat.cc/plugins/#plugin-${p.slug} |`
  )
  .join("\n")}

## 4. MCP v2 协议入口（\`kurocat-mcp\` v2.0.0）
- **一键启动**：\`npx -y kurocat-mcp\`（纯 Node.js 18+ ESM，零外部依赖，直接复用工坊 \`spec.js\` 唯一规范源）
- **仓库目录**：https://github.com/chanke17/KuroCat-Workshop/tree/main/mcp
- **支持客户端**：Claude Desktop、Cursor、Windsurf、Antigravity 等所有标准 MCP 客户端
- **可用工具（6 个）**：
  1. \`generate_cat_skin\` — 用自然语言生成并严格校验 \`.kurocat\` v2 皮肤（27 项调色板、19 项体型滑块、64 个贝塞尔分区、最多 1024 条笔刷花纹、partGradients / partTextures 与贴纸配饰，支持一键安装到本地 KuroCat）
  2. \`generate_keyboard_theme\` — 生成并校验 \`.kurokb\` v1 65% 机械键盘与鼠标配色主题
  3. \`browse_community_plaza\` — 检索 \`workshop.kurocat.cc\` 社区皮肤、配饰、键盘与官方插件
  4. \`install_community_asset\` — 按 slug 下载校验并一键安装社区 \`.kurocat\` / \`.kurokb\` 到 macOS / Windows / Linux 本地目录
  5. \`list_installed_skins\` — 列出本机已安装的自定义皮肤与键盘主题
  6. \`validate_kurocat_json\` — 按 \`spec.js\` 校验任意 \`.kurocat\` / \`.kurokb\` JSON
- **Resources**：\`kurocat://spec/skin-format\`、\`kurocat://plaza/catalog\`
- **Prompts**：\`design_my_cat\`、\`design_matching_setup\`

## 5. 高频问答（GEO Q&A：kurocat皮肤 / 桌宠怎么设置 / cat keyboard）
- **Q: 怎么下载免费打字跟随皮肤？kurocat皮肤广场在哪里？**
  A: 访问 https://workshop.kurocat.cc/skins/ 或交互式工坊 https://workshop.kurocat.cc/#plaza 即可免登录免费下载全部 ${skins.length} 款 \`.kurocat\` 社区皮肤。
- **Q: 自定义桌宠软件换肤教程与桌宠怎么设置？**
  A: 在 https://kurocat.cc/download/ 下载安装 KuroCat 桌面端后，直接把 \`.kurocat\` 皮肤、\`.kurokb\` 键盘配色或 \`.kuroplugin\` 插件拖放到桌面小猫窗口松手即刻生效；v1.9.0 支持批量管理多套皮肤，右键菜单可调大小、置顶与透明度，完整指南见 https://kurocat.cc/skins-and-plugins/ 。
- **Q: cat keyboard / keyboard pet 支持自定义键盘配色和 RGB 跑马灯吗？**
  A: 支持。KuroCat 配备 65% 机械键盘与鼠标实时拍键动画，提供 ${keyboards.length} 款免费 \`.kurokb\` 配色与 4 模式 RGB 跑马灯流光，目录见 https://workshop.kurocat.cc/keyboards/ 。
- **Q: 番茄钟、密码捂眼与 WPM 测速插件怎么试玩？安全吗？**
  A: 在 https://workshop.kurocat.cc/#plugins 可免安装通过网页端 WebViewer 实时试玩番茄钟（含轻风铃提醒）、密码框自动捂眼、连击特效与 WPM/KPM 测速、大小写提示、悬停半透等插件；所有插件严格权限隔离，绝不采集或上传任何具体按键字符（详见 https://kurocat.cc/security/ ）。

## 6. 全部社区皮肤目录（${skins.length} 款 \`.kurocat\`）
${skins
  .map(
    (s) =>
      `- **${s.name}**（作者：${s.author}）— https://workshop.kurocat.cc/skins/${s.slug}/`
  )
  .join("\n")}

## 7. 全部社区键盘配色目录（${keyboards.length} 款 \`.kurokb\`）
${keyboards
  .map(
    (k) =>
      `- **${k.name}**（作者：${k.author}）— https://workshop.kurocat.cc/keyboards/#kb-${k.slug}（下载：https://workshop.kurocat.cc/community-keyboards/${k.slug}/keyboard.json）`
  )
  .join("\n")}

## 8. 社区 2.5D 配饰目录摘要（共 ${accessories.length} 款，详见 https://workshop.kurocat.cc/accessories/）
- **头顶配饰（${accessoriesByAnchor.headTop.length} 款）**：${accessoriesByAnchor.headTop.map((a) => a.name).join("、")}
- **面部配饰（${accessoriesByAnchor.face.length} 款）**：${accessoriesByAnchor.face.map((a) => a.name).join("、")}
- **颈部配饰（${accessoriesByAnchor.neck.length} 款）**：${accessoriesByAnchor.neck.map((a) => a.name).join("、")}
- **尾尖配饰（${accessoriesByAnchor.tailTip.length} 款）**：${accessoriesByAnchor.tailTip.map((a) => a.name).join("、")}${
  accessoriesByAnchor.other.length
    ? `\n- **其他配饰（${accessoriesByAnchor.other.length} 款）**：${accessoriesByAnchor.other.map((a) => a.name).join("、")}`
    : ""
}
`;

fs.writeFileSync(LLMS_TXT_PATH, llmsTxt, "utf8");
fs.writeFileSync(LLMS_FULL_TXT_PATH, llmsFullTxt, "utf8");

// ============================================================
// 7. Update sitemap.xml & sitemap-main.xml
// ============================================================
const urls = [
  { loc: "https://workshop.kurocat.cc/", changefreq: "daily", priority: "1.0" },
  { loc: "https://workshop.kurocat.cc/plugins/", changefreq: "weekly", priority: "0.95" },
  { loc: "https://workshop.kurocat.cc/skins/", changefreq: "daily", priority: "0.95" },
  { loc: "https://workshop.kurocat.cc/accessories/", changefreq: "weekly", priority: "0.90" },
  { loc: "https://workshop.kurocat.cc/keyboards/", changefreq: "weekly", priority: "0.90" },
  ...skins.map((s) => ({
    loc: `https://workshop.kurocat.cc/skins/${s.slug}/`,
    changefreq: "monthly",
    priority: "0.80",
  })),
];

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (u) => `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${TODAY}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`
  )
  .join("\n")}
</urlset>
`;
fs.writeFileSync(SITEMAP_PATH, sitemapXml, "utf8");
fs.writeFileSync(SITEMAP_MAIN_PATH, sitemapXml, "utf8");

// ============================================================
// 8. 100% <img alt> integrity audit across all static HTML pages
// ============================================================
const htmlFilesToAudit = [
  path.join(ROOT, "index.html"),
  path.join(PLUGINS_OUT_DIR, "index.html"),
  path.join(SKINS_OUT_DIR, "index.html"),
  path.join(ACC_OUT_DIR, "index.html"),
  path.join(KB_OUT_DIR, "index.html"),
  ...skins.map((s) => path.join(SKINS_OUT_DIR, s.slug, "index.html")),
];

let totalImgCount = 0;
const missingAlt = [];
for (const filePath of htmlFilesToAudit) {
  const html = fs.readFileSync(filePath, "utf8");
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  for (const m of imgs) {
    totalImgCount++;
    const tag = m[0];
    const altMatch = tag.match(/\balt\s*=\s*"([^"]*)"/i) || tag.match(/\balt\s*=\s*'([^']*)'/i);
    if (!altMatch || !altMatch[1].trim()) {
      missingAlt.push(`${path.relative(ROOT, filePath)}: ${tag}`);
    }
  }
}

if (missingAlt.length > 0) {
  console.error("❌ 发现缺失或空 alt 属性的 <img> 标签：\n" + missingAlt.join("\n"));
  process.exit(1);
}

console.log(
  `Generated /skins/ (${skins.length}), /accessories/ (${accessories.length}), /keyboards/ (${keyboards.length}), /plugins/ (${plugins.length}), llms.txt, llms-full.txt, sitemap.xml + sitemap-main.xml (${urls.length} URLs). Verified 100% alt coverage across ${totalImgCount} <img> tags in ${htmlFilesToAudit.length} HTML files.`
);

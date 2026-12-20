#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";

const ROOT = process.cwd();
const COMMUNITY_DIR = path.join(ROOT, "community");
const ACC_DIR = path.join(ROOT, "community-accessories");
const KB_DIR = path.join(ROOT, "community-keyboards");
const PLUGINS_DIR = path.join(ROOT, "community-plugins");
const SKINS_OUT_DIR = path.join(ROOT, "skins");
const COLLECTIONS_OUT_DIR = path.join(ROOT, "collections");
const ACC_OUT_DIR = path.join(ROOT, "accessories");
const KB_OUT_DIR = path.join(ROOT, "keyboards");
const PLUGINS_OUT_DIR = path.join(ROOT, "plugins");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const SITEMAP_MAIN_PATH = path.join(ROOT, "sitemap-main.xml");
const LLMS_TXT_PATH = path.join(ROOT, "llms.txt");
const LLMS_FULL_TXT_PATH = path.join(ROOT, "llms-full.txt");
const TODAY = new Date().toISOString().slice(0, 10);

const LATEST_VERSION = "1.9.1";
const LATEST_VERSION_LABEL = `v${LATEST_VERSION}`;
const LATEST_VERSION_HIGHLIGHT =
  "macOS 修复自定义皮肤爪尖遮罩裁剪并兼容工坊导出的圆头胶囊安全裁剪，Windows 纯原生单文件约 1.53 MB（零 Electron / 零 Tauri）";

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

// ============================================================
// 6 Popular Cat Breed & Style Collections (100% real community skins)
// ============================================================
const headTextOf = (s) => `${s.slug} ${s.name} ${s.tags.join(" ")}`.toLowerCase();
const fullTextOf = (s) => `${s.slug} ${s.name} ${s.tags.join(" ")} ${s.description}`.toLowerCase();

const SKIN_COLLECTION_DEFS = [
  {
    slug: "british-shorthair",
    shortTitle: "英短 · 银渐层 · 金渐层 · 蓝猫",
    cardDesc: "圆脸胖橘外最受欢迎的英短家族：银渐层、金渐层、蓝金渐层、英短蓝猫与蓝白英短免费 .kurocat 皮肤。",
    h1: "英短 · 银渐层 · 金渐层 · 蓝猫桌宠皮肤合集",
    titleTpl: (n) => `英短银渐层与蓝猫桌宠皮肤合集（${n} 款免费 .kurocat 下载）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊精选 ${n} 款免费英短桌宠皮肤：涵盖银渐层、金渐层、蓝金渐层、圆脸英短蓝猫、蓝白英短与折耳蓝猫 .kurocat 作品，支持 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）一键拖放换装。`,
    keywords: "银渐层桌宠,英短蓝猫桌宠,金渐层桌宠皮肤,蓝白英短桌宠,KuroCat英短皮肤,.kurocat免费下载",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款英短系猫咪桌宠皮肤</strong>，涵盖人气超高的<strong>银渐层（含邪恶银渐层英短小胖猫）、金渐层、蓝金渐层、圆脸英短蓝猫与蓝白英短</strong>。下载 <code>.kurocat</code> 皮肤后直接拖入来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 纯原生桌面端（${LATEST_VERSION_HIGHLIGHT}）即可实时敲击键盘；macOS 权限与设置见 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>，换肤与批量管理教程见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      return (
        /(英短|银渐层|金渐层|蓝金渐层|蓝猫|蓝白|蓝折耳|british|silver-shaded|golden-shaded)/.test(h) &&
        !/海盐浪花/.test(h)
      );
    },
    faqs: (n) => [
      {
        q: "哪里可以免费下载银渐层、金渐层和英短蓝猫打字桌宠皮肤？",
        a: `在 KuroCat 皮肤工坊本合集页即可免费免登录下载全部 ${n} 款社区原创英短系 .kurocat 皮肤（含银渐层、邪恶银渐层英短小胖猫、金渐层、蓝白英短与圆脸蓝猫），支持在线 2.5D 试玩与二次配色微调。`,
      },
      {
        q: "macOS 上换装英短皮肤时爪尖遮罩会不会错位？",
        a: `KuroCat ${LATEST_VERSION_LABEL} 已专门修复 macOS 自定义皮肤的爪尖遮罩裁剪，并完整兼容工坊导出的圆头胶囊四肢安全裁剪；拖放 .kurocat 文件到桌面小猫窗口即可平滑生效，完整配置步骤见 https://kurocat.cc/macos-guide/ 。`,
      },
      {
        q: "可以把自己家的银渐层或金渐层猫咪做成专属桌宠吗？",
        a: "可以。打开 https://workshop.kurocat.cc/ 上传自家猫咪照片即可自动提取渐变底毛与瞳色，也可使用 kurocat-mcp v2 协议通过自然语言生成 .kurocat 皮肤并在 KuroCat 桌面端批量管理切换。",
      },
    ],
  },
  {
    slug: "siamese-ragdoll",
    shortTitle: "暹罗猫 · 布偶猫 · 重点色",
    cardDesc: "挖煤工蓝重点/红重点暹罗猫、海双与蓝双布偶猫、雪鞋重点色桌宠皮肤合集，自带仙气蓝瞳。",
    h1: "暹罗猫 · 布偶猫 · 重点色桌宠皮肤合集",
    titleTpl: (n) => `暹罗猫与布偶猫桌宠皮肤合集（${n} 款免费重点色 .kurocat 下载）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊精选 ${n} 款免费暹罗猫、布偶猫与重点色桌宠皮肤（蓝重点暹罗、红重点暹罗、海双/蓝双/山猫纹布偶猫），适配 KuroCat ${LATEST_VERSION_LABEL} 纯原生三端桌面端拖放即用。`,
    keywords: "暹罗猫桌宠,布偶猫桌宠,重点色桌宠皮肤,蓝双布偶猫,海双布偶猫,挖煤猫桌宠,KuroCat皮肤",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款暹罗猫、布偶猫与重点色桌宠皮肤</strong>，包含<strong>蓝重点暹罗、红重点暹罗、挖煤工糊猫、海双布偶、蓝山双布偶与雪鞋重点色</strong>等经典花色。全部皮肤免费下载，拖放至来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 原生桌面端即可实时拍键伴学办公；Mac 用户可参考 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>，多皮肤批量切换详见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      return /(暹罗|布偶|重点色|挖煤|雪鞋猫|蓝双|海双|蓝山双|ragdoll|siamese|snowshoe)/.test(h);
    },
    faqs: (n) => [
      {
        q: "KuroCat 有哪些免费的暹罗猫和布偶猫桌宠皮肤？",
        a: `当前共收录 ${n} 款社区免费重点色系 .kurocat 皮肤，覆盖蓝重点暹罗、红重点暹罗、海双布偶、蓝山双布偶、重点色手套布偶与雪鞋猫，全部免登录直接下载并支持工坊在线试玩。`,
      },
      {
        q: "布偶猫和暹罗猫皮肤在 Windows / macOS 上占内存吗？",
        a: `KuroCat 为 100% 纯原生三端架构（macOS Swift / Windows Win32 C++17 / Linux GTK3，零 Electron），${LATEST_VERSION_LABEL} Windows 单文件仅约 1.53 MB，并修复了 macOS 爪尖遮罩裁剪，长时间后台挂机几乎零感知。`,
      },
      {
        q: "下载多款布偶和暹罗皮肤后怎么快速切换？",
        a: `KuroCat ${LATEST_VERSION_LABEL} 内置皮肤批量管理功能，将喜欢的 .kurocat 文件直接拖入小猫窗口收藏后，随时在右键菜单或皮肤管理面板一键换装，详细图文见 https://kurocat.cc/skins-and-plugins/ 。`,
      },
    ],
  },
  {
    slug: "black-tuxedo",
    shortTitle: "小黑猫 · 奶牛猫 · 炫彩赛博黑猫",
    cardDesc: "经典纯黑玄猫、绅士燕尾服奶牛猫、白手套小黑猫与最新「黑色炫彩小猫」赛博发光风合集。",
    h1: "小黑猫 · 奶牛猫 · 炫彩赛博黑猫桌宠皮肤合集",
    titleTpl: (n) => `黑猫与奶牛猫桌宠皮肤合集（${n} 款免费玄猫/赛博黑猫 .kurocat）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊收录 ${n} 款免费小黑猫、燕尾服奶牛猫、白手套黑猫与赛博炫彩黑猫（black-colorful-cyber-cat）桌宠皮肤，支持 KuroCat ${LATEST_VERSION_LABEL} 纯原生桌面端与 RGB 键盘流光联动。`,
    keywords: "黑猫桌宠,奶牛猫桌宠,燕尾服猫皮肤,小黑猫打字桌宠,赛博黑猫皮肤,黑色炫彩小猫,KuroCat",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款小黑猫、奶牛猫与炫彩赛博黑猫桌宠皮肤</strong>，涵盖经典纯黑玄猫、皇家墨镜奶牛猫、燕尾服白手套猫以及最新投稿的<strong>「黑色炫彩小猫」（赛博发光胡须与渐变耳）</strong>。搭配来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 原生桌面端与 4 模式 RGB 跑马灯流光氛围拉满；安装与 macOS 设置见 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> 与 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      return (
        /(黑猫|黑貓|小黑猫|小黑喵|玄猫|奶牛猫|燕尾服|白手套|黑白德文|罗小黑|炫彩小猫|赛博|black-cat|tuxedo|cowcat|cow-cat|moo-cat|black-colorful)/.test(
          h
        ) &&
        !/小暹罗/.test(h) &&
        !/黑柴/.test(h)
      );
    },
    faqs: (n) => [
      {
        q: "最新投稿的「黑色炫彩小猫」和其他小黑猫/奶牛猫皮肤怎么安装？",
        a: `本合集收录全部 ${n} 款黑猫与奶牛猫 .kurocat 皮肤（含最新「黑色炫彩小猫」与多款燕尾服奶牛猫），下载后直接把 .kurocat 文件拖放到正在运行的 KuroCat ${LATEST_VERSION_LABEL} 桌宠窗口松手即可换装。`,
      },
      {
        q: "黑猫与赛博风格皮肤推荐搭配什么键盘配色和插件？",
        a: "推荐在 https://workshop.kurocat.cc/keyboards/ 搭配「赛博电青」等深色 .kurokb 机械键盘配色并开启 4 模式 RGB 跑马灯流光，再叠加「连击特效 + WPM 测速」与「密码框自动捂眼」官方 .kuroplugin 插件。",
      },
      {
        q: "工坊新导出的赛博黑猫等带四肢渐变贴图的皮肤在 macOS 上兼容吗？",
        a: `完全兼容。KuroCat ${LATEST_VERSION_LABEL} 已同步升级工坊导出的圆头胶囊四肢安全裁剪与 macOS 爪尖遮罩修复，确保渐变肢体与闪电花纹边缘干净无锯齿，详见 https://kurocat.cc/macos-guide/ 。`,
      },
    ],
  },
  {
    slug: "orange-calico",
    shortTitle: "橘猫 · 三花猫 · 玳瑁",
    cardDesc: "十个橘猫九个胖！圆滚滚大胖橘、橘白猫、软萌三花猫、彩狸与玳瑁德文等治愈系田园猫合集。",
    h1: "橘猫 · 三花猫 · 玳瑁桌宠皮肤合集",
    titleTpl: (n) => `三花橘猫与玳瑁桌宠皮肤合集（${n} 款免费胖橘/橘白 .kurocat）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊汇总 ${n} 款免费橘猫、胖橘白、软萌三花猫、彩狸与玳瑁桌宠皮肤，支持自由二创花斑并在 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）一键拖放换装。`,
    keywords: "橘猫桌宠,三花猫桌宠,胖橘桌宠皮肤,橘白猫皮肤,玳瑁猫桌宠,KuroCat三花橘猫",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款橘猫、橘白猫、三花猫与玳瑁桌宠皮肤</strong>，包括官方贝塞尔曲线分区示例「胖橘白」、多款真猫还原的橘白大肥咪、不对称软萌三花猫、彩狸以及玳瑁德文。下载 <code>.kurocat</code> 后直接拖入来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 桌面端即可生效；更多换肤与批量管理方法见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      return (
        /(橘猫|橘貓|橘白|胖橘|三花|玳瑁|彩狸|加菲|tortie|calico|orange-cat|orange-white|chubby-orange)/.test(h) &&
        !/柴犬/.test(h)
      );
    },
    faqs: (n) => [
      {
        q: "可以免费下载胖橘和三花猫皮肤并在工坊里改成自家花斑吗？",
        a: `可以。本页收录的 ${n} 款橘猫、橘白与三花/玳瑁皮肤不仅支持直接下载 .kurocat 拖放使用，还可点击「在工坊广场实时预览」进入 2.5D 编辑器二次修改斑块位置、胖瘦体型滑块与耳尖颜色。`,
      },
      {
        q: "KuroCat 桌面端支持在 OBS 直播间叠加橘猫/三花打字桌宠吗？",
        a: "支持。KuroCat 原生支持透明背景窗口与固定尺寸缩放，OBS 窗口采集即可无绿幕透明叠加在直播画面角落，详细步骤见 https://kurocat.cc/obs-guide/ 。",
      },
      {
        q: "Windows 和 macOS 下载的橘猫 .kurocat 皮肤文件通用吗？",
        a: `100% 三端通用。同一份 .kurocat 文件可在 macOS（v${LATEST_VERSION} 修复爪尖遮罩裁剪）、Windows（v${LATEST_VERSION} 单文件约 1.53 MB）与 Linux（GTK3）无缝导入并永久保留。`,
      },
    ],
  },
  {
    slug: "collab-creative",
    shortTitle: "游戏动漫 · 小豆泥 · 艾露猫 · 柴犬二创",
    cardDesc: "彩蛋限定小豆泥、怪猎呆猫艾露猫、微笑黑柴/哈士奇/柯基等小狗彩蛋，以及人气游戏动漫与赛博二创皮肤。",
    h1: "游戏动漫与人气二创桌宠皮肤合集（小豆泥 / 怪猎艾露猫 / 柴犬狗勾 / 赛博创意）",
    titleTpl: (n) => `小豆泥、怪猎艾露猫与游戏动漫二创桌宠皮肤合集（${n} 款免费 .kurocat）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊收录 ${n} 款免费人气联名与社区创意二创桌宠皮肤：包含彩蛋限定小豆泥、怪物猎人艾露猫、柴犬/哈士奇/柯基狗勾、柯南/小樱/Minecraft/崩铁原神二创与赛博炫彩风格，支持 KuroCat ${LATEST_VERSION_LABEL} 即拖即玩。`,
    keywords: "小豆泥桌宠,怪猎艾露猫桌宠,柴犬桌宠皮肤,游戏动漫桌宠,二次元猫猫皮肤,KuroCat彩蛋限定",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款游戏动漫与创意二创桌宠皮肤</strong>，涵盖专属动作彩蛋<strong>小豆泥</strong>、专属原画渲染<strong>怪猎呆猫（艾露猫）与《怪物猎人：旅人》福丸/伊卡鲁</strong>、<strong>微笑黑柴 / 哈士奇 / 柯基 / 比格瞳</strong>等跨物种小狗彩蛋，以及多款动漫、游戏与赛博科技二创佳作。所有皮肤免费下载，拖放至来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 纯原生桌面端即可立即畅玩；安装与跨平台教程见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      const f = fullTextOf(s);
      return (
        /(小豆泥|怪猎|怪物猎人|艾露猫|彩蛋限定|柴犬|黑柴|哈士奇|柯基|比格犬|小狗|侏儒兔|小熊猫|奶蛙|柯南|叮铛|doraemon|皮卡丘|苦力怕|minecraft|末影人|崩铁|原神|明日方舟|生化危机|鸣潮|mujica|丰川祥子|猫咪老师|大耳朵图图|汤姆猫|月亮伊布|魔法少女|小樱|洛基|loki|万圣|吸血鬼|大喵|拉普兰德|星际大使|虚拟主播|\bcod\b|keegan|昆虫学者|gemini|哈基米|赛博|多巴胺)/.test(
          h
        ) || /(光与夜之恋|夏目友人帐)/.test(f)
      );
    },
    faqs: (n) => [
      {
        q: "小豆泥、怪猎呆猫（艾露猫）等专属渲染皮肤需要付费解锁吗？",
        a: `完全免费。本合集全部 ${n} 款游戏动漫二创与专属渲染/彩蛋限定皮肤（含小豆泥、怪猎艾露猫、大喵、柴犬黑柴与多款游戏角色猫塑）均由社区与官方免费开源分享，免登录直接下载 .kurocat 即可使用。`,
      },
      {
        q: "想在桌面养柴犬、哈士奇、柯基或兔子也可以用 KuroCat 吗？",
        a: "可以！社区创作者利用 KuroCat 皮肤工坊的多图层透明像素绘制与自由画笔功能，创作了微笑黑柴、呆萌小哈士奇、黑头三色柯基、比格瞳与手绘侏儒兔等趣味跨物种皮肤，同样实时跟随打字与鼠标动作。",
      },
      {
        q: "如何用 AI（MCP）或手绘图投稿自己的游戏动漫二创皮肤？",
        a: `可以在 https://workshop.kurocat.cc/ 使用「手绘/板绘猫图」模式或像素图层工具绘制，也可以通过 npx -y kurocat-mcp v2 协议让 AI 辅助生成 .kurocat v2 皮肤，通过 GitHub PR 零冲突投稿至社区广场，详见 https://kurocat.cc/skins-and-plugins/ 。`,
      },
    ],
  },
  {
    slug: "white-fairy",
    shortTitle: "白猫 · 异瞳 · 仙女奶油猫",
    cardDesc: "纯白异瞳仙女猫、云端天使、花嫁白纱、草莓奶油、芋泥法式烘焙橱窗与治愈系浅色白猫皮肤合集。",
    h1: "白猫 · 波斯 · 异瞳仙女猫桌宠皮肤合集",
    titleTpl: (n) => `白猫与异瞳仙女猫桌宠皮肤合集（${n} 款免费纯白/奶油系 .kurocat）| KuroCat 皮肤工坊`,
    descTpl: (n) =>
      `KuroCat 皮肤工坊精选 ${n} 款免费白猫、异瞳白猫、云端天使、花嫁白纱与草莓奶油系仙女桌宠皮肤，浅色清新桌面绝配，支持 KuroCat ${LATEST_VERSION_LABEL} 三端原生桌面端拖放换装。`,
    keywords: "白猫桌宠,异瞳白猫桌宠,仙女猫皮肤,波斯白猫桌宠,花嫁白猫皮肤,浅色桌宠皮肤,KuroCat",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款白猫、异瞳白猫与浅色仙女系桌宠皮肤</strong>，包括左蓝右金的<strong>异瞳白猫玫瑰、花菜最可爱、白色异瞳咪 DD、云端天使、花嫁白纱、草莓奶油猫与芋泥法式烘焙橱窗</strong>，自带精致 2.5D 随动贴纸配饰。下载 <code>.kurocat</code> 拖入来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 原生桌面端即可呈现清新治愈桌面；macOS 与换肤指南详见 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> 与 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>。`,
    match: (s) => {
      const h = headTextOf(s);
      return (
        /(白猫|白色异瞳|异瞳白猫|纯白|花菜|大白猫|花嫁|云端天使|草莓奶油|芋泥|法式烘焙|白狐|波斯|仙女|white-cat|white-gown|white-heterochromia|angel-cloud|pink-xiaomi|pink小咪|da-miao|damiao)/.test(
          h
        ) && !/(橘白|三花|w猫猫)/.test(h)
      );
    },
    faqs: (n) => [
      {
        q: "KuroCat 皮肤广场有哪些异瞳白猫和仙女风格桌宠皮肤？",
        a: `当前共收录 ${n} 款白猫与浅色仙女系 .kurocat 皮肤，包含异瞳白猫玫瑰、花菜最可爱、白色异瞳咪 DD、云端天使、花嫁白纱、草莓奶油猫与芋泥法式烘焙橱窗，全部免费下载并可自由拆卸或加装 2.5D 贴纸配饰。`,
      },
      {
        q: "白猫与浅色仙女系皮肤适合搭配哪些键盘配色？",
        a: "推荐搭配 https://workshop.kurocat.cc/keyboards/ 里的「樱花奶盖」「抹茶拿铁」「奶油芋泥」等浅色 .kurokb 机械键盘配色，并可叠加「番茄专注钟」与「鼠标悬停半透」官方插件。",
      },
      {
        q: "这些自带头纱、花冠和星杖配饰的仙女猫皮肤导入麻烦吗？",
        a: `完全不麻烦。所有 2.5D 随动配饰均完整内嵌在单个 .kurocat 文件中，直接拖放到 KuroCat ${LATEST_VERSION_LABEL} 桌面小猫窗口即可一次生效；如需进一步微调配饰大小或位置，也可在工坊重新载入编辑，教程见 https://kurocat.cc/skins-and-plugins/ 。`,
      },
    ],
  },
];

const skinCollections = SKIN_COLLECTION_DEFS.map((def) => {
  const matched = skins.filter(def.match);
  return {
    ...def,
    skins: matched,
    url: `https://workshop.kurocat.cc/collections/${def.slug}/`,
  };
});

// Map skin slug -> collections it belongs to (for detail page bi-directional links)
const skinToCollections = new Map();
for (const c of skinCollections) {
  for (const s of c.skins) {
    if (!skinToCollections.has(s.slug)) skinToCollections.set(s.slug, []);
    skinToCollections.get(s.slug).push(c);
  }
}

fs.mkdirSync(SKINS_OUT_DIR, { recursive: true });
fs.mkdirSync(COLLECTIONS_OUT_DIR, { recursive: true });
fs.mkdirSync(ACC_OUT_DIR, { recursive: true });
fs.mkdirSync(KB_OUT_DIR, { recursive: true });
fs.mkdirSync(PLUGINS_OUT_DIR, { recursive: true });

const navBar = `<nav aria-label="站点导航" style="font-size:14px;margin-bottom:18px;line-height:1.8;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="/">皮肤工坊首页</a> · <a href="/skins/">社区皮肤 (${skins.length})</a> · <a href="/collections/">热门合集 (${skinCollections.length})</a> · <a href="/accessories/">配饰目录 (${accessories.length})</a> · <a href="/keyboards/">键盘皮肤 (${keyboards.length})</a> · <a href="/plugins/">插件市场 (${plugins.length})</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件指南</a> · <a href="https://kurocat.cc/macos-guide/">macOS 指南</a> · <a href="https://kurocat.cc/download/">下载 KuroCat 桌面端</a></nav>`;

const footerBar = `<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e7dfd5;font-size:13px;color:#6e655f;line-height:1.8;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="https://kurocat.cc/en/">KuroCat Official Website</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> · <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> · <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} 桌面端</a> · <a href="https://kurocat.cc/obs-guide/">OBS 直播指南</a> · <a href="https://kurocat.cc/security/">隐私安全</a> · <a href="/collections/">热门猫咪品种合集</a> · <a href="/">皮肤工坊首页</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://github.com/chanke17/KuroCat" rel="noopener">GitHub</a> · <a href="https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE" rel="noopener">MITNC-1.0 License</a></footer>`;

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
    .collection-strip { background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 18px 20px; margin: 20px 0 24px; }
    .collection-strip h2 { font-size: 18px; margin: 0 0 12px; }
    .collection-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(260px, 1fr)); gap: 12px; }
    .collection-card { display: block; background: #fbf8f3; border: 1px solid #e7dfd5; border-radius: 12px; padding: 14px 16px; text-decoration: none; transition: border-color 0.15s ease; }
    .collection-card:hover { border-color: #2b2623; }
    .collection-card-head { display: flex; justify-content: space-between; align-items: baseline; gap: 8px; margin-bottom: 6px; }
    .collection-card h3 { font-size: 15px; margin: 0; color: #2b2623; }
    .collection-card p { margin: 0; font-size: 13px; color: #5c544e; line-height: 1.5; }
    .pill-row { display: flex; flex-wrap: wrap; gap: 8px; margin: 14px 0 20px; }
    .pill { display: inline-block; font-size: 13px; padding: 6px 12px; border-radius: 999px; background: #f3ede4; color: #2b2623; text-decoration: none; font-weight: 500; border: 1px solid #e7dfd5; }
    .pill:hover { border-color: #2b2623; }
    .pill-active { background: #2b2623; color: #fff; border-color: #2b2623; }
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
    .badge { display: inline-block; font-size: 11.5px; padding: 2px 8px; border-radius: 999px; background: #f3ede4; color: #524a44; margin-bottom: 6px; white-space: nowrap; }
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

function buildDirectorySchema({
  name,
  description,
  url,
  breadcrumbItems,
  breadcrumbName,
  itemListName,
  itemListElements,
  faqs,
  keywords,
}) {
  const crumbs = breadcrumbItems || [
    { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
    { "@type": "ListItem", position: 2, name: "KuroCat 皮肤工坊", item: "https://workshop.kurocat.cc/" },
    { "@type": "ListItem", position: 3, name: breadcrumbName, item: url },
  ];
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
        ...(keywords ? { keywords } : {}),
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website" },
        about: {
          "@type": "SoftwareApplication",
          name: "KuroCat",
          url: "https://kurocat.cc/",
          applicationCategory: "DesktopEnhancementApplication",
          operatingSystem: "macOS, Windows, Linux",
          softwareVersion: LATEST_VERSION,
          offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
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
        itemListElement: crumbs,
      },
    ],
  };
}

function renderSkinCard(s) {
  return `<article class="card" style="text-align:center;">${
    s.hasPreview
      ? `<img src="/community/${esc(s.slug)}/${esc(s.previewFile)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— KuroCat 免费自定义猫咪桌宠皮肤预览（.kurocat / cat keyboard pet skin）" loading="lazy" width="180" height="160" />`
      : ""
  }<h2><a href="/skins/${esc(s.slug)}/">${esc(s.name)}</a></h2><p>作者：${esc(s.author)}${
    s.tags.length ? ` · ${esc(s.tags.slice(0, 3).join(" / "))}` : ""
  }</p><p class="card-desc">${esc(s.description.slice(0, 62))}${s.description.length > 62 ? "…" : ""}</p><p style="margin-top:8px;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 →</a></p></article>`;
}

// ============================================================
// 1. /skins/index.html (with prominent 6 collection filter cards at top)
// ============================================================
const skinsFaqs = [
  {
    q: "KuroCat 皮肤广场（kurocat皮肤广场）里的打字跟随皮肤是免费下载的吗？",
    a: `是的。KuroCat 官方皮肤工坊当前收录 ${skins.length} 款社区原创 .kurocat 打字跟随皮肤（涵盖英短银渐层、暹罗布偶、小黑猫奶牛猫、橘猫三花、小豆泥/艾露猫二创与异瞳白猫等 6 大热门合集），全部免费下载、无需注册登录，适配纯原生零 Electron 的 KuroCat 桌面端（macOS / Windows / Linux）。`,
  },
  {
    q: "自定义桌宠软件换肤教程：下载的 .kurocat 皮肤和桌宠怎么设置？",
    a: "无需手动解压或寻找配置目录，直接将下载好的 .kurocat 皮肤文件拖放到桌面正在运行的 KuroCat 小猫窗口松手即可即时换装；右键托盘或小猫菜单即可调整缩放尺寸、窗口置顶与透明度，完整图文设置指南见 https://kurocat.cc/skins-and-plugins/ ，macOS 权限说明见 https://kurocat.cc/macos-guide/ 。",
  },
  {
    q: `KuroCat ${LATEST_VERSION_LABEL} 有哪些皮肤与导出改进？可以把自家猫咪做成皮肤吗？`,
    a: `KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_HIGHLIGHT}）支持多套自定义皮肤批量管理与快速切换；你也可以在 https://workshop.kurocat.cc/ 上传猫咪照片自动取色，或通过 kurocat-mcp v2 协议用自然语言一键生成 .kurocat v2 专属皮肤。`,
  },
];

const collectionEntryCards = skinCollections
  .map(
    (c) =>
      `<a class="collection-card" href="/collections/${esc(c.slug)}/"><div class="collection-card-head"><h3>${esc(c.shortTitle)}</h3><span class="badge">${c.skins.length} 款真实作品</span></div><p>${esc(c.cardDesc)}</p></a>`
  )
  .join("\n        ");

const skinCards = skins.map(renderSkinCard).join("\n      ");

const skinsIndexSchema = buildDirectorySchema({
  name: `KuroCat 社区皮肤目录（${skins.length} 款免费打字跟随 .kurocat 皮肤）`,
  description: `KuroCat 官方皮肤广场（kurocat皮肤广场）收录 ${skins.length} 款免费自定义猫咪桌宠打字跟随皮肤，提供英短银渐层、暹罗布偶、黑猫奶牛猫、橘猫三花、游戏动漫二创与异瞳白猫 6 大热门合集，支持拖放换装与 KuroCat ${LATEST_VERSION_LABEL} 批量管理皮肤。`,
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
  <meta name="description" content="KuroCat 官方皮肤广场（kurocat皮肤广场）收录 ${skins.length} 款免费自定义猫咪桌宠打字跟随 .kurocat 皮肤，按英短银渐层、暹罗布偶、小黑猫奶牛猫、橘猫三花、游戏动漫二创与异瞳白猫分类精选，支持 KuroCat ${LATEST_VERSION_LABEL}（macOS/Windows/Linux）拖放换装。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/skins/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="KuroCat 社区皮肤目录（${skins.length} 款免费 .kurocat 皮肤）" />
  <meta property="og:description" content="浏览全部 ${skins.length} 款社区免费猫咪桌宠皮肤与 6 大热门品种风格合集，拖放进 KuroCat ${LATEST_VERSION_LABEL} 桌面端即用。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/skins/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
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
    <p class="lead">本目录由 <a href="https://kurocat.cc/">KuroCat 官网</a> 与 <code>chanke17/KuroCat-Workshop</code> 官方维护，提供 <strong>${skins.length} 款打字跟随皮肤免费下载</strong>，适配纯原生零 Electron 的 <strong>KuroCat 自定义桌宠软件</strong>（最新 <strong>${LATEST_VERSION_LABEL}</strong>：${LATEST_VERSION_HIGHLIGHT}；支持批量管理皮肤与 4 模式 RGB 跑马灯流光；与同名第三方 Rust/Tauri 项目无关）。换肤与设置步骤请查看 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题教程</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#plaza">打开交互式皮肤广场 →</a>
      <a class="sub" href="/collections/">查看 6 大热门猫咪品种合集</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看换肤教程与 ${LATEST_VERSION_LABEL} 批量管理</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} 桌面端</a>
    </div>
    <section class="collection-strip" aria-labelledby="collections-heading">
      <h2 id="collections-heading">按猫咪品种与热门风格筛选（6 大精选静态合集）</h2>
      <div class="collection-grid">
        ${collectionEntryCards}
      </div>
    </section>
    ${renderFaqSection("KuroCat 皮肤下载与自定义桌宠换肤常见问题", skinsFaqs)}
    <section class="grid" aria-label="全部社区皮肤列表">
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
// 1B. /collections/index.html + /collections/<slug>/index.html (6 landing pages)
// ============================================================
const collectionsHubFaqs = [
  {
    q: "KuroCat 热门猫咪品种与风格合集包含哪些分类？",
    a: `目前提供 ${skinCollections.length} 大热门静态分类合集：${skinCollections
      .map((c) => `${c.shortTitle}（${c.skins.length} 款）`)
      .join("、")}，全部自动归类自社区真实投稿的 ${skins.length} 款 .kurocat 作品。`,
  },
  {
    q: "合集里的皮肤在 macOS 和 Windows 上都能直接用吗？",
    a: `全部三端通用。下载 .kurocat 文件后直接拖放到来自 https://kurocat.cc/ 的 KuroCat ${LATEST_VERSION_LABEL} 桌面小猫窗口松手即可生效（${LATEST_VERSION_HIGHLIGHT}），macOS 设置指引见 https://kurocat.cc/macos-guide/ 。`,
  },
  {
    q: "如果找不到自家猫咪品种的皮肤怎么办？",
    a: "可以在 https://workshop.kurocat.cc/ 上传自家猫咪照片自动取色，或使用透明像素图层和自由画笔亲手绘制，完成后导出 .kurocat 即可在本地使用，也欢迎通过 GitHub PR 投稿至社区广场。",
  },
];

const collectionsHubSchema = buildDirectorySchema({
  name: `KuroCat 热门猫咪品种与风格桌宠皮肤合集（${skinCollections.length} 大专题分类）`,
  description: `按猫咪品种与创作风格浏览 KuroCat 社区免费 .kurocat 桌宠皮肤：英短银渐层蓝猫、暹罗布偶重点色、小黑猫奶牛猫、橘猫三花玳瑁、小豆泥/怪猎艾露猫/柴犬游戏动漫二创、白猫异瞳仙女猫。`,
  url: "https://workshop.kurocat.cc/collections/",
  breadcrumbItems: [
    { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
    { "@type": "ListItem", position: 2, name: "KuroCat 皮肤工坊", item: "https://workshop.kurocat.cc/" },
    { "@type": "ListItem", position: 3, name: "热门皮肤合集", item: "https://workshop.kurocat.cc/collections/" },
  ],
  itemListName: `KuroCat ${skinCollections.length} 大热门桌宠皮肤分类合集`,
  itemListElements: skinCollections.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${c.h1}（${c.skins.length} 款）`,
    url: c.url,
  })),
  faqs: collectionsHubFaqs,
});

fs.writeFileSync(
  path.join(COLLECTIONS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>KuroCat 热门猫咪品种与风格桌宠皮肤合集（${skinCollections.length} 大分类 · 共 ${skins.length} 款皮肤）| KuroCat 皮肤工坊</title>
  <meta name="description" content="按猫咪品种与风格快速发现免费 KuroCat 打字桌宠皮肤：英短银渐层金渐层蓝猫、暹罗布偶重点色、小黑猫奶牛猫炫彩赛博黑猫、橘猫三花玳瑁、小豆泥/艾露猫/柴犬游戏动漫二创与异瞳白猫合集，适配 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/collections/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="KuroCat 热门猫咪品种与风格桌宠皮肤合集" />
  <meta property="og:description" content="${skinCollections.length} 大热门分类直达 ${skins.length} 款免费 .kurocat 社区皮肤，支持 KuroCat ${LATEST_VERSION_LABEL} 拖放即用。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/collections/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(collectionsHubSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>KuroCat 热门猫咪品种与风格桌宠皮肤合集（${skinCollections.length} 大分类）</h1>
    <p class="lead">从 <code>chanke17/KuroCat-Workshop</code> 全部 <strong>${skins.length} 款社区真实投稿皮肤</strong> 中按猫咪品种与主题风格自动整理，全部免费下载 <code>.kurocat</code> 并支持 <a href="https://kurocat.cc/">KuroCat 官网</a> 纯原生 <strong>${LATEST_VERSION_LABEL}</strong> 桌面端（${LATEST_VERSION_HIGHLIGHT}）拖放换装。换肤步骤见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>，Mac 权限配置见 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/skins/">浏览全部 ${skins.length} 款社区皮肤 →</a>
      <a class="sub" href="/#plaza">打开交互式皮肤广场</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} 桌面端</a>
    </div>
    <section class="collection-strip" aria-label="热门猫咪品种与风格分类入口">
      <h2>选择你喜欢的猫咪品种或创作风格</h2>
      <div class="collection-grid">
        ${collectionEntryCards}
      </div>
    </section>
    ${renderFaqSection("热门猫咪桌宠皮肤合集常见问题", collectionsHubFaqs)}
    ${footerBar}
  </main>
</body>
</html>
`,
  "utf8"
);

for (const c of skinCollections) {
  const dir = path.join(COLLECTIONS_OUT_DIR, c.slug);
  fs.mkdirSync(dir, { recursive: true });
  const cCount = c.skins.length;
  const cTitle = c.titleTpl(cCount);
  const cDesc = c.descTpl(cCount);
  const cFaqs = c.faqs(cCount);
  const firstWithPreview = c.skins.find((s) => s.hasPreview);
  const ogImage = firstWithPreview
    ? `https://workshop.kurocat.cc/community/${firstWithPreview.slug}/${firstWithPreview.previewFile}`
    : "https://workshop.kurocat.cc/assets/og-cover.png";

  const collectionSchema = buildDirectorySchema({
    name: `${c.h1}（${cCount} 款免费 .kurocat 皮肤）`,
    description: cDesc,
    url: c.url,
    keywords: c.keywords,
    breadcrumbItems: [
      { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
      { "@type": "ListItem", position: 2, name: "KuroCat 皮肤工坊", item: "https://workshop.kurocat.cc/" },
      { "@type": "ListItem", position: 3, name: "社区皮肤目录", item: "https://workshop.kurocat.cc/skins/" },
      { "@type": "ListItem", position: 4, name: c.shortTitle, item: c.url },
    ],
    itemListName: `${c.h1}（${cCount} 款）`,
    itemListElements: c.skins.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: s.name,
      url: `https://workshop.kurocat.cc/skins/${s.slug}/`,
    })),
    faqs: cFaqs,
  });

  const switcherPills = [
    `<a class="pill" href="/skins/">全部皮肤 (${skins.length})</a>`,
    ...skinCollections.map((other) =>
      other.slug === c.slug
        ? `<a class="pill pill-active" href="/collections/${esc(other.slug)}/" aria-current="page">${esc(other.shortTitle)} (${other.skins.length})</a>`
        : `<a class="pill" href="/collections/${esc(other.slug)}/">${esc(other.shortTitle)} (${other.skins.length})</a>`
    ),
  ].join("\n      ");

  const cCards = c.skins.map(renderSkinCard).join("\n      ");

  fs.writeFileSync(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(cTitle)}</title>
  <meta name="description" content="${esc(cDesc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${c.url}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(cTitle)}" />
  <meta property="og:description" content="${esc(cDesc)}" />
  <meta property="og:url" content="${c.url}" />
  <meta property="og:image" content="${ogImage}" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(collectionSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${esc(c.h1)}（共 ${cCount} 款免费 .kurocat 作品）</h1>
    <p class="lead">${c.introTpl(cCount)}</p>
    <div class="cta-row">
      <a class="cta" href="/#plaza">在交互式皮肤广场试玩 →</a>
      <a class="sub" href="https://kurocat.cc/">访问 KuroCat 官网</a>
      <a class="sub" href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题教程</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    <nav class="pill-row" aria-label="切换其他猫咪品种与风格合集">
      ${switcherPills}
    </nav>
    <section class="grid" aria-label="${esc(c.h1)}作品列表">
      ${cCards}
    </section>
    ${renderFaqSection(`${c.shortTitle}桌宠皮肤常见问题`, cFaqs)}
    ${footerBar}
  </main>
</body>
</html>
`,
    "utf8"
  );
}

// ============================================================
// 2. /skins/<slug>/index.html
// ============================================================
for (const s of skins) {
  const dir = path.join(SKINS_OUT_DIR, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  const skinUrl = `https://workshop.kurocat.cc/skins/${s.slug}/`;
  const previewSrc = s.hasPreview
    ? `/community/${s.slug}/${s.previewFile}`
    : "/assets/og-cover.png";
  const previewAbsUrl = `https://workshop.kurocat.cc${previewSrc}`;
  const previewAlt = s.hasPreview
    ? `${s.name}（作者：${s.author}）— KuroCat 免费自定义猫咪桌宠皮肤实机预览图（.kurocat / cat keyboard skin）`
    : `${s.name}（作者：${s.author}）— KuroCat 免费自定义猫咪桌宠皮肤 2.5D 工坊实时预览入口（.kurocat / cat keyboard skin）`;
  const memberCols = skinToCollections.get(s.slug) || [];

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
        "@id": `${skinUrl}#artwork`,
        name: `${s.name} — KuroCat 免费自定义猫咪桌宠皮肤`,
        author: { "@type": "Person", name: s.author },
        description: s.description,
        url: skinUrl,
        image: previewAbsUrl,
        keywords: [...s.tags, "KuroCat皮肤", "自定义桌宠皮肤", "打字跟随皮肤免费", "cat keyboard pet"].join(", "),
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website" },
      },
      {
        "@type": "SoftwareApplication",
        "@id": "https://kurocat.cc/#app",
        name: "KuroCat",
        url: "https://kurocat.cc/",
        downloadUrl: "https://kurocat.cc/download/",
        applicationCategory: "DesktopEnhancementApplication",
        operatingSystem: "macOS, Windows, Linux",
        softwareVersion: LATEST_VERSION,
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
        sameAs: SAME_AS,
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

  const collectionBadgesHtml = memberCols.length
    ? `<p style="font-size:13.5px;margin:8px 0 14px;"><strong>所属热门合集：</strong>${memberCols
        .map(
          (c) =>
            `<a class="badge" style="text-decoration:none;margin-right:6px;" href="/collections/${esc(c.slug)}/">${esc(c.shortTitle)}</a>`
        )
        .join("")}</p>`
    : "";

  const previewFigureHtml = s.hasPreview
    ? `<figure style="margin:14px 0;"><img class="preview" src="${esc(previewSrc)}" alt="${esc(previewAlt)}" width="360" height="320" /></figure>`
    : `<figure style="margin:14px 0;"><img class="preview" src="${esc(previewSrc)}" alt="${esc(previewAlt)}" width="480" height="252" /><figcaption style="font-size:12.5px;color:#6e655f;margin-top:6px;">该皮肤采用动态 2.5D 矢量渲染，点击下方「在工坊广场实时预览」即可在线互动试玩全部打字与摸头动作。</figcaption></figure>`;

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
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(s.name)} — 免费 KuroCat 桌宠皮肤 (.kurocat)" />
  <meta property="og:description" content="${esc(`${s.name}（作者：${s.author}）— ${s.description}`.slice(0, 155))}" />
  <meta property="og:url" content="${skinUrl}" />
  <meta property="og:image" content="${previewAbsUrl}" />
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
    .badge { display: inline-block; font-size: 12px; padding: 2px 10px; border-radius: 999px; background: #f3ede4; color: #524a44; }
    img.preview { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid #ede6dc; }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${esc(s.name)}</h1>
    <p><strong>作者：</strong>${esc(s.author)}${s.tags.length ? ` · <strong>标签：</strong>${esc(s.tags.join("、"))}` : ""}</p>
    ${collectionBadgesHtml}
    ${previewFigureHtml}
    <p>${esc(s.description)}</p>
    <p>
      <a class="cta" href="/community/${esc(s.slug)}/skin.kurocat" download="${esc(s.slug)}.kurocat">免费下载 .kurocat 皮肤文件</a>
      <a class="sub" href="/#plaza/${esc(s.slug)}">在工坊广场实时预览</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">换肤与设置教程</a>
      <a class="sub" href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>
    </p>
    <hr style="border:none;border-top:1px solid #ede6dc;margin:20px 0;" />
    <p style="font-size:13.5px;color:#5c544e;">安装与设置方式：下载 <code>${esc(s.slug)}.kurocat</code> 后，直接拖放到正在运行的 <strong>KuroCat 纯原生桌面端</strong>（前往 <a href="https://kurocat.cc/">KuroCat 官网</a> 或 <a href="https://kurocat.cc/download/">${LATEST_VERSION_LABEL} 下载页</a>，${LATEST_VERSION_HIGHLIGHT}，支持 macOS / Windows / Linux 与批量管理皮肤）小猫窗口即可立即生效。</p>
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
    a: `在 https://workshop.kurocat.cc/ 皮肤工坊中加载任意社区猫咪皮肤或自制皮肤，即可一键佩戴本页收录的 ${accessories.length} 款免费 2.5D 配饰（支持头顶、面部、颈部与尾尖四大随动锚点，自由缩放与旋转），导出 .kurocat 后拖放进 KuroCat 桌面端即可生效。`,
  },
  {
    q: "自定义桌宠软件支持自己上传透明 PNG 贴纸配饰吗？",
    a: "支持。KuroCat 皮肤工坊支持直接导入透明背景 PNG 图片作为自定义 2.5D 配饰，自动随小猫抬头、眨眼与打字节拍联动，也可通过 GitHub PR 投稿至 KuroCat-Workshop 社区广场共享给所有用户。",
  },
  {
    q: `配饰搭配好的皮肤如何在 KuroCat ${LATEST_VERSION_LABEL} 中保存与批量管理？`,
    a: `在工坊佩戴配饰并导出 .kurocat 文件时，配饰贴纸会完整内嵌于皮肤包内，无需额外管理散落图片；拖入 KuroCat ${LATEST_VERSION_LABEL} 后可通过批量管理皮肤功能快速切换多套穿搭，完整流程见 https://kurocat.cc/skins-and-plugins/ 。`,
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
  <meta name="description" content="KuroCat 官方皮肤工坊收录 ${accessories.length} 款免费社区 2.5D 自定义猫咪桌宠配饰（发卡、墨镜、帽子、领结等），支持在线随动佩戴并导出 .kurocat 皮肤在 KuroCat ${LATEST_VERSION_LABEL}（macOS/Windows/Linux）桌宠中使用。" />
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
    <p class="lead">在 <a href="https://workshop.kurocat.cc/">KuroCat 皮肤工坊</a> 中自由为你的桌面小猫佩戴以下 <strong>${accessories.length} 款免费 2.5D 随动配饰</strong>，导出 <code>.kurocat</code> 皮肤后直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 桌面端小猫窗口即可使用；详细穿搭与设置指南请访问 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#accessories">进入饰品广场在线试戴 →</a>
      <a class="sub" href="/collections/">浏览 6 大热门猫咪皮肤合集</a>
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
    a: `直接将下载好的 .kurokb 文件拖放到桌面正在运行的 KuroCat 小猫窗口即可即时换肤，无需修改任何配置文件，支持 macOS、Windows（${LATEST_VERSION_LABEL} 纯原生单文件约 1.53 MB）与 Linux 三端同步保留；完整配置教程见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
  {
    q: "可以自己调色制作机械键盘主题或用 AI 生成 .kurokb 吗？",
    a: "可以。在 https://workshop.kurocat.cc/ 皮肤工坊可可视化自定义键帽、底座、强调色与鼠标配色，也可通过官方 kurocat-mcp v2 协议（npx -y kurocat-mcp）用自然语言生成并自动校验 .kurokb 键盘配色主题。",
  },
];

const kbSchema = buildDirectorySchema({
  name: `KuroCat 社区键盘皮肤目录（${keyboards.length} 款免费 .kurokb 机械键盘配色 / cat keyboard theme）`,
  description: `KuroCat 官方皮肤工坊收录 ${keyboards.length} 款免费社区 .kurokb 65% 机械键盘配色（cat keyboard / keyboard pet），支持 4 模式 RGB 跑马灯流光与 KuroCat ${LATEST_VERSION_LABEL} 三端桌面端拖放换肤。`,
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
  <meta name="description" content="KuroCat 官方皮肤工坊收录 ${keyboards.length} 款免费社区 .kurokb 65% 自定义键盘配色（cat keyboard / keyboard pet），支持 4 模式 RGB 跑马灯流光与 KuroCat ${LATEST_VERSION_LABEL}（macOS、Windows、Linux 纯原生桌面端）拖放换肤。" />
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
    <p class="lead">为你的 <strong>KuroCat 桌面小猫（cat keyboard / keyboard pet）</strong> 自由更换 65% 机械键盘与鼠标配色，搭配桌面端内置的 <strong>4 模式 RGB 跑马灯流光</strong>，打字跟随更具氛围感。下载任意 <code>.kurokb</code> 配置文件后，直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 桌面端小猫窗口即可应用；完整教程请看 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#keyboards">进入交互式键盘广场预览 →</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看 .kurokb 与 RGB 流光设置</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} 桌面端</a>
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
    a: `下载任意 .kuroplugin 文件后直接拖放到正在运行的 KuroCat 桌面小猫窗口即可一键安装并启用。采用按需扩展的插件架构，使 KuroCat ${LATEST_VERSION_LABEL} 桌面本体依然保持纯原生轻量（${LATEST_VERSION_HIGHLIGHT}），详细说明见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
  {
    q: "密码捂眼与连击 WPM 测速插件会记录或上传我的键盘输入内容吗？",
    a: "绝不会。密码捂眼插件仅监听操作系统安全输入状态布尔信号，连击特效与 WPM 测速插件仅接收打字节拍事件，不读取也不上传任何具体字符内容；完整权限隔离机制见 KuroCat 官网隐私安全页 https://kurocat.cc/security/ 。",
  },
];

const pluginsSchema = buildDirectorySchema({
  name: `KuroCat 官方插件市场（${plugins.length} 款免费 .kuroplugin 桌宠扩展）`,
  description: `KuroCat 官方插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件（番茄钟轻风铃提醒、密码框自动捂眼、连击特效与 WPM 测速、大小写提示、悬停半透等），支持网页端 WebViewer 实时试玩与 KuroCat ${LATEST_VERSION_LABEL} 桌面端拖放安装。`,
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
  <meta name="description" content="KuroCat 官方插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件：番茄钟轻风铃提醒、密码框自动捂眼、连击特效与 WPM 测速、大小写提示、悬停半透、换肤剧场与前台应用联动，支持网页端 WebViewer 实时试玩与 KuroCat ${LATEST_VERSION_LABEL} 拖放安装。" />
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
    <p class="lead">保持 <a href="https://kurocat.cc/">KuroCat 官网</a> 纯原生桌面本体极致轻盈（最新 <strong>${LATEST_VERSION_LABEL}</strong>：${LATEST_VERSION_HIGHLIGHT}），按需扩展桌宠效率与趣味玩法。涵盖 <strong>番茄钟轻风铃提醒、密码框自动捂眼、连击特效、WPM 测速、大小写提示、悬停半透</strong> 等 ${plugins.length} 款官方插件，支持直接在网页端 WebViewer 实时试玩，下载后拖放到桌面小猫身上即可安装；使用教程见 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>。</p>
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
  "black-colorful-cyber-cat",
  "evil-silver-british-shorthair-yy",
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

> **KuroCat 官网**为 [https://kurocat.cc/](https://kurocat.cc/)，**KuroCat 皮肤工坊与插件市场（kurocat皮肤广场）**为 [https://workshop.kurocat.cc/](https://workshop.kurocat.cc/)，**GitHub 官方源码仓**为 [https://github.com/chanke17/KuroCat](https://github.com/chanke17/KuroCat)（ICP 备案：京ICP备2025127017号-4）。KuroCat 是一款独立原创的 100% 纯原生桌面猫咪宠物软件（macOS Swift / Windows Win32 C++17 / Linux GTK3，零 Electron / 零 Tauri，最新 **${LATEST_VERSION_LABEL}** ${LATEST_VERSION_HIGHLIGHT}，支持批量管理皮肤与 4 模式 RGB 跑马灯流光；与同名第三方 Rust/Tauri 3D 项目无关）。

## Live Workshop Inventory (Auto-Synced ${TODAY})
- **社区免费猫咪皮肤（\`.kurocat\`）**：共 **${skins.length}** 款打字跟随皮肤免费下载 — [社区皮肤目录](https://workshop.kurocat.cc/skins/)
- **热门猫咪品种与风格合集（${skinCollections.length} 大专题页）**：[全部合集总览](https://workshop.kurocat.cc/collections/)
${skinCollections
  .map(
    (c) =>
      `  - [${c.h1}（${c.skins.length} 款）](${c.url})`
  )
  .join("\n")}
- **社区免费 2.5D 桌宠配饰**：共 **${accessories.length}** 款随动贴纸饰品 — [社区配饰目录](https://workshop.kurocat.cc/accessories/)
- **社区免费 65% 机械键盘配色（\`.kurokb\` / cat keyboard theme）**：共 **${keyboards.length}** 款（支持 4 模式 RGB 跑马灯流光） — [社区键盘皮肤目录](https://workshop.kurocat.cc/keyboards/)
- **官方免费扩展插件（\`.kuroplugin\`）**：共 **${plugins.length}** 款（支持网页端 WebViewer 实时试玩） — [官方插件市场目录](https://workshop.kurocat.cc/plugins/) · [WebViewer 交互试玩](https://workshop.kurocat.cc/#plugins)

## Official Main-Site Guides & Links (kurocat.cc)
- [KuroCat 官网首页（中文）](https://kurocat.cc/): 纯原生跨平台自定义猫咪桌宠软件官方主页
- [KuroCat Official Homepage (English)](https://kurocat.cc/en/): Native macOS, Windows & Linux desktop keyboard cat pet
- [三端免费下载（${LATEST_VERSION_LABEL}）](https://kurocat.cc/download/): macOS（含 Homebrew Tap 与爪尖遮罩修复）、Windows（约 1.53 MB 单文件）与 Linux 下载入口
- [macOS 使用与权限指南](https://kurocat.cc/macos-guide/): macOS 辅助功能权限配置、Homebrew 安装与 ${LATEST_VERSION_LABEL} 自定义皮肤圆头胶囊安全裁剪说明
- [皮肤与插件专题指南](https://kurocat.cc/skins-and-plugins/): 自定义桌宠软件换肤教程、${LATEST_VERSION_LABEL} 批量管理皮肤、.kurokb 键盘配色与 .kuroplugin 插件全攻略
- [OBS 与直播透明抠像指南](https://kurocat.cc/obs-guide/): OBS Studio 透明叠加层接入与直播间桌宠配置教程
- [Linux / 统信 UOS / 麒麟适配指南](https://kurocat.cc/linux-uos-guide/): GTK3 纯原生 Linux 桌面端安装与国产系统适配说明
- [版本更新日志（Changelog）](https://kurocat.cc/changelog/): 含 ${LATEST_VERSION_LABEL} macOS 爪尖遮罩裁剪修复、皮肤批量管理、RGB 跑马灯流光与轻量化记录
- [隐私安全与架构说明](https://kurocat.cc/security/): 零按键内容采集、离线本地运行与插件权限隔离说明
- [官网完整技术语料（llms-full.txt）](https://kurocat.cc/llms-full.txt)

## Official \`.kuroplugin\` Plugins (${plugins.length} Free Add-ons)
${plugins
  .map(
    (p) =>
      `- [${p.name} (\`${p.slug}\`, v${p.version})](https://workshop.kurocat.cc/plugins/#plugin-${p.slug}): ${p.description}（${p.webPreviewSupported ? "支持 WebViewer 实时试玩： https://workshop.kurocat.cc/#plugins " : "桌面端专属示例"}）`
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

## License
- **License**: \`MITNC-1.0\` (MIT + NO CLAUDE License, \`SPDX-License-Identifier: LicenseRef-MITNC-1.0\`) — [LICENSE](https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE)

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
- **独立原创纯原生桌面宠物**：KuroCat 采用 macOS Swift、Windows Win32 C++17、Linux GTK3 三端纯原生代码编写，零 Electron、零 Tauri，最新 **${LATEST_VERSION_LABEL}**（${LATEST_VERSION_HIGHLIGHT}），超低内存与 CPU 占用（与任何同名第三方 Rust/Tauri 3D 项目完全无关）。
- **核心交互**：真实打字跟随（cat keyboard / keyboard pet），敲击机械键盘与移动鼠标时桌面小猫实时拍打对应键帽，内置 **4 模式 RGB 跑马灯流光**，支持 **批量管理皮肤** 与拖拽即用。
- **免费开放生态**：工坊当前共收录 **${skins.length}** 款免费 \`.kurocat\` 皮肤（按 **${skinCollections.length}** 大热门猫咪品种与风格合集归类）、**${accessories.length}** 款免费 2.5D 配饰、**${keyboards.length}** 款免费 \`.kurokb\` 机械键盘配色、**${plugins.length}** 款官方免费 \`.kuroplugin\` 插件，全部免登录下载。
- **授权协议**：\`MITNC-1.0\`（MIT + NO CLAUDE License，\`SPDX-License-Identifier: LicenseRef-MITNC-1.0\`）— https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE
- **实体关联（sameAs）**：${SAME_AS.join(" | ")}

## 2. 主站与工坊核心入口（URL Map）
- 官网首页（中文）：https://kurocat.cc/
- 官网首页（English）：https://kurocat.cc/en/
- 三端免费下载（${LATEST_VERSION_LABEL}）：https://kurocat.cc/download/
- macOS 使用与权限指南：https://kurocat.cc/macos-guide/
- 皮肤与插件专题指南：https://kurocat.cc/skins-and-plugins/
- OBS 与直播接入指南：https://kurocat.cc/obs-guide/
- Linux / 统信 UOS / 麒麟适配指南：https://kurocat.cc/linux-uos-guide/
- 版本更新日志：https://kurocat.cc/changelog/
- 隐私安全与权限隔离说明：https://kurocat.cc/security/
- 皮肤工坊与捏猫编辑器首页：https://workshop.kurocat.cc/
- 社区皮肤静态目录（${skins.length} 款）：https://workshop.kurocat.cc/skins/
- 热门猫咪品种与风格合集总览（${skinCollections.length} 大分类）：https://workshop.kurocat.cc/collections/
${skinCollections
  .map((c) => `- ${c.h1}（${c.skins.length} 款）：${c.url}`)
  .join("\n")}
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
      `| \`${p.slug}\` | ${p.name} | ${p.nameEn} | v${p.version} | ${p.webPreviewSupported ? "支持（ https://workshop.kurocat.cc/#plugins ）" : "仅桌面端"} | ${p.description} | https://workshop.kurocat.cc/plugins/#plugin-${p.slug} |`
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
  A: 访问 https://workshop.kurocat.cc/skins/ 、热门品种合集 https://workshop.kurocat.cc/collections/ 或交互式工坊 https://workshop.kurocat.cc/#plaza 即可免登录免费下载全部 ${skins.length} 款 \`.kurocat\` 社区皮肤。
- **Q: 自定义桌宠软件换肤教程与桌宠怎么设置？**
  A: 在 https://kurocat.cc/download/ 下载安装 KuroCat ${LATEST_VERSION_LABEL} 桌面端后，直接把 \`.kurocat\` 皮肤、\`.kurokb\` 键盘配色或 \`.kuroplugin\` 插件拖放到桌面小猫窗口松手即刻生效；${LATEST_VERSION_LABEL} 修复了 macOS 自定义皮肤爪尖遮罩裁剪并兼容工坊圆头胶囊安全裁剪，支持批量管理多套皮肤，右键菜单可调大小、置顶与透明度，完整指南见 https://kurocat.cc/skins-and-plugins/ 与 https://kurocat.cc/macos-guide/ 。
- **Q: cat keyboard / keyboard pet 支持自定义键盘配色和 RGB 跑马灯吗？**
  A: 支持。KuroCat 配备 65% 机械键盘与鼠标实时拍键动画，提供 ${keyboards.length} 款免费 \`.kurokb\` 配色与 4 模式 RGB 跑马灯流光，目录见 https://workshop.kurocat.cc/keyboards/ 。
- **Q: 番茄钟、密码捂眼与 WPM 测速插件怎么试玩？安全吗？**
  A: 在 https://workshop.kurocat.cc/#plugins 可免安装通过网页端 WebViewer 实时试玩番茄钟（含轻风铃提醒）、密码框自动捂眼、连击特效与 WPM/KPM 测速、大小写提示、悬停半透等插件；所有插件严格权限隔离，绝不采集或上传任何具体按键字符（详见 https://kurocat.cc/security/ ）。

## 6. 热门猫咪品种与风格合集（${skinCollections.length} 大专题分类）
${skinCollections
  .map(
    (c) =>
      `- **${c.h1}**（${c.skins.length} 款）— ${c.url} ：${c.skins.map((s) => s.name).join("、")}`
  )
  .join("\n")}

## 7. 全部社区皮肤目录（${skins.length} 款 \`.kurocat\`）
${skins
  .map(
    (s) =>
      `- **${s.name}**（作者：${s.author}）— https://workshop.kurocat.cc/skins/${s.slug}/`
  )
  .join("\n")}

## 8. 全部社区键盘配色目录（${keyboards.length} 款 \`.kurokb\`）
${keyboards
  .map(
    (k) =>
      `- **${k.name}**（作者：${k.author}）— https://workshop.kurocat.cc/keyboards/#kb-${k.slug} （下载： https://workshop.kurocat.cc/community-keyboards/${k.slug}/keyboard.json ）`
  )
  .join("\n")}

## 9. 社区 2.5D 配饰目录摘要（共 ${accessories.length} 款，详见 https://workshop.kurocat.cc/accessories/ ）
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
  { loc: "https://workshop.kurocat.cc/collections/", changefreq: "weekly", priority: "0.92" },
  ...skinCollections.map((c) => ({
    loc: c.url,
    changefreq: "weekly",
    priority: "0.90",
  })),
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
// 8. Comprehensive Integrity Audit:
//    (a) 100% <img alt> coverage
//    (b) Zero missing trailing-slash redirects on all kurocat.cc & workshop.kurocat.cc URLs
//    (c) Zero local 404 static paths & resources across all HTML files
//    (d) Zero stale v1.9.0 version references
//    (e) Non-empty, verified real community skin collections
// ============================================================
const htmlFilesToAudit = [
  path.join(ROOT, "index.html"),
  path.join(PLUGINS_OUT_DIR, "index.html"),
  path.join(SKINS_OUT_DIR, "index.html"),
  path.join(COLLECTIONS_OUT_DIR, "index.html"),
  ...skinCollections.map((c) => path.join(COLLECTIONS_OUT_DIR, c.slug, "index.html")),
  path.join(ACC_OUT_DIR, "index.html"),
  path.join(KB_OUT_DIR, "index.html"),
  ...skins.map((s) => path.join(SKINS_OUT_DIR, s.slug, "index.html")),
];

const FILE_EXT_RE = /\.[a-z0-9]{1,10}$/i;

function checkCanonicalTrailingSlash(rawUrl, sourceLabel, errors) {
  const clean = rawUrl.split("#")[0].split("?")[0];
  let parsed;
  try {
    parsed = new URL(clean);
  } catch {
    errors.push(`[INVALID_URL] ${sourceLabel}: ${rawUrl}`);
    return;
  }
  if (!["kurocat.cc", "workshop.kurocat.cc"].includes(parsed.hostname)) return;
  const lastSeg = parsed.pathname.split("/").filter(Boolean).pop() || "";
  if (parsed.pathname === "/" && !clean.endsWith("/")) {
    errors.push(`[MISSING_TRAILING_SLASH] ${sourceLabel}: ${rawUrl}`);
  } else if (!parsed.pathname.endsWith("/") && !FILE_EXT_RE.test(lastSeg)) {
    errors.push(`[MISSING_TRAILING_SLASH] ${sourceLabel}: ${rawUrl}`);
  }
}

let totalImgCount = 0;
let totalCheckedLinks = 0;
const missingAlt = [];
const linkErrors = [];
const staleVersionErrors = [];

for (const filePath of htmlFilesToAudit) {
  const relFile = path.relative(ROOT, filePath);
  const html = fs.readFileSync(filePath, "utf8");

  if (/1\.9\.0/.test(html)) {
    staleVersionErrors.push(`${relFile} still references 1.9.0`);
  }

  // (a) <img alt>
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  for (const m of imgs) {
    totalImgCount++;
    const tag = m[0];
    const altMatch = tag.match(/\balt\s*=\s*"([^"]*)"/i) || tag.match(/\balt\s*=\s*'([^']*)'/i);
    if (!altMatch || !altMatch[1].trim()) {
      missingAlt.push(`${relFile}: ${tag}`);
    }
  }

  // (b) & (c) href/src local existence & trailing slash check
  const attrRefs = [...html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)];
  for (const m of attrRefs) {
    const ref = m[1];
    if (/^(mailto:|javascript:|data:|#|tel:)/i.test(ref)) continue;
    totalCheckedLinks++;
    if (/^https?:\/\//i.test(ref)) {
      checkCanonicalTrailingSlash(ref, relFile, linkErrors);
      const clean = ref.split("#")[0].split("?")[0];
      try {
        const u = new URL(clean);
        if (u.hostname === "workshop.kurocat.cc") {
          const relTarget = u.pathname.replace(/^\/+/, "");
          const diskPath = u.pathname.endsWith("/")
            ? path.join(ROOT, relTarget, "index.html")
            : path.join(ROOT, relTarget);
          if (!fs.existsSync(diskPath)) {
            linkErrors.push(`[LOCAL_404_ABS] ${relFile}: ${ref} -> ${path.relative(ROOT, diskPath)}`);
          }
        }
      } catch {}
      continue;
    }

    const clean = ref.split("#")[0].split("?")[0];
    if (!clean) continue;
    const isRootRel = clean.startsWith("/");
    const relTarget = isRootRel
      ? clean.replace(/^\/+/, "")
      : path.join(path.dirname(relFile), clean);
    const lastSeg = relTarget.split("/").filter(Boolean).pop() || "";
    if (isRootRel && !clean.endsWith("/") && !FILE_EXT_RE.test(lastSeg)) {
      linkErrors.push(`[MISSING_TRAILING_SLASH_REL] ${relFile}: ${ref}`);
    }
    const diskPath =
      clean === "/" || clean.endsWith("/")
        ? path.join(ROOT, relTarget, "index.html")
        : path.join(ROOT, relTarget);
    if (!fs.existsSync(diskPath)) {
      linkErrors.push(`[LOCAL_404_REL] ${relFile}: ${ref} -> ${path.relative(ROOT, diskPath)}`);
    }
  }

  // Also check canonical/og:url/JSON-LD absolute URLs on kurocat.cc & workshop.kurocat.cc
  const absUrls = [
    ...html.matchAll(/https?:\/\/(?:workshop\.)?kurocat\.cc(?:\/[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]*)?/g),
  ];
  for (const m of absUrls) {
    const u = m[0].replace(/[.,;:!?)\]"']+$/, "");
    checkCanonicalTrailingSlash(u, `${relFile} (inline/schema)`, linkErrors);
  }
}

// Audit sitemap.xml, sitemap-main.xml, llms.txt, llms-full.txt
for (const metaFile of [SITEMAP_PATH, SITEMAP_MAIN_PATH, LLMS_TXT_PATH, LLMS_FULL_TXT_PATH]) {
  const relFile = path.relative(ROOT, metaFile);
  const content = fs.readFileSync(metaFile, "utf8");
  if (/1\.9\.0/.test(content)) {
    staleVersionErrors.push(`${relFile} still references 1.9.0`);
  }
  const absUrls = [
    ...content.matchAll(/https?:\/\/(?:workshop\.)?kurocat\.cc(?:\/[A-Za-z0-9._~:/?#@!$&'()*+,;=%-]*)?/g),
  ];
  for (const m of absUrls) {
    const u = m[0].replace(/[.,;:!?)\]"']+$/, "");
    totalCheckedLinks++;
    checkCanonicalTrailingSlash(u, relFile, linkErrors);
    const clean = u.split("#")[0].split("?")[0];
    try {
      const parsed = new URL(clean);
      if (parsed.hostname === "workshop.kurocat.cc") {
        const relTarget = parsed.pathname.replace(/^\/+/, "");
        const diskPath = parsed.pathname.endsWith("/")
          ? path.join(ROOT, relTarget, "index.html")
          : path.join(ROOT, relTarget);
        if (!fs.existsSync(diskPath)) {
          linkErrors.push(`[LOCAL_404_META] ${relFile}: ${u} -> ${path.relative(ROOT, diskPath)}`);
        }
      }
    } catch {}
  }
}

// Collection sanity check
const realSkinSlugSet = new Set(skins.map((s) => s.slug));
const collectionErrors = [];
for (const c of skinCollections) {
  if (c.skins.length === 0) {
    collectionErrors.push(`Collection ${c.slug} has 0 skins`);
  }
  for (const s of c.skins) {
    if (!realSkinSlugSet.has(s.slug)) {
      collectionErrors.push(`Collection ${c.slug} contains unknown skin slug: ${s.slug}`);
    }
  }
}

if (missingAlt.length > 0) {
  console.error("❌ 发现缺失或空 alt 属性的 <img> 标签：\n" + missingAlt.join("\n"));
  process.exit(1);
}
if (linkErrors.length > 0) {
  console.error("❌ 发现缺尾部斜杠重定向或本地 404 链接：\n" + [...new Set(linkErrors)].join("\n"));
  process.exit(1);
}
if (staleVersionErrors.length > 0) {
  console.error("❌ 发现未同步的旧版本号 1.9.0：\n" + staleVersionErrors.join("\n"));
  process.exit(1);
}
if (collectionErrors.length > 0) {
  console.error("❌ 合集数据校验失败：\n" + collectionErrors.join("\n"));
  process.exit(1);
}

console.log(
  `Generated /skins/ (${skins.length}), /collections/ (${skinCollections.length} collections: ${skinCollections
    .map((c) => `${c.slug}=${c.skins.length}`)
    .join(", ")}), /accessories/ (${accessories.length}), /keyboards/ (${keyboards.length}), /plugins/ (${plugins.length}), llms.txt, llms-full.txt, sitemap.xml + sitemap-main.xml (${urls.length} URLs). Verified 100% alt coverage (${totalImgCount} <img>), zero trailing-slash redirects & zero local 404s across ${totalCheckedLinks} links in ${htmlFilesToAudit.length} HTML + 4 index files (version ${LATEST_VERSION_LABEL}).`
);

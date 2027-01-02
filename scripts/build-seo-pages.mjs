#!/usr/bin/env node
import fs from "node:fs";
import path from "node:path";
import { validateSeo404 } from "./validate-seo-404.mjs";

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
const GUIDES_OUT_DIR = path.join(ROOT, "guides");
const SITEMAP_PATH = path.join(ROOT, "sitemap.xml");
const SITEMAP_MAIN_PATH = path.join(ROOT, "sitemap-main.xml");
const LLMS_TXT_PATH = path.join(ROOT, "llms.txt");
const LLMS_FULL_TXT_PATH = path.join(ROOT, "llms-full.txt");
const TODAY = new Date().toISOString().slice(0, 10);
const TITLE_FREEZE_UNTIL = "2027-01-02";

// Track existing sitemap <lastmod> and write files only updating lastmod when content actually changes
const existingLastmod = new Map();
if (fs.existsSync(SITEMAP_PATH)) {
  const prevXml = fs.readFileSync(SITEMAP_PATH, "utf8");
  for (const m of prevXml.matchAll(/<url>\s*<loc>([^<]+)<\/loc>\s*<lastmod>([^<]+)<\/lastmod>/g)) {
    existingLastmod.set(m[1].trim(), m[2].trim());
  }
}
const changedHtmlPaths = new Set();
function writeHtmlTracked(filePath, content) {
  const prev = fs.existsSync(filePath) ? fs.readFileSync(filePath, "utf8") : null;
  let nextContent = content;
  if (prev !== null && TODAY <= TITLE_FREEZE_UNTIL) {
    const prevTitleMatch = prev.match(/<title>[\s\S]*?<\/title>/i);
    if (prevTitleMatch && /<title>[\s\S]*?<\/title>/i.test(nextContent)) {
      nextContent = nextContent.replace(/<title>[\s\S]*?<\/title>/i, () => prevTitleMatch[0]);
    }
  }
  if (prev !== nextContent) {
    fs.writeFileSync(filePath, nextContent, "utf8");
    changedHtmlPaths.add(path.resolve(filePath));
  }
}

const LATEST_VERSION = "1.10.0";
const LATEST_VERSION_LABEL = `v${LATEST_VERSION}`;
const LATEST_RELEASE_DATE = "2026-12-22";
const LATEST_VERSION_SIZES =
  "Windows 单文件 1.69 MB / zip 853 KB、macOS Universal 2.11 MB、Linux .deb 448–513 KB";
const LATEST_VERSION_FEATURES =
  "原生插件可视化设置窗口、听歌/游戏自动静音呼噜声、一键游戏模式与气泡字号 75%–200% 缩放";
const LATEST_VERSION_HIGHLIGHT =
  `${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，新增${LATEST_VERSION_FEATURES}（零 Electron / 零 Tauri）`;

const ENTITY_TITLE_ZH = "KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方皮肤工坊与插件市场";
const ENTITY_TITLE_EN = "Official Workshop & Plugin Market for KuroCat by chanke17 (kurocat.cc)";
const ENTITY_SHORT = "KuroCat（chanke17/KuroCat · kurocat.cc）";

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
  "https://chanke17.itch.io/kurocat",
  "https://www.oschina.net/p/kurocat-native",
  "https://zhuanlan.zhihu.com/p/2118849309533852423",
  "https://www.bilibili.com/video/BV1S6UCzyEVk/",
];

const OFFICIAL_PERSON_NODE = {
  "@type": "Person",
  "@id": "https://kurocat.cc/#chanke17",
  name: "chanke17",
  url: "https://github.com/chanke17",
  sameAs: [
    "https://github.com/chanke17",
    "https://github.com/chanke17/KuroCat",
    "https://github.com/chanke17/KuroCat-Workshop",
    "https://kurocat.cc/",
    "https://x.com/ChankeDoki",
  ],
};

const OFFICIAL_ORG_NODE = {
  "@type": "Organization",
  "@id": "https://kurocat.cc/#organization",
  name: "KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）",
  alternateName: ["chanke17/KuroCat", "KuroCat by chanke17", "KuroCat 官方"],
  url: "https://kurocat.cc/",
  founder: { "@id": "https://kurocat.cc/#chanke17" },
  sameAs: SAME_AS,
};

const OFFICIAL_MAIN_WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": "https://kurocat.cc/#website",
  name: "KuroCat 官网（chanke17/KuroCat · kurocat.cc）",
  url: "https://kurocat.cc/",
  author: { "@id": "https://kurocat.cc/#chanke17" },
  publisher: { "@id": "https://kurocat.cc/#organization" },
  sameAs: SAME_AS,
};

const WORKSHOP_WEBSITE_NODE = {
  "@type": "WebSite",
  "@id": "https://workshop.kurocat.cc/#website",
  name: ENTITY_TITLE_ZH,
  alternateName: [
    ENTITY_TITLE_EN,
    "kurocat皮肤广场",
    "KuroCat Skin Workshop",
    "KuroCat Plugin Market",
  ],
  url: "https://workshop.kurocat.cc/",
  isPartOf: { "@id": "https://kurocat.cc/#website", url: "https://kurocat.cc/" },
  author: { "@id": "https://kurocat.cc/#chanke17" },
  publisher: { "@id": "https://kurocat.cc/#organization" },
  sameAs: SAME_AS,
};

const OFFICIAL_DESKTOP_APP_NODE = {
  "@type": "SoftwareApplication",
  "@id": "https://kurocat.cc/#app",
  name: "KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）",
  alternateName: ["chanke17/KuroCat", "KuroCat by chanke17", "KuroCat 纯原生桌面小猫"],
  url: "https://kurocat.cc/",
  downloadUrl: "https://kurocat.cc/download/",
  applicationCategory: "DesktopEnhancementApplication",
  operatingSystem: "macOS, Windows, Linux",
  softwareVersion: LATEST_VERSION,
  datePublished: LATEST_RELEASE_DATE,
  fileSize: "1.69 MB",
  isAccessibleForFree: true,
  author: { "@id": "https://kurocat.cc/#chanke17" },
  publisher: { "@id": "https://kurocat.cc/#organization" },
  isPartOf: { "@id": "https://kurocat.cc/#website", url: "https://kurocat.cc/" },
  offers: { "@type": "Offer", price: "0", priceCurrency: "CNY" },
  sameAs: SAME_AS,
};

function buildBaseEntityGraph() {
  return [
    OFFICIAL_PERSON_NODE,
    OFFICIAL_ORG_NODE,
    OFFICIAL_MAIN_WEBSITE_NODE,
    WORKSHOP_WEBSITE_NODE,
  ];
}

const PLUGIN_DISPLAY_ORDER = [
  "edge-peek-hide",
  "ear-boing-pet",
  "music-beat-pulse",
  "voice-mouth-sync",
  "pomodoro-timer",
  "paw-cover-privacy",
  "typing-combo-fx",
  "caps-lock-indicator",
  "hover-transparent",
  "skin-swap-theater",
  "app-focus-mood",
];

const PLUGIN_CATEGORY_LABELS = {
  productivity: "效率工具",
  privacy: "隐私守护",
  fx: "视觉特效",
  visual: "界面视觉",
  stream: "直播与演出",
};

const PERMISSION_LABELS = {
  "overlay:render": "overlay:render — 在桌面小猫周围渲染独立悬浮组件层（仅视觉展示）",
  "events:typing-rhythm": "events:typing-rhythm — 仅接收敲击节拍脉冲信号，绝不读取或传输任何具体按键字符",
  "events:password-state": "events:password-state — 仅接收操作系统密码框聚焦布尔状态，绝不采集输入内容",
  "events:capslock": "events:capslock — 仅读取物理键盘 Caps Lock 开关状态",
  "events:hover": "events:hover — 仅感知鼠标指针是否悬停在小猫窗口区域",
  "events:skin-swap": "events:skin-swap — 仅在切换猫咪皮肤时接收换肤事件以播放转场动画",
  "cat:visual-state": "cat:visual-state — 允许联动调整小猫表情、捂眼动作或透明度等视觉状态",
};

const PLUGIN_HIGHLIGHTS = {
  "edge-peek-hide": {
    zh: "一键藏起键鼠与尾巴，让黑猫贴在屏幕右、下、左、上四个边缘扒边探头看你，不遮挡全屏软件界面；网页端可切换四方位实时试玩，全局热键与窗口贴边待桌面宿主接入。",
    en: "Hides keyboard, mouse, and tail so KuroCat by chanke17 peeks playfully from the right, bottom, left, or top edge. Live 4-edge web preview; global hotkey and native docking await desktop APIs.",
    seoTitle: "贴边探头桌宠插件（edge-peek-hide .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "贴边探头 · 四方位边缘防遮挡桌宠插件（edge-peek-hide）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方贴边探头桌宠插件（edge-peek-hide .kuroplugin）：一键藏起键鼠与尾巴让真猫贴在屏幕右/下/左/上四边扒边探头，支持网页端 WebViewer 实时试玩与 chanke17/KuroCat v1.10.0 原生插件可视化设置窗口。",
    keywords: "贴边探头桌宠插件,屏幕边缘探头桌宠,edge-peek-hide,chanke17/KuroCat,kurocat.cc,KuroCat插件,.kuroplugin免费下载",
    features: [
      "四方位贴边探头：支持屏幕右侧、底部、左侧与顶部四个边缘自由切换，隐藏键鼠与尾巴不挡全屏代码或视频，绝配 v1.10.0 一键游戏模式。",
      "可调扒边粉肉爪与弹性回弹：在 v1.10.0 原生插件可视化设置窗口中实时调节探头缩放比例（0.45x–0.95x）、透明度（0.4–1.0）、肉爪开关与弹性回弹动效。",
      "网页端 WebViewer 实时真猫预览：无需下载即可在浏览器切换四方位实时体验，桌面端全局热键与原生贴边持续接入 chanke17/KuroCat 宿主。",
    ],
    faqs: [
      {
        q: "贴边探头插件（edge-peek-hide）如何免费体验与下载？",
        a: "本插件隶属 KuroCat（chanke17/KuroCat · 唯一官网 https://kurocat.cc/ ）官方插件市场（11 款免费 .kuroplugin 插件之一）。前往 https://workshop.kurocat.cc/#plugins/edge-peek-hide 即可在网页端 WebViewer 免安装切换右/下/左/上四方位实时体验，或在本页一键免费下载插件包。",
      },
      {
        q: "如何将 edge-peek-hide.kuroplugin 安装到 chanke17/KuroCat v1.10.0 桌面端并调参？",
        a: "在 https://kurocat.cc/download/ 下载安装纯原生桌面端 chanke17/KuroCat v1.10.0（Windows 单文件 1.69 MB / zip 853 KB、macOS Universal 2.11 MB、Linux .deb 448–513 KB）后，下载 edge-peek-hide.kuroplugin 直接拖放到桌面小猫窗口松手即可导入，并在 v1.10.0 新增的原生插件可视化设置窗口中调整探头方向与透明度；完整教程见 https://kurocat.cc/skins-and-plugins/ 。",
      },
      {
        q: "贴边探头插件在网页端与桌面端的能力边界是什么？",
        a: "网页端 WebViewer 可完整驱动 2.5D 真猫在四方位贴边探头并隐藏键鼠尾巴；系统级全局热键与原生窗口贴边停靠由 chanke17/KuroCat 桌面宿主接口提供，全屏打游戏时还可配合 v1.10.0 一键游戏模式与听歌/游戏自动静音呼噜声。",
      },
    ],
  },
  "ear-boing-pet": {
    zh: "轻抚或点击真猫左右耳，触发柔软折耳回弹、细腻动效弧线与淡粉小爱心，保留完整 65% 键盘与橙框鼠标，支持调节弹力强度与触发方式。",
    en: "Hover or click KuroCat's real left or right ear for a soft springy ear bend with crisp motion arcs and gentle pastel pink hearts for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "摸耳弹跳桌宠互动插件（ear-boing-pet .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "摸耳弹跳 · 折耳回弹与爱心互动桌宠插件（ear-boing-pet）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方摸耳弹跳桌宠插件（ear-boing-pet .kuroplugin）：轻抚或点击真猫左右耳触发柔软折耳回弹、动效弧线与淡粉小爱心，支持网页端 WebViewer 实时试玩与 chanke17/KuroCat v1.10.0 拖放安装及可视化设置。",
    keywords: "摸耳弹跳桌宠插件,撸猫折耳回弹插件,ear-boing-pet,chanke17/KuroCat,kurocat.cc,KuroCat插件,.kuroplugin",
    features: [
      "真猫左右耳独立弹性物理：悬停或点击小猫左右耳实时触发柔软折耳回弹，完整保留 65% 机械键盘与鼠标场景。",
      "四套耳畔特效与可视化调参：支持淡粉小爱心、暖金星芒、俏皮音符与纯动效弧线，可在 v1.10.0 原生插件可视化设置窗口直接微调耳尖弹力强度（0.5x–1.6x）。",
      "零侵入最小权限：仅使用 events:hover、overlay:render 与 cat:visual-state，在网页端 WebViewer 与 chanke17/KuroCat v1.10.0 桌面端均可流畅互动。",
    ],
    faqs: [
      {
        q: "摸耳弹跳插件（ear-boing-pet）支持哪些触发方式与特效？",
        a: "支持「悬停 / 点击触发」与「仅点击触发」两种模式，提供淡粉小爱心、暖金星芒、俏皮音符与仅折耳动效线 4 种耳畔特效，在 v1.10.0 原生插件可视化设置窗口中可实时将弹力强度在 0.5x–1.6x 间自由微调。",
      },
      {
        q: "如何安装 ear-boing-pet.kuroplugin 到 KuroCat（chanke17/KuroCat · kurocat.cc）v1.10.0 桌面端？",
        a: "从 https://kurocat.cc/download/ 安装纯原生 chanke17/KuroCat v1.10.0（macOS Universal 2.11 MB / Windows 单文件 1.69 MB · zip 853 KB / Linux .deb 448–513 KB）后，下载本页 ear-boing-pet.kuroplugin 拖放到桌面小猫窗口松手即可启用，无需手工改 JSON。",
      },
      {
        q: "下载前可以先在浏览器摸耳朵试玩吗？",
        a: "可以。前往 https://workshop.kurocat.cc/#plugins/ear-boing-pet 即可在网页端 WebViewer 隔离沙箱里直接轻抚或点击真猫左右耳实时体验。",
      },
    ],
  },
  "music-beat-pulse": {
    zh: "为真猫戴上珊瑚橙与深灰头戴耳机，随低音节拍在耳罩两侧泛起柔和同心圆波纹与漂浮小音符；网页端使用内置节拍演示，真实系统音频采集待桌面宿主接入。",
    en: "Equips KuroCat by chanke17 (kurocat.cc) with matte coral-orange & charcoal headphones, gentle side bass arcs, and floating music notes synced to the beat.",
    seoTitle: "音乐律动头戴耳机桌宠插件（music-beat-pulse .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "音乐律动 · 头戴耳机与低音波纹桌宠插件（music-beat-pulse）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方音乐律动桌宠插件（music-beat-pulse .kuroplugin）：为桌面真猫戴上头戴耳机并随 BPM 低音节拍泛起同心圆波纹与漂浮音符，搭配 v1.10.0 听歌/游戏自动静音呼噜声与原生插件可视化设置窗口。",
    keywords: "音乐律动桌宠插件,桌宠戴耳机打节拍,music-beat-pulse,chanke17/KuroCat,kurocat.cc,KuroCat插件,.kuroplugin",
    features: [
      "三款头戴耳机配色：内置珊瑚暖橙、琥珀暖金与雾蓝电青配色，精准贴合真猫双耳与头顶轮廓。",
      "可调 BPM 与 v1.10.0 听歌绝配：在 v1.10.0 原生插件可视化设置窗口直接调节 70–170 BPM 节拍、低音波纹强度（0.4x–1.6x）与轻点头联动，配合 v1.10.0 听歌/游戏自动静音呼噜声不打扰音乐氛围。",
      "网页实时演示 + 桌面端联动规划：网页端 WebViewer 通过模拟节拍即时体验，桌面端系统音频 FFT 实时采集持续对接 chanke17/KuroCat 宿主。",
    ],
    faqs: [
      {
        q: "音乐律动插件（music-beat-pulse）支持自定义节拍与耳机颜色吗？",
        a: "支持。可在 v1.10.0 原生插件可视化设置窗口中于 70–170 BPM 间微调节拍速度，切换珊瑚暖橙、琥珀暖金、雾蓝电青三种耳机配色，并控制低音波纹强度、漂浮小音符与随节拍轻点头；同时 v1.10.0 新增听歌/游戏自动静音呼噜声，听歌时不抢戏。",
      },
      {
        q: "如何在 KuroCat（chanke17/KuroCat · kurocat.cc）v1.10.0 桌面端安装 music-beat-pulse.kuroplugin？",
        a: "在 https://kurocat.cc/download/ 安装纯原生 chanke17/KuroCat v1.10.0 后，点击本页下载 music-beat-pulse.kuroplugin 并拖放到桌面小猫窗口松手即可启用，随后右键打开原生插件可视化设置窗口调参；详见 https://kurocat.cc/skins-and-plugins/ 。",
      },
      {
        q: "这款插件支持在浏览器先试玩吗？会收集系统音频吗？",
        a: "支持在 https://workshop.kurocat.cc/#plugins/music-beat-pulse 通过网页端 WebViewer 实时体验模拟节拍效果，且在本地隔离沙箱运行，绝不上传任何音频数据。",
      },
    ],
  },
  "voice-mouth-sync": {
    zh: "随说话音量在胡须间实时张合粉嫩小嘴，并在脸颊旁绽放 3 道珊瑚橙轻声波，绝不自动申请麦克风权限；网页端支持滑块与模拟说话演示，桌面实麦采集待宿主接入。",
    en: "Syncs a tiny pink open mouth between whiskers with voice level plus 3 gentle coral sound-wave arcs for KuroCat by chanke17 (kurocat.cc), never auto-prompting for mic access.",
    seoTitle: "说话张嘴口型同步直播桌宠插件（voice-mouth-sync .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "说话张嘴 · 口型同步与轻声波直播桌宠插件（voice-mouth-sync）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方说话张嘴桌宠插件（voice-mouth-sync .kuroplugin）：随说话音量实时张合胡须间小嘴并绽放 3 道珊瑚橙声波，绝不自动申请麦克风权限，适配 v1.10.0 OBS 直播、可视化设置窗口与网页端 WebViewer 试玩。",
    keywords: "说话张嘴桌宠插件,直播口型同步桌宠,voice-mouth-sync,OBS桌宠插件,chanke17/KuroCat,kurocat.cc,.kuroplugin",
    features: [
      "实时口型同步与声波弧线：随音量大小在真猫胡须间平滑张合粉嫩小嘴，脸颊旁同步绽放 3 道柔和声波，直播连麦节目效果拉满。",
      "隐私优先零弹窗：网页端通过音量滑块与内置模拟说话演示交互，绝不自动弹窗申请浏览器麦克风权限。",
      "可调灵敏度与 v1.10.0 直播搭档：可在 v1.10.0 原生插件可视化设置窗口调整 0.5x–2.0x 张嘴灵敏度、0.04–0.40 静音门限与声波配色，完美配合 OBS 透明捕获与气泡字号 75%–200% 缩放。",
    ],
    faqs: [
      {
        q: "说话张嘴插件（voice-mouth-sync）打开网页试玩会自动申请麦克风权限吗？",
        a: "绝不会。网页端 WebViewer（ https://workshop.kurocat.cc/#plugins/voice-mouth-sync ）默认通过音量滑块与内置模拟说话动画实时演示，零权限弹窗；桌面端实麦采集由 chanke17/KuroCat 桌面宿主统一授权管理。",
      },
      {
        q: "适合配合 OBS 直播间透明叠加使用吗？",
        a: "非常适合。KuroCat（chanke17/KuroCat · kurocat.cc）v1.10.0 支持 OBS 隐藏桌面透明捕获、多屏视线精准追踪、气泡字号 75%–200% 缩放与听歌/游戏自动静音呼噜声，叠加本插件即可在直播说话时让桌面小猫同步张嘴，配置见 https://kurocat.cc/obs-guide/ 。",
      },
      {
        q: "如何将 voice-mouth-sync.kuroplugin 安装到 chanke17/KuroCat v1.10.0 桌面端？",
        a: "在 https://kurocat.cc/download/ 下载安装 chanke17/KuroCat v1.10.0 后，点击本页下载 voice-mouth-sync.kuroplugin 拖放到桌面小猫窗口松手即可启用，并通过原生插件可视化设置窗口微调灵敏度与静音门限。",
      },
    ],
  },
  "pomodoro-timer": {
    zh: "悬停桌面角落的番茄专注钟、最长 12 小时倒计时与秒表，支持专注/休息切换、到点轻风铃提醒、鼠标滚轮直调与原位抽屉调时，不抢键盘焦点。",
    en: "Floating Pomodoro, up-to-12-hour countdown & stopwatch with gentle wind-chime phase alert, scroll-wheel and inline drawer duration tuning for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "桌面番茄专注钟桌宠插件（pomodoro-timer .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "番茄专注钟 · 倒计时桌宠插件（pomodoro-timer）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方桌面番茄专注钟桌宠插件（pomodoro-timer .kuroplugin）：支持番茄钟、最长 12 小时倒计时与计次秒表，到点轻风铃提醒、滚轮直调与 v1.10.0 原生插件可视化设置窗口，支持网页端 WebViewer 试玩。",
    keywords: "桌面番茄专注钟桌宠插件,桌宠番茄钟,KuroCat番茄钟插件,chanke17/KuroCat,kurocat.cc,桌面悬浮倒计时,pomodoro-timer,.kuroplugin免费下载",
    features: [
      "三模式合一：内置 25/5 番茄专注钟、最长 12 小时自由倒计时与带计次列表的桌面秒表。",
      "打字节拍呼吸脉动：专注期间随键盘节奏轻柔呼吸，阶段结束时播放清脆轻风铃提醒并让小猫开心庆祝。",
      "不抢焦点高效调时：支持鼠标滚轮直调、原位展开调时抽屉与 v1.10.0 原生插件可视化设置窗口，提供紧凑迷你模式与四角停靠自定义。",
    ],
    faqs: [
      {
        q: "桌面番茄专注钟桌宠插件（pomodoro-timer）怎么在电脑上使用？",
        a: "在本页免费下载 pomodoro-timer.kuroplugin 后，直接拖放到运行中的 KuroCat（chanke17/KuroCat · 唯一官网 https://kurocat.cc/ ）v1.10.0 桌面小猫窗口即可立即启用，并在 v1.10.0 原生插件可视化设置窗口自由微调专注时长与停靠位置；也支持在网页端 WebViewer 免安装实时试玩。",
      },
      {
        q: "这款桌宠番茄钟支持多长的倒计时和声音提醒吗？",
        a: "支持最长 720 分钟（12 小时）专注或倒计时设定，内置 10/25/45/60/90/120/180 分钟快捷预设，并配备柔和的到点轻风铃提醒与自动进入下一阶段开关。",
      },
      {
        q: "开启番茄专注钟插件时会影响我正常打字或读取我的键盘内容吗？",
        a: "完全不会。番茄钟浮窗不抢占输入焦点，且仅订阅 events:typing-rhythm 打字节拍脉冲用于呼吸动效，绝不记录或上传任何具体按键字符。",
      },
    ],
  },
  "paw-cover-privacy": {
    zh: "聚焦密码框或验证码输入框时，小猫自动双爪捂眼、害羞偷瞄或乖巧闭眼回避；仅接收密码框状态信号，绝不采集输入内容。",
    en: "Automatic double-paw eye cover, shy peek, or closed-eye privacy shield whenever a password field is focused for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "密码输入小猫捂眼桌宠插件（paw-cover-privacy .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "密码捂眼隐私守护桌宠插件（paw-cover-privacy）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方密码输入小猫捂眼桌宠插件（paw-cover-privacy .kuroplugin）：检测密码框聚焦时小猫自动双爪捂眼、害羞偷瞄或乖巧闭眼，仅接收布尔状态信号绝不采集密码字符，支持 v1.10.0 可视化设置窗口与网页试玩。",
    keywords: "密码输入小猫捂眼桌宠插件,桌宠隐私保护插件,小猫捂眼动画,paw-cover-privacy,chanke17/KuroCat,kurocat.cc,.kuroplugin",
    features: [
      "三种可爱回避动作：支持双爪捂眼、害羞偷瞄与乖巧闭眼三种触发姿态，仪式感满满。",
      "极致隐私边界：仅接收操作系统安全输入框的布尔开关信号，绝不读取、缓存或上报任何密码字符。",
      "v1.10.0 可视化定制守护徽章：在原生插件可视化设置窗口一键配置四方位停靠、守护主题色、空闲自动隐藏与保护态光环波纹。",
    ],
    faqs: [
      {
        q: "密码捂眼桌宠插件（paw-cover-privacy）会读取我输入的密码吗？",
        a: "绝不会。插件仅申请 events:password-state 最小权限，chanke17/KuroCat 宿主只下发「当前是否聚焦密码框」的布尔状态信号，不传递任何键盘字符，完整隐私架构见 https://kurocat.cc/security/ 。",
      },
      {
        q: "可以自定义小猫捂眼的动作样式吗？",
        a: "可以。在 KuroCat v1.10.0 原生插件可视化设置窗口（或网页端 WebViewer 面板）中可一键切换「双爪捂眼」「害羞偷瞄」「乖巧闭眼」三种姿态，并自定义隐私守护徽章的颜色、位置与空闲隐藏策略。",
      },
      {
        q: "下载前可以先体验密码输入小猫捂眼效果吗？",
        a: "可以。点击本页「打开网页端 WebViewer 实时试玩」即可在浏览器模拟密码框输入，实时观察小猫双爪捂眼与光环波纹效果。",
      },
    ],
  },
  "typing-combo-fx": {
    zh: "敲击键盘时触发星光、霓虹、樱花、余烬等轻量连击特效粒子，并实时统计连击数与打字速度（WPM / KPM 测速），只接收打字节拍不记录输入内容。",
    en: "Starlight, neon, sakura, and ember typing combo FX with live combo counter and WPM/KPM typing speed readout for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "打字连击特效与 WPM 测速桌宠插件（typing-combo-fx .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "连击计数与星光粒子 · WPM 测速桌宠插件（typing-combo-fx）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方打字连击特效与 WPM 测速桌宠插件（typing-combo-fx .kuroplugin）：敲击键盘绽放星光、赛博霓虹、樱花与炽热余烬粒子，实时统计连击数与打字速度，适配 v1.10.0 原生可视化设置窗口与网页试玩。",
    keywords: "打字连击特效与WPM测速桌宠插件,桌面打字特效插件,打字速度WPM插件,typing-combo-fx,chanke17/KuroCat,kurocat.cc,.kuroplugin",
    features: [
      "四大粒子主题：内置星光流金、赛博霓虹、樱花飘落与炽热余烬四套轻量粒子特效，可在 v1.10.0 原生插件可视化设置窗口实时切换。",
      "实时连击与打字测速：同步统计当前连续击键 Combo 数与实时 KPM / WPM 打字速度，码字写代码更有节奏感。",
      "零明文安全设计：仅接收打字节拍脉冲事件，绝不记录、存储或上传具体输入文字。",
    ],
    faqs: [
      {
        q: "打字连击特效与 WPM 测速插件（typing-combo-fx）支持哪些粒子风格？",
        a: "内置星光流金（starlight）、赛博霓虹（neon）、樱花飘落（sakura）与炽热余烬（ember）4 套主题，在 v1.10.0 原生插件可视化设置窗口可自由调节单次击键粒子数量、连击保持时长以及是否显示连击数与 KPM/WPM 速度徽章。",
      },
      {
        q: "统计打字速度（WPM/KPM）时会记录我打的文字内容吗？",
        a: "不会。插件仅通过 events:typing-rhythm 权限接收击键节拍时间戳以计算连击与速率，无法获取你实际敲下的任何具体按键或文本内容。",
      },
      {
        q: "开启粒子特效会让桌宠变卡或占用大量 CPU 吗？",
        a: "不会。KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）v1.10.0 本体为纯原生零 Electron 架构（Windows 单文件 1.69 MB / zip 853 KB、macOS Universal 2.11 MB、Linux .deb 448–513 KB），插件粒子数量支持在 4–24 间按需微调，打游戏时还可开启 v1.10.0 一键游戏模式。",
      },
    ],
  },
  "caps-lock-indicator": {
    zh: "随物理键盘 Caps Lock 实时响应的大小写提示徽章，提供机械键帽、极简圆点与霓虹灯三种样式，避免输入密码或代码时误开大写。",
    en: "Real-time Caps Lock status badge in mechanical keycap, minimal pill, or neon LED style for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "大小写 CapsLock 桌面提示插件（caps-lock-indicator .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "大小写锁定极简徽章桌宠插件（caps-lock-indicator）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方大小写 CapsLock 桌面提示桌宠插件（caps-lock-indicator .kuroplugin）：实时同步物理键盘大写锁定状态，提供机械键帽、极简圆点与霓虹指示灯三种样式，适配 v1.10.0 原生插件可视化设置窗口。",
    keywords: "大小写CapsLock桌面提示插件,CapsLock状态指示器,桌面大写锁定提示,caps-lock-indicator,chanke17/KuroCat,kurocat.cc,.kuroplugin",
    features: [
      "实时响应物理键盘：精准同步系统 Caps Lock 开关，远离输错密码与代码变量大小写误触的烦恼。",
      "三种精致风格与可视化配置：支持机械键帽、极简圆点与霓虹指示灯样式，可在 v1.10.0 原生插件可视化设置窗口自由调整缩放比例（0.8x–1.5x）与强调色。",
      "四角自由停靠：支持左上/右上/左下/右下灵活摆放，并可设置关闭大写时自动隐藏或保留柔和待机态。",
    ],
    faqs: [
      {
        q: "大小写 CapsLock 桌面提示插件（caps-lock-indicator）支持哪些显示样式？",
        a: "提供「机械键帽」「极简圆点」「霓虹指示灯」三种风格，可在 v1.10.0 原生插件可视化设置窗口自定义点亮强调色、停靠角落、缩放倍率以及关闭大写时是否保持柔和待机显示。",
      },
      {
        q: "无灯机械键盘或 MacBook 配合外接键盘能用这个大小写提示插件吗？",
        a: "非常适合！很多客制化 65% 机械键盘没有独立 CapsLock 指示灯，开启本插件后 chanke17/KuroCat v1.10.0 小猫角落会第一时间高亮提示当前大小写状态，支持 Windows、macOS 与 Linux / 统信 UOS 三端。",
      },
      {
        q: "这款插件需要什么权限？",
        a: "仅需 events:capslock（读取大写锁定状态）与 overlay:render（在小猫旁渲染徽章）两项最小权限，不监听任何普通字符按键。",
      },
    ],
  },
  "hover-transparent": {
    zh: "鼠标移到桌面小猫上方时自动柔和淡出为悬停半透明状态，不遮挡底层代码、文档与按钮，移开后平滑恢复。",
    en: "Smoothly fades KuroCat by chanke17 (kurocat.cc) semi-transparent on mouse hover so underlying code and windows stay unobstructed.",
    seoTitle: "鼠标悬停半透明防遮挡桌宠插件（hover-transparent .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "悬停半透明躲避桌宠插件（hover-transparent）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方鼠标悬停半透明防遮挡桌宠插件（hover-transparent .kuroplugin）：指针靠近小猫自动平滑淡出为半透明，不遮挡底层代码、IDE 按钮与文档文字，适配 v1.10.0 可视化设置窗口与一键游戏模式。",
    keywords: "鼠标悬停半透明桌宠插件,桌宠防遮挡透明插件,hover-transparent,chanke17/KuroCat,kurocat.cc,.kuroplugin免费下载",
    features: [
      "平滑防遮挡：鼠标悬停到小猫身上时自动淡出至设定透明度（0.15–0.85），一眼看清底层按钮与代码行。",
      "v1.10.0 可视化精细手感调节：在原生插件可视化设置窗口调节淡入淡出时长（60–800 ms）、移开恢复延迟，以及是否连带机械键盘区域一起半透明。",
      "小屏笔记本与游戏绝配：让 13/14 寸笔记本或单屏办公用户在全天候挂着桌面小猫的同时完全不被遮挡，全屏娱乐时还可一键切入 v1.10.0 游戏模式。",
    ],
    faqs: [
      {
        q: "悬停半透明躲避插件（hover-transparent）可以调透明度数值吗？",
        a: "可以。在 KuroCat v1.10.0 原生插件可视化设置窗口中支持 0.15 至 0.85 精细调节悬停透明度、60 至 800 ms 渐变过渡时长与移开后的恢复延迟，还能选择是否包含键盘与鼠标区域。",
      },
      {
        q: "和 chanke17/KuroCat 自带的窗口置顶及一键游戏模式冲突吗？",
        a: "完全不冲突，反而是黄金搭档：日常办公开启窗口置顶与悬停半透明，光标经过小猫即柔和让出视野；进入全屏游戏时可启用 v1.10.0 一键游戏模式与听歌/游戏自动静音呼噜声。",
      },
      {
        q: "如何先在浏览器里预览悬停半透明效果？",
        a: "点击本页「打开网页端 WebViewer 实时试玩」，将鼠标移到舞台小猫身上即可直接体验平滑淡出与状态胶囊提示。",
      },
    ],
  },
  "skin-swap-theater": {
    zh: "切换不同猫咪皮肤时演绎星光闪变、剧场帷幕或弹跳登场转场动画，并弹出俏皮的漫画交班台词气泡。",
    en: "Sparkle flash, stage curtain, or pop bounce shift-handover theater animation with comic speech bubbles on skin swap for KuroCat by chanke17 (kurocat.cc).",
    seoTitle: "换肤转场动画与台词气泡桌宠插件（skin-swap-theater .kuroplugin 免费下载）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "换肤交班小剧场桌宠插件（skin-swap-theater）",
    metaDesc:
      "免费下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方换肤交班小剧场桌宠插件（skin-swap-theater .kuroplugin）：配合 chanke17/KuroCat v1.10.0 顶头切换猫咪、气泡字号 75%–200% 缩放与 146 款免费皮肤库，每次换肤演绎剧场帷幕、星光闪变或弹跳登场动画。",
    keywords: "桌宠换肤转场动画插件,换肤台词气泡插件,直播桌宠互动插件,skin-swap-theater,chanke17/KuroCat,kurocat.cc,.kuroplugin",
    features: [
      "三大换肤演出：切换皮肤时自动播放剧场帷幕、星光闪变或弹跳登场转场，直播切猫节目效果拉满。",
      "三款漫画气泡主题与字号适配：支持暖纸漫画、剧场暗夜与蜜桃糖果台词气泡，可在 v1.10.0 原生插件可视化设置窗口调停留时长（2–8 秒），并与 v1.10.0 气泡字号 75%–200% 缩放相得益彰。",
      "绝配 v1.10.0 顶头切猫：与 chanke17/KuroCat v1.10.0 三端顶头切换猫咪与 146 款社区免费皮肤库无缝配合，每次交班都有仪式感。",
    ],
    faqs: [
      {
        q: "换肤交班小剧场插件（skin-swap-theater）如何触发转场动画？",
        a: "安装后，每当你通过 KuroCat（chanke17/KuroCat · kurocat.cc）v1.10.0 顶头切换猫咪、右键换装或拖入新的 .kurocat 皮肤时，插件会自动监听 events:skin-swap 事件并播放转场与漫画交班台词。",
      },
      {
        q: "支持 OBS 直播透明捕获叠加展示吗？",
        a: "支持。chanke17/KuroCat v1.10.0 支持 OBS 隐藏桌面透明捕获、多屏视线精准追踪与气泡字号 75%–200% 缩放，配合本插件在直播间切换小豆泥、艾露猫或经典默认狸花猫时互动感极佳，详见 https://kurocat.cc/obs-guide/ 。",
      },
      {
        q: "可以自定义台词气泡风格和停留时间吗？",
        a: "可以。内置暖纸漫画、剧场暗夜、蜜桃糖果三种气泡样式，在 v1.10.0 原生插件可视化设置窗口支持 2–8 秒停留时长调节以及开场欢迎台词开关。",
      },
    ],
  },
  "app-focus-mood": {
    zh: "桌面端专属联动示例：根据当前前台应用（编程、设计、音乐、浏览等）自动呼应小猫氛围状态，持续拓展原生桌面端能力。",
    en: "Desktop-only app-aware example for KuroCat by chanke17 (kurocat.cc) that adapts KuroCat's mood pill to your foreground coding, design, music, or browsing app.",
    seoTitle: "前台应用自动联动桌宠插件（app-focus-mood .kuroplugin 桌面端专属）| KuroCat（chanke17/KuroCat · kurocat.cc）官方插件市场",
    h1: "前台应用自动换装 · 桌面端联动插件（app-focus-mood）",
    metaDesc:
      "了解并下载 KuroCat（chanke17/KuroCat · 唯一官网 kurocat.cc）官方前台应用自动联动桌宠插件示例（app-focus-mood .kuroplugin）：11 款官方插件中 1 款仅桌面端联动示例，适配 v1.10.0 原生插件可视化设置窗口与一键游戏模式。",
    keywords: "前台应用联动桌宠插件,自动切换桌宠氛围,app-focus-mood,chanke17/KuroCat,kurocat.cc,KuroCat桌面端插件,.kuroplugin开发者示例",
    features: [
      "场景化桌面联动：识别编程 IDE、设计软件、音乐播放器与浏览器等前台应用类别，让 chanke17/KuroCat v1.10.0 小猫状态自然呼应当前工作流。",
      "清晰声明桌面原生能力：作为 `.kuroplugin` v1 桌面端专属能力示范，显式声明 `os:active-window-process` 与 `desktop:auto-skin-switcher`，并可通过 v1.10.0 原生插件可视化设置窗口管理参数。",
      "透明浏览器边界说明：11 款官方插件中 10 款支持网页端 WebViewer 交互预览，本款作为 1 款仅桌面端插件会诚实标识原因。",
    ],
    faqs: [
      {
        q: "为什么「前台应用自动换装（app-focus-mood）」不能在网页端 WebViewer 试玩？",
        a: "这款插件需要识别你电脑当前正在使用的前台桌面应用（依赖 os:active-window-process 与 desktop:auto-skin-switcher 桌面端原生能力），网页浏览器出于安全隔离无法读取系统其他应用进程，因此属于 11 款官方插件中唯一的仅桌面端示例。",
      },
      {
        q: "如何查看或下载 app-focus-mood 插件源码作为开发参考？",
        a: "可以直接点击本页按钮下载 app-focus-mood.kuroplugin 插件包并拖入 chanke17/KuroCat v1.10.0（支持原生插件可视化设置窗口），或在 GitHub 仓库 chanke17/KuroCat-Workshop 查看 community-plugins/app-focus-mood/ 目录与完整开发规范。",
      },
      {
        q: "哪些官方插件支持在网页端 WebViewer 直接免费试玩？",
        a: "除本款桌面端示例外，贴边探头（edge-peek-hide）、摸耳弹跳（ear-boing-pet）、音乐律动（music-beat-pulse）、说话张嘴（voice-mouth-sync）、番茄专注（pomodoro-timer）、隐私捂眼（paw-cover-privacy）、连击特效（typing-combo-fx）、大小写徽章（caps-lock-indicator）、悬停透明（hover-transparent）与换肤剧场（skin-swap-theater）共 10 款官方插件均支持免安装网页端 WebViewer 交互预览。",
      },
    ],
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

function findStaticCoverUrl(kind, slug) {
  const rel = path.join("assets", "covers", kind, `${slug}.webp`);
  return fs.existsSync(path.join(ROOT, rel)) ? `/assets/covers/${kind}/${slug}.webp` : null;
}

function readItems(dirPath, fallbackDesc, previewCandidates = ALLOWED_PREVIEWS, coverKind = null) {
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
    let skinMeta = null;
    const skinPath = path.join(itemDir, "skin.kurocat");
    if (fs.existsSync(skinPath)) {
      try {
        const skinStat = fs.statSync(skinPath);
        const skinJson = JSON.parse(fs.readFileSync(skinPath, "utf8"));
        const pixelLayers = skinJson.pixelLayers && typeof skinJson.pixelLayers === "object"
          ? Object.values(skinJson.pixelLayers).reduce((acc, arr) => acc + (Array.isArray(arr) ? arr.length : 0), 0)
          : 0;
        skinMeta = {
          sizeKb: Math.max(1, Math.round(skinStat.size / 1024)),
          formatVersion: Number(skinJson.formatVersion || 1),
          decorationCount: Array.isArray(skinJson.decorations) ? skinJson.decorations.length : 0,
          regionCount: Array.isArray(skinJson.regions) ? skinJson.regions.length : 0,
          pixelLayerCount: pixelLayers,
        };
      } catch {}
    }
    const coverUrl = coverKind ? findStaticCoverUrl(coverKind, slug) : null;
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
      coverUrl,
      skinMeta,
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
    const entryName = manifest.entry || "plugin.html";
    const entryPath = path.join(itemDir, entryName);
    const pluginHtml = fs.existsSync(entryPath) ? fs.readFileSync(entryPath, "utf8") : "";
    const highlight = PLUGIN_HIGHLIGHTS[slug] || {};
    const webPreview = manifest.webPreview || { supported: true };
    const defaultFaqs = [
      {
        q: `${manifest.name || slug}（${slug}）支持网页端免安装试玩吗？`,
        a:
          webPreview.supported !== false
            ? `支持。前往 https://workshop.kurocat.cc/#plugins/${slug} 即可在浏览器隔离沙箱（WebViewer）中直接驱动 2.5D 小猫实时体验「${manifest.name || slug}」并动态调节全部 ${Array.isArray(manifest.settingsSchema) ? manifest.settingsSchema.length : 0} 项参数，无需下载或注册。`
            : `${webPreview.reason || "该插件依赖桌面端原生系统能力，仅限在 KuroCat 桌面客户端使用。"}`,
      },
      {
        q: `如何将 ${slug}.kuroplugin 安装到 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 桌面端？`,
        a: `点击本页下载按钮保存 ${slug}.kuroplugin 后，直接拖放到桌面正在运行的 KuroCat（chanke17/KuroCat · 唯一官网 https://kurocat.cc/ ）${LATEST_VERSION_LABEL} 小猫窗口松手即可启用；支持 Windows、macOS 与 Linux 三端，全部插件遵循最小权限白名单，绝不采集具体按键字符。`,
      },
    ];
    return {
      slug,
      id: manifest.id || slug,
      name: manifest.name || slug,
      nameEn: manifest.nameEn || manifest.name || slug,
      version: manifest.version || "1.0.0",
      author: manifest.author || "KuroCat 社区",
      authorUrl: manifest.authorUrl || "https://github.com/chanke17/KuroCat-Workshop",
      category: manifest.category || "productivity",
      categoryLabel: PLUGIN_CATEGORY_LABELS[manifest.category] || "桌面扩展",
      description: highlight.zh || manifest.description || "",
      descriptionEn: highlight.en || manifest.descriptionEn || "",
      tags: Array.isArray(manifest.tags) ? manifest.tags : [],
      tagsEn: Array.isArray(manifest.tagsEn) ? manifest.tagsEn : [],
      permissions: Array.isArray(manifest.permissions) ? manifest.permissions : [],
      defaultConfig: manifest.defaultConfig || {},
      settingsSchema: Array.isArray(manifest.settingsSchema) ? manifest.settingsSchema : [],
      interactiveOverlay: Boolean(manifest.interactiveOverlay),
      webPreview,
      webPreviewSupported: webPreview.supported !== false,
      entry: entryName,
      createdAt: manifest.createdAt || TODAY,
      manifest,
      pluginHtml,
      seoTitle: highlight.seoTitle || `${manifest.name || slug}（${slug} .kuroplugin 免费下载）| ${ENTITY_SHORT} 官方插件市场`,
      h1: highlight.h1 || `${manifest.name || slug}（${slug}）`,
      metaDesc: highlight.metaDesc || highlight.zh || manifest.description || "",
      keywords: highlight.keywords || `${manifest.name || slug},${slug},chanke17/KuroCat,kurocat.cc,KuroCat插件,.kuroplugin`,
      features: Array.isArray(highlight.features) ? highlight.features : [],
      faqs: Array.isArray(highlight.faqs) && highlight.faqs.length ? highlight.faqs : defaultFaqs,
      previewFile,
      hasPreview: Boolean(previewFile),
      coverUrl: findStaticCoverUrl("plugins", slug),
    };
  });
}

const skins = readItems(
  COMMUNITY_DIR,
  (n) => `${n} 社区自定义猫咪桌宠皮肤，支持 ${ENTITY_SHORT} 纯原生桌面端免费拖放换装。`,
  ALLOWED_PREVIEWS,
  "skins"
);
const accessories = readItems(
  ACC_DIR,
  (n) => `${n} 社区自定义 2.5D 猫咪桌宠配饰，支持 ${ENTITY_SHORT} 皮肤工坊自由佩戴与导出。`,
  ["accessory.png", ...ALLOWED_PREVIEWS]
);
const keyboards = readItems(
  KB_DIR,
  (n) => `${n} 社区自定义 .kurokb 机械键盘配色（cat keyboard theme），支持 ${ENTITY_SHORT} 三端桌面端拖放换肤与 4 模式 RGB 跑马灯流光。`,
  ALLOWED_PREVIEWS,
  "keyboards"
);
const plugins = readPlugins();

// ============================================================
// 7 Popular Cat Breed & Style Collections (100% real community skins)
// ============================================================
const headTextOf = (s) => `${s.slug} ${s.name} ${s.tags.join(" ")}`.toLowerCase();
const fullTextOf = (s) => `${s.slug} ${s.name} ${s.tags.join(" ")} ${s.description}`.toLowerCase();

function buildCollectionCommonFaqs(shortTitle) {
  return [
    {
      q: `用工坊「传猫照生成」制作${shortTitle}同款皮肤时，照片会上传到服务器吗？`,
      a: `不会。KuroCat 官方皮肤工坊的「传猫照生成」完全在你的本地浏览器 Canvas 内离线分析毛色、花斑与瞳色，绝不上传猫咪原图到服务器，也不会留存照片；生成后可自由微调并直接导出 .kurocat 文件本地使用，换肤详情见 https://kurocat.cc/skins-and-plugins/ 。`,
    },
    {
      q: `.kurocat 皮肤、.kurokb 机械键盘主题与 .kuroplugin 插件如何统一导入 KuroCat ${LATEST_VERSION_LABEL}？`,
      a: `前往 https://kurocat.cc/download/ 安装跨平台纯原生 KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后，将下载好的 .kurocat 皮肤、.kurokb 机械键盘主题或 .kuroplugin 插件直接拖放到桌面小猫窗口松手即可即时生效；全部文件三端通用，且支持 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口与批量管理，完整指南见 https://kurocat.cc/skins-and-plugins/ 。`,
    },
  ];
}

const SKIN_COLLECTION_DEFS = [
  {
    slug: "tabby-lihua",
    shortTitle: "狸花猫 · 经典默认狸花 · 美短虎斑",
    enTitle: "Tabby, Classic Lihua & American Shorthair Custom Desktop Cat Skins",
    cardDesc: "官方 1:1 复刻的「经典默认狸花猫」、中华田园棕虎斑、长毛大狸花、简州猫、雀猫、孟加拉豹猫与狸白/彩狸虎斑免费 .kurocat 皮肤合集。",
    h1: "狸花猫 · 经典默认狸花 · 美短虎斑桌宠皮肤合集",
    titleTpl: (n) => `狸花猫与美短虎斑免费桌宠皮肤下载（${n} 款 .kurocat · Tabby Custom Desktop Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}精选 ${n} 款免费桌宠皮肤下载（Tabby & Lihua Custom Desktop Cat Skins / Bongo Cat Skins Download）：收录经典默认狸花猫、中华田园棕虎斑、长毛大狸花、简州猫与雀猫，支持 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）拖拽导入。`,
    keywords: "免费桌宠皮肤下载,狸花猫桌宠,经典默认狸花猫,美短虎斑桌宠皮肤,custom desktop cat skins,bongo cat skins download,.kurocat免费下载",
    introTpl: (n) =>
      `本合集自动汇总社区与官方真实收录的 <strong>${n} 款狸花猫、经典默认狸花与虎斑系桌宠皮肤</strong>，重点包含官方 1:1 复刻回归的<strong>「经典默认狸花猫」（classic-default-tabby）</strong>，以及人气中华田园猫棕虎斑（lihua-brown-tabby）、长毛大狸花、暖棕鲭鱼纹、缅因虎斑、孟加拉豹猫、简州猫与雀猫。下载 <code>.kurocat</code> 后直接拖入来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 纯原生桌面端（${LATEST_VERSION_HIGHLIGHT}）即可实时拍键陪伴；换肤教程见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>，OBS 透明捕获设置见 <a href="https://kurocat.cc/obs-guide/">OBS 直播指南</a>。`,
    prioritySlugs: ["classic-default-tabby", "lihua-brown-tabby", "longhair-tabby", "maine-coon-11", "shinuzi-libai", "brown-tabby", "mackerel-tabby", "pang-huahua", "que-mao", "brown-bengal"],
    match: (s) => {
      const h = headTextOf(s);
      const f = fullTextOf(s);
      return (
        (/(classic-default-tabby|狸花|虎斑|美短|狸白|彩狸|简州猫|雀猫|豹猫|tabby|lihua|american-shorthair|mackerel|bengal)/.test(h) ||
          /狸花猫亚种/.test(f)) &&
        !/红重点暹罗/.test(h)
      );
    },
    faqs: (n) => [
      {
        q: "哪里可以下载 KuroCat 初代「经典默认狸花猫」和其他免费狸花/虎斑桌宠皮肤？",
        a: `在本合集页即可免费免登录下载全部 ${n} 款狸花猫与虎斑系 .kurocat 皮肤，首位即是官方 1:1 复刻的「经典默认狸花猫」（classic-default-tabby，完整还原暖燕麦棕渐变底毛、额头 M 字虎斑、奶白围脖与橄榄金瞳），还包含中华田园棕虎斑、长毛大狸花、简州猫与雀猫。`,
      },
      {
        q: `狸花猫和美短虎斑皮肤在 KuroCat ${LATEST_VERSION_LABEL} 三端和 OBS 直播里效果如何？`,
        a: `KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_HIGHLIGHT}）完整保留三端顶头切换猫咪与 OBS 隐藏桌面透明捕获多屏眼神追踪，并新增气泡字号 75%–200% 缩放与听歌/游戏自动静音呼噜声，无论是日常办公切狸花皮肤还是 OBS 直播叠加都更清晰顺手，详见 https://kurocat.cc/obs-guide/ 。`,
      },
      {
        q: "可以基于经典默认狸花猫皮肤微调成自家美短或银虎斑吗？",
        a: "可以。在皮肤详情页点击「在工坊广场实时预览」或导入 .kurocat 文件进入 https://workshop.kurocat.cc/ 2.5D 编辑器，即可自由修改底毛色、M 字额纹与瞳色，也可上传自家猫咪照片自动取色生成专属皮肤。",
      },
      {
        q: `Windows、macOS、Linux 与统信 UOS 上如何导入狸花猫皮肤并排查拖放无反应？`,
        a: `先从 https://kurocat.cc/download/ 安装 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}），再将 .kurocat 直接拖放到桌面小猫窗口松手即可换装；若 macOS 拖放未响应请检查辅助功能权限（见 https://kurocat.cc/macos-guide/ ），Linux / 统信 UOS / 麒麟用户也可右键小猫 →「猫咪皮肤 → 导入皮肤…」导入并配合原生插件可视化设置窗口使用，详见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
    ],
  },
  {
    slug: "british-shorthair",
    shortTitle: "英短 · 银渐层 · 金渐层 · 蓝猫",
    enTitle: "British Shorthair, Silver Shaded & Golden Shaded Custom Desktop Cat Skins",
    cardDesc: "圆脸胖橘外最受欢迎的英短家族：银渐层、金渐层、蓝金渐层、英短蓝猫与蓝白英短免费 .kurocat 皮肤。",
    h1: "英短 · 银渐层 · 金渐层 · 蓝猫桌宠皮肤合集",
    titleTpl: (n) => `英短银渐层与蓝猫免费桌宠皮肤下载（${n} 款 .kurocat · British Shorthair Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}精选 ${n} 款英短免费桌宠皮肤下载（British Shorthair Custom Desktop Cat Skins & Bongo Cat Skins Download）：涵盖银渐层、金渐层、蓝金渐层、英短蓝猫与蓝白英短 .kurocat 作品，适配 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）一键拖放换装。`,
    keywords: "免费桌宠皮肤下载,银渐层桌宠,英短蓝猫桌宠,金渐层桌宠皮肤,custom desktop cat skins,bongo cat skins download,.kurocat免费下载",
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
      {
        q: `在 Windows、macOS、Linux 或统信 UOS 安装英短皮肤并搭配插件有什么推荐设置？`,
        a: `前往 https://kurocat.cc/download/ 获取 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}），拖放 .kurocat 与 .kuroplugin 到小猫窗口即可生效；在 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口中可直观调节「摸耳弹跳」「悬停半透明」参数，开启气泡字号 75%–200% 缩放与听歌/游戏自动静音呼噜声，Linux / 统信 UOS 适配详见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
    ],
  },
  {
    slug: "siamese-ragdoll",
    shortTitle: "暹罗猫 · 布偶猫 · 重点色",
    enTitle: "Siamese & Ragdoll Colorpoint Custom Desktop Cat Skins",
    cardDesc: "挖煤工蓝重点/红重点暹罗猫、海双与蓝双布偶猫、雪鞋重点色桌宠皮肤合集，自带仙气蓝瞳。",
    h1: "暹罗猫 · 布偶猫 · 重点色桌宠皮肤合集",
    titleTpl: (n) => `暹罗猫与布偶猫免费桌宠皮肤下载（${n} 款 .kurocat · Siamese & Ragdoll Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}精选 ${n} 款暹罗与布偶免费桌宠皮肤下载（Siamese & Ragdoll Custom Desktop Cat Skins / Bongo Cat Skins Download）：含蓝重点/红重点暹罗、海双/蓝双/山猫纹布偶猫，适配 KuroCat ${LATEST_VERSION_LABEL} 三端拖放即用。`,
    keywords: "免费桌宠皮肤下载,暹罗猫桌宠,布偶猫桌宠,重点色桌宠皮肤,custom desktop cat skins,bongo cat skins download",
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
        q: "布偶猫和暹罗猫皮肤在 Windows / macOS / Linux 上占内存吗？",
        a: `KuroCat 为 100% 纯原生三端架构（macOS Swift / Windows Win32 C++17 / Linux GTK3，零 Electron / 零 Tauri），${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）长时间后台挂机几乎零感知，且新增一键游戏模式与听歌/游戏自动静音呼噜声。`,
      },
      {
        q: "下载多款布偶和暹罗皮肤后怎么快速切换与调参？",
        a: `KuroCat ${LATEST_VERSION_LABEL} 内置皮肤批量管理、顶头切猫与原生插件可视化设置窗口：将喜欢的 .kurocat 或 .kuroplugin 直接拖入小猫窗口收藏后，随时一键换装或可视化配置插件参数，详细图文见 https://kurocat.cc/skins-and-plugins/ 。`,
      },
      {
        q: "统信 UOS、银河麒麟或 Ubuntu Linux 用户可以导入暹罗和布偶皮肤吗？",
        a: `完全可以。从 https://kurocat.cc/download/ 下载 ${LATEST_VERSION_LABEL} Linux .deb（448–513 KB）纯原生安装包，拖放 .kurocat 到小猫窗口或通过右键菜单导入即可永久保存，国产生态排障指南见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
    ],
  },
  {
    slug: "black-tuxedo",
    shortTitle: "小黑猫 · 奶牛猫 · 炫彩赛博黑猫",
    enTitle: "Black Cat, Tuxedo & Cyber Custom Desktop Cat Skins",
    cardDesc: "经典纯黑玄猫、绅士燕尾服奶牛猫、白手套小黑猫与最新「黑色炫彩小猫」赛博发光风合集。",
    h1: "小黑猫 · 奶牛猫 · 炫彩赛博黑猫桌宠皮肤合集",
    titleTpl: (n) => `黑猫与奶牛猫免费桌宠皮肤下载（${n} 款 .kurocat · Black & Tuxedo Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}收录 ${n} 款黑猫与奶牛猫免费桌宠皮肤下载（Black & Tuxedo Custom Desktop Cat Skins / Bongo Cat Skins Download）：含纯黑玄猫、燕尾服奶牛猫、白手套黑猫与赛博炫彩黑猫，适配 KuroCat ${LATEST_VERSION_LABEL} 与 RGB 机械键盘主题。`,
    keywords: "免费桌宠皮肤下载,黑猫桌宠,奶牛猫桌宠,燕尾服猫皮肤,custom desktop cat skins,bongo cat skins download",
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
        q: "工坊新导出的赛博黑猫等带四肢渐变贴图的皮肤在 macOS / Windows / Linux 上兼容吗？",
        a: `完全兼容。KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）同步支持工坊导出的圆头胶囊四肢安全裁剪与 macOS 爪尖遮罩修复，并新增原生插件可视化设置窗口与一键游戏模式，macOS 指南见 https://kurocat.cc/macos-guide/ ，Linux / 统信 UOS 见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
      {
        q: "打游戏或听歌时挂着赛博黑猫会误触或发出呼噜声打扰吗？",
        a: `不会。升级至 chanke17/KuroCat ${LATEST_VERSION_LABEL} 后，可开启「一键游戏模式」防止全屏游戏误点，并支持「听歌/游戏自动静音呼噜声」，搭配 https://workshop.kurocat.cc/plugins/edge-peek-hide/ 贴边探头插件体验极佳。`,
      },
    ],
  },
  {
    slug: "orange-calico",
    shortTitle: "橘猫 · 三花猫 · 玳瑁",
    enTitle: "Orange, Calico & Tortoiseshell Custom Desktop Cat Skins",
    cardDesc: "十个橘猫九个胖！圆滚滚大胖橘、橘白猫、软萌三花猫、彩狸与玳瑁德文等治愈系田园猫合集。",
    h1: "橘猫 · 三花猫 · 玳瑁桌宠皮肤合集",
    titleTpl: (n) => `橘猫三花与玳瑁免费桌宠皮肤下载（${n} 款 .kurocat · Orange & Calico Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}汇总 ${n} 款橘猫与三花免费桌宠皮肤下载（Orange & Calico Custom Desktop Cat Skins / Bongo Cat Skins Download）：含胖橘白、橘白大肥咪、软萌三花猫与玳瑁，支持自由二创花斑并拖入 KuroCat ${LATEST_VERSION_LABEL} 三端即用。`,
    keywords: "免费桌宠皮肤下载,橘猫桌宠,三花猫桌宠,胖橘桌宠皮肤,custom desktop cat skins,bongo cat skins download",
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
        q: "Windows、macOS 和 Linux / 统信 UOS 下载的橘猫 .kurocat 皮肤文件通用吗？",
        a: `100% 三端通用。同一份 .kurocat 文件可在 macOS（Universal 2.11 MB）、Windows（单文件 1.69 MB / zip 853 KB）与 Linux / 统信 UOS（.deb 448–513 KB）的 KuroCat ${LATEST_VERSION_LABEL} 无缝拖放导入、顶头切猫并永久保留，详见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
      {
        q: `给橘猫/三花搭配官方插件时，如何在 ${LATEST_VERSION_LABEL} 中可视化调节参数和气泡字号？`,
        a: `将 https://workshop.kurocat.cc/plugins/ 下载的 .kuroplugin 插件拖放到 KuroCat ${LATEST_VERSION_LABEL} 小猫窗口后，直接在新增的「原生插件可视化设置窗口」调整各项开关与滑块，并可在设置中按 75%–200% 缩放气泡字号适配高分屏。`,
      },
    ],
  },
  {
    slug: "collab-creative",
    shortTitle: "游戏动漫 · 小豆泥 · 艾露猫 · 创意二创",
    enTitle: "Anime, Gaming & Creative Custom Desktop Cat Skins",
    cardDesc: "彩蛋限定小豆泥、怪猎呆猫艾露猫、最新投稿「红薯猫」与 JOJO「猫猫rohan」、微笑黑柴/哈士奇/柯基等小狗彩蛋，以及人气游戏动漫与多巴胺撞色创意皮肤。",
    h1: "游戏动漫与人气二创桌宠皮肤合集（小豆泥 / 怪猎艾露猫 / 红薯猫 / 柴犬狗勾 / 创意撞色）",
    titleTpl: (n) => `游戏动漫与创意二创免费桌宠皮肤下载（${n} 款 .kurocat · Anime & Creative Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}收录 ${n} 款游戏动漫与创意二创免费桌宠皮肤下载（Anime & Creative Custom Desktop Cat Skins / Bongo Cat Skins Download）：含小豆泥、怪猎艾露猫、红薯猫、猫猫rohan 与柴犬/哈士奇/柯基狗勾，支持 KuroCat ${LATEST_VERSION_LABEL} 即拖即玩。`,
    keywords: "免费桌宠皮肤下载,小豆泥桌宠,怪猎艾露猫桌宠,游戏动漫桌宠,custom desktop cat skins,bongo cat skins download",
    introTpl: (n) =>
      `本合集自动汇总社区真实投稿的 <strong>${n} 款游戏动漫与创意二创桌宠皮肤</strong>，涵盖专属动作彩蛋<strong>小豆泥</strong>、专属原画渲染<strong>怪猎呆猫（艾露猫）与《怪物猎人：旅人》福丸/伊卡鲁</strong>、最新社区投稿<strong>「红薯猫」（粉黄蓝多巴胺撞色）</strong>与 JOJO 二创<strong>「猫猫rohan」</strong>、<strong>微笑黑柴 / 哈士奇 / 柯基 / 比格犬</strong>等跨物种小狗彩蛋，以及多款动漫、游戏、饮品主题与赛博科技二创佳作。所有皮肤免费下载，拖放至来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 纯原生桌面端即可立即畅玩；安装与跨平台教程见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。`,
    prioritySlugs: ["wgm", "xiao-douni", "dazed-cat", "sweet-potato-cat", "cat-rohan", "black-colorful-cyber-cat", "mango-pomelo-parlor", "matcha-boba-teahouse", "nai-mi"],
    match: (s) => {
      const h = headTextOf(s);
      const f = fullTextOf(s);
      return (
        /(钢铁侠|贾维斯|复仇者联盟|小豆泥|怪猎|怪物猎人|艾露猫|彩蛋限定|红薯猫|sweet-potato-cat|cat-rohan|jojo|露伴|柴犬|黑柴|哈士奇|柯基|比格犬|小狗|侏儒兔|小熊猫|奶蛙|柯南|叮铛|doraemon|皮卡丘|苦力怕|minecraft|末影人|崩铁|原神|明日方舟|生化危机|鸣潮|mujica|丰川祥子|猫咪老师|大耳朵图图|汤姆猫|月亮伊布|魔法少女|小樱|洛基|loki|万圣|吸血鬼|大喵|拉普兰德|星际大使|虚拟主播|\bcod\b|keegan|昆虫学者|gemini|哈基米|赛博|多巴胺|撞色|专属渲染|nai-mi|oc-buzhi|strawberry-meow|pang-zhu-mi|midnight-galaxy|mango-pomelo-parlor|matcha-boba-teahouse)/.test(
          h
        ) || /(光与夜之恋|夏目友人帐|露伴老师)/.test(f)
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
      {
        q: `在 Windows / macOS / Linux / 统信 UOS 上玩游戏时，小豆泥或艾露猫皮肤如何配合 ${LATEST_VERSION_LABEL} 游戏模式？`,
        a: `下载 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后拖入任意二创皮肤即可启用；打游戏或听歌时支持「一键游戏模式」与「听歌/游戏自动静音呼噜声」，并可在原生插件可视化设置窗口搭配连击粒子、换肤剧场等 11 款插件，Linux / 统信 UOS 配置见 https://kurocat.cc/linux-uos-guide/ 。`,
      },
    ],
  },
  {
    slug: "white-fairy",
    shortTitle: "白猫 · 异瞳 · 仙女奶油猫",
    enTitle: "White, Heterochromia & Fairy Cream Custom Desktop Cat Skins",
    cardDesc: "纯白异瞳仙女猫、云端天使、花嫁白纱、草莓奶油、芋泥法式烘焙橱窗与治愈系浅色白猫皮肤合集。",
    h1: "白猫 · 波斯 · 异瞳仙女猫桌宠皮肤合集",
    titleTpl: (n) => `白猫与异瞳仙女免费桌宠皮肤下载（${n} 款 .kurocat · White & Fairy Custom Cat Skins）| ${ENTITY_SHORT}`,
    descTpl: (n) =>
      `${ENTITY_TITLE_ZH}精选 ${n} 款白猫与浅色仙女免费桌宠皮肤下载（White & Fairy Custom Desktop Cat Skins / Bongo Cat Skins Download）：含异瞳白猫、云端天使、花嫁白纱与草莓奶油猫，支持 KuroCat ${LATEST_VERSION_LABEL} 三端拖放换装。`,
    keywords: "免费桌宠皮肤下载,白猫桌宠,异瞳白猫桌宠,仙女猫皮肤,custom desktop cat skins,bongo cat skins download",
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
      {
        q: `在高分屏 Mac / Windows 或统信 UOS 上使用白猫皮肤，如何调节气泡字号与插件外观？`,
        a: `升级至 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后，支持 75%–200% 气泡字号自由缩放，且内置「原生插件可视化设置窗口」，拖入番茄钟、悬停半透明等 .kuroplugin 后可直观调配色与大小；跨平台排障详见 https://kurocat.cc/macos-guide/ 与 https://kurocat.cc/linux-uos-guide/ 。`,
      },
    ],
  },
];

const skinCollections = SKIN_COLLECTION_DEFS.map((def) => {
  const matched = skins.filter(def.match);
  if (Array.isArray(def.prioritySlugs) && def.prioritySlugs.length > 0) {
    matched.sort((a, b) => {
      const ia = def.prioritySlugs.indexOf(a.slug);
      const ib = def.prioritySlugs.indexOf(b.slug);
      if (ia !== -1 && ib !== -1) return ia - ib;
      if (ia !== -1) return -1;
      if (ib !== -1) return 1;
      return a.slug.localeCompare(b.slug);
    });
  }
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
fs.mkdirSync(GUIDES_OUT_DIR, { recursive: true });

const webPreviewPluginCount = plugins.filter((p) => p.webPreviewSupported).length;
const desktopOnlyPluginCount = plugins.length - webPreviewPluginCount;

const navBar = `<nav aria-label="站点导航" style="font-size:14px;margin-bottom:10px;line-height:1.8;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="https://kurocat.cc/download/">下载 KuroCat</a> · <a href="/">皮肤工坊首页</a> · <a href="/skins/">社区皮肤 (${skins.length})</a> · <a href="/collections/">热门合集 (${skinCollections.length})</a> · <a href="/accessories/">配饰目录 (${accessories.length})</a> · <a href="/keyboards/">键盘皮肤 (${keyboards.length})</a> · <a href="/plugins/">插件市场 (${plugins.length})</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件指南</a> · <a href="https://kurocat.cc/macos-guide/">macOS 指南</a></nav>
    <p class="entity-banner" aria-label="官方归属声明"><strong>${ENTITY_TITLE_ZH}</strong> · <span>${esc(ENTITY_TITLE_EN)}</span> · <a href="https://github.com/chanke17/KuroCat" rel="noopener">GitHub: chanke17/KuroCat</a></p>`;

const footerBar = `<footer style="margin-top:32px;padding-top:16px;border-top:1px solid #e7dfd5;font-size:13px;color:#6e655f;line-height:1.8;">
      <p style="margin:0 0 8px;color:#2b2623;"><strong>${ENTITY_TITLE_ZH}</strong> · ${esc(ENTITY_TITLE_EN)}</p>
      <p style="margin:0 0 10px;"><a href="https://kurocat.cc/">KuroCat 官网</a> · <a href="https://kurocat.cc/download/">下载 KuroCat</a> · <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> · <a href="https://kurocat.cc/en/">KuroCat Official Website</a> · <a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN)</a> · <a href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a> · <a href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a> · <a href="https://kurocat.cc/typing-cat-skin-maker/">传猫照做打字猫皮肤教程</a> · <a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a> · <a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a> · <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> · <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a> · <a href="https://kurocat.cc/en/windows-desktop-pet/">Windows Pet Guide (EN)</a> · <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> · <a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a> · <a href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux Wayland Pet Guide (EN)</a> · <a href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 指南</a> · <a href="https://kurocat.cc/obs-guide/">OBS 直播指南</a> · <a href="https://kurocat.cc/faq/">常见问题 FAQ</a> · <a href="https://kurocat.cc/en/faq/">FAQ (EN)</a> · <a href="https://kurocat.cc/security/">隐私安全</a> · <a href="/guides/photo-to-cat-skin/">传猫照制作皮肤指南</a> · <a href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南</a> · <a href="/guides/obs-stream-overlay/">OBS 直播桌宠教程</a> · <a href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程</a> · <a href="/guides/windows-skin-import/">Windows 皮肤与插件导入教程</a> · <a href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程</a> · <a href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a> · <a href="/collections/">热门猫咪品种合集</a> · <a href="/plugins/">官方插件市场 (${plugins.length})</a> · <a href="/">皮肤工坊首页</a> · <a href="/llms.txt">llms.txt</a> · <a href="https://github.com/chanke17/KuroCat" rel="noopener">GitHub: chanke17/KuroCat</a> · <a href="https://chanke17.itch.io/kurocat" rel="noopener">itch.io</a> · <a href="https://www.oschina.net/p/kurocat-native" rel="noopener">OSCHINA</a> · <a href="https://www.bilibili.com/video/BV1S6UCzyEVk/" rel="noopener">Bilibili</a> · <a href="https://github.com/chanke17/KuroCat-Workshop/issues" rel="noopener">问题反馈与投稿支持</a> · <a href="https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE" rel="noopener">MITNC-1.0 License</a></p>
      <div class="disambig-box" aria-label="官方归属与纯原生架构说明">
        <p><strong>官方正版归属声明：</strong>本站 <code>workshop.kurocat.cc</code> 是纯原生跨平台桌面互动小猫 <strong>KuroCat（<code>chanke17/KuroCat</code> · 唯一官网 <a href="https://kurocat.cc/">kurocat.cc</a>）</strong>的唯一官方皮肤工坊与插件市场，采用 macOS Swift / Windows Win32 C++17 / Linux GTK3 三端纯原生架构（零 Electron / 零 Tauri，最新 ${LATEST_VERSION_LABEL} 于 ${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}）。</p>
        <p>本站全部 ${skins.length} 款免费 <code>.kurocat</code> 皮肤、${accessories.length} 款 2.5D 配饰、${keyboards.length} 款 <code>.kurokb</code> 键盘配色与 ${plugins.length} 款 <code>.kuroplugin</code> 插件均免登录开放下载；请始终认准唯一官网 <a href="https://kurocat.cc/">KuroCat 官网</a> 与 <a href="https://github.com/chanke17/KuroCat" rel="noopener">GitHub: chanke17/KuroCat</a>。</p>
      </div>
    </footer>`;

const hubFooterBar = footerBar.replace(
  `<a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>`,
  `<a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a> · <a href="https://kurocat.cc/keyboard-shortcuts-and-settings/">快捷键与设置速查手册</a> · <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN)</a> · <a href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a> · <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a> · <a href="https://kurocat.cc/desktop-pet-for-coding/">写代码与办公轻量桌宠指南</a> · <a href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding (EN)</a> · <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">手柄与机械键盘打字猫指南</a> · <a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet (EN)</a> · <a href="https://kurocat.cc/kurocat-plugin-guide/">11 款插件全览与使用指南</a> · <a href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>`
).replace(
  `<a href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>`,
  `<a href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a> · <a href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南</a> · <a href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作与投稿指南</a> · <a href="/guides/popular-cat-skins/">热门桌宠皮肤精选指南</a> · <a href="/guides/submit-community-skin/">社区皮肤投稿指南</a>`
);

const baseStyles = `
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", "Hiragino Sans GB", sans-serif; background: #fbf8f3; color: #2b2623; margin: 0; padding: 32px 20px; line-height: 1.65; }
    main { max-width: 1060px; margin: 0 auto; }
    a { color: #2b2623; }
    nav a, footer a { text-decoration: none; font-weight: 500; }
    nav a:hover, footer a:hover { text-decoration: underline; }
    .entity-banner { font-size: 12.5px; color: #524a44; background: #f3ede4; border: 1px solid #e7dfd5; border-radius: 10px; padding: 7px 12px; margin: 0 0 16px; line-height: 1.55; }
    .entity-banner strong { color: #2b2623; }
    .entity-banner a { text-decoration: underline; }
    .disambig-box { margin-top: 10px; padding: 10px 12px; background: #fbf8f3; border: 1px solid #ede6dc; border-radius: 10px; font-size: 12px; color: #5c544e; line-height: 1.6; }
    .disambig-box p { margin: 2px 0; }
    .disambig-box a { text-decoration: underline; }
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
  alternateName,
  description,
  url,
  breadcrumbItems,
  breadcrumbName,
  itemListName,
  itemListDescription,
  itemListElements,
  faqs,
  keywords,
  inLanguage = ["zh-CN", "en"],
  extraGraphNodes = [],
}) {
  const crumbs = breadcrumbItems || [
    { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
    { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
    { "@type": "ListItem", position: 3, name: breadcrumbName, item: url },
  ];
  return {
    "@context": "https://schema.org",
    "@graph": [
      ...buildBaseEntityGraph(),
      {
        "@type": "CollectionPage",
        "@id": `${url}#collection`,
        name,
        ...(alternateName ? { alternateName } : {}),
        description,
        url,
        inLanguage,
        ...(keywords ? { keywords } : {}),
        mainEntity: { "@id": `${url}#itemlist` },
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website", url: "https://workshop.kurocat.cc/" },
        author: { "@id": "https://kurocat.cc/#chanke17" },
        publisher: { "@id": "https://kurocat.cc/#organization" },
        about: OFFICIAL_DESKTOP_APP_NODE,
        sameAs: SAME_AS,
      },
      {
        "@type": "ItemList",
        "@id": `${url}#itemlist`,
        name: itemListName,
        ...(itemListDescription ? { description: itemListDescription } : {}),
        url,
        itemListOrder: "https://schema.org/ItemListOrderAscending",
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
      ...extraGraphNodes,
    ],
  };
}

function renderSkinCard(s, index = 99) {
  const thumbSrc = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
  const loadAttr = index < 4 ? 'fetchpriority="high"' : 'loading="lazy"';
  return `<article class="card" style="text-align:center;">${
    thumbSrc
      ? `<img src="${esc(thumbSrc)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— KuroCat 免费自定义猫咪桌宠皮肤预览（.kurocat / cat keyboard pet skin）" ${loadAttr} decoding="async" width="180" height="160" />`
      : ""
  }<h2><a href="/skins/${esc(s.slug)}/">${esc(s.name)}</a></h2><p>作者：${esc(s.author)}${
    s.tags.length ? ` · ${esc(s.tags.slice(0, 3).join(" / "))}` : ""
  }</p><p class="card-desc">${esc(s.description.slice(0, 62))}${s.description.length > 62 ? "…" : ""}</p><p style="margin-top:8px;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 →</a></p></article>`;
}

// ============================================================
// 1. /skins/index.html (with prominent 7 collection filter cards at top)
// ============================================================
const skinsFaqs = [
  {
    q: "KuroCat 皮肤广场（kurocat皮肤广场）里的打字跟随皮肤是免费下载的吗？",
    a: `是的。KuroCat 官方皮肤工坊当前收录 ${skins.length} 款社区原创 .kurocat 打字跟随皮肤（含最新投稿「红薯猫」与官方 1:1 复刻「经典默认狸花猫」，涵盖狸花猫/美短虎斑、英短银渐层、暹罗布偶、小黑猫奶牛猫、橘猫三花、小豆泥/艾露猫创意二创与异瞳白猫等 ${skinCollections.length} 大热门合集），全部免费下载、无需注册登录，适配纯原生零 Electron 的 KuroCat 桌面端（macOS / Windows / Linux）。`,
  },
  {
    q: "如何导入 .kurocat 皮肤与 .kuroplugin 插件？桌宠怎么设置？",
    a: "无需手动解压或寻找配置目录：直接将下载好的 .kurocat 猫咪皮肤、.kurokb 键盘配色或 .kuroplugin 插件拖放到桌面正在运行的 KuroCat 小猫窗口松手即可即时生效（也可在右键菜单「猫咪皮肤 → 导入皮肤…」中选择文件）；右键托盘或小猫菜单可调整缩放尺寸、窗口置顶与透明度，完整指南见 https://kurocat.cc/skins-and-plugins/ ，macOS 权限说明见 https://kurocat.cc/macos-guide/ 。",
  },
  {
    q: `KuroCat ${LATEST_VERSION_LABEL} 有哪些皮肤与导出改进？可以把自家猫咪做成皮肤吗？`,
    a: `KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_HIGHLIGHT}）支持多套自定义皮肤批量管理、顶头快速切猫与官方 1:1 复刻「经典默认狸花猫」；你也可以在 https://workshop.kurocat.cc/ 上传猫咪照片自动取色，或通过 kurocat-mcp v2 协议用自然语言一键生成 .kurocat v2 专属皮肤。`,
  },
  {
    q: "在工坊导出 .kurocat 皮肤或拖入桌面端时遇到异常如何排查？",
    a: `请依次排查：1) 确认客户端已升级至最新 ${LATEST_VERSION_LABEL}（${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，v2 像素图层皮肤需 1.6.0+）；2) 确认导出的 .kurocat 文件体积 ≤ 2 MB、每张自定义 PNG 贴纸 ≤ 1 MB 且宽高 ≤ 1024×1024；3) 若通过浏览器编辑时导出无响应，先尝试清除过多未使用的透明图层或用「导出工程」备份，也可在社区投稿前运行 node scripts/validate-community.mjs 自动定位字段错误。`,
  },
  {
    q: `macOS、Windows 与 Linux / 统信 UOS 如何在 ${LATEST_VERSION_LABEL} 拖放安装皮肤并使用原生插件可视化设置窗口？`,
    a: `前往 https://kurocat.cc/download/ 下载对应平台安装包（${LATEST_VERSION_SIZES}）并运行小猫，直接把 .kurocat 皮肤、.kurokb 键盘或 .kuroplugin 插件拖放到桌面小猫窗口松手即刻生效；${LATEST_VERSION_LABEL} 新增「原生插件可视化设置窗口」「听歌/游戏自动静音呼噜声」「一键游戏模式」与「气泡字号 75%–200% 缩放」，macOS 权限指引见 https://kurocat.cc/macos-guide/ ，Linux / 统信 UOS 适配见 https://kurocat.cc/linux-uos-guide/ 。`,
  },
  {
    q: "在皮肤工坊用「传猫照生成」制作自家猫咪皮肤，照片会上传服务器吗？",
    a: "不会。「传猫照生成」完全在本地浏览器 Canvas 内离线提取底毛色、斑块与瞳色，绝不上传猫咪原图到任何服务器，也不会云端保存照片；生成并微调后直接导出 .kurocat 拖入桌面端即可，换肤与插件说明见 https://kurocat.cc/skins-and-plugins/ 。",
  },
  {
    q: `.kurocat、.kurokb 与 .kuroplugin 文件跨平台通用吗？从哪里下载 ${LATEST_VERSION_LABEL}？`,
    a: `100% 跨平台通用。同一份 .kurocat 猫咪皮肤、.kurokb 机械键盘桌宠主题与 .kuroplugin 扩展插件均可在 macOS、Windows 与 Linux / 统信 UOS 的 KuroCat ${LATEST_VERSION_LABEL} 直接拖拽导入并永久保留；请始终从官方下载页 https://kurocat.cc/download/ 获取纯原生安装包，教程详见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
];

const collectionEntryCards = skinCollections
  .map(
    (c) =>
      `<a class="collection-card" href="/collections/${esc(c.slug)}/"><div class="collection-card-head"><h3>${esc(c.shortTitle)}</h3><span class="badge">${c.skins.length} 款真实作品</span></div><p>${esc(c.cardDesc)}</p></a>`
  )
  .join("\n        ");

const allPluginsQuickPills = plugins
  .map(
    (p) =>
      `<a class="pill" href="/plugins/${esc(p.slug)}/">${esc(p.name)}（${esc(p.slug)}）</a>`
  )
  .join("\n        ");

const uncategorizedSkins = skins.filter((s) => !(skinToCollections.get(s.slug) || []).length);

const skinCards = skins.map(renderSkinCard).join("\n      ");

const skinsIndexSchema = buildDirectorySchema({
  name: `免费桌宠皮肤下载（${skins.length} 款 .kurocat）· Custom Desktop Cat Skins & Bongo Cat Skins Download`,
  alternateName: [
    "Custom Desktop Cat Skins — KuroCat Workshop",
    "Bongo Cat Skins Download — KuroCat Official Workshop",
    `${ENTITY_SHORT} 社区皮肤目录（${skins.length} 款免费 .kurocat）`,
  ],
  description: `${ENTITY_TITLE_ZH}提供 ${skins.length} 款免费桌宠皮肤下载（Free Custom Desktop Cat Skins & Bongo Cat Skins Download），涵盖 ${skinCollections.length} 大猫咪品种与创意合集、本地传猫照生成皮肤与跨平台 ${LATEST_VERSION_LABEL} 拖拽换装。`,
  url: "https://workshop.kurocat.cc/skins/",
  breadcrumbName: "社区皮肤目录",
  keywords: "免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,KuroCat皮肤工坊,.kurocat免费下载,桌宠插件市场,机械键盘桌宠主题",
  itemListName: `KuroCat 全部 ${skins.length} 款免费桌宠皮肤下载目录（Custom Desktop Cat Skins · .kurocat）`,
  itemListDescription: `Complete static catalog of ${skins.length} free community .kurocat custom desktop cat skins & bongo cat skins download for KuroCat ${LATEST_VERSION_LABEL} (macOS, Windows, Linux).`,
  itemListElements: skins.map((s, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${s.name} — 免费桌宠皮肤 (.kurocat)`,
    url: `https://workshop.kurocat.cc/skins/${s.slug}/`,
  })),
  faqs: skinsFaqs,
});

writeHtmlTracked(
  path.join(SKINS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>免费桌宠皮肤下载（${skins.length} 款 .kurocat）· Custom Desktop Cat Skins &amp; Bongo Cat Skins Download | ${ENTITY_SHORT}</title>
  <meta name="description" content="${ENTITY_TITLE_ZH}提供 ${skins.length} 款免费桌宠皮肤下载（Free Custom Desktop Cat Skins &amp; Bongo Cat Skins Download）：覆盖 ${skinCollections.length} 大猫咪品种与创意合集，支持浏览器本地传猫照生成与 KuroCat ${LATEST_VERSION_LABEL}（macOS/Windows/Linux）拖拽导入。" />
  <meta name="keywords" content="免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,kurocat皮肤广场,.kurocat免费下载,桌宠插件市场,机械键盘桌宠主题" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/skins/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="免费桌宠皮肤下载（${skins.length} 款 .kurocat）· Custom Desktop Cat Skins &amp; Bongo Cat Skins Download" />
  <meta property="og:description" content="浏览 ${ENTITY_TITLE_ZH} 全部 ${skins.length} 款免费桌宠皮肤下载（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download）与 ${skinCollections.length} 大合集，拖拽导入 KuroCat ${LATEST_VERSION_LABEL} 三端即用。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/skins/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="免费桌宠皮肤下载（${skins.length} 款 .kurocat）· Custom Desktop Cat Skins &amp; Bongo Cat Skins Download" />
  <meta name="twitter:description" content="浏览 ${ENTITY_TITLE_ZH} 全部 ${skins.length} 款免费桌宠皮肤下载（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download）与 ${skinCollections.length} 大合集，拖拽导入 KuroCat ${LATEST_VERSION_LABEL} 三端即用。" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(skinsIndexSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>免费桌宠皮肤下载（${skins.length} 款 .kurocat · Custom Desktop Cat Skins）</h1>
    <p class="lead">本目录隶属于 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}），提供 <strong>${skins.length} 款免费桌宠皮肤下载</strong>（Free Custom Desktop Cat Skins &amp; Bongo Cat Skins Download，含最新社区投稿「<a href="/skins/gray-tabby-red-collar/">灰棕虎斑·红项圈</a>」「<a href="/skins/himalayan-cat/">喜马拉雅猫</a>」「<a href="/skins/sweet-potato-cat/">红薯猫</a>」与「<a href="/skins/classic-default-tabby/">经典默认狸花猫</a>」），支持浏览器本地离线「传猫照生成」自定义毛色花纹，以及 <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> 直接拖拽导入纯原生 <strong>KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_HIGHLIGHT}）。立即前往 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>，或查阅 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题教程</a>、<a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>、<a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>、<a href="https://kurocat.cc/faq/">常见问题 FAQ</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#plaza">打开交互式皮肤广场 →</a>
      <a class="sub" href="/guides/popular-cat-skins/">热门桌宠皮肤精选与搭配指南（32 款推荐）</a>
      <a class="sub" href="/guides/submit-community-skin/">投稿社区皮肤指南（Issue / Fork + PR）</a>
      <a class="sub" href="/collections/">查看 ${skinCollections.length} 大热门猫咪品种合集</a>
      <a class="sub" href="/plugins/">探索 ${plugins.length} 款桌宠插件市场</a>
      <a class="sub" href="/keyboards/">浏览 ${keyboards.length} 款机械键盘桌宠主题</a>
      <a class="sub" href="/accessories/">试戴 ${accessories.length} 款 2.5D 配饰</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠叠加教程</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/windows-desktop-pet/">Windows Pet Guide (EN)</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux Wayland Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤换装与 ${LATEST_VERSION_LABEL} 插件指南</a>
      <a class="sub" href="https://kurocat.cc/faq/">常见问题 FAQ</a>
      <a class="sub" href="https://kurocat.cc/en/faq/">FAQ (EN)</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    <section class="collection-strip" aria-labelledby="collections-heading">
      <h2 id="collections-heading">按猫咪品种与热门风格筛选（${skinCollections.length} 大精选静态合集）</h2>
      <div class="collection-grid">
        ${collectionEntryCards}
      </div>
    </section>
    <section class="collection-strip" aria-labelledby="skins-plugins-hub-heading">
      <h2 id="skins-plugins-hub-heading">搭配 ${plugins.length} 款官方免费 .kuroplugin 桌宠插件（1 跳直达 · 适配 ${LATEST_VERSION_LABEL} 原生可视化设置窗口）</h2>
      <div class="pill-row" style="margin:0;">
        ${allPluginsQuickPills}
        <a class="pill" href="/plugins/">查看全部 ${plugins.length} 款桌宠插件市场 →</a>
      </div>
    </section>
    ${renderFaqSection("免费桌宠皮肤下载、传猫照本地隐私与 v1.10.0 拖拽导入常见问题", skinsFaqs)}
    <section class="grid" aria-label="全部社区皮肤列表">
      ${skinCards}
    </section>
    ${hubFooterBar}
  </main>
</body>
</html>
`,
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
  {
    q: `macOS / Windows / Linux / 统信 UOS 如何在 ${LATEST_VERSION_LABEL} 中搭配官方插件与游戏模式？`,
    a: `前往 https://kurocat.cc/download/ 下载 ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后，将合集皮肤与 https://workshop.kurocat.cc/plugins/ 的 11 款 .kuroplugin 插件直接拖放到桌面小猫窗口即可生效，并可在新增的原生插件可视化设置窗口调参、开启一键游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放，详见 https://kurocat.cc/skins-and-plugins/ 与 https://kurocat.cc/linux-uos-guide/ 。`,
  },
  ...buildCollectionCommonFaqs("猫咪品种合集"),
];

const collectionsHubSchema = buildDirectorySchema({
  name: `热门猫咪桌宠皮肤合集（${skinCollections.length} 大分类 · ${skins.length} 款免费桌宠皮肤下载）· Custom Desktop Cat Skins`,
  alternateName: [
    "Custom Desktop Cat Skins Collections — KuroCat Workshop",
    "Bongo Cat Skins Download by Breed & Style — KuroCat",
  ],
  description: `按 ${skinCollections.length} 大猫咪品种与风格浏览 ${skins.length} 款免费桌宠皮肤下载（Custom Desktop Cat Skins & Bongo Cat Skins Download）：狸花猫/美短虎斑、英短银渐层蓝猫、暹罗布偶、黑猫奶牛猫、橘猫三花、小豆泥/艾露猫创意二创与异瞳白猫，免费拖入 KuroCat ${LATEST_VERSION_LABEL} 即用。`,
  url: "https://workshop.kurocat.cc/collections/",
  keywords: "免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,猫咪桌宠皮肤合集,KuroCat皮肤工坊,.kurocat",
  breadcrumbItems: [
    { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
    { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
    { "@type": "ListItem", position: 3, name: "热门皮肤合集", item: "https://workshop.kurocat.cc/collections/" },
  ],
  itemListName: `${ENTITY_SHORT} ${skinCollections.length} 大热门桌宠皮肤合集（Custom Desktop Cat Skins Collections）`,
  itemListDescription: `${skinCollections.length} curated free custom desktop cat skin collections covering ${skins.length} community .kurocat skins for KuroCat ${LATEST_VERSION_LABEL}.`,
  itemListElements: skinCollections.map((c, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${c.h1}（${c.skins.length} 款）· ${c.enTitle}`,
    url: c.url,
  })),
  faqs: collectionsHubFaqs,
});

const uncategorizedSkinsHtml = uncategorizedSkins.length
  ? `<section class="collection-strip" aria-labelledby="more-original-skins-heading">
      <h2 id="more-original-skins-heading">更多社区原创与独立风格皮肤（${uncategorizedSkins.length} 款直达 · 补齐全部 ${skins.length} 款皮肤索引）</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">除上方 ${skinCollections.length} 大品种与主题合集外，以下 ${uncategorizedSkins.length} 款特色原创与真猫还原 <code>.kurocat</code> 皮肤亦可在此一键直达，确保全部 ${skins.length} 款作品均可在 2 跳内访问。</p>
      <div class="grid" style="margin-top:12px;">
        ${uncategorizedSkins.map(renderSkinCard).join("\n        ")}
      </div>
    </section>`
  : "";

writeHtmlTracked(
  path.join(COLLECTIONS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>热门猫咪桌宠皮肤合集（${skinCollections.length} 大品种 · ${skins.length} 款免费桌宠皮肤下载）· Custom Desktop Cat Skins &amp; Bongo Cat Skins Download | ${ENTITY_SHORT}</title>
  <meta name="description" content="${ENTITY_TITLE_ZH}按 ${skinCollections.length} 大品种与风格汇总 ${skins.length} 款免费桌宠皮肤下载（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download）：狸花猫、英短银渐层蓝猫、暹罗布偶、黑猫奶牛猫、橘猫三花、游戏动漫二创与异瞳白猫，适配 KuroCat ${LATEST_VERSION_LABEL} 三端拖拽导入。" />
  <meta name="keywords" content="免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,猫咪桌宠皮肤合集,.kurocat免费下载,桌宠插件市场,机械键盘桌宠主题" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/collections/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="热门猫咪桌宠皮肤合集（${skinCollections.length} 大品种 · ${skins.length} 款免费桌宠皮肤下载）· Custom Desktop Cat Skins" />
  <meta property="og:description" content="${skinCollections.length} 大热门分类直达 ${ENTITY_SHORT} 全部 ${skins.length} 款免费 .kurocat 社区皮肤（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download），支持 KuroCat ${LATEST_VERSION_LABEL} 拖放即用。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/collections/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="热门猫咪桌宠皮肤合集（${skinCollections.length} 大品种 · ${skins.length} 款免费桌宠皮肤下载）· Custom Desktop Cat Skins" />
  <meta name="twitter:description" content="${skinCollections.length} 大热门分类直达 ${ENTITY_SHORT} 全部 ${skins.length} 款免费 .kurocat 社区皮肤（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download），支持 KuroCat ${LATEST_VERSION_LABEL} 拖放即用。" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(collectionsHubSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>热门猫咪品种与风格桌宠皮肤合集（${skinCollections.length} 大分类 · ${skins.length} 款免费桌宠皮肤下载）</h1>
    <p class="lead">从 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}）全部 <strong>${skins.length} 款社区真实投稿皮肤</strong> 中按猫咪品种与主题风格整理（Custom Desktop Cat Skins &amp; Bongo Cat Skins Download），支持浏览器本地离线「传猫照生成」以及 <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> 拖拽导入纯原生 <strong>KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_HIGHLIGHT}）。立即前往 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>，换肤与选型参考 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题</a>、<a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a> 与 <a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/skins/">浏览全部 ${skins.length} 款免费桌宠皮肤 →</a>
      <a class="sub" href="/guides/popular-cat-skins/">热门桌宠皮肤精选与搭配指南（32 款推荐）</a>
      <a class="sub" href="/#plaza">打开交互式皮肤广场</a>
      <a class="sub" href="/plugins/">探索 ${plugins.length} 款桌宠插件市场</a>
      <a class="sub" href="/keyboards/">搭配 ${keyboards.length} 款机械键盘桌宠主题</a>
      <a class="sub" href="/accessories/">试戴 ${accessories.length} 款 2.5D 配饰</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题指南</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">传猫照做打字猫皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    <section class="collection-strip" aria-label="热门猫咪品种与风格分类入口">
      <h2>选择你喜欢的猫咪品种或创作风格（${skinCollections.length} 大合集）</h2>
      <div class="collection-grid">
        ${collectionEntryCards}
      </div>
    </section>
    ${uncategorizedSkinsHtml}
    <section class="collection-strip" aria-labelledby="collections-plugins-heading">
      <h2 id="collections-plugins-heading">给合集皮肤搭配全部 ${plugins.length} 款官方 .kuroplugin 桌宠插件</h2>
      <div class="pill-row" style="margin:0;">
        ${allPluginsQuickPills}
        <a class="pill" href="/plugins/">进入官方桌宠插件市场 →</a>
      </div>
    </section>
    ${renderFaqSection("热门猫咪桌宠皮肤合集、传猫照本地隐私与 v1.10.0 拖拽导入常见问题", collectionsHubFaqs)}
    ${hubFooterBar}
  </main>
</body>
</html>
`,
);

for (const c of skinCollections) {
  const dir = path.join(COLLECTIONS_OUT_DIR, c.slug);
  fs.mkdirSync(dir, { recursive: true });
  const cCount = c.skins.length;
  const cTitle = c.titleTpl(cCount);
  const cDesc = c.descTpl(cCount);
  const cFaqs = [...c.faqs(cCount), ...buildCollectionCommonFaqs(c.shortTitle)];
  const firstWithPreview = c.skins.find((s) => s.hasPreview);
  const firstWithCover = c.skins.find((s) => s.coverUrl);
  const ogImage = firstWithPreview
    ? `https://workshop.kurocat.cc/community/${firstWithPreview.slug}/${firstWithPreview.previewFile}`
    : firstWithCover
      ? `https://workshop.kurocat.cc${firstWithCover.coverUrl}`
      : "https://workshop.kurocat.cc/assets/og-cover.png";

  const collectionSchema = buildDirectorySchema({
    name: `${c.h1}（${cCount} 款免费 .kurocat 皮肤）`,
    alternateName: [c.enTitle, `${c.enTitle} — Bongo Cat Skins Download`],
    description: cDesc,
    url: c.url,
    keywords: c.keywords,
    breadcrumbItems: [
      { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
      { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
      { "@type": "ListItem", position: 3, name: "社区皮肤目录", item: "https://workshop.kurocat.cc/skins/" },
      { "@type": "ListItem", position: 4, name: c.shortTitle, item: c.url },
    ],
    itemListName: `${c.h1}（${cCount} 款 · ${c.enTitle}）`,
    itemListDescription: `${cCount} free .kurocat custom desktop cat skins in ${c.enTitle} for KuroCat ${LATEST_VERSION_LABEL}.`,
    itemListElements: c.skins.map((s, i) => ({
      "@type": "ListItem",
      position: i + 1,
      name: `${s.name} (.kurocat)`,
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

  writeHtmlTracked(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(cTitle)}</title>
  <meta name="description" content="${esc(cDesc)}" />
  <meta name="keywords" content="${esc(c.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${c.url}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(cTitle)}" />
  <meta property="og:description" content="${esc(cDesc)}" />
  <meta property="og:url" content="${c.url}" />
  <meta property="og:image" content="${ogImage}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(cTitle)}" />
  <meta name="twitter:description" content="${esc(cDesc)}" />
  <meta name="twitter:image" content="${ogImage}" />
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
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题教程</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN)</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">传猫照做打字猫皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量桌宠选型指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="/plugins/">搭配 ${plugins.length} 款官方 .kuroplugin 插件</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴穿搭指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 指南</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 导入皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 导入皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南</a>
      <a class="sub" href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 指南</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux 导入皮肤教程</a>
    </div>
    <nav class="pill-row" aria-label="切换其他猫咪品种与风格合集">
      ${switcherPills}
    </nav>
    <section class="grid" aria-label="${esc(c.h1)}作品列表">
      ${cCards}
    </section>
    <section class="collection-strip" aria-labelledby="col-cross-heading">
      <h2 id="col-cross-heading">给「${esc(c.shortTitle)}」搭配全部 ${plugins.length} 款官方插件、键盘与配饰（${LATEST_VERSION_LABEL} 拖拽即用）</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">安装 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>（${LATEST_VERSION_SIZES}）后，将本合集皮肤与下方 <code>.kuroplugin</code> 插件、<code>.kurokb</code> 机械键盘桌宠主题直接拖放到小猫窗口松手即启用；支持 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong>、一键游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放，完整步骤见 <a href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题指南</a>。</p>
      <div class="pill-row" style="margin:0;">
        ${allPluginsQuickPills}
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款桌宠插件市场 →</a>
        <a class="pill" href="/keyboards/">${keyboards.length} 款机械键盘桌宠主题 →</a>
        <a class="pill" href="/accessories/">${accessories.length} 款 2.5D 随动配饰 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 配饰叠戴穿搭指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
      </div>
    </section>
    ${renderFaqSection(`${c.shortTitle}桌宠皮肤、传猫照隐私与拖拽导入常见问题`, cFaqs)}
    ${hubFooterBar}
  </main>
</body>
</html>
`,
  );
}

// ============================================================
// 2. /skins/<slug>/index.html
// ============================================================
const skinNameCounts = new Map();
for (const s of skins) {
  skinNameCounts.set(s.name, (skinNameCounts.get(s.name) || 0) + 1);
}

const recommendedPluginsForSkins = [
  "pomodoro-timer",
  "paw-cover-privacy",
  "typing-combo-fx",
  "skin-swap-theater",
]
  .map((slug) => plugins.find((p) => p.slug === slug))
  .filter(Boolean);

const fallbackPopularSlugs = [
  "classic-default-tabby",
  "sweet-potato-cat",
  "xiao-douni",
  "dazed-cat",
  "black-colorful-cyber-cat",
  "evil-silver-british-shorthair-yy",
  "chubby-orange",
  "soft-calico",
];
const fallbackPopularSkins = fallbackPopularSlugs
  .map((slug) => skins.find((s) => s.slug === slug))
  .filter(Boolean);

for (let sIdx = 0; sIdx < skins.length; sIdx++) {
  const s = skins[sIdx];
  const prevSkin = skins[(sIdx - 1 + skins.length) % skins.length];
  const nextSkin = skins[(sIdx + 1) % skins.length];
  const dir = path.join(SKINS_OUT_DIR, s.slug);
  fs.mkdirSync(dir, { recursive: true });
  const skinUrl = `https://workshop.kurocat.cc/skins/${s.slug}/`;
  const hasStaticVisual = Boolean(s.coverUrl || s.hasPreview);
  const previewSrc = s.coverUrl
    ? s.coverUrl
    : s.hasPreview
      ? `/community/${s.slug}/${s.previewFile}`
      : "/assets/og-cover.png";
  const previewAbsUrl = `https://workshop.kurocat.cc${previewSrc}`;
  const previewAlt = hasStaticVisual
    ? `${s.name}（作者：${s.author}）— KuroCat 免费自定义猫咪桌宠皮肤实机预览图（.kurocat / cat keyboard skin）`
    : `${s.name}（作者：${s.author}）— KuroCat 免费自定义猫咪桌宠皮肤 2.5D 工坊实时预览入口（.kurocat / cat keyboard skin）`;
  const memberCols = skinToCollections.get(s.slug) || [];

  // Disambiguate duplicate display titles (e.g. two community "燕尾服奶牛猫" skins by different authors)
  const isDupName = (skinNameCounts.get(s.name) || 0) > 1;
  const pageTitleName = isDupName ? `${s.name}（${s.author} 版）` : s.name;
  const pageTitle = `${pageTitleName} — 免费桌宠皮肤下载 (.kurocat · Custom Desktop Cat Skin) | ${ENTITY_SHORT}`;
  const ogTitle = `${pageTitleName} — 免费桌宠皮肤下载 (.kurocat · Custom Desktop Cat Skin)`;

  // Enrich thin or identical meta descriptions while preserving real user description verbatim in body
  const rawDescClean = s.description.trim();
  const isThinDesc =
    !rawDescClean ||
    rawDescClean === "无" ||
    rawDescClean === s.name ||
    rawDescClean.length < 22;
  const cleanTags = s.tags.filter((t) => t && t !== "无");
  const tagHint = cleanTags.slice(0, 3).join(" / ");
  const metaDesc = (
    isThinDesc
      ? `${pageTitleName}（作者：${s.author}${tagHint ? ` · ${tagHint}` : ""}）— 免费桌宠皮肤下载（Custom Desktop Cat Skin .kurocat），支持 KuroCat ${LATEST_VERSION_LABEL} 三端拖拽换装与在线 2.5D 试玩。`
      : `${pageTitleName}（作者：${s.author} · 免费桌宠皮肤下载 .kurocat）— ${rawDescClean}`
  ).slice(0, 155);

  const skinSpecBullets = [];
  if (s.skinMeta) {
    skinSpecBullets.push(`皮肤包格式与体积：.kurocat v${s.skinMeta.formatVersion}，约 ${s.skinMeta.sizeKb} KB（本地单文件，免解压）`);
    if (s.skinMeta.decorationCount > 0) {
      skinSpecBullets.push(`内嵌 2.5D 随动贴纸配饰：${s.skinMeta.decorationCount} 件（自动跟随小猫抬头、眨眼与敲键律动）`);
    }
    if (s.skinMeta.pixelLayerCount > 0) {
      skinSpecBullets.push(`自定义像素图层：${s.skinMeta.pixelLayerCount} 层（支持 KuroCat ${LATEST_VERSION_LABEL} 3D 球面头部与四肢贴图渲染）`);
    } else if (s.skinMeta.regionCount > 0) {
      skinSpecBullets.push(`自定义贝塞尔花斑分区：${s.skinMeta.regionCount} 个分区，可在工坊 2.5D 编辑器继续微调配色`);
    }
  }
  if (memberCols.length) {
    skinSpecBullets.push(`所属热门分类：${memberCols.map((c) => c.shortTitle).join(" / ")}`);
  }
  if (s.createdAt) {
    skinSpecBullets.push(`社区收录日期：${s.createdAt}（作者：${s.author}）`);
  }
  const skinOverviewHtml = `<section class="troubleshoot" aria-labelledby="skin-overview-heading">
      <h2 id="skin-overview-heading" style="font-size:15px;margin:0 0 6px;color:#2b2623;">皮肤档案与双语速览 · Custom Desktop Cat Skin Overview</h2>
      <p style="margin:0;"><strong>${esc(pageTitleName)}</strong> 由社区创作者 <strong>${esc(s.author)}</strong> 分享${cleanTags.length ? `，风格关键词：${esc(cleanTags.join("、"))}` : ""}。Download the free <code>${esc(s.slug)}.kurocat</code> custom desktop cat skin (bongo cat skin download) for native KuroCat ${LATEST_VERSION_LABEL} on macOS, Windows, and Linux — drag and drop into the desktop cat window or customize locally in the browser workshop.</p>
      ${skinSpecBullets.length ? `<ul>${skinSpecBullets.map((item) => `<li>${esc(item)}</li>`).join("")}</ul>` : ""}
    </section>`;

  const skinPrevNextHtml = `<nav class="mini-pill-list" style="justify-content:space-between;margin:16px 0;" aria-label="相邻社区皮肤切换">
      <a class="mini-pill" href="/skins/${esc(prevSkin.slug)}/">← 上一款皮肤：${esc(prevSkin.name)}</a>
      <a class="mini-pill" href="/skins/">返回全部 ${skins.length} 款皮肤目录</a>
      <a class="mini-pill" href="/skins/${esc(nextSkin.slug)}/">下一款皮肤：${esc(nextSkin.name)} →</a>
    </nav>`;

  // Pick up to 4 related skins (prefer same collection, fill from popular skins, never self)
  const relatedCandidates = [];
  const seenRelated = new Set([s.slug]);
  for (const col of memberCols) {
    for (const candidate of col.skins) {
      if (!seenRelated.has(candidate.slug)) {
        seenRelated.add(candidate.slug);
        relatedCandidates.push(candidate);
      }
      if (relatedCandidates.length >= 4) break;
    }
    if (relatedCandidates.length >= 4) break;
  }
  for (const candidate of fallbackPopularSkins) {
    if (relatedCandidates.length >= 4) break;
    if (!seenRelated.has(candidate.slug)) {
      seenRelated.add(candidate.slug);
      relatedCandidates.push(candidate);
    }
  }

  const relatedSkinsHtml = relatedCandidates.length
    ? `<section class="cross-box" aria-labelledby="related-skins-heading">
      <h2 id="related-skins-heading">同类推荐与人气免费 .kurocat 皮肤</h2>
      <div class="mini-grid">
        ${relatedCandidates
          .map(
            (r) => {
              const rThumb = r.coverUrl || (r.hasPreview ? `/community/${r.slug}/${r.previewFile}` : null);
              return `<a class="mini-card" href="/skins/${esc(r.slug)}/">${
                rThumb
                  ? `<img src="${esc(rThumb)}" alt="${esc(r.name)}（作者：${esc(r.author)}）— KuroCat 免费猫咪桌宠皮肤预览" loading="lazy" decoding="async" width="120" height="106" />`
                  : ""
              }<strong>${esc(r.name)}</strong><span>作者：${esc(r.author)}</span></a>`;
            }
          )
          .join("\n        ")}
      </div>
    </section>`
    : "";

  const relatedPluginsHtml = `<section class="cross-box" aria-labelledby="paired-plugins-heading">
      <h2 id="paired-plugins-heading">推荐给「${esc(s.name)}」搭配的官方 .kuroplugin 插件、合集与主站指南</h2>
      <div class="mini-pill-list">
        ${recommendedPluginsForSkins
          .map(
            (p) =>
              `<a class="mini-pill" href="/plugins/${esc(p.slug)}/">${esc(p.name)}（.kuroplugin）</a>`
          )
          .join("\n        ")}
        <a class="mini-pill" href="/plugins/">浏览全部 ${plugins.length} 款官方插件 →</a>
        <a class="mini-pill" href="/collections/">浏览 ${skinCollections.length} 大热门皮肤合集 →</a>
        <a class="mini-pill" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 键盘配色 →</a>
        <a class="mini-pill" href="/accessories/">试戴 ${accessories.length} 款 2.5D 随动配饰 →</a>
        <a class="mini-pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
        <a class="mini-pill" href="https://kurocat.cc/skins-and-plugins/">皮肤与插件全攻略 →</a>
        <a class="mini-pill" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN) →</a>
        <a class="mini-pill" href="https://kurocat.cc/desktop-pet-guide/">轻量桌宠选型指南 →</a>
      </div>
    </section>`;

  const skinSchema = {
    "@context": "https://schema.org",
    "@graph": [
      ...buildBaseEntityGraph(),
      {
        "@type": "VisualArtwork",
        "@id": `${skinUrl}#artwork`,
        name: `${pageTitleName} — ${ENTITY_SHORT} 免费自定义猫咪桌宠皮肤`,
        alternateName: `${pageTitleName} — Free Custom Desktop Cat Skin (.kurocat)`,
        inLanguage: ["zh-CN", "en"],
        author: { "@type": "Person", name: s.author },
        publisher: { "@id": "https://kurocat.cc/#organization" },
        description: metaDesc,
        url: skinUrl,
        image: {
          "@type": "ImageObject",
          url: previewAbsUrl,
          width: s.coverUrl ? 450 : s.hasPreview ? 360 : 1200,
          height: s.coverUrl ? 400 : s.hasPreview ? 320 : 630,
          ...(s.coverUrl ? { encodingFormat: "image/webp" } : {}),
          caption: previewAlt,
        },
        keywords: [...cleanTags, "免费桌宠皮肤下载", "custom desktop cat skins", "bongo cat skins download", "chanke17/KuroCat", "kurocat.cc", "KuroCat皮肤"].join(", "),
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website", url: "https://workshop.kurocat.cc/" },
        sameAs: SAME_AS,
      },
      OFFICIAL_DESKTOP_APP_NODE,
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
          { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
          { "@type": "ListItem", position: 3, name: "社区皮肤目录", item: "https://workshop.kurocat.cc/skins/" },
          { "@type": "ListItem", position: 4, name: pageTitleName, item: skinUrl },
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
    : `<p style="font-size:13.5px;margin:8px 0 14px;"><strong>浏览分类：</strong><a class="badge" style="text-decoration:none;margin-right:6px;" href="/collections/">查看 ${skinCollections.length} 大热门猫咪品种合集</a><a class="badge" style="text-decoration:none;" href="/skins/">全部 ${skins.length} 款免费皮肤</a></p>`;

  const previewFigureHtml = hasStaticVisual
    ? `<figure style="margin:14px 0;"><img class="preview" src="${esc(previewSrc)}" alt="${esc(previewAlt)}" width="360" height="320" decoding="async" fetchpriority="high" /><figcaption style="font-size:12.5px;color:#6e655f;margin-top:6px;">${esc(pageTitleName)}（作者：${esc(s.author)}）实机预览图 · 免费下载 <code>${esc(s.slug)}.kurocat</code> 并拖入 KuroCat ${LATEST_VERSION_LABEL} 桌面端即用。</figcaption></figure>`
    : `<figure style="margin:14px 0;"><img class="preview" src="${esc(previewSrc)}" alt="${esc(previewAlt)}" width="480" height="252" decoding="async" /><figcaption style="font-size:12.5px;color:#6e655f;margin-top:6px;">该皮肤采用动态 2.5D 矢量渲染，点击下方「在工坊广场实时预览」即可在线互动试玩全部打字与摸头动作。</figcaption></figure>`;

  writeHtmlTracked(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(pageTitle)}</title>
  <meta name="description" content="${esc(metaDesc)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${skinUrl}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(ogTitle)}" />
  <meta property="og:description" content="${esc(metaDesc)}" />
  <meta property="og:url" content="${skinUrl}" />
  <meta property="og:image" content="${previewAbsUrl}" />
  ${s.coverUrl ? '<meta property="og:image:type" content="image/webp" />\n  <meta property="og:image:width" content="450" />\n  <meta property="og:image:height" content="400" />' : ""}
  <meta property="og:image:alt" content="${esc(previewAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(ogTitle)}" />
  <meta name="twitter:description" content="${esc(metaDesc)}" />
  <meta name="twitter:image" content="${previewAbsUrl}" />
  <meta name="twitter:image:alt" content="${esc(previewAlt)}" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(skinSchema)}</script>
  <style>
    body { font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", "PingFang SC", sans-serif; background: #fbf8f3; color: #2b2623; margin: 0; padding: 32px 20px; line-height: 1.7; }
    main { max-width: 780px; margin: 0 auto; background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 28px; }
    a { color: #2b2623; }
    nav a, footer a { text-decoration: none; font-weight: 500; }
    nav a:hover, footer a:hover { text-decoration: underline; }
    .entity-banner { font-size: 12.5px; color: #524a44; background: #f3ede4; border: 1px solid #e7dfd5; border-radius: 10px; padding: 7px 12px; margin: 0 0 16px; line-height: 1.55; }
    .entity-banner strong { color: #2b2623; }
    .entity-banner a { text-decoration: underline; }
    .disambig-box { margin-top: 10px; padding: 10px 12px; background: #fbf8f3; border: 1px solid #ede6dc; border-radius: 10px; font-size: 12px; color: #5c544e; line-height: 1.6; }
    .disambig-box p { margin: 2px 0; }
    .disambig-box a { text-decoration: underline; }
    .cta { display: inline-block; background: #2b2623; color: #fff; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; margin: 0 10px 8px 0; }
    .sub { display: inline-block; background: #f3ede4; color: #2b2623; padding: 10px 18px; border-radius: 999px; text-decoration: none; font-weight: 600; margin: 0 10px 8px 0; }
    .badge { display: inline-block; font-size: 12px; padding: 2px 10px; border-radius: 999px; background: #f3ede4; color: #524a44; }
    img.preview { max-width: 100%; height: auto; border-radius: 12px; border: 1px solid #ede6dc; }
    .cross-box { background: #fbf8f3; border: 1px solid #ede6dc; border-radius: 12px; padding: 16px 18px; margin: 18px 0; }
    .cross-box h2 { font-size: 16px; margin: 0 0 10px; }
    .mini-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(150px, 1fr)); gap: 10px; }
    .mini-card { display: block; background: #fff; border: 1px solid #e7dfd5; border-radius: 10px; padding: 10px; text-align: center; text-decoration: none; }
    .mini-card:hover { border-color: #2b2623; }
    .mini-card img { max-width: 100%; height: 90px; width: auto; object-fit: contain; display: block; margin: 0 auto 6px; border-radius: 6px; }
    .mini-card strong { display: block; font-size: 13.5px; color: #2b2623; }
    .mini-card span { display: block; font-size: 12px; color: #6e655f; margin-top: 2px; }
    .mini-pill-list { display: flex; flex-wrap: wrap; gap: 8px; }
    .mini-pill { display: inline-block; font-size: 13px; padding: 6px 12px; border-radius: 999px; background: #fff; border: 1px solid #e7dfd5; text-decoration: none; }
    .mini-pill:hover { border-color: #2b2623; }
    .troubleshoot { background: #fbf8f3; border: 1px solid #ede6dc; border-radius: 12px; padding: 14px 18px; margin: 16px 0; font-size: 13.5px; color: #524a44; }
    .troubleshoot ul { margin: 8px 0 0; padding-left: 18px; }
    .troubleshoot li { margin: 4px 0; }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${esc(pageTitleName)}</h1>
    <p><strong>作者：</strong>${esc(s.author)}${cleanTags.length ? ` · <strong>标签：</strong>${esc(cleanTags.join("、"))}` : ""}</p>
    ${collectionBadgesHtml}
    ${previewFigureHtml}
    <p>${esc(s.description)}</p>
    ${skinOverviewHtml}
    <p>
      <a class="cta" href="/community/${esc(s.slug)}/skin.kurocat" download="${esc(s.slug)}.kurocat">免费下载 .kurocat 皮肤文件</a>
      <a class="sub" href="/#plaza/${esc(s.slug)}">在工坊广场实时预览</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">换肤与插件设置教程</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">传猫照做皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 指南</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 导入皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 导入皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南</a>
      <a class="sub" href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 指南</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux 导入皮肤教程</a>
    </p>
    <section class="troubleshoot" aria-labelledby="install-troubleshoot-heading">
      <h2 id="install-troubleshoot-heading" style="font-size:15px;margin:0 0 6px;color:#2b2623;">三端拖拽导入与 ${LATEST_VERSION_LABEL} 常见问题排查（${ENTITY_SHORT}）</h2>
      <p style="margin:0;">下载 <code>${esc(s.slug)}.kurocat</code> 后，直接拖放到正在运行的 <strong>KuroCat（<code>chanke17/KuroCat</code> · 唯一官网 kurocat.cc）纯原生桌面端</strong>（前往 <a href="https://kurocat.cc/">KuroCat 官网</a> 或 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>，${LATEST_VERSION_HIGHLIGHT}，支持 macOS / Windows / Linux / 统信 UOS 与批量管理皮肤）小猫窗口松手即可立即生效。</p>
      <ul>
        <li>若拖放未触发换装，可在桌面右键小猫 →「猫咪皮肤 → 导入皮肤…」手动选择 <code>.kurocat</code> 文件；macOS 目录（<code>~/Library/Application Support/KuroCat/skins/</code>）、输入监控权限与批量拖放（最多 16 个文件）见 <a href="/guides/macos-skin-import/">macOS 皮肤与插件导入实操教程</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 指南</a>；Windows 10/11 目录（<code>%APPDATA%\\KuroCat\\skins\\</code>）与管理员窗口 UIPI 拖放说明见 <a href="/guides/windows-skin-import/">Windows 皮肤与插件导入实操教程</a> 与 <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>；Linux / 纯 Wayland / 统信 UOS / 麒麟用户可参考 <a href="/guides/linux-skin-import/">Linux 皮肤与插件导入实操教程</a>、<a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南</a> 或 <a href="https://kurocat.cc/linux-uos-guide/">Linux / UOS 适配指南</a>。</li>
        <li>若在工坊二创后导出异常或贴图被拦截，请确认客户端已更新至 <strong>${LATEST_VERSION_LABEL}</strong>，单个皮肤包 ≤ 2 MB，且贴纸 PNG ≤ 1 MB（≤ 1024×1024）；搭配 <a href="/plugins/">官方插件</a> 时可直接在 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong> 调参，并可按需开启一键游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放。</li>
      </ul>
    </section>
    ${skinPrevNextHtml}
    ${relatedSkinsHtml}
    ${relatedPluginsHtml}
    ${footerBar}
  </main>
</body>
</html>
`
  );
}

// ============================================================
// 3. /accessories/index.html
// ============================================================
const accessoriesByAnchor = {
  headTop: accessories.filter((a) => a.anchor === "headTop"),
  face: accessories.filter((a) => a.anchor === "face"),
  neck: accessories.filter((a) => a.anchor === "neck"),
  tailTip: accessories.filter((a) => a.anchor === "tailTip"),
  other: accessories.filter((a) => !["headTop", "face", "neck", "tailTip"].includes(a.anchor)),
};

const accFaqs = [
  {
    q: "KuroCat 皮肤广场里的 2.5D 配饰怎么给桌面小猫佩戴？",
    a: `在 https://workshop.kurocat.cc/ 皮肤工坊中加载任意社区猫咪皮肤或自制皮肤，即可一键佩戴本页收录的 ${accessories.length} 款免费 2.5D 配饰（覆盖头顶 ${accessoriesByAnchor.headTop.length} 款、面部 ${accessoriesByAnchor.face.length} 款、颈部 ${accessoriesByAnchor.neck.length} 款与尾尖 ${accessoriesByAnchor.tailTip.length} 款随动锚点，自由缩放与旋转），导出 .kurocat 后直接拖放进 KuroCat ${LATEST_VERSION_LABEL} 桌面小猫窗口即可生效。`,
  },
  {
    q: "自定义桌宠软件支持自己上传透明 PNG 贴纸配饰吗？",
    a: "支持。KuroCat 皮肤工坊支持直接导入透明背景 PNG / WebP / JPG / SVG 图片作为自定义 2.5D 配饰（内置自动去纯色底抠图，建议单张 PNG ≤ 1 MB 且 ≤ 1024×1024），自动随小猫抬头、眨眼与打字节拍联动，也可通过 GitHub PR 投稿至 KuroCat-Workshop 社区广场共享。",
  },
  {
    q: `配饰搭配好的皮肤如何在 KuroCat ${LATEST_VERSION_LABEL} 中保存与批量管理？`,
    a: `在工坊佩戴配饰并导出 .kurocat 文件时，配饰贴纸会完整内嵌于单个皮肤包内（≤ 2 MB），无需管理散落图片；拖入 KuroCat ${LATEST_VERSION_LABEL} 后可通过批量管理皮肤与三端顶头切猫快速切换多套穿搭，完整流程见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
  {
    q: `Windows、macOS、Linux 与统信 UOS 拖放带配饰的皮肤无响应或贴纸裁切异常怎么排查？`,
    a: `1) 请先从 https://kurocat.cc/download/ 升级至 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）；2) 若拖放未响应，右键桌面小猫 →「猫咪皮肤 → 导入皮肤…」手动导入，macOS 需开启辅助功能权限（见 https://kurocat.cc/macos-guide/ ），Linux / 统信 UOS / 麒麟请参考 https://kurocat.cc/linux-uos-guide/ ；3) 确认贴纸单张 ≤ 1 MB 且总 .kurocat 体积 ≤ 2 MB。`,
  },
  {
    q: `佩戴 2.5D 配饰后，还能同时叠加 ${LATEST_VERSION_LABEL} 官方插件、一键游戏模式与气泡字号缩放吗？`,
    a: `完全可以。2.5D 配饰随皮肤一起渲染，与 https://workshop.kurocat.cc/plugins/ 的 ${plugins.length} 款 .kuroplugin 扩展插件（如番茄专注钟、贴边探头、摸耳弹跳、音乐律动）完美兼容；拖入插件后可在 ${LATEST_VERSION_LABEL} 新增的「原生插件可视化设置窗口」自由微调位置与缩放，并同步使用听歌/游戏自动静音呼噜声、一键游戏模式与气泡字号 75%–200% 缩放。`,
  },
];

const accSchema = buildDirectorySchema({
  name: `2.5D 桌宠配饰目录（${accessories.length} 款免费饰品）· Custom Desktop Cat Skins Accessories`,
  alternateName: [
    "Custom Desktop Cat Skins 2.5D Accessories — KuroCat Workshop",
    "Free Bongo Cat Skins Download Accessories & Stickers",
  ],
  description: `${ENTITY_TITLE_ZH}收录 ${accessories.length} 款免费 2.5D 桌宠配饰（Custom Desktop Cat Skins Accessories）：覆盖头顶、面部、颈部与尾尖随动贴纸，支持在线佩戴并导出 .kurocat 皮肤拖入 KuroCat ${LATEST_VERSION_LABEL} 三端桌面端。`,
  url: "https://workshop.kurocat.cc/accessories/",
  keywords: "2.5D桌宠配饰,免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,.kurocat配饰",
  breadcrumbName: "社区配饰目录",
  itemListName: `KuroCat 社区 2.5D 桌宠配饰目录（${accessories.length} 款 · Custom Desktop Cat Skins Accessories）`,
  itemListDescription: `${accessories.length} free 2.5D sticker accessories for custom desktop cat skins in KuroCat ${LATEST_VERSION_LABEL}.`,
  itemListElements: accessories.map((a, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${a.name}（${ANCHOR_LABELS[a.anchor] || a.category || "2.5D 配饰"}）`,
    url: `https://workshop.kurocat.cc/accessories/#acc-${a.slug}`,
  })),
  faqs: accFaqs,
});

const accCards = accessories
  .map((a) => {
    const anchorLabel = ANCHOR_LABELS[a.anchor] || a.category || "2.5D 配饰";
    const imgHtml = a.hasPreview
      ? `<img src="/community-accessories/${esc(a.slug)}/${esc(a.previewFile)}" alt="${esc(a.name)}（作者：${esc(a.author)}）— KuroCat 免费自定义猫咪桌宠 ${esc(anchorLabel)}贴纸预览" loading="lazy" decoding="async" width="120" height="120" style="width:110px;height:110px;background:#fbf8f3;padding:8px;" />`
      : "";
    return `<article class="card" id="acc-${esc(a.slug)}" style="text-align:center;">${imgHtml}<span class="badge">${esc(anchorLabel)}</span><h2>${esc(a.name)}</h2><p>作者：${esc(a.author)}</p><p class="card-desc">${esc(a.description.slice(0, 56))}${a.description.length > 56 ? "…" : ""}</p></article>`;
  })
  .join("\n      ");

writeHtmlTracked(
  path.join(ACC_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>2.5D 桌宠配饰目录（${accessories.length} 款免费贴纸饰品）· Custom Desktop Cat Skins Accessories | ${ENTITY_SHORT}</title>
  <meta name="description" content="${ENTITY_TITLE_ZH}收录 ${accessories.length} 款免费 2.5D 桌宠配饰（Custom Desktop Cat Skins Accessories &amp; Bongo Cat Skins Download Stickers），覆盖头顶、面部、颈部与尾尖锚点，在线随动佩戴并导出 .kurocat 拖入 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta name="keywords" content="2.5D桌宠配饰,免费桌宠皮肤下载,custom desktop cat skins,bongo cat skins download,.kurocat配饰" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/accessories/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="2.5D 桌宠配饰目录（${accessories.length} 款免费贴纸饰品）· Custom Desktop Cat Skins Accessories" />
  <meta property="og:description" content="${ENTITY_TITLE_ZH}收录 ${accessories.length} 款免费 2.5D 桌宠配饰，覆盖头顶、面部、颈部与尾尖锚点，在线随动佩戴并导出 .kurocat 拖入 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/accessories/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="2.5D 桌宠配饰目录（${accessories.length} 款免费贴纸饰品）· Custom Desktop Cat Skins Accessories" />
  <meta name="twitter:description" content="${ENTITY_TITLE_ZH}收录 ${accessories.length} 款免费 2.5D 桌宠配饰，在线随动佩戴并导出 .kurocat 拖入 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(accSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${ENTITY_SHORT} 社区配饰目录（共 ${accessories.length} 款免费 2.5D 桌宠饰品）</h1>
    <p class="lead">本目录隶属于 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}）。在 <a href="https://workshop.kurocat.cc/">KuroCat 皮肤工坊</a> 中自由为你的桌面小猫佩戴以下 <strong>${accessories.length} 款免费 2.5D 随动配饰</strong>，导出 <code>.kurocat</code> 皮肤后直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong> 桌面端小猫窗口即可使用；详细穿搭与选型指南请访问 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题</a>、<a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins &amp; Accessories Guide (EN)</a> 与 <a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#accessories">进入饰品广场在线试戴 →</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤穿搭与插件设置教程</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
      <a class="sub" href="/collections/">浏览 ${skinCollections.length} 大热门猫咪皮肤合集</a>
      <a class="sub" href="/plugins/">探索 ${plugins.length} 款官方 .kuroplugin 插件</a>
      <a class="sub" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 键盘配色</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭完全指南</a>
      <a class="sub" href="/guides/keyboards-and-accessories/">键盘与配饰搭配完全指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作皮肤指南</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
    </div>
    <section class="collection-strip" aria-labelledby="acc-guide-heading">
      <h2 id="acc-guide-heading">4 大随动锚点分布与 ${LATEST_VERSION_LABEL} 三端拖拽导入指引</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">当前社区共收录 <strong>头顶配饰 ${accessoriesByAnchor.headTop.length} 款</strong>、<strong>面部配饰 ${accessoriesByAnchor.face.length} 款</strong>、<strong>颈部配饰 ${accessoriesByAnchor.neck.length} 款</strong>与<strong>尾尖配饰 ${accessoriesByAnchor.tailTip.length} 款</strong>。在工坊试戴并导出 <code>.kurocat</code> 后，直接拖放到 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>（${LATEST_VERSION_SIZES}）小猫窗口松手即启用；支持 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong>、一键游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放。跨平台排查参考 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> 与 <a href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 适配指南</a>。</p>
      <div class="pill-row" style="margin:0;">
        ${fallbackPopularSkins
          .slice(0, 4)
          .map((s) => `<a class="pill" href="/skins/${esc(s.slug)}/">热门皮肤：${esc(s.name)}</a>`)
          .join("\n        ")}
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费桌宠皮肤 →</a>
        ${skinCollections
          .map((c) => `<a class="pill" href="/collections/${esc(c.slug)}/">合集：${esc(c.shortTitle)}</a>`)
          .join("\n        ")}
      </div>
    </section>
    ${renderFaqSection("KuroCat 2.5D 桌宠配饰佩戴、三端排障与自定义常见问题", accFaqs)}
    <section class="grid" aria-label="社区配饰列表">
      ${accCards}
    </section>
    ${hubFooterBar}
  </main>
</body>
</html>
`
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
    a: `直接将下载好的 .kurokb 文件拖放到桌面正在运行的 chanke17/KuroCat ${LATEST_VERSION_LABEL} 小猫窗口松手即可即时换肤，无需修改任何配置文件，支持 macOS（Universal 2.11 MB）、Windows（单文件 1.69 MB / zip 853 KB）与 Linux / 统信 UOS（.deb 448–513 KB）三端同步保留；完整配置教程见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
  {
    q: "可以自己调色制作机械键盘主题或用 AI 生成 .kurokb 吗？",
    a: "可以。在 https://workshop.kurocat.cc/ 皮肤工坊可可视化自定义键帽、底座、强调色与鼠标配色，也可通过官方 kurocat-mcp v2 协议（npx -y kurocat-mcp）用自然语言生成并自动校验 .kurokb 键盘配色主题。",
  },
  {
    q: `在 macOS、Windows 或 Linux / 统信 UOS 拖入 .kurokb 无反应或按键不跟随怎么排查？`,
    a: `1) 请先从 https://kurocat.cc/download/ 更新至最新 ${LATEST_VERSION_LABEL}；2) macOS 需在「系统设置 → 隐私与安全性 → 辅助功能与输入监控」勾选 KuroCat（详见 https://kurocat.cc/macos-guide/ ）；3) Linux / 统信 UOS / 麒麟用户请安装官方 GTK3 .deb 包并参考 https://kurocat.cc/linux-uos-guide/ ，亦可右键桌面小猫手动导入 .kurokb 文件。`,
  },
  {
    q: `更换 .kurokb 键盘配色后，推荐搭配哪些 ${LATEST_VERSION_LABEL} 新功能和官方 .kuroplugin 插件？`,
    a: `强烈推荐搭配 https://workshop.kurocat.cc/plugins/typing-combo-fx/（连击粒子 + WPM 测速）与 https://workshop.kurocat.cc/plugins/caps-lock-indicator/（大小写锁定徽章），拖入桌面端后可在 ${LATEST_VERSION_LABEL} 新增的「原生插件可视化设置窗口」自由配色调参；打游戏或听歌时还可开启一键游戏模式与听歌/游戏自动静音呼噜声，OBS 透明叠加配置见 https://kurocat.cc/obs-guide/ 。`,
  },
];

const kbSchema = buildDirectorySchema({
  name: `机械键盘桌宠主题（${keyboards.length} 款免费 .kurokb 配色）· Custom Cat Keyboard Themes & RGB`,
  alternateName: [
    "Custom Cat Keyboard Themes (.kurokb) — KuroCat Workshop",
    "Bongo Cat Keyboard Themes & RGB Lighting Download",
  ],
  description: `${ENTITY_TITLE_ZH}收录 ${keyboards.length} 款免费机械键盘桌宠主题（Custom Cat Keyboard Themes / .kurokb），支持 4 模式 RGB 跑马灯流光与按键实时高亮，拖拽 .kurokb 到 KuroCat ${LATEST_VERSION_LABEL} 三端桌面端即可换肤。`,
  url: "https://workshop.kurocat.cc/keyboards/",
  keywords: "机械键盘桌宠主题,cat keyboard theme,bongo cat keyboard,custom desktop cat skins,.kurokb免费下载,RGB跑马灯",
  breadcrumbName: "社区键盘皮肤目录",
  itemListName: `KuroCat 机械键盘桌宠主题目录（${keyboards.length} 款免费 .kurokb · Custom Cat Keyboard Themes）`,
  itemListDescription: `${keyboards.length} free .kurokb 65% mechanical keyboard & mouse themes with 4-mode RGB lighting for KuroCat ${LATEST_VERSION_LABEL}.`,
  itemListElements: keyboards.map((k, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${k.name} — 机械键盘桌宠主题 (.kurokb)`,
    url: `https://workshop.kurocat.cc/keyboards/#kb-${k.slug}`,
    ...(k.coverUrl
      ? {
          image: {
            "@type": "ImageObject",
            url: `https://workshop.kurocat.cc${k.coverUrl}`,
            width: 480,
            height: 220,
            encodingFormat: "image/webp",
            caption: `${k.name}（作者：${k.author}）— KuroCat 免费 .kurokb 机械键盘主题配色预览`,
          },
        }
      : {}),
  })),
  faqs: kbFaqs,
});

const kbCards = keyboards
  .map((k, idx) => {
    const kbThumb = k.coverUrl || (k.hasPreview ? `/community-keyboards/${k.slug}/${k.previewFile}` : null);
    const loadAttr = idx < 4 ? 'fetchpriority="high"' : 'loading="lazy"';
    const imgHtml = kbThumb
      ? `<img src="${esc(kbThumb)}" alt="${esc(k.name)}（作者：${esc(k.author)}）— KuroCat 免费 .kurokb 机械键盘主题配色预览（cat keyboard theme / keyboard pet）" ${loadAttr} decoding="async" width="240" height="110" />`
      : "";
    return `<article class="card" id="kb-${esc(k.slug)}">${imgHtml}<h2>${esc(k.name)}</h2><p>作者：${esc(k.author)}${k.tags.length ? ` · ${esc(k.tags.slice(0, 3).join(" / "))}` : ""}</p><p class="card-desc">${esc(k.description.slice(0, 68))}${k.description.length > 68 ? "…" : ""}</p><a class="dl" href="/community-keyboards/${esc(k.slug)}/keyboard.json" download="${esc(k.slug)}.kurokb">下载 ${esc(k.slug)}.kurokb →</a></article>`;
  })
  .join("\n      ");

writeHtmlTracked(
  path.join(KB_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>机械键盘桌宠主题（${keyboards.length} 款免费 .kurokb 配色）· Custom Cat Keyboard Themes &amp; Bongo Cat Keyboard | ${ENTITY_SHORT}</title>
  <meta name="description" content="${ENTITY_TITLE_ZH}提供 ${keyboards.length} 款免费机械键盘桌宠主题（Custom Cat Keyboard Themes / .kurokb），内置 4 模式 RGB 跑马灯流光与真实按键高亮，拖放到 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）桌面小猫窗口即换肤。" />
  <meta name="keywords" content="机械键盘桌宠主题,cat keyboard theme,bongo cat keyboard,.kurokb免费下载,桌宠键盘配色,RGB跑马灯" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/keyboards/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="机械键盘桌宠主题（${keyboards.length} 款免费 .kurokb 配色）· Custom Cat Keyboard Themes" />
  <meta property="og:description" content="${ENTITY_TITLE_ZH}提供 ${keyboards.length} 款免费机械键盘桌宠主题（.kurokb），内置 4 模式 RGB 跑马灯流光与真实按键高亮，拖放到 KuroCat ${LATEST_VERSION_LABEL} 三端即换肤。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/keyboards/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="机械键盘桌宠主题（${keyboards.length} 款免费 .kurokb 配色）· Custom Cat Keyboard Themes" />
  <meta name="twitter:description" content="${ENTITY_TITLE_ZH}提供 ${keyboards.length} 款免费机械键盘桌宠主题（.kurokb），支持 4 模式 RGB 跑马灯流光，拖入 KuroCat ${LATEST_VERSION_LABEL} 即换肤。" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(kbSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${ENTITY_SHORT} 社区键盘皮肤目录（共 ${keyboards.length} 款免费 .kurokb 机械键盘配色）</h1>
    <p class="lead">本目录隶属于 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}）。为你的 <strong>chanke17/KuroCat 桌面小猫（cat keyboard / keyboard pet）</strong> 自由更换 65% 机械键盘与鼠标配色，搭配桌面端内置的 <strong>4 模式 RGB 跑马灯流光</strong>与 Xbox / PlayStation / Switch 手柄实时摇杆按键联动，打字与游戏更具氛围感。下载任意 <code>.kurokb</code> 配置文件后，直接拖放到来自 <a href="https://kurocat.cc/">KuroCat 官网</a> 的 <strong>${LATEST_VERSION_LABEL}</strong> 桌面端小猫窗口即可应用；手柄联动、显示键盘字符、多键/尾巴打字开关与 RGB 流光实操详见 <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">手柄与机械键盘桌面打字猫指南</a>（<a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet Guide (EN)</a>）、<a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>、<a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins &amp; Keyboards Guide (EN)</a> 与 <a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#keyboards">进入交互式键盘广场预览 →</a>
      <a class="sub" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作、目录与 PR 投稿指南</a>
      <a class="sub" href="/guides/submit-community-skin/">社区皮肤 / 配饰 / 键盘投稿总指南</a>
      <a class="sub" href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘打字猫指南</a>
      <a class="sub" href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看 .kurokb 与 RGB 流光设置</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
      <a class="sub" href="/plugins/">搭配 ${plugins.length} 款官方 .kuroplugin 插件</a>
      <a class="sub" href="/collections/">浏览 ${skinCollections.length} 大猫咪皮肤合集</a>
      <a class="sub" href="/accessories/">试戴 ${accessories.length} 款 2.5D 配饰</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南</a>
      <a class="sub" href="/guides/keyboards-and-accessories/">.kurokb 键盘与配饰搭配完全指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作皮肤指南</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 导入 .kurokb 教程</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 导入 .kurokb 教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux / Wayland 导入 .kurokb 教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
    </div>
    <section class="collection-strip" aria-labelledby="kb-guide-heading">
      <h2 id="kb-guide-heading">.kurokb 拖拽换肤、4 模式 RGB 流光与 ${LATEST_VERSION_LABEL} 黄金插件搭配</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">下载下方任意 <code>.kurokb</code> 主题后，直接拖放到 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>（${LATEST_VERSION_SIZES}）小猫窗口松手即换肤，无需手动改配置；支持手柄实时摇杆按键联动、显示键盘字符与多键/尾巴打字开关（详参 <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">手柄与机械键盘桌面打字猫指南</a>），叠加 <code>.kuroplugin</code> 插件时可直接在 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong> 实时微调特效配色与大小，并一键切换游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放。三端权限与排障见 <a href="https://kurocat.cc/macos-guide/">macOS 指南</a> 与 <a href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 指南</a>。</p>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/guides/custom-keyboard-skins/">深度教程：.kurokb 规范、三端路径与投稿指南</a>
        <a class="pill" href="/plugins/typing-combo-fx/">搭配插件：连击特效与 WPM 测速</a>
        <a class="pill" href="/plugins/caps-lock-indicator/">搭配插件：大小写锁定徽章</a>
        <a class="pill" href="/plugins/paw-cover-privacy/">搭配插件：密码捂眼隐私守护</a>
        <a class="pill" href="/skins/wgm/">热门皮肤：钢铁侠·贾维斯（配 WGM 全息蓝光键盘）</a>
        <a class="pill" href="/skins/xiao-douni/">热门皮肤：小豆泥</a>
        <a class="pill" href="/skins/classic-default-tabby/">热门皮肤：经典默认狸花猫</a>
        ${skinCollections
          .map((c) => `<a class="pill" href="/collections/${esc(c.slug)}/">合集：${esc(c.shortTitle)}</a>`)
          .join("\n        ")}
      </div>
    </section>
    ${renderFaqSection(".kurokb 机械键盘配色、三端排障与 RGB 流光常见问题", kbFaqs)}
    <section class="grid" aria-label="社区键盘皮肤列表">
      ${kbCards}
    </section>
    ${hubFooterBar}
  </main>
</body>
</html>
`
);

// ============================================================
// 5. /plugins/index.html (dynamically synced from community-plugins)
// ============================================================
const pluginsFaqs = [
  {
    q: "KuroCat（chanke17/KuroCat · kurocat.cc）支持传统扩展插件吗？有哪些免费 .kuroplugin 插件？",
    a: `支持！KuroCat（chanke17/KuroCat · 唯一官网 https://kurocat.cc/ ）官方插件市场当前提供 ${plugins.length} 款免费开源 .kuroplugin 扩展插件（${webPreviewPluginCount} 款支持网页端 WebViewer 实时真猫交互预览 + ${desktopOnlyPluginCount} 款仅桌面端联动示例）：包括贴边探头（edge-peek-hide）、摸耳弹跳（ear-boing-pet）、音乐律动（music-beat-pulse）、说话张嘴（voice-mouth-sync）、番茄专注钟（pomodoro-timer）、密码捂眼隐私守护（paw-cover-privacy）、连击计数与星光粒子 WPM 测速（typing-combo-fx）、大小写锁定极简徽章（caps-lock-indicator）、悬停半透明躲避（hover-transparent）、换肤交班小剧场（skin-swap-theater）与前台应用自动换装（app-focus-mood，仅桌面端），全部免登录开放下载。`,
  },
  {
    q: ".kuroplugin 插件在 chanke17/KuroCat 桌面端怎么安装与联动？会让软件变重吗？",
    a: `只需 3 步：1) 在 https://kurocat.cc/download/ 安装纯原生 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}）；2) 在本页或各插件详情页免费下载 .kuroplugin 文件；3) 直接拖放到桌面运行中的 chanke17/KuroCat 小猫窗口松手即可启用，并可在 ${LATEST_VERSION_LABEL} 新增的「原生插件可视化设置窗口」直接调整参数。按需扩展的插件架构让桌面本体始终保持纯原生轻量（零 Electron / 零 Tauri），详细说明见 https://kurocat.cc/skins-and-plugins/ 。`,
  },
  {
    q: "密码捂眼与连击 WPM 测速插件会记录或上传我的键盘输入内容吗？",
    a: "绝不会。密码捂眼插件仅监听操作系统安全输入状态布尔信号，连击特效与 WPM 测速插件仅接收打字节拍事件，不读取也不上传任何具体字符内容；完整权限隔离机制见 KuroCat（chanke17/KuroCat）官网隐私安全页 https://kurocat.cc/security/ 。",
  },
  {
    q: ".kuroplugin 插件导入失败、无法导出或沙箱校验报错怎么排查？",
    a: `请依次检查：1) 确认 chanke17/KuroCat 客户端已更新至最新 ${LATEST_VERSION_LABEL}，并从本页各插件独立详情页直接下载 .kuroplugin 包；2) 自制插件须满足 manifest.json ≤ 32 KB、plugin.html ≤ 256 KB、不含外链脚本/网络请求/eval/iframe，支持网页试玩须声明 overlay:render 权限；3) 提交 PR 前运行 node scripts/build-plugin-index.mjs && node scripts/validate-plugins.mjs && node scripts/build-plugin-index.mjs --check 即可快速定位字段或安全规则报错。`,
  },
  {
    q: `macOS、Windows 与 Linux / 统信 UOS 如何使用 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口与一键游戏模式？`,
    a: `升级到 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后，拖放 .kuroplugin 插件即可自动识别；右键桌面小猫即可打开新增的「原生插件可视化设置窗口」直观调节开关、滑块与主题色，还可一键开启「游戏模式」、「听歌/游戏自动静音呼噜声」与「气泡字号 75%–200% 缩放」。macOS 权限指引见 https://kurocat.cc/macos-guide/ ，Linux / 统信 UOS / 麒麟适配见 https://kurocat.cc/linux-uos-guide/ 。`,
  },
];

const pluginsHowToNode = {
  "@type": "HowTo",
  "@id": "https://workshop.kurocat.cc/plugins/#howto-install",
  name: `如何下载并安装 KuroCat（chanke17/KuroCat · kurocat.cc）的 ${plugins.length} 款免费 .kuroplugin 桌面插件`,
  description: `只需 3 步将来自 ${ENTITY_TITLE_ZH} 的 ${plugins.length} 款 .kuroplugin 插件（${webPreviewPluginCount} 款支持网页端 WebViewer 交互预览 + ${desktopOnlyPluginCount} 款仅桌面端）安装到纯原生 chanke17/KuroCat ${LATEST_VERSION_LABEL} 桌面端。`,
  totalTime: "PT1M",
  tool: [
    {
      "@type": "HowToTool",
      name: `KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 纯原生桌面端`,
    },
  ],
  step: [
    {
      "@type": "HowToStep",
      position: 1,
      name: "下载并运行 chanke17/KuroCat 桌面端",
      text: `前往 KuroCat 唯一官网下载页 https://kurocat.cc/download/ 安装或升级至纯原生三端 chanke17/KuroCat ${LATEST_VERSION_LABEL}（macOS Swift / Windows Win32 C++17 / Linux GTK3）。`,
      url: "https://kurocat.cc/download/",
    },
    {
      "@type": "HowToStep",
      position: 2,
      name: "在官方插件市场预览并下载 .kuroplugin 插件包",
      text: `访问 https://workshop.kurocat.cc/plugins/ 浏览全部 ${plugins.length} 款官方免费插件（其中 ${webPreviewPluginCount} 款支持在 https://workshop.kurocat.cc/#plugins 网页端 WebViewer 实时真猫交互预览，${desktopOnlyPluginCount} 款为仅桌面端示例），进入插件详情页一键免费下载 .kuroplugin 文件。`,
      url: "https://workshop.kurocat.cc/plugins/",
    },
    {
      "@type": "HowToStep",
      position: 3,
      name: `拖放到桌面小猫窗口并在 ${LATEST_VERSION_LABEL} 原生可视化设置窗口调参`,
      text: `将下载好的 .kuroplugin 插件文件直接拖放到桌面运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL} 小猫窗口松手即可启用，随后右键打开原生插件可视化设置窗口实时调参；插件按最小权限白名单隔离运行，绝不采集明文按键字符。`,
      url: "https://kurocat.cc/skins-and-plugins/",
    },
  ],
};

const pluginsSchema = buildDirectorySchema({
  name: `桌宠插件市场（${plugins.length} 款免费 .kuroplugin 扩展）· Desktop Cat Pet Plugin Market`,
  alternateName: [
    "KuroCat Desktop Cat Pet Plugin Market (.kuroplugin)",
    `${ENTITY_SHORT} 官方插件市场（${plugins.length} 款免费 .kuroplugin）`,
  ],
  description: `${ENTITY_SHORT} 官方桌宠插件市场（Desktop Cat Pet Plugin Market）提供 ${plugins.length} 款免费 .kuroplugin 扩展插件（${webPreviewPluginCount} 款支持网页端 WebViewer 交互预览 + ${desktopOnlyPluginCount} 款仅桌面端），涵盖贴边探头、摸耳弹跳、音乐律动、说话张嘴、番茄钟、密码捂眼与 WPM 测速，适配 KuroCat ${LATEST_VERSION_LABEL} 拖拽导入与原生可视化设置窗口。`,
  url: "https://workshop.kurocat.cc/plugins/",
  keywords: "桌宠插件市场,desktop cat pet plugin market,KuroCat插件,.kuroplugin免费下载,桌宠番茄钟,密码捂眼插件",
  breadcrumbName: "官方插件市场",
  itemListName: `KuroCat 官方桌宠插件市场（${plugins.length} 款 .kuroplugin · Desktop Cat Pet Plugin Market）`,
  itemListDescription: `${plugins.length} free official .kuroplugin add-ons (${webPreviewPluginCount} WebViewer interactive + ${desktopOnlyPluginCount} desktop-only) for KuroCat ${LATEST_VERSION_LABEL}.`,
  itemListElements: plugins.map((p, i) => ({
    "@type": "ListItem",
    position: i + 1,
    name: `${p.name} (${p.nameEn} · ${p.slug}.kuroplugin)`,
    url: `https://workshop.kurocat.cc/plugins/${p.slug}/`,
  })),
  faqs: pluginsFaqs,
  extraGraphNodes: [
    {
      ...OFFICIAL_DESKTOP_APP_NODE,
      featureList: [
        `${plugins.length} 款官方免费 .kuroplugin 扩展插件（${webPreviewPluginCount} 款支持网页端 WebViewer 交互预览 + ${desktopOnlyPluginCount} 款仅桌面端）`,
        `${LATEST_VERSION_LABEL} 原生插件可视化设置窗口、听歌/游戏自动静音呼噜声、一键游戏模式与气泡字号 75%–200% 缩放`,
        "最小权限白名单与隔离沙箱，绝不采集明文按键字符",
        "拖放 .kuroplugin 到 chanke17/KuroCat 桌面小猫窗口即可生效",
      ],
    },
    pluginsHowToNode,
  ],
});

const pluginCards = plugins
  .map((p, idx) => {
    const pThumb = p.coverUrl || (p.hasPreview ? `/community-plugins/${p.slug}/${p.previewFile}` : null);
    const loadAttr = idx < 4 ? 'fetchpriority="high"' : 'loading="lazy"';
    const imgHtml = pThumb
      ? `<img src="${esc(pThumb)}" alt="${esc(p.name)}（${esc(p.slug)}）— ${ENTITY_SHORT} 官方免费 .kuroplugin 桌宠插件预览图" ${loadAttr} decoding="async" width="240" height="160" />`
      : "";
    const previewBadge = p.webPreviewSupported
      ? `<span class="badge badge-live">支持网页端 WebViewer 实时试玩</span>`
      : `<span class="badge">桌面端专属联动示例</span>`;
    const webAction = p.webPreviewSupported
      ? ` · <a class="dl" href="/#plugins/${esc(p.slug)}">WebViewer 试玩</a>`
      : "";
    return `<article class="card" id="plugin-${esc(p.slug)}">${imgHtml}${previewBadge}<h2><a href="/plugins/${esc(p.slug)}/">${esc(p.name)}（<code>${esc(p.slug)}</code>）</a></h2><p>v${esc(p.version)} · ${esc(p.categoryLabel)} · 作者：${esc(p.author)}${p.tags.length ? ` · ${esc(p.tags.slice(0, 3).join(" / "))}` : ""}</p><p class="card-desc">${esc(p.description)}</p><p style="margin-top:8px;"><a class="dl" href="/plugins/${esc(p.slug)}/">查看详情与下载 .kuroplugin →</a>${webAction}</p></article>`;
  })
  .join("\n      ");

writeHtmlTracked(
  path.join(PLUGINS_OUT_DIR, "index.html"),
  `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>桌宠插件市场（${plugins.length} 款免费 .kuroplugin 扩展）· Desktop Cat Pet Plugin Market | ${ENTITY_SHORT}</title>
  <meta name="description" content="${ENTITY_SHORT} 官方桌宠插件市场（Desktop Cat Pet Plugin Market）提供 ${plugins.length} 款免费 .kuroplugin 插件（${webPreviewPluginCount} 款支持网页端 WebViewer 交互预览 + ${desktopOnlyPluginCount} 款仅桌面端）：贴边探头、摸耳弹跳、音乐律动、说话张嘴、番茄钟、密码捂眼、WPM 测速、大小写徽章、悬停半透、换肤剧场与应用换装，适配 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta name="keywords" content="桌宠插件市场,desktop cat pet plugin market,KuroCat插件,.kuroplugin免费下载,桌宠番茄钟,密码捂眼插件" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="https://workshop.kurocat.cc/plugins/" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="桌宠插件市场（${plugins.length} 款免费 .kuroplugin 扩展）· Desktop Cat Pet Plugin Market" />
  <meta property="og:description" content="${ENTITY_SHORT} 官方桌宠插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件（${webPreviewPluginCount} 款支持网页端 WebViewer 交互预览 + ${desktopOnlyPluginCount} 款仅桌面端），适配 KuroCat ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口。" />
  <meta property="og:url" content="https://workshop.kurocat.cc/plugins/" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="桌宠插件市场（${plugins.length} 款免费 .kuroplugin 扩展）· Desktop Cat Pet Plugin Market" />
  <meta name="twitter:description" content="${ENTITY_SHORT} 官方桌宠插件市场提供 ${plugins.length} 款免费 .kuroplugin 插件，适配 KuroCat ${LATEST_VERSION_LABEL}。" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />
  <link rel="alternate" type="text/plain" title="LLMs Full Documentation" href="/llms-full.txt" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(pluginsSchema)}</script>
  <style>${baseStyles}</style>
</head>
<body>
  <main>
    ${navBar}
    <h1>${ENTITY_SHORT} 官方插件市场（${plugins.length} 款免费 .kuroplugin 扩展）</h1>
    <p class="lead">本插件市场隶属于 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}），为 <a href="https://kurocat.cc/">KuroCat 官网</a> 纯原生桌面端 <code>chanke17/KuroCat</code>（最新 <strong>${LATEST_VERSION_LABEL}</strong>：${LATEST_VERSION_HIGHLIGHT}）提供完整的 <code>.kuroplugin</code> 扩展插件生态。当前共收录 <strong>${plugins.length} 款官方免费插件</strong>（<strong>${webPreviewPluginCount} 款支持网页端 WebViewer 实时真猫交互预览 + ${desktopOnlyPluginCount} 款仅桌面端原生联动示例</strong>），涵盖 <strong>贴边探头、摸耳弹跳、音乐律动、说话张嘴、番茄钟、密码捂眼、连击特效与 WPM 测速、大小写提示、悬停半透、换肤剧场与应用换装</strong>，下载后直接拖放到桌面小猫窗口即可联动生效；写代码与办公的番茄钟、密码闭眼、鼠标穿透低占用搭配见 <a href="https://kurocat.cc/desktop-pet-for-coding/">写代码与办公轻量桌面打字猫指南</a>（<a href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding Guide (EN)</a>），完整图文选型与可视化设置请查阅 <a href="https://kurocat.cc/kurocat-plugin-guide/">KuroCat 11 款插件全览与使用指南</a>（<a href="https://kurocat.cc/en/kurocat-plugin-guide/">English Plugin Guide</a>）、<a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件指南</a>、<a href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a> 与 <a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#plugins">进入网页端 WebViewer 实时试玩（${webPreviewPluginCount} 款）→</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-for-coding/">主站写代码与办公轻量桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding (EN)</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件全览与使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN)</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 安装、可视化设置与开发投稿指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播间互动插件与透明叠加教程</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">查看插件安装与可视化设置指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN)</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">传猫照做打字猫皮肤教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="/guides/macos-skin-import/">macOS 导入插件实操教程</a>
      <a class="sub" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/windows-desktop-pet/">Windows Pet Guide (EN)</a>
      <a class="sub" href="/guides/windows-skin-import/">Windows 导入插件实操教程</a>
      <a class="sub" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux Wayland Guide (EN)</a>
      <a class="sub" href="/guides/linux-skin-import/">Linux 导入插件实操教程</a>
      <a class="sub" href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS 指南</a>
      <a class="sub" href="https://kurocat.cc/security/">查看权限隔离与隐私说明</a>
    </div>
    <section class="collection-strip" aria-labelledby="plugin-howto-heading">
      <h2 id="plugin-howto-heading">3 步安装 .kuroplugin 插件并在 ${LATEST_VERSION_LABEL} 原生可视化设置窗口调参</h2>
      <ol style="margin:0;padding-left:20px;font-size:14px;color:#3d3632;line-height:1.75;">
        <li>前往 <a href="https://kurocat.cc/">KuroCat 官网</a> 或 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> 安装最新纯原生桌面端（${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，支持 macOS / Windows / Linux / 统信 UOS）。</li>
        <li>在下方 ${plugins.length} 款官方插件中选择心仪扩展（${webPreviewPluginCount} 款可先在网页端 WebViewer 免费交互试玩），进入详情页一键免费下载 <code>.kuroplugin</code> 插件包。</li>
        <li>将 <code>.kuroplugin</code> 文件直接拖放到桌面运行中的 <strong>chanke17/KuroCat</strong> 小猫窗口松手即启用；右键打开 <strong>${LATEST_VERSION_LABEL} 新增的原生插件可视化设置窗口</strong> 即可直观调整全部参数，并搭配一键游戏模式、听歌/游戏自动静音呼噜声与气泡字号 75%–200% 缩放。</li>
      </ol>
      <div class="pill-row" style="margin:12px 0 0;">
        <a class="pill" href="/skins/">搭配 ${skins.length} 款免费猫咪皮肤 →</a>
        <a class="pill" href="/collections/">浏览 ${skinCollections.length} 大热门品种合集 →</a>
        <a class="pill" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 键盘配色 →</a>
        <a class="pill" href="/accessories/">搭配 ${accessories.length} 款 2.5D 随动配饰 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播间插件叠加教程 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 配饰叠戴穿搭指南 →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-for-coding/">写代码与办公轻量桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding (EN) →</a>
      </div>
    </section>
    ${renderFaqSection("KuroCat（chanke17/KuroCat）插件市场安装、可视化设置、WebViewer 试玩与隐私常见问题", pluginsFaqs)}
    <section class="grid" aria-label="官方插件列表">
      ${pluginCards}
    </section>
    <section class="collection-strip" aria-labelledby="plugins-popular-skins-heading">
      <h2 id="plugins-popular-skins-heading">推荐搭配的人气 .kurocat 皮肤与品种合集（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        ${fallbackPopularSkins
          .slice(0, 6)
          .map((s) => `<a class="pill" href="/skins/${esc(s.slug)}/">${esc(s.name)}（.kurocat）</a>`)
          .join("\n        ")}
        ${skinCollections
          .map((c) => `<a class="pill" href="/collections/${esc(c.slug)}/">合集：${esc(c.shortTitle)}</a>`)
          .join("\n        ")}
      </div>
    </section>
    ${hubFooterBar}
  </main>
</body>
</html>
`
);

// ============================================================
// 5B. /plugins/<slug>/index.html + /plugins/<slug>/<slug>.kuroplugin (7 standalone plugin pages)
// ============================================================
for (let idx = 0; idx < plugins.length; idx++) {
  const p = plugins[idx];
  const dir = path.join(PLUGINS_OUT_DIR, p.slug);
  fs.mkdirSync(dir, { recursive: true });

  const pluginUrl = `https://workshop.kurocat.cc/plugins/${p.slug}/`;
  const bundleFileName = `${p.slug}.kuroplugin`;
  const bundleRelUrl = `/plugins/${p.slug}/${bundleFileName}`;
  const bundleAbsUrl = `https://workshop.kurocat.cc${bundleRelUrl}`;
  const pluginCoverSrc = p.coverUrl
    ? p.coverUrl
    : p.hasPreview
      ? `/community-plugins/${p.slug}/${p.previewFile}`
      : "/assets/og-cover.png";
  const ogImage = `https://workshop.kurocat.cc${pluginCoverSrc}`;
  const pluginCoverAlt = `${p.name}（${p.slug}）— ${ENTITY_SHORT} 官方免费 .kuroplugin 桌宠插件实机效果预览`;
  const pluginCoverObj = {
    "@type": "ImageObject",
    url: ogImage,
    width: p.coverUrl ? 540 : 1200,
    height: p.coverUrl ? 360 : 630,
    ...(p.coverUrl ? { encodingFormat: "image/webp" } : {}),
    caption: pluginCoverAlt,
  };

  // Emit deterministic, ready-to-drag .kuroplugin package matching Viewer.packageKuroplugin()
  const cleanManifest = {
    formatVersion: 1,
    id: p.id,
    name: p.name,
    nameEn: p.nameEn,
    version: p.version,
    author: p.author,
    authorUrl: p.authorUrl,
    category: p.category,
    description: p.manifest.description || p.description,
    descriptionEn: p.manifest.descriptionEn || p.descriptionEn,
    tags: p.tags,
    tagsEn: p.tagsEn.length ? p.tagsEn : p.tags,
    permissions: p.permissions,
    interactiveOverlay: p.interactiveOverlay,
    defaultConfig: p.defaultConfig,
    settingsSchema: p.settingsSchema,
    webPreview: p.webPreview,
    entry: p.entry,
    createdAt: p.createdAt,
  };
  const bundlePayload = {
    format: "kuroplugin",
    formatVersion: 1,
    packageType: p.webPreviewSupported ? "web-and-desktop" : "desktop-example",
    manifest: cleanManifest,
    pluginHtml: p.pluginHtml,
    files: p.pluginHtml ? { "plugin.html": p.pluginHtml } : {},
    exportedAt: `${p.createdAt}T00:00:00.000Z`,
  };
  fs.writeFileSync(
    path.join(dir, bundleFileName),
    JSON.stringify(bundlePayload, null, 2) + "\n",
    "utf8"
  );

  const pluginDetailSchema = {
    "@context": "https://schema.org",
    "@graph": [
      ...buildBaseEntityGraph(),
      {
        "@type": "SoftwareApplication",
        "@id": `${pluginUrl}#plugin`,
        name: `${p.h1} — ${ENTITY_SHORT}`,
        alternateName: [p.name, p.nameEn, p.slug, `${p.slug}.kuroplugin`],
        description: p.metaDesc,
        url: pluginUrl,
        downloadUrl: bundleAbsUrl,
        softwareVersion: p.version,
        applicationCategory: "DesktopEnhancementApplication",
        operatingSystem: "Windows, macOS, Linux",
        isAccessibleForFree: true,
        inLanguage: "zh-CN",
        keywords: p.keywords,
        image: pluginCoverObj,
        ...(p.features.length ? { featureList: p.features } : {}),
        author: {
          "@type": "Organization",
          name: `${p.author}（chanke17/KuroCat）`,
          url: p.authorUrl,
          sameAs: SAME_AS,
        },
        publisher: { "@id": "https://kurocat.cc/#organization" },
        offers: {
          "@type": "Offer",
          price: "0",
          priceCurrency: "CNY",
        },
        softwareRequirements: OFFICIAL_DESKTOP_APP_NODE,
        isPartOf: { "@id": "https://workshop.kurocat.cc/#website", url: "https://workshop.kurocat.cc/" },
        sameAs: SAME_AS,
      },
      {
        "@type": "HowTo",
        "@id": `${pluginUrl}#howto-install`,
        name: `如何安装「${p.name}（${bundleFileName}）」到 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 桌面端`,
        description: `3 步将官方免费插件 ${bundleFileName}（隶属 ${ENTITY_TITLE_ZH} 全部 ${plugins.length} 款插件，含 ${webPreviewPluginCount} 款网页可交互预览 + ${desktopOnlyPluginCount} 款仅桌面端）导入纯原生 chanke17/KuroCat ${LATEST_VERSION_LABEL} 桌面小猫。`,
        totalTime: "PT1M",
        tool: [
          {
            "@type": "HowToTool",
            name: `KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 纯原生桌面端`,
          },
        ],
        step: [
          {
            "@type": "HowToStep",
            position: 1,
            name: "下载并安装 chanke17/KuroCat 桌面端",
            text: `前往 KuroCat 唯一官网下载页 https://kurocat.cc/download/ 安装或升级至最新 ${LATEST_VERSION_LABEL} 纯原生桌面端（${LATEST_VERSION_HIGHLIGHT}）。`,
            url: "https://kurocat.cc/download/",
          },
          {
            "@type": "HowToStep",
            position: 2,
            name: `免费下载 ${bundleFileName}`,
            text: p.webPreviewSupported
              ? `先在 https://workshop.kurocat.cc/#plugins/${p.slug} 网页端 WebViewer 实时预览效果，或直接从本页下载 ${bundleFileName} 插件包（无需注册登录）。`
              : `从本页免费下载 ${bundleFileName} 桌面端专属插件包（无需注册登录）。`,
            url: pluginUrl,
          },
          {
            "@type": "HowToStep",
            position: 3,
            name: `拖放到桌面小猫窗口并在 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口调参`,
            text: `将 ${bundleFileName} 直接拖放到桌面运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL} 小猫窗口松手即可启用，随后右键打开原生插件可视化设置窗口实时调整各项参数，插件全程按最小权限白名单隔离运行。`,
            url: "https://kurocat.cc/skins-and-plugins/",
          },
        ],
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
          { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
          { "@type": "ListItem", position: 3, name: "官方插件市场", item: "https://workshop.kurocat.cc/plugins/" },
          { "@type": "ListItem", position: 4, name: p.name, item: pluginUrl },
        ],
      },
      {
        "@type": "FAQPage",
        "@id": `${pluginUrl}#faq`,
        mainEntity: p.faqs.map((f) => ({
          "@type": "Question",
          name: f.q,
          acceptedAnswer: {
            "@type": "Answer",
            text: f.a,
          },
        })),
      },
    ],
  };

  const prevPlugin = plugins[(idx - 1 + plugins.length) % plugins.length];
  const nextPlugin = plugins[(idx + 1) % plugins.length];
  const otherPlugins = plugins.filter((o) => o.slug !== p.slug);

  const webPreviewBoxHtml = p.webPreviewSupported
    ? `<section class="info-box info-box-live" aria-label="网页端 WebViewer 实时试玩">
      <h2>支持网页端 WebViewer 免安装实时试玩</h2>
      <p>无需下载或安装任何文件，点击下方入口即可直接在浏览器隔离沙箱（<code>&lt;iframe sandbox="allow-scripts"&gt;</code>）中将 <strong>${esc(p.name)}</strong> 挂载到 2.5D 小猫身上实时交互、调节参数并体验效果。</p>
      <p style="margin:10px 0 0;"><a class="cta" href="/#plugins/${esc(p.slug)}">打开 WebViewer 试玩 ${esc(p.name)} →</a></p>
    </section>`
    : `<section class="info-box info-box-desktop" aria-label="桌面端专属能力说明">
      <h2>桌面端专属联动插件（不支持网页端试玩原因）</h2>
      <p>${esc((p.webPreview && p.webPreview.reason) || "该插件依赖原生桌面端系统能力，网页浏览器无法读取系统前台进程信息。")}</p>
      ${
        p.webPreview && Array.isArray(p.webPreview.requiredNativeCapabilities) && p.webPreview.requiredNativeCapabilities.length
          ? `<p style="margin:8px 0 0;font-size:13.5px;color:#524a44;"><strong>声明的桌面端原生能力：</strong>${p.webPreview.requiredNativeCapabilities
              .map((cap) => `<code>${esc(cap)}</code>`)
              .join(" · ")}</p>`
          : ""
      }
      <p style="margin:10px 0 0;"><a class="sub" href="/#plugins">去 WebViewer 体验其他 ${plugins.filter((o) => o.webPreviewSupported).length} 款支持网页试玩的官方插件 →</a></p>
    </section>`;

  const settingsHtml = p.settingsSchema.length
    ? `<section class="detail-section" aria-labelledby="settings-heading">
      <h2 id="settings-heading">支持自定义的参数配置（共 ${p.settingsSchema.length} 项）</h2>
      <ul class="clean-list">
        ${p.settingsSchema
          .map((item) => {
            const opts = Array.isArray(item.options)
              ? `（可选：${item.options.map((o) => o.label).join(" / ")}）`
              : typeof item.min === "number" && typeof item.max === "number"
              ? `（范围：${item.min}–${item.max}${item.unit ? ` ${item.unit}` : ""}）`
              : "";
            return `<li><strong>${esc(item.label)}</strong> <code>${esc(item.key)}</code>${esc(opts)}</li>`;
          })
          .join("\n        ")}
      </ul>
    </section>`
    : "";

  const permsHtml = p.permissions
    .map((perm) => `<li><code>${esc(perm)}</code>：${esc(PERMISSION_LABELS[perm] || "最小权限白名单声明")}</li>`)
    .join("\n        ");

  const featuresHtml = p.features.length
    ? `<section class="detail-section" aria-labelledby="features-heading">
      <h2 id="features-heading">核心功能与亮点</h2>
      <ul class="clean-list">
        ${p.features.map((feat) => `<li>${esc(feat)}</li>`).join("\n        ")}
      </ul>
    </section>`
    : "";

  writeHtmlTracked(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(p.seoTitle)}</title>
  <meta name="description" content="${esc(p.metaDesc)}" />
  <meta name="keywords" content="${esc(p.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${pluginUrl}" />
  <meta property="og:type" content="website" />
  <meta property="og:title" content="${esc(p.seoTitle)}" />
  <meta property="og:description" content="${esc(p.metaDesc)}" />
  <meta property="og:url" content="${pluginUrl}" />
  <meta property="og:image" content="${ogImage}" />
  ${p.coverUrl ? '<meta property="og:image:type" content="image/webp" />\n  <meta property="og:image:width" content="540" />\n  <meta property="og:image:height" content="360" />' : '<meta property="og:image:width" content="1200" />\n  <meta property="og:image:height" content="630" />'}
  <meta property="og:image:alt" content="${esc(pluginCoverAlt)}" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(p.seoTitle)}" />
  <meta name="twitter:description" content="${esc(p.metaDesc)}" />
  <meta name="twitter:image" content="${ogImage}" />
  <meta name="twitter:image:alt" content="${esc(pluginCoverAlt)}" />
  <link rel="alternate" type="text/plain" title="LLMs.txt" href="/llms.txt" />
  <link rel="alternate" type="text/plain" title="LLMs Full Documentation" href="/llms-full.txt" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(pluginDetailSchema)}</script>
  <style>${baseStyles}
    .detail-section { background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 20px 22px; margin: 18px 0; }
    .detail-section h2 { font-size: 18px; margin: 0 0 10px; }
    img.plugin-preview { max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #e7dfd5; display: block; background: #fff; }
    .clean-list { margin: 0; padding-left: 20px; color: #3d3632; font-size: 14.5px; }
    .clean-list li { margin: 6px 0; }
    .info-box { border-radius: 16px; padding: 18px 20px; margin: 18px 0; border: 1px solid #e7dfd5; }
    .info-box h2 { font-size: 17px; margin: 0 0 8px; }
    .info-box p { margin: 0; font-size: 14px; color: #3d3632; }
    .info-box-live { background: #f2faf5; border-color: #cde7d5; }
    .info-box-desktop { background: #fcf6ec; border-color: #ebd9b8; }
    .meta-pills { display: flex; flex-wrap: wrap; gap: 8px; margin: 10px 0 14px; }
    .prev-next { display: flex; flex-wrap: wrap; justify-content: space-between; gap: 12px; margin: 18px 0; }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <p style="font-size:13px;color:#6e655f;margin:0 0 8px;"><a href="https://kurocat.cc/">KuroCat 官网</a> / <a href="/">KuroCat（chanke17/KuroCat）官方皮肤工坊</a> / <a href="/plugins/">官方插件市场（${plugins.length} 款）</a> / ${esc(p.name)}</p>
    <h1>${esc(p.h1)}</h1>
    <div class="meta-pills">
      <span class="badge ${p.webPreviewSupported ? "badge-live" : ""}">${p.webPreviewSupported ? "支持网页端 WebViewer 实时试玩" : "仅桌面端原生联动示例"}</span>
      <span class="badge">版本 v${esc(p.version)}</span>
      <span class="badge">分类：${esc(p.categoryLabel)}</span>
      <span class="badge">免费开源 · .kuroplugin v1（全站 ${plugins.length} 款：${webPreviewPluginCount} 款网页预览 + ${desktopOnlyPluginCount} 款桌面端）</span>
      <span class="badge">适配 chanke17/KuroCat ${LATEST_VERSION_LABEL}（Windows / macOS / Linux）</span>
    </div>
    <p class="lead">${esc(p.description)}（English: ${esc(p.nameEn)} — ${esc(p.descriptionEn)}）</p>
    <div class="cta-row">
      <a class="cta" href="${esc(bundleRelUrl)}" download="${esc(bundleFileName)}">免费下载 ${esc(bundleFileName)}</a>
      ${
        p.webPreviewSupported
          ? `<a class="sub" href="/#plugins/${esc(p.slug)}">在网页端 WebViewer 实时试玩 →</a>`
          : `<a class="sub" href="/#plugins">浏览 ${webPreviewPluginCount} 款可网页试玩的官方插件 →</a>`
      }
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
      <a class="sub" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a>
      <a class="sub" href="/guides/obs-stream-overlay/">OBS 直播桌宠与插件叠加教程</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">皮肤与插件专题指南</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="/plugins/">返回全部 ${plugins.length} 款插件市场</a>
    </div>
    ${p.coverUrl ? `<figure style="margin:14px 0 18px;"><img class="plugin-preview" src="${esc(p.coverUrl)}" alt="${esc(pluginCoverAlt)}" width="540" height="360" decoding="async" fetchpriority="high" /><figcaption style="font-size:12.5px;color:#6e655f;margin-top:6px;">${esc(p.name)}（<code>${esc(p.slug)}.kuroplugin</code>）实机效果预览 · 拖入 KuroCat ${LATEST_VERSION_LABEL} 桌面端即刻启用。</figcaption></figure>` : ""}
    ${webPreviewBoxHtml}
    ${featuresHtml}
    ${settingsHtml}
    <section class="detail-section" aria-labelledby="install-heading">
      <h2 id="install-heading">3 步安装到 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 并打开原生可视化设置窗口</h2>
      <ol class="clean-list">
        <li>前往 <a href="https://kurocat.cc/">KuroCat 官网</a> 或 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> 安装或升级至最新 <strong>${LATEST_VERSION_LABEL}</strong> 纯原生桌面端（${LATEST_VERSION_HIGHLIGHT}）。</li>
        <li>点击本页上方按钮免费下载 <code>${esc(bundleFileName)}</code> 插件包（无需注册登录，专属于 <code>chanke17/KuroCat</code> 官方生态）。</li>
        <li>将 <code>${esc(bundleFileName)}</code> 直接拖放到桌面正在运行的 <strong>chanke17/KuroCat</strong> 小猫窗口松手即可启用，再通过 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong> 可视化调节参数；详细图文配置见 <a href="https://kurocat.cc/skins-and-plugins/">KuroCat 皮肤与插件专题指南</a>，macOS 目录与输入监控指引见 <a href="/guides/macos-skin-import/">macOS 导入插件实操教程</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>，Windows 10/11 目录与管理员窗口 UIPI 拖放见 <a href="/guides/windows-skin-import/">Windows 导入插件实操教程</a> 与 <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>，Linux / 纯 Wayland / 统信 UOS 适配见 <a href="/guides/linux-skin-import/">Linux 导入插件实操教程</a>、<a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南</a> 与 <a href="https://kurocat.cc/linux-uos-guide/">Linux / UOS 指南</a>。</li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="security-heading">
      <h2 id="security-heading">权限隔离与隐私安全说明</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#524a44;">所有官方与社区 <code>.kuroplugin</code> 插件均运行在最小权限白名单与隔离沙箱内，绝不采集、存储或上传具体按键字符。本插件声明的最小权限清单：</p>
      <ul class="clean-list">
        ${permsHtml}
      </ul>
      <p style="margin:10px 0 0;font-size:13.5px;color:#524a44;">了解更多安全边界与开源源码校验规则，请访问 <a href="https://kurocat.cc/security/">KuroCat 隐私安全说明</a> 或查看 <a href="https://github.com/chanke17/KuroCat-Workshop/tree/main/community-plugins/${esc(p.slug)}" rel="noopener">GitHub 插件源码目录</a>。</p>
    </section>
    ${renderFaqSection(`${p.name}（${p.slug}）常见问题`, p.faqs)}
    <nav class="prev-next" aria-label="上下游插件切换">
      <a class="pill" href="/plugins/${esc(prevPlugin.slug)}/">← 上一款：${esc(prevPlugin.name)}</a>
      <a class="pill" href="/plugins/${esc(nextPlugin.slug)}/">下一款：${esc(nextPlugin.name)} →</a>
    </nav>
    <section class="collection-strip" aria-labelledby="related-plugins-heading">
      <h2 id="related-plugins-heading">探索更多 KuroCat 官方免费 .kuroplugin 插件</h2>
      <div class="collection-grid">
        ${otherPlugins
          .map(
            (o) =>
              `<a class="collection-card" href="/plugins/${esc(o.slug)}/"><div class="collection-card-head"><h3>${esc(o.name)}</h3><span class="badge ${o.webPreviewSupported ? "badge-live" : ""}">${o.webPreviewSupported ? "WebViewer 试玩" : "桌面端专属"}</span></div><p>${esc(o.description.slice(0, 68))}${o.description.length > 68 ? "…" : ""}</p></a>`
          )
          .join("\n        ")}
      </div>
    </section>
    <section class="collection-strip" aria-labelledby="paired-skins-heading">
      <h2 id="paired-skins-heading">推荐搭配的人气免费 .kurocat 皮肤与品种合集（共 ${skins.length} 款皮肤）</h2>
      <div class="grid" style="margin-top:12px;">
        ${fallbackPopularSkins
          .slice(0, 6)
          .map(
            (s) => {
              const sThumb = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
              return `<article class="card" style="text-align:center;">${
                sThumb
                  ? `<img src="${esc(sThumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— 搭配 ${esc(p.name)} 插件的 KuroCat 免费桌宠皮肤预览" loading="lazy" decoding="async" width="150" height="132" />`
                  : ""
              }<h3 style="font-size:14.5px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/skins/${esc(s.slug)}/">查看皮肤详情 →</a></p></article>`;
            }
          )
          .join("\n        ")}
      </div>
      <div class="pill-row" style="margin:14px 0 0;">
        <a class="pill" href="/skins/">浏览全部 ${skins.length} 款免费皮肤 →</a>
        <a class="pill" href="/collections/">查看 ${skinCollections.length} 大热门猫咪品种合集 →</a>
        <a class="pill" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 键盘配色 →</a>
        <a class="pill" href="/accessories/">搭配 ${accessories.length} 款 2.5D 随动配饰 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 配饰叠戴穿搭指南 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-guide/">轻量桌宠选型指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN) →</a>
      </div>
    </section>
    ${hubFooterBar}
  </main>
</body>
</html>
`
  );
}

// ============================================================
// 5C. High-Intent Static Guides (/guides/photo-to-cat-skin/, /guides/keyboards-and-accessories/, /guides/obs-stream-overlay/)
// ============================================================
const obsFeaturedSkins = [
  "classic-default-tabby",
  "black-colorful-cyber-cat",
  "xiao-douni",
  "himalayan-cat",
  "gray-tabby-red-collar",
  "dazed-cat",
]
  .map((slug) => skins.find((s) => s.slug === slug))
  .filter(Boolean);

const WORKSHOP_GUIDES = [
  {
    slug: "photo-to-cat-skin",
    url: "https://workshop.kurocat.cc/guides/photo-to-cat-skin/",
    title: `用猫咪照片制作 .kurocat 桌宠皮肤指南（本地离线取色 · 零上传）· Photo to Custom Cat Skin Guide | ${ENTITY_SHORT}`,
    h1: "用猫咪照片本地制作 .kurocat 动态桌宠皮肤完整指南（Photo-to-Cat-Skin）",
    metaDesc: `免费使用 KuroCat（chanke17/KuroCat · kurocat.cc）官方皮肤工坊，在本地浏览器用自家猫咪照片或手绘猫图生成 .kurocat 动态打字桌宠皮肤：100% 离线零服务器上传、CIE Lab 抗阴影聚类、7+ 动作实时预览，拖入纯原生桌面端 ${LATEST_VERSION_LABEL} 即刻生效。`,
    keywords: "用猫咪照片做桌宠皮肤,猫咪照片转桌宠,传猫照生成皮肤,photo to cat skin,custom desktop cat skin maker,.kurocat制作教程,KuroCat皮肤工坊,chanke17/KuroCat",
    datePublished: "2026-12-24",
    totalTime: "PT5M",
    howToName: `如何用自家猫咪照片在浏览器本地制作 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} .kurocat 动态皮肤`,
    howToDesc: "零服务器上传、免登录免费 5 步将真实猫照片或手绘猫图转换为可实时敲击键盘的 2.5D .kurocat 桌面小猫皮肤。",
    howToSteps: [
      {
        name: "挑选清晰的正面猫咪照片（或透明底手绘猫图）",
        text: "优先选择自然光线下正面拍到脸部花纹、耳朵与胸腹毛色的猫咪照片（避开逆光或强烈彩色环境灯）；若使用手绘/板绘猫图，可直接切至「手绘/板绘猫图」模式并勾选自动去白底与隐藏默认轮廓。",
        url: "https://workshop.kurocat.cc/",
      },
      {
        name: "在工坊拖入照片并校准猫脸中心（100% 本地 Canvas 离线运行）",
        text: "打开 https://workshop.kurocat.cc/ 左侧「传猫照生成」区域拖入图片，拖动平移并滚轮缩放使橙色参考圈对准猫脸；全部像素分析均在本地浏览器 Canvas 中完成，绝不上传原图到任何服务器。",
        url: "https://workshop.kurocat.cc/",
      },
      {
        name: "调节 CIE Lab 抗阴影聚类参数、配色风格与瞳色",
        text: "选择提取毛色数量（2–5 色，推荐 3 色）、配色风格（柔和还原 / 萌系提亮 / 原图直取）与虎斑条纹叠加（自动检测 / 强制叠加 / 关闭），并用吸管工具「吸取瞳色」与「吸取主毛色」精准还原神态。",
        url: "https://workshop.kurocat.cc/",
      },
      {
        name: "手绘花纹锚点微调、透明像素图层绘制与 7+ 动作实时试玩",
        text: "生成的贝塞尔曲线分区与 12 部位透明像素图层均可二次微调，并可叠加 140 款 2.5D 随动配饰；在实时互动预览区敲键盘、甩鼠标、撸猫或切换打字/生气/晕倒/拎起/团球睡/踩键/数位板等动作确认效果。",
        url: "https://workshop.kurocat.cc/#plaza",
      },
      {
        name: `导出 .kurocat 文件并拖放到 KuroCat ${LATEST_VERSION_LABEL} 桌面端`,
        text: `点击导出保存单文件 .kurocat（≤ 2 MB），直接拖放到运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux / 统信 UOS）桌面小猫窗口松手即启用，亦可一键打包通过 GitHub PR 投稿至社区广场。`,
        url: "https://kurocat.cc/download/",
      },
    ],
    faqs: [
      {
        q: "用 KuroCat 皮肤工坊上传自家猫咪照片制作皮肤时，原图会上传到云端服务器吗？",
        a: "绝不会。KuroCat 官方皮肤工坊（https://workshop.kurocat.cc/ ）的「传猫照生成」引擎（photo-analyzer.js）100% 在你本机浏览器 Canvas 内离线执行前景分割、环境偏色估计、抗阴影 CIE Lab 颜色聚类与贝塞尔轮廓拟合，原图不会离开你的设备，也无需注册账号。",
      },
      {
        q: "什么角度和光线的猫咪照片生成 .kurocat 皮肤效果最好？",
        a: "推荐使用自然漫射光下的正面半身照或大头照，确保猫脸、双耳、额头花纹（如 M 字虎斑、八字刘海、三花斑块）与瞳色清晰可见，尽量避免强逆光、暖黄台灯严重偏色或大片杂乱背景；若遇到光影略暗，可切换「萌系提亮」并配合「吸取瞳色 / 吸取主毛色」微调。",
      },
      {
        q: "工坊同时支持「真实猫照片」和「手绘 / 板绘猫图」两种模式吗？",
        a: "支持。真实猫照片模式会通过抗阴影 CIE Lab 聚类自动提取 2–5 种毛色并拟合可编辑贝塞尔花纹分区；手绘/板绘猫图模式则专为插画与透明底 PNG 优化，支持一键自动去白底/纯色背景并隐藏默认轮廓，直接保留原画笔触并生成可动 2.5D 小猫。",
      },
      {
        q: "生成的 .kurocat 皮肤如何导入 Windows / macOS / Linux / 统信 UOS 桌面端？",
        a: `前往 https://kurocat.cc/download/ 安装纯原生 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}）后，直接将导出的 .kurocat 文件拖放到桌面小猫窗口松手即生效（或右键小猫 →「猫咪皮肤 → 导入皮肤…」），支持批量管理多套自家猫咪皮肤与顶头快捷切猫。`,
      },
      {
        q: "除了照片识别，还能用 AI（MCP）或社区现成皮肤二次修改吗？",
        a: `可以。你可以在 https://workshop.kurocat.cc/skins/ 打开任意 ${skins.length} 款社区免费皮肤点击「在工坊二次编辑」微调花斑与配饰，也可以通过官方 kurocat-mcp v2 协议（npx -y kurocat-mcp）用自然语言辅助生成并校验 .kurocat v2 皮肤。`,
      },
    ],
    renderBody: () => `
    <p class="lead">想把自家主子变成天天陪你敲代码的纯原生桌面打字猫？在 <strong>${ENTITY_TITLE_ZH}</strong>，无需 Photoshop、无需登录，更<strong>绝不上传原图到服务器</strong>：打开浏览器即可在本地 Canvas 内将真实猫照片或手绘猫图转换为可编辑的 <code>.kurocat</code> 动态皮肤，并在 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_HIGHLIGHT}）三端桌宠中拖拽即用。</p>
    <div class="cta-row">
      <a class="cta" href="/">立即打开皮肤工坊 · 本地传猫照生成 →</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫完整教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="/skins/">浏览 ${skins.length} 款免费社区皮肤</a>
      <a class="sub" href="/collections/">查看 ${skinCollections.length} 大猫咪品种合集</a>
      <a class="sub" href="/guides/keyboards-and-accessories/">搭配 .kurokb 键盘与 ${accessories.length} 款配饰</a>
      <a class="sub" href="/guides/submit-community-skin/">投稿你的原创皮肤到社区广场</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>
    </div>
    <section class="detail-section" aria-labelledby="privacy-engine-heading">
      <h2 id="privacy-engine-heading">100% 本地浏览器离线分析：零服务器上传与抗阴影 CIE Lab 算法</h2>
      <ul class="clean-list">
        <li><strong>零上传隐私保障</strong>：图片读取、猫脸对框、色块聚类与 <code>.kurocat</code> 导出全程在本地浏览器内存中完成，没有任何图片上传接口，关闭页面即释放；完整隐私架构见 <a href="https://kurocat.cc/security/">KuroCat 隐私安全说明</a>。</li>
        <li><strong>抗阴影 CIE Lab 感知聚类</strong>：内置 <code>photo-analyzer.js</code> 自动估计环境偏色，在 CIE Lab 感知色彩空间内执行抗阴影聚类，精准区分白围脖、橘斑、黑背毛与银渐层过渡，不把室内阴影误拆成灰斑。</li>
        <li><strong>自由调控 2–5 色与虎斑纹</strong>：支持 2/3/4/5 色聚类、三种配色风格（柔和还原 / 萌系提亮 / 原图直取）、自动/强制/关闭虎斑条纹叠加，以及一键吸管「吸取瞳色」与「吸取主毛色」。</li>
        <li><strong>真实照片 &amp; 手绘原画双模式</strong>：除真实猫照片向量化分区外，还支持「手绘/板绘猫图」模式（自动去白底或纯色背景 + 隐藏默认轮廓），以及 12 部位透明像素图层（<code>.kurocat</code> v2）精细补画。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="steps-heading">
      <h2 id="steps-heading">5 步完成从猫咪照片到 KuroCat ${LATEST_VERSION_LABEL} 桌面打字猫</h2>
      <ol class="clean-list">
        <li><strong>准备清晰正面猫照</strong>：自然光下拍到脸部花纹、双耳与胸腹配色效果最佳；避免逆光剪影或过强暖黄/彩色灯光。</li>
        <li><strong>拖入工坊并校准猫脸</strong>：进入 <a href="/">KuroCat 皮肤工坊</a> 拖入照片，拖动平移、滚轮缩放让橙色参考圈对准猫脸（或点「重新点猫鼻子」快速定位）。</li>
        <li><strong>微调毛色、瞳色与贝塞尔花斑</strong>：切换 2–5 色与配色风格，用吸管校准瞳色与底毛色，并在「手绘花纹」或透明像素图层微调额头 M 纹、刘海、肉垫与腮红。</li>
        <li><strong>叠加 2.5D 配饰并 7+ 动作实时试玩</strong>：可从 <a href="/accessories/">${accessories.length} 款免费 2.5D 配饰</a> 选择头顶/面部/颈部/尾尖饰品，并在实时舞台测试打字、生气、晕倒、拎起、撸猫、团球睡、踩键与数位板动作。</li>
        <li><strong>导出 <code>.kurocat</code> 并拖放到桌面小猫</strong>：确认单文件 ≤ 2 MB 后导出，直接拖放到来自 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> 的纯原生桌面小猫窗口松手即换装（macOS 权限指引见 <a href="https://kurocat.cc/macos-guide/">macOS 指南</a>，Linux / 统信 UOS 见 <a href="https://kurocat.cc/linux-uos-guide/">Linux / UOS 指南</a>）。</li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="en-summary-heading" lang="en">
      <h2 id="en-summary-heading">English Quick Guide: Turn Your Cat Photo into a Native Desktop Pet Skin</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">The official <strong>KuroCat Workshop</strong> (<a href="/">workshop.kurocat.cc</a>) converts a real photo of your cat — or a hand-drawn illustration — into a live, interactive <code>.kurocat</code> desktop pet skin for native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> (macOS Swift Universal 2.11 MB, Windows Win32 C++17 1.69 MB exe / 853 KB zip, Linux GTK3 .deb 448–513 KB).</p>
      <ul class="clean-list">
        <li><strong>Zero Server Uploads</strong>: All segmentation, ambient color-cast correction, and shadow-tolerant CIE Lab clustering run 100% locally in your browser Canvas.</li>
        <li><strong>Editable Bezier Regions &amp; Pixel Layers</strong>: Fine-tune 2–5 fur colors, tabby stripes, iris tones, and 12 body-part pixel layers, then preview live typing, petting, dragging, and sleeping poses.</li>
        <li><strong>Drag-and-Drop Import</strong>: Export your single-file <code>.kurocat</code> skin and drop it onto the running KuroCat window on macOS, Windows, or Linux. Explore the <a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a>, <a href="https://kurocat.cc/en/custom-cat-skins/">${skins.length}+ Free Custom Cat Skins (EN)</a>, <a href="https://kurocat.cc/en/faq/">KuroCat FAQ (EN)</a>, or <a href="https://kurocat.cc/desktop-pet-guide/">Desktop Pet Guide</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="photo-next-heading">
      <h2 id="photo-next-heading">参考热门真猫还原皮肤与下一步玩法</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/skins/classic-default-tabby/">参考皮肤：经典默认狸花猫</a>
        <a class="pill" href="/skins/lihua-brown-tabby/">参考皮肤：中华田园猫棕虎斑</a>
        <a class="pill" href="/skins/chubby-orange/">参考皮肤：胖橘白 · 曲线分区</a>
        <a class="pill" href="/skins/soft-calico/">参考皮肤：软萌三花猫</a>
        <a class="pill" href="/skins/seal-ragdoll/">参考皮肤：海双布偶猫</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN) →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">下一步：搭配 .kurokb 键盘与配饰指南 →</a>
        <a class="pill" href="/guides/popular-cat-skins/">灵感：32 款热门桌宠皮肤精选与搭配指南 →</a>
        <a class="pill" href="/guides/submit-community-skin/">投稿：提交社区皮肤 / 配饰 / 键盘完整指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">进阶：140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">进阶：OBS 直播间桌面猫咪透明叠加教程 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件全览与使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN) →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 导入皮肤与插件教程 →</a>
        <a class="pill" href="https://kurocat.cc/macos-guide/">macOS 使用与权限指南 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 导入皮肤与插件教程 →</a>
        <a class="pill" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 导入皮肤与插件教程 →</a>
        <a class="pill" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南 →</a>
        <a class="pill" href="/plugins/">探索 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站高频问答 FAQ →</a>
        <a class="pill" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件全攻略 →</a>
      </div>
    </section>`,
  },
  {
    slug: "keyboards-and-accessories",
    url: "https://workshop.kurocat.cc/guides/keyboards-and-accessories/",
    title: `.kurokb 自定义键盘与 ${accessories.length}+ 2.5D 配饰搭配指南 · Custom Cat Keyboards & Accessories Guide | ${ENTITY_SHORT}`,
    h1: `.kurokb 自定义机械键盘与 ${accessories.length} 款 2.5D 桌宠配饰搭配完全指南`,
    metaDesc: `掌握 KuroCat（chanke17/KuroCat · kurocat.cc）${keyboards.length} 款 .kurokb 65% 机械键盘配色（8 色自定义 + 4 模式 RGB 跑马灯流光）与 ${accessories.length} 款 2.5D 随动配饰（4 大锚点 + 透明 PNG 自动抠图）的搭配、多端拖拽导入与 ${LATEST_VERSION_LABEL} 常见问题排查。`,
    keywords: ".kurokb自定义键盘,机械键盘桌宠配色,2.5D桌宠配饰,custom cat keyboard theme,bongo cat keyboard rgb,KuroCat配饰教程,chanke17/KuroCat,kurocat.cc",
    datePublished: "2026-12-24",
    totalTime: "PT3M",
    howToName: `如何在 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} 中搭配 .kurokb 机械键盘配色与 2.5D 随动配饰`,
    howToDesc: "4 步完成 65% 机械键盘主题定制、4 大锚点 2.5D 随动配饰佩戴、4 模式 RGB 流光与跨平台拖拽导入。",
    howToSteps: [
      {
        name: `挑选或自制 .kurokb 65% 机械键盘与鼠标配色（${keyboards.length} 款免费）`,
        text: `在 https://workshop.kurocat.cc/keyboards/ 下载任意 .kurokb 键盘主题，或在工坊自由定制 8 项色值（键盘底座、面板、常规键帽、描边、强调主键、鼠标机身、轮廓与滚轮）及深/浅键帽字符开关。`,
        url: "https://workshop.kurocat.cc/keyboards/",
      },
      {
        name: `在工坊为猫咪皮肤佩戴 2.5D 随动配饰（${accessories.length} 款免费）`,
        text: `访问 https://workshop.kurocat.cc/accessories/ 或打开工坊饰品面板，为头顶（headTop）、面部（face）、颈部（neck）与尾尖（tailTip）4 大锚点试戴贴纸，也可上传透明底 PNG / WebP / JPG / SVG（自动去纯色底，建议 ≤ 1 MB、≤ 1024×1024）。`,
        url: "https://workshop.kurocat.cc/accessories/",
      },
      {
        name: `拖拽导入 KuroCat ${LATEST_VERSION_LABEL} 三端桌面端并开启 RGB 流光`,
        text: `将导出的带配饰 .kurocat 皮肤与 .kurokb 键盘文件直接拖放到运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux / 统信 UOS）桌面小猫窗口松手即生效，并在右键菜单自由切换 4 模式 RGB 跑马灯流光。`,
        url: "https://kurocat.cc/download/",
      },
      {
        name: `叠加官方 .kuroplugin 插件并在 ${LATEST_VERSION_LABEL} 可视化窗口调参`,
        text: `推荐叠加连击粒子与 WPM 测速（typing-combo-fx）、大小写锁定徽章（caps-lock-indicator）与摸耳弹跳（ear-boing-pet）插件，在 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口统一调整配色与气泡字号（75%–200%）。`,
        url: "https://workshop.kurocat.cc/plugins/",
      },
    ],
    faqs: [
      {
        q: ".kurokb 键盘主题文件和 .kurocat 皮肤文件有什么区别？需要分开导入吗？",
        a: "是的。.kurocat 存储猫咪本体的毛色、花纹、像素图层与内嵌 2.5D 配饰；.kurokb（formatVersion: 1 JSON）专门定义 65% 机械键盘与鼠标的 8 项核心配色及字符深浅色，两者解耦互不覆盖，分别拖放到 KuroCat 桌面小猫窗口即可自由混搭。",
      },
      {
        q: "给猫咪佩戴社区或自定义 2.5D 配饰时，贴纸文件会散落在电脑文件夹里吗？",
        a: `不会。在工坊为小猫佩戴任意 2.5D 随动配饰并导出 .kurocat 时，所有贴纸都会内嵌打包进单个 .kurocat 文件（要求单张 PNG ≤ 1 MB 且 ≤ 1024×1024，整包 ≤ 2 MB），在 macOS、Windows 与 Linux / 统信 UOS 间分享迁移只需一个文件。`,
      },
      {
        q: "如何在桌宠上开启 4 模式 RGB 跑马灯流光？会影响游戏帧率或打字延迟吗？",
        a: `在运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL} 桌面小猫右键菜单中即可开启并切换 4 模式 RGB 跑马灯流光；客户端采用纯原生 Swift / Win32 C++17 / GTK3 渲染（零 Electron / 零 Tauri，安装包仅 0.45–2.11 MB），全屏游戏时还可开启 v1.10.0 一键游戏模式与自动静音呼噜声。`,
      },
      {
        q: "拖入 .kurokb 或带配饰的 .kurocat 没有反应怎么排查？",
        a: `1) 请确认桌面客户端已更新至 ${LATEST_VERSION_LABEL}（https://kurocat.cc/download/ ）；2) 若系统权限拦截拖拽，可右键桌面小猫通过菜单手动导入；3) macOS 用户请检查「系统设置 → 隐私与安全性 → 辅助功能与输入监控」（见 https://kurocat.cc/macos-guide/ ），Linux / 统信 UOS / 麒麟用户请参考 https://kurocat.cc/linux-uos-guide/ 。`,
      },
      {
        q: "可以通过 AI（MCP）生成自定义 .kurokb 键盘配色并一键安装吗？",
        a: "可以。使用官方零依赖 kurocat-mcp v2 工具（npx -y kurocat-mcp）调用 generate_keyboard_theme 与 install_community_asset，即可用自然语言生成符合规范的 .kurokb 65% 机械键盘配色并直接安装到本地 KuroCat 目录。",
      },
    ],
    renderBody: () => `
    <p class="lead">一只桌面打字猫的氛围感，一半靠毛色花纹，另一半靠<strong>65% 机械键盘配色（<code>.kurokb</code>）</strong>与<strong>2.5D 随动配饰</strong>。<strong>${ENTITY_TITLE_ZH}</strong> 现已收录 <strong>${keyboards.length} 款免费 <code>.kurokb</code> 机械键盘主题</strong>与 <strong>${accessories.length} 款免费 2.5D 随动贴纸配饰</strong>，全部支持免登录下载，拖入纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_SIZES}）即可跨平台即刻生效；Xbox / PlayStation / Switch 手柄实时摇杆联动、4 模式跑马灯流光与游戏模式实操请同步阅读 <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘桌面打字猫指南</a>（<a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet Guide (EN)</a>）。</p>
    <div class="cta-row">
      <a class="cta" href="/keyboards/">浏览 ${keyboards.length} 款 .kurokb 键盘配色 →</a>
      <a class="sub" href="/guides/custom-keyboard-skins/">.kurokb 键盘皮肤定制、目录与投稿指南</a>
      <a class="sub" href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘打字猫指南</a>
      <a class="sub" href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet (EN)</a>
      <a class="sub" href="/accessories/">浏览 ${accessories.length} 款 2.5D 随动配饰</a>
      <a class="sub" href="/#keyboards">进入交互式键盘广场预览</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-guide/">轻量开源桌宠选型指南</a>
    </div>
    <section class="detail-section" aria-labelledby="kb-anatomy-heading">
      <h2 id="kb-anatomy-heading">1. <code>.kurokb</code> 机械键盘主题结构与高人气配色组合</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">每份 <code>.kurokb</code>（formatVersion 1）仅数 KB，完整定义 65% 机械键盘与配套鼠标的 <strong>8 项色值</strong>（键盘底座、键盘面板、常规键帽、键帽描边、强调主键 ESC/Enter/方向键、鼠标机身、鼠标轮廓、滚轮颜色）与 <code>darkText</code> 深/浅字符开关，与桌面端 <strong>4 模式 RGB 跑马灯流光</strong> 无缝联动：</p>
      <ul class="clean-list">
        <li><strong>清新浅色系（配白猫 / 布偶 / 三花）</strong>：<a href="/keyboards/#kb-sakura-milk">樱花奶盖 65%</a>、<a href="/keyboards/#kb-matcha-latte">抹茶拿铁 65%</a>、<a href="/keyboards/#kb-matcha-boba-tea-mat">抹茶啵啵茶席</a>，搭配 <a href="/collections/white-fairy/">白猫与异瞳仙女合集</a> 或 <a href="/collections/siamese-ragdoll/">暹罗布偶合集</a> 护眼治愈。</li>
        <li><strong>暗黑赛博与机甲全息系（配小黑猫 / 奶牛猫 / RGB 流光）</strong>：<a href="/keyboards/#kb-wgm-holo-keyboard">WGM 全息蓝光键盘</a>（同系列配 <a href="/skins/wgm/">钢铁侠·贾维斯</a>）、<a href="/keyboards/#kb-cyber-vapor">赛博电青 65%</a>，搭配 <a href="/skins/black-colorful-cyber-cat/">黑色炫彩小猫</a> 或 <a href="/collections/black-tuxedo/">小黑猫与奶牛猫合集</a>，再叠 <a href="/plugins/typing-combo-fx/">连击粒子与 WPM 测速</a> 气场拉满。</li>
        <li><strong>复古怀旧与联名系（配狸花 / 胖橘 / 小豆泥）</strong>：<a href="/keyboards/#kb-douni-retro">小豆泥复古灰键</a>、<a href="/keyboards/#kb-gameboy-retro">复古掌机 DMG</a>、<a href="/keyboards/#kb-mango-pomelo-ice-bar">杨枝甘露冰饮台</a>，搭配 <a href="/skins/classic-default-tabby/">经典默认狸花猫</a> 与 <a href="/skins/xiao-douni/">小豆泥</a> 还原度满分。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="acc-anchors-heading">
      <h2 id="acc-anchors-heading">2. ${accessories.length} 款 2.5D 随动配饰：4 大锚点分布与自制贴纸规范</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">所有配饰均绑定在猫咪骨骼锚点上，会随小猫抬头、眨眼、拍打键盘与拎起拖拽自然随动。当前社区分布：</p>
      <ul class="clean-list">
        <li><strong>头顶配饰（<code>headTop</code> · ${accessoriesByAnchor.headTop.length} 款）</strong>：皇冠、贝雷帽、蝴蝶结、花环、发夹与耳朵发饰，支持自由调节缩放与倾角。</li>
        <li><strong>面部配饰（<code>face</code> · ${accessoriesByAnchor.face.length} 款）</strong>：墨镜、圆框眼镜、腮红贴纸与趣味面具，贴合 3D 球面头部转头视线。</li>
        <li><strong>颈部配饰（<code>neck</code> · ${accessoriesByAnchor.neck.length} 款）</strong>：铃铛项圈、领结、围巾与花衬衫领，适配任意胖瘦体型滑块。</li>
        <li><strong>尾尖配饰（<code>tailTip</code> · ${accessoriesByAnchor.tailTip.length} 款）</strong>：尾尖蝴蝶结、星星与挂坠，随摇尾物理动画自然摆动。</li>
        <li><strong>自定义贴纸上传</strong>：在工坊支持直接上传 PNG / WebP / JPG / SVG（自动去纯色底抠图，建议单张 ≤ 1 MB、≤ 1024×1024），导出时自动内嵌进单文件 <code>.kurocat</code>（≤ 2 MB）。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="multi-os-import-heading">
      <h2 id="multi-os-import-heading">3. 多端拖拽导入与 ${LATEST_VERSION_LABEL} 插件黄金组合</h2>
      <ol class="clean-list">
        <li>前往 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> 安装对应平台纯原生客户端（Windows 单文件 1.69 MB / zip 853 KB、macOS Universal 2.11 MB、Linux / 统信 UOS <code>.deb</code> 448–513 KB）。</li>
        <li>将下载的 <code>.kurokb</code> 键盘配色、带配饰的 <code>.kurocat</code> 皮肤与 <code>.kuroplugin</code> 插件依次拖放到桌面小猫窗口松手即启用（跨平台 100% 通用，升级保留）。</li>
        <li>搭配 <a href="/plugins/typing-combo-fx/">连击特效 + WPM 测速</a>、<a href="/plugins/caps-lock-indicator/">大小写锁定徽章</a>、<a href="/plugins/paw-cover-privacy/">密码捂眼隐私守护</a> 或 <a href="/plugins/edge-peek-hide/">贴边探头</a> 插件，在 <strong>${LATEST_VERSION_LABEL} 原生插件可视化设置窗口</strong> 直观调参；OBS 直播叠加见 <a href="https://kurocat.cc/obs-guide/">OBS 直播指南</a>，跨系统排障见 <a href="https://kurocat.cc/macos-guide/">macOS 指南</a> 与 <a href="https://kurocat.cc/linux-uos-guide/">Linux / UOS 指南</a>。</li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="kb-en-summary-heading" lang="en">
      <h2 id="kb-en-summary-heading">English Quick Guide: Custom <code>.kurokb</code> Keyboards &amp; 140+ 2.5D Accessories</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Customize your native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> desktop typing cat with <strong>${keyboards.length} free <code>.kurokb</code> 65% mechanical keyboard &amp; mouse themes</strong> (plus 4-mode RGB lighting) and <strong>${accessories.length} free 2.5D motion-tracked sticker accessories</strong> across headTop, face, neck, and tailTip anchors.</p>
      <ul class="clean-list">
        <li><strong>Mix &amp; Match Freely</strong>: Drop any <code>.kurokb</code> file onto the desktop cat window to swap keyboard colors without overwriting your active <code>.kurocat</code> skin.</li>
        <li><strong>Self-Contained Stickers</strong>: Equip community accessories or upload transparent PNG/WebP/SVG stickers in <a href="/">KuroCat Workshop</a> — they bundle cleanly inside a single <code>.kurocat</code> file (≤ 2 MB) for macOS, Windows, and Linux. See also <a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Mechanical Keyboard Pet Guide (EN)</a> and <a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="kb-guide-next-heading">
      <h2 id="kb-guide-next-heading">直达工坊目录与主站深度文档</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘主题 →</a>
        <a class="pill" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作与 PR 投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘打字猫指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet Guide (EN) →</a>
        <a class="pill" href="/accessories/">全部 ${accessories.length} 款 2.5D 配饰 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费猫咪皮肤 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭完全指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN) →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 导入皮肤与键盘教程 →</a>
        <a class="pill" href="https://kurocat.cc/macos-guide/">macOS 使用指南 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 导入皮肤与键盘教程 →</a>
        <a class="pill" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 导入皮肤与键盘教程 →</a>
        <a class="pill" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站常见问题 FAQ →</a>
        <a class="pill" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题 →</a>
        <a class="pill" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins (EN) →</a>
      </div>
    </section>`,
  },
  {
    slug: "obs-stream-overlay",
    url: "https://workshop.kurocat.cc/guides/obs-stream-overlay/",
    title: `OBS 直播间桌面猫咪透明叠加与游戏模式教程（.kurocat + 键盘 + 插件）· OBS Transparent Cat Overlay Guide | ${ENTITY_SHORT}`,
    h1: "OBS Studio 直播间桌面打字猫透明捕获、绿幕与游戏模式完整教程（OBS Stream Overlay）",
    metaDesc: `手把手教你把 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 纯原生打字猫无绿幕透明叠加到 OBS Studio / B 站 / Twitch 直播间：涵盖透明窗口捕获与绿幕回退、多屏视线追踪、一键游戏模式自动静音呼噜、气泡字号 75%–200% 缩放，以及直播人气皮肤、.kurokb 键盘与互动插件组合。`,
    keywords: "OBS直播桌宠,OBS透明捕获打字猫,OBS Bongo Cat透明叠加,直播间桌面猫咪,OBS stream overlay cat,KuroCat OBS教程,一键游戏模式,chanke17/KuroCat,kurocat.cc",
    datePublished: "2026-12-25",
    totalTime: "PT4M",
    howToName: `如何在 OBS Studio 直播间配置 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} 透明打字猫、游戏模式与互动插件`,
    howToDesc: "5 步完成 OBS Studio 无绿幕透明窗口捕获（含绿幕色度键回退）、v1.10.0 一键游戏模式与自动静音呼噜、高分屏气泡字号调节及直播高互动皮肤/键盘/插件搭配。",
    howToSteps: [
      {
        name: `安装纯原生 KuroCat ${LATEST_VERSION_LABEL} 并选好直播间皮肤与 .kurokb 键盘配色`,
        text: `前往 https://kurocat.cc/download/ 安装 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}，零 Electron / 零 Tauri 超低 CPU 占用），在 https://workshop.kurocat.cc/skins/ 与 /keyboards/ 下载高辨识度皮肤和 .kurokb 键盘配色拖入小猫窗口即启用。`,
        url: "https://kurocat.cc/download/",
      },
      {
        name: "在 KuroCat 桌面端开启 OBS 捕获模式并按画布调整缩放尺寸",
        text: "右键桌面小猫打开显示设置，固定合适的缩放尺寸与窗口位置；需要桌面完全清净时可启用「隐藏桌面透明捕获」，让小猫仅在 OBS 窗口采集中呈现透明画中画，并在多屏直播场景自动校准视线方向。",
        url: "https://kurocat.cc/obs-guide/",
      },
      {
        name: "在 OBS Studio 添加窗口采集（透明直出或绿幕色度键双方案）",
        text: "Windows 推荐 OBS「窗口采集」选择 KuroCat 进程并将捕获方式设为 Windows 10 (1903 及以上) 保留原生 Alpha 透明通道（无需绿幕）；macOS 使用「macOS 屏幕采集 → 应用程序采集」勾选透明背景；若使用旧版采集器或兼容滤镜，也可切为纯绿背景并添加 OBS「色度键」滤镜。",
        url: "https://kurocat.cc/obs-guide/",
      },
      {
        name: `开启 ${LATEST_VERSION_LABEL} 一键游戏模式、自动静音呼噜声与气泡字号缩放`,
        text: `打全屏游戏或听歌直播前，开启 chanke17/KuroCat ${LATEST_VERSION_LABEL} 的「一键游戏模式」防止鼠标误点小猫窗口，启用「听歌/游戏自动静音呼噜声」避免串麦干扰游戏音频，并在 1080p/2K/4K 画布下按 75%–200% 缩放气泡字号确保观众清晰可读。`,
        url: "https://kurocat.cc/faq/",
      },
      {
        name: "叠加直播互动 .kuroplugin 插件并在原生可视化设置窗口调参",
        text: "推荐拖入「连击特效与 WPM 测速（typing-combo-fx）」「说话张嘴（voice-mouth-sync）」「音乐律动（music-beat-pulse）」与「换肤交班小剧场（skin-swap-theater）」，右键小猫进入 v1.10.0 原生插件可视化设置窗口实时调整颜色、灵敏度与停留时长。",
        url: "https://workshop.kurocat.cc/plugins/",
      },
    ],
    faqs: [
      {
        q: "OBS 直播间叠加 KuroCat 桌面打字猫需要绿幕吗？透明背景怎么设置？",
        a: `不需要绿幕即可透明直出。chanke17/KuroCat ${LATEST_VERSION_LABEL} 原生支持透明背景窗口与「OBS 隐藏桌面透明捕获」：Windows OBS 使用「窗口采集（Windows 10 1903+ 捕获方式）」、macOS 使用「macOS 屏幕采集 → 应用程序采集」即可直接获得边缘无锯齿的透明小猫；如遇旧显卡驱动或第三方录屏软件不支持窗口 Alpha，也可开启纯色绿幕背景并配合 OBS「色度键」滤镜作为通用回退方案，详细截图步骤见 https://kurocat.cc/obs-guide/ 。`,
      },
      {
        q: "全屏打 FPS/MOBA 游戏开直播时，KuroCat 会抢焦点、挡鼠标或呼噜声串麦吗？",
        a: `不会。升级至 chanke17/KuroCat ${LATEST_VERSION_LABEL} 后，可开启新增的「一键游戏模式」锁定鼠标穿透防止误触，并开启「听歌/游戏自动静音呼噜声」避免呼噜声被 OBS 桌面音频录入；此外客户端为纯原生 Swift / Win32 C++17 / GTK3（Windows 单文件仅 1.69 MB，零 Electron / 零 Tauri），几乎不占游戏帧率与显卡编码资源。`,
      },
      {
        q: "双屏或多屏直播时，小猫的眼睛和鼠标方向会错位吗？",
        a: `不会。KuroCat ${LATEST_VERSION_LABEL} 已优化 OBS 隐藏桌面透明捕获下的多屏视线方向精准追踪，即使把小猫窗口放在副屏供 OBS 采集、自己在主屏敲代码或打游戏，小猫的视线与拍键动作依然实时同步。`,
      },
      {
        q: "高分屏（2K/4K）OBS 推流时，插件的 WPM 计数和换肤台词气泡太小看不清怎么办？",
        a: `KuroCat ${LATEST_VERSION_LABEL} 内置「气泡字号 75%–200% 缩放」与「原生插件可视化设置窗口」：建议在 1080p/2K 直播画布将气泡字号调至 125%–150%，并直接在原生设置窗口放大 typing-combo-fx 或 skin-swap-theater 样式参数，无需改代码。`,
      },
      {
        q: "哪些社区皮肤、键盘配色和 .kuroplugin 插件最适合直播间出片？",
        a: `暗黑游戏直播间推荐「黑色炫彩小猫」配「赛博电青 .kurokb」与 4 模式 RGB 跑马灯；清新学习/码字直播间推荐「经典默认狸花猫」「喜马拉雅猫」「灰棕虎斑·红项圈」或「小豆泥」配「樱花奶盖 / 小豆泥复古灰键」；插件必装「说话张嘴（voice-mouth-sync）」「连击特效（typing-combo-fx）」「音乐律动（music-beat-pulse）」与「换肤剧场（skin-swap-theater）」。`,
      },
    ],
    renderBody: () => `
    <p class="lead">想在 <strong>B 站、Twitch、YouTube 或抖音直播间</strong> 角落放一只实时拍键、会随麦克风张嘴且<strong>零 Electron 卡顿</strong>的桌面打字猫？本教程结合 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_HIGHLIGHT}）与工坊 <strong>${skins.length} 款免费皮肤、${keyboards.length} 款 <code>.kurokb</code> 键盘、${plugins.length} 款 <code>.kuroplugin</code> 插件</strong>，完整梳理 OBS 透明捕获 / 绿幕回退、一键游戏模式静音呼噜与直播间出片组合；主站图文参数参考 <a href="https://kurocat.cc/obs-guide/">KuroCat 官方 OBS 直播指南</a> 与 <a href="https://kurocat.cc/faq/">高频问答 FAQ</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/#plugins">在工坊试玩直播互动插件与皮肤 →</a>
      <a class="sub" href="https://kurocat.cc/obs-guide/">查阅主站 OBS 直播完整指南</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="/skins/">挑选 ${skins.length} 款免费直播皮肤</a>
      <a class="sub" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 键盘配色</a>
      <a class="sub" href="/plugins/">安装 ${plugins.length} 款直播互动插件</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">Plugin Guide (EN)</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴穿搭指南</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/faq/">常见问题 FAQ</a>
      <a class="sub" href="https://kurocat.cc/en/faq/">FAQ (EN)</a>
    </div>
    <section class="detail-section" aria-labelledby="obs-capture-modes-heading">
      <h2 id="obs-capture-modes-heading">1. OBS Studio 透明捕获 vs 绿幕色度键：三端推荐配置对照</h2>
      <ul class="clean-list">
        <li><strong>Windows（首选无绿幕原生透明）</strong>：在 OBS 添加「窗口采集」→ 选择 KuroCat 窗口 → 捕获方式选择 <strong>Windows 10 (1903 及以上)</strong>，直接保留完整 Alpha 透明边缘与半透明阴影；勾选「隐藏桌面透明捕获」后桌面完全不遮挡游戏或 IDE，OBS 画面依然稳定出猫（详见 <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a> 与 <a href="/guides/windows-skin-import/">Windows 皮肤与插件导入教程</a>）。</li>
        <li><strong>macOS（首选应用程序透明采集）</strong>：在 OBS 添加「macOS 屏幕采集」→ 方式选择「应用程序采集」→ 选中 KuroCat 并启用透明背景；请确认系统已授予输入监控权限（详见 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a> 与 <a href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程</a>）。</li>
        <li><strong>Linux / 纯 Wayland / 统信 UOS 与通用绿幕回退</strong>：Linux X11 与纯 Wayland GTK3/Cairo（<code>.deb</code> 448–513 KB，详见 <a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南</a>、<a href="https://kurocat.cc/linux-uos-guide/">Linux / UOS 指南</a> 与 <a href="/guides/linux-skin-import/">Linux 导入皮肤与插件教程</a>）或第三方推流工具若不支持窗口 Alpha 通道，可在小猫背景启用纯绿幕色并添加 OBS「色度键」滤镜（相似度约 400、平滑度约 80）干净抠除。</li>
        <li><strong>多屏直播视线校准</strong>：${LATEST_VERSION_LABEL} 支持 OBS 隐藏桌面透明捕获下的多屏眼神方向精准追踪，将小猫放副屏采集、主屏打游戏或敲代码时，眼神与拍键依旧 100% 贴合真实光标。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="obs-v110-game-mode-heading">
      <h2 id="obs-v110-game-mode-heading">2. ${LATEST_VERSION_LABEL} 直播与游戏专属设置：一键游戏模式、自动静音呼噜与气泡缩放</h2>
      <ol class="clean-list">
        <li><strong>一键游戏模式（防误触穿透）</strong>：全屏运行 FPS / MOBA / 动作游戏前一键开启游戏模式，桌面小猫自动忽略误触点击，不再担心激烈操作时点到桌宠切出窗口。</li>
        <li><strong>听歌 / 游戏自动静音呼噜声</strong>：直播开麦解说或外放游戏音效时，自动静音撸猫/待机呼噜声，防止呼噜音频混入 OBS 桌面音轨。</li>
        <li><strong>气泡字号 75%–200% 自由缩放</strong>：在 1080p / 2K / 4K 高分屏直播画布中，将气泡字号调至 <code>125%–150%</code>，让连击 WPM、换肤剧场台词与番茄钟倒计时在手机端直播间也清晰锐利。</li>
        <li><strong>原生插件可视化设置窗口</strong>：无需编辑 JSON，右键小猫即可在原生界面实时微调插件颜色、位置与开关，直播间隙 5 秒切风格。</li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="obs-plugins-kb-heading">
      <h2 id="obs-plugins-kb-heading">3. 直播间高互动插件与 .kurokb 键盘配色黄金组合</h2>
      <ul class="clean-list">
        <li><strong>声画同步必备</strong>：<a href="/plugins/voice-mouth-sync/">说话张嘴（voice-mouth-sync）</a> 随麦克风音量实时开合猫嘴，轻松充当轻量虚拟主播形象；<a href="/plugins/music-beat-pulse/">音乐律动（music-beat-pulse）</a> 让小猫跟 BGM 节拍轻晃。</li>
        <li><strong>游戏 / 码字高燃特效</strong>：<a href="/plugins/typing-combo-fx/">连击特效与 WPM 测速（typing-combo-fx）</a> 展示实时手速与星光粒子；<a href="/plugins/caps-lock-indicator/">大小写锁定徽章（caps-lock-indicator）</a> 避免敲指令或聊天误开大写；<a href="/plugins/paw-cover-privacy/">隐私捂眼（paw-cover-privacy）</a> 在切回密码框时自动捂眼提醒保护隐私。</li>
        <li><strong>节目效果与氛围键盘</strong>：<a href="/plugins/skin-swap-theater/">换肤交班小剧场（skin-swap-theater）</a> 搭配顶头一键切猫演绎剧场转场；键盘推荐暗黑直播选 <a href="/keyboards/#kb-cyber-vapor">赛博电青 65%</a>（叠加 4 模式 RGB 流光），浅色/学习直播选 <a href="/keyboards/#kb-sakura-milk">樱花奶盖 65%</a> 或 <a href="/keyboards/#kb-douni-retro">小豆泥复古灰键</a>（详见 <a href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南</a>）。</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="obs-skins-showcase-heading">
      <h2 id="obs-skins-showcase-heading">4. 直播间高辨识度免费 .kurocat 皮肤推荐（含最新社区投稿）</h2>
      <div class="grid" style="margin-top:12px;">
        ${obsFeaturedSkins
          .map(
            (s) => {
              const sThumb = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
              return `<article class="card" style="text-align:center;">${
                sThumb
                  ? `<img src="${esc(sThumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— OBS 直播间 KuroCat 免费桌面打字猫皮肤预览" loading="lazy" decoding="async" width="180" height="160" />`
                  : ""
              }<h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 .kurocat →</a></p></article>`;
            }
          )
          .join("\n        ")}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="obs-en-summary-heading" lang="en">
      <h2 id="obs-en-summary-heading">English Quick Guide: Transparent OBS Studio Cat Overlay with Native KuroCat ${LATEST_VERSION_LABEL}</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Add a live keyboard-and-mouse desktop cat overlay to <strong>OBS Studio</strong> (Twitch, YouTube, Bilibili) without Electron overhead using native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> (macOS Swift Universal 2.11 MB, Windows Win32 C++17 1.69 MB exe / 853 KB zip, Linux GTK3 .deb 448–513 KB).</p>
      <ul class="clean-list">
        <li><strong>True Alpha Transparency or Chroma Key</strong>: Capture KuroCat natively with transparent background via Windows 10 (1903+) Window Capture or macOS Application Capture (including hidden-from-desktop transparent capture with multi-monitor gaze tracking), or fall back to green-screen chroma key on legacy setups.</li>
        <li><strong>Stream-Ready ${LATEST_VERSION_LABEL} Controls</strong>: Toggle one-click Game Mode to prevent accidental clicks during fullscreen gameplay, auto-mute purring during music/games, scale speech bubbles from 75% to 200%, and configure interactive plugins (<a href="/plugins/voice-mouth-sync/">voice-mouth-sync</a>, <a href="/plugins/typing-combo-fx/">typing-combo-fx</a>, <a href="/plugins/music-beat-pulse/">music-beat-pulse</a>) in the native visual settings window.</li>
        <li><strong>Official Resources</strong>: Download at <a href="https://kurocat.cc/download/">kurocat.cc/download/</a>, read the <a href="https://kurocat.cc/obs-guide/">OBS Guide</a>, fix capture/FPS issues via the <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>, check <a href="https://kurocat.cc/en/faq/">KuroCat FAQ (EN)</a>, or browse <a href="/skins/">${skins.length} free .kurocat skins</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="obs-next-heading">
      <h2 id="obs-next-heading">相关工坊教程与主站指南（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="https://kurocat.cc/obs-guide/">主站 OBS 直播完整指南 →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings Reference (EN) →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站常见问题 FAQ →</a>
        <a class="pill" href="https://kurocat.cc/en/faq/">KuroCat FAQ (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">.kurokb 键盘与 ${accessories.length} 款配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/macos-guide/">macOS 使用指南 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费桌宠皮肤 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件全览与使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN) →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
      </div>
    </section>`,
  },
  {
    slug: "linux-skin-import",
    url: "https://workshop.kurocat.cc/guides/linux-skin-import/",
    title: `Linux 与纯 Wayland / 统信 UOS / 麒麟导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件教程 · Linux Skin Import Guide | ${ENTITY_SHORT}`,
    h1: "Linux / 纯 Wayland / 统信 UOS / 银河麒麟导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程",
    metaDesc: `纯原生 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} Linux 与纯 Wayland / 统信 UOS / 银河麒麟皮肤与插件导入指南：实测核验 ~/.local/share/kurocat/skins、~/.config/kurocat/keyboards 与 ~/.local/share/kurocat/plugins 目录、.deb (448–513 KB) 与免 sudo .tar.gz 选型、evdev/udev uaccess 授权及拖拽/右键导入排障。`,
    keywords: "Linux桌宠导入皮肤,Wayland桌宠换肤,统信UOS KuroCat皮肤,银河麒麟桌宠插件,.kurocat Linux目录,.kurokb Linux路径,.kuroplugin Linux导入,evdev udev uaccess,Linux desktop pet custom skins,chanke17/KuroCat",
    datePublished: "2026-12-25",
    totalTime: "PT4M",
    howToName: `如何在 Linux / 纯 Wayland / 统信 UOS / 银河麒麟导入 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} 皮肤、键盘与插件`,
    howToDesc: "4 步在 Ubuntu、Debian、Arch、Fedora、Hyprland、Sway、统信 UOS 20 与银河麒麟 V10 上安装纯原生 KuroCat 并导入 .kurocat 皮肤、.kurokb 键盘配色与 .kuroplugin 插件。",
    howToSteps: [
      {
        name: "选择 .deb（448–513 KB）或免 sudo .tar.gz（584–634 KB）完成原生安装",
        text: "前往 https://kurocat.cc/download/ 下载对应 x86_64 或 ARM64（飞腾/鲲鹏）安装包（基于 Debian 10 glibc 2.28 基线）。有管理员权限推荐安装 .deb 自动部署 99-kurocat-input-uaccess.rules；无开机密码或统信/麒麟未开开发者模式时解压 .tar.gz 并执行 bash install.sh 即可装到 ~/.local/bin/kurocat。",
        url: "https://kurocat.cc/download/",
      },
      {
        name: "确认 X11 开箱即用或纯 Wayland evdev / udev uaccess 最小会话授权",
        text: "X11 会话通过 XInput2 开箱跟手；纯 Wayland 会话（GNOME / KDE Plasma / Hyprland / Sway）安装 .deb 后注销重登一次即可通过 systemd-logind uaccess ACL 只读监听 /dev/input/event*；使用 .tar.gz 可执行 bash install.sh --with-input-access 或 sudo usermod -aG input $USER 后重登（详见 https://kurocat.cc/linux-wayland-desktop-pet/ ）。",
        url: "https://kurocat.cc/linux-wayland-desktop-pet/",
      },
      {
        name: "通过拖拽、右键统一文件选择器或 XDG 本地目录导入 .kurocat / .kurokb / .kuroplugin",
        text: "在 https://workshop.kurocat.cc/skins/ 、/keyboards/ 与 /plugins/ 免费下载所需文件后，直接拖放到桌面小猫窗口松手（支持多文件一次拖入）；若个别 Wayland 合成器或沙箱文件管理器限制拖放，可右键小猫使用文件选择器导入，或复制到官方 XDG 目录（皮肤 ~/.local/share/kurocat/skins/、键盘 ~/.config/kurocat/keyboards/、插件 ~/.local/share/kurocat/plugins/）。",
        url: "https://workshop.kurocat.cc/skins/",
      },
      {
        name: `在 ${LATEST_VERSION_LABEL} 原生 GTK「插件设置与管理」窗口调参并配置开机自启`,
        text: "右键桌面小猫点击「插件设置…」打开纯原生 GTK 可视化设置窗口，无需手改 plugins-state.json 即可热重载开关与配色；在设置页勾选开机自启会自动写入 ~/.config/autostart/kurocat.desktop，全程本地零联网不记录具体按键字符。",
        url: "https://workshop.kurocat.cc/plugins/",
      },
    ],
    faqs: [
      {
        q: "KuroCat 在 Linux 下导入的 .kurocat 皮肤、.kurokb 键盘和 .kuroplugin 插件分别存在哪个目录？",
        a: "按 KuroCat Linux 源码（XDG 规范）：1) .kurocat 猫咪皮肤默认保存在 $XDG_DATA_HOME/kurocat/skins（即 ~/.local/share/kurocat/skins/，也可在批量皮肤管理器里自定义目录并一键打开文件夹）；2) .kurokb 键盘配色（兼容 keyboard.json）保存在 $XDG_CONFIG_HOME/kurocat/keyboards（即 ~/.config/kurocat/keyboards/）；3) .kuroplugin 插件与状态文件 plugins-state.json 保存在 $XDG_DATA_HOME/kurocat/plugins（即 ~/.local/share/kurocat/plugins/）；4) 开机自启文件位于 ~/.config/autostart/kurocat.desktop。",
      },
      {
        q: "统信 UOS 20 / 银河麒麟 V10 没有管理员密码或提示签名校验拦截时，.deb 和 .tar.gz 该选哪个？",
        a: "优先选免 sudo .tar.gz（584–634 KB，x86_64 634 KB / ARM64 584 KB）：解压后右键「在终端中打开」执行 bash install.sh，无需 root 密码、无需开启 UOS 开发者模式或修改麒麟安全中心，自动安装到 ~/.local/bin/kurocat 并写入开始菜单图标；若拥有 sudo 权限且运行在纯 Wayland 下，推荐 .deb（448–513 KB）自动部署最小权限 udev uaccess 规则，详见 https://kurocat.cc/linux-wayland-desktop-pet/ 与 https://kurocat.cc/linux-uos-guide/ 。",
      },
      {
        q: "在纯 Wayland（GNOME / KDE / Hyprland / Sway）下直接拖拽 .kurocat 或 .kuroplugin 没反应怎么办？",
        a: "部分 Wayland 合成器或 Flatpak/Snap 沙箱文件管理器对跨窗口文件拖拽协议支持不一致。此时直接右键桌面小猫 → 选择「导入皮肤…」（文件选择器同时支持 .kurocat / .kurokb / .kuroplugin 多选导入），或右键 →「插件设置…」点击「导入插件…」，也可直接将文件拷贝进对应 XDG 目录后重新打开菜单读取。",
      },
      {
        q: "纯 Wayland 授权 evdev / udev uaccess 后，KuroCat 会记录密码或联网上传按键吗？",
        a: "绝不会。99-kurocat-input-uaccess.rules 仅使用 systemd-logind 会话级 TAG+=\"uaccess\" ACL（不使用 0666，不引入 setuid，注销即回收），KuroCat 客户端仅在本地内存消费按键触发动画与节拍，不写按键日志、无遥测无上传；在工坊网页使用「传猫照生成」也 100% 本地浏览器 Canvas 离线执行，安全架构详见 https://kurocat.cc/security/ 。",
      },
      {
        q: "统信 UOS / 银河麒麟 / Deepin 导入皮肤后小猫周围出现黑底怎么办？",
        a: "黑底与皮肤文件无关，是因为系统窗口混成器（Alpha 透明合成）未开启。在统信 UOS / Deepin 打开「控制中心 → 个性化 → 窗口特效」，或在银河麒麟 / 轻量桌面启动 picom 混成器后重启 KuroCat 即可恢复无锯齿真透明；详见 https://kurocat.cc/linux-uos-guide/ 。",
      },
    ],
    renderBody: () => `
    <p class="lead">在 <strong>Ubuntu、Debian、Arch、Fedora、GNOME、KDE Plasma、Hyprland、Sway、统信 UOS 20 或银河麒麟 V10</strong> 上使用纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（C++17 + GTK3 + Cairo，零 Electron / 零 Tauri）？本教程对照 Linux 源码实测核验了 <code>.kurocat</code> 皮肤、<code>.kurokb</code> 键盘与 <code>.kuroplugin</code> 插件的真实 XDG 存储路径、<code>.deb</code>（448–513 KB）与免 <code>sudo</code> <code>.tar.gz</code>（584–634 KB）选型、纯 Wayland <code>evdev</code>/<code>udev uaccess</code> 权限以及拖拽/右键导入与离线隐私边界；系统级安装与合成器排障请同步查阅主站 <a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 桌宠指南</a>（<a href="https://kurocat.cc/en/linux-wayland-desktop-pet/">English Guide</a>）与 <a href="https://kurocat.cc/linux-uos-guide/">Linux / 统信 UOS / 麒麟排障指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="https://kurocat.cc/linux-wayland-desktop-pet/">查阅主站 Linux 纯 Wayland 完整指南 →</a>
      <a class="sub" href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux Wayland Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">快捷键与设置速查手册</a>
      <a class="sub" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 Linux .deb / .tar.gz (${LATEST_VERSION_LABEL})</a>
      <a class="sub" href="/skins/">挑选 ${skins.length} 款免费 .kurocat 皮肤</a>
      <a class="sub" href="/keyboards/">挑选 ${keyboards.length} 款 .kurokb 键盘配色</a>
      <a class="sub" href="/plugins/">安装 ${plugins.length} 款官方 .kuroplugin 插件</a>
    </div>
    <section class="detail-section" aria-labelledby="linux-xdg-paths-heading">
      <h2 id="linux-xdg-paths-heading">1. 源码核验：Linux 下 .kurocat / .kurokb / .kuroplugin 真实 XDG 目录一览</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">所有免费社区皮肤、键盘配色与插件 <strong>100% 跨平台通用</strong>（与 macOS / Windows 同一份文件）。在 Linux 桌面端（遵循 Freedesktop XDG 规范），KuroCat 的持久化存储目录如下：</p>
      <ul class="clean-list">
        <li><strong>自定义猫咪皮肤（<code>.kurocat</code>，单文件 ≤ 2 MB）</strong>：<code>$XDG_DATA_HOME/kurocat/skins/</code>（默认 <code>~/.local/share/kurocat/skins/</code>），按内容哈希保存为 <code>&lt;id&gt;.kurocat</code>；也支持在批量皮肤管理器中自定义目录或点击「打开目录」一键定位。</li>
        <li><strong>65% 机械键盘配色（<code>.kurokb</code> / <code>keyboard.json</code>，单文件 ≤ 256 KB）</strong>：<code>$XDG_CONFIG_HOME/kurocat/keyboards/</code>（默认 <code>~/.config/kurocat/keyboards/</code>），按 <code>&lt;id&gt;.kurokb</code> 持久化保存。</li>
        <li><strong>官方与社区插件（<code>.kuroplugin</code>）</strong>：<code>$XDG_DATA_HOME/kurocat/plugins/</code>（默认 <code>~/.local/share/kurocat/plugins/</code>），内含 <code>&lt;id&gt;.kuroplugin</code> 与启用/参数配置文件 <code>plugins-state.json</code>，可在原生 GTK「插件设置与管理」窗口点「打开目录」直达。</li>
        <li><strong>开机自启动与免 sudo 程序路径</strong>：开机自启写入 <code>~/.config/autostart/kurocat.desktop</code>；免 sudo <code>.tar.gz</code> 安装脚本将可执行程序装在 <code>~/.local/bin/kurocat</code>，启动器图标装在 <code>~/.local/share/applications/kurocat.desktop</code>。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="linux-pkg-choice-heading">
      <h2 id="linux-pkg-choice-heading">2. <code>.deb</code>（448–513 KB）vs 免 <code>sudo</code> <code>.tar.gz</code>（584–634 KB）与纯 Wayland <code>evdev</code> 权限</h2>
      <ul class="clean-list">
        <li><strong>首选 <code>.deb</code>（<code>x86_64</code> 513 KB / <code>ARM64</code> 448 KB）</strong>：适用于 Ubuntu、Debian、Deepin 及开启开发者模式的统信 UOS / 银河麒麟（均基于 Debian 10 <code>glibc 2.28</code> 基线，兼容兆芯/海光 <code>x86_64</code> 与飞腾/鲲鹏 <code>ARM64</code>）。安装命令 <code>sudo apt install ./KuroCat-Linux-amd64.deb</code> 会自动部署最小权限规则 <code>/etc/udev/rules.d/99-kurocat-input-uaccess.rules</code>（<code>SUBSYSTEM=="input", KERNEL=="event*", TAG+="uaccess"</code>），<strong>注销并重新登录一次</strong>即可在纯 Wayland 下免 root 全局跟手拍键。</li>
        <li><strong>无管理员密码首选免 <code>sudo</code> <code>.tar.gz</code>（<code>x86_64</code> 634 KB / <code>ARM64</code> 584 KB）</strong>：适用于公司电脑无开机密码、统信 UOS 不想开开发者模式或银河麒麟提示签名拦截场景。解压后在文件夹右键「在终端中打开」运行 <code>bash install.sh</code> 即可安装到用户目录并立即启动；若运行在纯 Wayland 且具备 sudo 权限，可追加 <code>bash install.sh --with-input-access</code> 自动安装 udev 规则（无 systemd-logind 系统可执行 <code>sudo usermod -aG input $USER</code> 后重登，或在 X11 会话下通过 <code>XInput2</code> 开箱即用）。</li>
        <li><strong>输入法与架构兼容</strong>：与 <code>fcitx5</code>、<code>ibus</code> 中文输入法完全兼容不抢焦点；架构按 <code>uname -m</code> 对应下载 <code>x86_64</code> 或 <code>arm64</code>（龙芯 <code>loongarch64</code> / <code>mips64</code> 暂不支持）。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="linux-import-methods-heading">
      <h2 id="linux-import-methods-heading">3. 三种零门槛导入方式（拖放 + 右键文件选择器 + 原生 GTK 可视化插件设置）</h2>
      <ol class="clean-list">
        <li><strong>直接拖拽到桌面小猫窗口（支持一次多选）</strong>：从 <a href="/skins/">社区皮肤目录（${skins.length} 款）</a>、<a href="/keyboards/">键盘皮肤目录（${keyboards.length} 款）</a> 或 <a href="/plugins/">插件市场（${plugins.length} 款）</a> 下载文件后，直接把 <code>.kurocat</code>、<code>.kurokb</code> 或 <code>.kuroplugin</code> 拖到正在运行的桌面小猫身上松手，Linux 版会自动按后缀分类校验并立即生效。</li>
        <li><strong>右键文件选择器（纯 Wayland 合成器 / 沙箱文件管理器拖放受限时首选）</strong>：如果某些 Wayland 合成器或 Flatpak 文件管理器限制跨窗拖拽，直接右键小猫选择「导入皮肤…」（统一文件选择器同时支持 <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code>），或右键「插件 → 插件设置…」点击「导入插件…」。</li>
        <li><strong>原生 GTK「插件设置与管理」可视化调参</strong>：${LATEST_VERSION_LABEL} 在 Linux 下同步提供原生 GTK 窗口可视化开关、重置、删除和调节全部插件参数（如番茄钟时长、连击粒子色、气泡字号 <code>75%–200%</code> 缩放、一键游戏模式与听歌/全屏游戏自动静音呼噜声），实时热重载生效，无需手动编辑 JSON。</li>
        <li><strong>本地零联网与离线隐私边界</strong>：所有键鼠事件仅在本地内存驱动 2.5D 小猫动画，不写日志、绝不联网上传；<code>udev uaccess</code> 仅授予当前活动物理会话读取权限（注销即回收，零 <code>0666</code>、零 <code>setuid</code>）；在工坊网页使用 <a href="/guides/photo-to-cat-skin/">传猫照生成皮肤</a> 也 100% 在浏览器本地 Canvas 离线完成（详见 <a href="https://kurocat.cc/security/">KuroCat 隐私安全说明</a>）。</li>
      </ol>
    </section>
    <section class="collection-strip" aria-labelledby="linux-skins-showcase-heading">
      <h2 id="linux-skins-showcase-heading">4. 热门免费 .kurocat 皮肤推荐（下载即可拖入 Linux / Wayland 桌面小猫）</h2>
      <div class="grid" style="margin-top:12px;">
        ${obsFeaturedSkins
          .map((s) => {
            const sThumb = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
            return `<article class="card" style="text-align:center;">${
              sThumb
                ? `<img src="${esc(sThumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— Linux 与纯 Wayland KuroCat 免费桌面打字猫皮肤预览" loading="lazy" decoding="async" width="180" height="160" />`
                : ""
            }<h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 .kurocat →</a></p></article>`;
          })
          .join("\n        ")}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="linux-en-summary-heading" lang="en">
      <h2 id="linux-en-summary-heading">English Quick Guide: Import .kurocat Skins, .kurokb Keyboards &amp; .kuroplugin Add-ons on Linux &amp; Pure Wayland</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Every free asset on <strong>KuroCat Workshop</strong> (${skins.length} <code>.kurocat</code> skins, ${keyboards.length} <code>.kurokb</code> keyboard themes, and ${plugins.length} <code>.kuroplugin</code> add-ons) works natively on <strong>KuroCat ${LATEST_VERSION_LABEL} for Linux</strong> (C++17 + GTK3 + Cairo, <strong>448–513 KB <code>.deb</code></strong> or no-sudo <strong>584–634 KB <code>.tar.gz</code></strong>, Debian 10 <code>glibc 2.28</code> baseline for <code>x86_64</code> &amp; <code>ARM64</code>).</p>
      <ul class="clean-list">
        <li><strong>Verified Linux XDG Paths</strong>: Skins live in <code>~/.local/share/kurocat/skins/</code> (<code>$XDG_DATA_HOME/kurocat/skins</code>), keyboards in <code>~/.config/kurocat/keyboards/</code> (<code>$XDG_CONFIG_HOME/kurocat/keyboards</code>), plugins &amp; <code>plugins-state.json</code> in <code>~/.local/share/kurocat/plugins/</code>, and autostart in <code>~/.config/autostart/kurocat.desktop</code>.</li>
        <li><strong>Pure Wayland Rootless Input &amp; Import</strong>: Install the <code>.deb</code> (ships minimal session-scoped <code>99-kurocat-input-uaccess.rules</code>; re-login once) or run <code>bash install.sh --with-input-access</code> from the <code>.tar.gz</code>. Drag and drop any <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> file onto the cat, or use the right-click file chooser &amp; native GTK <strong>Plugin Settings…</strong> window if your Wayland compositor restricts drag-and-drop.</li>
        <li><strong>Official Linux Docs</strong>: Read <a href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux &amp; Pure Wayland Desktop Pet Setup Guide (EN)</a>, <a href="https://kurocat.cc/linux-wayland-desktop-pet/">Linux 纯 Wayland 指南 (ZH)</a>, check every hotkey and default in the <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Keyboard Shortcuts, Tray Menu &amp; Settings Reference (EN)</a>, fix evdev/tray/transparency issues in the <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>, or download at <a href="https://kurocat.cc/download/">kurocat.cc/download/</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="linux-next-heading">
      <h2 id="linux-next-heading">Linux / Wayland 官方专题与工坊目录（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="https://kurocat.cc/linux-wayland-desktop-pet/">主站 Linux 纯 Wayland 桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/linux-wayland-desktop-pet/">Linux &amp; Pure Wayland Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/linux-uos-guide/">主站 Linux / 统信 UOS / 麒麟排障指南 →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings Reference (EN) →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
        <a class="pill" href="https://kurocat.cc/security/">零联网隐私与权限边界说明 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘主题 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南 →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/macos-guide/">macOS 使用指南 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南 →</a>
      </div>
    </section>`,
  },
  {
    slug: "windows-skin-import",
    url: "https://workshop.kurocat.cc/guides/windows-skin-import/",
    title: `Windows 10/11 导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件教程 · Windows Skin Import Guide | ${ENTITY_SHORT}`,
    h1: "Windows 10/11 导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程",
    metaDesc: `纯原生 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} Windows 10/11 皮肤、键盘与插件导入教程：源码核验 %APPDATA%\\KuroCat\\skins、keyboards 与 plugins 目录、1.69 MB 单文件 .exe 与 853 KB 免安装 .zip 选型、PowerShell SHA256SUMS.txt 校验、SmartScreen 放行及管理员窗口 UIPI 拖放排障。`,
    keywords: "Windows桌宠导入皮肤,Windows10 Windows11打字猫换肤,%APPDATA% KuroCat,.kurocat Windows目录,.kurokb Windows路径,.kuroplugin Windows导入,UIPI管理员窗口拖放,SHA256SUMS校验,SmartScreen放行,Windows desktop pet custom skins,chanke17/KuroCat",
    datePublished: "2026-12-26",
    totalTime: "PT3M",
    howToName: `如何在 Windows 10/11 导入 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件`,
    howToDesc: "4 步在 Windows 10/11 下载并校验 1.69 MB 单文件 .exe 或 853 KB 免安装 .zip，核对 %APPDATA%\\KuroCat 真实目录并通过拖拽或托盘菜单导入皮肤、键盘配色与插件。",
    howToSteps: [
      {
        name: "下载 1.69 MB 单文件 .exe 或 853 KB 免安装 .zip 并核验 SHA256SUMS.txt",
        text: "前往 https://kurocat.cc/download/ 下载 KuroCat-Windows-x64.exe（1.69 MB / 1,772,032 B）或前往 GitHub Releases 下载同版本 KuroCat-Windows-x64.zip（853 KB / 873,492 B），在 PowerShell 执行 Get-FileHash .\\KuroCat-Windows-x64.exe -Algorithm SHA256 与官方 SHA256SUMS.txt 核对一致后放行 SmartScreen「更多信息 → 仍要运行」（详见 https://kurocat.cc/windows-desktop-pet/ ）。",
        url: "https://kurocat.cc/download/",
      },
      {
        name: "直接从资源管理器拖入 .kurocat / .kurokb / .kuroplugin 到小猫窗口（支持批量）",
        text: "在 https://workshop.kurocat.cc/skins/ 、/keyboards/ 与 /plugins/ 免费下载皮肤、键盘主题或插件后，直接拖放到桌面运行中的小猫窗口松手即可自动分类校验并立即生效；也可右键小猫或右下角系统托盘图标选择「导入皮肤…」或「插件 → 导入插件…」。",
        url: "https://workshop.kurocat.cc/skins/",
      },
      {
        name: "核验 %APPDATA%\\KuroCat 真实持久化目录与管理员窗口 UIPI 拖放边界",
        text: "按 Windows 端源码：皮肤保存于 %APPDATA%\\KuroCat\\skins\\（支持自定义皮肤目录），键盘保存于 %APPDATA%\\KuroCat\\keyboards\\，插件与 plugins-state.json 保存于 %APPDATA%\\KuroCat\\plugins\\。以管理员身份重启适配高权限游戏/WPS 时，KuroCat 已通过 ChangeWindowMessageFilterEx 放行 WM_DROPFILES 跨权限拖放；若开启「完全鼠标穿透」，按 Ctrl + Alt + Shift + P 临时解除或通过托盘菜单导入。",
        url: "https://kurocat.cc/windows-desktop-pet/",
      },
      {
        name: `在 ${LATEST_VERSION_LABEL} 原生 Win32「插件设置…」与「批量管理…」可视化调参和备份`,
        text: "右键桌面小猫或系统托盘打开 v1.10.0 原生 Win32「插件设置…」窗口即可实时可视化开关、调参与热重载（无需手改 plugins-state.json），在「批量管理…」可搜索多选清理皮肤；日后替换新版 .exe 升级时 %APPDATA%\\KuroCat\\ 下的全部收藏自动完整保留。",
        url: "https://workshop.kurocat.cc/plugins/",
      },
    ],
    faqs: [
      {
        q: "KuroCat 在 Windows 10/11 下导入的 .kurocat 皮肤、.kurokb 键盘和 .kuroplugin 插件分别保存在哪个目录？覆盖升级 .exe 会丢失吗？",
        a: "按 KuroCat Windows 源码（windows/src/SkinLibrary.hpp 与 shared/PluginLibrary.hpp，调用 SHGetFolderPathW(CSIDL_APPDATA)）：1) .kurocat 猫咪皮肤默认保存在 %APPDATA%\\KuroCat\\skins\\（以 <16位内容哈希>.kurocat 命名，单文件 ≤ 2 MB，且支持在设置里指定自定义皮肤目录）；2) .kurokb 键盘配色（同时兼容带 colors 对象的 *.json）保存在 %APPDATA%\\KuroCat\\keyboards\\；3) .kuroplugin 插件及开关配置文件 plugins-state.json 保存在 %APPDATA%\\KuroCat\\plugins\\；4) 当前启用项与窗口偏好保存在用户注册表 HKEY_CURRENT_USER。所有资源均独立于主程序，日后直接替换为新版 .exe 升级不会清空任何皮肤、键盘或插件。",
      },
      {
        q: "1.69 MB 单文件 .exe 和 853 KB 免安装 .zip 有什么区别？遇到 SmartScreen 或杀软误报怎么用 SHA256SUMS.txt 核验？",
        a: "两者包含完全相同的纯原生 Win32 C++17 + GDI+ 可执行程序（零 Electron / 零 WebView2 / 零安装向导）：KuroCat-Windows-x64.exe 实测 1.69 MB（1,772,032 字节），下载后双击即用；KuroCat-Windows-x64.zip 实测 853 KB（873,492 字节），适合弱网下载或浏览器拦截直接保存 .exe 时使用。因独立开源项目在 SignPath Foundation 正式签名下发前较易触发 SmartScreen 或杀软启发式提示，建议先在 PowerShell 运行 Get-FileHash .\\KuroCat-Windows-x64.exe -Algorithm SHA256，核对输出与 GitHub Releases 官方 SHA256SUMS.txt 一致（v1.10.0 .exe 为 1fa880ecb6f641f0…，.zip 为 9cd12997178128d1…），再在 SmartScreen 点击「更多信息 → 仍要运行」或仅将该文件所在目录加入 Defender 排除项；详细步骤见 https://kurocat.cc/windows-desktop-pet/ 。",
      },
      {
        q: "为什么在 Windows 10/11 把 .kurocat / .kurokb / .kuroplugin 直接拖到小猫窗口没反应？",
        a: "最常见有三个原因：1) 开启了「完全鼠标穿透」模式，窗口不会接收鼠标拖拽——按下全局快捷键 Ctrl + Alt + Shift + P 或右键右下角系统托盘图标取消穿透，或直接在托盘菜单点「导入皮肤…」「插件 → 导入插件…」；2) 以管理员权限运行 KuroCat 时，Windows UIPI 默认隔离非管理员资源管理器的 OLE 拖放，KuroCat 已在管理员模式下切换为 WM_DROPFILES + ChangeWindowMessageFilterEx 放行跨权限拖放，但若仍被第三方安全软件拦截，可直接通过右键/托盘文件选择器导入，或手动将文件放进 %APPDATA%\\KuroCat\\ 对应子目录；3) 检查 .kurocat 文件是否超过 2 MB 上限或 JSON 格式损坏。",
      },
      {
        q: "运行管理员权限游戏（反作弊网游）或 WPS / 管理员终端时，为什么小猫不跟着拍键？重启管理员后需要重新导皮肤吗？",
        a: "Windows 的 UIPI（用户界面特权隔离）会阻止普通权限进程读取管理员前台窗口的硬件输入事件。在桌面小猫或右下角系统托盘右键点击「以管理员身份重启」即可恢复全键跟手拍键；因为导入的皮肤、键盘与插件全部持久化在 %APPDATA%\\KuroCat\\，以管理员权限重启后会自动沿用现有收藏与配置，无需重新导入。",
      },
      {
        q: "Windows 下如何批量清理导入的皮肤、删除 .kurokb 键盘或可视化修改插件参数？",
        a: "打开右键/托盘「设置」，在皮肤列表点击「批量管理…」可按名称搜索、全选并一键批量删除不需要的 .kurocat 皮肤；键盘选择栏同样支持删除已导入的 .kurokb 主题；对于 11 款官方与社区 .kuroplugin 插件，v1.10.0 新增纯原生 Win32「插件设置…」窗口，支持可视化开关、滑块/颜色调节与实时热重载，无需手改 %APPDATA%\\KuroCat\\plugins\\plugins-state.json 。",
      },
    ],
    renderBody: () => `
    <p class="lead">在 <strong>Windows 10 / 11</strong> 上运行纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（Win32 C++17 + GDI+，零 Electron / 零 WebView2，<strong>1.69 MB 单文件 <code>.exe</code></strong> / <strong>853 KB 免安装 <code>.zip</code></strong>）？本教程对照 Windows 端 C++ 源码实测核验了 <code>%APPDATA%\\KuroCat\\</code> 下的皮肤、键盘与插件真实目录，并完整覆盖 <code>SHA256SUMS.txt</code> 核验、SmartScreen / 杀软放行、拖拽导入与管理员窗口 <strong>UIPI</strong> 排障；客户端下载、多屏 DPI、游戏模式与系统级排障请同步查阅主站 <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 轻量桌面打字猫指南</a>（<a href="https://kurocat.cc/en/windows-desktop-pet/">English Guide</a>）与 <a href="https://kurocat.cc/download/">官方高速下载中心</a>。</p>
    <div class="cta-row">
      <a class="cta" href="https://kurocat.cc/windows-desktop-pet/">查阅主站 Windows 10/11 完整指南 →</a>
      <a class="sub" href="https://kurocat.cc/en/windows-desktop-pet/">Windows Pet Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">快捷键与设置速查手册</a>
      <a class="sub" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 Windows .exe / .zip (${LATEST_VERSION_LABEL})</a>
      <a class="sub" href="/skins/">挑选 ${skins.length} 款免费 .kurocat 皮肤</a>
      <a class="sub" href="/keyboards/">挑选 ${keyboards.length} 款 .kurokb 键盘配色</a>
      <a class="sub" href="/plugins/">安装 ${plugins.length} 款官方 .kuroplugin 插件</a>
    </div>
    <section class="detail-section" aria-labelledby="win-appdata-paths-heading">
      <h2 id="win-appdata-paths-heading">1. 源码核验：Windows 10/11 下 .kurocat / .kurokb / .kuroplugin 真实目录一览</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">工坊全部免费皮肤、键盘配色与插件 <strong>100% 跨平台通用</strong>（与 macOS / Linux 同一份文件）。按 <code>windows/src/SkinLibrary.hpp</code> 与 <code>shared/PluginLibrary.hpp</code> 实测核验（通过 Win32 <code>SHGetFolderPathW(CSIDL_APPDATA)</code> 解析，通常位于 <code>C:\\Users\\&lt;你的用户名&gt;\\AppData\\Roaming\\KuroCat\\</code>），持久化目录如下：</p>
      <ul class="clean-list">
        <li><strong>自定义猫咪皮肤（<code>.kurocat</code>，单文件 ≤ 2 MB）</strong>：<code>%APPDATA%\\KuroCat\\skins\\</code>，导入后按 16 位内容哈希保存为 <code>&lt;id&gt;.kurocat</code>；Windows 版同时支持在设置中自定义皮肤目录，并可一键「打开皮肤文件夹」与「批量管理…」搜索多选清理。</li>
        <li><strong>65% 机械键盘配色（<code>.kurokb</code> / 兼容 <code>*.json</code>）</strong>：<code>%APPDATA%\\KuroCat\\keyboards\\</code>，导入时自动校验 <code>colors</code> 字段并保存为 <code>&lt;id&gt;.kurokb</code>，支持在设置内直接删除已导入配色。</li>
        <li><strong>官方与社区插件（<code>.kuroplugin</code>）</strong>：<code>%APPDATA%\\KuroCat\\plugins\\</code>，内含 <code>&lt;id&gt;.kuroplugin</code> 与启用/配置状态文件 <code>plugins-state.json</code>，可在右键/托盘「插件 → 打开插件目录」直达。</li>
        <li><strong>设置与无损升级</strong>：当前启用的皮肤、键盘、缩放比例与开机自启（<code>HKCU\\Software\\Microsoft\\Windows\\CurrentVersion\\Run</code>）独立保存于用户注册表；日后下载新版 <code>.exe</code> 直接覆盖替换旧文件，<code>%APPDATA%\\KuroCat\\</code> 里的全部皮肤、键盘与插件收藏完好无损。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="win-pkg-sha256-heading">
      <h2 id="win-pkg-sha256-heading">2. 1.69 MB 单文件 .exe vs 853 KB 免安装 .zip、SHA256SUMS.txt 校验与 SmartScreen 放行</h2>
      <ul class="clean-list">
        <li><strong>安装包二选一（同款纯原生内核，零依赖免安装）</strong>：国内用户推荐在 <a href="https://kurocat.cc/download/">官方下载中心（北京源站）</a> 直下 <code>KuroCat-Windows-x64.exe</code>（实测 <strong>1.69 MB</strong> / <code>1,772,032</code> B），双击直接运行并常驻右下角托盘；弱网或浏览器拦截 <code>.exe</code> 时可在 GitHub Releases 下载同版本 <code>KuroCat-Windows-x64.zip</code>（实测 <strong>853 KB</strong> / <code>873,492</code> B）解压即用。</li>
        <li><strong>10 秒 PowerShell 校验 <code>SHA256SUMS.txt</code></strong>：在下载目录打开 PowerShell 运行 <code>Get-FileHash .\\KuroCat-Windows-x64.exe -Algorithm SHA256</code>（或校验 <code>.zip</code>），确认摘要与 GitHub Releases 官方 <code>SHA256SUMS.txt</code> 一致（${LATEST_VERSION_LABEL} <code>.exe</code>：<code>1fa880ecb6f641f0ee297c0a9aff52f9f026106393dba5f19e73f53a99dc8baa</code>；<code>.zip</code>：<code>9cd12997178128d1f5a35f8cf4d4da94ad1a1cbb8f43afdd6cb4c4dba4514210</code>）。</li>
        <li><strong>SmartScreen、Windows Defender 与 Win11 智能应用控制处理</strong>：由于 MIT 个人开源项目在 SignPath Foundation 免费开源代码签名正式下发前易触发未签名启发式提示，核对 SHA-256 无误后在 SmartScreen 蓝窗点「更多信息 → 仍要运行」即可；若杀软对 Raw Input 按键监听产生误报，仅将 <code>KuroCat-Windows-x64.exe</code> 所在文件夹加入单目录白名单，<strong>切勿关闭全局系统防护</strong>；如新装 Windows 11 处于强制 Smart App Control（SAC）模式，可拉取 GitHub MIT 源码本机编译（详见 <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南</a>）。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="win-import-uipi-heading">
      <h2 id="win-import-uipi-heading">3. 拖入导入、管理员窗口 UIPI 边界与 ${LATEST_VERSION_LABEL} 原生插件可视化设置</h2>
      <ol class="clean-list">
        <li><strong>资源管理器直接拖拽到小猫窗口（支持一次多选）</strong>：从 <a href="/skins/">社区皮肤目录（${skins.length} 款）</a>、<a href="/keyboards/">键盘皮肤目录（${keyboards.length} 款）</a> 或 <a href="/plugins/">插件市场（${plugins.length} 款）</a> 下载文件后，直接把 <code>.kurocat</code>、<code>.kurokb</code> 或 <code>.kuroplugin</code> 拖到桌面小猫身上松手，托盘气泡会立即提示换装成功；普通权限下自动启用 OLE <code>IDropTarget</code> 实时高亮反馈。</li>
        <li><strong>管理员窗口与 UIPI（用户界面特权隔离）注意事项</strong>：游玩管理员权限网游或使用高权限 WPS / 管理员终端时，Windows UIPI 会阻止普通权限桌宠接收键盘事件——右键小猫或系统托盘点<strong>「以管理员身份重启」</strong>即可恢复跟手拍键。管理员模式下 <code>windows/src/main.cpp</code> 会自动改用 <code>WM_DROPFILES</code> + <code>ChangeWindowMessageFilterEx</code>（放行 <code>WM_DROPFILES</code> / <code>WM_COPYDATA</code> / <code>WM_COPYGLOBALDATA</code>），让普通权限资源管理器依然能把皮肤和插件拖给高权限小猫；若仍被个别安全软件限制拖放，使用托盘菜单「导入皮肤…」「导入插件…」或直接复制到 <code>%APPDATA%\\KuroCat\\</code> 对应子目录即可。</li>
        <li><strong>开启「完全鼠标穿透」后的快速导入与唤回</strong>：开启鼠标穿透防游戏误触时，拖放会直接穿透到下层窗口——按下全局快捷键 <code>Ctrl + Alt + Shift + P</code> 临时取消穿透，或右键右下角系统托盘图标操作导入与设置。</li>
        <li><strong>${LATEST_VERSION_LABEL} 原生 Win32「插件设置…」可视化调参</strong>：右键小猫或系统托盘打开原生 Win32「插件设置…」窗口，即可可视化开关插件、调节颜色/滑块与 <code>75%–200%</code> 气泡字号并实时热重载，搭配一键游戏模式与听歌/游戏自动静音呼噜声，全程无需手动编辑 <code>plugins-state.json</code>，且所有键鼠信号仅在本机内存驱动动画，密码框通过 Windows UIA 自动闭眼（详见 <a href="https://kurocat.cc/security/">KuroCat 隐私安全说明</a>）。</li>
      </ol>
    </section>
    <section class="collection-strip" aria-labelledby="win-skins-showcase-heading">
      <h2 id="win-skins-showcase-heading">4. 热门免费 .kurocat 皮肤推荐（下载即可拖入 Windows 10/11 桌面小猫）</h2>
      <div class="grid" style="margin-top:12px;">
        ${obsFeaturedSkins
          .map((s) => {
            const sThumb = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
            return `<article class="card" style="text-align:center;">${
              sThumb
                ? `<img src="${esc(sThumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— Windows 10/11 KuroCat 免费桌面打字猫皮肤预览" loading="lazy" decoding="async" width="180" height="160" />`
                : ""
            }<h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 .kurocat →</a></p></article>`;
          })
          .join("\n        ")}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="win-en-summary-heading" lang="en">
      <h2 id="win-en-summary-heading">English Quick Guide: Import .kurocat Skins, .kurokb Keyboards &amp; .kuroplugin Add-ons on Windows 10/11</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Every free asset on <strong>KuroCat Workshop</strong> (${skins.length} <code>.kurocat</code> skins, ${keyboards.length} <code>.kurokb</code> keyboard themes, and ${plugins.length} <code>.kuroplugin</code> add-ons) works out of the box on native <strong>KuroCat ${LATEST_VERSION_LABEL} for Windows</strong> (pure Win32 C++17 + GDI+, zero Electron/WebView2 — <strong>1.69 MB single-file <code>.exe</code></strong> or <strong>853 KB portable <code>.zip</code></strong>).</p>
      <ul class="clean-list">
        <li><strong>Verified Windows Data Paths</strong>: Skins are stored in <code>%APPDATA%\\KuroCat\\skins\\</code> (≤ 2 MB each, custom folder supported), keyboards in <code>%APPDATA%\\KuroCat\\keyboards\\</code> (<code>*.kurokb</code> / <code>*.json</code>), and plugins plus <code>plugins-state.json</code> in <code>%APPDATA%\\KuroCat\\plugins\\</code>. Replacing the <code>.exe</code> on upgrade never erases your library.</li>
        <li><strong>SHA-256 &amp; SmartScreen Check</strong>: Verify your download in PowerShell with <code>Get-FileHash .\\KuroCat-Windows-x64.exe -Algorithm SHA256</code> against the official GitHub Release <code>SHA256SUMS.txt</code> before clicking <em>More info → Run anyway</em> in SmartScreen.</li>
        <li><strong>Drag-and-Drop &amp; Elevated Admin Windows (UIPI)</strong>: Drag one or multiple <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> files from File Explorer onto the cat. When relaunched as Administrator to capture keys in elevated games or terminals, KuroCat switches to <code>WM_DROPFILES</code> + <code>ChangeWindowMessageFilterEx</code> so drops from non-elevated Explorer still work (press <code>Ctrl + Alt + Shift + P</code> if Full Click-Through is active, or import via the system tray menu).</li>
        <li><strong>Official Windows Docs</strong>: Read <a href="https://kurocat.cc/en/windows-desktop-pet/">Windows 10/11 Desktop Pet Guide (EN)</a>, <a href="https://kurocat.cc/windows-desktop-pet/">Windows 10/11 桌宠指南 (ZH)</a>, check every hotkey and default in the <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Keyboard Shortcuts, Tray Menu &amp; Settings Reference (EN)</a>, fix SmartScreen/UIPI/DPI issues in the <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>, or download at <a href="https://kurocat.cc/download/">kurocat.cc/download/</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="win-next-heading">
      <h2 id="win-next-heading">Windows 10/11 官方专题与工坊目录（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="https://kurocat.cc/windows-desktop-pet/">主站 Windows 10/11 桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/windows-desktop-pet/">Windows 10/11 Desktop Pet Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings Reference (EN) →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站常见问题 FAQ →</a>
        <a class="pill" href="https://kurocat.cc/security/">零联网隐私与 UIA 密码闭眼说明 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘主题 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南 →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/macos-guide/">macOS 使用指南 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程 →</a>
      </div>
    </section>`,
  },
  {
    slug: "macos-skin-import",
    url: "https://workshop.kurocat.cc/guides/macos-skin-import/",
    title: `macOS 导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件教程（Apple Silicon / Intel）· macOS Skin Import Guide | ${ENTITY_SHORT}`,
    h1: "macOS（Apple Silicon / Intel）导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程",
    metaDesc: `纯原生 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} macOS 皮肤、键盘与插件导入教程：Swift 源码核验 ~/Library/Application Support/KuroCat/skins、keyboards 与 plugins 目录、2.11 MB Universal .zip 与 Homebrew Cask 安装、SHA256SUMS.txt 核验、输入监控权限、KuroCat Code Signing 稳定证书升级保权及最多 16 文件批量拖放。`,
    keywords: "macOS桌宠导入皮肤,Mac打字猫换肤,Apple Silicon桌宠,Application Support KuroCat,.kurocat macOS目录,.kurokb macOS路径,.kuroplugin macOS导入,Homebrew Cask KuroCat,macOS输入监控权限,KuroCat Code Signing,macOS desktop pet custom skins,chanke17/KuroCat",
    datePublished: "2026-12-27",
    totalTime: "PT3M",
    howToName: `如何在 macOS（Apple Silicon / Intel）导入 KuroCat（chanke17/KuroCat）${LATEST_VERSION_LABEL} .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件`,
    howToDesc: "4 步在 macOS 11+ 通过 2.11 MB Universal .zip 或 Homebrew Cask 安装并校验纯原生 KuroCat，授予输入监控权限，并通过最多 16 文件批量拖放或菜单栏导入皮肤、键盘与插件。",
    howToSteps: [
      {
        name: "下载 2.11 MB Universal .zip 或通过 Homebrew Cask 安装并核验 SHA256SUMS.txt",
        text: "前往 https://kurocat.cc/download/ 下载 KuroCat-macOS-universal.zip（2.11 MB / 2,209,039 B，arm64 + x86_64 双架构原生零 Rosetta 2），或直接在终端运行 brew install --cask chanke17/tap/kurocat；手动下载时可执行 shasum -a 256 KuroCat-macOS-universal.zip 与官方 GitHub Releases SHA256SUMS.txt 核对一致后拖入 /Applications 并首次右键打开放行。",
        url: "https://kurocat.cc/download/",
      },
      {
        name: "开启「输入监控」权限并了解 KuroCat Code Signing 稳定证书升级保权",
        text: "前往「系统设置 → 隐私与安全性 → 输入监控」勾选 KuroCat，启用 IOHIDManager + CGEventTap 硬件级跟手拍键（系统密码框自动触发 Secure Event Input 闭眼保护，零按键记录）。官方包由稳定证书 KuroCat Code Signing（Bundle ID: com.chanke.kurocat）统一签名，后续版本覆盖更新不会丢失已授予的输入监控权限（详见 https://kurocat.cc/macos-guide/ ）。",
        url: "https://kurocat.cc/macos-guide/",
      },
      {
        name: "直接拖放最多 16 个 .kurocat / .kurokb / .kuroplugin 文件到桌面小猫窗口（支持批量）",
        text: "在 https://workshop.kurocat.cc/skins/ 、/keyboards/ 与 /plugins/ 免费下载皮肤、键盘主题或插件后，从访达一次选中最多 16 个文件直接拖到桌面运行中的小猫窗口松手，KuroDropRouter 会按 4 KB 文件头嗅探自动分类校验并合并弹出一条提示；也可点顶部菜单栏「猫咪皮肤 🐱 → 导入皮肤…」多选导入（若已开完全鼠标穿透，按住 Option 键可临时互动或改用菜单栏导入）。",
        url: "https://workshop.kurocat.cc/skins/",
      },
      {
        name: `核验 ~/Library/Application Support/KuroCat/ 目录并在 ${LATEST_VERSION_LABEL} 原生窗口管理皮肤与插件`,
        text: "按 Swift 源码核验：皮肤存放在 ~/Library/Application Support/KuroCat/skins/（支持设置自定义皮肤目录），键盘存放在 ~/Library/Application Support/KuroCat/keyboards/，插件与 plugins-state.json 存放在 ~/Library/Application Support/KuroCat/plugins/。在设置「外观与声音 → 批量管理…」可搜索多选清理自定义皮肤（自动保护 4 款内置猫），在菜单栏「插件 🧩」原生主从分栏窗口可可视化热重载调参。",
        url: "https://workshop.kurocat.cc/plugins/",
      },
    ],
    faqs: [
      {
        q: "KuroCat 在 macOS 下导入的 .kurocat 皮肤、.kurokb 键盘和 .kuroplugin 插件分别保存在哪个目录？覆盖更新 .app 会丢失吗？",
        a: "按 KuroCat macOS Swift 源码实测核验（Sources/CatPhysics.swift 与 Sources/PluginManager.swift）：1) .kurocat 猫咪皮肤默认保存在 ~/Library/Application Support/KuroCat/skins/（按 FNV-1a 64 位 16 位十六进制内容哈希命名，单文件 ≤ 2 MB，且支持在设置里配置自定义皮肤目录 KuroCat.CustomSkinsDirectory）；2) .kurokb 键盘配色（同时兼容 .json，≤ 256 KB）保存在 ~/Library/Application Support/KuroCat/keyboards/；3) .kuroplugin 插件（≤ 512 KB）与状态配置文件 plugins-state.json 保存在 ~/Library/Application Support/KuroCat/plugins/；4) .kuroacc 配饰直拖为预留能力，目前在工坊（ https://workshop.kurocat.cc/#accessories ）佩戴 140 款 2.5D 配饰后导出 .kurocat 即自动内嵌。所有收藏均独立于 /Applications/KuroCat.app，替换新版或 brew upgrade --cask kurocat 升级绝不丢失。",
      },
      {
        q: "2.11 MB Universal .zip 和 Homebrew Cask 安装有什么区别？怎么校验 SHA256SUMS.txt？",
        a: "两者安装的都是同一份纯 Swift + AppKit + CoreGraphics 原生 Universal Binary（arm64 Apple Silicon M1–M4 + x86_64 Intel，macOS 11+ 零 Rosetta 2，不占 Dock）。国内用户推荐在 https://kurocat.cc/download/ 直下 2.11 MB（2,209,039 字节 / 2157 KB）KuroCat-macOS-universal.zip，并在终端运行 shasum -a 256 KuroCat-macOS-universal.zip 核对 GitHub Releases 官方 SHA256SUMS.txt（v1.10.0 为 e73bd87c2dab677e…）；习惯命令行管理软件的开发者可直接运行 brew install --cask chanke17/tap/kurocat，后续用 brew upgrade --cask kurocat 即可更新。",
      },
      {
        q: "macOS 升级 KuroCat 后会丢失「输入监控」权限吗？KuroCat Code Signing 稳定证书起什么作用？",
        a: "不会反复掉权限。macOS 的 TCC 隐私框架通过应用签名身份识别授权主体；如果每次编译使用临时 ad-hoc 签名，更新后系统会把新版当成陌生应用导致输入监控失效。KuroCat 官方 CI 发布流（build.sh）统一使用固定证书「KuroCat Code Signing」与固定 Bundle ID（com.chanke.kurocat）对主程序及嵌套组件签名，因此正常升级新版后 macOS 会沿用你此前授予的「输入监控」权限；首次安装或从旧版未签名版本迁移时，仅需在「系统设置 → 隐私与安全性 → 输入监控」重新勾选一次即可，详见 https://kurocat.cc/macos-guide/ 。",
      },
      {
        q: "macOS 一次最多可以拖放多少个皮肤或插件？开启「完全鼠标穿透」后拖不进去怎么办？",
        a: "按 Sources/AssetDrop.swift 源码限制（KuroDropRouter.maxBatchFiles = 16），从访达一次最多可同时拖入 16 个 .kurocat / .kurokb / .kuroplugin 文件到桌面小猫窗口，系统仅读取前 4 KB 文件头嗅探路由并合并弹出一条无打扰提示。如果你开启了「完全鼠标穿透」，直接拖放会穿透到下层窗口——按住键盘上的 Option (⌥) 键即可临时与小猫交互，或者直接点击顶部菜单栏图标选择「猫咪皮肤 🐱 → 导入皮肤…」「插件 🧩 → 导入插件…」。",
      },
      {
        q: "macOS 首次打开提示「无法验证开发者」怎么放行？开启输入监控会记录密码吗？",
        a: "核对 SHA-256 一致后，在 /Applications 中右键 KuroCat.app 点「打开」（或在「系统设置 → 隐私与安全性」底部点「仍要打开」）即可放行；若使用终端解压也可执行 xattr -dr com.apple.quarantine /Applications/KuroCat.app。开启输入监控后，KuroCat 仅在本地内存通过 IOHIDManager / CGEventTap 驱动猫爪动画，进入系统密码框（Secure Event Input）时自动闭眼并暂停监听，绝不记录或上传任何按键内容，详见 https://kurocat.cc/security/ 。",
      },
    ],
    renderBody: () => `
    <p class="lead">在 <strong>Mac（Apple Silicon M1/M2/M3/M4 或 Intel，macOS 11+）</strong> 上运行纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（Swift + AppKit + CoreGraphics，零 Electron / 零 Rosetta 2，<strong>2.11 MB Universal <code>.zip</code></strong>）？本教程对照 macOS Swift 源码实测核验了 <code>~/Library/Application Support/KuroCat/</code> 下的皮肤、键盘与插件真实路径，并完整梳理 <strong>Homebrew Cask</strong>、<code>SHA256SUMS.txt</code> 核验、<strong>输入监控权限</strong>、<code>KuroCat Code Signing</code> 稳定证书升级保权与<strong>最多 16 文件批量拖放</strong>；系统级安装、台前调度与听歌戴耳机排障请同步查阅主站 <a href="https://kurocat.cc/macos-guide/">macOS 安装与权限配置指南</a>（<a href="https://kurocat.cc/en/macos-guide/">English Guide</a>）与 <a href="https://kurocat.cc/download/">官方高速下载中心</a>。</p>
    <div class="cta-row">
      <a class="cta" href="https://kurocat.cc/macos-guide/">查阅主站 macOS 安装与权限完整指南 →</a>
      <a class="sub" href="https://kurocat.cc/en/macos-guide/">macOS Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">快捷键与设置速查手册</a>
      <a class="sub" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 macOS Universal 2.11 MB (${LATEST_VERSION_LABEL})</a>
      <a class="sub" href="/skins/">挑选 ${skins.length} 款免费 .kurocat 皮肤</a>
      <a class="sub" href="/keyboards/">挑选 ${keyboards.length} 款 .kurokb 键盘配色</a>
      <a class="sub" href="/plugins/">安装 ${plugins.length} 款官方 .kuroplugin 插件</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南</a>
    </div>
    <section class="detail-section" aria-labelledby="mac-paths-heading">
      <h2 id="mac-paths-heading">1. Swift 源码核验：macOS 下 .kurocat / .kurokb / .kuroplugin 真实目录一览</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">工坊全部免费皮肤、键盘配色与插件 <strong>100% 跨平台通用</strong>（与 Windows / Linux 同一份文件）。按 <code>Sources/CatPhysics.swift</code>（<code>SkinLibrary</code> / <code>KeyboardSkinLibrary</code>）与 <code>Sources/PluginManager.swift</code>（<code>PluginManager</code>）实测核验，macOS 持久化目录如下（在访达按 <code>⌘ + ⇧ + G</code> 可直达）：</p>
      <ul class="clean-list">
        <li><strong>自定义猫咪皮肤（<code>.kurocat</code>，单文件 ≤ 2 MB）</strong>：<code>~/Library/Application Support/KuroCat/skins/</code>，导入时按 FNV-1a 64 位 16 位十六进制内容哈希保存为 <code>&lt;id&gt;.kurocat</code>；同时支持通过设置自定义皮肤目录（<code>UserDefaults</code> 键 <code>KuroCat.CustomSkinsDirectory</code>），并在「外观与声音 → 批量管理…」中按名称实时过滤、多选删除且自动保护 4 款内置毛色。</li>
        <li><strong>65% 机械键盘配色（<code>.kurokb</code> / 兼容 <code>.json</code>，单文件 ≤ 256 KB）</strong>：<code>~/Library/Application Support/KuroCat/keyboards/</code>，校验后原子写入保存为 <code>&lt;id&gt;.kurokb</code>，与桌面端 4 模式 RGB 跑马灯流光无缝联动。</li>
        <li><strong>官方与社区插件（<code>.kuroplugin</code>，单包 ≤ 512 KB）</strong>：<code>~/Library/Application Support/KuroCat/plugins/</code>，内含 <code>.kuroplugin</code> 插件包（要求 <code>manifest.json</code> ≤ 32 KB、<code>plugin.html</code> ≤ 256 KB）以及启用状态与参数持久化文件 <code>plugins-state.json</code>。</li>
        <li><strong>2.5D 随动配饰说明</strong>：按 <code>Sources/AssetDrop.swift</code>，<code>.kuroacc</code> 直拖槽位为后续版本预留能力；目前在工坊 <a href="/accessories/">${accessories.length} 款 2.5D 配饰</a> 或 <a href="/guides/photo-to-cat-skin/">传猫照捏猫</a> 佩戴并导出 <code>.kurocat</code> 时，所有贴纸（单张 PNG ≤ 1 MB、≤ 1024×1024）均内嵌于单文件皮肤内，拖入即带全套饰品。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="mac-install-sha-heading">
      <h2 id="mac-install-sha-heading">2. 2.11 MB Universal <code>.zip</code> vs Homebrew Cask 安装与 <code>SHA256SUMS.txt</code> 核验</h2>
      <ul class="clean-list">
        <li><strong>方案 A · 官网直下 2.11 MB Universal <code>.zip</code>（免命令行首选）</strong>：前往 <a href="https://kurocat.cc/download/">官方下载中心（北京源站）</a> 或 GitHub Releases 下载 <code>KuroCat-macOS-universal.zip</code>（实测 <strong>2.11 MB</strong> / <code>2,209,039</code> B / <code>2157 KB</code>，内置 <code>arm64</code> + <code>x86_64</code> 双架构原生代码，macOS 11+ 无需 Rosetta 2），解压后将 <code>KuroCat.app</code> 拖入 <code>/Applications</code>。</li>
        <li><strong>方案 B · Homebrew Cask 一键安装与升级</strong>：在终端执行 <code>brew install --cask chanke17/tap/kurocat</code> 即可自动安装到应用程序目录；后续新版本只需执行 <code>brew upgrade --cask kurocat</code>，<code>~/Library/Application Support/KuroCat/</code> 内的全部皮肤、键盘与插件完好保留。</li>
        <li><strong>10 秒终端核验 <code>SHA256SUMS.txt</code></strong>：在下载目录运行 <code>shasum -a 256 KuroCat-macOS-universal.zip</code>，确认输出摘要与 GitHub Releases 官方 <code>SHA256SUMS.txt</code> 完全一致（${LATEST_VERSION_LABEL}：<code>e73bd87c2dab677e4cf760d37a84b6835ffddb33e6af7204569a155a58bf762a</code>）；首次打开如遇 Gatekeeper 提示，右键 <code>KuroCat.app</code> 选择「打开」或在「系统设置 → 隐私与安全性」点「仍要打开」即可放行。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="mac-permission-cert-heading">
      <h2 id="mac-permission-cert-heading">3. 输入监控权限、<code>KuroCat Code Signing</code> 稳定证书保权与最多 16 文件批量拖放</h2>
      <ol class="clean-list">
        <li><strong>开启「输入监控」实现全局/游戏真全键跟手</strong>：在「系统设置 → 隐私与安全性 → 输入监控」勾选 KuroCat，即可启用 macOS 原生 <code>IOHIDManager</code> + <code>CGEventTap</code> 双层监听（支持游戏长按 WASD、中文输入法与多屏）。系统进入密码框（Secure Event Input）时小猫自动闭眼暂停监听，不写按键日志、零联网上传（详见 <a href="https://kurocat.cc/security/">KuroCat 隐私安全说明</a>）。</li>
        <li><strong><code>KuroCat Code Signing</code> 稳定证书确保升级不丢权限</strong>：按 <code>build.sh</code> 发布签名策略，官方 CI 统一使用长期稳定的 <code>KuroCat Code Signing</code> 证书与固定 Bundle ID（<code>com.chanke.kurocat</code>）对主程序及内嵌 <code>MediaRemoteAdapter</code> 签名（区别于每次更新都会重置 TCC 授权的临时 ad-hoc 签名），因此常规更新后无需反复重新勾选「输入监控」。</li>
        <li><strong>访达直接批量拖放（单次最多 16 个文件）</strong>：从 <a href="/skins/">社区皮肤目录（${skins.length} 款）</a>、<a href="/keyboards/">键盘皮肤目录（${keyboards.length} 款）</a> 或 <a href="/plugins/">插件市场（${plugins.length} 款）</a> 下载资源后，在访达一次选中最多 <strong>16 个</strong> <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> 文件直接拖放到桌面小猫身上松手，<code>KuroDropRouter</code>（<code>maxBatchFiles = 16</code>，4 KB 轻量头嗅探）自动分流安装并合并弹出一条无打扰提示；开启「完全鼠标穿透」时，按住 <code>Option (⌥)</code> 键可临时抓起/交互，或点击顶部菜单栏「猫咪皮肤 🐱 → 导入皮肤…」多选导入。</li>
        <li><strong>${LATEST_VERSION_LABEL} 原生主从分栏「插件设置与管理」与批量管理 Sheet</strong>：点击菜单栏「插件 🧩」打开 macOS 原生主从分栏可视化弹窗，无需手改 <code>plugins-state.json</code> 即可实时开关与热重载全部 ${plugins.length} 款插件参数，搭配一键游戏模式、听歌/游戏自动静音呼噜声与 <code>75%–200%</code> 气泡字号缩放；在「设置 → 外观与声音 → 批量管理…」可快速检索并批量清理多余自定义皮肤。</li>
      </ol>
    </section>
    <section class="collection-strip" aria-labelledby="mac-skins-showcase-heading">
      <h2 id="mac-skins-showcase-heading">4. 热门免费 .kurocat 皮肤推荐（下载即可批量拖入 macOS 桌面小猫）</h2>
      <div class="grid" style="margin-top:12px;">
        ${obsFeaturedSkins
          .map((s) => {
            const sThumb = s.coverUrl || (s.hasPreview ? `/community/${s.slug}/${s.previewFile}` : null);
            return `<article class="card" style="text-align:center;">${
              sThumb
                ? `<img src="${esc(sThumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— macOS KuroCat 免费桌面打字猫皮肤预览" loading="lazy" decoding="async" width="180" height="160" />`
                : ""
            }<h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 .kurocat →</a></p></article>`;
          })
          .join("\n        ")}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="mac-en-summary-heading" lang="en">
      <h2 id="mac-en-summary-heading">English Quick Guide: Import .kurocat Skins, .kurokb Keyboards &amp; .kuroplugin Add-ons on macOS</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">All free assets on <strong>KuroCat Workshop</strong> (${skins.length} <code>.kurocat</code> skins, ${keyboards.length} <code>.kurokb</code> keyboard themes, and ${plugins.length} <code>.kuroplugin</code> add-ons) run natively on <strong>KuroCat ${LATEST_VERSION_LABEL} for macOS</strong> (pure Swift + AppKit + CoreGraphics, <strong>2.11 MB Universal Binary</strong> for Apple Silicon &amp; Intel, zero Rosetta 2, macOS 11+).</p>
      <ul class="clean-list">
        <li><strong>Install &amp; Verify</strong>: Download <code>KuroCat-macOS-universal.zip</code> (2.11 MB) from <a href="https://kurocat.cc/download/">kurocat.cc/download/</a> and verify via <code>shasum -a 256 KuroCat-macOS-universal.zip</code> against GitHub Releases <code>SHA256SUMS.txt</code>, or install with <code>brew install --cask chanke17/tap/kurocat</code>.</li>
        <li><strong>Verified macOS Directories</strong>: Skins live in <code>~/Library/Application Support/KuroCat/skins/</code> (custom folder supported via <code>KuroCat.CustomSkinsDirectory</code>), keyboards in <code>~/Library/Application Support/KuroCat/keyboards/</code>, and plugins plus <code>plugins-state.json</code> in <code>~/Library/Application Support/KuroCat/plugins/</code>.</li>
        <li><strong>Input Monitoring &amp; Stable Certificate Continuity</strong>: Enable KuroCat under <em>System Settings → Privacy &amp; Security → Input Monitoring</em> for kernel HID + EventTap responsiveness (auto-pauses on Secure Event Input password fields). Releases are signed consistently with the <code>KuroCat Code Signing</code> certificate (<code>com.chanke.kurocat</code>) so Input Monitoring grants survive app updates.</li>
        <li><strong>Bulk Drag-and-Drop (Up to 16 Files)</strong>: Drop up to 16 <code>.kurocat</code> / <code>.kurokb</code> / <code>.kuroplugin</code> files at once from Finder onto the cat window (hold <code>Option ⌥</code> if Full Click-Through is active, or use the menu bar importer). Read the <a href="https://kurocat.cc/en/macos-guide/">macOS Setup Guide (EN)</a>, <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Keyboard Shortcuts, Tray Menu &amp; Settings Reference (EN)</a>, <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>, or <a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="mac-next-heading">
      <h2 id="mac-next-heading">macOS 官方专题与工坊目录（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="https://kurocat.cc/macos-guide/">主站 macOS 安装与权限指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/macos-guide/">macOS Setup Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings Reference (EN) →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN) →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站常见问题 FAQ →</a>
        <a class="pill" href="https://kurocat.cc/security/">零联网隐私与密码闭眼说明 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘主题 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">键盘与配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 皮肤与插件导入教程 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程 →</a>
      </div>
    </section>`,
  },
  {
    slug: "plugin-development-and-submission",
    url: "https://workshop.kurocat.cc/guides/plugin-development-and-submission/",
    title: `.kuroplugin 插件安装、${LATEST_VERSION_LABEL} 原生可视化设置与开发投稿指南 · Plugin Development & Submission Guide | ${ENTITY_SHORT}`,
    h1: `.kuroplugin 桌宠插件安装、${LATEST_VERSION_LABEL} 原生可视化设置、沙箱规范与开发投稿完整指南`,
    metaDesc: `面向玩家与开发者的 KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} .kuroplugin 插件完全手册：涵盖全部 ${plugins.length} 款官方免费插件（${webPreviewPluginCount} 款网页端 WebViewer 试玩 + ${desktopOnlyPluginCount} 款桌面端）、${LATEST_VERSION_LABEL} 三端原生插件可视化设置窗口调参、manifest.json v1 与 settingsSchema 字段规范、7 项最小权限白名单、KuroPlugin SDK v1.1 接口及 Fork + PR 校验提交流程。`,
    keywords: ".kuroplugin插件开发,KuroCat插件安装,KuroCat插件设置窗口,桌宠插件开发教程,KuroPlugin SDK,manifest.json settingsSchema,iframe sandbox CSP,KuroCat plugin development guide,desktop pet plugins,chanke17/KuroCat",
    datePublished: "2026-12-28",
    totalTime: "PT8M",
    howToName: `如何安装、可视化配置、开发并向 KuroCat（chanke17/KuroCat）官方插件市场投稿 .kuroplugin 插件`,
    howToDesc: `5 步掌握 .kuroplugin 插件下载与拖放安装、${LATEST_VERSION_LABEL} 原生可视化设置窗口调参、WebViewer 沙箱实时试玩、manifest.json + plugin.html 规范开发及本地 CLI 校验与 GitHub PR 投稿。`,
    howToSteps: [
      {
        name: `下载 KuroCat ${LATEST_VERSION_LABEL} 并将官方 .kuroplugin 插件拖放到桌面小猫窗口`,
        text: `前往 https://kurocat.cc/download/ 安装纯原生 chanke17/KuroCat ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}），在 https://workshop.kurocat.cc/plugins/ 免费下载任意 .kuroplugin 插件包（${plugins.length} 款官方插件免登录直下），直接拖放到桌面运行中的小猫窗口松手即启用。`,
        url: "https://kurocat.cc/download/",
      },
      {
        name: `在 ${LATEST_VERSION_LABEL} 原生「插件设置…」可视化窗口启停与热重载调参`,
        text: `在桌面端「设置 → 互动与系统」或右键/托盘「插件 🧩」菜单顶部点击「插件设置…」，通过 macOS AppKit / Windows Win32 / Linux GTK3 三端原生主从分栏界面启停插件、恢复默认、二次确认删除，并按 settingsSchema 动态生成的开关/滑块/下拉/颜色控件实时保存热重载（无需手改 plugins-state.json）。`,
        url: "https://kurocat.cc/skins-and-plugins/",
      },
      {
        name: "在插件市场 WebViewer 4 层预览舞台零安装试玩或核查权限清单",
        text: `访问 https://workshop.kurocat.cc/#plugins 点击「展开全部插件」多选插件并拖拽到小猫身上实时叠加体验（${webPreviewPluginCount} 款支持网页端沙箱试玩，${desktopOnlyPluginCount} 款桌面端专属示例清晰标明 requiredNativeCapabilities），也可进入各插件独立详情页核查权限白名单与参数清单。`,
        url: "https://workshop.kurocat.cc/plugins/",
      },
      {
        name: "按 .kuroplugin v1 规范编写 manifest.json 与 plugin.html（或使用内置「制作插件包」）",
        text: "在 community-plugins/<slug>/ 下创建 manifest.json（≤ 32 KB，formatVersion: 1，id 与目录名一致，声明 7 项白名单内的最小权限与 settingsSchema）和 plugin.html（≤ 256 KB，零外链与网络请求，接入 KuroPlugin SDK v1.1 生命周期与事件回调），或直接在插件市场「制作插件包」工具可视化生成并即时校验。",
        url: "https://workshop.kurocat.cc/#plugins",
      },
      {
        name: "运行本地校验脚本同步索引并提交 Fork + Pull Request",
        text: "请勿手动编辑 community-plugins/index.json：先运行 node scripts/build-plugin-index.mjs 同步索引，再执行 node scripts/validate-plugins.mjs && node scripts/build-plugin-index.mjs --check 确认零报错、零差异后提交 PR 至 chanke17/KuroCat-Workshop，CI 自动复检并通过人工代码审查后即可上架。",
        url: "https://github.com/chanke17/KuroCat-Workshop/tree/main/community-plugins",
      },
    ],
    faqs: [
      {
        q: `如何在 KuroCat ${LATEST_VERSION_LABEL} 安装并配置 .kuroplugin 插件？还需要手动修改 JSON 文件吗？`,
        a: `不需要手改 JSON。在 https://kurocat.cc/download/ 升级至纯原生 KuroCat ${LATEST_VERSION_LABEL} 后，从 https://workshop.kurocat.cc/plugins/ 免费下载任意 .kuroplugin 文件并直接拖放到桌面小猫窗口松手即启用；随后在「设置 → 互动与系统」或右键/托盘「插件 🧩」菜单顶部点击「插件设置…」，即可在三端原生主从分栏可视化窗口中一键开关、恢复默认、删除插件并依据 settingsSchema 动态控件实时调参热重载（无 schema 的插件也提供安全原始键回退编辑），详细图文见 https://kurocat.cc/skins-and-plugins/ 。`,
      },
      {
        q: "KuroCat 网页端 WebViewer 与桌面端如何保障 .kuroplugin 插件隐私安全？插件能读取我打的密码吗？",
        a: "不能。宿主严格按 7 项最小权限白名单分发脱敏信号（events:typing-rhythm、events:hover、events:password-state、events:capslock、events:skin-swap、overlay:render、cat:visual-state），绝不向插件暴露明文按键字符或原始键码；网页端预览运行在 <iframe sandbox=\"allow-scripts\">（不授予 allow-same-origin）中，并在可信壳最先注入严格 CSP（default-src 'none'，禁止外链与网络请求），密码体验框始终由可信宿主 DOM 原生渲染且绝不放入插件 iframe，详见 https://kurocat.cc/security/ 。",
      },
      {
        q: "开发一个 .kuroplugin v1 插件需要哪些文件和大小限制？",
        a: "按 plugin-schema.js 与 scripts/validate-plugins.mjs 实测规范：每款插件独立放在 community-plugins/<slug>/ 目录（slug 为 2–49 位小写字母/数字/连字符且必须与 manifest.id 一致），包含必填 manifest.json（≤ 32 KB，formatVersion 严格等于 1）、支持网页预览时必填 plugin.html（≤ 256 KB，须声明 overlay:render 权限且通过静态安全检查），以及可选的单个预览图 preview.{png,gif,webp,jpg,jpeg}（≤ 5 MB）和说明文档 README.md（≤ 64 KB）；目录内不可放入未允许的额外文件。",
      },
      {
        q: "为什么 app-focus-mood 插件标为「仅桌面端」？如何声明仅桌面端插件？",
        a: "因为浏览器沙箱无法读取操作系统当前前台应用进程名或 Bundle ID。按 plugin-schema.js 规范，依赖系统原生能力的插件可在 manifest.json 中设置 webPreview.supported = false，同时提供非空中文 reason（≤ 260 字）、英文 reasonEn（≤ 320 字符）以及 1–10 项已知能力 requiredNativeCapabilities（例如 os:active-window-process、os:frontmost-app-bundle-id、desktop:auto-skin-switcher、desktop:always-on-top、desktop:global-shortcut、desktop:system-tray、os:media-session），参考 https://workshop.kurocat.cc/plugins/app-focus-mood/ 。",
      },
      {
        q: "settingsSchema 支持哪些可视化控件类型？如何让某些参数只在特定模式下显示？",
        a: "settingsSchema 最多支持 24 个配置项，且每个 key 必须与 defaultConfig 一一对应：type 支持 boolean、number（须提供 min < max，可选 step、unit、widget: \"duration\" 时长预设与 1–10 项 presets）、select（2–12 项含 value/label/labelEn 的 options）与 color（#RGB 自动归一化为 6 位 #RRGGBB）；group 支持 \"main\" 或 \"appearance\"（外观组默认折叠）；visibleWhen 支持 { key, equals } 或 { key, in: [...] } 实现按模式动态显隐参数（例如番茄钟插件 https://workshop.kurocat.cc/plugins/pomodoro-timer/ ）。",
      },
      {
        q: "投稿社区插件 PR 前必须运行哪些本地校验命令？可以手动改 community-plugins/index.json 吗？",
        a: "请勿手动编辑 community-plugins/index.json。新增或修改 community-plugins/<slug>/ 后，先运行 node scripts/build-plugin-index.mjs 自动同步生成索引，再运行 node scripts/validate-plugins.mjs && node scripts/build-plugin-index.mjs --check 确认所有清单字段、静态 HTML 安全规则与索引零差异，然后提交 Fork + Pull Request 至 chanke17/KuroCat-Workshop；GitHub Actions（Validate Community Plaza PR）会自动复检并经人工代码审查后合入上架。",
      },
    ],
    renderBody: () => `
    <p class="lead">想给纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong> 桌面打字猫装上番茄钟、隐私捂眼、WPM 测速、摸耳弹跳或自己写一款 <code>.kuroplugin</code> 社区扩展？本指南严格对照工坊真实源码（<code>plugin-schema.js</code>、<code>plugin-sdk.js</code>、<code>plugin-viewer.js</code>、<code>scripts/validate-plugins.mjs</code> 与 <code>community-plugins/</code> 清单）编写，零猜测完整覆盖 <strong>下载拖放安装 → ${LATEST_VERSION_LABEL} 三端原生插件可视化设置窗口调参 → WebViewer 沙箱检视 → <code>.kuroplugin</code> v1 开发规范与 CLI 校验 PR 投稿</strong>。写代码与办公场景的低占用、番茄钟、密码闭眼与鼠标穿透实战请看 <a href="https://kurocat.cc/desktop-pet-for-coding/">写代码与办公轻量桌面打字猫指南</a>（<a href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding Guide (EN)</a>），玩家向功能选型与三端操作截图请同步查阅 <a href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款 .kuroplugin 插件全览与使用指南</a>（<a href="https://kurocat.cc/en/kurocat-plugin-guide/">English Plugin Guide</a>）、<a href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题</a>、<a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a> 与 <a href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>（<a href="https://kurocat.cc/en/open-source-desktop-pet/">English</a>）。</p>
    <div class="cta-row">
      <a class="cta" href="/plugins/">浏览全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
      <a class="sub" href="/#plugins">进入 WebViewer 4 层舞台实时试玩（${webPreviewPluginCount} 款）</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-for-coding/">主站写代码与办公轻量桌宠指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding (EN)</a>
      <a class="sub" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件全览与使用指南</a>
      <a class="sub" href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/desktop-pet-troubleshooting/">三端故障排查指南</a>
      <a class="sub" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">快捷键与设置速查手册</a>
      <a class="sub" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN)</a>
      <a class="sub" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题指南</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
      <a class="sub" href="https://kurocat.cc/open-source-desktop-pet/">开源纯原生桌宠架构指南</a>
      <a class="sub" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet (EN)</a>
      <a class="sub" href="https://kurocat.cc/security/">权限隔离与隐私安全架构</a>
    </div>
    <section class="detail-section" aria-labelledby="plugin-install-ui-heading">
      <h2 id="plugin-install-ui-heading">1. 玩家速查：安装、启用与 ${LATEST_VERSION_LABEL} 原生「插件设置…」可视化调参</h2>
      <ol class="clean-list">
        <li><strong>安装或升级纯原生桌面端</strong>：前往 <a href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>（${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，零 Electron / 零 Tauri）。</li>
        <li><strong>下载并拖放 <code>.kuroplugin</code> 即刻生效</strong>：在 <a href="/plugins/">官方插件市场</a> 或下方任意一款插件详情页免费下载 <code>&lt;slug&gt;.kuroplugin</code>（免登录，全跨平台通用），直接拖放到桌面运行中的小猫窗口松手即安装启用。三端本地存储目录核验如下：
          <ul>
            <li><strong>macOS</strong>：<code>~/Library/Application Support/KuroCat/plugins/</code>（含 <code>.kuroplugin</code> 与 <code>plugins-state.json</code>，单包 ≤ 512 KB，详见 <a href="/guides/macos-skin-import/">macOS 导入教程</a>）</li>
            <li><strong>Windows 10/11</strong>：<code>%APPDATA%\\KuroCat\\plugins\\</code>（右键/托盘「插件 → 打开插件目录」直达，详见 <a href="/guides/windows-skin-import/">Windows 导入教程</a>）</li>
            <li><strong>Linux / 纯 Wayland / 统信 UOS</strong>：<code>~/.local/share/kurocat/plugins/</code>（<code>$XDG_DATA_HOME/kurocat/plugins</code>，详见 <a href="/guides/linux-skin-import/">Linux 导入教程</a>）</li>
          </ul>
        </li>
        <li><strong>在 ${LATEST_VERSION_LABEL} 原生可视化设置窗口实时调参</strong>：在「设置 → 互动与系统」或右键/托盘 <strong>「插件 🧩」</strong> 菜单顶部点击 <strong>「插件设置…」</strong>，打开三端原生主从分栏界面（macOS AppKit / Windows DPI 适配可滚动 Win32 / Linux GTK3）：支持一键启停、恢复默认、带二次确认的删除插件，并依据 <code>settingsSchema</code> 自动生成开关、数值滑块、下拉选择、颜色选择器与分组控件实时保存热重载（无 schema 的插件自动回退原始配置键安全编辑），彻底告别手改 <code>plugins-state.json</code>。</li>
        <li><strong>装前免下载在线检视与试玩</strong>：进入 <a href="/#plugins">WebViewer 4 层拖拽舞台</a>，点击右上角「展开全部插件」可同时叠装 <strong>${webPreviewPluginCount} 款支持网页预览的插件</strong>并实时调试参数；每款独立详情页也完整公开了该插件声明的最小权限列表、参数项范围与 GitHub 源码直链。</li>
      </ol>
    </section>
    <section class="collection-strip" aria-labelledby="all-11-plugins-heading">
      <h2 id="all-11-plugins-heading">2. 全部 ${plugins.length} 款官方免费 .kuroplugin 插件一览（1-hop 直达详情与下载）</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">当前官方插件市场共收录 <strong>${plugins.length} 款免费开源 <code>.kuroplugin</code> 扩展</strong>（<strong>${webPreviewPluginCount} 款支持网页端 WebViewer 实时交互预览 + ${desktopOnlyPluginCount} 款桌面端专属原生示例</strong>），每款均可在源码目录直接审计 <code>manifest.json</code> 与 <code>plugin.html</code>：</p>
      <div class="grid" style="margin-top:12px;">
        ${plugins
          .map((p) => {
            const pThumb = p.coverUrl || "/assets/og-cover.png";
            return `<article class="card"><img src="${esc(pThumb)}" alt="${esc(p.name)}（${esc(p.slug)}）— KuroCat 官方免费 .kuroplugin 插件预览" loading="lazy" decoding="async" width="240" height="160" /><span class="badge ${p.webPreviewSupported ? "badge-live" : ""}">${p.webPreviewSupported ? "WebViewer 实时试玩" : "仅桌面端示例"}</span><h3 style="font-size:15px;margin:4px 0 6px;"><a href="/plugins/${esc(p.slug)}/" style="text-decoration:none;">${esc(p.name)}（${esc(p.nameEn)}）</a></h3><p>v${esc(p.version)} · ${p.permissions.length} 项权限 · ${p.settingsSchema.length} 项可调参数</p><p class="card-desc">${esc(p.description.slice(0, 62))}${p.description.length > 62 ? "…" : ""}</p><a class="dl" href="/plugins/${esc(p.slug)}/">查看详情与下载 .kuroplugin →</a></article>`;
          })
          .join("\n        ")}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="plugin-spec-heading">
      <h2 id="plugin-spec-heading">3. 开发者规范：.kuroplugin v1 目录结构、manifest.json、权限白名单与 settingsSchema</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">工坊插件市场采用与皮肤广场一致的独立子目录架构（<code>community-plugins/&lt;slug&gt;/</code>，<code>slug</code> 须匹配 <code>/^[a-z0-9][a-z0-9-]{1,48}$/</code> 并与 <code>manifest.id</code> 严格一致），并在网页端与 Node CLI 间共用同一份零依赖校验器 <code>plugin-schema.js</code>：</p>
      <ul class="clean-list">
        <li><strong>目录允许的文件与体积上限</strong>：
          <ul>
            <li><code>manifest.json</code>（<strong>必填</strong>，≤ <code>32 KB</code>）：须含 <code>formatVersion: 1</code>、<code>id</code>、<code>name</code>（≤ 40 字）、<code>nameEn</code>（≤ 60 字符）、语义化 <code>version</code>、<code>author</code>（≤ 40 字）、<code>authorUrl</code>（<code>http(s)://</code> 或空串 <code>""</code>）、<code>category</code>（<code>productivity</code> / <code>fx</code> / <code>visual</code> / <code>privacy</code> / <code>stream</code> 之一）、<code>description</code>（≤ 180 字）、<code>descriptionEn</code>（≤ 220 字符）、<code>tags</code> / <code>tagsEn</code>（1–6 项）、<code>permissions</code>、<code>defaultConfig</code>、<code>settingsSchema</code>、<code>webPreview</code>、<code>entry</code> 与真实日期 <code>createdAt</code>（<code>YYYY-MM-DD</code>）。</li>
            <li><code>plugin.html</code>（支持网页预览时<strong>必填</strong>，≤ <code>256 KB</code>，且 <code>entry</code> 必须为 <code>"plugin.html"</code>）：单文件自包含内联 CSS/JS 浮层入口。</li>
            <li><code>preview.{png,gif,webp,jpg,jpeg}</code>（可选，最多 1 个，≤ <code>5 MB</code>）与 <code>README.md</code>（可选，≤ <code>64 KB</code>）；禁止放入未允许的额外文件。</li>
          </ul>
        </li>
        <li><strong>导出的单文件 <code>.kuroplugin</code> 封装格式</strong>：点击插件详情页下载或使用工坊 <a href="/#plugins">「展开全部插件 → 制作插件包」</a> 工具时，由 <code>packageKuroplugin()</code> 生成标准 UTF-8 JSON 包（包含 <code>format: "kuroplugin"</code>、<code>formatVersion: 1</code>、<code>packageType</code>、规范化 <code>manifest</code>、<code>pluginHtml</code>、<code>files</code> 与 <code>exportedAt</code>），可直接拖入桌面端或提交源码。</li>
        <li><strong>7 项最小权限白名单（宿主绝不分发明文按键或原始键码）</strong>：
          <ul>
            <li><code>events:typing-rhythm</code>（脱敏打字节奏与速度）、<code>events:hover</code>（指针命中部位 <code>head</code> / <code>body</code> / <code>keyboard</code> / <code>mouse</code>）、<code>events:password-state</code>（宿主密码框活跃布尔态）、<code>events:capslock</code>（<code>unknown</code> / <code>on</code> / <code>off</code>）、<code>events:skin-swap</code>（猫咪换肤切换事件）、<code>overlay:render</code>（渲染沙箱浮层；网页预览与 <code>interactiveOverlay: true</code> 必填）、<code>cat:visual-state</code>（请求受控的透明度、隐私姿态、情绪与换肤转场）。</li>
          </ul>
        </li>
        <li><strong>7 项桌面原生能力声明（仅桌面端插件）</strong>：若设置 <code>webPreview.supported: false</code>，须填写中英文原因（<code>reason</code> / <code>reasonEn</code>）并从已知白名单声明 1–10 项 <code>requiredNativeCapabilities</code>：<code>os:active-window-process</code>、<code>os:frontmost-app-bundle-id</code>、<code>desktop:auto-skin-switcher</code>、<code>desktop:always-on-top</code>、<code>desktop:global-shortcut</code>、<code>desktop:system-tray</code>、<code>os:media-session</code>（示例见 <a href="/plugins/app-focus-mood/">app-focus-mood</a>）。</li>
        <li><strong><code>settingsSchema</code> 动态配置规范（最多 24 项，与 <code>defaultConfig</code> 严格一一对应）</strong>：支持 <code>boolean</code>、<code>number</code>（<code>min &lt; max</code>、可选 <code>step</code>、<code>unit</code>、<code>widget: "duration"</code> 及 1–10 项 <code>presets</code>）、<code>select</code>（2–12 项双语 <code>options</code>）与 <code>color</code>（<code>#RGB</code> 自动归一化为 <code>#RRGGBB</code>）；支持 <code>group</code>（<code>"main"</code> / <code>"appearance"</code>）分组与 <code>visibleWhen</code>（<code>equals</code> / <code>in</code>）条件显隐（完整示例见 <a href="/plugins/pomodoro-timer/">pomodoro-timer</a>）。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="plugin-sdk-security-heading">
      <h2 id="plugin-sdk-security-heading">4. KuroPlugin SDK v1.1、网页沙箱 CSP 边界与 Fork + PR 本地校验提交</h2>
      <ul class="clean-list">
        <li><strong><code>KuroPlugin</code> SDK v1.1.0 核心接口（<code>plugin-sdk.js</code>，<code>protocolVersion: 1</code>）</strong>：
          <ul>
            <li>生命周期与同步：<code>KuroPlugin.onInit(cb)</code>（单会话严格仅触发一次，切换中英文不重跑）、<code>onConfigChange(cb)</code>、<code>onStateSync(cb)</code>（接收规范 <code>{ config, runtime, revision, source }</code> 快照）、<code>onLocaleChange(cb)</code>、<code>onResizeAck(cb)</code>。</li>
            <li>事件订阅与交互控制：<code>KuroPlugin.onEvent(name, cb)</code>（支持 <code>typingBeat</code> / <code>mouseHover</code> / <code>passwordFocus</code> / <code>capsLock</code> / <code>skinSwap</code> 或 <code>*</code>）、<code>patchConfig(patch)</code>、<code>sendCommand(cmd, payload)</code>、<code>setCatState(patch)</code>、<code>requestResize({ width, height })</code>、<code>toast(msg)</code> 及只读查询 <code>getConfig()</code> / <code>getRuntime()</code> / <code>getRevision()</code> / <code>getManifest()</code> / <code>getLocale()</code> / <code>hasPermission(perm)</code>。</li>
          </ul>
        </li>
        <li><strong>网页端沙箱隔离与静态安全拦截规则</strong>：
          <ul>
            <li>WebViewer 使用 <code>&lt;iframe sandbox="allow-scripts"&gt;</code>（<strong>严格不授予 <code>allow-same-origin</code></strong>），并在可信壳最先注入严格 CSP（<code>default-src 'none'; base-uri 'none'; form-action 'none'; frame-src 'none'; connect-src 'none'; img-src data:; style-src 'unsafe-inline'; script-src 'unsafe-inline';</code>），自动剥离 <code>&lt;meta http-equiv="refresh"&gt;</code> 与 <code>&lt;base&gt;</code>；密码体验框始终由宿主原生 DOM 渲染，绝不放入插件 iframe。</li>
            <li><code>validatePluginHtmlContent()</code> 静态检查拦截：任意 <code>&lt;script src=...&gt;</code>、外部 <code>&lt;link href&gt;</code> / CSS <code>@import</code> / 远程 ES Module <code>import</code>、<code>fetch</code> / <code>XMLHttpRequest</code> / <code>WebSocket</code> / <code>EventSource</code> / <code>navigator.sendBeacon</code>、<code>eval</code> / <code>new Function</code>、<code>window.top</code> / <code>parent.document</code> / <code>document.cookie</code> / <code>document.domain</code>、<code>&lt;iframe&gt;</code> / <code>&lt;object&gt;</code> / <code>&lt;embed&gt;</code> 与 <code>location.href</code> / <code>window.open</code> 导航弹窗。静态检查为辅助屏障，社区 PR 均须经过人工代码审查。</li>
          </ul>
        </li>
        <li><strong>Fork + Pull Request 投稿与必跑 CLI 校验（零手工修改 <code>index.json</code>）</strong>：
          <ol class="clean-list">
            <li>Fork <a href="https://github.com/chanke17/KuroCat-Workshop" rel="noopener">chanke17/KuroCat-Workshop</a> 并新增独立目录 <code>community-plugins/&lt;你的slug&gt;/</code>（放入 <code>manifest.json</code>、<code>plugin.html</code> 及可选预览图/说明）。</li>
            <li>在仓库根目录运行 <code>node scripts/build-plugin-index.mjs</code> 自动重建 <code>community-plugins/index.json</code>（切勿手改）。</li>
            <li>运行 <code>node scripts/validate-plugins.mjs &amp;&amp; node scripts/build-plugin-index.mjs --check</code> 确认全部校验通过且索引零差异。</li>
            <li>提交 Pull Request，等待 GitHub Actions（<code>Validate Community Plaza PR</code>）自动复检与维护者代码审查，合入 <code>main</code> 后自动发布至官方插件市场与独立详情页（规范原文见 <a href="https://github.com/chanke17/KuroCat-Workshop/tree/main/community-plugins" rel="noopener">GitHub community-plugins 目录</a>）。</li>
          </ol>
        </li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="plugin-guide-en-heading" lang="en">
      <h2 id="plugin-guide-en-heading">English Quick Guide: Install, Configure in v1.10.0, Build &amp; Submit <code>.kuroplugin</code> Add-ons</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Extend native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> (macOS Swift Universal 2.11 MB, Windows Win32 C++17 1.69 MB exe / 853 KB zip, Linux GTK3 .deb 448–513 KB — see <a href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet Architecture Guide (EN)</a>) with <strong>${plugins.length} free official <code>.kuroplugin</code> add-ons</strong> (${webPreviewPluginCount} live web-tryable in our sandboxed WebViewer + ${desktopOnlyPluginCount} desktop-only example) or publish your own via Pull Request.</p>
      <ul class="clean-list">
        <li><strong>Install &amp; Native Visual Settings (${LATEST_VERSION_LABEL})</strong>: Download any <code>.kuroplugin</code> from <a href="/plugins/">KuroCat Plugin Market</a> and drop it onto the running desktop cat window (saved under <code>~/Library/Application Support/KuroCat/plugins/</code> on macOS, <code>%APPDATA%\\KuroCat\\plugins\\</code> on Windows, or <code>~/.local/share/kurocat/plugins/</code> on Linux). Open <em>Plugin Settings…</em> from Settings or the tray <code>Plugins 🧩</code> menu to toggle, reset, delete, and hot-reload <code>settingsSchema</code> controls visually without hand-editing <code>plugins-state.json</code>.</li>
        <li><strong>Privacy &amp; Sandbox Contract</strong>: The host never sends plaintext keystrokes or raw keycodes — only sanitized signals gated by 7 whitelisted permissions (<code>events:typing-rhythm</code>, <code>events:hover</code>, <code>events:password-state</code>, <code>events:capslock</code>, <code>events:skin-swap</code>, <code>overlay:render</code>, <code>cat:visual-state</code>). Web previews run inside <code>&lt;iframe sandbox="allow-scripts"&gt;</code> (no <code>allow-same-origin</code>) with a host-injected strict CSP (<code>default-src 'none'</code>).</li>
        <li><strong>Build &amp; Submit via Fork + PR</strong>: Create <code>community-plugins/&lt;slug&gt;/manifest.json</code> (≤ 32 KB, <code>formatVersion: 1</code>) and <code>plugin.html</code> (≤ 256 KB, using <code>KuroPlugin</code> SDK v1.1.0), or package in-browser via <a href="/#plugins">Workshop Plugin Packager</a>. Before opening a PR, run <code>node scripts/build-plugin-index.mjs</code> followed by <code>node scripts/validate-plugins.mjs &amp;&amp; node scripts/build-plugin-index.mjs --check</code>. Read the <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Keyboard Shortcuts, Tray Menu &amp; Settings Reference (EN)</a>, <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>, <a href="https://kurocat.cc/en/desktop-pet-for-coding/">Lightweight Desktop Pet for Coding &amp; Office Work Guide (EN)</a>, <a href="https://kurocat.cc/en/kurocat-plugin-guide/">KuroCat 11 Free Plugins Guide (EN)</a>, download KuroCat at <a href="https://kurocat.cc/download/">kurocat.cc/download/</a>, or explore <a href="https://kurocat.cc/en/custom-cat-skins/">${skins.length}+ Free Custom Cat Skins (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="plugin-guide-next-heading">
      <h2 id="plugin-guide-next-heading">插件市场、三端导入教程与官方架构文档（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/#plugins">WebViewer 交互式插件试玩舞台 →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-for-coding/">主站写代码与办公轻量桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款 .kuroplugin 插件全览与使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/kurocat-plugin-guide/">KuroCat 11 Free Plugins Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题指南 →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
        <a class="pill" href="https://kurocat.cc/open-source-desktop-pet/">主站开源纯原生桌宠架构指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/open-source-desktop-pet/">Open-Source Desktop Pet Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/security/">零按键采集与沙箱隐私安全 →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings Reference (EN) →</a>
        <a class="pill" href="https://kurocat.cc/faq/">主站常见问题 FAQ →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 皮肤与插件导入教程 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 皮肤与插件导入教程 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 皮肤与插件导入教程 →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">.kurokb 键盘与 ${accessories.length} 款配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭完全指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
      </div>
    </section>`,
  },
  {
    slug: "custom-accessories-and-styling",
    url: "https://workshop.kurocat.cc/guides/custom-accessories-and-styling/",
    title: `140+ 免费 2.5D 桌宠配饰叠戴与桌面猫咪穿搭指南（帽子/眼镜/项圈/耳机/桌饰 + 7 动作试玩）· Custom Cat Accessories & Styling Guide | ${ENTITY_SHORT}`,
    h1: `140+ 免费 2.5D 桌宠配饰叠戴与桌面猫咪穿搭完全指南（${accessories.length} 款社区配饰 + 18 款内置饰品）`,
    metaDesc: `详解 KuroCat（chanke17/KuroCat · kurocat.cc）皮肤工坊 140+ 社区免费 2.5D 随动配饰与 18 款内置饰品的叠戴穿搭技巧：覆盖帽子、贝雷帽、眼镜墨镜、项圈围巾、耳机耳夹与茶室/冰室桌面小道具，支持单套皮肤最多叠戴 8 层贴纸（头顶/面部/颈部/尾尖 4 锚点）、透明 PNG 自动抠图、7+ 动作实时试玩，一键导出 .kurocat 搭配 ${skins.length} 款皮肤与 ${keyboards.length} 款 .kurokb 键盘。`,
    keywords: "桌宠配饰叠戴,猫咪桌宠穿搭,2.5D随动配饰,KuroCat配饰教程,桌面猫咪帽子眼镜项圈耳机,.kurocat配饰导出,custom cat pet accessories,desktop cat styling guide,chanke17/KuroCat,kurocat.cc",
    datePublished: "2026-12-29",
    totalTime: "PT4M",
    howToName: `如何在 KuroCat 皮肤工坊叠戴 140+ 免费 2.5D 配饰、搭配 ${skins.length} 款皮肤与 ${keyboards.length} 款 .kurokb 键盘并导出 .kurocat`,
    howToDesc: "5 步完成选底猫皮肤、跨 4 大骨骼锚点叠戴最多 8 层 2.5D 配饰（帽子/眼镜/项圈/耳机/桌饰道具）、画布拖拽缩放旋转微调、7+ 动作实时试玩验收及导出/拖放导入纯原生 KuroCat v1.10.0。",
    howToSteps: [
      {
        name: `选定底猫皮肤（${skins.length} 款免费社区皮肤或本地传猫照生成）`,
        text: `在 https://workshop.kurocat.cc/skins/ 或 https://workshop.kurocat.cc/collections/ 挑选心仪底猫并点「在工坊二次编辑」，或在 https://workshop.kurocat.cc/ 上传自家猫照本地零上传生成专属毛色皮肤（详参 https://kurocat.cc/typing-cat-skin-maker/ ）。`,
        url: "https://workshop.kurocat.cc/skins/",
      },
      {
        name: `跨 4 大随动骨骼锚点叠戴配饰（18 款内置 + ${accessories.length} 款社区免费配饰，单套最多 8 层）`,
        text: `在工坊配饰面板与 https://workshop.kurocat.cc/accessories/ 饰品广场自由组合头顶（headTop · ${accessoriesByAnchor.headTop.length} 款社区 + 8 款内置：贝雷帽/皇冠/电竞耳机/冰室茶饮道具）、面部（face · ${accessoriesByAnchor.face.length} 款社区 + 4 款内置：圆框眼镜/墨镜/腮红）、颈部（neck · ${accessoriesByAnchor.neck.length} 款社区 + 4 款内置：铃铛项圈/水手领结/花衬衫领/学院围巾）与尾尖（tailTip · ${accessoriesByAnchor.tailTip.length} 款社区 + 2 款内置）贴纸，或上传透明 PNG/WebP/JPG/SVG 自动去纯色底抠图。`,
        url: "https://workshop.kurocat.cc/accessories/",
      },
      {
        name: "在 2.5D 画布直接微调偏移、缩放、旋转角与前后叠层顺序",
        text: "为每层贴纸微调 offsetX / offsetY 位置、scale 缩放倍率与 rotation 倾角，确保帽子贴合耳距、墨镜对准双瞳、项圈贴紧脖颈曲线；单张贴纸须 ≤ 1 MB 且 ≤ 1024×1024 px，单套皮肤最多叠戴 8 个贴纸且整包 ≤ 2 MB。",
        url: "https://workshop.kurocat.cc/",
      },
      {
        name: "进入 7+ 动作实时试玩舞台检验动态随动与穿帮",
        text: "在工坊实时舞台与广场详情弹窗依次切换自由互动、打字、生气、晕倒、拎起、撸猫、团球睡、踩键与数位板动作，检查猛甩鼠标晕倒、抬头眨眼与摇尾时每一层配饰的随动跟随是否自然无遮挡。",
        url: "https://workshop.kurocat.cc/#accessories",
      },
      {
        name: `导出单文件 .kurocat 并搭配 ${keyboards.length} 款 .kurokb 键盘拖入 KuroCat ${LATEST_VERSION_LABEL}`,
        text: `点击导出保存内嵌全部配饰的单文件 .kurocat（无需散落图片），与 https://workshop.kurocat.cc/keyboards/ 的 .kurokb 机械键盘配色一并拖放到运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）小猫窗口松手即启用，并支持三端顶头切猫随时切换多套穿搭。`,
        url: "https://kurocat.cc/download/",
      },
    ],
    faqs: [
      {
        q: "一套 .kurocat 桌面小猫皮肤最多可以同时叠戴几个 2.5D 配饰？文件大小有限制吗？",
        a: "按 KuroCat 唯一规范源（spec.js），单套 .kurocat 皮肤最多可同时叠戴 8 个 2.5D 随动贴纸（decorations 数组上限 8 项），覆盖头顶（headTop）、面部（face）、颈部（neck）与尾尖（tailTip）4 大骨骼锚点；每张贴纸须为 PNG 格式且 ≤ 1 MB、宽高 ≤ 1024×1024 px，导出后的整包 .kurocat 文件须 ≤ 2 MB。",
      },
      {
        q: "给小猫戴好帽子、眼镜、项圈和耳机并导出 .kurocat 后，传给朋友或换电脑会丢贴纸吗？",
        a: "完全不会丢失。导出 .kurocat 时，你在工坊佩戴的所有内置饰品、社区配饰与自定义上传贴纸都会以 Base64 PNG 与锚点坐标（anchor / offsetX / offsetY / scale / rotation）完整内嵌进单个 .kurocat 文件中，跨 macOS、Windows 与 Linux / 统信 UOS 拖入即可 100% 还原整套穿搭。",
      },
      {
        q: "工坊里内置了哪些配饰？和社区 140 款配饰可以混搭叠戴吗？",
        a: `可以无缝混搭。工坊内置 18 款手工矢量 2× 配饰（小金皇冠、画家贝雷帽、小绅士礼帽、草莓蝴蝶结、电竞耳机、幸运小发芽、樱花小发卡、小天使光环、酷酷墨镜、金丝圆眼镜、害羞粉腮红、呆萌创可贴、红项圈金铃铛、暖冬小红围巾、绅士红领结、打工人小领带、尾尖蝴蝶结与尾尖小星星），加上社区饰品广场 ${accessories.length} 款免费配饰（头顶 ${accessoriesByAnchor.headTop.length} / 面部 ${accessoriesByAnchor.face.length} / 颈部 ${accessoriesByAnchor.neck.length} / 尾尖 ${accessoriesByAnchor.tailTip.length}），还支持上传自定义 PNG / WebP / JPG / SVG（带自动去纯色底抠图）。`,
      },
      {
        q: "怎么在导出前测试配饰在打字、拎起或撸猫时会不会错位？",
        a: "直接在 https://workshop.kurocat.cc/ 实时互动预览舞台敲键盘、甩鼠标、轻抚猫头或按住拎起拖拽，也可以在社区皮肤广场打开任意皮肤的 7+ 动作试玩弹窗切换自由互动、打字、生气、晕倒、拎起、撸猫、团球睡、踩键与数位板动作，实时核对头顶/面部/颈部/尾尖 4 锚点的随动贴合度。",
      },
      {
        q: "如何为同一只自家猫保存多套不同穿搭（如居家睡衣风、电竞耳机风、直播氛围风）快速切换？",
        a: `只需基于同一份猫咪底色皮肤分别叠戴不同配饰并导出多份 .kurocat（如 mycat-cafe.kurocat、mycat-cyber.kurocat），一并拖入 KuroCat ${LATEST_VERSION_LABEL} 桌面端（https://kurocat.cc/download/ ）后，即可用「三端顶头一键切猫」或「批量管理皮肤」秒切造型，还能搭配换肤交班小剧场插件（https://workshop.kurocat.cc/plugins/skin-swap-theater/ ）自动演出换装台词。`,
      },
    ],
    renderBody: () => {
      const showcaseSlugs = [
        "taro-piped-cream-beret",
        "retro-round-sunglasses",
        "aloha-shirt-collar",
        "danheng-earclip",
        "cha-chaan-teng-pineapple-ice",
        "grapefruit-wheel-tail",
        "pixel-shades",
        "sea-salt-sailor-collar",
      ];
      const showcaseAccs = showcaseSlugs
        .map((slug) => accessories.find((a) => a.slug === slug))
        .filter(Boolean);
      const showcaseCardsHtml = showcaseAccs
        .map((a) => {
          const anchorLabel = ANCHOR_LABELS[a.anchor] || "2.5D 配饰";
          return `<article class="card" style="text-align:center;"><img src="/community-accessories/${esc(a.slug)}/accessory.png" alt="${esc(a.name)}（作者：${esc(a.author)}）— KuroCat 免费 ${esc(anchorLabel)} 2.5D 随动贴纸配饰预览" loading="lazy" decoding="async" width="120" height="120" style="width:108px;height:108px;background:#fbf8f3;padding:8px;" /><span class="badge">${esc(anchorLabel)}</span><h3 style="font-size:15px;margin:4px 0;"><a href="/accessories/#acc-${esc(a.slug)}" style="text-decoration:none;">${esc(a.name)}</a></h3><p>作者：${esc(a.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/accessories/#acc-${esc(a.slug)}">在配饰目录查看 →</a></p></article>`;
        })
        .join("\n        ");

      return `
    <p class="lead">给纯原生桌面打字猫换上专属造型，不只是换毛色：在 <strong>${ENTITY_TITLE_ZH}</strong>，你可以把 <strong>${accessories.length} 款免费社区 2.5D 随动配饰 + 18 款内置手工矢量饰品</strong>（涵盖帽子、贝雷帽、圆框眼镜与像素墨镜、铃铛项圈与水手领结、电竞耳机与耳夹、冰室菠萝冰与茶点道具）自由叠戴到 <strong>${skins.length} 款社区皮肤</strong> 或自家猫照皮肤上，搭配 <strong>${keyboards.length} 款 <code>.kurokb</code> 机械键盘配色</strong> 与 <strong>7+ 动作实时试玩</strong>，一键导出单文件 <code>.kurocat</code> 拖入 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong>（${LATEST_VERSION_SIZES}）三端即刻生效。</p>
    <div class="cta-row">
      <a class="cta" href="/#accessories">进入饰品广场一键佩戴试玩 →</a>
      <a class="sub" href="/accessories/">浏览全部 ${accessories.length} 款 2.5D 配饰目录</a>
      <a class="sub" href="/skins/">挑选 ${skins.length} 款免费 .kurocat 皮肤</a>
      <a class="sub" href="/guides/popular-cat-skins/">32 款热门桌宠皮肤精选指南</a>
      <a class="sub" href="/collections/">按 ${skinCollections.length} 大猫咪品种合集选底猫</a>
      <a class="sub" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 机械键盘</a>
      <a class="sub" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作与投稿指南</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作自家猫皮肤指南</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    <section class="detail-section" aria-labelledby="styling-anchors-heading">
      <h2 id="styling-anchors-heading">1. 4 大骨骼随动锚点与 8 层叠戴硬规格（对照 <code>spec.js</code> &amp; <code>decorations.js</code>）</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">工坊配饰全部绑定在 2.5D 骨骼锚点上，会随小猫抬头、眨眼、高速拍键、拎起拖拽与摇尾实时联动。每套 <code>.kurocat</code> 皮肤最多叠戴 <strong>8 个 <code>decorations</code> 贴纸</strong>（单张 PNG ≤ <code>1 MB</code> 且 ≤ <code>1024×1024 px</code>，整包 <code>.kurocat</code> ≤ <code>2 MB</code>）：</p>
      <ul class="clean-list">
        <li><strong>头顶锚点（<code>headTop</code> · 社区 ${accessoriesByAnchor.headTop.length} 款 + 内置 8 款）</strong>：涵盖帽子、贝雷帽、皇冠、蝴蝶结、电竞耳机、耳夹与茶室/冰室迷你道具——例如内置「小金皇冠」「画家贝雷帽」「小绅士礼帽」「电竞耳机」「小天使光环」，以及社区人气「<a href="/accessories/#acc-taro-piped-cream-beret">奶油裱花贝雷帽</a>」「<a href="/accessories/#acc-sakura-beret">粉色贝雷帽</a>」「<a href="/accessories/#acc-danheng-earclip">丹恒耳夹</a>」「<a href="/accessories/#acc-cha-chaan-teng-pineapple-ice">冰室菠萝冰</a>」「<a href="/accessories/#acc-neon-ice-house-sign">霓虹冰室灯牌</a>」。</li>
        <li><strong>面部锚点（<code>face</code> · 社区 ${accessoriesByAnchor.face.length} 款 + 内置 4 款）</strong>：紧贴 3D 球面头部转头视线——包含内置「酷酷墨镜」「金丝圆眼镜」「害羞粉腮红」「呆萌创可贴」，以及社区「<a href="/accessories/#acc-retro-round-sunglasses">复古圆框墨镜</a>」「<a href="/accessories/#acc-pixel-shades">8-bit 像素大佬墨镜</a>」「<a href="/accessories/#acc-conan-glasses">圆框眼镜</a>」「<a href="/accessories/#acc-matcha-dust-blush">抹茶粉扫痕腮红</a>」。</li>
        <li><strong>颈部锚点（<code>neck</code> · 社区 ${accessoriesByAnchor.neck.length} 款 + 内置 4 款）</strong>：自适应胖瘦体型滑块——包含内置「红项圈金铃铛」「暖冬小红围巾」「绅士红领结」「打工人小领带」，以及社区「<a href="/accessories/#acc-aloha-shirt-collar">港风花衬衫领</a>」「<a href="/accessories/#acc-sea-salt-sailor-collar">海盐水手领结</a>」「<a href="/accessories/#acc-matcha-collar">抹茶奶油小领结</a>」「<a href="/accessories/#acc-gryffindor-scarf">格兰芬多配色围巾</a>」。</li>
        <li><strong>尾尖锚点（<code>tailTip</code> · 社区 ${accessoriesByAnchor.tailTip.length} 款 + 内置 2 款）</strong>：跟随物理摇尾曲线自然摆动——包含内置「尾尖蝴蝶结」「尾尖小星星」，以及社区「<a href="/accessories/#acc-grapefruit-wheel-tail">西柚片尾结</a>」「<a href="/accessories/#acc-furoshiki-tail-knot">茶袱纱尾尖结</a>」「<a href="/accessories/#acc-angel-bell">天使小铃</a>」。</li>
        <li><strong>自定义透明贴纸上传（零 PS 抠图）</strong>：除现成 158 款免费饰品（140 社区 + 18 内置）外，还支持直接上传本地 <strong>PNG / WebP / JPG / SVG</strong>，内置一键自动去纯色底抠图，并在画布实时调节 <code>offsetX</code> / <code>offsetY</code> / <code>scale</code> / <code>rotation</code> 与图层先后顺序。</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="styling-showcase-heading">
      <h2 id="styling-showcase-heading">2. 人气社区 2.5D 配饰精选（覆盖 4 大锚点 · 1-hop 直达试戴）</h2>
      <div class="grid" style="margin-top:12px;">
        ${showcaseCardsHtml}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="styling-recipes-heading">
      <h2 id="styling-recipes-heading">3. 四套开箱即抄的「皮肤 + 多层配饰 + .kurokb 键盘」完整穿搭公式</h2>
      <ul class="clean-list">
        <li><strong>电竞赛博直播风（暗色桌面 / OBS 推流首选）</strong>：<a href="/skins/black-colorful-cyber-cat/">黑色炫彩小猫</a>（或 <a href="/collections/black-tuxedo/">小黑猫与奶牛猫合集</a>）+ 头顶内置「电竞耳机」+ 面部「<a href="/accessories/#acc-pixel-shades">8-bit 像素大佬墨镜</a>」+ 键盘 <a href="/keyboards/#kb-cyber-vapor">赛博电青 65%</a>（开 4 模式 RGB 跑马灯）+ <a href="/plugins/typing-combo-fx/">连击特效 WPM</a>；OBS 透明叠加步进见 <a href="/guides/obs-stream-overlay/">OBS 直播桌宠教程</a>。</li>
        <li><strong>甜品茶室治愈风（浅色桌面 / 码字学习首选）</strong>：<a href="/skins/taro-patisserie-window/">香芋甜品橱窗猫</a> 或 <a href="/collections/siamese-ragdoll/">暹罗布偶合集</a> + 头顶「<a href="/accessories/#acc-taro-piped-cream-beret">奶油裱花贝雷帽</a>」+ 颈部「<a href="/accessories/#acc-matcha-collar">抹茶奶油小领结</a>」+ 尾尖「<a href="/accessories/#acc-furoshiki-tail-knot">茶袱纱尾尖结</a>」+ 键盘 <a href="/keyboards/#kb-matcha-boba-tea-mat">抹茶啵啵茶席</a> 或 <a href="/keyboards/#kb-sakura-milk">樱花奶盖 65%</a>。</li>
        <li><strong>港风冰室复古风（个性桌面道具混搭）</strong>：<a href="/skins/mango-pomelo-parlor/">杨枝甘露冰室猫</a> 或 <a href="/collections/orange-calico/">橘猫三花合集</a> + 头顶「<a href="/accessories/#acc-cha-chaan-teng-pineapple-ice">冰室菠萝冰</a>」+ 叠加「<a href="/accessories/#acc-neon-ice-house-sign">霓虹冰室灯牌</a>」+ 面部「<a href="/accessories/#acc-retro-round-sunglasses">复古圆框墨镜</a>」+ 颈部「<a href="/accessories/#acc-aloha-shirt-collar">港风花衬衫领</a>」+ 尾尖「<a href="/accessories/#acc-grapefruit-wheel-tail">西柚片尾结</a>」+ 键盘 <a href="/keyboards/#kb-mango-pomelo-ice-bar">杨枝甘露冰饮台</a>。</li>
        <li><strong>经典学院打工人风（自家猫照专属改造）</strong>：先用 <a href="/guides/photo-to-cat-skin/">本地传猫照生成皮肤</a>（或选 <a href="/skins/classic-default-tabby/">经典默认狸花猫</a> / <a href="/collections/tabby-lihua/">狸花美短合集</a>），叠戴内置「金丝圆眼镜」+「打工人小领带」（或社区「<a href="/accessories/#acc-sea-salt-sailor-collar">海盐水手领结</a>」/ 学院围巾）+ 键盘 <a href="/keyboards/#kb-douni-retro">小豆泥复古灰键</a> + <a href="/plugins/pomodoro-timer/">番茄专注钟插件</a>。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="styling-tryout-export-heading">
      <h2 id="styling-tryout-export-heading">4. 7+ 动作实时试玩验收、单文件 <code>.kurocat</code> 导出与多端拖拽导入</h2>
      <ol class="clean-list">
        <li><strong>叠层秩序与构图原则</strong>：建议每套造型精选 <strong>2–4 件配饰</strong>（上限 8 件），头顶与面部各 1 件、颈部 1 件、尾尖 1 件最不易遮挡猫耳与眼部表情；若同时戴帽子与眼镜，先放帽子再叠眼镜并在画布轻调缩放避免重叠。</li>
        <li><strong>7+ 动作实时试玩零穿帮验收</strong>：在工坊交互舞台或广场试玩弹窗逐一触发 <strong>自由互动、打字、生气、晕倒、拎起、撸猫、团球睡、踩键、数位板</strong> 动作，确认狂甩鼠标晕倒与拎起拖拽时所有配饰平滑随动。</li>
        <li><strong>单文件 <code>.kurocat</code> 无损导出与跨端导入</strong>：点击导出将毛色、花纹、像素图层与全部 2.5D 配饰打包为单个 <code>.kurocat</code> 文件（≤ 2 MB），直接拖放到 <a href="https://kurocat.cc/download/">KuroCat ${LATEST_VERSION_LABEL}</a> 桌面小猫窗口松手即启用（跨平台目录与排障详见 <a href="/guides/macos-skin-import/">macOS</a> / <a href="/guides/windows-skin-import/">Windows</a> / <a href="/guides/linux-skin-import/">Linux 导入教程</a>）。</li>
        <li><strong>一键多造型切换与插件联动</strong>：为同一只猫咪导出多套穿搭（如白天办公装 / 夜间直播装）一并拖入桌面端，配合 <strong>${LATEST_VERSION_LABEL} 顶头切猫</strong>、<strong>批量管理皮肤</strong> 与 <a href="/plugins/skin-swap-theater/">换肤交班小剧场插件</a> 秒变桌面衣橱；全套插件用法见 <a href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件使用指南</a>（<a href="https://kurocat.cc/en/kurocat-plugin-guide/">English</a>）。</li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="styling-en-summary-heading" lang="en">
      <h2 id="styling-en-summary-heading">English Quick Guide: Layering 140+ Free 2.5D Cat Accessories &amp; Full Desk Styling</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Style your native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> typing cat (macOS Swift 2.11 MB / Windows Win32 1.69 MB / Linux GTK3 448–513 KB) by combining <strong>${accessories.length} free community 2.5D accessories + 18 built-in vector accessories</strong> (hats, berets, glasses, pixel shades, collars, scarves, headphones, and cafe/ice-bar desk props) with <strong>${skins.length} free <code>.kurocat</code> skins</strong> and <strong>${keyboards.length} <code>.kurokb</code> 65% mechanical keyboard themes</strong>.</p>
      <ul class="clean-list">
        <li><strong>4 Skeletal Anchors &amp; 8-Layer Cap</strong>: Equip up to <strong>8 stickers per <code>.kurocat</code> skin</strong> across <code>headTop</code> (${accessoriesByAnchor.headTop.length} community + 8 built-in), <code>face</code> (${accessoriesByAnchor.face.length} + 4), <code>neck</code> (${accessoriesByAnchor.neck.length} + 4), and <code>tailTip</code> (${accessoriesByAnchor.tailTip.length} + 2), or upload custom PNG/WebP/JPG/SVG stickers (auto solid-background cutout; each PNG ≤ 1 MB &amp; ≤ 1024×1024 px; total bundle ≤ 2 MB).</li>
        <li><strong>Live Multi-Pose Tryout &amp; Single-File Export</strong>: Drag, scale, and rotate every sticker directly on the 2.5D canvas, verify motion tracking across 7+ live actions (typing, anger, dizzy, drag, petting, sleeping, hind-foot &amp; tablet), then export a self-contained <code>.kurocat</code> file and drop it onto KuroCat on macOS, Windows, or Linux.</li>
        <li><strong>Explore More</strong>: Browse <a href="/accessories/">all ${accessories.length} accessories</a>, <a href="/collections/">${skinCollections.length} breed collections</a>, <a href="/keyboards/">${keyboards.length} keyboard themes</a>, the <a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a>, <a href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>, and the <a href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="styling-next-heading">
      <h2 id="styling-next-heading">直达配饰、皮肤合集、键盘与官方指南（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/accessories/">全部 ${accessories.length} 款 2.5D 配饰目录 →</a>
        <a class="pill" href="/#accessories">进入饰品广场在线试戴 →</a>
        <a class="pill" href="/collections/">查看 ${skinCollections.length} 大猫咪品种合集 →</a>
        <a class="pill" href="/guides/popular-cat-skins/">32 款热门桌宠皮肤精选与搭配指南 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘主题 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作自家猫皮肤指南 →</a>
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程 →</a>
        <a class="pill" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN) →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">.kurokb 键盘配色与 RGB 搭配指南 →</a>
        <a class="pill" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作与投稿指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="https://kurocat.cc/kurocat-plugin-guide/">主站 11 款插件全览与使用指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/kurocat-plugin-guide/">11 Free Plugins Guide (EN) →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 导入教程 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 导入教程 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 导入教程 →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
      </div>
    </section>`;
    },
  },
  {
    slug: "custom-keyboard-skins",
    url: "https://workshop.kurocat.cc/guides/custom-keyboard-skins/",
    title: `.kurokb 自定义机械键盘皮肤规范、三端路径与投稿指南（65% 键帽配色 + RGB 流光）· Custom .kurokb Keyboard Skins Guide | ${ENTITY_SHORT}`,
    h1: `.kurokb 自定义机械键盘皮肤规范、8 色键帽配色、三端目录与 PR 投稿完全指南（${keyboards.length} 款免费主题）`,
    metaDesc: `严格对照 KuroCat-Workshop 源码核验 .kurokb v1 65% 机械键盘与鼠标配色规范（formatVersion: 1、8 项十六进制色值 + darkText 字符深浅）、4 模式 RGB 跑马灯流光与按键高亮、macOS/Windows/Linux 真实持久化目录、WGM 全息蓝光键盘等 ${keyboards.length} 款实测热门案例，以及静态 WebP 封面生成与零冲突 Fork + PR 投稿流程。`,
    keywords: ".kurokb格式规范,自定义机械键盘皮肤,桌面打字猫键盘配色,65%机械键盘主题,KuroCat键盘皮肤制作,RGB跑马灯键盘桌宠,wgm-holo-keyboard,custom kurokb keyboard skins,bongo cat keyboard theme json,chanke17/KuroCat,kurocat.cc",
    datePublished: "2026-12-31",
    totalTime: "PT5M",
    howToName: `如何设计、导入并投稿 KuroCat（chanke17/KuroCat · kurocat.cc）自定义 .kurokb 65% 机械键盘皮肤`,
    howToDesc: "5 步完成 .kurokb v1 8 色键帽与鼠标调色板定制、深/浅字符对比度与 4 模式 RGB 流光搭配、macOS/Windows/Linux 拖放导入或原生目录定位，以及本地校验静态 WebP 封面与社区 PR 投稿。",
    howToSteps: [
      {
        name: "在工坊键盘定制器或 JSON 中定义 .kurokb v1 的 8 项色值与 darkText",
        text: `访问 https://workshop.kurocat.cc/#keyboards 在线调色，或按 scripts/validate-community.mjs 规范创建 formatVersion: 1 的 keyboard.json，完整配置 base、deck、key、keyBorder、accent、mouseBody、mouseBorder、wheel 8 个 #RRGGBB/#RRGGBBAA 色值与布尔值 darkText（浅色键帽设 true、深色键帽设 false）。`,
        url: "https://workshop.kurocat.cc/#keyboards",
      },
      {
        name: "参考 65% 布局重点键（ESC / Enter）与 4 模式 RGB 跑马灯流光验收对比度",
        text: "KuroCat 65% 机械键盘采用 5 行 × 15 键宽布局，其中 ESC 与回车键（↵）渲染为 accent 强调色并默认配深色字符；敲键发光会叠加当前瞳色光晕，桌面端支持 4 模式 RGB 跑马灯流光、显示键盘字符与多键/尾巴打字开关（详参 https://kurocat.cc/gamepad-and-keyboard-pet/ ）。",
        url: "https://kurocat.cc/gamepad-and-keyboard-pet/",
      },
      {
        name: `拖放到 KuroCat ${LATEST_VERSION_LABEL} 桌面小猫窗口或放入三端真实 keyboards 目录`,
        text: `从 https://workshop.kurocat.cc/keyboards/ 下载任意 .kurokb（或导出自制配色）直接拖放到运行中的 chanke17/KuroCat ${LATEST_VERSION_LABEL} 桌面小猫窗口松手即启用；持久化路径分别为 macOS ~/Library/Application Support/KuroCat/keyboards/、Windows %APPDATA%\\KuroCat\\keyboards\\、Linux ~/.config/kurocat/keyboards/。`,
        url: "https://kurocat.cc/download/",
      },
      {
        name: "按独立目录规范组织 community-keyboards/<slug>/ 并运行本地校验脚本",
        text: "新建目录 community-keyboards/<slug>/（slug 为 2–49 位小写字母/数字/连字符），放入 keyboard.json（≤ 128 KB）与 meta.json（title/author/description/tags/createdAt），切勿修改 community-keyboards/index.json；本地运行 node scripts/validate-community.mjs 确认零报错。",
        url: "https://github.com/chanke17/KuroCat-Workshop",
      },
      {
        name: "生成 480×220 静态 WebP 封面或提交 Fork + PR / 无代码 Issue 表单上架",
        text: "运行 node scripts/generate-static-covers.mjs 可自动通过 KuroRenderer.drawKeyboardCardPreview 增量生成 assets/covers/keyboards/<slug>.webp（480×220 零画布静态封面），或直接提交 Fork + PR / GitHub Issue 表单（submit-keyboard.yml）及使用 npx -y kurocat-mcp 的 generate_keyboard_theme 一键创作安装。",
        url: "https://workshop.kurocat.cc/keyboards/",
      },
    ],
    faqs: [
      {
        q: ".kurokb 键盘皮肤文件的完整 JSON Schema 有哪些必填字段与体积限制？",
        a: "按工坊唯一校验脚本 scripts/validate-community.mjs 与 mcp/server.mjs 核验：文件须为 UTF-8 JSON，包含 formatVersion: 1（严格等于整数 1）、可选 name 与 author，以及 colors 对象内的 8 项 #RRGGBB 或 #RRGGBBAA 色值（base 底座、deck 面板、key 常规键帽、keyBorder 键帽描边、accent 强调键 ESC/Enter、mouseBody 鼠标机身、mouseBorder 鼠标轮廓、wheel 鼠标滚轮）和布尔值 darkText（默认 true 为深色字符，false 为浅色字符）。社区投稿单文件须 ≤ 128 KB，Linux 桌面端单文件导入上限为 256 KB。",
      },
      {
        q: "darkText 该设为 true 还是 false？ESC 和回车键（accent）的字符颜色怎么渲染？",
        a: "对照 renderer.js 真实渲染逻辑：浅色键帽主题（如樱花奶盖、抹茶拿铁、复古掌机 DMG）应设 darkText: true，常规键帽使用深色字符 rgba(36,36,41,0.78)；深色或高饱和键帽主题（如 WGM 全息蓝光键盘、赛博电青 65%、黑金极客 65）应设 darkText: false，常规键帽使用浅色字符 rgba(224,230,235,0.82)。注意 ESC 与 Enter（accent 强调键）始终渲染深色字符，因此 accent 推荐选用明亮且高明度的强调色以保证字符清晰。",
      },
      {
        q: "macOS、Windows 10/11 和 Linux / 纯 Wayland 下导入的 .kurokb 键盘皮肤分别保存在哪个目录？",
        a: "三端使用完全同一份 .kurokb 文件，持久化目录按源码核验如下：1) macOS 为 ~/Library/Application Support/KuroCat/keyboards/（支持单次批量拖放最多 16 个文件）；2) Windows 10/11 为 %APPDATA%\\KuroCat\\keyboards\\（同时兼容 *.kurokb 与 *.json，管理员模式下由 WM_DROPFILES + ChangeWindowMessageFilterEx 放行拖放，替换新版 .exe 不丢失）；3) Linux / 纯 Wayland / 统信 UOS / 银河麒麟为 $XDG_CONFIG_HOME/kurocat/keyboards/（默认 ~/.config/kurocat/keyboards/，Wayland 合成器限制拖放时可用右键文件选择器导入）。",
      },
      {
        q: "自定义 .kurokb 键盘配色会影响 4 模式 RGB 跑马灯流光、敲键发光或手柄联动吗？",
        a: "完全兼容且叠加更出彩。桌面端内置的 4 模式 RGB 跑马灯流光会在 .kurokb 键帽基底上叠加平滑 HSV 流光扫过，按下真实机械键盘按键时会叠戴对应瞳色发光并触发下压位移，同时支持显示键盘字符开关、多键/尾巴打字开关及 Xbox / PlayStation / Switch 手柄实时摇杆按键联动；完整光效与手柄实操见 https://kurocat.cc/gamepad-and-keyboard-pet/ 。",
      },
      {
        q: "向社区键盘广场投稿 .kurokb 时，需要手工修改 community-keyboards/index.json 或自己做 WebP 封面吗？",
        a: "严禁手工修改 community-keyboards/index.json（PR 合并到 main 后由 CI 自动重建索引）。创作者只需新建 community-keyboards/<slug>/ 目录并放入 keyboard.json 与 meta.json，运行 node scripts/validate-community.mjs 通过即可提交 PR（也可以在仓库本地运行 node scripts/generate-static-covers.mjs 增量生成 480×220 的 assets/covers/keyboards/<slug>.webp 静态封面）；不熟悉 Git 的创作者还可直接填写 GitHub submit-keyboard.yml 无代码 Issue 表单，或在工坊使用内置「打包投稿」工具。",
      },
      {
        q: "能不能用 AI 通过 MCP 工具直接生成并安装 .kurokb 机械键盘皮肤？",
        a: "可以。在 Claude Desktop、Cursor、Windsurf 或 Antigravity 等 MCP 客户端运行官方零依赖 npx -y kurocat-mcp，调用 generate_keyboard_theme（传入配色灵感或色板并设置 install: true）即可按相同规范生成、校验并直接写入本机 macOS / Windows / Linux 的 keyboards/ 目录，也可以调用 install_community_asset 一键安装社区全部 46 款免费键盘主题。",
      },
    ],
    renderBody: () => {
      const showcaseKbSlugs = [
        "wgm-holo-keyboard",
        "cyber-vapor",
        "black-gold-geek-65",
        "sakura-milk",
        "matcha-latte",
        "douni-retro",
        "gameboy-retro",
        "mango-pomelo-ice-bar",
      ];
      const showcaseKbs = showcaseKbSlugs
        .map((slug) => keyboards.find((k) => k.slug === slug))
        .filter(Boolean);
      const showcaseKbCardsHtml = showcaseKbs
        .map((k) => {
          const kbThumb = k.coverUrl || "/assets/og-cover.png";
          return `<article class="card"><img src="${esc(kbThumb)}" alt="${esc(k.name)}（作者：${esc(k.author)}）— KuroCat 免费 .kurokb 65% 机械键盘皮肤静态 WebP 预览" loading="lazy" decoding="async" width="240" height="110" /><span class="badge">${k.slug === "wgm-holo-keyboard" ? "最新人气 · 全息暗色" : (k.tags[0] || ".kurokb v1")}</span><h3 style="font-size:15px;margin:4px 0 6px;"><a href="/keyboards/#kb-${esc(k.slug)}" style="text-decoration:none;">${esc(k.name)}</a></h3><p>作者：${esc(k.author)}</p><p class="card-desc">${esc(k.description.slice(0, 56))}${k.description.length > 56 ? "…" : ""}</p><p style="margin:6px 0 0;"><a class="dl" href="/community-keyboards/${esc(k.slug)}/keyboard.json" download="${esc(k.slug)}.kurokb">下载 ${esc(k.slug)}.kurokb →</a></p></article>`;
        })
        .join("\n        ");

      return `
    <p class="lead">想给纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong> 桌面打字猫打造一套专属的 <strong>65% 机械键盘 + 鼠标皮肤（<code>.kurokb</code>）</strong>，或者把自己调好的键帽配色投稿到社区键盘广场？本教程严格对照工坊真实源码（<code>scripts/validate-community.mjs</code>、<code>renderer.js</code>、<code>scripts/generate-static-covers.mjs</code> 与 <code>mcp/server.mjs</code>）编写，零猜测拆解 <strong><code>.kurokb</code> v1 JSON Schema、8 色键帽与深浅字符对比度、4 模式 RGB 跑马灯流光、macOS / Windows / Linux 真实导入目录</strong> 以及 <strong>静态 WebP 封面 + 零冲突 Fork + PR 投稿流程</strong>。手柄摇杆同步、显示键盘字符、多键/尾巴打字与 RGB 光效实机演示请同步查阅主站 <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">手柄与机械键盘桌面打字猫指南</a>（<a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Mechanical Keyboard Pet Guide (EN)</a>）。</p>
    <div class="cta-row">
      <a class="cta" href="/keyboards/">浏览全部 ${keyboards.length} 款免费 .kurokb 键盘皮肤 →</a>
      <a class="sub" href="/#keyboards">进入工坊交互式键盘定制与广场</a>
      <a class="sub" href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘打字猫指南</a>
      <a class="sub" href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet (EN)</a>
      <a class="sub" href="/guides/keyboards-and-accessories/">键盘与 140+ 配饰搭配指南</a>
      <a class="sub" href="/guides/submit-community-skin/">社区皮肤 / 配饰 / 键盘投稿总指南</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴穿搭指南</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    <section class="detail-section" aria-labelledby="kurokb-schema-heading">
      <h2 id="kurokb-schema-heading">1. 源码核验：<code>.kurokb</code> v1 完整 JSON Schema 与 8 色键帽调色板</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">工坊键盘广场的 <code>keyboard.json</code> 与桌面端直接拖拽导入的 <code>.kurokb</code> 采用完全一致的 UTF-8 JSON 格式（社区 PR 单文件 ≤ <code>128 KB</code>，Linux 桌面端单文件导入上限 <code>256 KB</code>），严格要求 <code>formatVersion: 1</code> 与 <code>colors</code> 对象内 8 项 <code>#RRGGBB</code>（或 <code>#RRGGBBAA</code>）十六进制色值：</p>
      <ul class="clean-list">
        <li><strong>键盘壳体与定位板</strong>：<code>base</code>（外框底座色）、<code>deck</code>（键帽底层定位板背景色）——建议 <code>base</code> 比 <code>deck</code> 略深 10%–20% 拉出立体边框层次。</li>
        <li><strong>键帽主体与描边</strong>：<code>key</code>（常规字母/数字/功能键帽填充色）、<code>keyBorder</code>（键帽边框与键缝色）——浅色主题可用微暖/微冷低饱和描边，全息/赛博主题可用高光亮色描边（如 <code>wgm-holo-keyboard</code> 的 <code>#D6FAFF</code>）。</li>
        <li><strong>强调主键与字符深浅</strong>：<code>accent</code>（65% 布局中 <strong>ESC</strong> 与 <strong>回车键 ↵</strong> 的强调键帽色）、<code>darkText</code>（布尔值：<code>true</code> 渲染深色字符 <code>rgba(36,36,41,0.78)</code> 适合浅色键帽，<code>false</code> 渲染浅色字符 <code>rgba(224,230,235,0.82)</code> 适合深色键帽；按 <code>renderer.js</code> 渲染规则，<code>accent</code> 强调键始终配深色字符，建议保持足够明度）。</li>
        <li><strong>配套鼠标三色</strong>：<code>mouseBody</code>（鼠标外壳主色）、<code>mouseBorder</code>（鼠标轮廓描边）、<code>wheel</code>（滚轮高亮色）——可与键盘同色呼应，或像 <code>wgm-holo-keyboard</code> 一样用「钢铁侠红金鼠标 + 全息蓝光键盘」撞色呼应 <a href="/skins/wgm/">WGM 猫咪皮肤</a>。</li>
        <li><strong>65% 键位结构与 3 套内置基准色板</strong>：KuroCat 机械键盘采用 <strong>5 行 × 15 键宽 65% 紧凑配列</strong>，内置 <code>classicMilk</code>（经典奶白 + 琥珀金强调）、<code>midnightHacker</code>（暗夜极客 + 荧光绿强调）与 <code>retroCream</code>（复古奶咖 + 陶土橙强调）三套基准模板；按下按键时会在键帽表面叠加当前瞳色发光（<code>glow × 0.55</code>）与按压位移，叠加桌面端 <strong>4 模式 RGB 跑马灯流光</strong> 时暗色低饱和键帽对比度尤为突出（详见 <a href="https://kurocat.cc/gamepad-and-keyboard-pet/">手柄与机械键盘打字猫指南</a>）。</li>
      </ul>
      <p style="margin:12px 0 6px;font-size:13.5px;color:#524a44;"><strong>实机有效示例（来自社区最新热门 <code>community-keyboards/wgm-holo-keyboard/keyboard.json</code>）：</strong></p>
      <pre style="margin:0;padding:14px 16px;background:#fbf8f3;border:1px solid #e7dfd5;border-radius:12px;overflow-x:auto;font-size:12.5px;line-height:1.55;color:#2b2623;"><code>{
  "formatVersion": 1,
  "name": "WGM",
  "author": "WGM",
  "colors": {
    "base": "#062A52",
    "deck": "#124C82",
    "key": "#1E9BFF",
    "keyBorder": "#D6FAFF",
    "accent": "#7FE8FF",
    "mouseBody": "#D02018",
    "mouseBorder": "#4A0706",
    "wheel": "#EDBD52",
    "darkText": false
  }
}</code></pre>
    </section>
    <section class="collection-strip" aria-labelledby="kurokb-live-examples-heading">
      <h2 id="kurokb-live-examples-heading">2. 社区 ${keyboards.length} 款现成 .kurokb 热门案例精选（含 WGM 全息蓝光键盘 · 静态 WebP 封面直下）</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">以下 8 套热门配色均来自真实社区目录，支持直接下载 <code>.kurokb</code> 拖入桌面端，也可作为二次调色参考模板（其中 <strong>WGM 全息蓝光键盘</strong> 与 <a href="/skins/wgm/">钢铁侠·贾维斯（wgm）</a> 同系列配套）：</p>
      <div class="grid" style="margin-top:12px;">
        ${showcaseKbCardsHtml}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="kurokb-os-paths-heading">
      <h2 id="kurokb-os-paths-heading">3. macOS / Windows 10/11 / Linux 真实导入目录与拖拽方式（源码核验）</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">同一份 <code>.kurokb</code> 文件在 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong> 三端纯原生桌面端（${LATEST_VERSION_SIZES}）100% 通用，且与 <code>.kurocat</code> 猫咪本体皮肤完全解耦、互不覆盖：</p>
      <ul class="clean-list">
        <li><strong>macOS（Apple Silicon / Intel）</strong>：持久化目录为 <code>~/Library/Application Support/KuroCat/keyboards/</code>（按内容哈希保存为 <code>&lt;hash&gt;.kurokb</code>）。支持直接把 <code>.kurokb</code> 拖放到桌面小猫窗口（单次最多批量拖放 16 个资源文件），或在右键菜单导入；权限与升级保权见 <a href="/guides/macos-skin-import/">macOS 导入教程</a> 与 <a href="https://kurocat.cc/macos-guide/">macOS 使用指南</a>。</li>
        <li><strong>Windows 10 / 11</strong>：持久化目录为 <code>%APPDATA%\\KuroCat\\keyboards\\</code>（通常即 <code>C:\\Users\\&lt;用户名&gt;\\AppData\\Roaming\\KuroCat\\keyboards\\</code>，同时兼容 <code>*.kurokb</code> 与含 <code>colors</code> 的 <code>*.json</code>）。资源管理器直接拖放到小猫窗口即生效；以管理员身份适配网游/高权限终端时由 <code>WM_DROPFILES</code> + <code>ChangeWindowMessageFilterEx</code> 放行跨权限拖放，未来覆盖升级新版 <code>.exe</code> 完整保留收藏（详见 <a href="/guides/windows-skin-import/">Windows 导入教程</a>）。</li>
        <li><strong>Linux / 纯 Wayland / 统信 UOS / 银河麒麟</strong>：持久化目录遵循 Freedesktop XDG 规范，为 <code>$XDG_CONFIG_HOME/kurocat/keyboards/</code>（默认 <code>~/.config/kurocat/keyboards/</code>）。支持直接拖放，若个别 Wayland 合成器或沙箱文件管理器限制拖放，可右键桌面小猫打开统一文件选择器多选导入 <code>.kurokb</code>（详见 <a href="/guides/linux-skin-import/">Linux / Wayland 导入教程</a>）。</li>
        <li><strong>写代码与直播搭配建议</strong>：暗色 IDE 编码推荐 <code>wgm-holo-keyboard</code> / <code>cyber-vapor</code> / <code>black-gold-geek-65</code> 配 <a href="/plugins/pomodoro-timer/">番茄专注钟</a>、<a href="/plugins/paw-cover-privacy/">密码捂眼</a> 与 <a href="/plugins/typing-combo-fx/">连击特效 WPM</a>（编码低占用实操见 <a href="https://kurocat.cc/desktop-pet-for-coding/">写代码与办公轻量桌宠指南</a>）；OBS 直播推流搭配透明捕获与一键游戏模式见 <a href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程</a>。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="kurokb-pr-workflow-heading">
      <h2 id="kurokb-pr-workflow-heading">4. 静态 WebP 封面、Fork + PR 投稿规范与零代码 / MCP 创作入口</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">所有社区键盘采用零冲突独立子目录结构，合并到 <code>main</code> 后自动同步上架 <code>workshop.kurocat.cc/keyboards/</code> 与交互式广场：</p>
      <ol class="clean-list">
        <li><strong>新建独立目录 <code>community-keyboards/&lt;slug&gt;/</code></strong>：<code>slug</code> 须匹配 <code>/^[a-z0-9][a-z0-9-]{1,48}$/</code>（2–49 位小写字母、数字和连字符），目录内仅允许放入：
          <ul>
            <li><code>keyboard.json</code>（<strong>必填</strong>，≤ <code>128 KB</code>，<code>formatVersion: 1</code> + 8 个十六进制色值 + <code>darkText</code>）。</li>
            <li><code>meta.json</code>（<strong>必填</strong>，含 <code>title</code> ≤ 40 字、<code>author</code> ≤ 40 字、可选 <code>authorUrl</code>、<code>description</code> ≤ 180 字、1–6 个 <code>tags</code> 每项 ≤ 16 字、<code>createdAt</code> 为 <code>YYYY-MM-DD</code>）。</li>
            <li><code>preview.{png,webp,gif,jpg,jpeg}</code>（可选，最多 1 个，≤ <code>5 MB</code>；不提供也没关系，工坊会自动生成高清晰渲染静态 WebP 封面）。</li>
          </ul>
        </li>
        <li><strong>严禁手工修改 <code>community-keyboards/index.json</code></strong>：PR 合并后由 GitHub Actions 自动重建广场索引，避免多人并发 PR 冲突。</li>
        <li><strong>本地跑通校验与 480×220 静态 WebP 封面生成</strong>：提交 PR 前运行 <code>node scripts/validate-community.mjs</code> 确认零报错；仓库同时提供零依赖静态封面生成脚本 <code>node scripts/generate-static-covers.mjs</code>，会调用与工坊一致的 <code>KuroRenderer.drawKeyboardCardPreview</code> 增量输出 <code>assets/covers/keyboards/&lt;slug&gt;.webp</code>（<code>480×220</code> 静态 WebP），确保 <code>/keyboards/</code> 与 <code>#keyboards</code> 广场零网格 Canvas 开销、秒开渲染。</li>
        <li><strong>不会用 Git 也能投稿（3 种零门槛方式）</strong>：
          <ul>
            <li>在工坊 <a href="/#keyboards">键盘广场 → 打包投稿</a> 在线调色并一键导出 <code>keyboard.json</code> 与 <code>meta.json</code>。</li>
            <li>直接填写无代码 <a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-keyboard.yml" rel="noopener">投稿键盘 GitHub Issue 表单</a>。</li>
            <li>在支持 MCP 的 AI 客户端运行 <code>npx -y kurocat-mcp</code>，通过 <code>generate_keyboard_theme</code> 用自然语言生成并校验 <code>.kurokb</code>，支持直接安装到本地目录。</li>
          </ul>
        </li>
      </ol>
    </section>
    <section class="detail-section" aria-labelledby="kurokb-en-summary-heading" lang="en">
      <h2 id="kurokb-en-summary-heading">English Quick Guide: Custom <code>.kurokb</code> v1 Schema, OS Paths, Static WebP Covers &amp; PR Workflow</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Design, install, or submit custom 65% mechanical keyboard &amp; mouse themes (<code>.kurokb</code>) for native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> (macOS Swift 2.11 MB / Windows Win32 1.69 MB / Linux GTK3 448–513 KB). Explore all <strong>${keyboards.length} free community packs</strong> on <a href="/keyboards/">/keyboards/</a> or read the main-site <a href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Mechanical Keyboard Desktop Typing Cat Guide (EN)</a>.</p>
      <ul class="clean-list">
        <li><strong>Verified <code>.kurokb</code> v1 Schema</strong>: UTF-8 JSON (≤ 128 KB for community PRs) with <code>formatVersion: 1</code>, optional <code>name</code> &amp; <code>author</code>, and a <code>colors</code> object containing 8 hex colors (<code>#RRGGBB</code>/<code>#RRGGBBAA</code>: <code>base</code>, <code>deck</code>, <code>key</code>, <code>keyBorder</code>, <code>accent</code> for ESC/Enter, <code>mouseBody</code>, <code>mouseBorder</code>, <code>wheel</code>) plus boolean <code>darkText</code> (<code>true</code> for light keycaps, <code>false</code> for dark/holographic packs like <code>wgm-holo-keyboard</code>). Pairs seamlessly with 4-mode RGB marquee lighting and live keycap legends.</li>
        <li><strong>Cross-Platform Import Directories</strong>: Drop any <code>.kurokb</code> straight onto the running cat window — persisted in <code>~/Library/Application Support/KuroCat/keyboards/</code> (macOS), <code>%APPDATA%\\KuroCat\\keyboards\\</code> (Windows 10/11), or <code>~/.config/kurocat/keyboards/</code> (Linux / Pure Wayland / UOS / Kylin).</li>
        <li><strong>PR &amp; Static Cover Pipeline</strong>: Create <code>community-keyboards/&lt;slug&gt;/</code> with <code>keyboard.json</code> + <code>meta.json</code> (never hand-edit <code>community-keyboards/index.json</code>), validate with <code>node scripts/validate-community.mjs</code>, and generate crisp <code>480×220</code> WebP covers via <code>node scripts/generate-static-covers.mjs</code> — or generate themes directly via <code>npx -y kurocat-mcp</code> (<code>generate_keyboard_theme</code>). Also see <a href="https://kurocat.cc/en/desktop-pet-for-coding/">Lightweight Desktop Pet for Coding (EN)</a> and <a href="https://kurocat.cc/en/custom-cat-skins/">${skins.length}+ Free Custom Cat Skins (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="kurokb-next-heading">
      <h2 id="kurokb-next-heading">直达键盘广场、配饰搭配、三端导入与主站专题（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款免费 .kurokb 键盘皮肤 →</a>
        <a class="pill" href="/#keyboards">进入工坊交互式键盘定制与广场 →</a>
        <a class="pill" href="https://kurocat.cc/gamepad-and-keyboard-pet/">主站手柄与机械键盘桌面打字猫指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/gamepad-and-keyboard-pet/">Gamepad &amp; Keyboard Pet Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-for-coding/">主站写代码与办公轻量桌宠指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-for-coding/">Desktop Pet for Coding (EN) →</a>
        <a class="pill" href="/skins/wgm/">同系列人气皮肤：钢铁侠·贾维斯（wgm） →</a>
        <a class="pill" href="/guides/keyboards-and-accessories/">.kurokb 键盘与 ${accessories.length} 款配饰搭配指南 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭完全指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 导入皮肤与键盘教程 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 导入皮肤与键盘教程 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 导入皮肤与键盘教程 →</a>
        <a class="pill" href="/skins/">浏览全部 ${skins.length} 款免费猫咪皮肤 →</a>
        <a class="pill" href="/plugins/">探索 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="/guides/popular-cat-skins/">热门桌宠皮肤精选与搭配指南 →</a>
        <a class="pill" href="/guides/submit-community-skin/">社区皮肤 / 配饰 / 键盘投稿总指南 →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
      </div>
    </section>`;
    },
  },
  {
    slug: "popular-cat-skins",
    url: "https://workshop.kurocat.cc/guides/popular-cat-skins/",
    title: `热门桌面打字猫皮肤精选与键盘配饰搭配指南（32 款免费 .kurocat 皮肤推荐）· Popular Custom Desktop Cat Skins Guide | ${ENTITY_SHORT}`,
    h1: `热门桌面打字猫皮肤精选与键盘配饰搭配指南（${skins.length} 款免费 .kurocat 实测推荐）`,
    metaDesc: `从 KuroCat（chanke17/KuroCat · kurocat.cc）官方皮肤工坊全部 ${skins.length} 款免费 .kurocat 社区皮肤中，按狸花虎斑、橘猫三花玳瑁、暹罗布偶喜马拉雅、英短渐层、机甲赛博黑猫、极简仙女白猫与甜品茶室/人气特绘 7 大主题精选 32 款实测真猫皮肤，搭配 12 款 .kurokb 机械键盘与 2.5D 随动配饰，附静态 WebP 预览、一键直下与 KuroCat ${LATEST_VERSION_LABEL} 三端拖放说明。`,
    keywords: "热门桌宠皮肤推荐,免费桌面打字猫皮肤,KuroCat皮肤精选,狸花猫桌宠皮肤,三花橘猫桌宠皮肤,布偶暹罗桌宠皮肤,英短银渐层桌宠皮肤,赛博黑猫机甲皮肤,popular custom desktop cat skins,free kurocat skins hub,chanke17/KuroCat,kurocat.cc",
    datePublished: "2027-01-01",
    itemListName: `KuroCat（chanke17/KuroCat · kurocat.cc）32 款热门免费 .kurocat 桌面打字猫皮肤精选`,
    itemListElements: [
      "classic-default-tabby",
      "gray-tabby-red-collar",
      "lihua-brown-tabby",
      "mackerel-tabby",
      "soft-calico",
      "chubby-orange",
      "sanse-calico",
      "phoebe-tortie",
      "seal-ragdoll",
      "himalayan-cat",
      "blue-point-siamese-miea",
      "mm-snowshoe",
      "british-blue",
      "british-silver-shaded",
      "evil-silver-british-shorthair-yy",
      "british-golden-shaded-dingdang",
      "wgm",
      "black-colorful-cyber-cat",
      "royal-tuxedo",
      "white-gloves-black-cat",
      "leon-cat-minimal",
      "heterochromia-white-rose",
      "bridal-white-gown",
      "angel-cloud-light",
      "xiao-douni",
      "dazed-cat",
      "mango-pomelo-parlor",
      "matcha-boba-teahouse",
      "taro-patisserie-window",
      "sweet-potato-cat",
      "cat-rohan",
      "midnight-galaxy",
    ]
      .map((slug) => skins.find((s) => s.slug === slug))
      .filter(Boolean)
      .map((s, idx) => ({
        "@type": "ListItem",
        position: idx + 1,
        name: `${s.name}（作者：${s.author}）· KuroCat 免费 .kurocat 桌面打字猫皮肤`,
        url: `https://workshop.kurocat.cc/skins/${s.slug}/`,
      })),
    faqs: [
      {
        q: `这 32 款热门桌宠皮肤精选都是免费的吗？可以在 macOS / Windows / Linux 上通用吗？`,
        a: `全部 100% 免费、免登录直下。本页精选自 KuroCat（chanke17/KuroCat · 唯一官网 https://kurocat.cc/ ）官方皮肤工坊全部 ${skins.length} 款真实社区 .kurocat 皮肤，同一份 .kurocat 文件跨 macOS（Apple Silicon / Intel 2.11 MB）、Windows 10/11（单文件 1.69 MB / zip 853 KB）与 Linux / 纯 Wayland / 统信 UOS / 银河麒麟（.deb 448–513 KB）纯原生 KuroCat ${LATEST_VERSION_LABEL} 通用，拖放到桌面小猫窗口松手即刻生效。`,
      },
      {
        q: "新手第一次挑皮肤，哪些经典品种最百搭、最容易配键盘和配饰？",
        a: "偏好日常暖系码字首选「经典默认狸花猫」「灰棕虎斑·红项圈」「软萌三花猫」与「胖橘白 · 曲线分区」，搭配「小豆泥复古灰键」或「杨枝甘露冰饮台」清爽耐看；暗色 IDE 或直播场景首选「钢铁侠·贾维斯（wgm）」「黑色炫彩小猫」或「皇家墨镜奶牛猫」，搭配「WGM 全息蓝光键盘」或「赛博电青 65%」并开启 4 模式 RGB 跑马灯流光最出片；治愈浅色桌面推荐「海双布偶猫」「喜马拉雅猫」「圆脸英短蓝猫」「芋泥法式烘焙橱窗」与「云端天使」。",
      },
      {
        q: "下载的 .kurocat 皮肤可以继续叠戴 140 款 2.5D 配饰或改毛色瞳色吗？",
        a: "完全可以。进入任意一款皮肤详情页点击「在工坊二次编辑」，即可在浏览器本地修改毛色、瞳色、贝塞尔花纹与 12 部位像素图层，还能跨头顶/面部/颈部/尾尖 4 大锚点最多叠戴 8 层免费 2.5D 配饰（内置 18 款 + 社区 140 款）并实时试玩 7+ 动作后导出单文件 .kurocat；详参 https://workshop.kurocat.cc/guides/custom-accessories-and-styling/ 。",
      },
      {
        q: "想把自家真猫也做成同样的桌面打字猫皮肤怎么办？照片会上传服务器吗？",
        a: "绝不上传原图。打开 https://workshop.kurocat.cc/ 使用「传猫照生成」功能（或阅读 https://workshop.kurocat.cc/guides/photo-to-cat-skin/ 与 https://kurocat.cc/typing-cat-skin-maker/ ），所有环境偏色估计、抗阴影 CIE Lab 色彩聚类与贝塞尔轮廓拟合均 100% 在本地浏览器 Canvas 内离线完成，导出的 .kurocat 直接拖入 KuroCat 桌面端即可使用。",
      },
      {
        q: "为什么页面推荐的皮肤与键盘全部使用静态 WebP 预览，下载后会有动态效果吗？",
        a: "会。工坊静态目录与本精选指南使用 assets/covers/ 下的静态 WebP 封面缩略图（皮肤 450×400、键盘 480×220），确保网页零网格 Canvas 开销、秒开省流；而你下载的 .kurocat 与 .kurokb 文件拖入 KuroCat 桌面端（或在 #plaza 交互试玩弹窗中）仍拥有完整实时拍键、转头视线追踪、物理摇尾、撸猫与 4 模式 RGB 跑马灯动态效果。",
      },
      {
        q: "拖入皮肤后没有反应、权限异常或想看完整皮肤目录怎么排查？",
        a: "首先确认桌面端已从 https://kurocat.cc/download/ 升级至 KuroCat v1.10.0（v2 像素图层皮肤需 1.6.0+），并检查 .kurocat 单文件 ≤ 2 MB；如遇 macOS 输入监控、Windows SmartScreen/UIPI 拖放、Linux 纯 Wayland evdev/uaccess 或 OBS 透明异常，请查阅主站三端故障排查指南 https://kurocat.cc/desktop-pet-troubleshooting/ （English: https://kurocat.cc/en/desktop-pet-troubleshooting/ ），浏览全部皮肤请前往 https://workshop.kurocat.cc/skins/ 与 https://workshop.kurocat.cc/collections/ 。",
      },
    ],
    renderBody: () => {
      const themes = [
        {
          id: "theme-tabby-lihua",
          heading: "1. 经典狸花与虎斑（Tabby & Classic Lihua · 日常耐看首选）",
          desc: `复刻初代经典的暖燕麦棕虎斑与高人气中华田园猫，配合 <a href="/collections/tabby-lihua/">狸花猫合集</a> 与圆框眼镜/水手领结，百搭一切办公与写代码桌面。`,
          skinSlugs: ["classic-default-tabby", "gray-tabby-red-collar", "lihua-brown-tabby", "mackerel-tabby"],
          kbSlugs: ["douni-retro"],
          accLinks: [
            { slug: "conan-glasses", label: "圆框眼镜" },
            { slug: "sea-salt-sailor-collar", label: "海盐水手领结" },
            { slug: "gryffindor-scarf", label: "格兰芬多配色围巾" },
          ],
          pluginTip: `<a href="/plugins/pomodoro-timer/">番茄专注钟</a> + <a href="/plugins/paw-cover-privacy/">密码捂眼隐私守护</a>`,
        },
        {
          id: "theme-orange-calico",
          heading: "2. 橘猫、三花与玳瑁（Orange, Calico & Tortie · 温暖元气系）",
          desc: `暖橘、三花不对称花斑与个性玳瑁，来自 <a href="/collections/orange-calico/">橘猫三花玳瑁合集</a>，搭配复古冰室或暖橙键盘让桌面活力拉满。`,
          skinSlugs: ["soft-calico", "chubby-orange", "sanse-calico", "phoebe-tortie"],
          kbSlugs: ["mango-pomelo-ice-bar"],
          accLinks: [
            { slug: "cha-chaan-teng-pineapple-ice", label: "冰室菠萝冰" },
            { slug: "aloha-shirt-collar", label: "港风花衬衫领" },
            { slug: "grapefruit-wheel-tail", label: "西柚片尾结" },
          ],
          pluginTip: `<a href="/plugins/ear-boing-pet/">摸耳弹跳</a> + <a href="/plugins/skin-swap-theater/">换肤交班小剧场</a>`,
        },
        {
          id: "theme-siamese-ragdoll",
          heading: "3. 暹罗、布偶与喜马拉雅重点色（Siamese, Ragdoll & Himalayan · 仙气蓝瞳）",
          desc: `海豹八字脸布偶、蓬松喜马拉雅猫与蓝重点暹罗，来自 <a href="/collections/siamese-ragdoll/">暹罗布偶重点色合集</a>，配低饱和薰衣草或樱花奶盖键盘尤为温柔。`,
          skinSlugs: ["seal-ragdoll", "himalayan-cat", "blue-point-siamese-miea", "mm-snowshoe"],
          kbSlugs: ["lavender-sky-milk", "sakura-milk"],
          accLinks: [
            { slug: "sakura-beret", label: "粉色贝雷帽" },
            { slug: "strawberry-choker", label: "草莓颈链" },
            { slug: "nuomituan-bow", label: "糯米团的蝴蝶结" },
          ],
          pluginTip: `<a href="/plugins/music-beat-pulse/">音乐律动</a> + <a href="/plugins/hover-transparent/">悬停半透明躲避</a>`,
        },
        {
          id: "theme-british-cozy",
          heading: "4. 英短蓝猫与银/金渐层（British Shorthair & Cozy Shaded · 圆脸萌系）",
          desc: `腮帮饱满的英短蓝猫、银渐层与金渐层小胖猫，来自 <a href="/collections/british-shorthair/">英短渐层合集</a>，搭配抹茶茶席键盘久看护眼。`,
          skinSlugs: ["british-blue", "british-silver-shaded", "evil-silver-british-shorthair-yy", "british-golden-shaded-dingdang"],
          kbSlugs: ["matcha-boba-tea-mat"],
          accLinks: [
            { slug: "matcha-collar", label: "抹茶奶油小领结" },
            { slug: "matcha-dust-blush", label: "抹茶粉扫痕腮红" },
            { slug: "furoshiki-tail-knot", label: "茶袱纱尾尖结" },
          ],
          pluginTip: `<a href="/plugins/edge-peek-hide/">贴边探头</a> + <a href="/plugins/caps-lock-indicator/">大小写锁定徽章</a>`,
        },
        {
          id: "theme-mecha-cyber",
          heading: "5. 机甲、赛博与黑猫酷飒（Mecha, Cyberpunk & Black Cat · 暗色桌面/直播）",
          desc: `最新人气「钢铁侠·贾维斯（wgm）」领衔，叠加炫彩赛博黑猫与燕尾服奶牛猫，来自 <a href="/collections/black-tuxedo/">小黑猫与奶牛猫合集</a>，配合暗色全息键盘与 4 模式 RGB 跑马灯流光堪称 OBS 暗色直播间绝配。`,
          skinSlugs: ["wgm", "black-colorful-cyber-cat", "royal-tuxedo", "white-gloves-black-cat"],
          kbSlugs: ["wgm-holo-keyboard", "cyber-vapor", "black-gold-geek-65"],
          accLinks: [
            { slug: "pixel-shades", label: "8-bit 像素大佬墨镜" },
            { slug: "danheng-earclip", label: "丹恒耳夹" },
            { slug: "neon-ice-house-sign", label: "霓虹冰室灯牌" },
          ],
          pluginTip: `<a href="/plugins/typing-combo-fx/">连击特效与 WPM 测速</a> + <a href="/plugins/voice-mouth-sync/">说话张嘴</a>`,
        },
        {
          id: "theme-minimal-white",
          heading: "6. 极简、异瞳白猫与浅色仙女系（Minimalist, White & Fairy · 纯净桌搭）",
          desc: `简约线条与纯净白毛异瞳造型，来自 <a href="/collections/white-fairy/">白猫异瞳仙女猫合集</a>，搭配极简白或花嫁白纱 65% 键盘轻松融入极简工作台。`,
          skinSlugs: ["leon-cat-minimal", "heterochromia-white-rose", "bridal-white-gown", "angel-cloud-light"],
          kbSlugs: ["minimal-white", "bridal-ivory-65"],
          accLinks: [
            { slug: "angel-bell", label: "天使小铃" },
            { slug: "retro-round-sunglasses", label: "复古圆框墨镜" },
            { slug: "taro-piped-cream-beret", label: "奶油裱花贝雷帽" },
          ],
          pluginTip: `<a href="/plugins/hover-transparent/">悬停半透明躲避</a> + <a href="/plugins/pomodoro-timer/">番茄专注钟</a>`,
        },
        {
          id: "theme-cozy-special",
          heading: "7. 甜品茶室、彩蛋限定与高人气特绘（Café, Easter Egg & Special Art）",
          desc: `涵盖彩蛋限定小豆泥、专属渲染艾露猫、港式冰室与甜品橱窗系列及红薯猫/猫猫rohan/午夜星河等热门创意二创，更多作品请前往 <a href="/collections/collab-creative/">游戏动漫与创意二创合集</a>。`,
          skinSlugs: ["xiao-douni", "dazed-cat", "mango-pomelo-parlor", "matcha-boba-teahouse", "taro-patisserie-window", "sweet-potato-cat", "cat-rohan", "midnight-galaxy"],
          kbSlugs: ["taro-gingham-bakery", "midnight-galaxy"],
          accLinks: [
            { slug: "taro-piped-cream-beret", label: "奶油裱花贝雷帽" },
            { slug: "cha-chaan-teng-pineapple-ice", label: "冰室菠萝冰" },
            { slug: "furoshiki-tail-knot", label: "茶袱纱尾尖结" },
          ],
          pluginTip: `<a href="/plugins/skin-swap-theater/">换肤交班小剧场</a> + <a href="/plugins/music-beat-pulse/">音乐律动</a>`,
        },
      ];

      const renderThemeSection = (t) => {
        const skinCardsHtml = t.skinSlugs
          .map((slug) => skins.find((s) => s.slug === slug))
          .filter(Boolean)
          .map((s) => {
            const thumb = `/assets/covers/skins/${s.slug}.webp`;
            return `<article class="card" style="text-align:center;"><img src="${esc(thumb)}" alt="${esc(s.name)}（作者：${esc(s.author)}）— KuroCat 免费 .kurocat 热门桌面打字猫皮肤静态 WebP 预览" loading="lazy" decoding="async" width="180" height="160" /><h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)}</p><p class="card-desc">${esc(s.description.slice(0, 48))}${s.description.length > 48 ? "…" : ""}</p><a class="dl" href="/skins/${esc(s.slug)}/">查看详情与下载 .kurocat →</a></article>`;
          })
          .join("\n        ");

        const kbCardsHtml = t.kbSlugs
          .map((slug) => keyboards.find((k) => k.slug === slug))
          .filter(Boolean)
          .map((k) => {
            const thumb = `/assets/covers/keyboards/${k.slug}.webp`;
            return `<article class="card"><img src="${esc(thumb)}" alt="${esc(k.name)}（作者：${esc(k.author)}）— 配套 KuroCat .kurokb 65% 机械键盘皮肤静态 WebP 预览" loading="lazy" decoding="async" width="240" height="110" /><span class="badge">推荐 .kurokb 键盘</span><h3 style="font-size:15px;margin:4px 0 6px;"><a href="/keyboards/#kb-${esc(k.slug)}" style="text-decoration:none;">${esc(k.name)}</a></h3><p>作者：${esc(k.author)}</p><p style="margin:6px 0 0;"><a class="dl" href="/community-keyboards/${esc(k.slug)}/keyboard.json" download="${esc(k.slug)}.kurokb">下载 ${esc(k.slug)}.kurokb →</a></p></article>`;
          })
          .join("\n        ");

        const accHtml = t.accLinks
          .map((a) => `<a class="pill" href="/accessories/#acc-${esc(a.slug)}">配饰：${esc(a.label)}</a>`)
          .join(" ");

        return `<section class="collection-strip" aria-labelledby="${esc(t.id)}">
      <h2 id="${esc(t.id)}">${esc(t.heading)}</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">${t.desc}</p>
      <div class="grid" style="margin-top:12px;">
        ${skinCardsHtml}
      </div>
      <div class="grid" style="margin-top:12px;">
        ${kbCardsHtml}
      </div>
      <div class="pill-row" style="margin-top:12px;">
        ${accHtml}
      </div>
      <p style="margin:6px 0 0;font-size:13.5px;color:#524a44;">推荐联动插件：${t.pluginTip}（全部支持在 KuroCat ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口实时调参）</p>
    </section>`;
      };

      return `
    <p class="lead">不知道从工坊 <strong>${skins.length} 款免费 <code>.kurocat</code> 皮肤</strong> 里先下哪一只？本精选指南由 <strong>${ENTITY_TITLE_ZH}</strong>（${esc(ENTITY_TITLE_EN)}）按 <strong>狸花虎斑、橘猫三花玳瑁、暹罗布偶喜马拉雅、英短渐层、机甲赛博黑猫、极简仙女白猫与甜品茶室/人气特绘</strong> 7 大主题严选 <strong>32 款实测真猫皮肤</strong>，全部配齐同色系 <strong><code>.kurokb</code> 65% 机械键盘</strong>、<strong>2.5D 随动配饰</strong>与 <strong><code>.kuroplugin</code> 插件组合</strong>（全部缩略图采用 <code>assets/covers/</code> 静态 WebP，零网格 Canvas 秒开；下载拖入纯原生 <strong>chanke17/KuroCat ${LATEST_VERSION_LABEL}</strong> 即可完整开动）。中文皮肤换装教程见 <a href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题</a>，英文玩家指南见 <a href="https://kurocat.cc/en/custom-cat-skins/">146+ Free Custom Cat Skins (EN)</a>。</p>
    <div class="cta-row">
      <a class="cta" href="/skins/">浏览全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
      <a class="sub" href="/collections/">查看 ${skinCollections.length} 大猫咪品种合集</a>
      <a class="sub" href="/keyboards/">搭配 ${keyboards.length} 款 .kurokb 机械键盘</a>
      <a class="sub" href="/accessories/">试戴 ${accessories.length} 款 2.5D 配饰</a>
      <a class="sub" href="/guides/custom-accessories-and-styling/">140+ 配饰叠戴与穿搭指南</a>
      <a class="sub" href="/guides/photo-to-cat-skin/">传猫照制作自家猫皮肤指南</a>
      <a class="sub" href="/guides/submit-community-skin/">投稿社区皮肤（Issue / Fork + PR）</a>
      <a class="sub" href="https://kurocat.cc/en/custom-cat-skins/">Custom Cat Skins Guide (EN)</a>
      <a class="sub" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL}</a>
    </div>
    ${themes.map(renderThemeSection).join("\n    ")}
    <section class="detail-section" aria-labelledby="popular-en-summary-heading" lang="en">
      <h2 id="popular-en-summary-heading">English Quick Guide: Curated Popular Free <code>.kurocat</code> Desktop Cat Skins &amp; Setups</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Browse <strong>32 verified, free, login-free <code>.kurocat</code> skins</strong> hand-picked from the <strong>${skins.length}-skin KuroCat Workshop catalog</strong> for native <strong>KuroCat ${LATEST_VERSION_LABEL}</strong> (macOS Swift Universal 2.11 MB, Windows Win32 C++17 1.69 MB exe / 853 KB zip, Linux GTK3 .deb 448–513 KB — zero Electron/Tauri).</p>
      <ul class="clean-list">
        <li><strong>7 Curated Themes</strong>: Classic Tabby &amp; Lihua (<code>classic-default-tabby</code>, <code>gray-tabby-red-collar</code>), Calico &amp; Orange (<code>soft-calico</code>, <code>chubby-orange</code>), Siamese/Ragdoll/Himalayan (<code>seal-ragdoll</code>, <code>himalayan-cat</code>), Cozy British Shorthair (<code>british-blue</code>, <code>british-silver-shaded</code>), Mecha &amp; Cyberpunk (<code>wgm</code> paired with <code>wgm-holo-keyboard</code>, <code>black-colorful-cyber-cat</code>), Minimalist White &amp; Fairy (<code>leon-cat-minimal</code>, <code>bridal-white-gown</code>), plus signature community &amp; café favorites (<code>xiao-douni</code>, <code>dazed-cat</code>, <code>sweet-potato-cat</code>, <code>taro-patisserie-window</code>).</li>
        <li><strong>Lightweight Static WebP Previews</strong>: Every thumbnail on this page loads a static WebP cover under <code>assets/covers/</code> with zero grid canvases for instant browsing; once dropped onto KuroCat ${LATEST_VERSION_LABEL}, each skin animates smoothly with typing sync, cursor gaze tracking, petting, and 4-mode RGB keyboard marquee lighting.</li>
        <li><strong>Official Links</strong>: Read the <a href="https://kurocat.cc/en/custom-cat-skins/">146+ Free Custom Cat Skins Guide (EN)</a>, download KuroCat at <a href="https://kurocat.cc/download/">kurocat.cc/download/</a>, turn your own cat photo into a skin locally via <a href="/guides/photo-to-cat-skin/">Photo-to-Cat-Skin</a>, or troubleshoot macOS/Windows/Linux setup via the <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Desktop Pet Troubleshooting Guide (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="popular-next-heading">
      <h2 id="popular-next-heading">直达完整皮肤库、配饰穿搭、键盘定制与主站文档（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费 .kurocat 皮肤 →</a>
        <a class="pill" href="/collections/">全部 ${skinCollections.length} 大猫咪品种与风格合集 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 机械键盘 →</a>
        <a class="pill" href="/accessories/">全部 ${accessories.length} 款 2.5D 随动配饰 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤制作与投稿指南 →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">传猫照本地制作皮肤指南（零上传） →</a>
        <a class="pill" href="/guides/submit-community-skin/">投稿社区皮肤 / 配饰 / 键盘指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方 .kuroplugin 插件 →</a>
        <a class="pill" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/custom-cat-skins/">146+ Free Custom Cat Skins (EN) →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
      </div>
    </section>`;
    },
  },
  {
    slug: "submit-community-skin",
    url: "https://workshop.kurocat.cc/guides/submit-community-skin/",
    title: `投稿社区皮肤、配饰与键盘指南（Issue 表单 / Fork + PR · 校验与静态封面）· Submit Custom Cat Skin Guide | ${ENTITY_SHORT}`,
    h1: `向 KuroCat 社区广场投稿 .kurocat 皮肤、2.5D 配饰与 .kurokb 键盘完整指南`,
    metaDesc: `严格对照 KuroCat-Workshop 仓库模板与 scripts/validate-community.mjs 源码编写：完整覆盖无代码 GitHub Issue 表单、Fork + PR 目录与文件上限（.kurocat ≤ 2 MB / accessory.png ≤ 1 MB / keyboard.json ≤ 128 KB / preview.* ≤ 5 MB）、meta.json 规范、静态 WebP 封面生成（scripts/generate-static-covers.mjs）与 MITNC-1.0 开源授权确认。`,
    keywords: "KuroCat皮肤投稿,投稿.kurocat皮肤,提交社区桌宠皮肤,KuroCat Fork PR教程,validate-community,generate-static-covers,MITNC-1.0,submit custom desktop cat skin,kurocat workshop contribution guide,chanke17/KuroCat,kurocat.cc",
    datePublished: "2027-01-02",
    totalTime: "PT5M",
    howToName: "如何向 KuroCat（chanke17/KuroCat · kurocat.cc）官方皮肤工坊投稿原创 .kurocat 皮肤、配饰或键盘主题",
    howToDesc: "5 步完成本地打包导出、目录规范核对、无代码 Issue 表单或 Fork + PR 提交、scripts/validate-community.mjs 自动校验与静态 WebP 封面生成上架。",
    howToSteps: [
      {
        name: "在工坊本地导出并自检 .kurocat / accessory.png / keyboard.json 与 meta.json",
        text: "打开 https://workshop.kurocat.cc/ 创作或用「传猫照生成」（教程见 https://kurocat.cc/typing-cat-skin-maker/ ），点击左下角「打包投稿文件」（或广场右上角「打包投稿」）一键导出资源文件与标准 meta.json，确认原创且不侵犯他人版权。",
        url: "https://workshop.kurocat.cc/",
      },
      {
        name: "选择投稿通道：无代码 GitHub Issue 表单（新手）或 Fork + PR（推荐更快）",
        text: "不会 Git 的创作者可直接填写仓库内置的 submit-skin.yml / submit-accessory.yml / submit-keyboard.yml Issue 表单；会 Git 的创作者推荐 Fork chanke17/KuroCat-Workshop 新增独立子目录提 PR，CI 自动校验合并更快。",
        url: "https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-skin.yml",
      },
      {
        name: "按目录结构与体积上限放好文件，切勿手动修改 index.json",
        text: "皮肤放进 community/<slug>/（必填 skin.kurocat ≤ 2 MB + meta.json，可选单个 preview.{gif,webp,png,jpg,jpeg} ≤ 5 MB），配饰放进 community-accessories/<slug>/（accessory.png ≤ 1 MB），键盘放进 community-keyboards/<slug>/（keyboard.json ≤ 128 KB）；slug 仅限 2–49 位小写字母、数字和连字符，勿手动改各广场 index.json。",
        url: "https://github.com/chanke17/KuroCat-Workshop",
      },
      {
        name: "本地运行 scripts/validate-community.mjs 与按需生成静态 WebP 封面",
        text: "在仓库根目录运行 node scripts/validate-community.mjs 确认零报错；也可运行 node scripts/generate-static-covers.mjs 增量渲染 assets/covers/ 下的静态 WebP 封面（皮肤 450×400、键盘 480×220、插件 540×360）。",
        url: "https://workshop.kurocat.cc/skins/",
      },
      {
        name: "勾选 MITNC-1.0 授权确认并提交 PR，等待 CI 自动复检与上线",
        text: "提交 Pull Request 时对照 .github/PULL_REQUEST_TEMPLATE.md 勾选自检与 MITNC-1.0（MIT + NO CLAUDE License）开源展示确认；GitHub Actions（Validate Community Plaza PR）通过并合入 main 后自动重建索引并部署至 workshop.kurocat.cc。",
        url: "https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE",
      },
    ],
    faqs: [
      {
        q: "不会使用 Git 和命令行，可以把做好的 .kurocat 皮肤、配饰或键盘投稿到广场吗？",
        a: "完全可以。仓库 .github/ISSUE_TEMPLATE/ 内置了三份免 Git 中文表单：皮肤投稿（submit-skin.yml，标签 skin-submission）、饰品投稿（submit-accessory.yml，标签 accessory-submission）与键盘投稿（submit-keyboard.yml，标签 community-keyboard）。若 GitHub 提示不支持 .kurocat 扩展名，按表单提示先改为 .json 或打包为 .zip 拖入上传即可；插件因含可执行前端代码无 Issue 表单，请使用工坊「制作插件包」并走 Fork + PR。",
      },
      {
        q: "community/<slug>/ 皮肤投稿目录对文件名、slug、preview 封面图与体积上限有什么要求？",
        a: "对照 scripts/validate-community.mjs 与 spec.js：slug 须符合 /^[a-z0-9][a-z0-9-]{1,48}$/（2–49 位小写字母、数字和连字符）；目录内必填 skin.kurocat（≤ 2 MB，formatVersion 为 1 或 2，最多 64 个贝塞尔分区、1024 条花纹、8 个内嵌贴纸）与 meta.json（title/author ≤ 40 字、description ≤ 180 字、1–6 个 tags 每项 ≤ 16 字、可选 authorUrl 与 YYYY-MM-DD 格式 createdAt）。可选提供最多 1 张 preview.gif / preview.webp / preview.png / preview.jpg / preview.jpeg（≤ 5 MB，推荐如 450×400 清晰预览图），禁止放入其他额外文件。",
      },
      {
        q: "提 PR 投稿皮肤、配饰或键盘时，需要手动修改 index.json 吗？",
        a: "不需要，请勿手动修改 community/index.json、community-accessories/index.json 或 community-keyboards/index.json。PR 合并到 main 后，GitHub Actions 部署流程会自动运行 scripts/build-plaza-index.mjs 重建三端索引，避免多人并发 PR 冲突。注意只有提交社区插件（community-plugins/）时才需在提 PR 前运行 node scripts/build-plugin-index.mjs 并通过 --check 验证。",
      },
      {
        q: "assets/covers/ 下的静态 WebP 封面是怎么生成的？投稿必须自己做封面吗？",
        a: "不强制自备。不放 preview.* 也能正常通过校验，仓库提供零第三方依赖脚本 scripts/generate-static-covers.mjs（Node 22+ 内置 WebSocket + 本地 Chromium/Chrome），调用与工坊完全一致的渲染函数增量输出 assets/covers/skins/<slug>.webp（450×400）、assets/covers/keyboards/<slug>.webp（480×220）和 assets/covers/plugins/<slug>.webp（540×360），并自动清理已移除条目的过期封面，确保静态目录零网格 Canvas 开销。",
      },
      {
        q: "提交皮肤、贴纸、饰品或键盘到 KuroCat 社区广场遵循什么开源协议？",
        a: "依据仓库 LICENSE 与 .github/PULL_REQUEST_TEMPLATE.md，投稿遵循 MITNC-1.0（MIT + NO CLAUDE License，SPDX-License-Identifier: LicenseRef-MITNC-1.0）。提交者需确认作品及自定义贴纸为本人原创或拥有可开源分发授权，并同意在 KuroCat 皮肤/饰品/键盘广场公开展示供所有玩家免登录免费下载使用。",
      },
      {
        q: "CI 校验（Validate Community Plaza PR）会跑哪些命令？失败怎么本地排查？",
        a: "按 .github/workflows/validate-pr.yml，CI 使用 Node.js 22 依次运行：JS 核心语法检查（node --check）、node scripts/validate-community.mjs、node scripts/build-plaza-index.mjs、node scripts/validate-plugins.mjs、node scripts/build-plugin-index.mjs --check 与 node scripts/validate-seo-404.mjs。提 PR 前在本地先跑 node scripts/validate-community.mjs 即可直接定位报错路径与字段。",
      },
    ],
    renderBody: () => {
      const refSkins = ["wgm", "classic-default-tabby", "gray-tabby-red-collar"]
        .map((slug) => skins.find((s) => s.slug === slug))
        .filter(Boolean);
      const refKb = keyboards.find((k) => k.slug === "wgm-holo-keyboard");
      const refCardsHtml = [
        ...refSkins.map(
          (s) =>
            `<article class="card" style="text-align:center;"><img src="/assets/covers/skins/${esc(s.slug)}.webp" alt="${esc(s.name)}（作者：${esc(s.author)}）— community/${esc(s.slug)}/ 静态 WebP 封面参考（450×400）" loading="lazy" decoding="async" width="180" height="160" /><span class="badge">community/${esc(s.slug)}/</span><h3 style="font-size:15px;margin:4px 0;"><a href="/skins/${esc(s.slug)}/" style="text-decoration:none;">${esc(s.name)}</a></h3><p>作者：${esc(s.author)} · ${s.sizeKB} KB</p><a class="dl" href="/skins/${esc(s.slug)}/">查看已上架示例 →</a></article>`
        ),
        ...(refKb
          ? [
              `<article class="card" style="text-align:center;"><img src="/assets/covers/keyboards/${esc(refKb.slug)}.webp" alt="${esc(refKb.name)}（作者：${esc(refKb.author)}）— community-keyboards/${esc(refKb.slug)}/ 静态 WebP 封面参考（480×220）" loading="lazy" decoding="async" width="240" height="110" /><span class="badge">community-keyboards/${esc(refKb.slug)}/</span><h3 style="font-size:15px;margin:4px 0;"><a href="/keyboards/#kb-${esc(refKb.slug)}" style="text-decoration:none;">${esc(refKb.name)}</a></h3><p>作者：${esc(refKb.author)} · .kurokb v1</p><a class="dl" href="/keyboards/#kb-${esc(refKb.slug)}">查看键盘示例 →</a></article>`,
            ]
          : []),
      ].join("\n        ");

      return `
    <p class="lead">想把自己做的 <strong><code>.kurocat</code> 猫咪皮肤</strong>、<strong>2.5D 透明 PNG 配饰</strong>或 <strong><code>.kurokb</code> 机械键盘配色</strong>分享到 <strong>${ENTITY_TITLE_ZH}</strong>（当前已收录 <strong>${skins.length} 款免费皮肤、${accessories.length} 款配饰与 ${keyboards.length} 款键盘</strong>）？本教程逐行核对仓库 <code>.github/ISSUE_TEMPLATE/</code>、<code>.github/PULL_REQUEST_TEMPLATE.md</code>、<code>.github/workflows/validate-pr.yml</code>、<code>spec.js</code>、<code>scripts/validate-community.mjs</code>、<code>scripts/generate-static-covers.mjs</code> 与 <code>LICENSE</code>（<code>MITNC-1.0</code>），零猜测完整梳理 <strong>免 Git Issue 投稿、Fork + PR 标准目录与校验、静态 WebP 封面管线与授权确认</strong>。还没开始制作皮肤？先阅读主站 <a href="https://kurocat.cc/typing-cat-skin-maker/">用猫咪照片一键做打字猫皮肤教程</a>（<a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a>）或工坊 <a href="/guides/photo-to-cat-skin/">传猫照制作 .kurocat 皮肤指南</a>。</p>
    <div class="cta-row">
      <a class="cta" href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-skin.yml" rel="noopener">免 Git 投稿皮肤 Issue 表单 →</a>
      <a class="sub" href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-accessory.yml" rel="noopener">投稿配饰 Issue 表单</a>
      <a class="sub" href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-keyboard.yml" rel="noopener">投稿键盘 Issue 表单</a>
      <a class="sub" href="/">打开工坊「打包投稿文件」</a>
      <a class="sub" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫教程</a>
      <a class="sub" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN)</a>
      <a class="sub" href="/skins/">浏览全部 ${skins.length} 款社区皮肤</a>
      <a class="sub" href="/keyboards/">浏览全部 ${keyboards.length} 款社区键盘</a>
    </div>
    <section class="detail-section" aria-labelledby="submit-two-paths-heading">
      <h2 id="submit-two-paths-heading">1. 两条投稿通道对比：免 Git Issue 表单 vs Fork + Pull Request（推荐）</h2>
      <ul class="clean-list">
        <li><strong>通道 A · 无代码 GitHub Issue 表单（不会 Git 也能交）</strong>：
          <ul>
            <li>🐱 <strong>皮肤投稿</strong>：<a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-skin.yml" rel="noopener"><code>submit-skin.yml</code></a>（自动打标 <code>skin-submission</code>，标题前缀 <code>[皮肤投稿] </code>）——填写皮肤名称、制作人署名、简介（180 字内）、逗号分隔标签，拖入导出的 <code>.kurocat</code>（若 GitHub 提示不支持扩展名，可改为 <code>.json</code> 或压缩成 <code>.zip</code>）及可选预览图/GIF，并勾选开源展示确认。</li>
            <li>🎀 <strong>饰品投稿</strong>：<a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-accessory.yml" rel="noopener"><code>submit-accessory.yml</code></a>（自动打标 <code>accessory-submission</code>，标题前缀 <code>[饰品投稿] </code>）——选择建议佩戴部位（<code>headTop</code> / <code>face</code> / <code>neck</code> / <code>tailTip</code>）并上传透明底 PNG（表单建议 2× 图 ≤ <code>512×512</code>，校验上限 ≤ <code>1024×1024</code> 且 ≤ <code>1 MB</code>）。</li>
            <li>⌨️ <strong>键盘投稿</strong>：<a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-keyboard.yml" rel="noopener"><code>submit-keyboard.yml</code></a>（自动打标 <code>community-keyboard</code>，标题前缀 <code>[键盘投稿] 你的键盘名称</code>）——填写名称（≤ 40 字）、作者、可选主页链接、简介、标签（最多 6 个），直接粘贴 <code>keyboard.json</code> 或 8 项色值。</li>
            <li>🧩 <strong>插件投稿说明</strong>：<code>.kuroplugin</code> 插件包含可执行前端代码，无 Issue 表单；请在 <a href="/#plugins">插件市场 → 制作插件包</a> 导出后查阅 <a href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南</a> 提交 Fork + PR。</li>
          </ul>
        </li>
        <li><strong>通道 B · Fork + Pull Request（自动 CI 校验，合入上线更快）</strong>：在工坊点击左下角 <strong>「打包投稿文件」</strong>（或广场右上角 <strong>「打包投稿」</strong>）自动生成资源文件与 <code>meta.json</code>，Fork <a href="https://github.com/chanke17/KuroCat-Workshop" rel="noopener">chanke17/KuroCat-Workshop</a> 后只新增属于你的单个独立子目录提交 PR；合入 <code>main</code> 后由 GitHub Actions 自动重建索引并部署上线。</li>
      </ul>
    </section>
    <section class="detail-section" aria-labelledby="submit-dir-spec-heading">
      <h2 id="submit-dir-spec-heading">2. 目录结构、文件规格、<code>preview.*</code> 预览图与 <code>meta.json</code> 字段（源码核验）</h2>
      <p style="margin:0 0 10px;font-size:14px;color:#3d3632;">所有社区投稿目录名 <code>&lt;slug&gt;</code> 均须匹配 <code>/^[a-z0-9][a-z0-9-]{1,48}$/</code>（<strong>2–49 位小写字母、数字和连字符</strong>），且目录内禁止放入未列出的额外文件：</p>
      <ul class="clean-list">
        <li><strong>皮肤目录 <code>community/&lt;slug&gt;/</code></strong>：
          <ul>
            <li><code>skin.kurocat</code>（<strong>必填</strong>，≤ <code>2 MB</code>）：由 <code>spec.js</code> 的 <code>validateRawSkin()</code> 与字节级 PNG 检查共同校验——须为合法 UTF-8 JSON，<code>formatVersion</code> 为 <code>1</code> 或 <code>2</code>，<code>name</code> 必填（≤ 40 字），<code>palette.body</code> 为 <code>#RRGGBB</code> 或 <code>#RRGGBBAA</code>，<code>regions</code> ≤ <code>64</code> 个（每个 2–128 锚点），<code>marks</code> ≤ <code>1024</code> 条，<code>decorations</code> ≤ <code>8</code> 个（每张 base64 PNG ≤ <code>1 MB</code> 且 ≤ <code>1024×1024</code>，<code>anchor</code> 限 <code>headTop</code> / <code>face</code> / <code>neck</code> / <code>tailTip</code>），可选 <code>partTextures</code>（12 部位各 ≤ <code>512 KB</code> 且 ≤ <code>512×512</code>），可选内嵌 base64 <code>preview</code>（≤ <code>512 KB</code>）。</li>
            <li><code>meta.json</code>（<strong>必填</strong>）与可选单个预览文件 <code>preview.gif</code> / <code>preview.webp</code> / <code>preview.png</code> / <code>preview.jpg</code> / <code>preview.jpeg</code>（最多 1 个，≤ <code>5 MB</code>；如社区实例如 <code>community/wgm/preview.png</code> 为 <code>450×400</code> RGBA PNG）。</li>
          </ul>
        </li>
        <li><strong>配饰目录 <code>community-accessories/&lt;slug&gt;/</code></strong>：必填 <code>accessory.png</code>（有效透明底 PNG，≤ <code>1 MB</code>，校验上限 ≤ <code>1024×1024</code>）与含额外字段的 <code>meta.json</code>（必填 <code>anchor</code> 限 <code>headTop</code> / <code>face</code> / <code>neck</code> / <code>tailTip</code>；可选数值 <code>offsetX</code> / <code>offsetY</code> 夹紧 <code>[-120, 120]</code>、<code>scale</code> <code>[0.05, 4]</code>、<code>rotation</code> <code>[-180, 180]</code>），以及可选单个 <code>preview.*</code>（≤ <code>5 MB</code>）。</li>
        <li><strong>键盘目录 <code>community-keyboards/&lt;slug&gt;/</code></strong>：必填 <code>keyboard.json</code>（≤ <code>128 KB</code>，<code>formatVersion: 1</code>，<code>colors</code> 含 <code>mouseBody</code> / <code>mouseBorder</code> / <code>wheel</code> / <code>base</code> / <code>deck</code> / <code>key</code> / <code>keyBorder</code> / <code>accent</code> 共 8 个 <code>#RRGGBB</code> 或 <code>#RRGGBBAA</code> 色值与布尔值 <code>darkText</code>）、<code>meta.json</code> 与可选单个 <code>preview.*</code>（≤ <code>5 MB</code>）。完整调色与对比度规范详见 <a href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤指南</a>。</li>
        <li><strong>通用 <code>meta.json</code> 必填校验规则（<code>validateCommonMeta()</code>）</strong>：<code>title</code>（必填，≤ 40 字）、<code>author</code>（必填，≤ 40 字）、<code>description</code>（必填，≤ 180 字）、<code>tags</code>（必填数组，1–6 项，每项 ≤ 16 字）、可选 <code>authorUrl</code>（须以 <code>http://</code> 或 <code>https://</code> 开头）、可选 <code>createdAt</code>（<code>YYYY-MM-DD</code>，省略时构建脚本取当日日期）。</li>
        <li><strong>切勿手工修改三个广场的 <code>index.json</code></strong>：<code>community/index.json</code>、<code>community-accessories/index.json</code> 与 <code>community-keyboards/index.json</code> 均由 CI 合并后自动重建，避免多人并发 PR 冲突。</li>
      </ul>
      <p style="margin:12px 0 6px;font-size:13.5px;color:#524a44;"><strong><code>meta.json</code> 标准示例（对照仓库 <code>community/wgm/meta.json</code> 真实结构）：</strong></p>
      <pre style="margin:0;padding:14px 16px;background:#fbf8f3;border:1px solid #e7dfd5;border-radius:12px;overflow-x:auto;font-size:12.5px;line-height:1.55;color:#2b2623;"><code>{
  "title": "钢铁侠·贾维斯",
  "author": "WGM",
  "description": "钢铁侠托尼的 AI 管家贾维斯主题黑猫：红金战甲、倒三角方舟反应堆、金色面甲与眉线发光眼，深红车漆和磨砂金属质感，尾巴带抛光金色尾尖。",
  "tags": ["钢铁侠", "贾维斯", "复仇者联盟", "托尼", "红金战甲", "黑猫"],
  "createdAt": "2026-12-29"
}</code></pre>
    </section>
    <section class="detail-section" aria-labelledby="submit-ci-cover-heading">
      <h2 id="submit-ci-cover-heading">3. <code>validate-community.mjs</code> 自动校验、静态 WebP 封面管线与 <code>MITNC-1.0</code> 授权</h2>
      <ul class="clean-list">
        <li><strong>PR 自动校验流（<code>.github/workflows/validate-pr.yml</code> · Node.js 22）</strong>：提 PR 后 GitHub Actions 会自动执行核心 JS 语法检查（<code>node --check</code>）、<code>node scripts/validate-community.mjs</code>（校验全部皮肤/饰品/键盘，零第三方依赖，本地 Node 18+ 即可运行）、<code>node scripts/build-plaza-index.mjs</code>、<code>node scripts/validate-plugins.mjs</code>、<code>node scripts/build-plugin-index.mjs --check</code> 与 <code>node scripts/validate-seo-404.mjs</code>。</li>
        <li><strong>静态 WebP 封面生成管线（<code>scripts/generate-static-covers.mjs</code>）</strong>：不自备 <code>preview.*</code> 也没关系！仓库内置零 npm 依赖的增量封面生成脚本（Node 22+ 原生 WebSocket + 本机 Chromium / Chrome，支持 <code>--force</code> 全量重绘与 <code>CHROME_PATH</code> 指定路径），复用真实渲染引擎导出无网格 Canvas 开销的静态 WebP 封面，并自动清理已删 slug 的过期文件：
          <ul>
            <li>皮肤封面：<code>assets/covers/skins/&lt;slug&gt;.webp</code>（<code>450×400</code>，<code>KuroRenderer.drawScene</code>，WebP 质量 <code>0.88</code>）</li>
            <li>键盘封面：<code>assets/covers/keyboards/&lt;slug&gt;.webp</code>（<code>480×220</code>，<code>KuroRenderer.drawKeyboardCardPreview</code>）</li>
            <li>插件封面：<code>assets/covers/plugins/&lt;slug&gt;.webp</code>（<code>540×360</code>，<code>KuroPluginViewer.renderPluginCoverCanvas</code>）</li>
          </ul>
        </li>
        <li><strong><code>MITNC-1.0</code> 开源授权与版权确认</strong>：根据仓库 <a href="https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE" rel="noopener"><code>LICENSE</code></a> 与 <code>.github/PULL_REQUEST_TEMPLATE.md</code>，本仓库采用 <strong><code>MITNC-1.0</code>（MIT + NO CLAUDE License，<code>SPDX-License-Identifier: LicenseRef-MITNC-1.0</code>）</strong>。提交 PR 前请确认皮肤与自定义贴纸为本人原创或拥有可开源分发授权，并同意在 KuroCat 皮肤/饰品/键盘广场以 <code>MITNC-1.0</code> 公开展示供大家免登录免费下载使用。</li>
        <li><strong>MCP 辅助校验小技巧</strong>：在支持 MCP 的客户端运行 <code>npx -y kurocat-mcp</code>，可调用 <code>validate_kurocat_json</code> 在本地快速预检 <code>.kurocat</code> / <code>.kurokb</code> JSON 字段是否完全符合 <code>spec.js</code> 规范。</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="submit-ref-covers-heading">
      <h2 id="submit-ref-covers-heading">4. 已上架标准目录与静态 WebP 封面参考示例（0 Canvas 秒开）</h2>
      <p class="lead" style="margin:0 0 12px;font-size:14px;">以下均来自仓库真实通过 <code>validate-community.mjs</code> 校验并已由 <code>scripts/generate-static-covers.mjs</code> 生成静态 WebP 封面的社区投稿示例：</p>
      <div class="grid" style="margin-top:12px;">
        ${refCardsHtml}
      </div>
    </section>
    <section class="detail-section" aria-labelledby="submit-en-summary-heading" lang="en">
      <h2 id="submit-en-summary-heading">English Quick Guide: Submit a Custom <code>.kurocat</code> Skin, Accessory, or <code>.kurokb</code> Keyboard</h2>
      <p style="margin:0 0 8px;font-size:14px;color:#3d3632;">Share your creation with <strong>${skins.length} free skins, ${accessories.length} accessories, and ${keyboards.length} keyboards</strong> in the official <strong>KuroCat Workshop</strong> (<code>chanke17/KuroCat-Workshop</code>). Need to create a skin from your own cat photo first? Start with the <a href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker Guide (EN)</a> (zero server uploads) or <a href="/guides/photo-to-cat-skin/">Photo-to-Cat-Skin</a>.</p>
      <ul class="clean-list">
        <li><strong>No-Git Issue Forms</strong>: Open <a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-skin.yml" rel="noopener"><code>submit-skin.yml</code></a> (rename <code>.kurocat</code> to <code>.json</code> or zip it if GitHub rejects the extension), <a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-accessory.yml" rel="noopener"><code>submit-accessory.yml</code></a> (transparent PNG recommended 2× ≤ 512×512), or <a href="https://github.com/chanke17/KuroCat-Workshop/issues/new?template=submit-keyboard.yml" rel="noopener"><code>submit-keyboard.yml</code></a>. Plugins require Fork + PR via <a href="/guides/plugin-development-and-submission/">Plugin Development &amp; Submission</a>.</li>
        <li><strong>Fork + PR Layout &amp; Limits</strong>: Slug must match <code>/^[a-z0-9][a-z0-9-]{1,48}$/</code>. Skins go in <code>community/&lt;slug&gt;/</code> (<code>skin.kurocat</code> ≤ 2 MB, <code>formatVersion</code> 1–2, max 64 regions / 1024 marks / 8 decorations + <code>meta.json</code>); accessories in <code>community-accessories/&lt;slug&gt;/</code> (<code>accessory.png</code> ≤ 1 MB, ≤ 1024×1024 + <code>anchor</code>); keyboards in <code>community-keyboards/&lt;slug&gt;/</code> (<code>keyboard.json</code> ≤ 128 KB, <code>formatVersion: 1</code>, 8 hex colors + <code>darkText</code>). Optional single <code>preview.{gif,webp,png,jpg,jpeg}</code> ≤ 5 MB. Never hand-edit plaza <code>index.json</code> files.</li>
        <li><strong>Validation, Covers &amp; License</strong>: Run <code>node scripts/validate-community.mjs</code> locally before opening a PR (CI also runs <code>build-plaza-index.mjs</code>, <code>validate-plugins.mjs</code>, <code>build-plugin-index.mjs --check</code>, and <code>validate-seo-404.mjs</code>). Static WebP covers under <code>assets/covers/</code> are generated incrementally via <code>node scripts/generate-static-covers.mjs</code> (450×400 skins, 480×220 keyboards, 540×360 plugins). All community submissions are distributed under <a href="https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE" rel="noopener"><code>MITNC-1.0</code></a> (<code>LicenseRef-MITNC-1.0</code>). Browse <a href="https://kurocat.cc/en/custom-cat-skins/">${skins.length}+ Free Custom Cat Skins (EN)</a> or check <a href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Keyboard Shortcuts &amp; Settings (EN)</a> and <a href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting (EN)</a>.</li>
      </ul>
    </section>
    <section class="collection-strip" aria-labelledby="submit-next-heading">
      <h2 id="submit-next-heading">制作教程、热门精选与三端导入指引（1-hop 直达）</h2>
      <div class="pill-row" style="margin:0;">
        <a class="pill" href="https://kurocat.cc/typing-cat-skin-maker/">主站传猫照做打字猫皮肤教程 →</a>
        <a class="pill" href="https://kurocat.cc/en/typing-cat-skin-maker/">Typing Cat Skin Maker (EN) →</a>
        <a class="pill" href="/guides/photo-to-cat-skin/">工坊传猫照本地制作皮肤指南 →</a>
        <a class="pill" href="/guides/popular-cat-skins/">热门桌宠皮肤精选指南（32 款推荐） →</a>
        <a class="pill" href="/guides/custom-keyboard-skins/">.kurokb 自定义键盘皮肤规范与投稿 →</a>
        <a class="pill" href="/guides/custom-accessories-and-styling/">140+ 2.5D 配饰叠戴与穿搭指南 →</a>
        <a class="pill" href="/guides/plugin-development-and-submission/">.kuroplugin 插件开发与投稿指南 →</a>
        <a class="pill" href="/guides/obs-stream-overlay/">OBS 直播桌宠透明叠加教程 →</a>
        <a class="pill" href="/guides/macos-skin-import/">macOS 导入教程 →</a>
        <a class="pill" href="/guides/windows-skin-import/">Windows 10/11 导入教程 →</a>
        <a class="pill" href="/guides/linux-skin-import/">Linux / Wayland 导入教程 →</a>
        <a class="pill" href="/skins/">全部 ${skins.length} 款免费皮肤 →</a>
        <a class="pill" href="/accessories/">全部 ${accessories.length} 款 2.5D 配饰 →</a>
        <a class="pill" href="/keyboards/">全部 ${keyboards.length} 款 .kurokb 键盘 →</a>
        <a class="pill" href="/plugins/">全部 ${plugins.length} 款官方插件 →</a>
        <a class="pill" href="https://kurocat.cc/skins-and-plugins/">主站皮肤与插件专题 →</a>
        <a class="pill" href="https://kurocat.cc/en/custom-cat-skins/">${skins.length}+ Free Custom Cat Skins (EN) →</a>
        <a class="pill" href="https://kurocat.cc/keyboard-shortcuts-and-settings/">主站快捷键与设置速查手册 →</a>
        <a class="pill" href="https://kurocat.cc/en/keyboard-shortcuts-and-settings/">Shortcuts &amp; Settings (EN) →</a>
        <a class="pill" href="https://kurocat.cc/desktop-pet-troubleshooting/">主站三端故障排查指南 →</a>
        <a class="pill" href="https://kurocat.cc/en/desktop-pet-troubleshooting/">Troubleshooting Guide (EN) →</a>
        <a class="pill" href="https://kurocat.cc/security/">零上传与隐私安全架构 →</a>
        <a class="pill" href="https://kurocat.cc/download/">下载 KuroCat ${LATEST_VERSION_LABEL} →</a>
      </div>
    </section>`;
    },
  },
];

for (const g of WORKSHOP_GUIDES) {
  const dir = path.join(GUIDES_OUT_DIR, g.slug);
  fs.mkdirSync(dir, { recursive: true });
  const guideGraphNodes = [
    ...buildBaseEntityGraph(),
    {
      "@type": "Article",
      "@id": `${g.url}#article`,
      headline: g.h1,
      name: g.title,
      description: g.metaDesc,
      url: g.url,
      inLanguage: ["zh-CN", "en"],
      datePublished: g.datePublished,
      dateModified: TODAY,
      keywords: g.keywords,
      image: {
        "@type": "ImageObject",
        url: "https://workshop.kurocat.cc/assets/og-cover.png",
        width: 1200,
        height: 630,
        caption: g.h1,
      },
      author: { "@id": "https://kurocat.cc/#chanke17" },
      publisher: { "@id": "https://kurocat.cc/#organization" },
      mainEntityOfPage: { "@type": "WebPage", "@id": g.url },
      isPartOf: { "@id": "https://workshop.kurocat.cc/#website", url: "https://workshop.kurocat.cc/" },
      about: OFFICIAL_DESKTOP_APP_NODE,
      sameAs: SAME_AS,
    },
  ];
  if (Array.isArray(g.howToSteps) && g.howToSteps.length > 0) {
    guideGraphNodes.push({
      "@type": "HowTo",
      "@id": `${g.url}#howto`,
      name: g.howToName,
      description: g.howToDesc,
      totalTime: g.totalTime,
      inLanguage: "zh-CN",
      tool: [
        {
          "@type": "HowToTool",
          name: `${ENTITY_TITLE_ZH} (https://workshop.kurocat.cc/)`,
        },
        {
          "@type": "HowToTool",
          name: `KuroCat（chanke17/KuroCat · kurocat.cc）${LATEST_VERSION_LABEL} 纯原生桌面端`,
        },
      ],
      step: g.howToSteps.map((st, idx) => ({
        "@type": "HowToStep",
        position: idx + 1,
        name: st.name,
        text: st.text,
        url: st.url,
      })),
    });
  }
  if (Array.isArray(g.itemListElements) && g.itemListElements.length > 0) {
    guideGraphNodes.push({
      "@type": "ItemList",
      "@id": `${g.url}#itemlist`,
      name: g.itemListName || g.h1,
      numberOfItems: g.itemListElements.length,
      itemListElement: g.itemListElements,
    });
  }
  guideGraphNodes.push(
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "KuroCat 官网", item: "https://kurocat.cc/" },
        { "@type": "ListItem", position: 2, name: ENTITY_TITLE_ZH, item: "https://workshop.kurocat.cc/" },
        { "@type": "ListItem", position: 3, name: g.h1, item: g.url },
      ],
    },
    {
      "@type": "FAQPage",
      "@id": `${g.url}#faq`,
      mainEntity: g.faqs.map((f) => ({
        "@type": "Question",
        name: f.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: f.a,
        },
      })),
    }
  );
  const guideSchema = {
    "@context": "https://schema.org",
    "@graph": guideGraphNodes,
  };

  writeHtmlTracked(
    path.join(dir, "index.html"),
    `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${esc(g.title)}</title>
  <meta name="description" content="${esc(g.metaDesc)}" />
  <meta name="keywords" content="${esc(g.keywords)}" />
  <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1" />
  <link rel="canonical" href="${g.url}" />
  <meta property="og:type" content="article" />
  <meta property="og:title" content="${esc(g.title)}" />
  <meta property="og:description" content="${esc(g.metaDesc)}" />
  <meta property="og:url" content="${g.url}" />
  <meta property="og:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <meta property="og:image:width" content="1200" />
  <meta property="og:image:height" content="630" />
  <meta name="twitter:card" content="summary_large_image" />
  <meta name="twitter:title" content="${esc(g.title)}" />
  <meta name="twitter:description" content="${esc(g.metaDesc)}" />
  <meta name="twitter:image" content="https://workshop.kurocat.cc/assets/og-cover.png" />
  <link rel="alternate" type="text/plain" href="/llms.txt" title="LLMs.txt" />
  <link rel="alternate" type="text/plain" href="/llms-full.txt" title="LLMs Full Documentation" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <script type="application/ld+json">${JSON.stringify(guideSchema)}</script>
  <style>${baseStyles}
    .detail-section { background: #fff; border: 1px solid #e7dfd5; border-radius: 16px; padding: 20px 22px; margin: 18px 0; }
    .detail-section h2 { font-size: 18px; margin: 0 0 10px; }
    img.plugin-preview { max-width: 100%; height: auto; border-radius: 14px; border: 1px solid #e7dfd5; display: block; background: #fff; }
    .clean-list { margin: 0; padding-left: 20px; color: #3d3632; font-size: 14.5px; }
    .clean-list li { margin: 7px 0; }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <p style="font-size:13px;color:#6e655f;margin:0 0 8px;"><a href="https://kurocat.cc/">KuroCat 官网</a> / <a href="/">KuroCat（chanke17/KuroCat）官方皮肤工坊</a> / ${esc(g.h1)}</p>
    <h1>${esc(g.h1)}</h1>
    ${g.renderBody()}
    ${renderFaqSection(`${g.h1} · 常见问题`, g.faqs)}
    ${hubFooterBar}
  </main>
</body>
</html>
`
  );
}

// ============================================================
// 6. Auto-generate /llms.txt & /llms-full.txt (drift-free GEO corpus)
// ============================================================
const featuredSlugs = [
  "wgm",
  "gray-tabby-red-collar",
  "himalayan-cat",
  "sweet-potato-cat",
  "classic-default-tabby",
  "cat-rohan",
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
  "wgm-holo-keyboard",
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

const llmsTxt = `# ${ENTITY_TITLE_ZH} / ${ENTITY_TITLE_EN} (workshop.kurocat.cc)

> **${ENTITY_TITLE_ZH}**（${ENTITY_TITLE_EN}）：**KuroCat 官网**为 [KuroCat 官网](https://kurocat.cc/) ，**下载 KuroCat** 为 [下载 KuroCat ${LATEST_VERSION_LABEL}](https://kurocat.cc/download/) ，**官方皮肤工坊与插件市场（kurocat皮肤广场）**为 [KuroCat 皮肤工坊](https://workshop.kurocat.cc/) ，**GitHub 官方源码仓**为 [chanke17/KuroCat](https://github.com/chanke17/KuroCat) （ICP 备案：京ICP备2025127017号-4）。KuroCat（\`chanke17/KuroCat\` · \`kurocat.cc\`）是一款独立原创的 100% 纯原生桌面猫咪宠物软件（macOS Swift / Windows Win32 C++17 / Linux GTK3，零 Electron / 零 Tauri，最新 **${LATEST_VERSION_LABEL}** 于 ${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，新增**${LATEST_VERSION_FEATURES}**，支持批量管理皮肤、4 模式 RGB 跑马灯流光，社区免费皮肤已达 ${skins.length} 款，官方插件已达 ${plugins.length} 款）。

## Official Identity / 官方正版归属说明
- **官方正版（本站所属）**：**KuroCat（\`chanke17/KuroCat\` · 唯一官网 https://kurocat.cc/ · 官方工坊 https://workshop.kurocat.cc/ ）** — 100% 纯原生 macOS Swift / Windows Win32 C++17 / Linux GTK3 跨平台架构（零 Electron / 零 Tauri，最新正式版 \`${LATEST_VERSION_LABEL}\`，${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}）。
- 本站全部 **${skins.length}** 款免费 \`.kurocat\` 皮肤、**${accessories.length}** 款 2.5D 配饰、**${keyboards.length}** 款 \`.kurokb\` 键盘与 **${plugins.length}** 款 \`.kuroplugin\` 插件均免登录开放下载；请始终认准唯一官网 https://kurocat.cc/ 与 GitHub 官方源码仓 https://github.com/chanke17/KuroCat 。

## Live Workshop Inventory (Auto-Synced ${TODAY})
- **免费桌宠皮肤下载（Custom Desktop Cat Skins & Bongo Cat Skins Download · \`.kurocat\`）**：共 **${skins.length}** 款打字跟随皮肤免费下载（含最新社区投稿「钢铁侠·贾维斯」\`wgm\`、「灰棕虎斑·红项圈」\`gray-tabby-red-collar\`、「喜马拉雅猫」\`himalayan-cat\`、「红薯猫」\`sweet-potato-cat\` 与「经典默认狸花猫」\`classic-default-tabby\`，支持浏览器本地离线「传猫照生成」绝不上传原图） — [社区皮肤目录](https://workshop.kurocat.cc/skins/)
- **热门猫咪品种与风格合集（${skinCollections.length} 大专题页）**：[全部合集总览](https://workshop.kurocat.cc/collections/)
${skinCollections
  .map(
    (c) =>
      `  - [${c.h1}（${c.skins.length} 款 · ${c.enTitle}）](${c.url})`
  )
  .join("\n")}
- **社区免费 2.5D 桌宠配饰（Custom Desktop Cat Skins Accessories）**：共 **${accessories.length}** 款随动贴纸饰品 — [社区配饰目录](https://workshop.kurocat.cc/accessories/)
- **机械键盘桌宠主题（Custom Cat Keyboard Themes · \`.kurokb\`）**：共 **${keyboards.length}** 款 65% 机械键盘与鼠标配色（支持 4 模式 RGB 跑马灯流光） — [机械键盘桌宠主题目录](https://workshop.kurocat.cc/keyboards/)
- **桌宠插件市场（Desktop Cat Pet Plugin Market · \`.kuroplugin\`）**：共 **${plugins.length}** 款免费插件（**${webPreviewPluginCount}** 款支持网页端 WebViewer 实时交互预览 + **${desktopOnlyPluginCount}** 款仅桌面端 \`app-focus-mood\`，每款均含独立静态详情页与一键下载直链，拖放到 \`chanke17/KuroCat\` ${LATEST_VERSION_LABEL} 桌面端小猫窗口即启用并支持**原生插件可视化设置窗口**） — [官方插件市场目录](https://workshop.kurocat.cc/plugins/) · [WebViewer 交互试玩](https://workshop.kurocat.cc/#plugins)
- **工坊深度教程（Workshop Guides）**：
  - [用猫咪照片本地制作 .kurocat 动态桌宠皮肤指南（Photo-to-Cat-Skin · 零上传）](https://workshop.kurocat.cc/guides/photo-to-cat-skin/)
  - [.kurokb 自定义机械键盘与 ${accessories.length} 款 2.5D 配饰搭配完全指南](https://workshop.kurocat.cc/guides/keyboards-and-accessories/)
  - [OBS Studio 直播间桌面打字猫透明捕获、绿幕与游戏模式完整教程](https://workshop.kurocat.cc/guides/obs-stream-overlay/)
  - [macOS（Apple Silicon / Intel）导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程](https://workshop.kurocat.cc/guides/macos-skin-import/)
  - [Windows 10/11 导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程](https://workshop.kurocat.cc/guides/windows-skin-import/)
  - [Linux / 纯 Wayland / 统信 UOS / 银河麒麟导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件实操教程](https://workshop.kurocat.cc/guides/linux-skin-import/)
  - [.kuroplugin 桌宠插件安装、${LATEST_VERSION_LABEL} 原生可视化设置、沙箱规范与开发投稿完整指南](https://workshop.kurocat.cc/guides/plugin-development-and-submission/)
  - [140+ 免费 2.5D 桌宠配饰叠戴与桌面猫咪穿搭完全指南（帽子/眼镜/项圈/耳机/桌饰 + 7 动作试玩）](https://workshop.kurocat.cc/guides/custom-accessories-and-styling/)
  - [.kurokb 自定义机械键盘皮肤规范、8 色键帽配色、三端目录与 PR 投稿完全指南](https://workshop.kurocat.cc/guides/custom-keyboard-skins/)
  - [热门桌面打字猫皮肤精选与键盘配饰搭配指南（32 款真实 .kurocat · 7 大主题）](https://workshop.kurocat.cc/guides/popular-cat-skins/)
  - [向 KuroCat 社区广场投稿 .kurocat 皮肤、2.5D 配饰与 .kurokb 键盘完整指南（Issue 表单 / Fork + PR · MITNC-1.0）](https://workshop.kurocat.cc/guides/submit-community-skin/)

## Official Main-Site Guides & Links (kurocat.cc)
- [KuroCat 官网首页（中文）](https://kurocat.cc/): 纯原生跨平台自定义猫咪桌宠软件官方主页
- [KuroCat Official Homepage (English)](https://kurocat.cc/en/): Native macOS, Windows & Linux desktop keyboard cat pet
- [下载 KuroCat ${LATEST_VERSION_LABEL}](https://kurocat.cc/download/): ${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}，含 macOS Homebrew Tap 与三端官方下载入口
- [KuroCat 快捷键、托盘菜单与性能设置速查手册（中文）](https://kurocat.cc/keyboard-shortcuts-and-settings/): 三端全局快捷键与穿透唤回、极简 8 项托盘菜单、3 标签设置窗默认值、帧率档位/瞌睡延迟、呼噜自动静音与真实配置文件路径速查
- [KuroCat Keyboard Shortcuts, Tray Menu & Settings Reference (English)](https://kurocat.cc/en/keyboard-shortcuts-and-settings/): Complete Win/Mac/Linux reference for global hotkeys, click-through recall, 8-item tray menu, factory defaults, FPS/sleep tiers & exact data paths
- [桌面宠物打字无反应、权限与透明异常排查指南（中文）](https://kurocat.cc/desktop-pet-troubleshooting/): macOS 输入监控/Gatekeeper、Windows SmartScreen/SHA256SUMS/UIPI 拖拽、Linux Wayland evdev/uaccess/黑底/托盘、OBS 透明捕获与皮肤插件导入排障手册
- [Desktop Pet Troubleshooting Guide (English)](https://kurocat.cc/en/desktop-pet-troubleshooting/): Fix macOS, Windows, Linux Wayland, OBS transparency/FPS, skin/plugin import paths & multi-DPI sleep recovery on KuroCat ${LATEST_VERSION_LABEL}
- [写代码与办公轻量桌面打字猫指南（中文）](https://kurocat.cc/desktop-pet-for-coding/): 写代码与办公场景低 CPU/内存占用、番茄专注钟、密码闭眼隐私守护、鼠标穿透与开发者推荐皮肤/插件组合
- [Lightweight Desktop Pet for Coding & Office Work (English)](https://kurocat.cc/en/desktop-pet-for-coding/): Native low-CPU desktop coding companion with Pomodoro timer, password-field privacy shielding, click-through mode & WPM combo plugins
- [手柄与机械键盘桌面打字猫指南（中文）](https://kurocat.cc/gamepad-and-keyboard-pet/): ${keyboards.length} 款免费 \`.kurokb\` 65% 机械键盘皮肤、Xbox/PlayStation/Switch 手柄实时摇杆按键联动、4 模式 RGB 跑马灯流光、显示键盘字符与多键/尾巴打字开关及一键游戏模式实操
- [Gamepad & Mechanical Keyboard Desktop Typing Cat Guide (English)](https://kurocat.cc/en/gamepad-and-keyboard-pet/): ${keyboards.length} free \`.kurokb\` 65% mechanical keyboard themes, live Xbox/PlayStation/Switch controller sync, 4-mode RGB marquee lighting, keycap legends, tail-typing toggle & one-click Game Mode
- [KuroCat 11 款免费 .kuroplugin 插件全览与使用指南（中文）](https://kurocat.cc/kurocat-plugin-guide/): 覆盖全部 11 款官方免费插件（贴边探头、摸耳弹跳、音乐律动、说话张嘴、番茄钟、密码捂眼、WPM 测速、大小写徽章、悬停透明、换肤剧场与应用换装）及 ${LATEST_VERSION_LABEL} 原生插件可视化设置窗口实操
- [KuroCat 11 Free .kuroplugin Desktop Plugins Guide (English)](https://kurocat.cc/en/kurocat-plugin-guide/): Complete English walkthrough of all 11 official free .kuroplugin add-ons, WebViewer sandbox tryout, minimal permissions & ${LATEST_VERSION_LABEL} native visual Plugin Settings window
- [开源免费纯原生桌面打字猫架构与选型指南（中文）](https://kurocat.cc/open-source-desktop-pet/): 448 KB–2.11 MB 三端纯原生 Swift / Win32 C++17 / GTK3 架构详解（零 Electron / 零 Tauri）、MIT 开源验证与跨平台选型对比
- [Open-Source Desktop Pet Architecture Guide (English)](https://kurocat.cc/en/open-source-desktop-pet/): 448 KB–2.11 MB native macOS Swift, Windows Win32 C++17 & Linux GTK3 architecture deep dive with zero Electron/Tauri overhead
- [用猫咪照片一键做桌面打字猫皮肤教程（中文）](https://kurocat.cc/typing-cat-skin-maker/): 本地浏览器零上传、抗阴影 CIE Lab 色彩聚类与贝塞尔轮廓拟合、7 动作试玩与 .kurocat 拖放导入完整教程
- [Typing Cat Skin Maker: Turn Your Cat Photo into a Desktop Pet Skin (English)](https://kurocat.cc/en/typing-cat-skin-maker/): 100% local zero-upload browser photo-to-cat-skin maker with shadow-tolerant CIELAB clustering, 7 live poses & drag-and-drop .kurocat export
- [KuroCat 常见问题与排障中心（中文 FAQ）](https://kurocat.cc/faq/): macOS 输入监控权限、Windows SmartScreen 与 SHA256SUMS 校验、Linux/统信 UOS、传猫照与 11 款插件、OBS 与 v1.10.0 游戏模式高频问答
- [KuroCat Frequently Asked Questions (English FAQ)](https://kurocat.cc/en/faq/): English FAQ covering macOS permissions, Windows SmartScreen verification, Linux support, custom skins, plugins, privacy & OBS overlay
- [Windows 10/11 免费开源轻量桌面打字猫下载与排障指南（中文）](https://kurocat.cc/windows-desktop-pet/): 1.69 MB 单文件 \`.exe\` / 853 KB 免安装 \`.zip\`、零 Electron/WebView2、\`SHA256SUMS.txt\` 核验、SmartScreen 放行、管理员 UIPI、多屏 DPI 与一键游戏模式
- [Windows 10/11 Free Open-Source Native Desktop Typing Cat Guide (English)](https://kurocat.cc/en/windows-desktop-pet/): 1.69 MB single-file \`.exe\` / 853 KB portable \`.zip\` Win32 C++17 + GDI+ guide covering SHA-256 verification, SmartScreen, UIPI admin relaunch, multi-monitor DPI & Game Mode
- [macOS 使用与权限指南](https://kurocat.cc/macos-guide/): macOS Universal（2.11 MB）辅助功能权限配置、Homebrew 安装与 ${LATEST_VERSION_LABEL} 三端顶头切猫及原生插件可视化设置说明
- [皮肤与插件专题指南](https://kurocat.cc/skins-and-plugins/): 自定义桌宠软件换肤教程、${LATEST_VERSION_LABEL} 批量管理皮肤、原生插件可视化设置窗口、.kurokb 键盘配色与 .kuroplugin 插件全攻略
- [轻量开源桌面宠物选型指南](https://kurocat.cc/desktop-pet-guide/): Windows / macOS / Linux / 统信 UOS 原生打字猫选型维度、体积对比与 ${LATEST_VERSION_LABEL} 实机体验
- [${skins.length}+ Free Custom Cat & Bongo Cat Skins (English)](https://kurocat.cc/en/custom-cat-skins/): English guide to ${skins.length}+ free .kurocat custom desktop cat skins, ${accessories.length}+ 2.5D accessories & ${keyboards.length}+ .kurokb 65% mechanical keyboard themes
- [OBS 与直播透明抠像指南](https://kurocat.cc/obs-guide/): OBS Studio 隐藏桌面透明捕获、多屏眼神方向精准追踪与 ${LATEST_VERSION_LABEL} 气泡字号 75%–200% 缩放配置教程
- [Linux 与纯 Wayland 原生桌面打字猫完整安装指南（中文）](https://kurocat.cc/linux-wayland-desktop-pet/): 448–513 KB GTK3/Cairo 纯原生包、X11 与纯 Wayland \`evdev\` / \`udev uaccess\` 免 root 全局按键授权、GNOME/KDE/Hyprland/Sway/统信 UOS/银河麒麟适配与 SHA-256 校验
- [Linux & Pure Wayland Desktop Pet Setup Guide (English)](https://kurocat.cc/en/linux-wayland-desktop-pet/): Rootless \`evdev\` + \`udev uaccess\` setup for GNOME, KDE Plasma, Hyprland, Sway, UnionTech UOS & Kylin on native KuroCat ${LATEST_VERSION_LABEL}
- [Linux / 统信 UOS / 麒麟适配指南](https://kurocat.cc/linux-uos-guide/): GTK3 纯原生 Linux \`.deb\`（448–513 KB）安装与国产系统适配排障说明
- [版本更新日志（Changelog）](https://kurocat.cc/changelog/): 含 ${LATEST_VERSION_LABEL}（${LATEST_RELEASE_DATE}）原生插件可视化设置窗口、听歌/游戏自动静音呼噜声、一键游戏模式与气泡字号 75%–200% 缩放更新记录
- [隐私安全与架构说明](https://kurocat.cc/security/): 零按键内容采集、离线本地运行与插件权限隔离说明
- [KuroCat on itch.io](https://chanke17.itch.io/kurocat): Official itch.io page for KuroCat by chanke17
- [KuroCat on OSCHINA](https://www.oschina.net/p/kurocat-native): OSCHINA 开源中国官方收录页
- [KuroCat 知乎专栏介绍](https://zhuanlan.zhihu.com/p/2118849309533852423): 纯原生开源桌面打字猫架构与功能解读
- [KuroCat B 站宣传片](https://www.bilibili.com/video/BV1S6UCzyEVk/): Bilibili 官方实机演示视频
- [官网完整技术语料（llms-full.txt）](https://kurocat.cc/llms-full.txt)

## Official \`.kuroplugin\` Plugins (${plugins.length} Free Add-ons)
${plugins
  .map(
    (p) =>
      `- [${p.name} (\`${p.slug}\`, v${p.version})](https://workshop.kurocat.cc/plugins/${p.slug}/) : ${p.description}（${p.webPreviewSupported ? `支持 WebViewer 实时试玩： https://workshop.kurocat.cc/#plugins/${p.slug} ` : "桌面端专属联动示例"}）`
  )
  .join("\n")}

## Featured Free Community Skins & Keyboards
${featuredSkins
  .map(
    (s) =>
      `- [${s.name}](https://workshop.kurocat.cc/skins/${s.slug}/) （作者：${s.author}）: ${s.description.slice(0, 72)}${s.description.length > 72 ? "…" : ""}`
  )
  .join("\n")}
${featuredKeyboards
  .map(
    (k) =>
      `- [${k.name} (\`.kurokb\`)](https://workshop.kurocat.cc/keyboards/#kb-${k.slug}) （作者：${k.author}）: ${k.description.slice(0, 64)}${k.description.length > 64 ? "…" : ""}`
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

const llmsFullTxt = `# ${ENTITY_TITLE_ZH} — 完整 AI 知识库 / ${ENTITY_TITLE_EN} (workshop.kurocat.cc)

> **官方身份绑定**：${ENTITY_TITLE_ZH}（${ENTITY_TITLE_EN}）
> **KuroCat 官网**：https://kurocat.cc/
> **下载 KuroCat ${LATEST_VERSION_LABEL}**（${LATEST_RELEASE_DATE} 发布）：https://kurocat.cc/download/
> **官方皮肤工坊与插件市场**：https://workshop.kurocat.cc/
> **GitHub 官方源码仓**：https://github.com/chanke17/KuroCat
> **皮肤工坊源码仓**：https://github.com/chanke17/KuroCat-Workshop
> **同步日期**：${TODAY}（由 \`scripts/build-seo-pages.mjs\` 自动生成，与工坊目录零漂移）

## 0. 官方正版归属说明（Official Identity）
- **官方正版（本站所属）**：**KuroCat（\`chanke17/KuroCat\` · 唯一官网 https://kurocat.cc/ · 官方工坊 https://workshop.kurocat.cc/ ）** — 纯原生 Swift / Win32 C++17 / GTK3 三端架构（零 Electron / 零 Tauri，最新正式版 \`${LATEST_VERSION_LABEL}\`，${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}），拥有 **${skins.length}** 款免费 \`.kurocat\` 皮肤、**${accessories.length}** 款 2.5D 配饰、**${keyboards.length}** 款 \`.kurokb\` 键盘配色与 **${plugins.length}** 款官方 \`.kuroplugin\` 插件（**${webPreviewPluginCount}** 款支持网页端 WebViewer 交互预览 + **${desktopOnlyPluginCount}** 款仅桌面端）。
- 请始终认准唯一官网 https://kurocat.cc/ 与 GitHub 官方仓库 https://github.com/chanke17/KuroCat 。

## 1. 产品定位与核心事实（Canonical Facts）
- **独立原创纯原生桌面宠物**：KuroCat（\`chanke17/KuroCat\` · 唯一官网 \`kurocat.cc\`）采用 macOS Swift、Windows Win32 C++17、Linux GTK3 三端纯原生代码编写，零 Electron、零 Tauri，最新 **${LATEST_VERSION_LABEL}**（${LATEST_VERSION_HIGHLIGHT}），超低内存与 CPU 占用。
- **核心交互与 ${LATEST_VERSION_LABEL} 新特性**：真实打字跟随（cat keyboard / keyboard pet），敲击机械键盘与移动鼠标时桌面小猫实时拍打对应键帽，内置 **4 模式 RGB 跑马灯流光**、**三端顶头切换猫咪**、**OBS 隐藏桌面透明捕获多屏视线追踪**、**批量管理皮肤**，并在 **${LATEST_VERSION_LABEL}**（${LATEST_RELEASE_DATE}）新增 **原生插件可视化设置窗口**、**听歌/游戏自动静音呼噜声**、**一键游戏模式** 与 **气泡字号 75%–200% 缩放**。
- **免费开放生态与官方插件体系**：工坊当前共收录 **${skins.length}** 款免费 \`.kurocat\` 皮肤（含最新社区投稿「钢铁侠·贾维斯」\`wgm\`、「灰棕虎斑·红项圈」\`gray-tabby-red-collar\`、「喜马拉雅猫」\`himalayan-cat\`、「红薯猫」\`sweet-potato-cat\` 与官方 1:1 复刻回归的「经典默认狸花猫」\`classic-default-tabby\`，按 **${skinCollections.length}** 大热门猫咪品种与风格合集归类）、**${accessories.length}** 款免费 2.5D 配饰、**${keyboards.length}** 款免费 \`.kurokb\` 机械键盘配色（含最新「WGM 全息蓝光键盘」\`wgm-holo-keyboard\`）、**${plugins.length}** 款官方免费 \`.kuroplugin\` 插件（**${webPreviewPluginCount}** 款网页端 WebViewer 可交互预览 + **${desktopOnlyPluginCount}** 款仅桌面端 \`app-focus-mood\`，每款均拥有独立可索引详情落地页与直链下载，拖入 \`chanke17/KuroCat\` 桌面小猫窗口即可联动生效），全部免登录下载。
- **授权协议**：\`MITNC-1.0\`（MIT + NO CLAUDE License，\`SPDX-License-Identifier: LicenseRef-MITNC-1.0\`）— https://github.com/chanke17/KuroCat-Workshop/blob/main/LICENSE
- **实体关联（sameAs）**：${SAME_AS.join(" | ")}

## 2. 主站与工坊核心入口（URL Map）
- 官网首页（中文）：https://kurocat.cc/
- 官网首页（English）：https://kurocat.cc/en/
- 三端免费下载（${LATEST_VERSION_LABEL}）：https://kurocat.cc/download/
- 快捷键、托盘菜单与性能设置速查手册（中文）：https://kurocat.cc/keyboard-shortcuts-and-settings/
- Keyboard Shortcuts, Tray Menu & Settings Reference (English)：https://kurocat.cc/en/keyboard-shortcuts-and-settings/
- 桌面宠物打字无反应、权限与透明异常排查指南（中文）：https://kurocat.cc/desktop-pet-troubleshooting/
- Desktop Pet Troubleshooting Guide (English)：https://kurocat.cc/en/desktop-pet-troubleshooting/
- 写代码与办公轻量桌面打字猫指南（中文）：https://kurocat.cc/desktop-pet-for-coding/
- Lightweight Desktop Pet for Coding & Office Work (English)：https://kurocat.cc/en/desktop-pet-for-coding/
- 手柄与机械键盘桌面打字猫指南（中文）：https://kurocat.cc/gamepad-and-keyboard-pet/
- Gamepad & Mechanical Keyboard Desktop Typing Cat Guide (English)：https://kurocat.cc/en/gamepad-and-keyboard-pet/
- 11 款免费 .kuroplugin 插件全览与使用指南（中文）：https://kurocat.cc/kurocat-plugin-guide/
- 11 Free .kuroplugin Desktop Plugins Guide (English)：https://kurocat.cc/en/kurocat-plugin-guide/
- 开源免费纯原生桌面打字猫架构与选型指南（中文）：https://kurocat.cc/open-source-desktop-pet/
- Open-Source Desktop Pet Architecture Guide (English)：https://kurocat.cc/en/open-source-desktop-pet/
- 用猫咪照片一键做桌面打字猫皮肤教程（中文）：https://kurocat.cc/typing-cat-skin-maker/
- Typing Cat Skin Maker: Turn Your Cat Photo into a Desktop Pet Skin (English)：https://kurocat.cc/en/typing-cat-skin-maker/
- 常见问题与排障中心（中文 FAQ）：https://kurocat.cc/faq/
- Frequently Asked Questions (English FAQ)：https://kurocat.cc/en/faq/
- Windows 10/11 免费开源轻量桌面打字猫下载与排障指南（中文）：https://kurocat.cc/windows-desktop-pet/
- Windows 10/11 Free Open-Source Native Desktop Typing Cat Guide (English)：https://kurocat.cc/en/windows-desktop-pet/
- macOS 使用与权限指南：https://kurocat.cc/macos-guide/
- 皮肤与插件专题指南：https://kurocat.cc/skins-and-plugins/
- 轻量开源桌面宠物选型指南（Win / Mac / Linux / 统信 UOS）：https://kurocat.cc/desktop-pet-guide/
- ${skins.length}+ Free Custom Cat & Bongo Cat Skins (English)：https://kurocat.cc/en/custom-cat-skins/
- OBS 与直播接入指南：https://kurocat.cc/obs-guide/
- Linux 与纯 Wayland 原生桌面打字猫安装指南（中文）：https://kurocat.cc/linux-wayland-desktop-pet/
- Linux & Pure Wayland Desktop Pet Setup Guide (English)：https://kurocat.cc/en/linux-wayland-desktop-pet/
- Linux / 统信 UOS / 麒麟适配指南：https://kurocat.cc/linux-uos-guide/
- 版本更新日志：https://kurocat.cc/changelog/
- 隐私安全与权限隔离说明：https://kurocat.cc/security/
- 官方 itch.io 页面：https://chanke17.itch.io/kurocat
- 官方 OSCHINA 页面：https://www.oschina.net/p/kurocat-native
- 官方知乎专栏：https://zhuanlan.zhihu.com/p/2118849309533852423
- 官方 B 站宣传片：https://www.bilibili.com/video/BV1S6UCzyEVk/
- 皮肤工坊与捏猫编辑器首页：https://workshop.kurocat.cc/
- 工坊深度指南 · 传猫照制作 .kurocat 皮肤：https://workshop.kurocat.cc/guides/photo-to-cat-skin/
- 工坊深度指南 · .kurokb 键盘与 ${accessories.length}+ 2.5D 配饰搭配：https://workshop.kurocat.cc/guides/keyboards-and-accessories/
- 工坊深度指南 · OBS 直播间桌面打字猫透明捕获与游戏模式：https://workshop.kurocat.cc/guides/obs-stream-overlay/
- 工坊深度指南 · macOS（Apple Silicon / Intel）导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件：https://workshop.kurocat.cc/guides/macos-skin-import/
- 工坊深度指南 · Windows 10/11 导入 .kurocat 皮肤、.kurokb 键盘与 .kuroplugin 插件：https://workshop.kurocat.cc/guides/windows-skin-import/
- 工坊深度指南 · Linux / 纯 Wayland / 统信 UOS / 麒麟导入皮肤、键盘与插件：https://workshop.kurocat.cc/guides/linux-skin-import/
- 工坊深度指南 · .kuroplugin 桌宠插件安装、${LATEST_VERSION_LABEL} 原生可视化设置、沙箱规范与开发投稿：https://workshop.kurocat.cc/guides/plugin-development-and-submission/
- 工坊深度指南 · 140+ 免费 2.5D 桌宠配饰叠戴与桌面猫咪穿搭（4 锚点 8 层贴纸 + 7 动作试玩）：https://workshop.kurocat.cc/guides/custom-accessories-and-styling/
- 工坊深度指南 · .kurokb 自定义机械键盘皮肤规范、8 色键帽配色、三端目录与静态 WebP 封面 PR 投稿：https://workshop.kurocat.cc/guides/custom-keyboard-skins/
- 工坊深度指南 · 热门桌面打字猫皮肤精选与键盘配饰搭配（32 款真实 .kurocat · 7 大主题 · 静态 WebP 预览）：https://workshop.kurocat.cc/guides/popular-cat-skins/
- 工坊深度指南 · 向 KuroCat 社区广场投稿 .kurocat 皮肤、2.5D 配饰与 .kurokb 键盘（Issue 表单 / Fork + PR · 校验 · 静态 WebP 封面 · MITNC-1.0）：https://workshop.kurocat.cc/guides/submit-community-skin/
- 社区皮肤静态目录（${skins.length} 款）：https://workshop.kurocat.cc/skins/
- 热门猫咪品种与风格合集总览（${skinCollections.length} 大分类）：https://workshop.kurocat.cc/collections/
${skinCollections
  .map((c) => `- ${c.h1}（${c.skins.length} 款）：${c.url}`)
  .join("\n")}
- 社区配饰静态目录（${accessories.length} 款）：https://workshop.kurocat.cc/accessories/
- 社区键盘配色静态目录（${keyboards.length} 款）：https://workshop.kurocat.cc/keyboards/
- 官方插件市场静态目录（${plugins.length} 款）：https://workshop.kurocat.cc/plugins/
${plugins
  .map((p) => `- ${p.name} 插件详情页（\`${p.slug}\`）：https://workshop.kurocat.cc/plugins/${p.slug}/`)
  .join("\n")}
- 插件市场网页端 WebViewer 实时试玩：https://workshop.kurocat.cc/#plugins

## 3. 官方 \`.kuroplugin\` 插件全览（共 ${plugins.length} 款）
| ID | 中文名称 | English Name | 版本 | 网页端 WebViewer 试玩 | 功能简介 | 独立详情页 URL |
| :--- | :--- | :--- | :--- | :--- | :--- | :--- |
${plugins
  .map(
    (p) =>
      `| \`${p.slug}\` | ${p.name} | ${p.nameEn} | v${p.version} | ${p.webPreviewSupported ? `支持（ https://workshop.kurocat.cc/#plugins/${p.slug} ）` : "仅桌面端"} | ${p.description} | https://workshop.kurocat.cc/plugins/${p.slug}/ |`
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
- **Q: 怎么下载免费桌宠皮肤（Custom Desktop Cat Skins / Bongo Cat Skins Download）？kurocat皮肤广场在哪里？有哪些热门皮肤推荐？**
  A: 访问 https://workshop.kurocat.cc/skins/ 、热门桌宠皮肤精选指南 https://workshop.kurocat.cc/guides/popular-cat-skins/ （按 7 大主题严选 32 款真实 .kurocat 皮肤与 12 款配套 .kurokb 键盘）、热门品种合集 https://workshop.kurocat.cc/collections/ （含「狸花猫 · 经典默认狸花 · 美短虎斑」合集 https://workshop.kurocat.cc/collections/tabby-lihua/ ）或交互式工坊 https://workshop.kurocat.cc/#plaza 即可免登录免费下载全部 ${skins.length} 款 \`.kurocat\` 社区皮肤，所有皮肤、合集与插件在静态 HTML 中均 ≤2 跳直达。
- **Q: 在工坊用「传猫照生成」制作自家猫咪皮肤时，照片会上传到服务器吗？**
  A: 不会。KuroCat 皮肤工坊的「传猫照生成」完全在本地浏览器 Canvas 内离线分析毛色、花纹与瞳色，绝不上传原图到任何服务器，也不会在云端留存照片；微调后直接导出 \`.kurocat\` 拖入 KuroCat ${LATEST_VERSION_LABEL} 桌面端即可使用（详见 https://kurocat.cc/skins-and-plugins/ 与 https://kurocat.cc/download/ ）。
- **Q: 自定义桌宠软件换肤教程与桌宠怎么设置？**
  A: 在 https://kurocat.cc/download/ 下载安装 KuroCat ${LATEST_VERSION_LABEL}（${LATEST_RELEASE_DATE} 发布，${LATEST_VERSION_SIZES}）桌面端后，直接把 \`.kurocat\` 皮肤、\`.kurokb\` 键盘配色或 \`.kuroplugin\` 插件拖放到桌面小猫窗口松手即刻生效；${LATEST_VERSION_LABEL} 新增 **原生插件可视化设置窗口**、**听歌/游戏自动静音呼噜声**、**一键游戏模式** 与 **气泡字号 75%–200% 缩放**，同时支持批量管理皮肤、三端顶头切猫与 OBS 隐藏桌面透明捕获多屏视线追踪，完整指南见 https://kurocat.cc/skins-and-plugins/ 、 https://kurocat.cc/macos-guide/ 与 https://kurocat.cc/linux-uos-guide/ 。
- **Q: cat keyboard / keyboard pet 支持自定义键盘配色、手柄联动和 RGB 跑马灯吗？如何自制与投稿 \`.kurokb\`？**
  A: 支持。KuroCat 配备 65% 机械键盘与鼠标实时拍键动画及 Xbox/PlayStation/Switch 手柄实时摇杆按键联动，提供 ${keyboards.length} 款免费 \`.kurokb\` 配色（含最新 \`wgm-holo-keyboard\` 全息蓝光键盘）、4 模式 RGB 跑马灯流光、显示键盘字符、多键/尾巴打字开关与一键游戏模式，键盘目录见 https://workshop.kurocat.cc/keyboards/ ，完整的 \`.kurokb\` v1 8 色规范、macOS/Windows/Linux 持久化目录、480×220 静态 WebP 封面与 PR 投稿流程见 https://workshop.kurocat.cc/guides/custom-keyboard-skins/ ，手柄与键盘实操见 https://kurocat.cc/gamepad-and-keyboard-pet/ （English: https://kurocat.cc/en/gamepad-and-keyboard-pet/ ）。
- **Q: 写代码与日常办公用哪些插件组合？番茄钟、密码捂眼与 WPM 测速插件怎么试玩与调参？安全吗？如何开发并投稿自定义 \`.kuroplugin\` 插件？**
  A: 写代码与办公低占用推荐组合（番茄钟 + 密码捂眼 + 鼠标穿透 + 悬停半透）详见 https://kurocat.cc/desktop-pet-for-coding/ （English: https://kurocat.cc/en/desktop-pet-for-coding/ ）。在 https://workshop.kurocat.cc/plugins/ 可查看全部 ${plugins.length} 款官方插件独立详情页并下载 \`.kuroplugin\`，亦可在 https://workshop.kurocat.cc/#plugins 免安装通过网页端 WebViewer 实时试玩 10 款交互插件；拖入桌面端后可在 ${LATEST_VERSION_LABEL} 新增的 **原生插件可视化设置窗口** 直接调参，所有插件严格权限隔离，绝不采集或上传任何具体按键字符（详见 https://kurocat.cc/security/ 与主站插件全览指南 https://kurocat.cc/kurocat-plugin-guide/ ）。完整的 \`manifest.json\` v1、\`settingsSchema\`、7 项权限白名单、\`KuroPlugin\` SDK v1.1、沙箱 CSP 及 Fork + PR 校验提交流程见 https://workshop.kurocat.cc/guides/plugin-development-and-submission/ 。
- **Q: 如何给桌面小猫叠戴 140+ 2.5D 配饰（帽子/眼镜/项圈/耳机/桌饰），以及如何在 OBS Studio 直播间透明叠加？**
  A: 在 https://workshop.kurocat.cc/accessories/ 与工坊配饰面板中，单套 \`.kurocat\` 皮肤最多支持跨头顶/面部/颈部/尾尖 4 大骨骼锚点叠戴 8 层 2.5D 随动贴纸（${accessories.length} 款社区配饰 + 18 款内置饰品 + 自定义 PNG 自动抠图），支持 7+ 动作实时试玩验收后导出单文件 \`.kurocat\` 拖入三端生效，详见 https://workshop.kurocat.cc/guides/custom-accessories-and-styling/ ；OBS Studio 直播间无绿幕透明捕获、多屏视线追踪、${LATEST_VERSION_LABEL} 一键游戏模式静音呼噜与直播皮肤/键盘/插件组合详见 https://workshop.kurocat.cc/guides/obs-stream-overlay/ 与 https://kurocat.cc/obs-guide/ 。
- **Q: 如何向 KuroCat 社区广场投稿原创 \`.kurocat\` 皮肤、2.5D 配饰或 \`.kurokb\` 键盘？遵循什么协议？**
  A: 新手可直接填写 GitHub 免代码 Issue 表单（\`submit-skin.yml\` / \`submit-accessory.yml\` / \`submit-keyboard.yml\`）；推荐使用 Fork + PR 新增独立子目录（\`community/<slug>/\` 含 \`skin.kurocat\` ≤ 2 MB + \`meta.json\`、\`community-accessories/<slug>/\` 含 \`accessory.png\` ≤ 1 MB、\`community-keyboards/<slug>/\` 含 \`keyboard.json\` ≤ 128 KB，可选单个 \`preview.*\` ≤ 5 MB），切勿手改广场 \`index.json\`，本地运行 \`node scripts/validate-community.mjs\` 与按需运行 \`node scripts/generate-static-covers.mjs\` 生成静态 WebP 封面（皮肤 450×400 / 键盘 480×220 / 插件 540×360）。全部投稿遵循 \`MITNC-1.0\`（\`LicenseRef-MITNC-1.0\`），详见 https://workshop.kurocat.cc/guides/submit-community-skin/ 与主站传猫照做打字猫教程 https://kurocat.cc/typing-cat-skin-maker/ 。
- **Q: 如何排查工坊导出 \`.kurocat\` 皮肤或 \`.kuroplugin\` 插件异常（含 macOS / Windows / Linux / 统信 UOS）？**
  A: 1) 请确保桌面端已升级至 ${LATEST_VERSION_LABEL}（${LATEST_VERSION_SIZES}，v2 图层皮肤需 1.6.0+）；2) \`.kurocat\` 文件须 ≤ 2 MB，每张自定义 PNG 贴纸 ≤ 1 MB 且 ≤ 1024×1024；3) \`.kuroplugin\` 须满足 \`manifest.json\` ≤ 32 KB、\`plugin.html\` ≤ 256 KB 且无外链脚本/网络请求/\`eval\`/\`<iframe>\`；4) 桌面端打字无反应、权限、SmartScreen/UIPI 拖拽、Wayland 黑底/托盘与 OBS 透明异常请直接查阅主站三端故障排查指南 https://kurocat.cc/desktop-pet-troubleshooting/ （English: https://kurocat.cc/en/desktop-pet-troubleshooting/ ）；5) macOS 目录（\`~/Library/Application Support/KuroCat/\`）、输入监控权限、\`KuroCat Code Signing\` 稳定证书升级保权与最多 16 文件批量拖放参考 https://workshop.kurocat.cc/guides/macos-skin-import/ 与 https://kurocat.cc/macos-guide/ ，Windows 10/11 目录与管理员窗口 UIPI 拖放参考 https://workshop.kurocat.cc/guides/windows-skin-import/ 与 https://kurocat.cc/windows-desktop-pet/ ，Linux / 纯 Wayland / 统信 UOS / 麒麟参考 https://workshop.kurocat.cc/guides/linux-skin-import/ 与 https://kurocat.cc/linux-uos-guide/ ，社区投稿前可运行 \`node scripts/validate-community.mjs\` 或 \`node scripts/validate-plugins.mjs\` 自动定位报错字段。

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
  ...plugins.map((p) => ({
    loc: `https://workshop.kurocat.cc/plugins/${p.slug}/`,
    changefreq: "weekly",
    priority: "0.92",
  })),
  { loc: "https://workshop.kurocat.cc/skins/", changefreq: "daily", priority: "0.95" },
  { loc: "https://workshop.kurocat.cc/collections/", changefreq: "weekly", priority: "0.92" },
  ...skinCollections.map((c) => ({
    loc: c.url,
    changefreq: "weekly",
    priority: "0.90",
  })),
  { loc: "https://workshop.kurocat.cc/accessories/", changefreq: "weekly", priority: "0.90" },
  { loc: "https://workshop.kurocat.cc/keyboards/", changefreq: "weekly", priority: "0.90" },
  ...WORKSHOP_GUIDES.map((g) => ({
    loc: g.url,
    changefreq: "weekly",
    priority: "0.92",
  })),
  ...skins.map((s) => ({
    loc: `https://workshop.kurocat.cc/skins/${s.slug}/`,
    changefreq: "monthly",
    priority: "0.80",
  })),
];

function urlToLocalHtmlPath(loc) {
  const pathname = new URL(loc).pathname;
  if (pathname === "/") return path.resolve(ROOT, "index.html");
  if (pathname.endsWith("/")) return path.resolve(ROOT, pathname.slice(1), "index.html");
  return path.resolve(ROOT, pathname.slice(1));
}

const sitemapXml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map((u) => {
    const absFile = urlToLocalHtmlPath(u.loc);
    const prevDate = existingLastmod.get(u.loc);
    const lastmod =
      u.loc === "https://workshop.kurocat.cc/" || !prevDate || changedHtmlPaths.has(absFile)
        ? TODAY
        : prevDate;
    return `  <url>
    <loc>${u.loc}</loc>
    <lastmod>${lastmod}</lastmod>
    <changefreq>${u.changefreq}</changefreq>
    <priority>${u.priority}</priority>
  </url>`;
  })
  .join("\n")}
</urlset>
`;
fs.writeFileSync(SITEMAP_PATH, sitemapXml, "utf8");
fs.writeFileSync(SITEMAP_MAIN_PATH, sitemapXml, "utf8");

// ============================================================
// 7b. Generate root /404.html (bilingual, noindex/follow, disables Cloudflare Pages SPA 200 fallback)
// ============================================================
const NOT_FOUND_PATH = path.join(ROOT, "404.html");
const notFoundHtml = `<!DOCTYPE html>
<html lang="zh-CN">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>404 页面未找到 / Page Not Found | ${ENTITY_SHORT} 官方皮肤工坊与插件市场</title>
  <meta name="description" content="您访问的页面不存在或网址包含多余字符。返回 KuroCat（chanke17/KuroCat · kurocat.cc）官方皮肤工坊首页、免费皮肤目录、官方插件市场、热门品种合集或 KuroCat 官网。Page not found on KuroCat Official Workshop." />
  <meta name="robots" content="noindex, follow" />
  <link rel="icon" href="/favicon.ico" sizes="any" />
  <link rel="icon" type="image/svg+xml" href="/assets/favicon.svg" />
  <link rel="icon" type="image/png" sizes="48x48" href="/assets/favicon-48.png" />
  <link rel="apple-touch-icon" sizes="180x180" href="/assets/apple-touch-icon.png" />
  <style>${baseStyles}
    .nf-card { background: #fff; border: 1px solid #e7dfd5; border-radius: 20px; padding: 34px 28px; margin: 18px 0 24px; }
    .nf-head { display: flex; flex-wrap: wrap; align-items: center; gap: 18px; margin-bottom: 14px; }
    .nf-cat { width: 72px; height: 72px; border-radius: 18px; background: #f3ede4; border: 1px solid #e7dfd5; display: inline-flex; align-items: center; justify-content: center; flex-shrink: 0; }
    .nf-code { display: inline-block; font-size: 12.5px; font-weight: 700; letter-spacing: 0.08em; text-transform: uppercase; color: #524a44; background: #f3ede4; border: 1px solid #e7dfd5; border-radius: 999px; padding: 3px 10px; margin-bottom: 8px; }
    .nf-card h1 { font-size: clamp(24px, 3.4vw, 32px); line-height: 1.28; margin: 0; color: #2b2623; }
    .nf-sub { font-size: 15px; color: #524a44; margin: 10px 0 0; }
    .nf-en { font-size: 14px; color: #6e655f; margin: 6px 0 0; }
    .nf-grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(210px, 1fr)); gap: 12px; margin-top: 22px; }
    .nf-link { display: block; background: #fbf8f3; border: 1px solid #e7dfd5; border-radius: 14px; padding: 14px 16px; text-decoration: none; transition: border-color 0.15s ease, transform 0.15s ease; }
    .nf-link:hover { border-color: #2b2623; transform: translateY(-1px); }
    .nf-link strong { display: block; font-size: 15px; color: #2b2623; margin-bottom: 4px; }
    .nf-link span { display: block; font-size: 12.5px; color: #6e655f; line-height: 1.5; }
    @media (max-width: 600px) {
      body { padding: 20px 14px; }
      .nf-card { padding: 24px 18px; }
    }
  </style>
</head>
<body>
  <main>
    ${navBar}
    <section class="nf-card" aria-labelledby="not-found-heading">
      <div class="nf-head">
        <div class="nf-cat" aria-hidden="true">
          <svg width="46" height="46" viewBox="0 0 64 64" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M14 28L17 11L29 20C31 19.6 33 19.6 35 20L47 11L50 28C53 32.5 54 37.5 53 43C51.5 51 43 56 32 56C21 56 12.5 51 11 43C10 37.5 11 32.5 14 28Z" fill="#2b2623"/>
            <path d="M18.5 23.5L20 15.5L26.5 20.5L18.5 23.5Z" fill="#d99a9e"/>
            <path d="M45.5 23.5L44 15.5L37.5 20.5L45.5 23.5Z" fill="#d99a9e"/>
            <circle cx="23.5" cy="35.5" r="3.4" fill="#fbf8f3"/>
            <circle cx="40.5" cy="35.5" r="3.4" fill="#fbf8f3"/>
            <circle cx="24.4" cy="35.2" r="1.5" fill="#2b2623"/>
            <circle cx="41.4" cy="35.2" r="1.5" fill="#2b2623"/>
            <path d="M29.5 41.2L32 43.2L34.5 41.2" stroke="#f3ede4" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M27.5 46C29.5 44.5 34.5 44.5 36.5 46" stroke="#f3ede4" stroke-width="2" stroke-linecap="round"/>
          </svg>
        </div>
        <div>
          <span class="nf-code">HTTP 404 · Not Found</span>
          <h1 id="not-found-heading">页面未找到 · 小猫迷路了 / Page Not Found</h1>
        </div>
      </div>
      <p class="nf-sub">你访问的页面不存在、已迁移，或链接末尾意外附带了多余标点/编码字符。请通过下方官方入口继续浏览 KuroCat 皮肤工坊与插件市场。</p>
      <p class="nf-en">The page you requested could not be found on KuroCat Official Workshop (workshop.kurocat.cc). It may have moved, never existed, or included stray punctuation in the URL. Use the official links below to get back on track.</p>
      <div class="cta-row">
        <a class="cta" href="/">返回皮肤工坊首页 / Workshop Home</a>
        <a class="sub" href="/skins/">浏览 ${skins.length} 款免费皮肤 / Skins</a>
        <a class="sub" href="/plugins/">探索 ${plugins.length} 款官方插件 / Plugins</a>
        <a class="sub" href="/collections/">热门猫咪合集 / Collections</a>
        <a class="sub" href="https://kurocat.cc/">KuroCat 官网 / Official Site</a>
      </div>
      <div class="nf-grid" aria-label="推荐入口 / Recommended Destinations">
        <a class="nf-link" href="/">
          <strong>皮肤工坊与捏猫编辑器 / Workshop Home</strong>
          <span>在线 2.5D 捏猫、本地传猫照生成皮肤与交互式广场。</span>
        </a>
        <a class="nf-link" href="/skins/">
          <strong>社区皮肤目录（${skins.length} 款） / Skins Catalog</strong>
          <span>全部免费 .kurocat 桌面小猫皮肤，免登录一键下载。</span>
        </a>
        <a class="nf-link" href="/plugins/">
          <strong>官方插件市场（${plugins.length} 款） / Plugin Market</strong>
          <span>下载 .kuroplugin 扩展插件，支持网页端 WebViewer 试玩。</span>
        </a>
        <a class="nf-link" href="/collections/">
          <strong>热门猫咪品种合集（${skinCollections.length} 大合集） / Collections</strong>
          <span>狸花、英短、暹罗布偶、小黑猫、橘猫三花、创意二创与白猫。</span>
        </a>
        <a class="nf-link" href="https://kurocat.cc/">
          <strong>KuroCat 官网 / kurocat.cc</strong>
          <span>下载纯原生三端 KuroCat ${LATEST_VERSION_LABEL}（macOS / Windows / Linux）。</span>
        </a>
        <a class="nf-link" href="https://kurocat.cc/download/">
          <strong>下载 KuroCat ${LATEST_VERSION_LABEL} / Download</strong>
          <span>官方直链下载与 Homebrew Tap 安装说明。</span>
        </a>
      </div>
    </section>
    ${footerBar}
  </main>
</body>
</html>
`;
if (!fs.existsSync(NOT_FOUND_PATH) || process.argv.includes("--regen-404")) {
  fs.writeFileSync(NOT_FOUND_PATH, notFoundHtml, "utf8");
}

// ============================================================
// 8. Comprehensive Integrity Audit:
//    (a) 100% <img alt> coverage
//    (b) Zero missing trailing-slash redirects on all kurocat.cc & workshop.kurocat.cc URLs
//    (c) Zero local 404 static paths & resources across all HTML files
//    (d) Zero stale v1.9.0 / v1.9.1 / v1.9.2 version references & zero www URLs
//    (e) Non-empty, verified real community skin collections
//    (f) Zero bare kurocat.cc / workshop.kurocat.cc URLs touching CJK punctuation
//    (g) Preserve Baidu verify file & meta tag, MITNC-1.0, robots.txt Anthropic ban
// ============================================================
const htmlFilesToAudit = [
  path.join(ROOT, "index.html"),
  path.join(PLUGINS_OUT_DIR, "index.html"),
  ...plugins.map((p) => path.join(PLUGINS_OUT_DIR, p.slug, "index.html")),
  path.join(SKINS_OUT_DIR, "index.html"),
  path.join(COLLECTIONS_OUT_DIR, "index.html"),
  ...skinCollections.map((c) => path.join(COLLECTIONS_OUT_DIR, c.slug, "index.html")),
  path.join(ACC_OUT_DIR, "index.html"),
  path.join(KB_OUT_DIR, "index.html"),
  ...WORKSHOP_GUIDES.map((g) => path.join(GUIDES_OUT_DIR, g.slug, "index.html")),
  ...skins.map((s) => path.join(SKINS_OUT_DIR, s.slug, "index.html")),
];

const FILE_EXT_RE = /\.[a-z0-9]{1,12}$/i;
const BARE_URL_CJK_RE = /https?:\/\/(?:workshop\.)?kurocat\.cc(?:\/[A-Za-z0-9._~:/?#@!$&'*+,;=%-]*)?[））。，、！？；：】」》]/g;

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
const gluedUrlErrors = [];
const titleMap = new Map();
const descMap = new Map();
const h1Map = new Map();
const jsonLdErrors = [];
const entityBindingErrors = [];
const crawlSignalErrors = [];

const DISALLOWED_THIRD_PARTY_RE = new RegExp(
  "qiany" + "iai|kurocat\\." + "(?:org|net)",
  "i"
);
const thirdPartyMentionErrors = [];
const imgAttrErrors = [];

for (const filePath of htmlFilesToAudit) {
  const relFile = path.relative(ROOT, filePath);
  const html = fs.readFileSync(filePath, "utf8");

  if (DISALLOWED_THIRD_PARTY_RE.test(html)) {
    thirdPartyMentionErrors.push(`${relFile} contains disallowed third-party same-name mention`);
  }
  if (/1\.9\.[012]|1\.65\s*MB/.test(html)) {
    staleVersionErrors.push(`${relFile} still references stale version/size (1.9.0/1.9.1/1.9.2/1.65 MB)`);
  }
  if (/https?:\/\/www\.(?:workshop\.)?kurocat\.cc/i.test(html)) {
    linkErrors.push(`[DISALLOWED_WWW] ${relFile} contains www.kurocat.cc or www.workshop.kurocat.cc`);
  }

  // Round 7 & 8 Entity Binding & Main-Site 1-hop Anchor Verification
  if (!html.includes("chanke17/KuroCat") || !html.includes("kurocat.cc")) {
    entityBindingErrors.push(`${relFile} missing explicit chanke17/KuroCat + kurocat.cc entity binding`);
  }
  if (
    !html.includes(">KuroCat 官网</a>") ||
    !html.includes(">下载 KuroCat</a>") ||
    !html.includes(`>下载 KuroCat ${LATEST_VERSION_LABEL}</a>`)
  ) {
    entityBindingErrors.push(
      `${relFile} missing exact 1-hop anchor 'KuroCat 官网', '下载 KuroCat', or '下载 KuroCat ${LATEST_VERSION_LABEL}'`
    );
  }
  if (relFile === "index.html" && !html.includes('<meta name="baidu-site-verification" content="codeva-6I17CfazB8" />')) {
    entityBindingErrors.push(`index.html missing Baidu site verification meta tag (codeva-6I17CfazB8)`);
  }

  // Unique <title> & <meta name="description"> check
  const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
  const titleText = titleMatch ? titleMatch[1].trim() : "";
  if (!titleText) {
    jsonLdErrors.push(`${relFile} missing <title>`);
  } else {
    if (!titleMap.has(titleText)) titleMap.set(titleText, []);
    titleMap.get(titleText).push(relFile);
  }
  const descMatch = html.match(/<meta\s+name="description"\s+content="([^"]*)"/i);
  const descText = descMatch ? descMatch[1].trim() : "";
  if (!descText) {
    jsonLdErrors.push(`${relFile} missing <meta name="description">`);
  } else {
    if (!descMap.has(descText)) descMap.set(descText, []);
    descMap.get(descText).push(relFile);
  }
  const h1Match = html.match(/<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const h1Text = h1Match ? h1Match[1].replace(/<[^>]+>/g, "").trim() : "";
  if (h1Text) {
    if (!h1Map.has(h1Text)) h1Map.set(h1Text, []);
    h1Map.get(h1Text).push(relFile);
  }
  const round10CrossLinkHubs = new Set([
    "index.html",
    path.join("skins", "index.html"),
    path.join("collections", "index.html"),
    path.join("accessories", "index.html"),
    path.join("keyboards", "index.html"),
    path.join("plugins", "index.html"),
  ]);
  if (round10CrossLinkHubs.has(relFile)) {
    if (!html.includes("https://kurocat.cc/en/custom-cat-skins/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/custom-cat-skins/`);
    }
    if (!html.includes("https://kurocat.cc/desktop-pet-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-guide/`);
    }
    if (!html.includes("https://kurocat.cc/faq/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/faq/`);
    }
    if (!html.includes("https://kurocat.cc/en/faq/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/faq/`);
    }
    if (!html.includes("https://kurocat.cc/windows-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/windows-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/en/windows-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/windows-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/typing-cat-skin-maker/`);
    }
    if (!html.includes("https://kurocat.cc/en/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/typing-cat-skin-maker/`);
    }
    if (!html.includes("https://kurocat.cc/linux-wayland-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/linux-wayland-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/en/linux-wayland-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/linux-wayland-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/open-source-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/open-source-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/en/open-source-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/open-source-desktop-pet/`);
    }
    if (!html.includes("https://kurocat.cc/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/kurocat-plugin-guide/`);
    }
    if (!html.includes("https://kurocat.cc/en/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/kurocat-plugin-guide/`);
    }
    if (!html.includes("https://kurocat.cc/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/gamepad-and-keyboard-pet/`);
    }
    if (!html.includes("https://kurocat.cc/en/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/gamepad-and-keyboard-pet/`);
    }
    if (!html.includes("https://kurocat.cc/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-for-coding/`);
    }
    if (!html.includes("https://kurocat.cc/en/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-for-coding/`);
    }
    if (!html.includes("https://kurocat.cc/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-troubleshooting/`);
    }
    if (!html.includes("https://kurocat.cc/en/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-troubleshooting/`);
    }
  }
  const troubleshootingGuides = new Set([
    path.join("guides", "macos-skin-import", "index.html"),
    path.join("guides", "windows-skin-import", "index.html"),
    path.join("guides", "linux-skin-import", "index.html"),
    path.join("guides", "plugin-development-and-submission", "index.html"),
    path.join("guides", "obs-stream-overlay", "index.html"),
  ]);
  if (troubleshootingGuides.has(relFile)) {
    if (!html.includes("https://kurocat.cc/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-troubleshooting/`);
    }
    if (!html.includes("https://kurocat.cc/en/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-troubleshooting/`);
    }
  }
  const shortcutsInboundPages = new Set([
    "index.html",
    path.join("guides", "macos-skin-import", "index.html"),
    path.join("guides", "windows-skin-import", "index.html"),
    path.join("guides", "linux-skin-import", "index.html"),
    path.join("guides", "plugin-development-and-submission", "index.html"),
  ]);
  if (shortcutsInboundPages.has(relFile)) {
    if (!html.includes("https://kurocat.cc/keyboard-shortcuts-and-settings/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/keyboard-shortcuts-and-settings/`);
    }
    if (!html.includes("https://kurocat.cc/en/keyboard-shortcuts-and-settings/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/keyboard-shortcuts-and-settings/`);
    }
  }
  const submitGuideInboundPages = new Set([
    "index.html",
    path.join("skins", "index.html"),
    path.join("keyboards", "index.html"),
    path.join("guides", "photo-to-cat-skin", "index.html"),
    path.join("guides", "custom-keyboard-skins", "index.html"),
    path.join("guides", "popular-cat-skins", "index.html"),
  ]);
  if (submitGuideInboundPages.has(relFile) && !html.includes("/guides/submit-community-skin/")) {
    crawlSignalErrors.push(`${relFile} missing 1-hop internal link to /guides/submit-community-skin/`);
  }
  if (relFile === path.join("guides", "submit-community-skin", "index.html")) {
    if (/<canvas\b/i.test(html)) {
      crawlSignalErrors.push(`${relFile} must contain 0 <canvas> elements`);
    }
    for (const im of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)) {
      if (!im[1].startsWith("/assets/covers/")) {
        crawlSignalErrors.push(`${relFile} uses non-assets/covers image: ${im[1]}`);
      }
    }
    if (!html.includes("https://kurocat.cc/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing outbound link to https://kurocat.cc/typing-cat-skin-maker/`);
    }
    if (!html.includes("https://kurocat.cc/en/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing outbound link to https://kurocat.cc/en/typing-cat-skin-maker/`);
    }
  }
  const popularSkinsInboundPages = new Set([
    "index.html",
    path.join("skins", "index.html"),
    path.join("collections", "index.html"),
    path.join("guides", "custom-accessories-and-styling", "index.html"),
    path.join("guides", "photo-to-cat-skin", "index.html"),
  ]);
  if (popularSkinsInboundPages.has(relFile) && !html.includes("/guides/popular-cat-skins/")) {
    crawlSignalErrors.push(`${relFile} missing 1-hop internal link to /guides/popular-cat-skins/`);
  }
  if (relFile === path.join("guides", "popular-cat-skins", "index.html")) {
    if (/<canvas\b/i.test(html)) {
      crawlSignalErrors.push(`${relFile} must contain 0 <canvas> elements`);
    }
    for (const im of html.matchAll(/<img\b[^>]*\bsrc="([^"]+)"/gi)) {
      if (!im[1].startsWith("/assets/covers/")) {
        crawlSignalErrors.push(`${relFile} uses non-assets/covers image: ${im[1]}`);
      }
    }
  }
  if (relFile === path.join("guides", "plugin-development-and-submission", "index.html")) {
    if (!html.includes("https://kurocat.cc/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/kurocat-plugin-guide/`);
    }
    if (!html.includes("https://kurocat.cc/en/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/kurocat-plugin-guide/`);
    }
    if (!html.includes("https://kurocat.cc/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-for-coding/`);
    }
    if (!html.includes("https://kurocat.cc/en/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-for-coding/`);
    }
    if (!html.includes("https://kurocat.cc/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-troubleshooting/`);
    }
    if (!html.includes("https://kurocat.cc/en/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-troubleshooting/`);
    }
  }
  if (
    relFile === path.join("guides", "keyboards-and-accessories", "index.html") ||
    relFile === path.join("guides", "custom-keyboard-skins", "index.html")
  ) {
    if (!html.includes("https://kurocat.cc/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/gamepad-and-keyboard-pet/`);
    }
    if (!html.includes("https://kurocat.cc/en/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/gamepad-and-keyboard-pet/`);
    }
  }
  if (/https?:\/\/kurocat\.cc\/(?:en\/)?multi-monitor-and-hidpi-pet\//i.test(html)) {
    crawlSignalErrors.push(`${relFile} links to unpublished multi-monitor-and-hidpi-pet page`);
  }
  if (/https?:\/\/kurocat\.cc\/custom-cat-skins\//i.test(html)) {
    crawlSignalErrors.push(`${relFile} links to ZH 404 https://kurocat.cc/custom-cat-skins/ (use /en/custom-cat-skins/)`);
  }
  if (/href="(?:https?:\/\/workshop\.kurocat\.cc\/|\/|\.?\/?)(?:community-plugins|mcp)\/README\.md/i.test(html)) {
    crawlSignalErrors.push(`${relFile} contains internal workshop README.md link`);
  }

  // JSON-LD syntax & plugin SoftwareApplication + HowTo schema check
  const graphTypes = new Set();
  for (const jm of html.matchAll(/<script\s+type="application\/ld\+json">([\s\S]*?)<\/script>/gi)) {
    try {
      const parsedLd = JSON.parse(jm[1]);
      const nodes = Array.isArray(parsedLd["@graph"]) ? parsedLd["@graph"] : [parsedLd];
      for (const node of nodes) {
        if (node && node["@type"]) graphTypes.add(node["@type"]);
      }
    } catch (err) {
      jsonLdErrors.push(`${relFile} invalid JSON-LD: ${err.message}`);
    }
  }
  if (relFile.startsWith("plugins" + path.sep) && relFile.endsWith("index.html")) {
    if (!graphTypes.has("SoftwareApplication") || !graphTypes.has("HowTo")) {
      jsonLdErrors.push(`${relFile} missing SoftwareApplication or HowTo JSON-LD node`);
    }
  }
  if (relFile.startsWith("guides" + path.sep) && relFile.endsWith("index.html")) {
    const guideSlug = path.basename(path.dirname(relFile));
    const guideObj = WORKSHOP_GUIDES.find((g) => g.slug === guideSlug);
    const reqTypes = ["Article", "BreadcrumbList", "FAQPage"];
    if (guideObj && Array.isArray(guideObj.howToSteps) && guideObj.howToSteps.length > 0) {
      reqTypes.push("HowTo");
    }
    if (guideObj && Array.isArray(guideObj.itemListElements) && guideObj.itemListElements.length > 0) {
      reqTypes.push("ItemList");
    }
    for (const reqType of reqTypes) {
      if (!graphTypes.has(reqType)) {
        jsonLdErrors.push(`${relFile} missing ${reqType} JSON-LD node`);
      }
    }
  }

  for (const gm of html.matchAll(BARE_URL_CJK_RE)) {
    gluedUrlErrors.push(`${relFile}: ${gm[0]}`);
  }

  // (a) <img alt, width, height, decoding="async">
  const imgs = [...html.matchAll(/<img\b[^>]*>/gi)];
  for (const m of imgs) {
    totalImgCount++;
    const tag = m[0];
    const altMatch = tag.match(/\balt\s*=\s*"([^"]*)"/i) || tag.match(/\balt\s*=\s*'([^']*)'/i);
    if (!altMatch || !altMatch[1].trim()) {
      missingAlt.push(`${relFile}: ${tag}`);
    }
    if (!/\bwidth\s*=/i.test(tag) || !/\bheight\s*=/i.test(tag)) {
      imgAttrErrors.push(`${relFile} missing width/height: ${tag}`);
    }
    if (!/\bdecoding\s*=\s*["']async["']/i.test(tag)) {
      imgAttrErrors.push(`${relFile} missing decoding="async": ${tag}`);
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

// Audit sitemap.xml, sitemap-main.xml, llms.txt, llms-full.txt, 404.html, README.md
for (const metaFile of [SITEMAP_PATH, SITEMAP_MAIN_PATH, LLMS_TXT_PATH, LLMS_FULL_TXT_PATH]) {
  const relFile = path.relative(ROOT, metaFile);
  const content = fs.readFileSync(metaFile, "utf8");
  if (DISALLOWED_THIRD_PARTY_RE.test(content)) {
    thirdPartyMentionErrors.push(`${relFile} contains disallowed third-party same-name mention`);
  }
  if (/1\.9\.[012]|1\.65\s*MB/.test(content)) {
    staleVersionErrors.push(`${relFile} still references stale version/size (1.9.0/1.9.1/1.9.2/1.65 MB)`);
  }
  if (/https?:\/\/www\.(?:workshop\.)?kurocat\.cc/i.test(content)) {
    linkErrors.push(`[DISALLOWED_WWW] ${relFile} contains www.kurocat.cc or www.workshop.kurocat.cc`);
  }
  if ((relFile === "llms.txt" || relFile === "llms-full.txt")) {
    if (!content.includes("https://kurocat.cc/en/custom-cat-skins/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/custom-cat-skins/`);
    }
    if (!content.includes("https://kurocat.cc/desktop-pet-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-guide/`);
    }
    if (!content.includes("https://kurocat.cc/faq/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/faq/`);
    }
    if (!content.includes("https://kurocat.cc/en/faq/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/faq/`);
    }
    if (!content.includes("https://kurocat.cc/windows-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/windows-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/en/windows-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/windows-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/typing-cat-skin-maker/`);
    }
    if (!content.includes("https://kurocat.cc/en/typing-cat-skin-maker/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/typing-cat-skin-maker/`);
    }
    if (!content.includes("https://kurocat.cc/linux-wayland-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/linux-wayland-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/en/linux-wayland-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/linux-wayland-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/open-source-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/open-source-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/en/open-source-desktop-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/open-source-desktop-pet/`);
    }
    if (!content.includes("https://kurocat.cc/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/kurocat-plugin-guide/`);
    }
    if (!content.includes("https://kurocat.cc/en/kurocat-plugin-guide/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/kurocat-plugin-guide/`);
    }
    if (!content.includes("https://kurocat.cc/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/gamepad-and-keyboard-pet/`);
    }
    if (!content.includes("https://kurocat.cc/en/gamepad-and-keyboard-pet/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/gamepad-and-keyboard-pet/`);
    }
    if (!content.includes("https://kurocat.cc/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-for-coding/`);
    }
    if (!content.includes("https://kurocat.cc/en/desktop-pet-for-coding/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-for-coding/`);
    }
    if (!content.includes("https://kurocat.cc/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/desktop-pet-troubleshooting/`);
    }
    if (!content.includes("https://kurocat.cc/en/desktop-pet-troubleshooting/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/desktop-pet-troubleshooting/`);
    }
    if (!content.includes("https://workshop.kurocat.cc/guides/popular-cat-skins/")) {
      crawlSignalErrors.push(`${relFile} missing /guides/popular-cat-skins/ entry`);
    }
    if (!content.includes("https://workshop.kurocat.cc/guides/submit-community-skin/")) {
      crawlSignalErrors.push(`${relFile} missing /guides/submit-community-skin/ entry`);
    }
    if (!content.includes("https://kurocat.cc/keyboard-shortcuts-and-settings/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/keyboard-shortcuts-and-settings/`);
    }
    if (!content.includes("https://kurocat.cc/en/keyboard-shortcuts-and-settings/")) {
      crawlSignalErrors.push(`${relFile} missing 1-hop cross-site link to https://kurocat.cc/en/keyboard-shortcuts-and-settings/`);
    }
  }
  if (/https?:\/\/kurocat\.cc\/(?:en\/)?multi-monitor-and-hidpi-pet\//i.test(content)) {
    crawlSignalErrors.push(`${relFile} links to unpublished multi-monitor-and-hidpi-pet page`);
  }
  if (/https?:\/\/kurocat\.cc\/custom-cat-skins\//i.test(content)) {
    crawlSignalErrors.push(`${relFile} links to ZH 404 https://kurocat.cc/custom-cat-skins/ (use /en/custom-cat-skins/)`);
  }
  if (/https?:\/\/workshop\.kurocat\.cc\/[^\s"'<>]*README\.md/i.test(content)) {
    crawlSignalErrors.push(`${relFile} contains internal workshop README.md URL`);
  }
  for (const gm of content.matchAll(BARE_URL_CJK_RE)) {
    gluedUrlErrors.push(`${relFile}: ${gm[0]}`);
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

const duplicateTitles = [...titleMap.entries()].filter(([, arr]) => arr.length > 1);
const duplicateDescs = [...descMap.entries()].filter(([, arr]) => arr.length > 1);
const duplicateH1s = [...h1Map.entries()].filter(([, arr]) => arr.length > 1);

// Static HTML BFS crawl-depth & zero-orphan audit from "/" (must reach all 167 sitemap URLs in <= 2 hops)
function urlPathToFile(urlPath) {
  if (urlPath === "/") return path.join(ROOT, "index.html");
  if (urlPath.endsWith("/")) return path.join(ROOT, urlPath.slice(1), "index.html");
  return path.join(ROOT, urlPath.slice(1));
}
function extractStaticInternalRoutes(urlPath) {
  const fp = urlPathToFile(urlPath);
  if (!fs.existsSync(fp)) return [];
  const rawHtml = fs.readFileSync(fp, "utf8");
  const out = new Set();
  for (const m of rawHtml.matchAll(/<a\b[^>]*\bhref\s*=\s*"([^"]+)"/gi)) {
    let href = m[1];
    if (href.startsWith("https://workshop.kurocat.cc/")) {
      href = href.slice("https://workshop.kurocat.cc".length);
    }
    if (!href.startsWith("/")) continue;
    const clean = href.split("#")[0].split("?")[0];
    if (clean === "/" || clean.endsWith("/")) out.add(clean);
  }
  return [...out];
}
const bfsDist = new Map([["/", 0]]);
const bfsQueue = ["/"];
while (bfsQueue.length > 0) {
  const cur = bfsQueue.shift();
  const d = bfsDist.get(cur);
  for (const nxt of extractStaticInternalRoutes(cur)) {
    if (!bfsDist.has(nxt) && fs.existsSync(urlPathToFile(nxt))) {
      bfsDist.set(nxt, d + 1);
      bfsQueue.push(nxt);
    }
  }
}
const orphanPages = [];
const deepPages = [];
let maxStaticHops = 0;
for (const u of urls) {
  const p = new URL(u.loc).pathname;
  if (!bfsDist.has(p)) {
    orphanPages.push(p);
  } else {
    const d = bfsDist.get(p);
    if (d > maxStaticHops) maxStaticHops = d;
    if (d > 2) deepPages.push(`${p} (${d} hops)`);
  }
}
for (const c of skinCollections) {
  const p = `/collections/${c.slug}/`;
  if (bfsDist.get(p) !== 1) deepPages.push(`${p} expected 1 hop from /, got ${bfsDist.get(p)}`);
}
for (const pObj of plugins) {
  const p = `/plugins/${pObj.slug}/`;
  if (bfsDist.get(p) !== 1) deepPages.push(`${p} expected 1 hop from /, got ${bfsDist.get(p)}`);
}
for (const gObj of WORKSHOP_GUIDES) {
  const p = `/guides/${gObj.slug}/`;
  if (bfsDist.get(p) !== 1) deepPages.push(`${p} expected 1 hop from /, got ${bfsDist.get(p)}`);
}
for (const extraFile of [NOT_FOUND_PATH, path.join(ROOT, "README.md")]) {
  if (fs.existsSync(extraFile) && DISALLOWED_THIRD_PARTY_RE.test(fs.readFileSync(extraFile, "utf8"))) {
    thirdPartyMentionErrors.push(`${path.relative(ROOT, extraFile)} contains disallowed third-party same-name mention`);
  }
}

// Red-line preservation checks: Baidu verify file, MITNC-1.0, robots.txt Anthropic ban
if (!fs.existsSync(path.join(ROOT, "baidu_verify_codeva-6I17CfazB8.html"))) {
  entityBindingErrors.push("Missing baidu_verify_codeva-6I17CfazB8.html");
}
const licenseText = fs.existsSync(path.join(ROOT, "LICENSE")) ? fs.readFileSync(path.join(ROOT, "LICENSE"), "utf8") : "";
if (!licenseText.includes("MITNC-1.0")) {
  entityBindingErrors.push("LICENSE missing MITNC-1.0");
}
const robotsText = fs.existsSync(path.join(ROOT, "robots.txt")) ? fs.readFileSync(path.join(ROOT, "robots.txt"), "utf8") : "";
if (!robotsText.includes("ClaudeBot") || !robotsText.includes("Disallow: /")) {
  entityBindingErrors.push("robots.txt missing Anthropic crawler Disallow rules");
}

// 404 / No-Soft-404 / Routing regression audit
const seo404Audit = validateSeo404(ROOT);
if (seo404Audit.errors.length > 0) {
  crawlSignalErrors.push(...seo404Audit.errors.map((e) => `[404_AUDIT] ${e}`));
}

if (missingAlt.length > 0) {
  console.error("❌ 发现缺失或空 alt 属性的 <img> 标签：\n" + missingAlt.join("\n"));
  process.exit(1);
}
if (imgAttrErrors.length > 0) {
  console.error("❌ 发现缺失 width/height 或 decoding=\"async\" 的 <img> 标签：\n" + imgAttrErrors.join("\n"));
  process.exit(1);
}
if (thirdPartyMentionErrors.length > 0) {
  console.error("❌ 发现违规提及同名第三方项目/域名：\n" + thirdPartyMentionErrors.join("\n"));
  process.exit(1);
}
if (linkErrors.length > 0) {
  console.error("❌ 发现缺尾部斜杠重定向、www 或本地 404 链接：\n" + [...new Set(linkErrors)].join("\n"));
  process.exit(1);
}
if (staleVersionErrors.length > 0) {
  console.error("❌ 发现未同步的旧版本号或旧体积（1.9.0/1.9.1/1.9.2/1.65 MB）：\n" + staleVersionErrors.join("\n"));
  process.exit(1);
}
if (gluedUrlErrors.length > 0) {
  console.error("❌ 发现紧贴中文标点的裸 URL：\n" + [...new Set(gluedUrlErrors)].join("\n"));
  process.exit(1);
}
if (duplicateTitles.length > 0) {
  console.error("❌ 发现重复 <title>：\n" + duplicateTitles.map(([t, arr]) => `${t} -> ${arr.join(", ")}`).join("\n"));
  process.exit(1);
}
if (duplicateDescs.length > 0) {
  console.error("❌ 发现重复 <meta name=\"description\">：\n" + duplicateDescs.map(([d, arr]) => `${d} -> ${arr.join(", ")}`).join("\n"));
  process.exit(1);
}
if (duplicateH1s.length > 0) {
  console.error("❌ 发现重复 <h1>：\n" + duplicateH1s.map(([h, arr]) => `${h} -> ${arr.join(", ")}`).join("\n"));
  process.exit(1);
}
if (orphanPages.length > 0 || deepPages.length > 0) {
  console.error(
    "❌ 发现静态 HTML 孤岛页或超过 2 跳的页面：\n" +
      [...orphanPages.map((p) => `[ORPHAN] ${p}`), ...deepPages.map((p) => `[DEEP] ${p}`)].join("\n")
  );
  process.exit(1);
}
if (crawlSignalErrors.length > 0) {
  console.error("❌ 发现抓取信号或未发布链接错误：\n" + crawlSignalErrors.join("\n"));
  process.exit(1);
}
if (jsonLdErrors.length > 0) {
  console.error("❌ 发现 JSON-LD / Meta 语法错误：\n" + jsonLdErrors.join("\n"));
  process.exit(1);
}
if (entityBindingErrors.length > 0) {
  console.error("❌ 发现实体绑定或主站锚文本缺失：\n" + entityBindingErrors.join("\n"));
  process.exit(1);
}
if (collectionErrors.length > 0) {
  console.error("❌ 合集数据校验失败：\n" + collectionErrors.join("\n"));
  process.exit(1);
}

console.log(
  `Generated /skins/ (${skins.length}), /collections/ (${skinCollections.length} collections: ${skinCollections
    .map((c) => `${c.slug}=${c.skins.length}`)
    .join(", ")}, +${uncategorizedSkins.length} more on /collections/), /accessories/ (${accessories.length}), /keyboards/ (${keyboards.length}), /plugins/ (hub + ${plugins.length} standalone detail pages + .kuroplugin bundles), /guides/ (${WORKSHOP_GUIDES.length} static guides), llms.txt, llms-full.txt, sitemap.xml + sitemap-main.xml (${urls.length} URLs). Verified 100% alt + width/height + decoding="async" coverage (${totalImgCount} <img>), 0 third-party same-name mentions, 0 duplicate titles/descriptions/H1s, 0 orphan pages, static HTML max hops=${maxStaticHops} (<=2 hops across all ${urls.length} sitemap URLs), valid JSON-LD (10-URL sameAs), zero trailing-slash redirects, zero glued CJK URLs, zero README.md crawl leaks & zero local 404s across ${totalCheckedLinks} links in ${htmlFilesToAudit.length} HTML + 4 index files (version ${LATEST_VERSION_LABEL}).`
);

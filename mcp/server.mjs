#!/usr/bin/env node
/**
 * KuroCat MCP Server v2.0.0 (Model Context Protocol, JSON-RPC 2.0 over stdio)
 * Zero external runtime dependencies — Node.js 18+ ESM.
 *
 * Single source of truth: loads canonical .kurocat v2 rules from bundled ./spec.js
 * (falling back to ../spec.js when running directly inside the Workshop monorepo).
 * Official Homepage: https://kurocat.cc/
 * Skin Workshop & Plaza: https://workshop.kurocat.cc/
 * Repository: https://github.com/chanke17/KuroCat-Workshop (directory: mcp/)
 */

import fs from "node:fs";
import { mkdir, readdir, readFile, writeFile } from "node:fs/promises";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import vm from "node:vm";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const LOCAL_SPEC_PATH = path.resolve(__dirname, "spec.js");
const PARENT_SPEC_PATH = path.resolve(__dirname, "..", "spec.js");
const SPEC_PATH = fs.existsSync(LOCAL_SPEC_PATH) ? LOCAL_SPEC_PATH : PARENT_SPEC_PATH;

// Load bundled ./spec.js first (for npm pack / npx standalone installs), falling back to ../spec.js in monorepo dev.
export const Spec = (() => {
  const ctx = {
    console,
    atob: (s) => Buffer.from(s, "base64").toString("binary"),
  };
  ctx.window = ctx;
  vm.createContext(ctx);
  vm.runInContext(fs.readFileSync(SPEC_PATH, "utf8"), ctx, { filename: "spec.js" });
  return ctx.KuroSpec;
})();

export const SERVER_INFO = {
  name: "kurocat-mcp",
  version: "2.0.0",
};

const PROTOCOL_VERSION = "2024-11-05";
const WORKSHOP_BASE = "https://workshop.kurocat.cc";
const USER_AGENT = `kurocat-mcp/${SERVER_INFO.version}`;
const HEX_COLOR_RE = /^#([0-9a-fA-F]{6}|[0-9a-fA-F]{8})$/;
const KB_COLOR_KEYS = ["mouseBody", "mouseBorder", "wheel", "base", "deck", "key", "keyBorder", "accent"];
const MAX_SKIN_BYTES = 2 * 1024 * 1024;
const MAX_KB_BYTES = 128 * 1024;

// ---------------------------------------------------------------------------
// Cross-platform KuroCat data directories (matches macOS / Windows / Linux)
// ---------------------------------------------------------------------------
export function getKuroCatDirs() {
  const platform = process.platform;
  const home = os.homedir();
  if (platform === "darwin") {
    const base = path.join(home, "Library", "Application Support", "KuroCat");
    return {
      skinsDir: path.join(base, "skins"),
      keyboardsDir: path.join(base, "keyboards"),
    };
  }
  if (platform === "win32") {
    const appData = process.env.APPDATA || path.join(home, "AppData", "Roaming");
    const base = path.join(appData, "KuroCat");
    return {
      skinsDir: path.join(base, "skins"),
      keyboardsDir: path.join(base, "keyboards"),
    };
  }
  const xdgData = process.env.XDG_DATA_HOME || path.join(home, ".local", "share");
  const xdgConfig = process.env.XDG_CONFIG_HOME || path.join(home, ".config");
  return {
    skinsDir: path.join(xdgData, "kurocat", "skins"),
    keyboardsDir: path.join(xdgConfig, "kurocat", "keyboards"),
  };
}

// Exact FNV-1a 64-bit content hash used by KuroCat native clients
export function fnv1a64Hex(buffer) {
  let h = 1469598103934665603n;
  const prime = 1099511628211n;
  const mask = 0xffffffffffffffffn;
  for (const byte of buffer) {
    h ^= BigInt(byte);
    h = (h * prime) & mask;
  }
  return h.toString(16).padStart(16, "0");
}

function clamp(val, min, max) {
  const n = Number(val);
  if (!Number.isFinite(n)) return min;
  return Math.max(min, Math.min(max, n));
}

function cleanText(str, maxLen = 40) {
  return String(str ?? "")
    .trim()
    .replace(/[\x00-\x1f]/g, "")
    .slice(0, maxLen);
}

// ---------------------------------------------------------------------------
// Strict cross-platform schema validators (.kurocat v1/v2 via spec.js & .kurokb v1)
// ---------------------------------------------------------------------------
export function validateCatSkin(obj) {
  const errors = [];
  const baseCheck = Spec.validateRawSkin(obj);
  if (!baseCheck.ok) {
    errors.push(baseCheck.error);
  }

  // Extra strict checks for v2 extended structures (partGradients, palette unknown hexes, partTextures keys)
  if (obj && typeof obj === "object" && !Array.isArray(obj)) {
    if (obj.partGradients !== undefined && obj.partGradients !== null) {
      if (typeof obj.partGradients !== "object" || Array.isArray(obj.partGradients)) {
        errors.push("partGradients must be an object.");
      } else {
        for (const [sp, g] of Object.entries(obj.partGradients)) {
          if (!Spec.VALID_SPACES.includes(sp)) {
            errors.push(`partGradients.${sp} is not a valid part space (${Spec.VALID_SPACES.join(", ")}).`);
            continue;
          }
          if (!g || typeof g !== "object" || Array.isArray(g)) {
            errors.push(`partGradients.${sp} must be an object with { from, to, stop? }.`);
            continue;
          }
          if (!Spec.isValidHex(g.from)) errors.push(`partGradients.${sp}.from must be #RRGGBB or #RRGGBBAA.`);
          if (!Spec.isValidHex(g.to)) errors.push(`partGradients.${sp}.to must be #RRGGBB or #RRGGBBAA.`);
          if (g.stop !== undefined && (typeof g.stop !== "number" || !Number.isFinite(g.stop) || g.stop < 0 || g.stop > 1)) {
            errors.push(`partGradients.${sp}.stop must be a number in [0, 1].`);
          }
        }
      }
    }

    if (obj.partTextures !== undefined && obj.partTextures !== null && typeof obj.partTextures === "object" && !Array.isArray(obj.partTextures)) {
      for (const k of Object.keys(obj.partTextures)) {
        if (!Spec.PART_TEXTURE_KEYS.includes(k)) {
          errors.push(`partTextures.${k} is not a recognized part texture key.`);
        }
      }
    }
  }

  let bytes = 0;
  try {
    bytes = Buffer.byteLength(JSON.stringify(obj), "utf8");
    if (bytes > MAX_SKIN_BYTES) {
      errors.push(`Serialized size (${bytes} bytes) exceeds 2 MB limit.`);
    }
  } catch (e) {
    errors.push(`Object cannot be serialized as JSON: ${e.message}`);
  }

  const req = errors.length === 0 ? Spec.requiredAppVersion(obj) : null;
  return {
    valid: errors.length === 0,
    errors,
    formatVersion: obj && Number.isInteger(obj.formatVersion) ? obj.formatVersion : null,
    requiredAppVersion: req ? req.version : null,
    sizeBytes: bytes,
  };
}

export function validateKeyboardSkin(obj) {
  const errors = [];
  if (!obj || typeof obj !== "object" || Array.isArray(obj)) {
    return { valid: false, errors: ["Root value must be a JSON object."], sizeBytes: 0 };
  }
  if (obj.formatVersion !== 1) {
    errors.push(`formatVersion must be integer 1 (got ${JSON.stringify(obj.formatVersion)}).`);
  }
  const name = cleanText(obj.name, 40);
  if (!name) errors.push("name is required and cannot be empty.");
  if (typeof obj.name === "string" && obj.name.trim().length > 40) {
    errors.push("name cannot exceed 40 characters.");
  }
  if (obj.author !== undefined && obj.author !== null && typeof obj.author !== "string") {
    errors.push("author must be a string.");
  }
  if (!obj.colors || typeof obj.colors !== "object" || Array.isArray(obj.colors)) {
    errors.push("colors object is required.");
  } else {
    if (!HEX_COLOR_RE.test(String(obj.colors.key || ""))) {
      errors.push(`colors.key must be #RRGGBB or #RRGGBBAA (got ${JSON.stringify(obj.colors.key)}).`);
    }
    for (const k of KB_COLOR_KEYS) {
      if (k === "key") continue;
      const val = obj.colors[k];
      if (val !== undefined && val !== null && !HEX_COLOR_RE.test(String(val))) {
        errors.push(`colors.${k} must be #RRGGBB or #RRGGBBAA (got ${JSON.stringify(val)}).`);
      }
    }
    if (obj.colors.darkText !== undefined && typeof obj.colors.darkText !== "boolean") {
      errors.push("colors.darkText must be a boolean.");
    }
  }
  let bytes = 0;
  try {
    bytes = Buffer.byteLength(JSON.stringify(obj), "utf8");
    if (bytes > MAX_KB_BYTES) {
      errors.push(`Serialized size (${bytes} bytes) exceeds 128 KB limit.`);
    }
  } catch (e) {
    errors.push(`Object cannot be serialized as JSON: ${e.message}`);
  }
  return { valid: errors.length === 0, errors, formatVersion: obj.formatVersion ?? null, sizeBytes: bytes };
}

// ---------------------------------------------------------------------------
// Breed Presets (aligned with Workshop palettes & shape limits)
// ---------------------------------------------------------------------------
const BREED_PRESETS = {
  black: {
    palette: { body: "#181A1F", earInner: "#3A3138", iris: "#C7F03E", nose: "#3A3A40", pawPads: "#3E363E" },
    shape: { build: "standard" },
  },
  siamese: {
    palette: { body: "#EFE5D1", bodyShade: "#DFCFAF", points: "#5A3D2B", pointsMid: "#A27C5A", earInner: "#8B6955", iris: "#5EA3F5", nose: "#493123" },
    shape: { build: "sleek", bodyWidth: 0.94, earSize: 1.06 },
  },
  orange: {
    palette: { body: "#E39B4F", bodyShade: "#CF8138", belly: "#FBF4E8", legs: "#E39B4F", paws: "#FBF4E8", earInner: "#F1B5AA", nose: "#E58B84", pawPads: "#F0A3A0", iris: "#E3A735", stripes: "#B46422" },
    shape: { build: "standard", bodyWidth: 1.15, cheekFullness: 1.12 },
  },
  calico: {
    palette: { body: "#F8F4EC", belly: "#FFFDF9", earOuter: "#2D2A2E", earInner: "#F2B6B0", nose: "#E89292", pawPads: "#F1A6A6", iris: "#D89A32", tail: "#E18D42", tailTip: "#2D2A2E" },
    shape: { build: "standard", cheekFullness: 1.08 },
  },
  tuxedo: {
    palette: { body: "#1E2026", belly: "#F7F6F2", legs: "#1E2026", paws: "#F7F6F2", earInner: "#494048", nose: "#D98E96", pawPads: "#E69BA2", iris: "#E8B938" },
    shape: { build: "standard" },
  },
  britishBlue: {
    palette: { body: "#7E8894", bodyShade: "#697380", earInner: "#A99EA4", nose: "#545C66", pawPads: "#6B6770", iris: "#E4A832" },
    shape: { build: "standard", bodyWidth: 1.22, cheekFullness: 1.22, earSize: 0.88, earPointiness: 0.72 },
  },
  ragdoll: {
    palette: { body: "#F7F3EC", bodyShade: "#ECE4D7", points: "#6D5B50", pointsMid: "#B6A495", belly: "#FFFDF9", paws: "#FFFDF9", earInner: "#D9B9B2", nose: "#E2A2A2", iris: "#74C2F9" },
    shape: { build: "standard", bodyWidth: 1.12, cheekFullness: 1.14, tailThickness: 1.32 },
  },
  tabby: {
    palette: { body: "#8C7D6B", bodyShade: "#756756", belly: "#EFE8DC", paws: "#EFE8DC", earInner: "#C9A59B", nose: "#A96E62", iris: "#C7B24B", stripes: "#4B4136" },
    shape: { build: "standard", bodyWidth: 1.04 },
  },
};

const DEFAULT_KB_COLORS = {
  mouseBody: "#F5F0E6",
  mouseBorder: "#C8BFB0",
  wheel: "#D97736",
  base: "#332E2A",
  deck: "#E8E1D5",
  key: "#FFFDF8",
  keyBorder: "#CFC7B8",
  accent: "#D97736",
  darkText: true,
};

// ---------------------------------------------------------------------------
// Live Community Plaza fetcher (https://workshop.kurocat.cc/)
// ---------------------------------------------------------------------------
async function fetchPlazaCatalog(category) {
  const map = {
    skins: { url: `${WORKSHOP_BASE}/community/index.json`, key: "skins" },
    accessories: { url: `${WORKSHOP_BASE}/community-accessories/index.json`, key: "accessories" },
    keyboards: { url: `${WORKSHOP_BASE}/community-keyboards/index.json`, key: "keyboards" },
    plugins: { url: `${WORKSHOP_BASE}/community-plugins/index.json`, key: "plugins" },
  };
  const target = map[category];
  if (!target) throw new Error(`Unknown plaza category: ${category}`);
  const res = await fetch(target.url, { headers: { "User-Agent": USER_AGENT } });
  if (!res.ok) throw new Error(`HTTP ${res.status} fetching ${target.url}`);
  const data = await res.json();
  return { generatedAt: data.generatedAt || null, items: data[target.key] || [] };
}

// ---------------------------------------------------------------------------
// Tool Definitions
// ---------------------------------------------------------------------------
export const TOOLS = [
  {
    name: "generate_cat_skin",
    description:
      "Design and validate a custom KuroCat .kurocat v2 desktop cat skin (backwards-compatible with v1) supporting all 27 palette keys (coat/head/ears/eyes/paws/tail/heterochromia), all 19 shape sliders, up to 64 bezier regions, up to 1024 pattern marks across all 9 part spaces (head, skull, body, tail, leftEar, rightEar, leftArm, rightArm, hindLeg), partGradients, partTextures, partTextureOptions, and decorations. Optionally installs directly into the local KuroCat skins directory.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Display name of the cat skin (max 40 chars), e.g. 'Caramel Mochi'." },
        author: { type: "string", description: "Author name (optional, max 40 chars)." },
        formatVersion: {
          type: "integer",
          enum: [1, 2],
          description: "Target .kurocat formatVersion (default: 2; automatically uses 2 when v2 features such as >256 marks or partTextures are present).",
        },
        preset: {
          type: "string",
          enum: Object.keys(BREED_PRESETS),
          description: "Optional starting breed preset whose colors & shape can be overridden by palette/shape.",
        },
        palette: {
          type: "object",
          description: `Hex color overrides (#RRGGBB or #RRGGBBAA). Keys: ${Spec.PALETTE_KEYS.join(", ")}.`,
          additionalProperties: { type: "string" },
        },
        shape: {
          type: "object",
          description: `Optional 2.5D body shape sliders: build ('standard'|'sleek'), plus ${Object.keys(Spec.SHAPE_LIMITS).join(", ")}.`,
        },
        regions: {
          type: "array",
          description: `Optional cubic bezier coat regions (<= 64) in spaces: ${Spec.VALID_SPACES.join(", ")}.`,
          items: { type: "object" },
        },
        marks: {
          type: "array",
          description: `Optional vector stripe/spot marks (<= ${Spec.MAX_MARKS}) in spaces: ${Spec.VALID_SPACES.join(", ")}; brushes: ${Spec.VALID_BRUSHES.join(", ")}.`,
          items: { type: "object" },
        },
        partGradients: {
          type: "object",
          description: "Optional per-part gradient overrides keyed by part space ({ from, to, stop? }).",
        },
        partTextures: {
          type: "object",
          description: `Optional base64 PNG per-part textures (<= ${Spec.PART_TEXTURE_MAX_DIM}px, <= 512KB) keyed by: ${Spec.PART_TEXTURE_KEYS.join(", ")}.`,
        },
        partTextureOptions: {
          type: "object",
          description: "Optional booleans: hideDefaultPupil, hideDefaultNose, hideDefaultMouth.",
        },
        decorations: {
          type: "array",
          description: `Optional PNG sticker accessories (<= 8), anchors: ${Spec.DECO_ANCHORS.join(", ")}.`,
          items: { type: "object" },
        },
        headSurface: { type: "string", enum: ["dome", "plane"], description: "3D head projection surface (default: dome)." },
        idleLegs: { type: "string", enum: ["legs", "chest"], description: "Sitting front leg tint mode (default: legs)." },
        renderStyle: { type: "string", enum: ["standard", "douni", "dazed", "beagle"], description: "Optional native render style preset." },
        typingStyle: { type: "string", enum: ["standard", "douni"], description: "Optional typing paw animation style." },
        install: { type: "boolean", description: "If true, writes the validated .kurocat file straight into the local KuroCat skins library." },
      },
      required: ["name"],
    },
  },
  {
    name: "generate_keyboard_theme",
    description:
      "Design and validate a custom KuroCat 65% mechanical keyboard & mouse theme (.kurokb v1 JSON) with custom keycap, deck, base, border, accent, and mouse colors matching KuroCat-Workshop schema. Optionally installs it directly into the local KuroCat keyboards directory.",
    inputSchema: {
      type: "object",
      properties: {
        name: { type: "string", description: "Display name of the keyboard theme (max 40 chars), e.g. 'Matcha Latte 65%'." },
        author: { type: "string", description: "Author name (optional, max 40 chars)." },
        colors: {
          type: "object",
          description: "Hex colors (#RRGGBB or #RRGGBBAA): key (required), deck, base, keyBorder, accent, mouseBody, mouseBorder, wheel, plus boolean darkText.",
          properties: {
            key: { type: "string" },
            deck: { type: "string" },
            base: { type: "string" },
            keyBorder: { type: "string" },
            accent: { type: "string" },
            mouseBody: { type: "string" },
            mouseBorder: { type: "string" },
            wheel: { type: "string" },
            darkText: { type: "boolean" },
          },
          required: ["key"],
        },
        install: { type: "boolean", description: "If true, installs the validated .kurokb file directly into the local KuroCat keyboards folder." },
      },
      required: ["name", "colors"],
    },
  },
  {
    name: "browse_community_plaza",
    description:
      "Live-search free community cat skins (.kurocat), 2.5D sticker accessories, 65% mechanical keyboard themes (.kurokb), and plugins (.kuroplugin) from the official KuroCat Skin Workshop & Community Plaza (https://workshop.kurocat.cc/).",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["skins", "accessories", "keyboards", "plugins"],
          description: "Which plaza gallery to browse (default: skins).",
        },
        query: {
          type: "string",
          description: "Optional search keyword matching title/name, slug, author, tags, or description.",
        },
      },
    },
  },
  {
    name: "install_community_asset",
    description:
      "Download a free community cat skin (.kurocat) or keyboard theme (.kurokb) by slug from https://workshop.kurocat.cc/ and install it straight into the local KuroCat app library (macOS / Windows / Linux).",
    inputSchema: {
      type: "object",
      properties: {
        category: {
          type: "string",
          enum: ["skins", "keyboards"],
          description: "Asset type to install ('skins' or 'keyboards').",
        },
        slug: {
          type: "string",
          description: "Exact slug from browse_community_plaza, e.g. 'xiao-douni', 'dazed-cat', 'brown-tabby', 'sakura-milk'.",
        },
      },
      required: ["category", "slug"],
    },
  },
  {
    name: "list_installed_skins",
    description:
      "List all custom .kurocat cat skins and .kurokb keyboard themes currently installed in the local KuroCat desktop app directory.",
    inputSchema: {
      type: "object",
      properties: {},
    },
  },
  {
    name: "validate_kurocat_json",
    description:
      "Validate any .kurocat v1/v2 cat skin JSON (up to 1024 marks, v2 part spaces/textures/gradients) or .kurokb v1 keyboard theme JSON against KuroCat-Workshop's canonical spec.js rules before importing or opening a PR.",
    inputSchema: {
      type: "object",
      properties: {
        kind: { type: "string", enum: ["cat", "keyboard"], description: "Schema kind to validate ('cat' for .kurocat, 'keyboard' for .kurokb)." },
        json: { type: "object", description: "Parsed JSON object to validate." },
      },
      required: ["kind", "json"],
    },
  },
];

// ---------------------------------------------------------------------------
// Resources & Prompts
// ---------------------------------------------------------------------------
export const RESOURCES = [
  {
    uri: "kurocat://spec/skin-format",
    name: "KuroCat .kurocat v2 Skin & .kurokb v1 Keyboard Format Specification",
    description: "Canonical spec.js limits (formatVersion 2, up to 1024 marks, 9 part spaces, 27 palette keys, 19 shape sliders, partGradients, partTextures, decorations) and local install paths.",
    mimeType: "text/markdown",
  },
  {
    uri: "kurocat://plaza/catalog",
    name: "KuroCat Community Plaza Live Catalog",
    description: "Live JSON summary of free community skins, accessories, keyboards, and plugins hosted at https://workshop.kurocat.cc/.",
    mimeType: "application/json",
  },
];

export const PROMPTS = [
  {
    name: "design_my_cat",
    description: "Turn a user's description of their real pet cat into a validated KuroCat .kurocat v2 skin and install it.",
    arguments: [
      { name: "description", description: "Breed, coat colors, markings, eye color, and personality of the cat.", required: true },
      { name: "cat_name", description: "Name of the cat.", required: false },
    ],
  },
  {
    name: "design_matching_setup",
    description: "Design a coordinated KuroCat desktop cat skin (.kurocat v2) and 65% mechanical keyboard theme (.kurokb v1) pair.",
    arguments: [
      { name: "aesthetic", description: "Desired desk aesthetic, e.g. 'Quiet Luxury Espresso', 'Matcha Forest', 'Cyber Vapor'.", required: true },
    ],
  },
];

const SPEC_SUMMARY_MD = `# KuroCat .kurocat v2 & .kurokb v1 Specification (Single Source of Truth: spec.js)

Official Website: https://kurocat.cc/
Skin Workshop & Plaza: https://workshop.kurocat.cc/
Repository: https://github.com/chanke17/KuroCat-Workshop

## .kurocat v2 Top-Level Fields (Backwards-Compatible with v1)
- formatVersion: 1 | 2 (max: ${Spec.FORMAT_VERSION_MAX}; v2 supports >${Spec.MARKS_LIMIT_V1} marks up to ${Spec.MAX_MARKS}, partTextures & partTextureOptions)
- name: string (required, <= 40 chars)
- author: string (optional, <= 40 chars)
- minAppVersion: optional semver string (auto-derived via Spec.requiredAppVersion)
- palette: body (required #RRGGBB/#RRGGBBAA), plus optional: ${Spec.PALETTE_KEYS.filter((k) => k !== "body").join(", ")}
- shape: build ("standard" | "sleek"), plus sliders: ${Object.entries(Spec.SHAPE_LIMITS).map(([k, [lo, hi]]) => `${k} [${lo}..${hi}]`).join(", ")}
- regions: <= 64 closed cubic bezier regions in spaces: ${Spec.VALID_SPACES.join(", ")}
- marks: <= ${Spec.MAX_MARKS} vector strokes/polygons (stroke width 0.2..24; brushes: ${Spec.VALID_BRUSHES.join(", ")}; softness 0..1)
- partGradients: optional per-part gradient overrides keyed by valid part spaces ({ from, to, stop })
- partTextures: optional base64 PNG textures (<= ${Spec.PART_TEXTURE_MAX_DIM}x${Spec.PART_TEXTURE_MAX_DIM}, <= 512KB) for: ${Spec.PART_TEXTURE_KEYS.join(", ")}
- partTextureOptions: optional { hideDefaultPupil, hideDefaultNose, hideDefaultMouth }
- decorations: <= 8 base64 PNG stickers (<= 1MB, <= 1024x1024), anchors: ${Spec.DECO_ANCHORS.join(", ")}
- headSurface: "dome" (default) | "plane"
- idleLegs: "legs" (default) | "chest"
- renderStyle: "standard" | "douni" | "dazed" | "beagle"
- typingStyle: "standard" | "douni"

## .kurokb v1 Top-Level Fields
- formatVersion: 1 (required)
- name: string (required, <= 40 chars)
- author: string (optional, <= 40 chars)
- colors: { key (required), ${KB_COLOR_KEYS.filter((k) => k !== "key").join(", ")}, darkText (boolean) }

## Native Install Locations (FNV-1a 64-bit 16-hex filename)
- macOS: ~/Library/Application Support/KuroCat/skins/<hash>.kurocat & .../keyboards/<hash>.kurokb
- Windows: %APPDATA%\\KuroCat\\skins\\<hash>.kurocat & ...\\keyboards\\<hash>.kurokb
- Linux / UOS / Kylin: ~/.local/share/kurocat/skins/<hash>.kurocat & ~/.config/kurocat/keyboards/<hash>.kurokb
`;

// ---------------------------------------------------------------------------
// Tool Execution
// ---------------------------------------------------------------------------
export async function handleToolCall(name, args = {}) {
  const dirs = getKuroCatDirs();

  if (name === "generate_cat_skin") {
    const presetObj = args.preset && BREED_PRESETS[args.preset] ? BREED_PRESETS[args.preset] : null;
    const palette = { ...(presetObj?.palette || {}), ...(args.palette || {}) };
    const rawShape = { ...(presetObj?.shape || {}), ...(args.shape || {}) };
    const shape = {};
    if (rawShape.build === "sleek" || rawShape.build === "standard") shape.build = rawShape.build;
    for (const [k, [mn, mx]] of Object.entries(Spec.SHAPE_LIMITS)) {
      if (rawShape[k] !== undefined) {
        if (typeof rawShape[k] === "number" && Number.isFinite(rawShape[k])) {
          shape[k] = Number(clamp(rawShape[k], mn, mx).toFixed(3));
        } else {
          shape[k] = rawShape[k]; // preserve invalid type so validator reports clear error
        }
      }
    }

    const requestedVersion = args.formatVersion === 1 || args.formatVersion === 2 ? args.formatVersion : 2;
    const skin = {
      formatVersion: requestedVersion,
      name: cleanText(args.name, 40),
      ...(args.author ? { author: cleanText(args.author, 40) } : { author: "KuroCat MCP" }),
      palette,
      ...(Object.keys(shape).length ? { shape } : {}),
      ...(args.headSurface ? { headSurface: args.headSurface } : {}),
      ...(args.idleLegs ? { idleLegs: args.idleLegs } : {}),
      ...(args.renderStyle && args.renderStyle !== "standard" ? { renderStyle: args.renderStyle } : {}),
      ...(args.typingStyle && args.typingStyle !== "standard" ? { typingStyle: args.typingStyle } : {}),
      ...(Array.isArray(args.regions) && args.regions.length ? { regions: args.regions } : {}),
      ...(Array.isArray(args.marks) && args.marks.length ? { marks: args.marks } : {}),
      ...(args.partGradients ? { partGradients: args.partGradients } : {}),
      ...(args.partTextures ? { partTextures: args.partTextures } : {}),
      ...(args.partTextureOptions ? { partTextureOptions: args.partTextureOptions } : {}),
      ...(Array.isArray(args.decorations) && args.decorations.length ? { decorations: args.decorations } : {}),
    };

    const check = validateCatSkin(skin);
    if (!check.valid) {
      return { isError: true, content: [{ type: "text", text: `Validation failed:\n- ${check.errors.join("\n- ")}` }] };
    }

    // Ensure formatVersion is 2 whenever requiredAppVersion > 1.5.2 (matching spec.js sanitizeForExport)
    const req = Spec.requiredAppVersion(skin);
    if (Spec.compareVersions(req.version, "1.5.2") > 0) {
      skin.formatVersion = 2;
    }
    if (Spec.compareVersions(req.version, "1.4.0") > 0 && !skin.minAppVersion) {
      skin.minAppVersion = req.version;
    }

    const payload = JSON.stringify(skin, null, 2) + "\n";
    const buf = Buffer.from(payload, "utf8");
    const contentId = fnv1a64Hex(buf);
    let installedPath = null;

    if (args.install) {
      await mkdir(dirs.skinsDir, { recursive: true });
      installedPath = path.join(dirs.skinsDir, `${contentId}.kurocat`);
      await writeFile(installedPath, buf);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ok: true,
              formatVersion: skin.formatVersion,
              requiredAppVersion: req.version,
              contentId,
              installedPath,
              hint: installedPath
                ? "Skin installed into your local KuroCat skins library! Reopen the KuroCat skin menu (or restart KuroCat) to wear it."
                : "Save the JSON below as <name>.kurocat and drag it onto your KuroCat desktop cat (or re-run with install: true).",
              workshopUrl: `${WORKSHOP_BASE}/`,
              skin,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "generate_keyboard_theme") {
    const incomingColors = args.colors && typeof args.colors === "object" && !Array.isArray(args.colors) ? args.colors : null;
    const colors = incomingColors
      ? { ...DEFAULT_KB_COLORS, ...incomingColors }
      : {};
    if (incomingColors && incomingColors.key === undefined) {
      delete colors.key; // keep missing required key so validation fails explicitly
    }
    const kb = {
      formatVersion: 1,
      name: cleanText(args.name, 40),
      ...(args.author ? { author: cleanText(args.author, 40) } : { author: "KuroCat MCP" }),
      colors,
    };
    const check = validateKeyboardSkin(kb);
    if (!check.valid) {
      return { isError: true, content: [{ type: "text", text: `Validation failed:\n- ${check.errors.join("\n- ")}` }] };
    }

    const payload = JSON.stringify(kb, null, 2) + "\n";
    const buf = Buffer.from(payload, "utf8");
    const contentId = fnv1a64Hex(buf);
    let installedPath = null;

    if (args.install) {
      await mkdir(dirs.keyboardsDir, { recursive: true });
      installedPath = path.join(dirs.keyboardsDir, `${contentId}.kurokb`);
      await writeFile(installedPath, buf);
    }

    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              ok: true,
              formatVersion: 1,
              contentId,
              installedPath,
              hint: installedPath
                ? "Keyboard theme installed into your local KuroCat keyboards library!"
                : "Save the JSON below as <name>.kurokb and drag it onto KuroCat (or re-run with install: true).",
              workshopUrl: `${WORKSHOP_BASE}/#keyboards`,
              keyboard: kb,
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "browse_community_plaza") {
    const category = args.category || "skins";
    const q = String(args.query || "").trim().toLowerCase();
    const { generatedAt, items } = await fetchPlazaCatalog(category);
    const filtered = q
      ? items.filter((it) => {
          const hay = [
            it.slug,
            it.title,
            it.name,
            it.nameEn,
            it.author,
            it.description,
            it.descriptionEn,
            ...(it.tags || []),
            ...(it.tagsEn || []),
          ]
            .join(" ")
            .toLowerCase();
          return hay.includes(q);
        })
      : items;
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify(
            {
              category,
              plazaUrl: `${WORKSHOP_BASE}/#${category === "skins" ? "plaza" : category}`,
              generatedAt,
              totalMatched: filtered.length,
              items: filtered.map((it) => ({
                slug: it.slug,
                title: it.title || it.name,
                ...(it.nameEn ? { titleEn: it.nameEn } : {}),
                author: it.author,
                tags: it.tags || [],
                description: it.description,
                downloadUrl: it.skinPath
                  ? `${WORKSHOP_BASE}/${it.skinPath.replace(/^\.\//, "")}`
                  : it.keyboardPath
                    ? `${WORKSHOP_BASE}/${it.keyboardPath.replace(/^\.\//, "")}`
                    : it.pngPath
                      ? `${WORKSHOP_BASE}/${it.pngPath.replace(/^\.\//, "")}`
                      : it.manifestPath
                        ? `${WORKSHOP_BASE}/${it.manifestPath.replace(/^\.\//, "")}`
                        : null,
              })),
            },
            null,
            2
          ),
        },
      ],
    };
  }

  if (name === "install_community_asset") {
    const category = args.category;
    const slug = String(args.slug || "").trim();
    const { items } = await fetchPlazaCatalog(category);
    const match = items.find((it) => it.slug === slug);
    if (!match) {
      return {
        isError: true,
        content: [{ type: "text", text: `Slug "${slug}" not found in community ${category}. Available: ${items.map((i) => i.slug).join(", ")}` }],
      };
    }
    const relPath = category === "skins" ? match.skinPath : match.keyboardPath;
    const assetUrl = `${WORKSHOP_BASE}/${String(relPath).replace(/^\.\//, "")}`;
    const res = await fetch(assetUrl, { headers: { "User-Agent": USER_AGENT } });
    if (!res.ok) throw new Error(`Failed downloading ${assetUrl}: HTTP ${res.status}`);
    const rawBuf = Buffer.from(await res.arrayBuffer());
    const parsed = JSON.parse(rawBuf.toString("utf8"));

    if (category === "skins") {
      const check = validateCatSkin(parsed);
      if (!check.valid) throw new Error(`Invalid community skin: ${check.errors.join("; ")}`);
      await mkdir(dirs.skinsDir, { recursive: true });
      const contentId = fnv1a64Hex(rawBuf);
      const target = path.join(dirs.skinsDir, `${contentId}.kurocat`);
      await writeFile(target, rawBuf);
      return {
        content: [{ type: "text", text: JSON.stringify({ ok: true, slug, title: match.title, contentId, installedPath: target }, null, 2) }],
      };
    } else {
      const check = validateKeyboardSkin(parsed);
      if (!check.valid) throw new Error(`Invalid community keyboard: ${check.errors.join("; ")}`);
      await mkdir(dirs.keyboardsDir, { recursive: true });
      const contentId = fnv1a64Hex(rawBuf);
      const target = path.join(dirs.keyboardsDir, `${contentId}.kurokb`);
      await writeFile(target, rawBuf);
      return {
        content: [{ type: "text", text: JSON.stringify({ ok: true, slug, title: match.title, contentId, installedPath: target }, null, 2) }],
      };
    }
  }

  if (name === "list_installed_skins") {
    const readDirItems = async (dirPath, ext) => {
      try {
        const files = (await readdir(dirPath)).filter((f) => f.endsWith(ext));
        const out = [];
        for (const f of files) {
          try {
            const raw = await readFile(path.join(dirPath, f), "utf8");
            const parsed = JSON.parse(raw);
            out.push({
              file: f,
              path: path.join(dirPath, f),
              name: parsed.name || "(unnamed)",
              author: parsed.author || "",
              formatVersion: parsed.formatVersion || 1,
            });
          } catch {
            out.push({ file: f, path: path.join(dirPath, f), error: "unreadable JSON" });
          }
        }
        return out;
      } catch {
        return [];
      }
    };
    const [skins, keyboards] = await Promise.all([
      readDirItems(dirs.skinsDir, ".kurocat"),
      readDirItems(dirs.keyboardsDir, ".kurokb"),
    ]);
    return {
      content: [
        {
          type: "text",
          text: JSON.stringify({ platform: process.platform, directories: dirs, skins, keyboards }, null, 2),
        },
      ],
    };
  }

  if (name === "validate_kurocat_json") {
    const result = args.kind === "keyboard" ? validateKeyboardSkin(args.json) : validateCatSkin(args.json);
    return {
      content: [{ type: "text", text: JSON.stringify({ kind: args.kind, ...result }, null, 2) }],
    };
  }

  return { isError: true, content: [{ type: "text", text: `Unknown tool: ${name}` }] };
}

// ---------------------------------------------------------------------------
// JSON-RPC 2.0 Dispatcher
// ---------------------------------------------------------------------------
export async function handleMessage(msg) {
  if (!msg || typeof msg !== "object") return null;
  const { id, method, params } = msg;

  // Notifications have no id
  if (id === undefined || id === null) {
    return null;
  }

  try {
    if (method === "initialize") {
      return {
        jsonrpc: "2.0",
        id,
        result: {
          protocolVersion: PROTOCOL_VERSION,
          capabilities: {
            tools: { listChanged: false },
            resources: { listChanged: false },
            prompts: { listChanged: false },
          },
          serverInfo: SERVER_INFO,
          instructions:
            "KuroCat MCP Server v2.0.0 connects AI assistants with the KuroCat native desktop cat pet (https://kurocat.cc/) and Skin Workshop (https://workshop.kurocat.cc/). Supports .kurocat v2 skins (up to 1024 marks, partTextures, partGradients, all 9 part spaces) and .kurokb v1 mechanical keyboard themes.",
        },
      };
    }

    if (method === "ping") {
      return { jsonrpc: "2.0", id, result: {} };
    }

    if (method === "tools/list") {
      return { jsonrpc: "2.0", id, result: { tools: TOOLS } };
    }

    if (method === "tools/call") {
      const res = await handleToolCall(params?.name, params?.arguments || {});
      return { jsonrpc: "2.0", id, result: res };
    }

    if (method === "resources/list") {
      return { jsonrpc: "2.0", id, result: { resources: RESOURCES } };
    }

    if (method === "resources/read") {
      const uri = params?.uri;
      if (uri === "kurocat://spec/skin-format") {
        return {
          jsonrpc: "2.0",
          id,
          result: { contents: [{ uri, mimeType: "text/markdown", text: SPEC_SUMMARY_MD }] },
        };
      }
      if (uri === "kurocat://plaza/catalog") {
        const [skins, accessories, keyboards, plugins] = await Promise.all([
          fetchPlazaCatalog("skins"),
          fetchPlazaCatalog("accessories"),
          fetchPlazaCatalog("keyboards"),
          fetchPlazaCatalog("plugins"),
        ]);
        return {
          jsonrpc: "2.0",
          id,
          result: {
            contents: [
              {
                uri,
                mimeType: "application/json",
                text: JSON.stringify(
                  {
                    plazaUrl: WORKSHOP_BASE,
                    counts: {
                      skins: skins.items.length,
                      accessories: accessories.items.length,
                      keyboards: keyboards.items.length,
                      plugins: plugins.items.length,
                    },
                    skins: skins.items.map((i) => ({ slug: i.slug, title: i.title, author: i.author, tags: i.tags })),
                    accessories: accessories.items.map((i) => ({ slug: i.slug, title: i.title, author: i.author })),
                    keyboards: keyboards.items.map((i) => ({ slug: i.slug, title: i.title, author: i.author })),
                    plugins: plugins.items.map((i) => ({ slug: i.slug, name: i.name, nameEn: i.nameEn, author: i.author })),
                  },
                  null,
                  2
                ),
              },
            ],
          },
        };
      }
      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown resource URI: ${uri}` } };
    }

    if (method === "prompts/list") {
      return { jsonrpc: "2.0", id, result: { prompts: PROMPTS } };
    }

    if (method === "prompts/get") {
      const pName = params?.name;
      const pArgs = params?.arguments || {};
      if (pName === "design_my_cat") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description: "Design a custom KuroCat .kurocat v2 skin from a real pet cat description.",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Read kurocat://spec/skin-format if needed, then call generate_cat_skin to design a faithful .kurocat v2 skin for my cat${pArgs.cat_name ? ` named "${pArgs.cat_name}"` : ""}: ${pArgs.description || "(ask user for details)"}. Pick accurate hex coat colors, eye iris, 2.5D body shape sliders, bezier coat regions, or vector marks, then offer to install it directly into KuroCat.`,
                },
              },
            ],
          },
        };
      }
      if (pName === "design_matching_setup") {
        return {
          jsonrpc: "2.0",
          id,
          result: {
            description: "Design a coordinated KuroCat cat coat (.kurocat v2) and 65% mechanical keyboard theme (.kurokb v1).",
            messages: [
              {
                role: "user",
                content: {
                  type: "text",
                  text: `Design a harmonious KuroCat desktop pet setup matching this aesthetic: "${pArgs.aesthetic || "Quiet Luxury"}". Call generate_cat_skin and generate_keyboard_theme with cohesive hex palettes so the cat and keyboard complement each other.`,
                },
              },
            ],
          },
        };
      }
      return { jsonrpc: "2.0", id, error: { code: -32602, message: `Unknown prompt: ${pName}` } };
    }

    return { jsonrpc: "2.0", id, error: { code: -32601, message: `Method not found: ${method}` } };
  } catch (err) {
    return {
      jsonrpc: "2.0",
      id,
      error: { code: -32603, message: err instanceof Error ? err.message : String(err) },
    };
  }
}

// ---------------------------------------------------------------------------
// Dual-mode stdio transport (supports newline-delimited JSON AND Content-Length)
// ---------------------------------------------------------------------------
function startStdioServer() {
  let buffer = Buffer.alloc(0);
  let useContentLengthFraming = false;

  function writeResponse(resp) {
    if (!resp) return;
    const json = JSON.stringify(resp);
    if (useContentLengthFraming) {
      const bytes = Buffer.byteLength(json, "utf8");
      process.stdout.write(`Content-Length: ${bytes}\r\n\r\n${json}`);
    } else {
      process.stdout.write(`${json}\n`);
    }
  }

  async function processBuffer() {
    while (buffer.length > 0) {
      const strHead = buffer.slice(0, Math.min(buffer.length, 64)).toString("utf8");
      if (/^Content-Length:\s*\d+/i.test(strHead)) {
        useContentLengthFraming = true;
        const sepIdx = buffer.indexOf("\r\n\r\n");
        if (sepIdx === -1) return;
        const header = buffer.slice(0, sepIdx).toString("utf8");
        const m = header.match(/Content-Length:\s*(\d+)/i);
        if (!m) {
          buffer = buffer.slice(sepIdx + 4);
          continue;
        }
        const len = Number(m[1]);
        const total = sepIdx + 4 + len;
        if (buffer.length < total) return;
        const body = buffer.slice(sepIdx + 4, total).toString("utf8");
        buffer = buffer.slice(total);
        try {
          const resp = await handleMessage(JSON.parse(body));
          writeResponse(resp);
        } catch (e) {
          writeResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: `Parse error: ${e.message}` } });
        }
      } else {
        const nlIdx = buffer.indexOf("\n");
        if (nlIdx === -1) return;
        const line = buffer.slice(0, nlIdx).toString("utf8").trim();
        buffer = buffer.slice(nlIdx + 1);
        if (!line) continue;
        try {
          const resp = await handleMessage(JSON.parse(line));
          writeResponse(resp);
        } catch (e) {
          writeResponse({ jsonrpc: "2.0", id: null, error: { code: -32700, message: `Parse error: ${e.message}` } });
        }
      }
    }
  }

  process.stdin.on("data", (chunk) => {
    buffer = Buffer.concat([buffer, chunk]);
    void processBuffer();
  });

  process.stdin.on("end", () => {
    process.exit(0);
  });
}

function isDirectEntry(argv1, moduleUrl) {
  if (!argv1) return false;
  const modulePath = fileURLToPath(moduleUrl);
  try {
    return fs.realpathSync(argv1) === fs.realpathSync(modulePath);
  } catch {
    return path.resolve(argv1) === path.resolve(modulePath);
  }
}

if (isDirectEntry(process.argv[1], import.meta.url)) {
  startStdioServer();
}

#!/usr/bin/env node
/**
 * Automated regression validator for genuine HTTP 404 handling (no soft-404),
 * bilingual 404.html + noindex/follow metadata, Cloudflare Pages routing safety,
 * sitemap completeness, and Baidu / license / robots preservation.
 * Zero third-party dependencies (Node 18+).
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_ROOT = path.resolve(__dirname, "..");

const REQUIRED_404_LINKS = [
  "/",
  "/skins/",
  "/plugins/",
  "/collections/",
  "https://kurocat.cc/",
];

const FILE_EXT_RE = /\.[a-z0-9]{1,12}$/i;

export function validateSeo404(rootDir = DEFAULT_ROOT) {
  const errors = [];

  // 1. 404.html existence & anti-soft-404 content checks
  const notFoundPath = path.join(rootDir, "404.html");
  if (!fs.existsSync(notFoundPath)) {
    errors.push(
      "Missing root 404.html — Cloudflare Pages falls back to SPA 200 (/index.html) for unknown paths without it"
    );
  } else {
    const html = fs.readFileSync(notFoundPath, "utf8");
    if (html.trim().length < 500) {
      errors.push("404.html is unexpectedly short (< 500 chars)");
    }

    // Check <meta name="robots" content="noindex, follow">
    const robotsMetaMatch =
      html.match(/<meta\b[^>]*\bname\s*=\s*["']robots["'][^>]*>/i) ||
      html.match(/<meta\b[^>]*\bcontent\s*=\s*["'][^"']*["'][^>]*\bname\s*=\s*["']robots["'][^>]*>/i);
    if (!robotsMetaMatch) {
      errors.push('404.html missing <meta name="robots" content="noindex, follow" />');
    } else {
      const contentMatch = robotsMetaMatch[0].match(/\bcontent\s*=\s*["']([^"']+)["']/i);
      const tokens = (contentMatch ? contentMatch[1] : "")
        .toLowerCase()
        .split(/[\s,]+/)
        .filter(Boolean);
      if (!tokens.includes("noindex") || !tokens.includes("follow")) {
        errors.push(`404.html robots meta must include "noindex, follow" (got "${contentMatch ? contentMatch[1] : ""}")`);
      }
      if (tokens.includes("index")) {
        errors.push(`404.html robots meta must NOT include "index" (got "${contentMatch ? contentMatch[1] : ""}")`);
      }
    }

    // No soft-404 redirects or canonical to homepage
    if (/<meta\b[^>]*http-equiv\s*=\s*["']?refresh["']?/i.test(html)) {
      errors.push("404.html must not contain <meta http-equiv=\"refresh\"> (soft-404 redirect)");
    }
    if (/\b(?:window\.)?location(?:\.(?:href|replace|assign))?\s*[=(]/i.test(html)) {
      errors.push("404.html must not contain JS location redirects (soft-404 redirect)");
    }
    if (/<link\b[^>]*\brel\s*=\s*["']canonical["']/i.test(html)) {
      errors.push("404.html must not declare a <link rel=\"canonical\"> tag");
    }

    // Distinct bilingual 404 title & copy
    const titleMatch = html.match(/<title>([^<]*)<\/title>/i);
    const notFoundTitle = titleMatch ? titleMatch[1].trim() : "";
    if (!notFoundTitle || !notFoundTitle.includes("404")) {
      errors.push('404.html <title> must explicitly include "404"');
    }
    const indexPath = path.join(rootDir, "index.html");
    if (fs.existsSync(indexPath)) {
      const indexHtml = fs.readFileSync(indexPath, "utf8");
      const indexTitleMatch = indexHtml.match(/<title>([^<]*)<\/title>/i);
      const indexTitle = indexTitleMatch ? indexTitleMatch[1].trim() : "";
      if (indexTitle && notFoundTitle === indexTitle) {
        errors.push("404.html <title> duplicates index.html <title>");
      }
    }
    if (!/页面未找到/.test(html) || !/Page Not Found/i.test(html)) {
      errors.push("404.html must include bilingual Chinese + English not-found copy");
    }

    // Required helpful links
    for (const target of REQUIRED_404_LINKS) {
      const escaped = target.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      const linkRe = new RegExp(`<a\\b[^>]*\\bhref\\s*=\\s*["']${escaped}["']`, "i");
      if (!linkRe.test(html)) {
        errors.push(`404.html missing required helpful link href="${target}"`);
      }
    }

    // All href/src in 404.html must be root-relative or absolute (never ./ or ../ since 404 serves at arbitrary depth)
    for (const m of html.matchAll(/\b(?:href|src)\s*=\s*"([^"]+)"/gi)) {
      const ref = m[1];
      if (/^(mailto:|javascript:|data:|#|tel:)/i.test(ref)) continue;
      if (/^https?:\/\//i.test(ref)) continue;
      if (!ref.startsWith("/")) {
        errors.push(`404.html contains non-root-relative path "${ref}" (breaks on nested 404 paths)`);
        continue;
      }
      const clean = ref.split("#")[0].split("?")[0];
      const relTarget = clean.replace(/^\/+/, "");
      const lastSeg = relTarget.split("/").filter(Boolean).pop() || "";
      if (!clean.endsWith("/") && !FILE_EXT_RE.test(lastSeg)) {
        errors.push(`404.html root-relative directory link missing trailing slash: "${ref}"`);
      }
      const diskPath =
        clean === "/" || clean.endsWith("/")
          ? path.join(rootDir, relTarget, "index.html")
          : path.join(rootDir, relTarget);
      if (!fs.existsSync(diskPath)) {
        errors.push(`404.html links to missing local file: "${ref}" -> ${path.relative(rootDir, diskPath)}`);
      }
    }
  }

  // 2. Cloudflare Pages _redirects: no SPA catch-all 200 rewrite; keep README 301
  const redirectsPath = path.join(rootDir, "_redirects");
  if (!fs.existsSync(redirectsPath)) {
    errors.push("Missing _redirects");
  } else {
    const redirects = fs.readFileSync(redirectsPath, "utf8");
    const lines = redirects
      .split(/\r?\n/)
      .map((l) => l.trim())
      .filter((l) => l && !l.startsWith("#"));
    for (const line of lines) {
      if (/^\/\*+\s+.*\b200\b/.test(line) || /^\/\*+\s+\/index\.html\b/.test(line)) {
        errors.push(`_redirects contains SPA soft-404 catch-all rule: "${line}"`);
      }
    }
    if (!lines.some((l) => l === "/community-plugins/README.md /plugins/ 301")) {
      errors.push("_redirects missing /community-plugins/README.md /plugins/ 301");
    }
  }

  // 3. Cloudflare Pages _routes.json: must not catch /* (keep static 404 layer active) & keep README.md routes
  const routesPath = path.join(rootDir, "_routes.json");
  if (!fs.existsSync(routesPath)) {
    errors.push("Missing _routes.json");
  } else {
    try {
      const routes = JSON.parse(fs.readFileSync(routesPath, "utf8"));
      const inc = Array.isArray(routes.include) ? routes.include : [];
      if (inc.includes("/*") || inc.includes("/**")) {
        errors.push("_routes.json include must not contain wildcard /* (let Cloudflare static layer serve genuine 404.html)");
      }
      if (!inc.includes("/community-plugins/README.md")) {
        errors.push('_routes.json missing "/community-plugins/README.md" in include');
      }
    } catch (err) {
      errors.push(`_routes.json invalid JSON: ${err.message}`);
    }
  }

  // 4. functions/_middleware.js: keep 301 for /community-plugins/README.md and no soft-404 index fallback
  const mwPath = path.join(rootDir, "functions", "_middleware.js");
  if (!fs.existsSync(mwPath)) {
    errors.push("Missing functions/_middleware.js");
  } else {
    const mw = fs.readFileSync(mwPath, "utf8");
    if (!mw.includes('"/community-plugins/README.md"') || !mw.includes('Location: "/plugins/"') || !mw.includes("status: 301")) {
      errors.push("functions/_middleware.js missing 301 redirect from /community-plugins/README.md to /plugins/");
    }
    if (/index\.html/.test(mw)) {
      errors.push("functions/_middleware.js must not fall back to index.html");
    }
  }

  // 5. _headers: preserve sitemap & markdown rules + noindex header on /404.html & /404
  const headersPath = path.join(rootDir, "_headers");
  if (!fs.existsSync(headersPath)) {
    errors.push("Missing _headers");
  } else {
    const headers = fs.readFileSync(headersPath, "utf8");
    for (const rule of ["/sitemap.xml", "/sitemap-main.xml", "/*.md", "/404.html", "/404"]) {
      if (!headers.includes(rule)) {
        errors.push(`_headers missing rule block for ${rule}`);
      }
    }
    if (!/X-Robots-Tag:\s*noindex,\s*follow/i.test(headers)) {
      errors.push("_headers missing X-Robots-Tag: noindex, follow for 404 page");
    }
  }

  // 6. Sitemaps: must not list 404, and all sitemap URLs must exist on disk
  let sitemapCount = 0;
  for (const smName of ["sitemap.xml", "sitemap-main.xml"]) {
    const smPath = path.join(rootDir, smName);
    if (!fs.existsSync(smPath)) {
      errors.push(`Missing ${smName}`);
      continue;
    }
    const xml = fs.readFileSync(smPath, "utf8");
    const locs = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1].trim());
    if (smName === "sitemap.xml") sitemapCount = locs.length;
    if (locs.length < 167) {
      errors.push(`${smName} expected >= 167 URLs, got ${locs.length}`);
    }
    for (const loc of locs) {
      if (/\/404(?:\.html)?\/?$/i.test(loc)) {
        errors.push(`${smName} must not include 404 URL: ${loc}`);
      }
      try {
        const u = new URL(loc);
        const rel = u.pathname.replace(/^\/+/, "");
        const disk = u.pathname.endsWith("/") ? path.join(rootDir, rel, "index.html") : path.join(rootDir, rel);
        if (!fs.existsSync(disk)) {
          errors.push(`${smName} URL missing static file on disk: ${loc} -> ${path.relative(rootDir, disk)}`);
        }
      } catch {
        errors.push(`${smName} contains invalid URL: ${loc}`);
      }
    }
  }

  // 7. Preservation checks: Baidu verification file + homepage meta, MITNC-1.0, robots.txt
  const baiduFile = path.join(rootDir, "baidu_verify_codeva-6I17CfazB8.html");
  if (!fs.existsSync(baiduFile)) {
    errors.push("Missing baidu_verify_codeva-6I17CfazB8.html");
  } else if (fs.readFileSync(baiduFile, "utf8").trim() !== "dcd3562378fad4b2c45ceaaa73c5ef3a") {
    errors.push("baidu_verify_codeva-6I17CfazB8.html token content mismatch");
  }

  const indexPath = path.join(rootDir, "index.html");
  if (!fs.existsSync(indexPath)) {
    errors.push("Missing index.html");
  } else {
    const indexHtml = fs.readFileSync(indexPath, "utf8");
    if (!indexHtml.includes('<meta name="baidu-site-verification" content="codeva-6I17CfazB8" />')) {
      errors.push("index.html missing Baidu verification meta tag (codeva-6I17CfazB8)");
    }
  }

  const licensePath = path.join(rootDir, "LICENSE");
  if (!fs.existsSync(licensePath) || !fs.readFileSync(licensePath, "utf8").includes("MITNC-1.0")) {
    errors.push("LICENSE missing MITNC-1.0");
  }

  const robotsPath = path.join(rootDir, "robots.txt");
  if (!fs.existsSync(robotsPath)) {
    errors.push("Missing robots.txt");
  } else {
    const robotsTxt = fs.readFileSync(robotsPath, "utf8");
    if (!robotsTxt.includes("Disallow: /") || !robotsTxt.includes("Sitemap: https://workshop.kurocat.cc/sitemap.xml")) {
      errors.push("robots.txt missing expected Disallow or Sitemap directives");
    }
  }

  return {
    errors,
    summary: {
      sitemapCount,
      checked404Links: REQUIRED_404_LINKS.length,
    },
  };
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const { errors, summary } = validateSeo404();
  if (errors.length > 0) {
    console.error("❌ 404 / No-Soft-404 / SEO routing validation failed:\n");
    for (const err of errors) console.error("  - " + err);
    process.exit(1);
  }
  console.log(
    `✅ 404 & routing check passed! Verified root 404.html (bilingual, noindex/follow, zero soft-404 redirects, ${summary.checked404Links} required nav links), Cloudflare Pages _redirects/_routes.json/_headers/_middleware.js, ${summary.sitemapCount} static sitemap URLs, Baidu verification, MITNC-1.0 & robots.txt.`
  );
}

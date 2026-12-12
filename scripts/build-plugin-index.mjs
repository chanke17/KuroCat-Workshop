#!/usr/bin/env node
/**
 * Builds or verifies community-plugins/index.json from validated community-plugins/<slug>/ folders.
 *
 * Flags:
 *   --check            Read-only check: compares normalized content (ignoring generatedAt)
 *                      against existing community-plugins/index.json and exits non-zero on drift.
 *   --output <path>    Write generated index JSON to an alternate path (supports out-of-repo audits).
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanAndValidatePlugins } from './validate-plugins.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');
const DEFAULT_INDEX_PATH = path.join(ROOT, 'community-plugins', 'index.json');

const argv = process.argv.slice(2);
const checkOnly = argv.includes('--check');
let outputPath = DEFAULT_INDEX_PATH;
const outIdx = argv.indexOf('--output');
if (outIdx !== -1 && argv[outIdx + 1]) {
  outputPath = path.resolve(process.cwd(), argv[outIdx + 1]);
}

const { entries, errors } = scanAndValidatePlugins();
if (errors.length > 0) {
  console.error('❌ 构建插件市场索引失败，请先修复以下校验错误：\n');
  for (const err of errors) console.error('  - ' + err);
  process.exit(1);
}

const normalizedPayload = {
  formatVersion: 1,
  count: entries.length,
  plugins: entries
};

if (checkOnly) {
  if (!fs.existsSync(DEFAULT_INDEX_PATH)) {
    console.error('❌ 缺少 community-plugins/index.json，请先运行 node scripts/build-plugin-index.mjs');
    process.exit(1);
  }
  let existing;
  try {
    existing = JSON.parse(fs.readFileSync(DEFAULT_INDEX_PATH, 'utf8'));
  } catch (e) {
    console.error(`❌ 无法解析现有 community-plugins/index.json: ${e.message}`);
    process.exit(1);
  }
  const existingNorm = {
    formatVersion: existing.formatVersion,
    count: existing.count,
    plugins: existing.plugins
  };
  if (JSON.stringify(existingNorm) !== JSON.stringify(normalizedPayload)) {
    console.error('❌ community-plugins/index.json 与源码目录不同步，请运行 node scripts/build-plugin-index.mjs 更新。');
    process.exit(1);
  }
  console.log(`✅ 插件索引静态校验一致（${entries.length} 款插件，忽略 generatedAt）。`);
  process.exit(0);
}

const outDir = path.dirname(outputPath);
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  outputPath,
  JSON.stringify(
    {
      formatVersion: 1,
      generatedAt: new Date().toISOString(),
      count: entries.length,
      plugins: entries
    },
    null,
    2
  ) + '\n',
  'utf8'
);

console.log(`✨ 已生成插件市场索引：${entries.length} 款插件 -> ${path.relative(ROOT, outputPath) || outputPath}`);

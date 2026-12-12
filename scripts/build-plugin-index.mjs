#!/usr/bin/env node
/**
 * Builds community-plugins/index.json from validated community-plugins/<slug>/ folders.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { scanAndValidatePlugins } from './validate-plugins.mjs';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const ROOT = path.resolve(__dirname, '..');

const { entries, errors } = scanAndValidatePlugins();
if (errors.length > 0) {
  console.error('❌ 构建插件市场索引失败，请先修复以下校验错误：\n');
  for (const err of errors) console.error('  - ' + err);
  process.exit(1);
}

const outDir = path.join(ROOT, 'community-plugins');
fs.mkdirSync(outDir, { recursive: true });
fs.writeFileSync(
  path.join(outDir, 'index.json'),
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

console.log(`✨ 已生成插件市场索引：${entries.length} 款插件 -> community-plugins/index.json`);

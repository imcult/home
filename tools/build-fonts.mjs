#!/usr/bin/env node
/**
 * 重新生成 index.html 所用的 Noto Serif SC 字体子集。
 *
 * 背景：页面只内嵌「实际用到的字」，以 120 KB 左右的体积换取不依赖系统字体 /
 * 字体 CDN 的一致排版。修改首页文案后，若新增了字，需要重新运行本脚本，否则
 * 缺字会回退到系统宋体。
 *
 * 用法：
 *   node tools/build-fonts.mjs
 *
 * 依赖：Node.js >= 18（自带 fetch）。构建时需要能访问 fonts.googleapis.com
 * 与 fonts.gstatic.com；生成的页面运行时不需要外网。
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const htmlPath = path.join(root, 'index.html');
const fontDir = path.join(root, 'assets', 'fonts');

const WEIGHTS = ['400', '600'];
const UA = 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0 Safari/537.36';

let html = fs.readFileSync(htmlPath, 'utf8');

// 去掉上一次生成的字形声明，避免重复
html = html.replace(/@font-face\{font-family:"Noto Serif SC";[^\n]*\n?/g, '');

// 收集页面可见文字
const text = html
  .replace(/<style[\s\S]*?<\/style>/gi, ' ')
  .replace(/<script[\s\S]*?<\/script>/gi, ' ')
  .replace(/<!--[\s\S]*?-->/g, ' ')
  .replace(/<[^>]+>/g, ' ')
  .replace(/&amp;/g, '&')
  .replace(/&nbsp;/g, ' ');
const chars = Array.from(new Set(Array.from(text + '0123456789'))).filter((c) => c.trim() !== '').join('');

fs.mkdirSync(fontDir, { recursive: true });

const faces = [];
for (const weight of WEIGHTS) {
  const cssUrl = 'https://fonts.googleapis.com/css2?family=Noto+Serif+SC:wght@' + weight +
    '&display=swap&text=' + encodeURIComponent(chars);
  const cssRes = await fetch(cssUrl, { headers: { 'user-agent': UA } });
  if (!cssRes.ok) throw new Error('Google Fonts CSS 请求失败：HTTP ' + cssRes.status);
  const css = await cssRes.text();
  const src = (css.match(/url\((https:[^)]+)\)/) || [])[1];
  if (!src) throw new Error('未在 Google Fonts 返回中找到字体地址（weight ' + weight + '）');

  const fontRes = await fetch(src, { headers: { 'user-agent': UA } });
  if (!fontRes.ok) throw new Error('字体文件下载失败：HTTP ' + fontRes.status);
  const buf = Buffer.from(await fontRes.arrayBuffer());
  const file = 'noto-serif-sc-' + weight + '.woff2';
  fs.writeFileSync(path.join(fontDir, file), buf);
  faces.push({ weight, file, size: buf.length });
  console.log('✓ ' + file + '  ' + (buf.length / 1024).toFixed(1) + ' KB');
}

const cssOut = faces.map((f) =>
  '@font-face{font-family:"Noto Serif SC";font-style:normal;font-weight:' + f.weight +
  ';font-display:swap;src:url("assets/fonts/' + f.file + '") format("woff2")}'
).join('\n');

html = html.replace('<style>', '<style>\n' + cssOut);
fs.writeFileSync(htmlPath, html);

console.log('\n字符数 ' + Array.from(chars).length + '，字体合计 ' +
  (faces.reduce((n, f) => n + f.size, 0) / 1024).toFixed(1) + ' KB');

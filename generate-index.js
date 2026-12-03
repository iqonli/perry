/**
 * Perry Static Index Generator
 * A dependency-free TUNA-inspired directory listing for Render Static Sites.
 *
 * Render settings:
 *   Build Command:     node generate-index.js
 *   Publish Directory: site
 *
 * The script never edits the original files. It publishes a filtered copy to site/.
 */
const fs = require('node:fs');
const path = require('node:path');
const { execFileSync } = require('node:child_process');

const source = process.cwd();
const publish = path.join(source, 'site');
const listingName = '__perry_list__.html';
const excludedDirectories = new Set(['.git', '.github', 'node_modules', 'site', '.next', '.cache', '__pycache__']);
const excludedFiles = new Set(['generate-index.js', '.gitignore', '.DS_Store']);

/* Fluent UI System Icons (20px Regular), https://github.com/microsoft/fluentui-system-icons
 * MIT License
 * 
 * Copyright (c) 2020 Microsoft Corporation
 * 
 * Permission is hereby granted, free of charge, to any person obtaining a copy
 * of this software and associated documentation files (the "Software"), to deal
 * in the Software without restriction, including without limitation the rights
 * to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
 * copies of the Software, and to permit persons to whom the Software is
 * furnished to do so, subject to the following conditions:
 * 
 * The above copyright notice and this permission notice shall be included in all
 * copies or substantial portions of the Software.
 * 
 * THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
 * IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
 * FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
 * AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
 * LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
 * OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
 * SOFTWARE.
 */
const iconPaths = {
  "folder": "<path d=\"M4.5 3C3.11929 3 2 4.11929 2 5.5V14.5C2 15.8807 3.11929 17 4.5 17H15.5C16.8807 17 18 15.8807 18 14.5V7.5C18 6.11929 16.8807 5 15.5 5H9.70711L8.21967 3.51256C7.89148 3.18437 7.44636 3 6.98223 3H4.5ZM3 5.5C3 4.67157 3.67157 4 4.5 4H6.98223C7.18115 4 7.37191 4.07902 7.51256 4.21967L8.79289 5.5L7.43934 6.85355C7.34557 6.94732 7.21839 7 7.08579 7H3V5.5ZM3 8H7.08579C7.48361 8 7.86514 7.84196 8.14645 7.56066L9.70711 6H15.5C16.3284 6 17 6.67157 17 7.5V14.5C17 15.3284 16.3284 16 15.5 16H4.5C3.67157 16 3 15.3284 3 14.5V8Z\" fill=\"currentColor\"/>",
  "file": "<path d=\"M6 2C4.89543 2 4 2.89543 4 4V16C4 17.1046 4.89543 18 6 18H14C15.1046 18 16 17.1046 16 16V7.41421C16 7.01639 15.842 6.63486 15.5607 6.35355L11.6464 2.43934C11.3651 2.15804 10.9836 2 10.5858 2H6ZM5 4C5 3.44772 5.44772 3 6 3H10V6.5C10 7.32843 10.6716 8 11.5 8H15V16C15 16.5523 14.5523 17 14 17H6C5.44772 17 5 16.5523 5 16V4ZM14.7929 7H11.5C11.2239 7 11 6.77614 11 6.5V3.20711L14.7929 7Z\" fill=\"currentColor\"/>",
  "archive": "<path d=\"M6.98242 3C7.44648 3.00005 7.89158 3.18455 8.21973 3.5127L9.70703 5H15.5C16.8807 5 18 6.11929 18 7.5V14.5C18 15.8807 16.8807 17 15.5 17H15V17.5381C15 17.793 14.793 18 14.5381 18H11.4619L11.3682 17.9902C11.1581 17.947 11 17.761 11 17.5381V17H4.5C3.11929 17 2 15.8807 2 14.5V5.5C2 4.11929 3.11929 3 4.5 3H6.98242ZM13 13C12.4477 13 12 13.4477 12 14V17H14V14C14 13.4477 13.5523 13 13 13ZM8.14648 7.56055C7.86522 7.84182 7.48371 7.99996 7.08594 8H3V14.5C3 15.3284 3.67157 16 4.5 16H11V14C11 12.8954 11.8954 12 13 12C14.1046 12 15 12.8954 15 14V16H15.5C16.3284 16 17 15.3284 17 14.5V7.5C17 6.67157 16.3284 6 15.5 6H9.70703L8.14648 7.56055ZM13 12H11.5C11.2239 12 11 11.7761 11 11.5C11 11.2239 11.2239 11 11.5 11H13V12ZM14.5 10C14.7761 10 15 10.2239 15 10.5C15 10.7761 14.7761 11 14.5 11H13V10H14.5ZM13 10H11.5C11.2239 10 11 9.77614 11 9.5C11 9.22386 11.2239 9 11.5 9H13V10ZM14.5 8C14.7761 8 15 8.22386 15 8.5C15 8.77614 14.7761 9 14.5 9H13V8H14.5ZM13 8H11.5C11.2239 8 11 7.77614 11 7.5C11 7.22386 11.2239 7 11.5 7H13V8ZM4.5 4C3.67157 4 3 4.67157 3 5.5V7H7.08594C7.21849 6.99996 7.34572 6.94725 7.43945 6.85352L8.79297 5.5L7.5127 4.21973C7.37209 4.07912 7.18127 4.00005 6.98242 4H4.5Z\" fill=\"currentColor\"/>",
  "web": "<path d=\"M6 4C4.89543 4 4 4.89543 4 6V14C4 15.1046 4.89543 16 6 16H14C15.1046 16 16 15.1046 16 14V11.5C16 11.2239 16.2239 11 16.5 11C16.7761 11 17 11.2239 17 11.5V14C17 15.6569 15.6569 17 14 17H6C4.34315 17 3 15.6569 3 14V6C3 4.34315 4.34315 3 6 3H8.5C8.77614 3 9 3.22386 9 3.5C9 3.77614 8.77614 4 8.5 4H6ZM11 3.5C11 3.22386 11.2239 3 11.5 3H16.5C16.7761 3 17 3.22386 17 3.5V8.5C17 8.77614 16.7761 9 16.5 9C16.2239 9 16 8.77614 16 8.5V4.70711L11.8536 8.85355C11.6583 9.04882 11.3417 9.04882 11.1464 8.85355C10.9512 8.65829 10.9512 8.34171 11.1464 8.14645L15.2929 4H11.5C11.2239 4 11 3.77614 11 3.5Z\" fill=\"currentColor\"/>",
  "up": "<path d=\"M3.13269 9.16094C2.94651 9.36488 2.96091 9.68113 3.16485 9.86731C3.36879 10.0535 3.68504 10.0391 3.87122 9.83515L9.50195 3.6673L9.50195 17.498C9.50195 17.7742 9.72581 17.998 10.002 17.998C10.2781 17.998 10.502 17.7742 10.502 17.498L10.502 3.67019L16.13 9.83515C16.3162 10.0391 16.6325 10.0535 16.8364 9.86731C17.0404 9.68113 17.0548 9.36488 16.8686 9.16094L10.5545 2.24458C10.4268 2.10464 10.2592 2.02481 10.0861 2.0051C10.0587 2.00046 10.0306 1.99805 10.002 1.99805C9.97508 1.99805 9.9487 2.00017 9.92298 2.00425C9.74708 2.02242 9.57641 2.10253 9.44673 2.24458L3.13269 9.16094Z\" fill=\"currentColor\"/>",
  "down": "<path d=\"M16.8666 10.8371C17.0528 10.6332 17.0384 10.3169 16.8345 10.1307C16.6305 9.94456 16.3143 9.95895 16.1281 10.1629L10.4974 16.3307V2.5C10.4974 2.22386 10.2735 2 9.99736 2C9.72122 2 9.49736 2.22386 9.49736 2.5V16.3279L3.86927 10.1629C3.68309 9.95895 3.36684 9.94456 3.16289 10.1307C2.95895 10.3169 2.94456 10.6332 3.13074 10.8371L9.44478 17.7535C9.57254 17.8934 9.74008 17.9732 9.91323 17.993C9.94058 17.9976 9.96869 18 9.99736 18C10.0242 18 10.0506 17.9979 10.0763 17.9938C10.2522 17.9756 10.4229 17.8955 10.5526 17.7535L16.8666 10.8371Z\" fill=\"currentColor\"/>",
  "sort": "<path d=\"M2.35355 7.35418L4.99792 4.70981V16.5C4.99792 16.7761 5.22178 17 5.49792 17C5.77407 17 5.99792 16.7761 5.99792 16.5V4.7053L8.64682 7.3542C8.84209 7.54946 9.15867 7.54946 9.35393 7.3542C9.54919 7.15893 9.54919 6.84235 9.35393 6.64709L5.86386 3.15701L5.85387 3.14675C5.81608 3.10895 5.77374 3.07847 5.72861 3.05531C5.65697 3.01841 5.57828 2.99998 5.49959 3L5.49792 3C5.3441 3 5.20649 3.06947 5.11477 3.17874L1.64645 6.64707C1.45118 6.84233 1.45118 7.15891 1.64645 7.35418C1.84171 7.54944 2.15829 7.54944 2.35355 7.35418ZM17.6468 12.6458L15.0025 15.2902L15.0025 3.5C15.0025 3.22386 14.7786 3 14.5025 3C14.2263 3 14.0025 3.22386 14.0025 3.5L14.0025 15.2947L11.3536 12.6458C11.1583 12.4505 10.8417 12.4505 10.6464 12.6458C10.4512 12.8411 10.4512 13.1577 10.6464 13.3529L14.1365 16.843L14.1465 16.8533C14.1843 16.891 14.2266 16.9215 14.2718 16.9447C14.3434 16.9816 14.4221 17 14.5008 17L14.5025 17C14.6563 17 14.7939 16.9305 14.8856 16.8213L18.3539 13.3529C18.5492 13.1577 18.5492 12.8411 18.3539 12.6458C18.1587 12.4506 17.8421 12.4506 17.6468 12.6458Z\" fill=\"currentColor\"/>",
  "chevron": "<path d=\"M7.64582 4.14708C7.84073 3.95147 8.15731 3.9509 8.35292 4.14582L13.8374 9.6108C14.0531 9.82574 14.0531 10.1751 13.8374 10.39L8.35292 15.855C8.15731 16.0499 7.84073 16.0493 7.64582 15.8537C7.4509 15.6581 7.45147 15.3415 7.64708 15.1466L12.8117 10.0004L7.64708 4.85418C7.45147 4.65927 7.4509 4.34269 7.64582 4.14708Z\" fill=\"currentColor\"/>"
};
function icon(name) {
  return `<svg class="ico" viewBox="0 0 20 20" aria-hidden="true" focusable="false">${iconPaths[name]}</svg>`;
}
function fileIcon(name, isDirectory) {
  if (isDirectory) return 'folder';
  if (/\.(?:zip|7z|rar|tar|gz|bz2|xz|zst|tgz|tbz2|txz|cab|001)$/i.test(name) || /\.(?:7z|zip)\.\d+$/i.test(name)) return 'archive';
  if (/\.(?:html?|xhtml)$/i.test(name)) return 'web';
  return 'file';
}


function permitted(relative, isDirectory) {
  const name = path.basename(relative);
  if (name === '.env' || name.startsWith('.env.')) return false;
  if (isDirectory && excludedDirectories.has(name)) return false;
  if (!isDirectory && excludedFiles.has(name)) return false;
  return true;
}
function copyTree(input, output, relative = '') {
  fs.mkdirSync(output, { recursive: true });
  for (const entry of fs.readdirSync(input, { withFileTypes: true })) {
    const sub = relative ? `${relative}/${entry.name}` : entry.name;
    if (!permitted(sub, entry.isDirectory()) || entry.isSymbolicLink()) continue;
    if (entry.isDirectory()) copyTree(path.join(input, entry.name), path.join(output, entry.name), sub);
    else if (entry.isFile()) fs.copyFileSync(path.join(input, entry.name), path.join(output, entry.name));
  }
}
function escapeHTML(s) {
  return String(s).replace(/[&<>"']/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' })[c]);
}
function encodePath(relative) {
  return relative.split('/').filter(Boolean).map(encodeURIComponent).join('/');
}
function hasOriginalIndex(relative) {
  return fs.existsSync(path.join(source, relative, 'index.html'));
}
function browserURL(relative) {
  const base = relative ? '/' + encodePath(relative) + '/' : '/';
  return base + (hasOriginalIndex(relative) ? listingName : '');
}
function sizeText(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  const units = ['KiB', 'MiB', 'GiB', 'TiB'];
  let n = bytes / 1024;
  let i = 0;
  while (n >= 1024 && i < units.length - 1) { n /= 1024; i++; }
  return `${n.toFixed(n < 10 ? 1 : 0)} ${units[i]}`;
}
const dates = new Map();
function lastGitDate(relative) {
  if (dates.has(relative)) return dates.get(relative);
  let value = '—';
  try {
    const v = execFileSync('git', ['log', '-1', '--format=%cs', '--', relative],
      { cwd: source, encoding: 'utf8', stdio: ['ignore', 'pipe', 'ignore'], timeout: 4000 }).trim();
    if (/^\d{4}-\d{2}-\d{2}$/.test(v)) value = v;
  } catch (_) { /* repo history may not be present on some build hosts */ }
  dates.set(relative, value);
  return value;
}
function isListed(relative, entry) {
  return permitted(relative, entry.isDirectory()) && !entry.isSymbolicLink() && (entry.isFile() || entry.isDirectory());
}
function pageHTML(relative, entries) {
  const parts = relative ? relative.split('/') : [];
  const displayPath = '/' + (relative ? relative + '/' : '');
  const crumbs = [`<a href="${browserURL('')}">/</a>`];
  parts.forEach((part, i) => {
    const rel = parts.slice(0, i + 1).join('/');
    crumbs.push(`<a href="${escapeHTML(browserURL(rel))}">${escapeHTML(part)}/</a>`);
  });
  const parent = parts.length ? parts.slice(0, -1).join('/') : null;
  const parentRow = parent === null ? '' : `<tr class="parent"><td><a href="${escapeHTML(browserURL(parent))}">../</a></td><td>—</td><td>—</td></tr>`;
  const rows = entries.map(entry => {
    const rel = relative ? `${relative}/${entry.name}` : entry.name;
    const isDir = entry.isDirectory();
    const stat = fs.statSync(path.join(source, rel));
    const name = entry.name + (isDir ? '/' : '');
    const href = isDir ? browserURL(rel) : '/' + encodePath(rel);
    const date = lastGitDate(rel);
    return `<tr data-name="${escapeHTML(entry.name.toLocaleLowerCase())}" data-type="${isDir ? 'dir' : 'file'}" data-size="${isDir ? -1 : stat.size}" data-date="${escapeHTML(date)}">
      <td><a href="${escapeHTML(href)}">${icon(fileIcon(entry.name, isDir))}${escapeHTML(name)}</a></td>
      <td class="size">${isDir ? '—' : sizeText(stat.size)}</td><td class="date">${escapeHTML(date)}</td>
    </tr>`;
  }).join('\n');
  return `<!DOCTYPE html>
<html lang="zh-CN"><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>Index of ${escapeHTML(displayPath)} · Perry</title>
<style>
:root{color-scheme:light dark;--bg:#fff;--fg:#24292f;--muted:#667085;--line:#e5e7eb;--link:#0969da;--hover:#f4f7fc;--head:#f6f8fa}
@media(prefers-color-scheme:dark){:root{--bg:#101419;--fg:#e8edf3;--muted:#9ba9b8;--line:#303841;--link:#7db6ff;--hover:#1b2633;--head:#191f27}}
*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--fg);font:14px/1.55 -apple-system,BlinkMacSystemFont,"Segoe UI",Arial,"PingFang SC","Microsoft YaHei",sans-serif}
header{padding:18px max(20px,calc((100vw - 1100px)/2));background:var(--head);border-bottom:1px solid var(--line)}
.brand{font-weight:650;font-size:16px;color:var(--fg);text-decoration:none}
main{max-width:1100px;padding:24px 20px 75px;margin:auto}h1{font-weight:600;font-size:25px;margin:0 0 8px;overflow-wrap:anywhere}h1 .index-prefix{color:var(--muted)}
nav{font-size:13px;color:var(--muted);margin-bottom:25px;display:flex;gap:9px;flex-wrap:wrap}
a{color:var(--link);text-decoration:none}a:hover{text-decoration:underline}
.table-wrap{overflow-x:auto;border:1px solid var(--line);border-radius:6px}table{width:100%;border-collapse:collapse;text-align:left;white-space:nowrap}
th{background:var(--head);font-weight:600;color:var(--muted);font-size:12px}th,td{padding:10px 14px;border-bottom:1px solid var(--line)}tbody tr:last-child td{border-bottom:0}tbody tr:hover{background:var(--hover)}
th:first-child,td:first-child{width:65%}th button{font:inherit;font-weight:inherit;color:inherit;padding:0;border:0;cursor:pointer;background:none;text-align:left}
th button:hover{color:var(--link)}.ico{display:inline-block;width:20px;height:20px;vertical-align:middle;color:inherit;fill:currentColor}td a .ico{margin-right:5px;color:var(--fg)}th .ico,nav .ico{width:16px;height:16px}th .ico{margin-left:3px}
.size,.date{color:var(--muted);font-variant-numeric:tabular-nums}footer{margin-top:17px;font-size:12px;color:var(--muted)}
@media(max-width:520px){main{padding:18px 10px}header{padding:13px 15px}h1{font-size:20px}th,td{padding:9px 8px;font-size:12px}.date{font-size:11px}}
</style></head><body>
<header><a class="brand" href="${escapeHTML(browserURL(''))}">Perry's temporary file archive</a></header>
<main><h1><span class="index-prefix">Index of</span> ${escapeHTML(displayPath)}</h1><nav aria-label="Breadcrumb">${crumbs.join(icon('chevron'))}</nav>
<div class="table-wrap"><table><thead><tr><th><button type="button" data-sort="name">File Name${icon('sort')}</button></th><th><button type="button" data-sort="size">File Size${icon('sort')}</button></th><th><button type="button" data-sort="date">Date${icon('sort')}</button></th></tr></thead>
<tbody>${parentRow}${rows}</tbody></table></div>
<footer>${entries.length} items</footer></main>
<script>
const sortIcons={up:"<path d=\"M3.13269 9.16094C2.94651 9.36488 2.96091 9.68113 3.16485 9.86731C3.36879 10.0535 3.68504 10.0391 3.87122 9.83515L9.50195 3.6673L9.50195 17.498C9.50195 17.7742 9.72581 17.998 10.002 17.998C10.2781 17.998 10.502 17.7742 10.502 17.498L10.502 3.67019L16.13 9.83515C16.3162 10.0391 16.6325 10.0535 16.8364 9.86731C17.0404 9.68113 17.0548 9.36488 16.8686 9.16094L10.5545 2.24458C10.4268 2.10464 10.2592 2.02481 10.0861 2.0051C10.0587 2.00046 10.0306 1.99805 10.002 1.99805C9.97508 1.99805 9.9487 2.00017 9.92298 2.00425C9.74708 2.02242 9.57641 2.10253 9.44673 2.24458L3.13269 9.16094Z\" fill=\"currentColor\"/>",down:"<path d=\"M16.8666 10.8371C17.0528 10.6332 17.0384 10.3169 16.8345 10.1307C16.6305 9.94456 16.3143 9.95895 16.1281 10.1629L10.4974 16.3307V2.5C10.4974 2.22386 10.2735 2 9.99736 2C9.72122 2 9.49736 2.22386 9.49736 2.5V16.3279L3.86927 10.1629C3.68309 9.95895 3.36684 9.94456 3.16289 10.1307C2.95895 10.3169 2.94456 10.6332 3.13074 10.8371L9.44478 17.7535C9.57254 17.8934 9.74008 17.9732 9.91323 17.993C9.94058 17.9976 9.96869 18 9.99736 18C10.0242 18 10.0506 17.9979 10.0763 17.9938C10.2522 17.9756 10.4229 17.8955 10.5526 17.7535L16.8666 10.8371Z\" fill=\"currentColor\"/>",sort:"<path d=\"M2.35355 7.35418L4.99792 4.70981V16.5C4.99792 16.7761 5.22178 17 5.49792 17C5.77407 17 5.99792 16.7761 5.99792 16.5V4.7053L8.64682 7.3542C8.84209 7.54946 9.15867 7.54946 9.35393 7.3542C9.54919 7.15893 9.54919 6.84235 9.35393 6.64709L5.86386 3.15701L5.85387 3.14675C5.81608 3.10895 5.77374 3.07847 5.72861 3.05531C5.65697 3.01841 5.57828 2.99998 5.49959 3L5.49792 3C5.3441 3 5.20649 3.06947 5.11477 3.17874L1.64645 6.64707C1.45118 6.84233 1.45118 7.15891 1.64645 7.35418C1.84171 7.54944 2.15829 7.54944 2.35355 7.35418ZM17.6468 12.6458L15.0025 15.2902L15.0025 3.5C15.0025 3.22386 14.7786 3 14.5025 3C14.2263 3 14.0025 3.22386 14.0025 3.5L14.0025 15.2947L11.3536 12.6458C11.1583 12.4505 10.8417 12.4505 10.6464 12.6458C10.4512 12.8411 10.4512 13.1577 10.6464 13.3529L14.1365 16.843L14.1465 16.8533C14.1843 16.891 14.2266 16.9215 14.2718 16.9447C14.3434 16.9816 14.4221 17 14.5008 17L14.5025 17C14.6563 17 14.7939 16.9305 14.8856 16.8213L18.3539 13.3529C18.5492 13.1577 18.5492 12.8411 18.3539 12.6458C18.1587 12.4506 17.8421 12.4506 17.6468 12.6458Z\" fill=\"currentColor\"/>"};
let current='name',reverse=false;
function updateSortIcons(){for(const b of document.querySelectorAll('button[data-sort]')){b.querySelector('svg').innerHTML=sortIcons[b.dataset.sort===current?(reverse?'down':'up'):'sort'];b.closest('th').setAttribute('aria-sort',b.dataset.sort===current?(reverse?'descending':'ascending'):'none');}}
updateSortIcons();
for(const btn of document.querySelectorAll('button[data-sort]'))btn.addEventListener('click',()=>{
 const field=btn.dataset.sort;reverse=current===field?!reverse:false;current=field;updateSortIcons();
 const body=document.querySelector('tbody');const items=[...body.querySelectorAll('tr[data-name]')];
 items.sort((a,b)=>{
  if(a.dataset.type!==b.dataset.type)return a.dataset.type==='dir'?-1:1;
  const c=field==='size'?Number(a.dataset.size)-Number(b.dataset.size):
   field==='date'?a.dataset.date.localeCompare(b.dataset.date):a.dataset.name.localeCompare(b.dataset.name,undefined,{numeric:true});
  return reverse?-c:c;
 });items.forEach(item=>body.append(item));
});
</script></body></html>`;
}
function generate(relative = '') {
  const dir = path.join(source, relative);
  const entries = fs.readdirSync(dir, { withFileTypes: true })
    .filter(e => isListed(relative ? `${relative}/${e.name}` : e.name, e))
    .sort((a, b) => Number(b.isDirectory()) - Number(a.isDirectory()) || a.name.localeCompare(b.name, undefined, { numeric: true }));
  const indexFile = hasOriginalIndex(relative) ? listingName : 'index.html';
  if (entries.some(e => e.name === listingName) && indexFile === listingName) {
    throw new Error(`Reserved file conflict: ${path.join(relative, listingName)}`);
  }
  fs.writeFileSync(path.join(publish, relative, indexFile), pageHTML(relative, entries));
  for (const entry of entries) if (entry.isDirectory()) generate(relative ? `${relative}/${entry.name}` : entry.name);
}

fs.rmSync(publish, { recursive: true, force: true });
copyTree(source, publish);
generate();
console.log('Perry directory index built in site/.');
if (hasOriginalIndex('')) console.log(`Root index.html already exists: browse files at /${listingName}`);
else console.log('Browse files at /');

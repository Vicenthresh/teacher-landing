#!/usr/bin/env node
/*
 * OG images, one per locale: an SVG desk drawn from the aero tokens with the
 * name from src/data/config.json, rendered by rsvg-convert to public/og/<locale>.png.
 * Run by hand (`pnpm og`) after changing the name, the description or the tokens.
 */

import { readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, join } from 'node:path';

const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const read = (...p) => readFileSync(resolve(root, ...p), 'utf8');
const config = JSON.parse(read('src/data/config.json'));
const tokensCss = read('src/styles/tokens.css');
const aero = tokensCss.slice(0, tokensCss.indexOf('}'));
const token = (name) => {
  const m = aero.match(new RegExp(`${name}:\\s*(#[0-9a-fA-F]{3,8})\\s*;`));
  if (!m) throw new Error(`og: token ${name} not found in the aero block`);
  return m[1];
};
const t = Object.fromEntries(
  ['--sky-1', '--sky-2', '--sky-3', '--grass-1', '--grass-2', '--ink', '--ink-soft', '--panel', '--panel-2', '--panel-edge', '--chrome-edge', '--bar-ink', '--accent', '--accent-ink'].map((n) => [n, token(n)]),
);
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

function wrap(text, max) {
  const lines = [];
  let line = '';
  for (const word of text.split(/\s+/)) {
    if (line && (line + ' ' + word).length > max) {
      lines.push(line);
      line = word;
    } else line = line ? `${line} ${word}` : word;
  }
  if (line) lines.push(line);
  return lines.slice(0, 3);
}

function svg(locale) {
  const site = JSON.parse(read(`src/data/site.${locale}.json`));
  const lines = wrap(site.description, 46);
  const font = "Noto Sans, Liberation Sans, DejaVu Sans, sans-serif";
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <defs>
    <linearGradient id="sky" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t['--sky-1']}"/><stop offset=".45" stop-color="${t['--sky-2']}"/><stop offset="1" stop-color="${t['--sky-3']}"/>
    </linearGradient>
    <linearGradient id="ground" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="${t['--grass-1']}"/><stop offset="1" stop-color="${t['--grass-2']}"/>
    </linearGradient>
    <linearGradient id="chrome" x1="0" y1="0" x2="0" y2="1">
      <stop offset="0" stop-color="#ffffff"/><stop offset=".5" stop-color="${t['--panel-2']}"/><stop offset="1" stop-color="${t['--panel-edge']}"/>
    </linearGradient>
    <radialGradient id="sun" cx=".82" cy=".05" r=".45">
      <stop offset="0" stop-color="#ffffff" stop-opacity=".85"/><stop offset="1" stop-color="#ffffff" stop-opacity="0"/>
    </radialGradient>
    <filter id="shadow" x="-10%" y="-10%" width="120%" height="130%">
      <feDropShadow dx="0" dy="18" stdDeviation="18" flood-color="#05202b" flood-opacity=".45"/>
    </filter>
  </defs>
  <rect width="1200" height="630" fill="url(#sky)"/>
  <rect width="1200" height="630" fill="url(#sun)"/>
  <ellipse cx="900" cy="640" rx="620" ry="150" fill="${t['--grass-1']}"/>
  <rect y="540" width="1200" height="90" fill="url(#ground)"/>
  <g filter="url(#shadow)">
    <rect x="120" y="96" width="960" height="400" rx="14" fill="${t['--panel']}" stroke="${t['--chrome-edge']}" stroke-width="3"/>
    <path d="M121.5 110a12.5 12.5 0 0 1 12.5-12.5h932a12.5 12.5 0 0 1 12.5 12.5v52h-957z" fill="url(#chrome)"/>
    <line x1="121.5" y1="162" x2="1078.5" y2="162" stroke="${t['--chrome-edge']}" stroke-width="2"/>
  </g>
  <text x="156" y="140" font-family="${font}" font-size="26" font-weight="700" fill="${t['--bar-ink']}">${esc(config.name)} · ${locale.toUpperCase()}</text>
  <g fill="${t['--panel']}" stroke="${t['--chrome-edge']}" stroke-width="2">
    <rect x="938" y="113" width="36" height="32" rx="4"/><rect x="984" y="113" width="36" height="32" rx="4"/><rect x="1030" y="113" width="36" height="32" rx="4"/>
  </g>
  <g stroke="${t['--bar-ink']}" stroke-width="3" stroke-linecap="round" fill="none">
    <path d="M948 135h16"/><rect x="994" y="121" width="16" height="16"/><path d="M1040 121l16 16M1056 121l-16 16"/>
  </g>
  <text x="168" y="290" font-family="${font}" font-size="88" font-weight="700" fill="${t['--ink']}">${esc(config.name)}</text>
  ${lines.map((l, n) => `<text x="170" y="${356 + n * 44}" font-family="${font}" font-size="34" fill="${t['--ink-soft']}">${esc(l)}</text>`).join('\n  ')}
  <rect x="0" y="582" width="1200" height="48" fill="${t['--accent']}"/>
  <rect x="12" y="589" width="150" height="34" rx="17" fill="${t['--grass-2']}"/>
  <text x="87" y="613" text-anchor="middle" font-family="${font}" font-size="20" font-weight="700" fill="#ffffff">${esc(site.taskbar.start)}</text>
  <text x="1180" y="614" text-anchor="end" font-family="${font}" font-size="22" font-weight="700" fill="${t['--accent-ink']}">${esc(new URL(config.url).host)}</text>
</svg>`;
}

const tmp = mkdtempSync(join(tmpdir(), 'tl-og-'));
for (const locale of ['es', 'en']) {
  const src = join(tmp, `${locale}.svg`);
  writeFileSync(src, svg(locale));
  const out = resolve(root, 'public/og', `${locale}.png`);
  execFileSync('rsvg-convert', ['-w', '1200', '-h', '630', '-o', out, src]);
  console.log(`og: wrote public/og/${locale}.png`);
}

import { existsSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { dirname, resolve, sep } from 'node:path';
import astroConfig from '../astro.config.mjs';

export const root = resolve(dirname(fileURLToPath(import.meta.url)), '..');
export const dist = resolve(process.env.DIST_DIR ?? resolve(root, 'dist'));
const base = `/${String(astroConfig.base ?? '/').replace(/^\/+|\/+$/g, '')}/`.replace(/^\/\/$/, '/');

export function distFile(href, page = '/') {
  const url = new URL(href, `http://site${base}${page.replace(/^\//, '')}`);
  if (url.host !== 'site' && url.origin !== new URL(astroConfig.site ?? 'http://site').origin) return null;
  let path = decodeURIComponent(url.pathname);
  if (base !== '/' && path.startsWith(base)) path = path.slice(base.length - 1);
  const file = resolve(dist, `.${path}`);
  return file.startsWith(dist + sep) ? file : null;
}

export function requireAsset(href, page, fail) {
  const file = distFile(href, page);
  if (file && existsSync(file)) return file;
  fail(`${page}: asset "${href}" is missing from dist/${file ? ` (${file.slice(dist.length + 1)})` : ''}`);
  return null;
}

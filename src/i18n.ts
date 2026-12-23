import config from './data/config.json';
import siteEs from './data/site.es.json';
import siteEn from './data/site.en.json';
import homeEs from './data/home.es.json';
import homeEn from './data/home.en.json';

export const LOCALES = ['es', 'en'] as const;
export type Locale = (typeof LOCALES)[number];

const site: Record<Locale, typeof siteEs> = { es: siteEs, en: siteEn };
const home: Record<Locale, typeof homeEs> = { es: homeEs, en: homeEn };

export const asLocale = (value?: string): Locale => (value === 'en' ? 'en' : 'es');

export function copy(value?: string) {
  const locale = asLocale(value);
  return { locale, config, site: site[locale], home: home[locale] };
}

export const localePath = (locale: Locale) => (locale === 'es' ? '/' : `/${locale}/`);

export const absolute = (path: string) => new URL(path, config.url).href;

/* testimonials publish only real entries, and only once `show` is on; dev shows the placeholders */
export function testimonials(value?: string) {
  const t = copy(value).home.testimonials;
  const items = import.meta.env.DEV ? t.items : t.show ? t.items.filter((item) => !item.placeholder) : [];
  return { ...t, items };
}

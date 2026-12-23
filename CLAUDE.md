# teacher-landing

Static landing site for a Chilean ESL teacher, dressed as a 2004 desktop
(Frutiger Aero base 75 / Y2K accents 25). Astro 7, static output, hand-written CSS,
~5 KB vanilla JS. No Tailwind, no UI kit, no runtime dependencies.
Plan, budget and open questions live in the vault hub `Projects/Teacher Landing/Teacher Landing.md`.

## Run and check

System node may be broken: `export PATH="$HOME/.local/node/bin:$PATH"` first.

```sh
pnpm dev            # http://localhost:4321 — /, /en/, /styleguide/
pnpm build          # astro check && astro build (0 errors, 0 warnings)
pnpm measure        # build + contrast audit + weight budget + check:desk (the full gate)
```

`pnpm icons` regenerates the icon atlases from `.assets/` (needs Python + Pillow; never run by build).
`pnpm og` regenerates `public/og/{es,en}.png` from the aero tokens, `config.json` name and site description (needs `rsvg-convert`; commit the PNGs).

## Layout

- `src/pages/index.astro` (ES, `/`) and `src/pages/en/index.astro` (EN) both render `components/Home.astro`.
- `src/pages/styleguide.astro` is the Phase 0 design gate. Spanish only, not a page skin.
- `src/i18n.ts` → `copy(Astro.currentLocale)` returns `{ site, home, config, locale }`.
- Copy: `src/data/{site,home}.{es,en}.json`. The EN files are typed as the ES shape, so a
  missing key fails `astro check`.
- `src/data/config.json`: working name (`Teacher Landing`) and site URL. The one place to
  change them; `astro.config.mjs` reads the URL for canonical/hreflang.
- Testimonials: `home.*.json` → `testimonials`. Entries with `placeholder: true` never build; the window,
  desk icon and nav link appear only when `show: true` and a real entry exists (dev shows the placeholders).
- `src/styles/tokens.css` is the token layer (aero, xp, 90s, y2k skins + shared `:root`);
  `src/styles/base.css` reads tokens only. `src/scripts/desktop.js` is all the JS.

## Rules

- Copy never goes in `.astro` markup: add the key to both `*.es.json` and `*.en.json`.
- Window ids and hashes (`#inicio`, `#cv`, …) are the same in both locales; the language
  switch carries the open window across.
- No new literal colours in `base.css`: add a token, and add a pair to `scripts/contrast.mjs`
  when text sits on it. Every pair must pass (`pnpm measure:contrast`).
- Budget: ≤ 100 KB gzip HTML+CSS+JS per page, ≤ 350 KB first load (`pnpm measure:weight`).
- Everything works with JS off: windows open via `:target`, the boot screen is `hidden` in
  HTML. Boot never plays under `prefers-reduced-motion`, is skippable (click, Esc, Enter,
  Skip button) and plays once per session.
- Phone mode (< 48rem or < 32rem tall) shows one full-screen window at a time.
- `docs/desktop.md` holds the desk decisions; `docs/phase-0.md` is a historical record.
- Effects land in `/styleguide` before a section. Real content is Phase 2: keep copy placeholder
  and never invent facts about the teacher.
- Deploy target is Cloudflare Pages (`dist/`, build `pnpm build`); accounts are the owner's.

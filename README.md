# teacher-landing

Static landing site for a Chilean ESL teacher, dressed as a 2004 desktop
(Frutiger Aero base, Y2K accents). **Astro + hand-written CSS, no Tailwind, no UI kit.**

The design brief, budget, traps and phases live in the vault:
`Projects/Teacher Landing/Teacher Landing.md` (hub) and
`Pitches/Teacher Landing - Pitch.md`.

**Phase 0 (style gate) is built** — see [`docs/phase-0.md`](docs/phase-0.md) for
the measurements, the verdict and the blocked decisions. A **draft home page**
now lives on `/` (Spanish) and `/en/` (English) with placeholder content
("Miss Javi"): a no-scroll desktop where icons open draggable windows (hero,
contact chat, CV, projects, blog), a taskbar with one button per open window,
a theme switcher (Aero / XP / 90s) with one animated backdrop per skin, and an
ES/EN switch. Real content is Phase 2.

## Screenshots

The home page draft (`/`), placeholder copy only. The theme switcher in the
taskbar tray moves the desktop between the three page skins; the boot screen
plays once per session and these shots show the settled desktop. On a phone
the icon grid is the resting state and a window opens as a full-screen sheet.

| `/` — Aero (default: koi pond under a dot matrix) | `/` — XP (hill and clouds) |
| --- | --- |
| ![Home in the Aero skin](docs/screenshots/home-aero.png) | ![Home in the XP skin](docs/screenshots/home-xp.png) |

| `/` — 90s (starfield) | `/` — phone, 390 px |
| --- | --- |
| ![Home in the 90s skin](docs/screenshots/home-90s.png) | ![Home on a phone](docs/screenshots/home-mobile.png) |

| `/styleguide/` — the skin plates | `/styleguide/` — ingredient audit |
| --- | --- |
| ![Aero and Y2K plates side by side](docs/screenshots/styleguide-plates.png) | ![Ingredient audit cards](docs/screenshots/styleguide-ingredients.png) |

`/styleguide/` §05 — the new themes (XP, 90s), backdrops and old-internet garnish:

![Styleguide themes and garnish section](docs/screenshots/styleguide-themes.png)

## Commands

```sh
pnpm install
pnpm dev              # http://localhost:4321 — /, /en/ and /styleguide/
pnpm build            # astro check && astro build
pnpm preview          # production build, for Lighthouse

pnpm measure:contrast # WCAG audit → src/data/contrast.json (exits 1 on failure)
pnpm measure:weight   # gzip weight from dist/ → src/data/weight.json (exits 1 over budget)
pnpm check:desk       # structural gate on dist/: windows, icons, lang/hreflang, og, reduced motion
pnpm measure          # build + contrast + weight + check:desk (the full gate)

pnpm icons            # rebuild the icon atlases from .assets/ (Python + Pillow)
pnpm og               # rebuild public/og/{es,en}.png (needs rsvg-convert)
```

System node may be broken on the dev machine: `export PATH="$HOME/.local/node/bin:$PATH"` first.

## Structure

```
src/
  components/           Home (the page), Desktop + DeskIcon, Window, Taskbar,
                        ThemeSwitch, Backdrop, Boot*, Garnish, Ticker, VisitorCounter
    sections/           Hero, Contact, Cv, Projects, Blog, Testimonials (hidden until real)
    styleguide/         Plate + IngredientDemo
  data/                 copy (*.es.json / *.en.json), config.json, icons.json, generated measurements
  i18n.ts               copy(locale), localePath, testimonials gate
  layouts/Base.astro    head, meta, canonical/hreflang/og, skin head script, SVG sprite
  pages/index.astro      `/` (ES) → Home; pages/en/index.astro is `/en/`
  pages/styleguide.astro  the design gate: plates, ingredients, themes §05, numbers
  scripts/desktop.js    window manager, icons, keyboard move, taskbar, start menu, boot, sound, skins
  styles/tokens.css     aero + y2k + xp + 90s skins
  styles/base.css       every ingredient + the home sections, token-driven
  cursors/              SVG sources for the PNG cursors in public/
public/
  fonts/                Silkscreen 400/700, Latin subset + OFL licence
  cursors/              32 px PNG cursors
  icons/                xp.webp + 98.webp atlases, NOTICE.txt
  og/                   es.png + en.png share cards
scripts/                contrast, weight, desk-check, icons, og
docs/desktop.md         the desk decisions record
docs/phase-0.md         the Phase 0 record
docs/screenshots/       README captures (home + styleguide)
```

## Rules

- Budget: ≤ 100 KB HTML+CSS+JS gzipped per page, ≤ 350 KB first load, LCP < 2.5 s on 4G.
- No component library, no CSS framework, no animation library.
- Copy and prices live in content files (`src/data/` now, `src/content/` in Phase 2),
  never in `.astro` markup.
- Spanish is the default locale (`/`), English under `/en/` (copy in `src/data/*.en.json`,
  read through `src/i18n.ts`). Working name and site URL live in `src/data/config.json`.
- Effects are added to the styleguide first, then to a section.
- Every text pair on a gradient or translucent surface has to pass AA in
  `src/data/contrast.json` before it ships.

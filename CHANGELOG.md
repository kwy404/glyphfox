# Changelog

All notable changes to glyphfox are documented here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/) and the project uses [Semantic Versioning](https://semver.org/).

## [1.4.1] - 2026-12-04

### Fixed

- Phones and tablets can change the ink again: below 861 px the ink drums sit in the menu with larger targets, and between 861 and 1080 px they stay in the header as a compact row. In 1.4.0 they were hidden below 1080 px.
- The universe page no longer logs a 404 for `/universe-data/catalog.json` when you run the site locally. That address is only checked on localhost; `npm run serve` now serves the built universe data from `packages/universe/dist` and otherwise fetches them from the published package on jsDelivr, which is where the live site reads it.
- The banner SVGs no longer import Google Fonts. `npm run art:png` renders them with the site's self hosted fonts and refuses any request to another host.

## [1.4.0] - 2026-12-04

### Added

- The site has a new design: a risograph print shop. Every section is printed in two or three inks, the headlines are misregistered and snap into register as the pointer comes near, the icon tiles press like rubber stamps, and Fenn is a cut paper print on the home page, the 404 page and the banners. The design is written down in `docs/DESIGN.md`.
- Ink drums in the header re-ink the whole site (orange, pink, blue, sunflower or teal) for the session. They are a radio group that works with the arrow keys.
- The site has no browser default controls left: selects open a listbox, color inputs open an ink swatch picker with a hue strip and a hex field, number inputs get stepper buttons, and checkboxes, ranges, file inputs and scrollbars are drawn in ink. The native controls stay in the page, so every tool works as before, and the new ones follow the WAI-ARIA patterns for their roles. They run on Voodoo.js.
- `npm run art:png` renders the README banners, the social preview and the site's Open Graph image from their SVGs.

### Fixed

- The light and dark theme follows the system when nothing was chosen, cached pages pick up a new theme script, and browsers that force dark pages (Opera GX, Chromium Auto Dark Mode) keep the theme you picked.
- The theme color of the browser bar now follows the theme toggle instead of staying dark.
- CI failed on main because the committed service worker and asset manifest were older than the pages. They are rebuilt, and the workflow moved to actions/checkout v7, actions/setup-node v7 and actions/cache v6, which removes the Node.js 20 deprecation warning.

## [1.3.1] - 2026-11-13

### Fixed

- An unknown icon name (for example `<glyph-fox name="github">`) no longer freezes the page. The web component, the smart web component, Lit and Solid asked the loader again after every redraw, so a name that does not exist loaded, redrew and loaded forever in microtasks, and the browser never reached DOMContentLoaded. A name that failed to load is now remembered, the element renders empty, and the console shows one warning with a link to search the set. Registering the icon later with `registerIcons` makes it render.

## [1.3.0] - 2026-10-24

### Added

- The display (60 icons on the 48 grid) and isometric (30 icons) collections ship in the package: `display/NAME` and `isometric/NAME` work in `toSvg`, `getIcon`, the web component and the CDN build, their data is in `glyphfox/collections`, and React, Vue and Svelte components come from `glyphfox/<framework>/collections`.
- Solid, Preact and Lit run the shared trigger engine, so inView, hover, focus, press, `triggerParent` and frame timelines play there as in React, Vue and Svelte.
- Every one of the 860 base icons now plays a designed animation made for it.
- The film on the home page plays in glyphfox's own player: play morphs into pause, the timeline has chapters and thumbnail previews, and it has captions, speed, picture in picture, fullscreen and keyboard shortcuts.
- The native exports, smart icons and framework pages (the overview and the Next.js, Nuxt, Remix, SvelteKit, Alpine.js and htmx recipes) in Portuguese (Brazil), Spanish, French and German.
- A browser smoke test (`npm run e2e`) in its own CI job that opens every main page in the five languages on desktop and phone.
- Icon request and bug report forms and a contributing guide.

### Fixed

- The universe gallery and compare views threw an error, so the comparison never rendered.
- On phones the set picker, the studio, Labs, the smart icons page and the universe page no longer cut off content or scroll sideways.

## [1.2.0] - 2026-10-23

### Added

- 165 more base icons for health, accessibility, faces, gestures, education, science, transport, buildings, the household, tools, clothing, weather, currencies, files, folders, devices and arrows, each with categories, tags and a designed animation.
- 22 display icons on the 48 grid and 19 isometric icons. glyphfox now has 993 icons: 770 base, 90 brand, 43 animated, 60 display and 30 isometric.
- A set picker on the Icons page: choose glyphfox or any of the 245 open license sets, each with its count, license and preview, search one set or all of them, and give set icons weight, corners, color, rotation and motion. The URL keeps the chosen set.

## [1.1.0] - 2026-10-23

### Added

- 41 new base icons for text formatting, charts and math, each with categories, tags and a designed animation: the set now has 605 base icons, 43 animated, 38 display and 11 isometric icons.
- The social category: 90 brand icons named `brand-*` (Instagram, WhatsApp, Facebook, X, TikTok, YouTube, LinkedIn, Telegram, Discord, GitHub and more), each with tags and an animation. Brand icons are trademarks of their owners.
- Universe in the main navigation and an "Other sets" entry on the Icons page that opens all 414,952 icons in 245 sets.

### Fixed

- The home hero: the icons now draw Fenn at the size and place of the drawing, with the head in the accent color.

## [1.0.0] - 2026-10-23

### Added

- The icon set: original icons on a 24 grid with categories and tags, checked by the icon lint.
- Variable axes in every package: `weight` (1 to 3 with optical compensation at small sizes), `corners` (round or sharp) and `variant` (outline, duotone and a solid style generated at build time from closed shapes).
- The morph engine: any icon into any other, hand tuned pairs, `useMorph` for React, `useMorph` for Vue, `morphStore` for Svelte, the `morph` and `morph-to` attributes of the web component and a CSS only fallback.
- Fusion: `fuse()` combines 2 to 10 icons with the overlap, side, stack, grid, orbit, badge and inside layouts, with knockout gaps, and the result passes the icon lint.
- Living states: draw, pop, wiggle, spin, pulse, bounce and shake on mount, hover, click or a state prop, respecting `prefers-reduced-motion`.
- Modifiers: plus, minus, check, x, alert, lock, clock, sync, arrow-up, arrow-down and dot badges in any corner with knockout gaps.
- 23 shared props with the same names in React, Vue, Svelte, Angular and the web component.
- Packages: `glyphfox` (core, icons, `toSvg`, `icons.json`, `sprite.svg`, runtime), `glyphfox/react`, `glyphfox/vue`, `glyphfox/svelte`, `glyphfox/web` with a single file CDN build, `glyphfox/tailwind` (v3 and v4), `glyphfox/core`, `glyphfox/tools` and `glyphfox-angular`.
- Framework packages with the same props, generated by the build, tree shakable and typed: `glyphfox/solid`, `glyphfox/preact`, `glyphfox/qwik` (Qwik 2), `glyphfox/lit` (Lit elements), `glyphfox/astro` (.astro components), `glyphfox/native` (React Native with react-native-svg, living states sampled frame by frame) and `glyphfox/ember` (helpers), each with an optional peer dependency.
- `glyphfox/react/server`: hook free `Icon` and `Fusion` for React Server Components that ship no JavaScript; the `glyphfox/react` modules are marked `'use client'`.
- Framework guides and recipes for Next.js App Router, Nuxt, SvelteKit, Remix, Alpine and htmx, in the README and in the docs under `frameworks/`.
- The `glyphfox` CLI: search, show with a terminal preview, copy in nine formats, fuse, morph, build subsets (sprite, CSS masks, package), lint and Fox-ify.
- Icon sources: `registerIconSource(prefix, source)` makes `prefix:name` icons from other sets work in `toSvg`, every component, the web component and the CDN, with weight, animations, modifiers and Fusion on stroke icons and a fallback for filled icons.
- The studio site: icon browser, live customization, sketch search, editor, Fox-ify, Fusion, brand kit and 3D.
- Fenn illustrations (sitting, running, drawing, orbit) built from the icon geometry, README banners and the social preview.
- Multilingual search: synonyms in English, Portuguese, Spanish, French and German, accent folding and simple plurals in `search()`, the new `searchIcons()`, the CLI (`--lang`) and the studio.
- Shared collections in the studio: a share link that carries the whole collection, compressed, in its URL fragment, and live sessions where friends edit one collection together over WebRTC, paired with six words through public MQTT relays, end to end encrypted, with presence and last writer wins merging per icon.
- Glyph script: a tiny text language for icons (circle, ellipse, rect with radius, line, polyline, polygon, arc, path, group, mirror x or y, repeat around a center) with errors at the line and column, compiled to SVG that passes the icon lint. In `glyphfox/script`, the `glyphfox script file.gfs` command and a live playground in the studio Labs page.
- `glyphfox scan [dir]`: finds the icons a project uses in JS, TS, JSX, Vue, Svelte, Angular templates and HTML, builds the minimal subset as a sprite or an ES module and flags icons without an accessible label where one is needed.
- Exports in `glyphfox/export`, the CLI and the studio Labs page: an animated favicon (a canvas runtime with a static fallback), CSS cursors (PNG at 32 and 64 px with a hotspot), plotter output (single line SVG ordered for minimal pen travel, and G-code with feed rates and pen up and down commands) and STL from an extruded icon (thickness and bevel).
- Sketch search in the studio: the 24 closest icons appear while you draw, ranked in the page against a compact shape index built by `scripts/labs/sketch-index.mjs` (32 by 32 stroke masks expanded into distance fields, stroke direction histograms and Zernike moments).
- The brand kit previews the whole set themed and exports one zip with themed SVG files, a sprite, CSS variables, a favicon set (ico, 16, 32, 180, 192 and 512 PNGs), app icons and a package.json skeleton.
- The studio site in English, Portuguese (Brazil), Spanish, French and German: static pages per language with hreflang tags, a language menu in the header and the footer, and the language of the browser picked on the first visit.

[1.3.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.3.0
[1.2.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.2.0
[1.1.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.1.0
[1.0.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.0.0

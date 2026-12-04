# Design of the studio site: the riso print shop

glyphfox makes glyphs that change weight, morph and fuse. The site treats every page as a print run from a small risograph shop: each section is a poster pulled in two or three inks, the plates never sit in perfect register, and the icons are rubber stamps. Fenn the fox is a cut paper print. Nothing on the site looks like a generic dark product page.

## Paper and ink

| Token | Light: newsprint | Dark: black stock |
| --- | --- | --- |
| paper (`--bg`) | `#f1ebdf` | `#141217` |
| sheet (`--panel`) | `#f8f4ec` | `#1e1b23` |
| key ink (`--text`) | riso black `#1c1a22` | paper white `#f4efe6` |
| orange ink (`--accent`) | fluoro orange `#ff6a13` | `#ff7a2a` |
| blue ink (`--blue`) | federal blue `#2f4fd8` | `#8199ff` |
| pink ink (`--pink`) | fluoro pink `#f2479b` | `#ff6db3` |
| yellow ink (`--sun`) | sunflower `#ffc21a` | `#ffd04a` |

Light mode is the newsprint original. Dark mode is the same poster screen printed with fluorescent inks on black stock, so the inks get brighter, not the paper grayer. Text on paper uses the key ink or `--accent-text` (a darker orange that passes 4.5:1); the bright orange is a fill, never small text.

## Type

- Display: **Syne** 700 and 800, tight tracking, set like poster headlines.
- Text: **Hanken Grotesk**, 400 to 700.
- Mono: **Martian Mono** at a narrow width, for code, plate labels and numbers.

All three are self hosted in `docs/assets/fonts` (latin subset, SIL Open Font License, from the Fontsource packages) with `font-display: swap`, so the site makes no request to another host; the system stack is the fallback.

## Grid and shapes

- 1200 px container, 12 columns on the landing page, sections stacked like sheets on a drying rack.
- Corners are cut paper: 4 to 8 px radii, 2 px key ink borders on interactive pieces.
- Depth comes from a second plate, not a blur: cards and buttons carry an offset block in another ink (`--plate`), often as halftone dots.
- Paper grain everywhere (an SVG turbulence texture in the page background), halftone dots for shade.

## Hero

A poster on the press. The headline is printed twice, in orange and blue plates that drift out of register and snap into register as the pointer comes near. Behind it, hundreds of real icons from the set fly in and settle into Fenn (the existing swarm), over a cut paper Fenn in three inks with a halftone sun, crop marks, a color bar and ink swatches on the edge of the sheet.

## Signature interactions

1. **Registration.** Headlines and the hero poster are misregistered on purpose; pointer proximity (or focus) pulls the plates into register.
2. **Ink drums.** The header and hero carry a row of riso ink drums (orange, pink, blue, sunflower, teal). Picking one re-inks the whole site, icons and swarm included. It is a radio group with arrow keys and stays for the session.
3. **Rubber stamps.** Icon tiles press down like a stamp on hover and leave a halftone ink ring.

## Motion

Short and mechanical, like a drum turning: plates slide 2 to 6 px, stamps press 3 px, reveals feed in from the paper edge. Everything stops under `prefers-reduced-motion`.

## Illustrations

Hand drawn SVG, flat ink shapes with `mix-blend-mode: multiply` (light) or `screen` (dark) so overlaps make the third color, halftone patterns for shade, crop and registration marks as ornaments: the cut paper Fenn (hero), an ink roller, a stack of printed sheets, a paper jam for the 404 page and an empty tray for empty states.

## Controls

No browser default controls. Selects become listboxes, color inputs open an ink swatch picker with a hue strip and a hex field, number inputs get stepper buttons, file inputs a stamped button, checkboxes a switch, ranges a printed rule with a stamp thumb, and scrollbars are drawn in ink. The native element stays in the page as the source of truth, so every tool keeps working, and the custom part follows the WAI-ARIA pattern for its role. They are Voodoo.js islands (pinned on jsDelivr), mounted only where the page has such a control.

## Forced dark

The theme sets `color-scheme: only light` or `only dark` with `!important`, so browsers that force dark pages (Opera GX, Chromium Auto Dark Mode) keep the chosen poster.

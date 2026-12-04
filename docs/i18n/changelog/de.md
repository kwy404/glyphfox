# Änderungsprotokoll

Alle nennenswerten Änderungen an glyphfox werden hier dokumentiert. Das Format basiert auf [Keep a Changelog](https://keepachangelog.com/de/1.1.0/), und das Projekt hält sich an [Semantic Versioning](https://semver.org/lang/de/).

## [1.4.1] - 2026-12-04

### Behoben

- Auf Smartphones und Tablets lässt sich die Farbe wieder wechseln: unter 861 px liegen die Farbtrommeln im Menü, mit größeren Zielen, und zwischen 861 und 1080 px bleiben sie als kompakte Reihe in der Kopfzeile. In 1.4.0 waren sie unter 1080 px ausgeblendet.
- Die Universum-Seite meldet beim lokalen Betrieb keinen 404 mehr für `/universe-data/catalog.json`. Diese Adresse wird nur auf localhost abgefragt; `npm run serve` liefert jetzt die gebauten Universum-Daten aus `packages/universe/dist` und leitet sonst auf das veröffentlichte Paket bei jsDelivr weiter, aus dem auch die Live-Website liest.
- Die Banner-SVGs importieren Google Fonts nicht mehr. `npm run art:png` rendert sie mit den selbst gehosteten Schriften der Website und verweigert jede Anfrage an einen anderen Host.

## [1.4.0] - 2026-12-04

### Hinzugefügt

- Die Website hat ein neues Design: eine Risografie-Druckerei. Jeder Abschnitt ist in zwei oder drei Farben gedruckt, die Überschriften stehen außer Passer und rasten ein, wenn der Zeiger näher kommt, die Icons drücken sich wie Stempel ein, und Fenn ist ein Scherenschnittdruck auf der Startseite, der 404-Seite und den Bannern. Das Design ist in `docs/DESIGN.md` beschrieben.
- Farbtrommeln in der Kopfzeile färben die ganze Website für die Sitzung neu ein (Orange, Pink, Blau, Sonnenblume oder Petrol). Sie sind eine Optionsgruppe, die mit den Pfeiltasten funktioniert.
- Die Website hat keine Standard-Steuerelemente des Browsers mehr: Auswahlfelder öffnen eine Liste, Farbfelder öffnen eine Farbauswahl mit Tintenfeldern, Farbtonleiste und Hex-Feld, Zahlenfelder bekommen Schrittknöpfe, und Kontrollkästchen, Schieberegler, Dateifelder und Bildlaufleisten sind in Tinte gezeichnet. Die nativen Steuerelemente bleiben auf der Seite, daher funktioniert jedes Werkzeug wie bisher, und die neuen folgen den WAI-ARIA-Mustern ihrer Rolle. Sie laufen mit Voodoo.js.
- `npm run art:png` rendert die README-Banner, die Social-Vorschau und das Open-Graph-Bild der Website aus ihren SVGs.

### Behoben

- Das helle und dunkle Thema folgt dem System, wenn nichts gewählt wurde, zwischengespeicherte Seiten erhalten das neue Theme-Skript, und Browser, die dunkle Seiten erzwingen (Opera GX, Auto Dark Mode von Chromium), behalten das gewählte Thema.
- Die Farbe der Browserleiste folgt jetzt dem Theme-Schalter, statt dunkel zu bleiben.
- Das CI schlug auf main fehl, weil der eingecheckte Service Worker und das Asset-Manifest älter waren als die Seiten. Sie sind neu erzeugt, und der Workflow nutzt jetzt actions/checkout v7, actions/setup-node v7 und actions/cache v6, wodurch die Warnung zur Abkündigung von Node.js 20 verschwindet.

## [1.3.1] - 2026-11-13

### Behoben

- Ein unbekannter Icon-Name (zum Beispiel `<glyph-fox name="github">`) friert die Seite nicht mehr ein. Die Web Component, die Smart Web Component, Lit und Solid riefen den Loader nach jedem Neuzeichnen erneut auf, sodass ein nicht vorhandener Name in Microtasks endlos lud, neu zeichnete und wieder lud, und der Browser nie DOMContentLoaded erreichte. Ein Name, dessen Laden fehlgeschlagen ist, wird jetzt gemerkt, das Element bleibt leer, und die Konsole zeigt eine einzige Warnung mit einem Link zur Suche im Set. Wird das Icon später mit `registerIcons` registriert, wird es angezeigt.

## [1.3.0] - 2026-10-24

### Hinzugefügt

- Die Display-Sammlung (60 Icons im 48er-Raster) und die isometrische Sammlung (30 Icons) sind im Paket: `display/NAME` und `isometric/NAME` funktionieren in `toSvg`, `getIcon`, der Web Component und dem CDN-Build, ihre Daten liegen in `glyphfox/collections`, und die Komponenten für React, Vue und Svelte kommen aus `glyphfox/<framework>/collections`.
- Solid, Preact und Lit nutzen dieselbe Trigger-Engine, daher laufen inView, Hover, Fokus, Press, `triggerParent` und Frame-Timelines dort wie in React, Vue und Svelte.
- Alle 860 Basis-Icons spielen jetzt eine eigens gestaltete Animation.
- Der Film auf der Startseite läuft im eigenen Player von glyphfox: Play verwandelt sich in Pause, die Zeitleiste hat Kapitel und Vorschaubilder, dazu Untertitel, Geschwindigkeit, Bild im Bild, Vollbild und Tastenkürzel.
- Die Seiten zu nativen Exporten, Smart Icons und Frameworks (die Übersicht und die Rezepte für Next.js, Nuxt, Remix, SvelteKit, Alpine.js und htmx) auf Portugiesisch, Spanisch, Französisch und Deutsch.
- Ein Browser-Test (`npm run e2e`) mit eigenem CI-Job, der jede Hauptseite in den fünf Sprachen auf Desktop und Smartphone öffnet.
- Formulare für Icon-Wünsche und Fehlerberichte und ein Leitfaden für Beiträge.

### Behoben

- Die Galerie und der Vergleich im Universum warfen einen Fehler, der Vergleich erschien nie.
- Auf Smartphones schneiden die Set-Auswahl, das Studio, Labs, die Smart-Icons-Seite und die Universum-Seite keinen Inhalt mehr ab und scrollen nicht mehr seitlich.

## [1.2.0] - 2026-10-23

### Hinzugefügt

- 165 weitere Basis-Icons für Gesundheit, Barrierefreiheit, Gesichter, Gesten, Bildung, Wissenschaft, Verkehr, Gebäude, Haushalt, Werkzeuge, Kleidung, Wetter, Währungen, Dateien, Ordner, Geräte und Pfeile, jedes mit Kategorien, Schlagwörtern und einer gestalteten Animation.
- 22 Display-Icons im 48er-Raster und 19 isometrische Icons. glyphfox hat jetzt 993 Icons: 770 Basis, 90 Marken, 43 animiert, 60 Display und 30 isometrisch.
- Eine Set-Auswahl auf der Icons-Seite: glyphfox oder eines der 245 Sets mit offener Lizenz wählen, jedes mit Anzahl, Lizenz und Vorschau, in einem Set oder in allen suchen und ihren Icons Strichstärke, Ecken, Farbe, Drehung und Animation geben. Die URL behält das gewählte Set.

## [1.1.0] - 2026-10-23

### Hinzugefügt

- 41 neue Basis-Icons für Textformatierung, Diagramme und Mathematik, jedes mit Kategorien, Schlagwörtern und einer eigenen Animation: Das Set umfasst jetzt 605 Basis-Icons, 43 animierte, 38 große Schau-Icons und 11 isometrische Icons.
- Die Kategorie Social: 90 Markensymbole mit Namen `brand-*` (Instagram, WhatsApp, Facebook, X, TikTok, YouTube, LinkedIn, Telegram, Discord, GitHub und mehr), jedes mit Schlagwörtern und einer Animation. Markensymbole sind Marken ihrer Inhaber.
- Universum in der Hauptnavigation und ein Eintrag "Weitere Sets" auf der Icons-Seite, der alle 414.952 Icons in 245 Sets öffnet.

### Behoben

- Der Hero der Startseite: die Icons zeichnen Fenn jetzt in Größe und Lage der Zeichnung, mit dem Kopf in der Akzentfarbe.

## [1.0.0] - 2026-10-23

### Hinzugefügt

- Das Icon-Set: eigens gezeichnete Icons auf einem 24er-Raster mit Kategorien und Tags, geprüft vom Icon-Lint.
- Variable Achsen in jedem Paket: `weight` (1 bis 3 mit optischem Ausgleich bei kleinen Größen), `corners` (round oder sharp) und `variant` (outline, duotone und solid, ein Stil, der beim Build aus geschlossenen Formen erzeugt wird).
- Die Morph-Engine: jedes Icon in jedes andere, von Hand abgestimmte Paare, `useMorph` für React, `useMorph` für Vue, `morphStore` für Svelte, die Attribute `morph` und `morph-to` der Web Component und ein reiner CSS-Fallback.
- Fusion: `fuse()` kombiniert 2 bis 10 Icons mit den Layouts overlap, side, stack, grid, orbit, badge und inside, mit Aussparungen, und das Ergebnis besteht die Prüfung durch den Icon-Lint.
- Lebendige Zustände: draw, pop, wiggle, spin, pulse, bounce und shake bei mount, hover, click oder über eine state-Prop, unter Beachtung von `prefers-reduced-motion`.
- Modifikatoren: die Badges plus, minus, check, x, alert, lock, clock, sync, arrow-up, arrow-down und dot in einer beliebigen Ecke, mit Aussparungen.
- 23 gemeinsame Props mit denselben Namen in React, Vue, Svelte, Angular und der Web Component.
- Pakete: `glyphfox` (Kern, Icons, `toSvg`, `icons.json`, `sprite.svg`, Runtime), `glyphfox/react`, `glyphfox/vue`, `glyphfox/svelte`, `glyphfox/web` mit einem CDN-Build als einzelne Datei, `glyphfox/tailwind` (v3 und v4), `glyphfox/core`, `glyphfox/tools` und `glyphfox-angular`.
- Framework-Pakete mit denselben Props, vom Build erzeugt, tree-shakebar und typisiert: `glyphfox/solid`, `glyphfox/preact`, `glyphfox/qwik` (für Qwik 2), `glyphfox/lit` (Lit-Elemente), `glyphfox/astro` (.astro-Komponenten), `glyphfox/native` (React Native mit react-native-svg, lebendige Zustände Bild für Bild abgetastet) und `glyphfox/ember` (Helper), jeweils mit einer optionalen Peer-Abhängigkeit.
- `glyphfox/react/server`: `Icon` und `Fusion` ohne Hooks für React Server Components, die kein JavaScript ausliefern; die Module von `glyphfox/react` sind mit `'use client'` markiert.
- Anleitungen und Rezepte für Next.js App Router, Nuxt, SvelteKit, Remix, Alpine und htmx, im README und in der Dokumentation unter `frameworks/`.
- Die CLI `glyphfox`: search, show mit Vorschau im Terminal, copy in neun Formaten, fuse, morph, build für Teilmengen (Sprite, CSS-Masken, Paket), lint und Fox-ify.
- Icon-Quellen: `registerIconSource(prefix, source)` lässt `prefix:name`-Icons aus anderen Sets in `toSvg`, in jeder Komponente, im Web Component und im CDN funktionieren, mit Strichstärke, Animationen, Modifikatoren und Fusion bei Strich-Icons und einem Fallback für gefüllte Icons.
- Die Studio-Website: Icon-Browser, Live-Anpassung, Skizzensuche, Editor, Fox-ify, Fusion, Marken-Kit und 3D.
- Fenn-Illustrationen (sitzend, laufend, zeichnend, im Orbit) aus der Geometrie der Icons, die README-Banner und die Vorschau für soziale Netzwerke.
- Mehrsprachige Suche: Synonyme auf Englisch, Portugiesisch, Spanisch, Französisch und Deutsch, Suche ohne Akzente und einfache Pluralformen in `search()`, im neuen `searchIcons()`, in der CLI (`--lang`) und im Studio.
- Geteilte Sammlungen im Studio: ein Link, der die ganze Sammlung komprimiert im URL-Fragment trägt, und Live-Sitzungen, in denen Freunde eine Sammlung gemeinsam über WebRTC bearbeiten, gekoppelt mit sechs Wörtern über öffentliche MQTT-Relays, Ende-zu-Ende-verschlüsselt, mit Anwesenheit und Zusammenführung pro Icon, bei der die letzte Änderung gewinnt.
- Glyph script: eine kleine Textsprache für Icons (circle, ellipse, rect mit Radius, line, polyline, polygon, arc, path, group, Spiegelung in x oder y, Wiederholung um einen Mittelpunkt) mit Fehlern an Zeile und Spalte, kompiliert zu SVG, das den Icon-Lint besteht. In `glyphfox/script`, im Befehl `glyphfox script file.gfs` und in einem Live-Playground auf der Labs-Seite des Studios.
- `glyphfox scan [dir]`: findet die Icons, die ein Projekt in JS, TS, JSX, Vue, Svelte, Angular-Templates und HTML nutzt, baut die minimale Teilmenge als Sprite oder ES-Modul und markiert Icons ohne zugängliche Beschriftung, wo eine nötig ist.
- Exporte in `glyphfox/export`, in der CLI und auf der Labs-Seite des Studios: ein animiertes Favicon (eine Canvas-Laufzeit mit statischem Fallback), CSS-Cursor (PNG in 32 und 64 px mit Hotspot), Plotter-Ausgabe (einlinige SVG, für minimale Stiftwege sortiert, und G-Code mit Vorschüben und Befehlen zum Heben und Senken des Stifts) und STL aus einem extrudierten Icon (Dicke und Fase).
- Skizzensuche im Studio: Die 24 ähnlichsten Icons erscheinen, während du zeichnest, direkt auf der Seite sortiert anhand eines kompakten Formindex aus `scripts/labs/sketch-index.mjs` (Strichmasken von 32 mal 32, zu Distanzfeldern erweitert, Histogramme der Strichrichtung und Zernike-Momente).
- Das Marken-Kit zeigt das ganze Set im Markendesign als Vorschau und exportiert ein Zip mit angepassten SVG-Dateien, einem Sprite, CSS-Variablen, einem Favicon-Satz (ico und PNGs in 16, 32, 180, 192 und 512), App-Icons und einem package.json-Gerüst.
- Die Studio-Website auf Englisch, Portugiesisch (Brasilien), Spanisch, Französisch und Deutsch: statische Seiten pro Sprache mit hreflang-Tags, ein Sprachmenü in Kopf- und Fußzeile und die Sprache des Browsers beim ersten Besuch.

[1.3.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.3.0
[1.2.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.2.0
[1.1.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.1.0
[1.0.0]: https://github.com/kwy404/glyphfox/releases/tag/v1.0.0

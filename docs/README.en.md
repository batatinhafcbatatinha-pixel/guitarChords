# 🎸 Identificador de Acordes

[Português (Brasil)](../README.md) | **English**

A web app that identifies guitar chords by clicking on the instrument's fretboard. Works offline, with no dependencies and no build.

**[Open the app](https://batatinhafcbatatinha-pixel.github.io/guitarChords/)**

## Features

- Fretboard drawn in SVG (real fret positions), responsive and scrollable on mobile
- Chord identification based on music theory: triads, seventh chords, sus, add9, 6, 9, 11, 13, dim, aug, power chords
- Inversions / slash bass (`C/E`, `D/F#`) and chords without the fifth
- Alternative suggestions (e.g. `Am7` ↔ `C6/A`), notes and intervals of each note
- Open string (○) or muted string (×) by clicking on the nut
- Synthesized guitar sound (Karplus-Strong): play each string or the whole chord
- Tunings: standard, Drop D, half step down, DADGAD, Open G
- Notation with sharps or flats
- Ready-made chords to get started quickly
- Shareable link (the chord is saved in the URL)
- Light/dark theme (follows the system) and interface in Portuguese and English

## How to use

1. Click the frets to place your fingers (click again to remove)
2. Click to the left of the nut to toggle open / muted string
3. The chord appears at the top; the root is highlighted in orange

## Publishing

The site is published automatically to GitHub Pages by GitHub Actions on every push to `main` (tests run before the deploy). See `.github/workflows/pages.yml`.

Tests: `npm test`.

## Structure

```
index.html
css/style.css
js/chords.js   # music theory (no DOM, testable in Node)
js/i18n.js     # translations
js/app.js      # SVG fretboard, audio and controls
tests/         # tests with node:test
```

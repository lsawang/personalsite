# Portfolio update — December 2026

Drop this whole folder over your current site folder (replace everything), then deploy as usual.

## What changed
- Home page (`index.html`) is now the "Mountain Day" version. Old home page kept as `Index (classic).html`.
- Case study order on the home page: Sift → Triceratops → Expresso. CycleFind and Harmonize are hidden (files kept).
- Case studies: updated Sift and Expresso copy, "Options I considered" + "Tradeoff" sections, judge quote, team thank-yous and Best Overall badge on Sift.
- New `content.html` (content marketing page), old one kept as `content (old).html`.
- Après: new photography, zines, muted time-of-day skies.
- New scripts: `assets/perf.js` (pauses off-screen animations), count-up numbers in `assets/enhance.js`.

## Must keep
- `.image-slots.state.json` and `.nojekyll` (dotfiles — make sure your copy/upload includes hidden files).
- `support.js` and `image-slot.js` next to the pages.

## Test locally
    cd site
    python3 -m http.server 8000
    # open http://localhost:8000

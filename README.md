# John Leon, portfolio

Personal site: plain HTML, CSS and a few lines of JavaScript. No build step.

- `index.html`: all content. Each job is a work order (`<article class="ticket">`); the newest goes at the top of "Closed tickets" with the next number.
- `styles.css`: the design system (a pad of carbon work orders: canary ground, press-blue print, typed entries in Courier Prime, red only for stamps and numbering). See `DESIGN.md`.
- `stamp.js`: stamps each ticket CLOSED once as it scrolls in. Skipped when reduced motion is on.
- `assets/fonts/`: self-hosted Sofia Sans, Sofia Sans Extra Condensed and Courier Prime.
- `poc/`: the 3D "walk the road" version, linked from the site as an optional extra.
- Images live in the repo root. To attach a photo to a ticket, add a `<figure class="stapled">` inside its sheet.

Run locally with `python3 -m http.server` and open http://localhost:8000.

Design context for the Impeccable skill: `PRODUCT.md`, `DESIGN.md`, `.impeccable/surfaces/`.

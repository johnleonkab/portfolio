# John Leon · portfolio

Static site, no build step. Open `index.html` or serve the folder (`python3 -m http.server`).

- `index.html`: all homepage content. The story is the timeline in About (`.era` for a chapter, `.row` for a dated fact); work, lessons, life and toolbox are `<details>` folds.
- `styles.css`: the design system (warm paper, near-black ink, one scarlet; Libre Caslon for names and voice, Geist for body, Geist Mono for labels). See `DESIGN.md`.
- `assets/fonts/`: self-hosted woff2 plus `fonts.css`, shared by the homepage and the road.
- `road/`: the 3D "walk the road" version of the story (Three.js, vendored). Stops, copy and detail rooms live at the top of `road/scene.js`; styles in `road/road.css`.
- Photos sit at the root (`profile.jpg`, `library.jpg`, `oktoberfest.jpg`, ...).

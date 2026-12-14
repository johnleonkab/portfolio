# John Leon · portfolio

Static site, no build step. Open `index.html` or serve the folder (`python3 -m http.server`).

- `index.html`: all homepage content: hero, thesis, story (`.stop` cards), work (`.card` deck; `data-from`/`data-to` drive the count-up), what I've broken, off the clock, contact.
- `styles.css`: the design system (warm paper, near-black ink, one scarlet; Libre Caslon for names and voice, Geist for body). See `DESIGN.md`.
- `main.js`: the scroll effects. Writes a few CSS variables per frame; does nothing under reduced motion, so the page reads top to bottom.
- `assets/fonts/`: self-hosted woff2 plus `fonts.css`, shared by the homepage and the road.
- `road/`: the 3D "walk the road" version of the story (Three.js, vendored). Stops, copy and detail rooms live at the top of `road/scene.js`; styles in `road/road.css`.
- Photos sit at the root (`profile.jpg`, `library.jpg`, `oktoberfest.jpg`, ...).

## Deploy (Cloudflare Workers)

The site is served as static assets by a Worker; there is no server code. `wrangler.jsonc` holds the config, and `.assetsignore` keeps docs, design notes and source images out of the upload. `404.html` is the not-found page.

```bash
npm install
npx wrangler login
npm run deploy
```

`npm run dev` serves it locally at http://localhost:8787. The first deploy publishes to `john-leon.<your-subdomain>.workers.dev`; add a custom domain under the Worker's Settings → Domains & Routes.

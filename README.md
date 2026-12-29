# Cardopes redesign preview

Open `site/index.html` in a browser. No server or internet is needed.

- `src/` is the one source. Change it, then run `node src/build.mjs`. Do not edit `site/` by hand: each build replaces it.
  - `src/data/site.json`: contact details, product types, texts at the top of each type, delivery times
  - `src/data/products.json`: products and prices
  - `src/lib/`: page templates. `src/assets/`: styles, script, fonts, photos
- `node tools/check-links.mjs` checks every link and image.
- `MODE=server node src/build.mjs` makes `dist-server/` with clean addresses such as `/shop/`, for a web host.
- `research/`: live site facts, product list and questions for the owner. Kept on the computer, not on GitHub.
- `design/DESIGN.md`: design rules. `WORDPRESS-PLAN.md`: the next step.

The cart, search, filters and options work as a demo. Forms, login, tracking and payment are not connected.

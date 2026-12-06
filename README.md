# Portfolio · Srivathsan Venkateswaran

My site, at [vathsan.vercel.app](https://vathsan.vercel.app). One static page in plain HTML, CSS and
JavaScript, with no build step and no dependencies.

The idea of drawing each section as a tool from the trade comes from
[Gokul AP's site](https://github.com/gokulapap/gokulapap.github.io).

## Files

```
index.html       all the copy
styles.css       light and dark tokens at the top, then one block per section
site.js          theme button, tabs, map, email draft, reading rail
india.js         map geometry and trips, written by scripts/bake-map.py
assets/          portrait, product screenshots, icon sprite (Simple Icons, CC0), share image
```

The page follows the visitor's light or dark setting. The button in the header overrides it and is
remembered. A short script in the head sets the theme before the first paint, so there is no flash.

## Run and check

```sh
python3 -m http.server 3000
node scripts/check-links.mjs             # links, ids, stated counts, public repos
node scripts/check-links.mjs --offline   # the same without the network
python3 scripts/bake-map.py              # regenerate india.js (newer trips are listed in the script)
```

## Deploy

Push to `main`. Vercel serves the repo root with no framework preset and no build command.

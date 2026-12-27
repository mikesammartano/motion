# Motion Lab site

Landing, privacy and support pages for Motion Lab, meant for https://motion.sammartano.science
(Cloudflare Worker `motion`, static assets in `public/`). Same setup as the Topos site.

## One design, six sites

Topos Lab, Geos, Motion Lab, Layers, Resonance and Terra share one design, which follows sammartano.science. `public/site.css`, `public/site.js` and the fonts are the same file on all six sites: change one, then copy it to the others. The page order is the same everywhere: name and line, a live demo, picture tiles, notes for teachers, questions, the other apps. `public/theme.js` follows the device's light or dark setting until the visitor picks one.

The security policy allows no inline styles or scripts, so keep both in files.

`public/demo.js` is the throw and its speed graph: a 2D canvas with g = 9.8 m/s² and no air drag.

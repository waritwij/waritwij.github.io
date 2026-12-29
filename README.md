# waritwij.github.io

My personal website. Plain HTML and CSS, served by GitHub Pages with nothing to install or build.

| To change | Edit |
|---|---|
| Home | `index.html` |
| Research | `research.html` |
| Teaching | `teaching.html` |
| Playground | `playground.html` |
| Colours, font and background tints | `assets/style.css` |
| Stars in the menu and footer | `assets/stars.js` |
| Exoplanet of the week | `assets/exoplanets.js` (planets and facts), `assets/constellation.js` (drawing) |
| Sliding between tabs | `assets/slide.js` and `assets/style.css` |
| Pluckable strings on Playground | `assets/string.js` |

## Updating the site

On GitHub, open the file from the table, click the pencil icon, change the text, then click **Commit changes**. Once the site is live, the change appears in a minute or two. To add a picture or PDF, use **Add file → Upload files**.

- **Placeholders** look like `<span class="todo">[Your name]</span>`. Replace the whole thing, tags included, with the real text.
- **Menu and footer** are repeated in every page, including `404.html`, so change them in all five files.
- **CV:** add `cv.pdf` next to `index.html`, then replace `<span class="todo">[CV]</span>` with `<a href="/cv.pdf">CV</a>`.

## Licence

- **Code** (HTML structure, CSS and JavaScript): [MIT](LICENSE). Reuse it freely, and keep the copyright notice.
- **Writing, photos, CV and research content**: © 2026 Warit Wijitworasart, all rights reserved. Please ask before reusing it. See [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
- **Other people's work** keeps its own licence: the star data comes from [d3-celestial](https://github.com/ofrohn/d3-celestial) (`assets/d3-celestial-LICENSE.txt`), and planet data from the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/).

The font is [Jost](https://indestructibletype.com/Jost.html), under the licence in `assets/jost-LICENSE.txt`.

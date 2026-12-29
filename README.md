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
| Gliding between the first two parts of Home and Playground | `assets/glide.js` |
| Fetching the other tabs in advance | `assets/ahead.js` |
| Sliding between tabs | `assets/slide.js` and `assets/style.css` |

## Updating the site

On GitHub, open the file from the table, click the pencil icon, change the text, then click **Commit changes**. Once the site is live, the change appears in a minute or two. To add a picture or PDF, use **Add file → Upload files**.

- **Menu and footer** are repeated in every page, including `404.html`, so change them in all five files.
- **CV:** edit it in Overleaf, then sync to GitHub from the Overleaf menu. The [CV repository](https://github.com/waritwij/CV) rebuilds the PDF at <https://waritwij.github.io/CV/Warit-Wijitworasart-CV.pdf> a few minutes later.

## Licence

- **Code** (HTML structure, CSS and JavaScript): [MIT](LICENSE). Reuse it freely, and keep the copyright notice.
- **Writing, photos, CV and research content**: © 2026 Warit Wijitworasart, all rights reserved. Please ask before reusing it. See [LICENSE-CONTENT.md](LICENSE-CONTENT.md).
- **Other people's work** keeps its own licence: the star data comes from [d3-celestial](https://github.com/ofrohn/d3-celestial) (`assets/d3-celestial-LICENSE.txt`), and planet data from the [NASA Exoplanet Archive](https://exoplanetarchive.ipac.caltech.edu/).

The font is [Jost](https://indestructibletype.com/Jost.html), under the licence in `assets/jost-LICENSE.txt`.

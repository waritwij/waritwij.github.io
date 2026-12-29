# Personal website: design

**Status:** approved in conversation, 2026-12-28.

**Intent:** a semi-professional personal site on GitHub Pages hosting both the owner's academic and fun sides. The owner has never built a website; they review the result and give feedback.

**Goals:** Home, Research, Teaching, Playground pages; CV link in the menu; contact and profile links in every footer; works on phones; readable contrast.
**Non-goals:** backend, blog, contact form, analytics.
**Anti-goals:** invented biography, papers or teaching details. Unknown content is a clearly marked placeholder.

## Pages
- **Home:** name, one-line description, short bio, optional photo, links to the other three pages, research first (builder's call: the owner did not name a main audience).
- **Research:** interests summary, then papers/projects with plain-language explanation and links.
- **Teaching:** IDKCLASS and Quad Academy, what is taught at each, link to each school.
- **Playground:** looser grid of picture cards for non-academic side projects.

## Colour
White background; `#00171F` text; `#003459` menu and footer; `#007EA7` links; `#00A8E8` accents only (too pale for text on white), used most on Playground.

## Approaches
1. **Hand-written HTML/CSS (picked):** nothing to install or maintain; menu and footer are repeated on each page.
2. **Jekyll:** shared layouts, but adds templating and a build to understand.
3. **JavaScript framework:** needs a build pipeline; no benefit for four static pages.

## Left to the builder
Typography, layout details, placeholder styling, 404 page.

## Revision 1 (owner feedback, 2026-12-28)
- Main interest is astronomy: subtle twinkling stars in the menu bar and footer. The menu bar stays locked, and the stars drift as the page scrolls.
- Modern, minimal font: Jost replaces Recursive on every page, including Playground.
- Blurred palette tints replace the plain white background. Links become `#003459` with a `#00A8E8` underline, because `#007EA7` text is too pale on a tint.

## Revision 2 (owner feedback, 2026-12-28)
- More sparkle: about twice as many stars, brighter, with stronger twinkling and more glints.
- Whiter background: tints at roughly half their previous strength.

## Revision 3 (owner feedback, 2026-12-28)
- Home links to the three pages are equal in size, side by side, without underlines.
- Menu bar matches the footer's height and text size (on phones it stays slim, because it is locked in place).
- Copy-and-paste notes in the page files so the owner can add entries.

## Revision 4 (owner feedback, 2026-12-28)
- Both bars at the original, smaller menu bar height; text size unchanged.
- Phones keep the visible menu rather than a drop-down: all five items fit on one row.
- Home: Pegasus replaces the string, with 51 Pegasi and its planet marked. Strings stay on Playground.
- Real name and one-line description added.

## Revision 5 (owner feedback, 2026-12-29)
- Exoplanet of the week: 13 planets with their constellations, changing every Monday (UTC). Planet data from the NASA Exoplanet Archive.
- One sky behind the whole site: white stars in the bars, faint blue behind the page.
- Pages slide sideways between tabs and the stars slide with them. Unsupported browsers change page normally; reduced motion turns it off.
- No education tab: that belongs in the CV.
- Bio, email, ORCID and "Right now" list added.

## Revision 6 (owner feedback, 2026-12-29)
- Real photo, research, teaching and Roman project text. No placeholders remain.
- Side projects shows one "coming soon" panel. CV stays out of the menu until it is updated.
- Planned: a blog in its own repo, with a block of latest posts on Playground between "Right now" and "Side projects".

## Revision 7 (owner feedback, 2026-12-29)
- Strings removed from Playground: they no longer fit the astronomy theme.

## Revision 8 (owner feedback, 2026-12-29)
- Smaller page titles and tighter spacing, so both schools and all of "Right now" fit on a laptop screen without scrolling.
- Tab icon is now a planet orbiting a star, replacing the wave.

## Revision 9 (owner feedback, 2026-12-29)
- The first part of Home and Playground fills the window at any height (up to 56rem), with a small arrow to the next part. Phones scroll normally.
- Blogs block added between "Right now" and "Side projects", marked as under construction.

## Revision 10 (owner feedback, 2026-12-29)
- The arrow scrolls smoothly. One scroll glides between the first two parts of Home and Playground (`assets/glide.js`).
- CSS scroll snapping was tried and rejected: one mouse wheel click bounced back, so the page felt stuck.

## Revision 11 (owner feedback, 2026-12-29)
- Phones: tints and stars are part of the page, not pinned, because iOS 26 Safari cuts pinned things off above its floating toolbar (white strip).
- Phones: Home's first part fits the screen, with a smaller constellation and planet text, and snaps to the next part. It runs 4rem past Safari's full height so the photo doesn't peek out under the toolbar.

## Revision 12 (owner feedback, 2026-12-29)
- Speed: redrawing the full-screen star canvas 20 times a second kept the browser busy. It now redraws 5 times a second at rest, the bars 15. Tried and rejected: fading several full-screen layers, which made scrolling slower.
- The other tabs are fetched in advance (`assets/ahead.js`), the font loads early, and the slide takes 0.45s.
- Home's first part now fits phones down to 320 x 568.

## Revision 13 (2026-12-29)
- CV is in the menu. It links to the PDF that the CV repository builds from LaTeX each time Overleaf syncs.

## Revision 14 (owner feedback, 2026-12-29)
- iPhone: Safari painted white behind the clock while a tab slid in. iPhones and iPads no longer use view transitions; the arriving page slides in with a plain animation instead. Not after Back.

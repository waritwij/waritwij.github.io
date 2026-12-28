# Personal Website Implementation Plan

**Goal:** Four static pages plus a 404 page, ready for GitHub Pages.
**Architecture:** Plain HTML files share `assets/style.css`; `assets/string.js` animates one decorative line. No build step.
**Spec:** `docs/superpowers/specs/2026-12-28-personal-website-design.md`
**Execution:** inline, in one session; the owner reviews the built result.

## Global constraints
- Colours: `#FFFFFF #00171F #003459 #007EA7 #00A8E8` and tints of them only.
- Unknown content uses class `todo` and square brackets; never invent facts.
- Font: Recursive, self-hosted. Formal (`CASL` 0) everywhere, casual (`CASL` 1) on Playground.

## Tasks
- [x] 1. Shared stylesheet, font, icon, string animation (still under reduced motion)
- [x] 2. `index.html`, `research.html`, `teaching.html`, `playground.html`, `404.html`
- [x] 3. README explaining how to edit; `.nojekyll`

## Checks (browser, 1280px and 360px)
- Every internal link resolves; no console errors; no sideways scrolling.
- Menu and footer match on every page; current page is marked.
- Text contrast is at least 4.5:1.
- String moves when plucked, settles, and stays still under reduced motion.
- Pages read correctly with JavaScript off.

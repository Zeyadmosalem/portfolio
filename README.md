<p align="center">
  <img src="assets/skull-px.png" width="96" alt="Pixel-art skull logo" style="image-rendering: pixelated" />
</p>

<h1 align="center">Zeyad M. Salem · portfolio</h1>

<p align="center">
  Full-stack developer. A one-page portfolio in dark red and black, with a pixel-art skull at its heart.<br />
  <a href="https://zeyadmosalem.github.io/portfolio/"><b>zeyadmosalem.github.io/portfolio</b></a>
</p>

---

## Stack

| Layer | What | Why |
| --- | --- | --- |
| Markup | Plain HTML5, one page | No framework or build step. The repo *is* the site. |
| Styles | Hand-written CSS, custom properties | A small set of tokens (`--red`, `--surface`, `--line`) keeps every section consistent. |
| Scripts | Vanilla JavaScript, plus one ES module (`fx.js`) | Each effect is a few dozen lines. No dependencies to keep updated. |
| Pixel effects | [pixelfx](https://github.com/patch-gg/pixelfx) (MIT) | Code-driven pixel-art effects, recolored in the site's dark red. |
| Screenshot viewer | Native `<dialog>` | Full-screen viewer with arrows, captions and Esc, without jQuery. |
| Fonts | [Bricolage Grotesque](https://fonts.google.com/specimen/Bricolage+Grotesque), [Geist](https://fonts.google.com/specimen/Geist), Geist Mono and [Silkscreen](https://fonts.google.com/specimen/Silkscreen) from Google Fonts | Bold display headlines, a clean body face, mono for tech lists, and pixel type for small labels. |
| Hosting | GitHub Pages from `main` / root | Free, and every push to `main` redeploys. |
| Built with | [Claude Code](https://claude.com/claude-code) | Design, code and checks were done with Claude Code; I reviewed every version locally. |

## Project layout

```
index.html                 the page: hero, numbers, work (with live demos), projects, how I build, about, contact
styles.css                 the whole theme
script.js                  nav, scroll progress, copy-email, lightbox, reveals, counters, the interactive skull
fx.js                      pixelfx effects (ES module)
Zeyad_Salem_Resume.pdf     resume linked from the About section
assets/
  skull-px.png             32×32 pixel skull logo (scaled up with image-rendering: pixelated)
  favicon-*.png            favicons and the apple-touch icon
  apps/                    NC Spark screenshots and the Samboza icon
vendor/
  pixelfx/                 esbuild bundle of pixelfx + its LICENSE and NOTICE
```

## How it was built

### 1. Content first

The copy comes from my resume and GitHub profile README, written for full-stack roles: what each app does and how it is secured and tested, with real numbers (3,500+ tests, 91% coverage, 532 pgTAP policy tests). The page leads with the work and keeps everything else short.

### 2. Four design passes

1. **Clean purple version.** A first draft matching my GitHub profile colors.
2. **Calm, type-led version.** Removed the gradient text, glows and tilting cards that made the first draft look like a template. Added the cursor ring in the hero, inspired by the hover effect on [antigravity.google](https://antigravity.google/).
3. **Pixel art in dark red.** Pixel fonts, notched frames, stepped motion, and pixelfx effects.
4. **Modern dark red with pixel accents (current, Dec 2026).** Big Bricolage Grotesque headlines and readable Geist body text, case-study cards with tilted browser frames, a bento grid for side projects, cursor spotlights on cards, and the skull rebuilt as an interactive pixel sprite. Pixel type stays for small labels, so the brand still reads as the skull.

### 3. Design details

- **Spotlight cards.** Each card tracks the cursor in CSS variables (`--gx`, `--gy`); a radial gradient follows it, and a masked one-pixel ring lights the border near the cursor.
- **Buttons** fill with a circle that grows from the point where the cursor came in.
- **Tilted browser frames.** App screenshots sit in a small browser frame turned a few degrees in 3D, which straightens on hover.
- **Private client work** gets an illustrated panel instead of a screenshot, labelled as an illustration, so nothing from the client's app is shown.
- **Floating nav** that shrinks into a blurred pill once you scroll, plus a thin red scroll-progress bar.
- **Counters** in the numbers row count up once, when they scroll into view.

### 4. The interactive skull (`script.js`)

The 32×32 logo is read pixel by pixel from `assets/skull-px.png`, and every pixel becomes a block on a spring. On load the blocks fly in from a scatter. Near the cursor they are pushed away and heat up from bone to red, then snap back home. The canvas draws at device pixel ratio, and the loop pauses when the hero is off screen or the tab is hidden.

### 5. pixelfx effects (`fx.js`)

[pixelfx](https://github.com/patch-gg/pixelfx) effects are small modules that draw into a pixel frame. Only the parts the site uses are bundled:

```bash
# from a pixelfx checkout
npx esbuild fx-entry.js --bundle --format=esm --minify --outfile=vendor/pixelfx/pixelfx.bundle.js
```

where `fx-entry.js` re-exports `createFrame`, `clearFrame`, `createFx` and `composite` from `src/core`, plus three effects:

| Effect | Where | Palette |
| --- | --- | --- |
| `fire/spirit-flame` | loops above the skull in the hero, so it burns | dark red ramp `#0b0303 … #ffd9c9` |
| `impacts/hit-spark` | where the cursor enters a button, project tile or screenshot, aimed along the mouse direction | red to white |
| `pickups/collect-burst` | over the email address when it is copied | dark red ramp |

Each frame is composited with a transparent background and drawn to a low-resolution canvas, scaled with `image-rendering: pixelated`. One-shot effects share one full-screen overlay canvas that only animates while an effect is alive.

### 6. Screenshot viewer

Screenshots open in a native `<dialog>`: buttons carry `data-lightbox="ncspark"` and `data-index`, so each app's shots form one gallery with arrow keys, a caption with a counter, Esc to close and a click outside to close.

### 7. Contact that always works

A plain `mailto:` link does nothing on a computer with no mail app set up, so the contact section has three ways in: **Write in Gmail** (Gmail's compose URL), **Mail app** (`mailto:`), and the address itself, which is a button which copies the address with the Clipboard API (falling back to `execCommand`) and shows a toast. LinkedIn has no public "message me" link, so that button opens the profile.

### 8. Accessibility and performance

- `prefers-reduced-motion` turns off every animation. The skull then draws once, assembled, and the flame shows a single frame.
- Skip link, visible focus outlines, real buttons and links, alt text, and `aria-hidden` on decorative canvases.
- Animation loops stop when off screen or in a background tab.
- CSS and JS links carry a `?v=` number, so browsers fetch new files after an update.
- The page is about 50 KB of hand-written code, plus a 45 KB pixelfx bundle and the images. No jQuery.

### 9. Checks

Every version was rendered in headless Chromium (Playwright) at 1440px and 390px wide, in light and dark where relevant. Each check confirmed no console errors and no horizontal scroll, and covered hovering the skull, opening the screenshot viewer and copying the email. Then I reviewed it on my own machine at `localhost:5500` before anything was merged.

## Run locally

`fx.js` is an ES module, so serve the folder instead of opening `index.html` from disk:

```bash
python -m http.server 5500
# or
npx serve .
```

Then open http://localhost:5500.

## Deploy

GitHub Pages: **Settings → Pages → Deploy from a branch → `main` / `(root)`**. Every push to `main` redeploys in about a minute. When you change `styles.css`, `script.js` or `fx.js`, bump the `?v=` number in `index.html` so returning visitors don't get a cached copy.

## Credits

- [pixelfx](https://github.com/patch-gg/pixelfx) by Patch and Hugo Duprez, MIT. See `vendor/pixelfx/LICENSE`.
- Fonts: Bricolage Grotesque, Geist, Geist Mono and Silkscreen, SIL Open Font License, via Google Fonts.

## License

The code (`index.html`, `styles.css`, `script.js`, `fx.js`) is [MIT](LICENSE): reuse it freely, just keep the copyright notice.

Personal content is **not** covered and stays all rights reserved: the skull logo and favicons, the resume PDF, the screenshots in `assets/apps/`, and the written text about me and my work. Libraries in `vendor/` keep their own licenses. See [LICENSE](LICENSE) for the full scope.

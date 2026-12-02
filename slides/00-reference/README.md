# Sample lecture: "A carbon price lets every firm cut where cutting is cheapest"

A 6-slide Quarto reveal.js sample (plus one appendix slide), built to compare
Quarto slides with Beamer and PowerPoint. The numbers are a stylised two-firm example.

## Render and present
- It renders with the website (RStudio: Render Website), to `_site/slides/00-reference/index.html`.
  It is embedded on content/1.1-content.qmd.
- To work on the deck alone: open `index.qmd` in RStudio and click Render (or `quarto preview index.qmd`).
- In the browser: **F** full screen, **S** speaker view (notes + timer), **O** overview,
  **E** print view, then the browser's Print → Save as PDF (landscape, no margins).

## Files
- `index.qmd`: the slides. One `##` per slide; `::: {.notes}` holds the speaker notes.
- `theme/deck.scss`: the look. Course palette (same hex values as the website's theme.scss)
  and Fira Sans Condensed. Colour roles: `--price` Reichman Blue, `--utility` Climate Teal,
  `--steel` Transition Green, `--mandate` slate grey.
- `js/lib.js`: `L.DATA` holds every number the chart uses (cost slopes 0.6 and 1.8, target 100 t, p* = €45).
- `js/deck-charts.js`: the interactive chart `mac-price` (drag the carbon price).
  Live it starts at €20; print and `?static` show the finished €45 state.
- `shoot_chrome.py`: screenshots every slide; set `DECK_SHOTS` to write them outside the project folder.

## Slide types (Safner-style, course palette)
- **Title slide** `{.title-hero .dark-slide background-gradient=…}`: lecture number and title, course and year,
  instructor, post, email, GitHub repo, course URL; large borderless hex on the right.
- **Outline** `{.outline-slide .dark-slide …}` and **section start** `{.section-slide .dark-slide …}`:
  Reichman Blue to Climate Teal gradient, white text, small borderless hex top-right.
- **Content slides** (no class): white, Reichman Blue title top-left, bordered hex top-right.
- The corner hexes are added by `js/deck-chrome.js`; logos live in `img/`.

## Slide numbers (as in the screenshots)
01 title · 02 outline · 03 section 1 · 04 hook · 05 rule and equation · 06 interactive chart ·
07 section 2 · 08 cost comparison · 09 the turn · 10 section 3 · 11 closing question · 12–13 appendix

# Starter deck (deck look v1.0)

Copy this folder to start a new lecture deck. The full reference deck, with an interactive chart and every layout, is in `../00-reference/`.

1. Copy `00-starter/` to `NN-short-name/` (e.g. `02-carbon-markets/`).
2. In the copy, delete `index.html` and `index_files/` if present.
3. Edit `index.qmd`. Leave `theme/`, `img/`, `js/deck-chrome.js` and `_quarto.yml` unchanged; they are deck look v1.0.
4. Open `index.qmd` in RStudio and click **Render** (or run `quarto render index.qmd` here), then click **Render Website**.
5. Link the deck from its content page, e.g. `[Slides](../slides/NN-short-name/index.html)`.

Interactive charts go in `js/deck-charts.js` (registry `CH`) and their numbers in `js/lib.js` (`L.DATA`); see the reference deck for a worked example.

Present: **F** full screen, **S** speaker notes, **O** overview, **E** print view (then print to PDF).

---
name: figure-slide
description: Add a slide featuring one figure (an SVG/PNG/JPG/PDF from any folder, whether one of the user's R "capsule" folders with an _info.md or not) to a lecture deck in this course site (slides/<deck>/index.qmd). Use when the user asks to put a figure, chart, plot or image on a slide, "make a slide from this figure", "add a slide after #xNN with this chart", or points at an image file, an _info.md or a figure folder.
---

# Figure slide (Climate Management Economics decks, look v1.0)

The user's settled layout for a one-figure content slide, first used on `#gdp-pc` in
`slides/1.1-three-themes/index.qmd` (GDP per capita, 1760–2021). Follow it unless the user asks otherwise.

## 1. Find the figure and its text

The figure may come from one of the user's R capsule folders (named `*-capsule`, e.g.
`gdp_per_capita-capsule/`), but it may just as well sit in a folder with any other name, or arrive
with no companion files at all. Don't rely on the folder name. Look at what is next to the image:

- **An info file next to it** (usually `<stem>_info.md`, but it might be named differently, e.g.
  `README.md`, `notes.md`, `<stem>.md`): take the title, source line and alt-text facts from it, as below.
- **No info file, but other clues** (the plotting script with `labs(title=…, caption=…)`, a data file with a
  source header, a PDF or web page the figure came from): pull the title and provenance from those.
- **Nothing usable:** ask the user for the source line. Never make up a provenance. A title can be
  proposed from what the figure shows.
- **Text baked into the image:** if the image already has its own title or source line (e.g. a screenshot
  from a report or a website), don't repeat it on the slide. Mention any overlap to the user.

Capsule figures have no title or source line baked in; their text sits in `<stem>_info.md` next to
`<stem>.{svg,png,pdf}`. From whichever source you have:

- **Title:** use the *Suggested title*. It **must fit on one line** at the deck's 52.5 px heading
  (about 45 characters, less with wide glyphs). Use an assertion-style alternative only if it fits on one
  line; otherwise keep the suggested title and mention the alternative to the user.
- **Provenance:** start from the *Short form* source line, add the intermediary ("data via Data Mechanics
  (data-mechanics.com)") and the fetch date. Shorten wording (e.g. "data via" rather than "data obtained
  from") until it fits on **one line**.
- **Alt text:** write a `fig-alt` from the info file's series and key values (what the reader would see).
- **Units note** (optional; add it when the axes carry units the audience may not know, or when the user
  asks): one short line built from the info file's *Unit footnote* / *Subtitle / unit line*, e.g.
  "Units: 1 million lumen-hours ≈ a 100-watt bulb burning for 100 hours; toe = tonne of oil equivalent." or
  "Both series: 5-year average price indices (1900=100)." If the user dictates the wording, use it as given.
  Don't confuse how the data were *digitized* (often "annual" in the info file: read off the chart once a
  year) with what the *series* are (e.g. 5-year averages in the original). If they seem to conflict, ask.
- **Speaker notes:** from the info file's *Possible callouts* / *Candidate callouts*, one bullet each, in
  plain spoken sentences. Add any caution the audience needs (e.g. "the two axes have different scales, so
  where the lines cross means nothing"). If the user supplies the notes text, use it, tidied into bullets
  (capitalise, fix line breaks), and add the info file's figures in brackets where they support a point.

### Series colours

Figures keep a fixed colour per series across the course (the full house palette is in each capsule's
`figure_style_guide.md`). Assignments recorded so far:

- **Europe: purple `#6a3d9a`** (added with the Kander et al. 2014 figure). Use it for Europe in any new
  or redrawn figure or slide annotation.

Slide callout marks that point at a series (lines, dots, highlights) may use that series' colour, but
callout text stays neutral grey: the style guide says text is never drawn in a series colour. If a figure's
colours don't match these assignments, tell the user rather than recolouring it silently.

## 2. Copy the figure into the deck

- If there's a choice, prefer the **SVG** (crisp at any size), then PNG. Otherwise use whatever format there is
  (PNG/JPG). A PDF-only figure needs converting to SVG or PNG first.
- Copy to `slides/<deck>/img/` with a **lowercase, hyphenated** name (`gdp_per_capita_1760_2021.svg` →
  `gdp-per-capita-1760-2021.svg`). GitHub Pages is case-sensitive. `img/*` is already published.

## 3. The slide markdown

```markdown
## <Title on one line> {#<short-id>}

::: {.figwrap}
![](img/<file>.svg){fig-alt="<description>" style="height:530px"}
:::

[Source: <short form>; data via <intermediary>, fetched <date>.]{.source .foot-source}

[<Units note>]{.source .foot-note}

::: {.notes}
- <callout 1>
- <callout 2>
:::
```

- **Image:** inside `.figwrap` (centred). For white-background capsule figures leave off `.raster`, so the
  multiply blend makes the white box disappear; add `.raster` for photos and screenshots.
  **Height 530 px** for a 16:9 figure: it fills the space between the heading and the source line without
  touching either. Taller-than-wide figures need less height (check the screenshot).
- **Body stays vertically centred:** don't add `{.top}` to the heading.
- **Provenance line** after the figure, with both classes `.source .foot-source` (bottom left).
- **Units note** (optional) after it, with `.source .foot-note`: same bottom-margin line, right-aligned.
  The source and the units note together must fit on one line without meeting. If they don't, shorten one
  of them.
- **Speaker notes** go last in a `::: {.notes}` div (press `S` in the deck to see them). They don't show on
  the slide.

## 4. The `.foot-source` and `.foot-note` styles (once per deck)

If the deck's `include-in-header` `<style>` block doesn't have it yet, add (deck-local, **not** in the
frozen `theme/deck.scss`):

```css
/* deck-local: a source line pinned to the bottom margin of the slide */
.reveal .foot-source { position: absolute; left: 48px; right: 48px; bottom: 18px; margin: 0; font-size: 16px; line-height: 1.3; }
/* deck-local: a units note pinned to the bottom margin, right-aligned, opposite the source line */
.reveal .foot-note { position: absolute; right: 48px; bottom: 18px; margin: 0; font-size: 16px; line-height: 1.3; text-align: right; }
```

This pins the provenance in the bottom margin, just above the 8 px progress bar, aligned with the 48 px
left text padding, in the `.source` grey at **16 px (~12 pt)**. The plain `.source` size (~23 px) is too big
and wraps to two lines. The menu icon at bottom-left sits outside the 48 px padding, so they don't collide.

## 5. Insert, render, check

1. Insert the slide where the user said (e.g. after `#b04`: just before the next `## ` heading). Keep
   straight apostrophes; write with `newline=''` so the file keeps LF endings.
2. Check no quarto/deno process is running (`tasklist | grep -i -E "quarto|deno"`); if one is, ask the user
   to stop the RStudio preview.
3. `cd slides/<deck> && quarto render index.qmd`
4. Screenshot and look:
   ```bash
   "/c/Program Files/Google/Chrome/Application/chrome.exe" --headless=new --disable-gpu \
     --screenshot="<scratchpad>/slide.png" --window-size=1280,720 --virtual-time-budget=4000 \
     "file:///C:/Users/kaivanto/dev/climate-mngt-econ/slides/<deck>/index.html#/<short-id>"
   ```
   Check that the title is on one line, the source is on one line, and the figure doesn't touch the
   heading, the corner hex or the source line. If there's a units note, check that it's on one line and
   doesn't meet the source line. Shorten text or reduce the height if anything wraps or collides. If the
   slide has speaker notes, `grep` the rendered `index.html` for a phrase from them.
5. Tell the user to Render Website (and `quarto publish gh-pages` when they want it live).

# Slides: how to

How lecture slides for *Climate Management Economics and Carbon Markets* are built, styled, rendered and published. The decks are Quarto reveal.js slides in **deck look v1.0**, also called KK's Reichman slide style. v1.0 was frozen on 2 December 2026 with the project's first git commit, tagged `deck-look-v1.0`.

## 1. What's in `slides/`

| Folder | What it is | Edit it? |
|---|---|---|
| `00-reference/` | The full reference deck: every layout, plus a live, draggable chart (carbon price and marginal abatement costs). It shows everything the style can do. | **No.** Keep it as the record of deck look v1.0. |
| `00-starter/` | A stripped-down deck with one of each slide type, placeholder text and no charts. | **No.** Copy it to start a lecture. |
| `01-…`, `02-…` | Your lecture decks, each a copy of `00-starter/`. | Yes. |

Each deck folder is self-contained:

```
NN-short-name/
  _quarto.yml        one line (type: default): makes the deck its own Quarto project. Don't touch.
  index.qmd          the slides. This is the file you edit.
  theme/deck.scss    deck look v1.0: colours, fonts, layouts. Don't touch.
  theme/fonts.html   Fira Sans Condensed, Fira Mono, Bootstrap Icons. Don't touch.
  img/               the two hex logos. Don't touch.
  js/deck-chrome.js  puts the small hex in the top-right corner. Don't touch.
  js/lib.js          numbers for charts (L.DATA), only if you add charts.
  js/deck-charts.js  interactive charts, only if you add them.
  js/include.html    loads the three scripts.
  README.md          short version of these instructions.
  index.html, index_files/   generated when you render. Never edit; safe to delete.
```

## 2. Start a new lecture

1. In File Explorer, copy `slides/00-starter/` and rename the copy `slides/NN-short-name/`, e.g. `01-carbon-pricing`. Use a two-digit number, lower case and hyphens, with no spaces.
2. In the copy, delete `index.html` and `index_files/` if they exist.
3. Open the copy's `index.qmd` in RStudio and edit the slides (see section 3).
4. Click **Render** to build the deck (see section 4).
5. Link the deck from its content page (see section 5), then click **Render Website**.

## 3. Write the slides

Each slide starts with a `##` heading. Make the heading a claim: "A carbon price lets every firm cut where cutting is cheapest", not "Carbon pricing". Keep one idea per slide. Slides don't scroll, so if something doesn't fit, split it into two slides rather than shrinking the font.

### Slide types

**Title slide**, with the gradient background, the large hex and your details. Change only the heading text:

```markdown
## 1.1 — Lecture title as a short claim {#title .title-hero .dark-slide background-gradient="linear-gradient(180deg, #0F2D96 0%, #007F86 100%)"}
```

**Outline slide**, gradient background. Each line links to the id of a section slide:

```markdown
## Outline {#outline .outline-slide .dark-slide background-gradient="linear-gradient(180deg, #0F2D96 0%, #007F86 100%)"}

- [First section](#sec-one)
- [Second section](#sec-two)
```

**Section-start slide**, gradient background, with one white title centred on it. The id (`#sec-one`) is what the outline links to:

```markdown
## First section {#sec-one .section-slide .dark-slide background-gradient="linear-gradient(180deg, #0F2D96 0%, #007F86 100%)"}
```

**Content slide**, white background with a Reichman Blue heading. It needs no attributes:

```markdown
## Each firm cuts until the next tonne costs more than the price

Body text, **bold** for key terms.

- A bullet point
- Another bullet point

$$\text{MAC}_i(q_i) = p$$
```

The heading stays at the top, and everything below it is centred vertically in the space that's left. A full slide therefore looks top-aligned anyway. To keep a slide's content at the top (a long list, a tall chart), add `{.top}` to its heading:

```markdown
## A list that should start right under the heading {.top}
```

**Two columns**, with text on the left and a boxed panel on the right:

```markdown
::: {.split}
::: {.prose}
Text, with inline maths such as $q_i = p / c_i$.
:::
::: {.panel .quiet}
[Panel heading]{.ph}

$$C(q) = \tfrac12\,c\,q^2$$

[A short note.]{.note}
:::
:::

[Source: author, title, year.]{.source}
```

**Numbered claims** and a closing question:

```markdown
::: {.claims}
- **First claim.** One sentence of support.
- **Second claim.** One sentence of support.
:::

::: {.prose}
[A question for the room.]{.q}
:::
```

**Statement slide**: a single large sentence, vertically centred, for the turn in the argument:

```markdown
## The regulator never needed to know either firm's costs {.divider}
```

**Appendix**: backup slides that don't count towards the slide total. Put them last:

```markdown
## Appendix {#appendix .section-slide .dark-slide visibility="uncounted" background-gradient="linear-gradient(180deg, #0F2D96 0%, #007F86 100%)"}

## Where the numbers come from {#costs visibility="uncounted"}
```

`00-reference/index.qmd` has more layouts: two-up icons, stat cards and side-by-side derivations.

### Other things you'll need

- **Speaker notes:** put a block at the end of a slide. Press **S** while presenting to see them.

  ```markdown
  ::: {.notes}
  What to say on this slide.
  :::
  ```

- **Maths:** inline `$...$`, display `$$...$$`. Keep currency symbols such as € outside the maths.
- **Links to another slide:** give the slide an id (`## Title {#costs}`), then link with `[text](#costs)`.
- **Text size:** see *Text sizes* below.
- **Small headings inside a slide:** use `[Text]{.ph}`, or `[Text]{.colhead}` for column headings. Don't use `###`, because it splits the slide into a vertical stack.
- **Icons:** Bootstrap Icons, e.g. `[]{.bi .bi-envelope-fill}`.
- **Images:** put them in `img/` and write `![](img/name.svg){fig-alt="Description"}`.

### Text sizes

Every size is set once in the theme, so you choose a size by choosing a class, never by typing a number. Sizes are on the 1280 × 720 slide, where 1 pt = 4/3 px.

**Text you write: the size options**

| Size | How to get it | Look | Use it for |
|---|---|---|---|
| **24 pt** (32 px) | nothing: the default | dark text | paragraphs, bullets, sub-bullets, numbered claims, text in panels |
| **20 pt** (26.7 px) | `{.small}` | dark text | a sub-bullet, a line or a block that's secondary but still meant to be read in the room |
| **≈ 17 pt** (23 px) | `{.source}` | grey, left-aligned | "Source: author, title, year" lines under a chart or table |
| **≈ 11 pt** (15 px) | `{.tiny}` | grey, left-aligned | fine print and footnotes, for readers of the PDF or website |
| **≈ 11 pt** (15–16 px) | `{.figcap}` | grey, **centred** | a caption under a figure or derivation |

Anything below 20 pt is not readable from the back of a room, so don't put anything the audience must read during the talk in `.source`, `.tiny` or `.figcap`.

**How to apply a class**

````markdown
- A main bullet (24 pt)
  - A sub-bullet (24 pt)
  - [A sub-bullet in 20 pt]{.small}
  - [A sub-bullet in fine print]{.tiny}

[A line on its own in 20 pt.]{.small}

[Source: author, title, year.]{.source}

[Fine print, left-aligned. Links work: [see the appendix](#costs).]{.tiny}

[Caption under a figure, centred.]{.figcap}

::: {.small}
Several paragraphs or a whole list, all in 20 pt.
:::

::: {.tiny}
Several lines of fine print.
:::
````

- A class in square brackets, `[text]{.small}`, applies to that text. On a line of its own, or as the whole of a bullet, it sets the size of that line or bullet.
- A block, `::: {.small}` … `:::`, applies to everything inside it.
- `.small` and `.tiny` work as a block. `.source` and `.figcap` are meant for a single line.

**Styles with a fixed size: emphasis and small headings**

| Style | How | Size and look |
|---|---|---|
| Question or key line | `[text]{.q}` | ≈ 28 pt (36.8 px), bold |
| Column heading | `[text]{.colhead}` | ≈ 28 pt (36.8 px), bold |
| Small heading inside a slide or panel | `[text]{.ph}` | ≈ 17 pt (23 px), bold |
| Note under an equation in a panel | `[text]{.note}` | ≈ 20 pt (26 px), grey, with a thin rule on the left |
| Bold key term | `**text**` | the size of the surrounding text |

**Headings: set automatically by slide type**

| Where | Size |
|---|---|
| Deck title on slide 1 | 44 pt (58.7 px), the largest |
| Section-start and statement (`.divider`) slides | 45 pt (60 px), centred or on their own |
| Outline and content-slide headings | ≈ 39 pt (52.5 px) |
| Outline links | ≈ 21 pt (28.5 px) |
| Course line, name, post and links on slide 1 | ≈ 24 pt and 18 pt (31.5 px and 24 px) |

**Changing a size for the whole deck style**

The three text sizes are variables at the top of `theme/deck.scss`: `$text-body` (24 pt), `$text-small` (20 pt) and `$text-tiny` (11 pt). Changing one rescales every slide. That counts as a change to the deck look, so see section 8. Avoid one-off sizes such as `[text]{style="font-size: 1.3em"}`. They work, but they make slides inconsistent.

### Quotation slides

A slide that shows a quotation: the quote in bold 30 pt, indented from both sides like a block quotation, each sentence as its own paragraph with a blank line between, and the attribution right-aligned below. Example: *Why is productivity (and its growth) so important?* (`#b02`) in `1.1-three-themes`.

The look isn't in the theme, so a deck that uses it needs this style block once, anywhere in its `index.qmd` (e.g. just before the first quotation slide). One block serves every quotation slide in the deck:

````markdown
```{=html}
<style>
.reveal .quotation { margin: 0 96px; }
.reveal .quotation p { font-size: 40px; font-weight: 700; margin-bottom: 1.2em; }
.reveal .quotation .attrib p { font-weight: 400; text-align: right; margin-bottom: 0; }
</style>
```
````

Then each quotation slide is:

````markdown
## Why is productivity (and its growth) so important? {#b02}

::: {.quotation}
"Productivity isn't everything, but in the long run, it's almost everything.

A country's ability to improve its standard of living over time depends almost entirely on its ability to raise its output per worker."

::: {.attrib}
--- Paul Krugman
:::
:::
````

- Type straight quotes `"` and apostrophes `'`; the slides show them curly. `---` becomes an em dash.
- Put the opening `"` only before the first sentence and the closing `"` only after the last.
- To change the look, edit the numbers in the style block: `96px` is the indent on each side, `40px` the text size (30 pt), `1.2em` the gap between sentences.
- Why a style block rather than `{style="font-size: …"}` on the div: the theme sets the size on every paragraph, so a size on the surrounding div has no effect.

### Click-to-expand figure slides

A figure slide where one click enlarges the figure to the full height of the slide and fades out the heading and source line. Example: `#mckinsey-macc-figure` in `1.1-three-themes`.

Add the style block to the deck's header `<style>` (change `#mckinsey-macc-figure` to your slide's id; `170px` is where the figure's top sits before the click, `480px` its height, and `scale(1.5)` takes 480 px to 720 px):

````markdown
.reveal #mckinsey-macc-figure .mk-fig { position: absolute; top: 170px; left: 50%; height: 480px; margin: 0; opacity: 1; visibility: inherit; z-index: 20; transform: translateX(-50%); transform-origin: 50% 0; transition: transform 0.6s ease-in-out, opacity 0.5s; }
.reveal #mckinsey-macc-figure .mk-fig p { margin: 0; }
.reveal #mckinsey-macc-figure .mk-fig img { height: 480px; width: auto; max-width: none; max-height: none; display: block; margin: 0; }
.reveal #mckinsey-macc-figure .mk-fig.visible { transform: translateX(-50%) translateY(-170px) scale(1.5); }
.reveal #mckinsey-macc-figure .foot-source { transition: opacity 0.4s; }
.reveal #mckinsey-macc-figure:has(.mk-fig.visible) > h2,
.reveal #mckinsey-macc-figure:has(.mk-fig.visible) .foot-source { opacity: 0; }
````

Then the slide is:

````markdown
## McKinsey prepared the first MACC for a Swedish utility in 2007 {#mckinsey-macc-figure}

::: {.mk-fig .fragment}
![](img/mckinsey-macc.png){fig-alt="…"}
:::

[Source: …]{.source .foot-source}
````

- The printed deck shows every slide after all its clicks, so this slide prints with the enlarged figure. That's fine because the click only enlarges it.
- If a further click would *replace* the figure (say, with a text), put that text on its own slide instead. Otherwise the printed deck loses the figure. That's why the McKinsey text is a separate slide, `#mckinsey-macc-quote`.

## 4. Render

Render the deck first, then the website.

1. **Deck:** open the deck's `index.qmd` in RStudio and click **Render**, or run `quarto render index.qmd` in a terminal inside the deck folder. This writes `index.html` next to the `.qmd`, and you can open it in a browser to check.
2. **Website:** open the website project (`climate-mngt-econ.Rproj`) and click **Render Website**. This copies the finished decks into `_site/slides/`.

Why two steps? The website is set to skip the slide folders (`"!slides/"` in the website's `_quarto.yml`) and copy in only what a finished deck needs to run: `index.html`, `index_files/`, `img/` and `js/` (the `resources:` list there). If a deck uses another folder at run time, such as `figs/` for images, add it to that list. Without that, RStudio's website preview would force the decks into plain HTML pages and lose the gradients, layouts and hex logos. That's also why each deck has its own one-line `_quarto.yml`.

Don't run two renders at once, for example RStudio and a terminal, in the same project. They collide.

## 5. Link a deck from the website

On the lecture's content page (e.g. `content/1.1-content.qmd`):

````markdown
## Slides

[Open the slides in a new tab](../slides/01-carbon-pricing/index.html){target="_blank"}. In the slides, press **F** for full screen, **S** for speaker notes, and **E** for the print view (then print to PDF).

```{=html}
<div class="slide-embed">
  <iframe src="../slides/01-carbon-pricing/index.html" title="Lecture slides" loading="lazy" allowfullscreen></iframe>
</div>
<p><a class="slide-download" href="../slides/01-carbon-pricing/index.pdf" download><i class="bi bi-file-earmark-pdf"></i> Download as PDF</a></p>
```
````

The `slide-embed` box keeps the embedded deck at 16:9. The **Download as PDF** button links to `index.pdf` in the deck folder: print the deck to PDF (**E**, see section 6), save it there as `index.pdf`, then render the website (`_quarto.yml` copies `slides/*/index.pdf` into the site). Every part page with slides already has the button. Until the deck has its own `index.pdf`, the button returns a 404. When you replace the placeholder `00-reference` deck, change the folder in both the iframe and the button.

## 6. Present and export

| Key | Action |
|---|---|
| → / Space | next slide |
| ← | previous slide |
| **F** | full screen |
| **S** | speaker view (notes, timer, next slide) |
| **O** | overview of all slides |
| **E** | print view; then print to PDF from the browser (landscape, no margins, background graphics on) |
| **Esc** | leave full screen or overview |

Every slide is a fixed 16:9 box (1280 × 720) that the browser scales to fit. If the window isn't 16:9, the background fills the extra bands at the sides or top and bottom, while the heading, content and small hex stay in the same places within the box. On a 16:9 projector and in the PDF the box fills the screen or page.

## 7. Deck look v1.0: the specification

- **Palette:** Reichman Blue `#0F2D96`, Climate Teal `#007F86`, Transition Green `#67B578`, Carbon Black `#263238`, white. Links on dark slides are light green `#B7E2C0`.
- **Fonts:** Fira Sans Condensed for text, Fira Mono for code.
- **Title slide:** a gradient from Reichman Blue (top) to Climate Teal (bottom), with the large borderless hex on the right. In white, line by line: lecture number and title; "Climate Management Economics and Carbon Markets · 2027"; "Kim Kaivanto"; "Senior Lecturer in Economics"; then email, GitHub repo and course website links with icons.
- **Outline and section-start slides:** the same gradient, white text, and the small borderless hex.
- **Content slides:** white background, Reichman Blue heading, and the small hex with a border.
- **Geometry** (1280 × 720 slide; 1 mm ≈ 3.8 px):
  - The small hex is 101 px tall, 8 px (2 mm) from the top and 11 px (3 mm) from the right of the 16:9 slide box, so it keeps its place beside the heading in any window shape.
  - On content slides the heading is fixed at the top and the rest is centred vertically in the remaining space (opt out with `{.top}`).
  - The deck title on slide 1 is the largest heading, at 44 pt (58.7 px).
  - Headings on the outline and content slides are smaller, at 52.5 px, with the top of the capitals 18 px below the top edge.
  - Body text (paragraphs, bullets, sub-bullets, claims, panel text) is 24 pt (32 px). The opt-in classes `{.small}` (20 pt), `{.source}` (≈ 17 pt), `{.tiny}` and `{.figcap}` (≈ 11 pt) give smaller text; see *Text sizes* in section 3.
  - The left text margin is 48 px.
  - The progress bar is 8 px tall.

## 8. Changing the style

Deck look v1.0 is frozen. Change the look only on purpose, and treat any change as a new version (v1.1, v2.0, …):

1. Make the change in `00-starter/theme/deck.scss` (and `js/deck-chrome.js` if needed), then copy both files into `00-reference/` and render both decks, so the two always match.
2. Update the version line at the top of `deck.scss`, and update this file.
3. Decide which existing decks to upgrade. Each deck carries its own copy of the theme, so decks you have already given keep their look until you copy the new `theme/` into them.

The first commit is tagged `deck-look-v1.0`. Tag each later release `deck-look-v1.1` and so on, so the exact files of every version can always be recovered.

## 9. Interactive charts (optional)

A chart is a `<div class="stage" data-chart="name"></div>` on a slide. Its drawing code goes in `js/deck-charts.js` as `CH['name'] = (el) => { … }`, and its numbers go in `js/lib.js` under `L.DATA`. Copy the pattern of `mac-price` in `00-reference/js/`. Every chart should also make sense when printed, in its finished state.

## 10. Troubleshooting

| Symptom | Cause and fix |
|---|---|
| Slides show as a plain web page with no gradient, hex or layout | The deck was rendered as HTML through the website preview. Render the deck's own `index.qmd` (section 4), then Render Website. Check that the deck folder has its `_quarto.yml`. |
| Render fails with "os error 32", "Access is denied", "lstat … NotFound" or "rename …" | Two renders overlapped, or a terminal is sitting inside `_site/`. Wait and render again. If it persists, delete `_site/` and `.quarto/` in the project folder (both are generated) and render once. |
| An empty slide appears before the title slide | There is text or an HTML comment between the YAML header and the first `##`. Move it into the YAML as `#` comments, or delete it. |
| A slide turns into a vertical stack | A `###` heading inside the slide. Use `[Text]{.ph}` instead. |
| A link to a slide opens the title slide | Write `[text](#id)`, not `#/id`. |
| An old deck folder still appears on the website | Delete the stale folder under `_site/slides/` and render the website. |
| After renaming or deleting a deck folder, a page still embeds the old deck ("file not found"), and Background Jobs shows `WARN: File '…\slides\<old-name>\…' was not found` | RStudio's preview server still holds the old project and rebuilds from its cache. Stop the Quarto job in **Background Jobs**, delete `_site/` and `.quarto/` in the project folder, then click **Render Website**. |
| RStudio's Render doesn't open a browser | Click the gear next to Render, choose **Preview in Window**, or open `http://localhost:<port>` from the Background Jobs pane. |

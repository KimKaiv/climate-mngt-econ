# CLAUDE.md

Guidance for Claude Code in this repository.

## What this is

The Quarto website for **"Climate Management Economics and Carbon Markets"**, taught by Dr. Kim Kaivanto (Senior Lecturer in Economics) on the MBA in Climate-Tech Management at Reichman University. Six Friday sessions, 15 January – 19 February 2027, in Israel (UTC+2 in Jan–Feb). Its structure and look are modelled on Ryan Safner's ECON 317 site (<https://devf21.classes.ryansafner.com>), rebuilt as a fresh Quarto template (Bootstrap theme + custom SCSS), meant to be reusable for other courses.

- **Repo:** <https://github.com/KimKaiv/climate-mngt-econ> (public). **Site:** <https://kimkaiv.github.io/climate-mngt-econ/> (GitHub Pages project site, served from the `gh-pages` branch).
- **Location:** `C:\Users\kaivanto\dev\climate-mngt-econ\`, deliberately **outside OneDrive** (OneDrive caused file locks, mass-deletion prompts and slow renders). GitHub is the backup.
- **History:** prototyped in `C:\Users\kaivanto\OneDrive - Lancaster University\H\Reichman MBA\example\quarto_work\course-site\` (now frozen; don't edit it). Moved here on 2 December 2026; the first commit is tagged `deck-look-v1.0`.
- **Session outlines** (the user's private working notes, not in the repo): `C:\Users\kaivanto\OneDrive - Lancaster University\H\Reichman MBA\example\quarto_work\session_outlines\` (`01-intro.md` … `06-frontier.md`). Each has a title, short name, date, Overview, parts N.1–N.3, readings and assignment.
- **Part source folders** (also private, not in the repo): `C:\Users\kaivanto\OneDrive - Lancaster University\H\Reichman MBA\Session N\N.k\` hold the user's material for a part (e.g. `Session 1\1.1\theme_3_proposal.md`, `mckinsey-macc.png`). Copy what a slide needs into the deck (images into `img/`); a deck must never reference these folders.

## Working with the user

- The user renders and previews in **RStudio** (open `climate-mngt-econ.Rproj`). Two Quarto processes in the same project collide (Quarto stages `site_libs/` in the project root, then moves it into `_site/`; overlaps fail with `NotFound … lstat … site_libs\…` or `rename … index.html`). Before rendering, check for running quarto/deno processes; if any are running, **ask the user to stop the RStudio preview** (Background Jobs → stop) rather than rendering alongside it. To recover from a collision, delete `_site/` and `.quarto/` (both generated) and render once. A **deck** render (RStudio's Render button on a deck's `index.qmd`, or `quarto render` in its folder) is its own project and does **not** collide with the website preview: don't ask the user to stop the preview for it. In instructions, prefer the RStudio route (open the file, click Render) over terminal commands.
- A full Render Website takes about 2 minutes (39 pages, two of them running R); that's normal on Windows. Don't propose `freeze`: it would stop "Up next" moving and the Assignments page picking up session-page edits.
- RStudio's preview server caches the project: after a deck folder is renamed or deleted it kept rendering old content. Fix: stop the Background Job, delete `_site/` and `.quarto/`, Render Website.
- Never run Quarto from inside `_site/` (a shell sitting there locks it: "os error 32").
- `climate-mngt-econ.Rproj` must **not** contain `BuildType: Website`; with it, Build → Render Website runs `rmarkdown::render_site()` and fails with "No site generator found". Fix: Tools → Project Options → Build Tools → (None), reopen the project.
- No tests or linter. Check changes by rendering and looking: headless Chrome `--headless=new --screenshot --window-size=W,H --virtual-time-budget=3000` (Chrome won't lay out narrower than ~500 px; use ≥520 for mobile). Dark-mode screenshots: localStorage doesn't work headless; make a throwaway copy of the page with the light `bootstrap-<hash>.min.css` links deleted and `class="quarto-color-scheme quarto-color-alternate"` renamed on the dark link, then delete it.
- Sources use straight apostrophes `'`, never curly `’`; convert any you copy in. Pandoc smart typography stays **on** (user's decision), so the site shows curly quotes and turns `---`/`--` into dashes.
- Commit and push only when asked. Commits use the user's own git identity (the user chose their institutional email, which is already public on the site).

## Commands

```bash
quarto render                       # build the site into _site/
quarto render file.qmd              # one page
(cd slides/<deck> && quarto render index.qmd)   # one deck (each deck is its own project)
quarto publish gh-pages             # render + push _site to the gh-pages branch
```

**Publishing:** `quarto publish gh-pages` renders the site but not the decks; it copies whatever deck output (`index.html`, `index_files/`, `index.pdf`…) is on disk. So re-render a deck (and re-print its `index.pdf`) only if it changed since its last render; a deck never rendered on this machine 404s. Then `quarto publish gh-pages` (stop the RStudio preview first: publish renders the website). Re-rendering is also what moves "Up next" (see Schedule), so after each session the update is: render, then publish. The site is live (first published 2 December 2026). **Pushing source does not update the live site; only `quarto publish gh-pages` does.** The user declined a GitHub Action that would deploy on push (2026-12-02); don't propose it again, but remind them to publish after changes they want live.

GitHub Pages is **case-sensitive** and serves the site under `/climate-mngt-econ/`. Match image and file names exactly (Windows hides case mismatches), and never use root-relative paths in raw HTML (`href="/…"`). In `_quarto.yml` markdown (e.g. the footer) Quarto rewrites `/images/…` to relative paths, which is fine.

## Design decisions to respect

- **Palette:**

  | Colour | HEX | Role |
  |---|---|---|
  | Reichman Blue | `#0F2D96` | Primary institutional accent |
  | Climate Teal | `#007F86` | Course-specific accent |
  | Transition Green | `#67B578` | Secondary accent |
  | Carbon Black | `#263238` | Body text, axes |
  | White | `#FFFFFF` | Background |
  | Assessment Amber | `#B45309` | Assessed assignments only (deliberately outside the brand palette) |

- **Typography:** Fira Sans Condensed / Fira Mono.
- **Navigation:** Syllabus | Schedule | Content | Assignments | Resources, plus search and a light/dark toggle. Installed Quarto is 1.11: `logo` goes under `website.navbar`, with `light:` `images/course-mark.svg` and `dark:` `images/course-mark-dark.svg` (a `#C9D3FF` disc behind the globe). Edit SVG colours as text.
- **Navbar colours:** light = Reichman Blue text on white, Climate Teal for current/hover (`$navbar-fg`/`$navbar-hl` in `theme.scss`). Dark = `#C9D3FF` text on `#1B2328`, light teal `#4FC3C9` for current/hover.
- **Theming:** `theme.scss` holds the palette, shared rules and landing-page CSS. Dark mode layers `[darkly, theme.scss, theme-dark.scss]`. Colour variables in `theme.scss` **must keep `!default`**, or they override the dark values. Cosmo and darkly differ in details (`$enable-rounded`, `.btn-light`…); when dark mode looks different, set it explicitly. Dark mode sets `.breadcrumb` transparent.
- **Landing page** (`index.qmd`): `page-layout: custom`, `body-classes: landing`; every homepage rule is scoped under `.landing`. Full-screen gradient hero from `$hero-top` (Reichman Blue) to `$hero-bottom` (Climate Teal) with the borderless hex. Don't use `.column-screen` (overflows on narrow screens). If the homepage renders as a narrow column, its YAML header is broken (once a stray keystroke made line 1 `1---`).
- **Landing details:** Instructor, Teaching Assistant (Dr. Yaroslav Efimov), Course details. Icons are Bootstrap Icons in Climate Teal plus custom SVGs in `images/`. Icons stay **Climate Teal in both light and dark mode**: the user rejected a Transition Green dark variant of the PlaneTech icon (`images/planetech-outline-007F86.svg`, `{width=22px}`). Use `.light-content`/`.dark-content` only if an icon becomes illegible.
- **Icons:** Quarto's bundled Bootstrap Icons (`[]{.bi .bi-person}`). `{{< fa >}}` needs an extension that isn't installed.
- **Sidebars:** in `_quarto.yml` under `website.sidebar`, ids `content` and `resources`. A page gets a sidebar by being listed there, so add new pages. Home, Syllabus, Schedule and Assignments set `sidebar: false`; a `grid-template-columns` override in `theme.scss` widens their text column to 881 px to match the sidebar pages. Syllabus, Schedule and Assignments set `body-classes: content-page` (45 px title, 20 px body).
- **Footer:** `footer-in-main.html` (via `include-after-body`) moves Quarto's footer into the text column. Text is in `_quarto.yml` → `page-footer`; licence CC BY-NC-SA 4.0 (matching `LICENSE.md`).

## Content structure

- Each session has three 50-minute parts. `content/session-N.qmd`: full title, subtitle "Session N · Friday D Month 2027", Overview paragraph, "## This session" (linked parts with one-line descriptions), "## Readings" (full references copied from `syllabus.qmd`, each in a `::: {style="margin-left: 2em;"}` block), optional "## Data"/"## Tools" (links to anchors on `resources/data.qmd` or `resources/sims.qmd`), and the assignment section.
- Parts: `content/N.k-content.qmd`: title "N.k <full part title>", a "Part of [Session N: <short>](session-N.qmd) · date" line, "## Topics" (bold themes with condensed sub-lines, proportionate across sessions), "## Slides" (link + `.slide-embed` iframe + a centred `.slide-download` "Download as PDF" button linking `index.pdf` in the same deck folder; every slide-bearing part page has it, and it gives a 404 until that PDF exists; currently the placeholder `../slides/00-reference/`; replace the folder in both iframe and button with the part's own deck).
- Special parts: a **guest lecture** uses the speaker's name as title, with "## Guest Lecture" (photo from `images/`, `width="220px"`) and "## Brief Bio" instead of Topics/Slides (3.3 Ori Loewenstein; 5.1 is still "Speaker to be announced"). A **case workshop** (6.3) has "## The case" instead of Topics.
- Sidebar: each session is a `section:` with its short name (Intro, Carbon markets, VCMs, Policy, LCA & LCOE, Frontier), `href` to the session page, and short-labelled part items.
- **Processing a session outline** (when the user says one is ready): write an Overview paragraph plus a "Schedule card:" teaser (≤ 90 characters) into the outline, fix typos/indentation, put the teaser in `data/schedule.yml`, build the session and part pages, add the sidebar section, set `released: true`. Take full references from `syllabus.qmd`.

## Schedule and Assignments

- **Schedule** (`schedule.qmd`): session cards (chosen over Safner's table). Data in `data/schedule.yml` (per session: `title`, `teaser`, `content` and `assignment` each with `href`, `released`, optional `available`; assignments also `due` and optional `assessed: <percent>`). `R/schedule-cards.R` builds them (R packages `yaml`, `htmltools`, used via `htmltools::`, since `library()` printed a "built under R" warning on the page). `href`s ending `.qmd`/`.qmd#section` become `.html`.
- Cards have **Content** and **Assignment** buttons only, **no Slides buttons** (the user's decision: decks sit on the part pages). Assignment links to `content/session-N.qmd#assignment`, due on the session date. Released = filled Climate Teal; unreleased = grey dashed, no link.
- **Assessed assignments:** `assessed: 30` gives an amber "Assessed Assignment (30%)" button. The **card edge stays grey** (the user tried amber and reverted). The session page heading must match: `## Assessed Assignment (30%) {#assignment .assessed}` (keep the `#assignment` id; dark-mode text `#F2A65A`). Sessions 4 (30%), 5 (25%), 6 (25%) are assessed. The Schedule intro has a key explaining amber.
- **"Up next"** marks the first session dated today or later, using today's date in `Asia/Jerusalem`, whatever machine renders. It is fixed at render time and only moves when the site is re-rendered (and, once live, re-published), from the day after each session. The user chose to re-render by hand rather than add JavaScript; **don't propose the JS version again**.
- **Assignments page** (`assignments/index.qmd`): the same cards via `assignment_cards()` in `R/schedule-cards.R`. Dates, weights and `released` come from `schedule.yml`; the text is copied at render time from the `## … Assignment` section of each session page, so **edit an assignment only on its session page**. Amber `.assessed-badge` for weights, "Due next" on the next one. The page is one folder down, so `../` links in the copied text work.

## Slides

- `slides/<NN-name>/` holds Quarto reveal.js decks (from the `explorable-deck` skill). `slides/00-reference/` is the full reference deck with an interactive chart (its slides stay unedited, but theme/js changes are copied in). `slides/00-starter/` is the stripped starter: start each lecture by copying it to `slides/NN-short-name/` (see its README). The user's guide is `slides/slides_how_to.md`: keep it in step with any change, including its *Text sizes* table.
- **Each deck is its own Quarto project** (one-line `_quarto.yml`, `type: default`) and renders next to its `index.qmd`. The website excludes `"!slides/"` from rendering and copies in only what each finished deck needs to run (`resources:` `slides/*/index.html`, `index.pdf`, `index_files/`, `img/`, `js/`), not its sources or `.quarto/`. A deck that needs another folder at run time (e.g. `figs/`) must be added to that list. This is essential: RStudio's Render runs `quarto preview … --to html`, which would otherwise force decks into plain HTML. **After editing a deck, render the deck, then the site.**
- **What goes to GitHub from a deck:** its sources, `js/`, `theme/` and `img/`, but not its rendered output (`index.html`, `index_files/`, `_shots/`) and not `plan.md`. The talk script is private working notes: the root `.gitignore` has `slides/*/plan.md` (user's decision, 2026-12-09; `00-reference/plan.md` was untracked with `git rm --cached` and is still in older history). Keep any other private notes file you create in a deck out of git too.
- Embed a deck with a `.slide-embed` iframe. Screenshots: `python shoot_chrome.py` (set `DECK_SHOTS` outside the project). `?static` only works over http, not `file://`.
- Each deck's `theme/deck.scss` carries the same palette hex values as `theme.scss`; keep them in step.

### Deck look v1.0 ("KK's Reichman slide style"): frozen

Frozen on 2 December 2026 with tag `deck-look-v1.0`. Any change to the look is a **new version** (v1.1, v2.0…): tell the user, bump the version line at the top of `theme/deck.scss`, update `slides_how_to.md` and this file, tag the release. Make changes in `00-starter`, copy `theme/deck.scss` and `js/deck-chrome.js` into `00-reference` (they must stay identical), render both. Existing lecture decks keep their own theme copy until upgraded on purpose.

- **Title slide** (`.title-hero`): Reichman Blue → Climate Teal gradient, large borderless hex on the right. White lines: lecture number and title; "Climate Management Economics and Carbon Markets · 2027"; "Kim Kaivanto"; "Senior Lecturer in Economics"; then icon links (light green, underlined) to the email, the GitHub repo and the course URL. Its heading is the largest: 44 pt (`1.9556em`).
- **Outline** (`.outline-slide`) and **section starts** (`.section-slide`): same gradient (`.dark-slide` + `background-gradient=…`), white text, small borderless hex. Outline lists sections as links.
- **Content slides:** white, Reichman Blue heading top-left, bordered hex. Flex column: the heading stays at the top and the body is centred vertically in the remaining space (h2 `margin-bottom: auto`, `::after` `margin-top: auto`, children `flex-grow: 0` so `.two-up`/`.grid2` don't eat the space). Opt out with `{.top}` on the heading. Title, outline, section, `.divider`, `.stack` slides are excluded.
- **Geometry** (1280×720 canvas, `margin: 0`): corner hex 101 px tall, 8 px from the top and 11 px from the right of the **16:9 slide box** (not the window; changed 2026-12-01 so it stays with the heading). `js/deck-chrome.js` only inserts the hex (bordered on white slides, borderless on dark). Outline/content headings 52.5 px (`1.75em`) with cap tops 18 px below the slide top (`$h2-shift`; re-measure after font/padding changes). Left text padding 48 px. Progress bar 8 px. In a non-16:9 window the bands lie outside the slide box, so measure positions from the box.
- **Text sizes:** body 24 pt (`$text-body: 32px`; 1 pt = 4/3 px) for paragraphs, bullets, sub-bullets, claims and panels; `{.small}` 20 pt (`$text-small`); `{.tiny}` 15 px left-aligned grey (`$text-tiny`); `{.source}` ≈ 17 pt; `{.figcap}` ≈ 11 pt centred. Applied via a zero-specificity `:where()` rule at the end of `deck.scss`. Narrow `.split` columns overflow at this size: use `.split .even` or less text.
- **Per-slide overrides:** an inline `style="font-size…"` on a fenced div does **not** resize its text, because the `:where()` rule sets the size on each `p` directly. Put a slide-scoped ```` ```{=html} <style> ```` block in the deck's `index.qmd` that targets the paragraphs (`.reveal #<slide-id> .<class> p { … }`); this leaves the frozen theme untouched.
- **Figure slides** (one chart per slide, title on one line, figure 530 px tall, provenance pinned to the bottom margin at 16 px via a deck-local `.foot-source` style, an optional right-aligned units note (`.foot-note`) on the same line, speaker notes from the info file's callouts; first used on `#gdp-pc` in `1.1-three-themes`): follow the project skill `.claude/skills/figure-slide/SKILL.md`.
- **Figure capsules:** the user's figures come from R "capsule" folders under `C:\Users\kaivanto\OneDrive - Lancaster University\H\Reichman MBA\Data - historical\` (e.g. `Fouquet(2011)\fouquet(2011)_uk_lighting-capsule\`), each with `<stem>.{svg,png,pdf}`, `<stem>_info.md` (title, source line, unit footnote, key values, callouts), the CSV, the plot script and `figure_style_guide.md`. Folder names vary; the info file is the source of slide text. "Annual" in an info file can mean the chart was *digitized* yearly, not that the series is annual (the Fouquet series are 5-year averages).
- **Quotation slides** (user's chosen style, first used on `#b02` in `1.1-three-themes`): a `::: {.quotation}` div indented 96 px left and right, quotation in bold 40 px (30 pt), each sentence its own paragraph with a blank line between (`margin-bottom: 1.2em`), quote marks only at the very start and end; attribution `--- Name` in a nested `::: {.attrib}` div, right-aligned, same size, not bold. The CSS is a `<style>` block in the deck's `index.qmd` (once per deck), not in the theme. Recipe: `slides_how_to.md` → *Quotation slides*.
- **Print and PDF show every slide after all its clicks.** If a slide's clicks *replace* content (e.g. a figure that gives way to a text), only the last state prints. Split it into one slide per state. This is the user's decision (2026-12-09), which turned `#mckinsey-macc` into `#mckinsey-macc-figure` and `#mckinsey-macc-quote`. Clicks that only add to or enlarge what is already there can stay on one slide. Plan for the printed deck when designing a click build.
- **Click-to-expand figure slides** (first used on `#mckinsey-macc-figure` in `1.1-three-themes`): the figure sits in an absolutely positioned `.fragment` div that stays visible (`opacity: 1; visibility: inherit`) and on click scales to the full 720 px slide height, while `:has(.….visible)` fades the heading and `.foot-source`. The CSS is slide-scoped in the deck's header `<style>`. Recipe: `slides_how_to.md` → *Click-to-expand figure slides*. (`#b04` instead fades in a second, zoomed image over the first.)

## Known loose ends

- Lecture decks: only `slides/1.1-three-themes/` exists (in progress, embedded on `content/1.1-content.qmd`); every other part page still embeds the placeholder `00-reference` deck, and its PDF button serves `slides/00-reference/index.pdf` (a placeholder PDF, committed 2026-12-09) until the part gets its own deck and PDF. All three themes have slides: Theme 1 `a01`–`a34` (with the MACC stage `#macc-01`, the McKinsey pair `#mckinsey-macc-figure`/`#mckinsey-macc-quote`), Theme 2 `b02`–`#kaya-impact-pathways` (figure slides), Theme 3 `c01`–`c18` (from the user's `theme_3_proposal.md`; `c01` is the firm-level MACC, data set `maccFirm` in `js/lib.js`; `c11` is the `abatement-game` stage). `a07`'s firm table (six measures, $10–160, none below zero) deliberately differs from `c01`'s firm menu: `a07` only motivates a rising, convex $TC(A)$ (user's decision, 2026-12-09); don't flag it again.

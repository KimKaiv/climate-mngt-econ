# Climate Management Economics and Carbon Markets

Source of the course website for **Climate Management Economics and Carbon Markets**, taught by Dr. Kim Kaivanto on the MBA in Climate-Tech Management at Reichman University (2027).

**Website:** <https://kimkaiv.github.io/climate-mngt-econ/>

The site is built with [Quarto](https://quarto.org) (a website project, with reveal.js slide decks in `slides/`).

## Building the site

1. Render each slide deck: open `slides/<deck>/index.qmd` and click **Render**, or run `quarto render index.qmd` in the deck's folder.
2. Render the website: open `climate-mngt-econ.Rproj` in RStudio and use **Build → Render Website**, or run `quarto render` in this folder.
3. Publish: `quarto publish gh-pages`.

The Schedule and Assignments pages need R with the `yaml` and `htmltools` packages. `slides/slides_how_to.md` explains how the decks are made.

## Licence

Course materials are licensed under [CC BY-NC-SA 4.0](https://creativecommons.org/licenses/by-nc-sa/4.0/). See `LICENSE.md`.

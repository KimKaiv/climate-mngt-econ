# schedule_cards(): turn data/schedule.yml into session cards (raw HTML).
# Used by schedule.qmd in a chunk with `output: asis`. Styles: .session-cards in theme.scss.
# Reusable across courses: only the YAML file changes.

# Use htmltools via its namespace (library() prints a "built under R x.y" warning on the page)
tags    <- htmltools::tags
tagList <- htmltools::tagList

# Locale-independent short date, e.g. "Fri 15 Jan"
.short_date <- function(d) {
  d <- as.Date(d)
  wd <- c("Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat")[as.POSIXlt(d)$wday + 1]
  mo <- month.abb[as.POSIXlt(d)$mon + 1]
  paste(wd, as.POSIXlt(d)$mday, mo)
}

# One button. kind: "content", "slides" or "assignment".
.session_link <- function(item, kind) {
  if (is.null(item)) return(NULL)
  spec <- list(
    content    = list(icon = "bi-info-circle-fill", label = "Content"),
    slides     = list(icon = "bi-easel",            label = "Slides"),
    assignment = list(icon = "bi-laptop",           label = "Assignment")
  )[[kind]]
  note <- NULL
  if (!is.null(item$due)) note <- paste("due", .short_date(item$due))
  released <- isTRUE(item$released)
  if (!released && !is.null(item$available)) note <- paste("available", .short_date(item$available))

  # Assessed assignment (assessed: 30 in the YAML): amber button, "Assessed Assignment (30%)"
  assessed <- kind == "assignment" && !is.null(item$assessed)
  label <- if (assessed) paste0("Assessed Assignment (", item$assessed, "%)") else spec$label

  inner <- tagList(
    tags$i(class = paste("bi", spec$icon), `aria-hidden` = "true"),
    label,
    if (!is.null(note)) tags$span(class = "session-link-note", note)
  )

  if (released) {
    href <- sub("\\.qmd(#|$)", ".html\\1", item$href)   # also page.qmd#section
    tags$a(class = paste("session-link", if (assessed) "is-assessed"), href = href, inner)
  } else {
    tags$span(class = paste("session-link is-pending", if (assessed) "is-assessed"), `aria-disabled` = "true",
              title = "Not yet released", inner)
  }
}

# "Up next" is fixed when the site is rendered, using today's date in Israel (where the
# course runs), whatever the time zone of the computer doing the rendering.
schedule_cards <- function(path = "data/schedule.yml",
                           today = as.Date(format(Sys.time(), tz = "Asia/Jerusalem"))) {
  sessions <- yaml::read_yaml(path)$sessions
  dates <- as.Date(vapply(sessions, function(s) as.character(s$date), ""))
  upcoming <- which(dates >= today)
  next_i <- if (length(upcoming)) upcoming[1] else NA

  cards <- lapply(seq_along(sessions), function(i) {
    s <- sessions[[i]]
    is_next <- !is.na(next_i) && i == next_i
    tags$article(
      class = paste("session-card", if (is_next) "is-next"),
      tags$div(
        class = "session-meta",
        tags$span(class = "session-num", paste("Session", s$session)),
        tags$span(class = "session-sep", `aria-hidden` = "true", "·"),
        tags$time(datetime = format(dates[i]), .short_date(dates[i])),
        if (is_next) tags$span(class = "session-next", "Up next")
      ),
      tags$h2(class = "session-title", s$title),
      if (!is.null(s$teaser)) tags$p(class = "session-teaser", s$teaser),
      tags$div(
        class = "session-links",
        .session_link(s$content, "content"),
        .session_link(s$assignment, "assignment")
      )
    )
  })

  html <- as.character(tags$div(class = "session-cards", cards))
  # Fenced raw HTML so Pandoc passes it through untouched
  cat("```{=html}\n", html, "\n```\n", sep = "")
}

# ---------------------------------------------------------------------------
# assignment_cards(): one card per session's assignment, for assignments/index.qmd.
# The assignment text is copied from the "## ... Assignment ..." section of each
# content/session-N.qmd, so it is written once (on the session page) and shown here.
# Output is Markdown with raw-HTML pieces, so Pandoc renders the copied text.
# root: path from the calling page to the site root ("..", as the page is in assignments/).

`%||%` <- function(a, b) if (is.null(a)) b else a   # in base R only from 4.4

.assignment_section <- function(file) {
  if (!file.exists(file)) return(NULL)
  x <- readLines(file, encoding = "UTF-8", warn = FALSE)
  start <- grep("^## .*Assignment", x)[1]
  if (is.na(start)) return(NULL)
  rest <- x[-seq_len(start)]
  end <- grep("^## ", rest)[1]
  body <- if (is.na(end)) rest else rest[seq_len(end - 1)]
  while (length(body) && !nzchar(trimws(body[1]))) body <- body[-1]
  while (length(body) && !nzchar(trimws(body[length(body)]))) body <- body[-length(body)]
  body
}

assignment_cards <- function(path = "../data/schedule.yml", root = "..",
                             today = as.Date(format(Sys.time(), tz = "Asia/Jerusalem"))) {
  sessions <- Filter(function(s) !is.null(s$assignment), yaml::read_yaml(file.path(path))$sessions)
  due <- as.Date(vapply(sessions, function(s) as.character(s$assignment$due %||% s$date), ""))
  upcoming <- which(due >= today)
  next_i <- if (length(upcoming)) upcoming[1] else NA
  html <- function(x) paste0("```{=html}\n", as.character(x), "\n```\n")

  out <- c("::: {.session-cards}\n")
  for (i in seq_along(sessions)) {
    s <- sessions[[i]]; a <- s$assignment
    released <- isTRUE(a$released)
    is_next <- !is.na(next_i) && i == next_i
    page <- sub("#.*$", "", a$href)                       # content/session-N.qmd
    meta <- tags$div(
      class = "session-meta",
      tags$span(class = "session-num", paste("Session", s$session)),
      tags$span(class = "session-sep", `aria-hidden` = "true", "·"),
      tags$time(datetime = format(due[i]), paste("due", .short_date(due[i]))),
      if (!is.null(a$assessed)) tags$span(class = "assessed-badge", paste0("Assessed · ", a$assessed, "% of grade")),
      if (is_next) tags$span(class = "session-next", "Due next")
    )
    title <- tags$h2(class = "session-title", s$title)
    body <- if (released) .assignment_section(file.path(root, page)) else NULL
    body_md <- if (length(body)) paste(c("::: {.assignment-body}", body, ":::"), collapse = "\n")
               else "::: {.assignment-body}\n*Details will be posted here before the session.*\n:::"
    link <- if (released) {
      tags$div(class = "session-links",
        tags$a(class = "session-link", href = file.path(root, sub("\\.qmd$", ".html", page)),
               tags$i(class = "bi bi-info-circle-fill", `aria-hidden` = "true"), "Session page"))
    }
    out <- c(out,
      paste0("::: {.session-card .assignment-card", if (is_next) " .is-next", "}\n"),
      html(tagList(meta, title)), "\n", body_md, "\n\n",
      if (!is.null(link)) html(link), ":::\n\n")
  }
  cat(c(out, ":::\n"), sep = "")
}

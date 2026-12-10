# BuyingAI: Tips and tools for public procurement

The website at <https://buyingai.open-contracting.org>: a Jekyll site that renders the guidance's Markdown chapters, and a PDF of each chapter.

## Getting started

Install [Ruby](https://www.ruby-lang.org) 4, [Node](https://nodejs.org) 24, [pnpm](https://pnpm.io) and [uv](https://docs.astral.sh/uv/). To build the PDFs, install [Google Chrome](https://www.google.com/chrome/).

Install dependencies:

```bash
bundle install
pnpm install
uv venv
uv pip sync requirements.txt
```

The Python requirements, for the PDFs, are in `requirements.in`. After changing it, update `requirements.txt` with `uv pip compile requirements.in -o requirements.txt`.

Build the site to `_site/`, then serve it as Cloudflare Pages does, and open <http://127.0.0.1:4100>:

```bash
scripts/build.sh
uv run scripts/serve.py
```

`jekyll serve` doesn't serve `/chapter/slug` from `chapter/slug.html`, since the `chapter/slug/` directory (with the print page) takes precedence.

To rebuild the pages and the stylesheet as you edit, run each in another terminal:

```bash
bundle exec jekyll build --watch
pnpm exec tailwindcss --input assets/css/main.css --output _site/assets/css/main.css --watch
```

## Build

Build the site, then print each chapter's print page to `_site/pdfs/`:

```bash
scripts/build.sh
uv run scripts/build_pdfs.py
```

Google Analytics is included only when `JEKYLL_ENV=production`.

The search box searches the chapters' text, with an index that [Pagefind](https://pagefind.app) builds from the built pages: `scripts/build.sh` builds it last. Pagefind indexes each chapter page's content (`data-pagefind-body`), not the print pages. In the Global region, the search replaces the Global terms in the query with the US terms, since the index has the US text, and shows the results with the Global terms.

The PDFs' page header uses GT Eesti Text if it's installed. Otherwise, it falls back to Helvetica or Arial. The deploy workflow installs it with `scripts/install_fonts.py`.

The deploy workflow builds the site on each pull request and push. On a push to `main`, it pushes `_site/` to the `gh-pages` branch, which Cloudflare Pages serves.

## Test

```bash
node --test
```

On each pull request and push, the deploy workflow builds the site and the PDFs, then runs these checks. Each fails if it finds a problem. To run them locally, after building the site and the PDFs:

```bash
uv run scripts/check_redirects.py
uv run scripts/check_pages.py
uv run scripts/check_files.py
uv run scripts/check_links.py
uv run scripts/check_markup.py
```

- `check_redirects.py` checks that each rule in `_redirects` is `SOURCE TARGET 301`, that its source is unique and isn't a page, and that its target is a page, not another redirect. So, to rename or delete a chapter, redirect its paths, and change the redirects that led to it.
- `check_pages.py` checks that the sitemap's URLs are pages, and that the search index has every chapter.
- `check_files.py` lists the static files in `assets/` that nothing uses.
- `check_links.py` lists links to pages and files that don't exist, and to IDs that their pages don't have. Links are `href`, `src` and `content` attributes, and stylesheets' `url()`.
- `check_markup.py` lists Markdown, Liquid or HTML that didn't render, links whose text starts or ends with a space or punctuation, and bold or italics that are empty, or that only a space separates from the next bold or italics.

## Accessibility

Install Chrome for Pa11y, build the site (without PDFs) and serve it:

```bash
pnpm exec puppeteer browsers install chrome
scripts/build.sh
uv run scripts/serve.py
```

Check the sitemap's pages, and the pages in `pa11y.default.cjs`, for errors, then warnings, as in the `a11y.yml` workflow. Repeat each command with `pa11y.mobile.cjs`:

```bash
env PA11Y_STRATEGY=ignore pnpm exec pa11y-ci -c pa11y.default.cjs -s http://127.0.0.1:4100/sitemap.xml -f https://buyingai.open-contracting.org -r http://127.0.0.1:4100
env PA11Y_INCLUDE_WARNINGS=1 PA11Y_SUPPRESS_KNOWN_WARNINGS=1 PA11Y_STRATEGY=ignore pnpm exec pa11y-ci -c pa11y.default.cjs -s http://127.0.0.1:4100/sitemap.xml -f https://buyingai.open-contracting.org -r http://127.0.0.1:4100
env PA11Y_INCLUDE_WARNINGS=1 PA11Y_SUPPRESS_KNOWN_WARNINGS=1 PA11Y_STRATEGY=hideElements pnpm exec pa11y-ci -c pa11y.default.cjs -s http://127.0.0.1:4100/sitemap.xml -f https://buyingai.open-contracting.org -r http://127.0.0.1:4100
```

Omit `PA11Y_SUPPRESS_KNOWN_WARNINGS` to review all warnings, including the known warnings in `pa11y.default.cjs`.

## Content

`_data/sections.yml` sets the sections, the order of chapters, and each chapter's label in the navigation.

Each file in `_chapters/` is a chapter: `slug.md`, served at `/chapter/slug` if it's in `_data/sections.yml`. The build fails if a chapter isn't, or if `_data/sections.yml` names a missing chapter. The original chapters' slugs start with a number (`NN-slug.md`), which is only part of their URLs; new chapters don't need one.

A chapter starts with front matter:

```yaml
---
title: Ways to _buy AI_ # Markdown: emphasis is highlighted in the section's color
subtitle: Or, tips for… # optional
who: Procurement, project, and technology teams # optional, the box at the start of the chapter
what: Description of AI use cases… # optional, also the page's description
---
```

In YAML, write emphasis with underscores (`_text_` and `__text__`): a value that starts with `*` needs quotes. So does a value that contains a colon followed by a space.

Its body is Markdown ([kramdown](https://kramdown.gettalong.org/syntax.html)), with these tags:

- A callout box. The icon is a file in `assets/icons/`. Add `grey` for a grey background.

  ```liquid
  {% callout lightbulb grey %}

  ### Title

  Markdown
  {% endcallout %}
  ```

- A collapsible section, open in the PDFs. Use `indented:` for a section within a list.

  ```liquid
  {% collapsible Title %}
  Markdown
  {% endcollapsible %}
  ```

- A table, whose body is YAML in a fenced code block. `title`, `description` and `headers` are optional. Each cell is Markdown, so a cell can hold paragraphs and lists.

  ````liquid
  {% table %}
  ```yaml
  title: 'Contract management: Key questions'
  headers:
  - Team
  - Questions
  rows:
  - - __Procurement__
    - |-
      - Is the vendor meeting our milestones?
      - Are we paying the vendor in a timely manner?
  ```
  {% endtable %}
  ````

- The procurement pathways chart, from `_data/procurement_pathways.json`:

  ```liquid
  {% include procurement-pathways.html %}
  ```

To set a heading's ID, end it with `{#id}`.

When copying Markdown from Google Docs, check line breaks, image links and headings, and convert boxes, collapsible sections and tables to these tags. Then, check the Markdown with `pre-commit run --all-files`, which reports issues like trailing spaces (which make line breaks). `uvx --from pymarkdownlnt pymarkdown fix _chapters/*.md` fixes some.

In the Global region, the website replaces the US terms in `_data/terms.json`. `node --test` checks that each term occurs in the chapters.

## License

The code is licensed under the MIT License, and the content under CC BY 4.0. See [LICENSE.md](LICENSE.md).

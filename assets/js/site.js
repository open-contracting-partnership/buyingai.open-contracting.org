import TERMS from "./terms.js";
import { findTerms, forEachTextNode } from "./text-terms.js";

const root = document.documentElement;

// Tailwind's md breakpoint.
const mobile = matchMedia("(max-width: 767px)");

// Web Storage throws if the browser blocks site data, so the page works without it.
function readStorage(storage, key) {
  try {
    return storage().getItem(key);
  } catch {
    return null;
  }
}

// Return whether the value is saved.
function writeStorage(storage, key, value) {
  try {
    storage().setItem(key, value);
    return true;
  } catch {
    return false;
  }
}

/*
 * Region
 */

// The query string parameter that sets the region, like "?region=global". The inline script in the default layout
// reads it, too.
const PARAM = "region";

// The class of the elements that hold a replaced term, with its US and GLOBAL text in data attributes.
const TERM_CLASS = "region-term";

const GLOBAL_TERMS = TERMS.map((mapping) => ({ term: mapping.US, value: mapping }));
const US_TERMS = TERMS.map((mapping) => ({ term: mapping.GLOBAL, value: mapping }));

const REGION_LABELS = { US: "United States", GLOBAL: "Global" };

// Whether to keep the region in the URL, because the browser doesn't save it.
let regionInUrl = false;

function urlRegion() {
  const value = new URLSearchParams(location.search).get(PARAM)?.toUpperCase();
  return value in REGION_LABELS ? value : null;
}

// Set the region in the URL, keeping its other parts.
function withRegion(href, region) {
  const url = new URL(href);
  if (region === "GLOBAL") {
    url.searchParams.set(PARAM, "global");
  } else {
    url.searchParams.delete(PARAM);
  }
  return url;
}

// The replacement, capitalized if the replaced text is capitalized where the term isn't, or starts a sentence.
function matchCase(replacement, replaced, term, before) {
  const capitalized = /^\p{Lu}/u.test(replaced) && (/^\p{Ll}/u.test(term) || /(^\s*|[.!?]\s+)$/.test(before));
  return capitalized ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
}

// Replace the US terms within the container with the GLOBAL terms.
function replaceTerms(container) {
  forEachTextNode(container, ["no-region-replace", TERM_CLASS], (node) => {
    const text = node.textContent;
    const matches = findTerms(text, GLOBAL_TERMS);
    if (matches.length === 0) {
      return;
    }
    const fragment = document.createDocumentFragment();
    let before = "";
    let lastIndex = 0;
    for (const { index, length, value } of matches) {
      const replaced = text.substring(index, index + length);
      before += text.substring(lastIndex, index);
      const element = document.createElement("span");
      element.className = TERM_CLASS;
      element.dataset.us = replaced;
      element.dataset.global = matchCase(value.GLOBAL, replaced, value.US, before);
      element.textContent = element.dataset.global;
      fragment.append(text.substring(lastIndex, index), element);
      before += element.dataset.global;
      lastIndex = index + length;
    }
    fragment.append(text.substring(lastIndex));
    node.replaceWith(fragment);
  });
}

// Replace the US terms in the page with the GLOBAL terms, or restore them.
function showRegion(region) {
  root.dataset.region = region;
  for (const button of document.querySelectorAll("button[data-region]")) {
    button.setAttribute("aria-pressed", button.dataset.region === region);
  }
  for (const button of document.querySelectorAll("[data-region-toggle]")) {
    button.setAttribute("aria-label", `Region: ${REGION_LABELS[region]}`);
  }

  for (const element of document.querySelectorAll(`.${TERM_CLASS}`)) {
    element.textContent = region === "GLOBAL" ? element.dataset.global : element.dataset.us;
  }
  if (region === "GLOBAL") {
    replaceTerms(document.body);
  }

  // Share the page in the reader's region.
  for (const link of document.querySelectorAll("a[data-share]")) {
    const share = new URL(link.href);
    share.searchParams.set(link.dataset.share, withRegion(share.searchParams.get(link.dataset.share), region));
    link.href = share;
  }
  root.classList.remove("region-pending");
}

function setRegion(region) {
  showRegion(region);
  if (!writeStorage(() => localStorage, "region", region)) {
    regionInUrl = true;
  }
  if (regionInUrl || urlRegion()) {
    const url = withRegion(location.href, region);
    if (url.href !== location.href) {
      history.replaceState(null, "", url);
    }
  }
}

for (const button of document.querySelectorAll("button[data-region]")) {
  button.addEventListener("click", () => {
    setRegion(button.dataset.region);
    button.closest("[popover]")?.hidePopover();
  });
}

// Keep the region in the URL of the next page, if the browser doesn't save it.
document.addEventListener("click", (event) => {
  const link = event.target.closest("a[href]");
  if (regionInUrl && link && link.origin === location.origin && !link.pathname.startsWith("/pdfs/")) {
    link.href = withRegion(link.href, root.dataset.region);
  }
});

const linkedRegion = urlRegion();
if (linkedRegion) {
  setRegion(linkedRegion);
} else {
  const savedRegion = readStorage(() => localStorage, "region");
  showRegion(savedRegion in REGION_LABELS ? savedRegion : "US");
}

/*
 * Header
 */

const header = document.querySelector("[data-header]");
const searchBoxes = [...header.querySelectorAll("[data-search-box]")];

function closeMenu() {
  header.dataset.menu = "closed";
}

// Pagefind's index is built after Jekyll, and loaded on the first search.
let pagefind;
// The latest search's number, to ignore earlier searches' results.
let searchNumber = 0;

// The query with its GLOBAL terms replaced with the US terms, since the index has the pages' US text.
function usQuery(query) {
  if (root.dataset.region !== "GLOBAL") {
    return query;
  }
  let replaced = "";
  let lastIndex = 0;
  for (const { index, length, value } of findTerms(query, US_TERMS)) {
    replaced += query.substring(lastIndex, index) + value.US;
    lastIndex = index + length;
  }
  return replaced + query.substring(lastIndex);
}

// Show the pages that match the query, with an excerpt, in each search box.
async function search(value) {
  const number = ++searchNumber;
  const query = value.trim();
  let results = [];
  if (query) {
    pagefind ||= import("/pagefind/pagefind.js");
    const response = await (await pagefind).search(usQuery(query));
    results = await Promise.all((response?.results || []).slice(0, 10).map((result) => result.data()));
  }
  if (number !== searchNumber) {
    return;
  }
  for (const box of searchBoxes) {
    box.querySelector("[data-search-input]").value = value;
    box.querySelector("[data-search-results]").hidden = !query;
    const list = box.querySelector("[data-search-list]");
    const template = box.querySelector("[data-search-template]").content;
    list.replaceChildren(
      ...results.map((result) => {
        const item = template.cloneNode(true);
        const link = item.querySelector("a");
        // Pagefind's URLs are the built files'.
        link.href = `${result.url.replace(/\.html$/, "")}#content`;
        link.addEventListener("click", () => {
          closeSearch();
          closeMenu();
        });
        item.querySelector("[data-search-title]").textContent = result.meta.title;
        item.querySelector("[data-search-section]").textContent = result.meta.section;
        // Pagefind escapes the text, and marks the matches.
        item.querySelector("[data-search-excerpt]").innerHTML = result.excerpt;
        return item;
      }),
    );
    if (root.dataset.region === "GLOBAL") {
      replaceTerms(list);
    }
    list.hidden = results.length === 0;
    box.querySelector("[data-search-empty]").hidden = !query || results.length > 0;
  }
}

function openSearch() {
  header.dataset.search = "open";
  search("");
  // Focus the visible input during the click, since iOS opens the keyboard only then. The desktop input is visible
  // once its box has started to open.
  const focus = () => {
    const input = [...header.querySelectorAll("[data-search-input]")].find((element) => element.checkVisibility());
    input?.focus();
    return input && document.activeElement === input;
  };
  if (!focus()) {
    setTimeout(focus, 150);
  }
}

function closeSearch() {
  header.dataset.search = "closed";
  search("");
}

for (const input of header.querySelectorAll("[data-search-input]")) {
  input.addEventListener("input", () => search(input.value));
}
for (const button of header.querySelectorAll("[data-search-open]")) {
  button.addEventListener("click", openSearch);
}
for (const element of header.querySelectorAll("[data-search-close]")) {
  element.addEventListener("click", closeSearch);
}
addEventListener("keydown", (event) => {
  if (event.key === "Escape" && header.dataset.search === "open") {
    closeSearch();
  }
});

for (const button of header.querySelectorAll("[data-menu-open]")) {
  button.addEventListener("click", () => {
    header.dataset.menu = "open";
  });
}
for (const element of header.querySelectorAll("[data-menu-close]")) {
  element.addEventListener("click", closeMenu);
}

/*
 * Chapter
 */

// The chapter layout's inline script opens the sidebar on desktop and closes it on mobile.
for (const button of document.querySelectorAll("[data-sidebar-toggle]")) {
  button.addEventListener("click", () => {
    root.dataset.sidebar = root.dataset.sidebar === "open" ? "closed" : "open";
  });
}
mobile.addEventListener("change", () => {
  if (root.dataset.sidebar) {
    root.dataset.sidebar = mobile.matches ? "closed" : "open";
  }
});

// Keep the table of contents' scroll position between chapters, and show the current chapter.
const toc = document.querySelector("[data-toc]");
if (toc) {
  const current = toc.querySelector("[data-current]");
  const tocRect = toc.getBoundingClientRect();
  const currentRect = current?.getBoundingClientRect();
  if (!currentRect || currentRect.top < tocRect.top || currentRect.bottom > tocRect.bottom) {
    const saved = readStorage(() => sessionStorage, "toc-scroll-position");
    if (saved) {
      toc.scrollTop = Number.parseInt(saved, 10);
    }
    current?.scrollIntoView({ behavior: "smooth", block: "center" });
  }
  toc.addEventListener("scroll", () => {
    writeStorage(() => sessionStorage, "toc-scroll-position", toc.scrollTop.toString());
  });
}

// Show a procurement pathway's items, or a text's full length.
for (const button of document.querySelectorAll("[data-pathways-row]")) {
  button.addEventListener("click", () => {
    const expanded = button.getAttribute("aria-expanded") !== "true";
    button.setAttribute("aria-expanded", expanded);
    document.getElementById(button.getAttribute("aria-controls")).hidden = !expanded;
  });
}
for (const button of document.querySelectorAll("[data-see-more]")) {
  button.addEventListener("click", () => {
    const full = button.previousElementSibling;
    const open = full.hidden;
    full.hidden = !open;
    full.previousElementSibling.hidden = open;
    button.textContent = open ? "See less" : "See more";
  });
}

/*
 * Carousel
 */

const carousel = document.querySelector("[data-carousel]");
if (carousel) {
  const sections = [...carousel.querySelectorAll("[data-section]")];
  const count = sections.length;

  // The carousel's padding (p-4), and the space to leave between an opened section and the carousel's edge.
  const PADDING = 16;
  // The narrowest that an expanded section gets on desktop, before the collapsed sections narrow.
  const MIN_EXPANDED_WIDTH = 280;
  // The first section is open initially.
  const INITIAL = 1;

  // On mobile, the clicked section is open. On desktop, the hovered section is open, or else the initial section.
  let clicked = INITIAL;
  let hovered = null;
  const expandedSection = () => (mobile.matches ? clicked : (hovered ?? INITIAL));

  // A section's width and left margin, in pixels. Sections overlap, except an expanded section on mobile.
  const sectionLayout = (isMobile, isExpanded, isFirst) => {
    const width = isMobile ? (isExpanded ? 320 : 100) : isExpanded ? 400 : 120;
    const marginLeft = isFirst ? 0 : isMobile ? (isExpanded ? 12 : -20) : isExpanded ? -20 : -40;
    return { width, marginLeft };
  };

  const render = () => {
    const isMobile = mobile.matches;
    const expanded = expandedSection();
    // On desktop, narrow the expanded section to fit the carousel, down to a minimum, then the collapsed sections.
    const margins = sections.reduce(
      (sum, section, index) =>
        sum + sectionLayout(false, Number(section.dataset.section) === expanded, index === 0).marginLeft,
      0,
    );
    const desktopWidths = {
      expanded: `clamp(${MIN_EXPANDED_WIDTH}px, calc(100% - ${(count - 1) * 120 + margins}px), 400px)`,
      collapsed: `min(120px, calc((100% - ${MIN_EXPANDED_WIDTH + margins}px) / ${count - 1}))`,
    };
    sections.forEach((section, index) => {
      const isExpanded = Number(section.dataset.section) === expanded;
      const { width, marginLeft } = sectionLayout(isMobile, isExpanded, index === 0);
      const cssWidth = isMobile ? `${width}px` : isExpanded ? desktopWidths.expanded : desktopWidths.collapsed;
      section.style.width = cssWidth;
      section.style.minWidth = cssWidth;
      section.style.marginLeft = `${marginLeft}px`;
      section.style.zIndex = isExpanded ? 10 : 5 - index;
      section.dataset.expanded = isExpanded;
    });
  };

  // On mobile, scroll the carousel to show all of an opening section, in step with its widening.
  const showSection = (number) => {
    const index = number - 1;
    const card = sections[index];
    let left = PADDING;
    for (let i = 0; i <= index; i++) {
      const layout = sectionLayout(true, i === index, i === 0);
      left += layout.marginLeft + (i < index ? layout.width : 0);
    }
    const startWidth = card.getBoundingClientRect().width;
    const endWidth = sectionLayout(true, true, index === 0).width;
    const right = left + endWidth;

    const from = carousel.scrollLeft;
    let to = from;
    if (right > from + carousel.clientWidth - PADDING) {
      to = right - carousel.clientWidth + PADDING;
    } else if (left < from + PADDING) {
      to = left - PADDING;
    }
    if (to === from || startWidth === endWidth) {
      return;
    }

    // Scroll by the fraction of the width transition that is complete, so both follow its duration and easing.
    const step = () => {
      if (clicked !== number) {
        return;
      }
      const width = card.getBoundingClientRect().width;
      const progress = Math.abs(endWidth - width) < 0.5 ? 1 : (width - startWidth) / (endWidth - startWidth);
      carousel.scrollLeft = from + (to - from) * progress;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };

  for (const section of sections) {
    const number = Number(section.dataset.section);
    // Hover is a shortcut for mouse users. Buttons open sections for everyone.
    const card = section.firstElementChild;
    card.addEventListener("mouseenter", () => {
      if (!mobile.matches) {
        hovered = number;
        render();
      }
    });
    card.addEventListener("mouseleave", () => {
      if (!mobile.matches) {
        hovered = null;
        render();
      }
    });
    section.querySelector("[data-section-open]").addEventListener("click", (event) => {
      if (mobile.matches) {
        clicked = number;
        // Measure the section before it widens.
        showSection(number);
      } else {
        hovered = number;
      }
      render();
      // A click from the keyboard has no mouse clicks (detail is 0). Its button is hidden, so move focus.
      if (event.detail === 0) {
        section.querySelector("a")?.focus();
      }
    });
  }

  render();
  mobile.addEventListener("change", render);
}

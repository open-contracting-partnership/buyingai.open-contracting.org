const SKIPPED_TAGS = new Set(["SCRIPT", "STYLE", "CODE", "PRE", "INPUT", "TEXTAREA"]);

// Call visit on each text node within root, except within skipped tags or elements with any of skippedClasses.
export function forEachTextNode(root, skippedClasses, visit) {
  const skipped = (element) =>
    element !== null &&
    (SKIPPED_TAGS.has(element.tagName) || skippedClasses.some((name) => element.classList.contains(name)));

  const walk = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      if (node.textContent && !skipped(node.parentElement)) {
        visit(node);
      }
    } else if (node.nodeType === Node.ELEMENT_NODE && !skipped(node)) {
      // Copy the children, since visit can replace them.
      for (const child of Array.from(node.childNodes)) {
        walk(child);
      }
    }
  };
  walk(root);
}

function escapeRegex(str) {
  return str.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

// Find the whole-word, case-insensitive matches of the terms ({term, value}) in the text, preferring longer terms, in
// order. Return each match's index, length and value.
// Use lookarounds, not \b, which fails at a term's punctuation, like "(RFI)" followed by a space.
export function findTerms(text, terms) {
  const matches = [];
  for (const { term, value } of [...terms].sort((a, b) => b.term.length - a.term.length)) {
    for (const match of text.matchAll(new RegExp(`(?<!\\w)${escapeRegex(term)}(?!\\w)`, "gi"))) {
      const end = match.index + match[0].length;
      if (!matches.some((m) => match.index < m.index + m.length && end > m.index)) {
        matches.push({ index: match.index, length: match[0].length, value });
      }
    }
  }
  return matches.sort((a, b) => a.index - b.index);
}

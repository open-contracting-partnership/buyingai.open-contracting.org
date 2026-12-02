"use client";

import { usePathname } from "next/navigation";
import type React from "react";
import { createContext, useContext, useEffect, useLayoutEffect, useRef, useState } from "react";
import termsData from "@/app/data/terms.json";
import { readStorage, writeStorage } from "@/lib/storage";
import { findTerms, forEachTextNode } from "@/lib/text-terms";

type Region = "US" | "GLOBAL";

// The US terms and their GLOBAL replacements, written as in the middle of a sentence.
const GLOBAL_TERMS = termsData.map((mapping) => ({ term: mapping.US, value: mapping }));

// The class of the elements that hold a replaced term, with its US and GLOBAL text in data attributes.
const TERM_CLASS = "region-term";

// The class that hides the pre-rendered content until the saved region's terms replace its US terms.
const PENDING_CLASS = "region-pending";

// The query string parameter that sets the region, like "?region=global".
const PARAM = "region";

// Add the class before the content is first painted, if the URL or the saved region is GLOBAL.
const PENDING_SCRIPT = `try{var r=(new URLSearchParams(location.search).get("${PARAM}")||"").toUpperCase();if(r!=="US"&&r!=="GLOBAL")r=localStorage.getItem("region");r==="GLOBAL"&&document.documentElement.classList.add("${PENDING_CLASS}")}catch(e){}`;

function isRegion(value: string | null | undefined): value is Region {
  return value === "US" || value === "GLOBAL";
}

function urlRegion(): Region | null {
  const value = new URLSearchParams(window.location.search).get(PARAM)?.toUpperCase();
  return isRegion(value) ? value : null;
}

// Set the region in the URL, keeping its other parts.
function setUrlRegion(region: Region) {
  const url = new URL(window.location.href);
  if (region === "GLOBAL") {
    url.searchParams.set(PARAM, "global");
  } else {
    url.searchParams.delete(PARAM);
  }
  if (url.href !== window.location.href) {
    window.history.replaceState(null, "", url);
  }
}

interface RegionContextType {
  region: Region;
  setRegion: (region: Region) => void;
}

const RegionContext = createContext<RegionContextType | undefined>(undefined);

export function RegionProvider({ children }: { children: React.ReactNode }) {
  // Start with the region of the pre-rendered HTML, to hydrate without a mismatch.
  const [region, setRegionState] = useState<Region>("US");
  // Whether to keep the region in the URL, because the browser doesn't save it.
  const inUrl = useRef(false);
  const pathname = usePathname();

  const setRegion = (newRegion: Region) => {
    setRegionState(newRegion);
    if (!writeStorage(() => localStorage, "region", newRegion)) {
      inUrl.current = true;
    }
    if (inUrl.current || urlRegion()) {
      setUrlRegion(newRegion);
    }
  };

  // Set the URL's region, or restore the saved region, after hydration, before painting.
  // biome-ignore lint/correctness/useExhaustiveDependencies: Run once.
  useLayoutEffect(() => {
    const linkedRegion = urlRegion();
    if (linkedRegion) {
      setRegion(linkedRegion);
      return;
    }
    const savedRegion = readStorage(() => localStorage, "region");
    if (isRegion(savedRegion)) {
      setRegionState(savedRegion);
    }
  }, []);

  // Keep the region in each new page's URL, once the router has updated it.
  // biome-ignore lint/correctness/useExhaustiveDependencies: The URL changes with the pathname.
  useEffect(() => {
    if (inUrl.current) {
      setUrlRegion(region);
    }
  }, [region, pathname]);

  return (
    <RegionContext.Provider value={{ region, setRegion }}>
      {/* biome-ignore lint/security/noDangerouslySetInnerHtml: The script is a constant. */}
      <script dangerouslySetInnerHTML={{ __html: PENDING_SCRIPT }} />
      <AutoRegionWrapper>{children}</AutoRegionWrapper>
    </RegionContext.Provider>
  );
}

export function useRegion() {
  const context = useContext(RegionContext);
  if (!context) {
    throw new Error("useRegion must be used within RegionProvider");
  }
  return context;
}

// The replacement, capitalized if the replaced text is capitalized where the term isn't, or starts a sentence.
function matchCase(replacement: string, replaced: string, term: string, before: string): string {
  const capitalized = /^\p{Lu}/u.test(replaced) && (/^\p{Ll}/u.test(term) || /(^\s*|[.!?]\s+)$/.test(before));
  return capitalized ? replacement.charAt(0).toUpperCase() + replacement.slice(1) : replacement;
}

// Replace the US terms in the content with the GLOBAL terms, or restore them, when the region or page changes.
function AutoRegionWrapper({ children }: { children: React.ReactNode }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const { region } = useRegion();
  const pathname = usePathname();

  // biome-ignore lint/correctness/useExhaustiveDependencies: The content changes with the pathname.
  useLayoutEffect(() => {
    const container = containerRef.current;
    if (!container) {
      return;
    }
    for (const element of container.querySelectorAll<HTMLElement>(`.${TERM_CLASS}`)) {
      element.textContent = (region === "GLOBAL" ? element.dataset.global : element.dataset.us) ?? "";
    }
    if (region === "US") {
      return;
    }
    forEachTextNode(container, ["no-region-replace", "glossary-term", TERM_CLASS], (node) => {
      const text = node.textContent ?? "";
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
    document.documentElement.classList.remove(PENDING_CLASS);
  }, [region, pathname]);

  return (
    <div ref={containerRef} suppressHydrationWarning>
      {children}
    </div>
  );
}

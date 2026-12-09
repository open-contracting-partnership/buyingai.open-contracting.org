"use client";

import { ArrowUpRight, CircleArrowDownIcon } from "lucide-react";
import Link from "next/link";
import type React from "react";
import { useEffect, useRef, useState } from "react";
import { useIsMobile } from "@/hooks/useIsMobile";
import { formatSectionNumber, getSectionColor, type SectionsStructure } from "@/lib/sections-types";

interface BannerCarouselProps {
  structure: SectionsStructure;
}

// The carousel's padding (p-4), and the space to leave between an opened section and the carousel's edge.
const PADDING = 16;

// The narrowest that an expanded section gets on desktop, before the collapsed sections narrow.
const MIN_EXPANDED_WIDTH = 280;

// A section's width and left margin, in pixels. Sections overlap, except an expanded section on mobile.
function sectionLayout(isMobile: boolean, isExpanded: boolean, isFirst: boolean) {
  const width = isMobile ? (isExpanded ? 320 : 100) : isExpanded ? 400 : 120;
  const marginLeft = isFirst ? 0 : isMobile ? (isExpanded ? 12 : -20) : isExpanded ? -20 : -40;
  return { width, marginLeft };
}

export function BannerCarousel({ structure }: BannerCarouselProps) {
  const [hoveredSection, setHoveredSection] = useState<number | null>(null);
  const [clickedSection, setClickedSection] = useState<number | null>(null);
  const isMobile = useIsMobile();
  const containerRef = useRef<HTMLDivElement>(null);
  const focusSectionRef = useRef<number | null>(null);
  const clickedSectionRef = useRef<number | null>(null);

  // The first section is open initially.
  const initialSection = 1;

  // On mobile, the clicked section is open.
  useEffect(() => {
    if (isMobile) {
      setClickedSection((previous) => previous ?? initialSection);
    }
  }, [isMobile]);

  // On mobile, scroll the carousel to show all of an opening section, in step with its widening.
  const showSection = (sectionNumber: number) => {
    const container = containerRef.current;
    const index = structure.sections.findIndex((section) => section.number === sectionNumber);
    const card = container?.children[index];
    if (!container || !card) {
      return;
    }

    // Find the section's position once the sections have resized.
    let left = PADDING;
    for (let idx = 0; idx <= index; idx++) {
      const layout = sectionLayout(true, idx === index, idx === 0);
      left += layout.marginLeft + (idx < index ? layout.width : 0);
    }
    const startWidth = card.getBoundingClientRect().width;
    const endWidth = sectionLayout(true, true, index === 0).width;
    const right = left + endWidth;

    const from = container.scrollLeft;
    let to = from;
    if (right > from + container.clientWidth - PADDING) {
      to = right - container.clientWidth + PADDING;
    } else if (left < from + PADDING) {
      to = left - PADDING;
    }
    if (to === from || startWidth === endWidth) {
      return;
    }

    // Scroll by the fraction of the width transition that is complete, so both follow its duration and easing.
    const step = () => {
      if (!card.isConnected || clickedSectionRef.current !== sectionNumber) {
        return;
      }
      const width = card.getBoundingClientRect().width;
      const progress = Math.abs(endWidth - width) < 0.5 ? 1 : (width - startWidth) / (endWidth - startWidth);
      container.scrollLeft = from + (to - from) * progress;
      if (progress < 1) {
        requestAnimationFrame(step);
      }
    };
    requestAnimationFrame(step);
  };

  const openSection = (sectionNumber: number, event: React.MouseEvent) => {
    if (isMobile) {
      setClickedSection(sectionNumber);
      clickedSectionRef.current = sectionNumber;
      showSection(sectionNumber);
    } else {
      setHoveredSection(sectionNumber);
    }
    // A click from the keyboard has no mouse clicks (detail is 0).
    if (event.detail === 0) {
      focusSectionRef.current = sectionNumber;
    }
  };

  // Move focus into a section opened from the keyboard, since its button is replaced.
  useEffect(() => {
    const sectionNumber = focusSectionRef.current;
    if (sectionNumber !== null) {
      focusSectionRef.current = null;
      containerRef.current?.querySelector<HTMLAnchorElement>(`[data-section="${sectionNumber}"] a`)?.focus();
    }
  });

  // On mobile, the clicked section is open. On desktop, the hovered section is open, or else the initial section.
  const expandedSection = isMobile ? clickedSection : (hoveredSection ?? initialSection);

  // On desktop, narrow the expanded section to fit the carousel, down to a minimum, then the collapsed sections.
  const count = structure.sections.length;
  const margins = structure.sections.reduce(
    (sum, section, idx) => sum + sectionLayout(false, section.number === expandedSection, idx === 0).marginLeft,
    0,
  );
  const expandedWidth = sectionLayout(false, true, false).width;
  const collapsedWidth = sectionLayout(false, false, false).width;
  const desktopWidths = {
    expanded: `clamp(${MIN_EXPANDED_WIDTH}px, calc(100% - ${(count - 1) * collapsedWidth + margins}px), ${expandedWidth}px)`,
    collapsed: `min(${collapsedWidth}px, calc((100% - ${MIN_EXPANDED_WIDTH + margins}px) / ${count - 1}))`,
  };

  return (
    <div
      ref={containerRef}
      className={`flex-1 relative h-[500px] flex items-center overflow-x-auto overflow-y-hidden scrollbar-hide p-4`}
    >
      {structure.sections.map((section, idx) => {
        const color = getSectionColor(section.number);
        const shouldExpand = section.number === expandedSection;
        const { width, marginLeft } = sectionLayout(isMobile, shouldExpand, idx === 0);
        const cssWidth = isMobile ? `${width}px` : shouldExpand ? desktopWidths.expanded : desktopWidths.collapsed;

        const firstChapterSlug = section.chapters[0]?.slug;

        return (
          <div
            key={section.number}
            className="@container h-full transition-all duration-300 overflow-visible relative"
            style={{
              width: cssWidth,
              minWidth: cssWidth,
              marginLeft: `${marginLeft}px`,
              zIndex: shouldExpand ? 10 : 5 - idx,
            }}
          >
            {/* biome-ignore lint/a11y/noStaticElementInteractions: Hover is a shortcut for mouse users. Buttons open sections for everyone. */}
            <div
              className="h-full overflow-hidden relative rounded-tl-[8px] rounded-tr-[36px] rounded-bl-[36px] rounded-br-[8px]"
              style={{
                backgroundColor: color.bg,
                width: "100%",
                height: "100%",
                boxShadow: shouldExpand ? "0 4px 15px 0 #000" : "0 4px 10px 0 rgba(0, 0, 0, 0.50)",
              }}
              onMouseEnter={() => !isMobile && setHoveredSection(section.number)}
              onMouseLeave={() => !isMobile && setHoveredSection(null)}
            >
              {shouldExpand ? (
                // Expanded card with chapter list
                <div
                  data-section={section.number}
                  className={`${isMobile ? "px-6 py-5" : "p-8"} h-full flex flex-col justify-between`}
                >
                  <div>
                    <div className={`${isMobile ? "text-4xl" : "text-5xl"} font-bold text-black font-gteesti-display`}>
                      {formatSectionNumber(section.number)}
                    </div>
                    <h2
                      className={`my-2 ${isMobile ? "text-lg" : "text-2xl"} font-medium text-black font-gteesti-display`}
                    >
                      {section.title}
                    </h2>

                    {/* Chapter list - show fewer chapters on mobile */}
                    {section.chapters.length > 0 && (
                      <ul className={`border-t border-black/10 ${isMobile ? "mt-3" : ""}`}>
                        {section.chapters.map((ch, chIdx) => {
                          // Each chapter link goes to its own chapter
                          const linkHref = `/chapter/${ch.slug}#content`;

                          return (
                            <li key={ch.slug}>
                              <Link
                                href={linkHref}
                                scroll={false}
                                className={`flex items-center gap-2.5 border-b border-black/10 py-1.5 duration-300 hover:bg-black/5 ${
                                  isMobile ? "text-sm" : "text-base"
                                } text-black/80 hover:text-black transition-colors group`}
                              >
                                <span className={`font-mono ${isMobile ? "text-sm" : "text-base"}`}>{chIdx + 1}.</span>
                                <span className="flex-1">{ch.title}</span>
                                {!isMobile && (
                                  <ArrowUpRight className="size-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                                )}
                              </Link>
                            </li>
                          );
                        })}
                      </ul>
                    )}
                  </div>

                  {!isMobile && (
                    <Link
                      href={`/chapter/${firstChapterSlug}`}
                      scroll={false}
                      className="flex items-center justify-end gap-2 text-black mt-4 hover:gap-3 transition-all"
                    >
                      <span className="text-base font-medium">Read</span>
                      <CircleArrowDownIcon size={20} />
                    </Link>
                  )}
                </div>
              ) : (
                // Collapsed card. On desktop, a narrowed section leaves room for an expanded section's overlap on its right, to keep its number visible.
                <button
                  type="button"
                  aria-expanded={false}
                  aria-label={`Section ${section.number}: ${section.title}`}
                  onClick={(event) => openSection(section.number, event)}
                  className={`h-full w-full flex items-start justify-center cursor-pointer ${isMobile ? "pt-5 pl-5" : "pt-8 pl-10 pr-5 @[120px]:pl-8 @[120px]:pr-0"}`}
                >
                  <span className="text-3xl font-bold text-black/50 transition-colors">
                    {formatSectionNumber(section.number)}
                  </span>
                </button>
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}

"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";

// Everything on public pages that should ease in when scrolled to.
const TARGETS = [
  "main .reveal",
  "main .reveal-group > *",
  "main [data-photo]:not(.hero-photo)",
  "main h2",
  "main aside > *",
  "main .prose > *",
  "main .panel",
  "footer .reveal-group > *",
].join(",");

const STAGGER_MS = 110;
const MAX_STEPS = 5;

/**
 * Hides items below the first screen, then plays them in as they are reached.
 * The hiding is done here, so everything stays visible if JavaScript does not run.
 */
export function ScrollReveal() {
  const pathname = usePathname();

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const all = new Set(document.querySelectorAll<HTMLElement>(TARGETS));
    const insideAnother = (element: HTMLElement) => {
      for (let parent = element.parentElement; parent; parent = parent.parentElement) {
        if (all.has(parent)) return true;
      }
      return false;
    };
    const items = [...all].filter(
      (element) =>
        !element.closest("form") &&
        !insideAnother(element) &&
        element.getBoundingClientRect().top > innerHeight * 0.9,
    );

    const observer = new IntersectionObserver(
      (entries) => {
        // Items that arrive together play one after another.
        entries
          .filter((entry) => entry.isIntersecting)
          .forEach((entry, i) => {
            const element = entry.target as HTMLElement;
            element.style.animationDelay = `${Math.min(i, MAX_STEPS) * STAGGER_MS}ms`;
            element.dataset.reveal = "in";
            observer.unobserve(element);
          });
      },
      { rootMargin: "0px 0px -8% 0px" },
    );

    for (const item of items) {
      item.dataset.reveal = "wait";
      observer.observe(item);
    }

    return () => {
      observer.disconnect();
      for (const item of items) {
        delete item.dataset.reveal;
        item.style.animationDelay = "";
      }
    };
  }, [pathname]);

  return null;
}

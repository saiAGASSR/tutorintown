"use client";

import { useEffect, useRef, ViewTransition, type ReactNode } from "react";

interface MotionPageProps {
  className: string;
  children: ReactNode;
  admin?: boolean;
}

const revealTargets = ".card-interactive, .card-interactive-sm, h2, footer > .grid > div, [data-reveal]";

export function MotionPage({ className, children, admin = false }: MotionPageProps) {
  const page = useRef<HTMLDivElement>(null);
  const direction = admin
    ? { default: "workspace-in", return: "workspace-back" }
    : { default: "page-in", return: "page-back" };

  useEffect(() => {
    const root = page.current;
    if (!root || admin || !("IntersectionObserver" in window)) return;

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    // Focus can move on before the first intersection callback arrives.
    const visited = new WeakSet<Element>();
    function showFocusedCard(event: FocusEvent) {
      if (!(event.target instanceof Element)) return;
      const card = event.target.closest(revealTargets);
      if (!card) return;
      visited.add(card);
      card.classList.remove("is-revealed");
    }

    // Keep server-rendered content visible until it actually enters the viewport.
    const observer = new IntersectionObserver((entries) => {
      const stagger = new Map<Element, number>();
      for (const { target, isIntersecting, intersectionRatio } of entries) {
        if (!isIntersecting || !(target instanceof HTMLElement)) continue;
        if (target.matches(".lesson") && intersectionRatio < 0.45) continue;
        observer.unobserve(target);
        if (target.matches(".lesson")) {
          target.classList.add("is-playing");
        } else if (!reduced.matches && target.parentElement && !visited.has(target) && !target.matches(":focus-within")) {
          const index = stagger.get(target.parentElement) ?? 0;
          stagger.set(target.parentElement, index + 1);
          target.style.setProperty("--delay", Math.min(index, 3) * 40 + "ms");
          target.classList.add("is-revealed");
        }
      }
    }, { rootMargin: "0px 0px 72px", threshold: [0, 0.45] });

    for (const element of root.querySelectorAll(`.lesson, ${revealTargets}`)) {
      if (element.parentElement?.closest(".lesson, .card-interactive, form, [data-reveal]")) continue;
      if (element.matches(".lesson") || element.getBoundingClientRect().top >= window.innerHeight) {
        observer.observe(element);
      }
    }

    root.addEventListener("focusin", showFocusedCard);
    return () => {
      observer.disconnect();
      root.removeEventListener("focusin", showFocusedCard);
    };
  }, [admin]);

  return (
    <ViewTransition enter={direction} exit={direction} default="none">
      <div ref={page} className={className}>{children}</div>
    </ViewTransition>
  );
}

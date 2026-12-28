"use client";

import { useEffect, useRef } from "react";

export function useChatDestination() {
  const sectionRef = useRef<HTMLElement>(null);
  useEffect(() => {
    const section = sectionRef.current;
    const container = section?.parentElement;
    if (!section || !container) return;

    // Both a route change and the chat's same-page link can arrive before
    // earlier sections have replaced their loading placeholders.
    const releaseFocusTarget = () => section.removeAttribute("tabindex");
    let stopWaiting = () => {};
    const requestReveal = () => {
      stopWaiting();
      if (window.location.hash !== `#${section.id}`) return;
      const controller = new AbortController();
      const { signal } = controller;
      // Keep the target in view if images or fonts resize earlier content.
      // Once the reader moves on, never scroll or focus on their behalf.
      const layout = new ResizeObserver(() => {
        if (document.activeElement !== section || window.location.hash !== `#${section.id}`) {
          stopWaiting();
          return;
        }
        const { top, bottom } = section.getBoundingClientRect();
        if (top >= window.innerHeight || bottom <= 0) {
          section.scrollIntoView({ behavior: "instant", block: "start" });
        }
      });
      const reveal = () => {
        const pending = container.querySelector("[data-deferred-section]");
        if (pending && (pending.compareDocumentPosition(section) & Node.DOCUMENT_POSITION_FOLLOWING)) return;
        observer.disconnect();
        if (window.location.hash !== `#${section.id}`) return stopWaiting();
        // A reader may have reached a control before hydration or while loading.
        if (section.contains(document.activeElement)) return stopWaiting();
        // A permanent tabindex lets fragment history steal focus from the mobile menu.
        section.tabIndex = -1;
        section.addEventListener("blur", releaseFocusTarget, { once: true });
        section.focus({ preventScroll: true });
        if (document.activeElement !== section) releaseFocusTarget();
        section.scrollIntoView({ behavior: "instant", block: "start" });
        layout.observe(container);
        section.addEventListener("blur", stopWaiting, { signal, once: true });
      };
      const observer = new MutationObserver(reveal);
      stopWaiting = () => {
        layout.disconnect();
        observer.disconnect();
        controller.abort();
      };
      window.addEventListener("keydown", (event) => {
        if (event.repeat && event.key === "Enter") return;
        stopWaiting();
      }, { signal });
      for (const event of ["pointerdown", "wheel", "touchstart", "popstate"]) {
        window.addEventListener(event, stopWaiting, { signal, passive: true });
      }
      observer.observe(container, { childList: true });
      reveal();
    };

    section.addEventListener("chat:reveal", requestReveal);
    // Initial hydration must not take focus from a reader who already
    // reached a control. Explicit chat navigation still requests a reveal.
    if (!document.activeElement || document.activeElement === document.body) {
      requestReveal();
    }
    return () => {
      section.removeEventListener("chat:reveal", requestReveal);
      section.removeEventListener("blur", releaseFocusTarget);
      releaseFocusTarget();
      stopWaiting();
    };
  }, []);
  return sectionRef;
}

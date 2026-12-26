"use client";

import { type MouseEvent, useSyncExternalStore } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { ArrowUp } from "lucide-react";
import { Button } from "@/components/ui/button";

function subscribeToScroll(onScroll: () => void) {
  window.addEventListener("scroll", onScroll, { passive: true });
  return () => window.removeEventListener("scroll", onScroll);
}

function isPastScrollThreshold() {
  return window.scrollY > 500;
}

function getServerSnapshot() {
  return false;
}

export function BackToTop() {
  const isVisible = useSyncExternalStore(
    subscribeToScroll,
    isPastScrollThreshold,
    getServerSnapshot,
  );

  const scrollToTop = (event: MouseEvent<HTMLButtonElement>) => {
    // Click count also varies for assistive activation. Only skip focus for a known pointer.
    const click = event.nativeEvent;
    if (!("pointerType" in click && click.pointerType)) {
      document.getElementById("skip-to-content")?.focus({ preventScroll: true });
    }
    window.scrollTo({
      top: 0,
      behavior: "auto",
    });
  };

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, scale: 0.8, y: 20 }}
          animate={{ opacity: 1, scale: 1, y: 0 }}
          exit={{ opacity: 0, scale: 0.8, y: 20 }}
          className="fixed bottom-20 right-4 z-50 will-change-transform sm:bottom-8 sm:right-8"
        >
          <Button
            onClick={scrollToTop}
            size="icon"
            className="h-10 w-10 rounded-full shadow-lg transition-all hover:scale-110 hover:shadow-xl sm:h-12 sm:w-12"
            aria-label="Back to top"
          >
            <ArrowUp className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

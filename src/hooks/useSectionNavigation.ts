import { useEffect, useLayoutEffect, useState, useRef, type WheelEvent } from "react";
import { useMatches, useNavigate } from "@tanstack/react-router";
import { useSwipeable } from "react-swipeable";

const step = (delta: number) => (current: number) =>
  Math.max(1, Math.min(4, current + delta));

export function useSectionNavigation() {
  const navigate = useNavigate();
  const pendingHome = useRef<number | null>(null);
  const scroll = useRef<AbortController | null>(null);
  const path = useMatches({ select: (matches) => matches[matches.length - 1].pathname });
  const detail = path === "/projects" ? 2 : path === "/aboutme" ? 3 : null;
  const [selected, setPhase] = useState<number>(detail ?? 1);
  const [menuOpen, setMenuOpen] = useState(false);
  useLayoutEffect(() => {
    if (detail) {
      pendingHome.current = null;
      setPhase(detail);
    }
    window.scrollTo(0, 0);
    return () => scroll.current?.abort();
  }, [detail]);

  function returnToPortfolio(target: "preview" | "home") {
    scroll.current?.abort();
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function leave() {
      if (target === "home") {
        if (reduced) setPhase(1);
        else pendingHome.current = detail;
      }
      void navigate({ to: "/" });
    }
    if (window.scrollY < 1 || reduced) return leave();
    const controller = new AbortController();
    scroll.current = controller;
    document.addEventListener(
      "scroll",
      () => {
        if (window.scrollY < 1) {
          controller.abort();
          leave();
        }
      },
      { signal: controller.signal },
    );
    document.addEventListener("scrollend", () => controller.abort(), {
      once: true,
      signal: controller.signal,
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function finishZoomOut(index: number) {
    if (pendingHome.current !== index) return;
    pendingHome.current = null;
    if (!detail && selected === index && !menuOpen) setPhase(1);
  }

  useEffect(() => {
    if (detail || menuOpen) return;
    function onKey(event: KeyboardEvent) {
      if (
        event.defaultPrevented ||
        event.ctrlKey ||
        event.altKey ||
        event.metaKey ||
        event.shiftKey ||
        document.querySelector("[data-portfolio-dialog]")
      )
        return;
      if (
        event.target instanceof HTMLElement &&
        (event.target.isContentEditable || event.target.closest("input,textarea,select"))
      )
        return;
      if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
      event.preventDefault();
      if (event.repeat) return;
      if (event.key === "Home") setPhase(1);
      else if (event.key === "End") setPhase(4);
      else setPhase(step(event.key === "ArrowDown" ? 1 : -1));
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [detail, menuOpen]);
  function move(delta: number) {
    if (!detail && !menuOpen && !document.querySelector("[data-portfolio-dialog]")) {
      setPhase(step(delta));
    }
  }
  function canScroll(target: EventTarget) {
    if (!(target instanceof Element)) return false;
    const container = target.closest(".overflow-y-auto");
    return !!container && container.scrollTop > 0;
  }
  const lastWheel = useRef(-Infinity);
  function wheel(event: WheelEvent) {
    if (
      detail ||
      menuOpen ||
      event.ctrlKey ||
      (event.deltaY < 0 && canScroll(event.target)) ||
      Math.abs(event.deltaY) <= Math.abs(event.deltaX)
    )
      return;
    const now = performance.now();
    const idle = now - lastWheel.current;
    lastWheel.current = now;
    if (idle > 180) move(Math.sign(event.deltaY));
  }
  const swipe = useSwipeable({
    delta: 35,
    trackTouch: !detail && !menuOpen,
    onSwipeStart: ({ dir }) => {
      if (dir === "Up") move(1);
      if (dir === "Down") move(-1);
    },
  });
  return {
    returnToPortfolio,
    finishZoomOut,
    phase: detail ?? selected,
    setPhase,
    page: detail !== null,
    menuOpen,
    setMenuOpen,
    swipe,
    wheel,
  };
}

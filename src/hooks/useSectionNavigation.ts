import { useLayoutEffect, useState, useRef, type WheelEvent } from "react";
import { useLocation } from "@tanstack/react-router";
import { useSwipeable } from "react-swipeable";

export function useSectionNavigation() {
  const path = useLocation({ select: (location) => location.pathname });
  const detail = path === "/projects" ? 2 : path === "/aboutme" ? 3 : null;
  const [selected, setPhase] = useState<number>(detail ?? 1);
  const [menuOpen, setMenuOpen] = useState(false);
  useLayoutEffect(() => {
    if (detail) setPhase(detail);
    window.scrollTo(0, 0);
  }, [detail]);

  function move(delta: number) {
    if (!detail && !menuOpen && !document.querySelector("[data-portfolio-dialog]")) {
      setPhase((current) => Math.max(1, Math.min(4, current + delta)));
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
    onSwipedDown: ({ event }) => !canScroll(event.target!) && move(-1),
    onSwipedUp: () => move(1),
  });
  return {
    phase: detail ?? selected,
    setPhase,
    page: detail !== null,
    menuOpen,
    setMenuOpen,
    swipe,
    wheel,
  };
}

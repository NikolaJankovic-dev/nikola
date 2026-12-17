import { useLayoutEffect, useState } from "react";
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
  const swipe = useSwipeable({ onSwipedDown: () => move(-1), onSwipedUp: () => move(1) });
  return {
    phase: detail ?? selected,
    setPhase,
    page: detail !== null,
    menuOpen,
    setMenuOpen,
    swipe,
    move,
  };
}

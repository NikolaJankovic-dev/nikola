import { useBlocker } from "@tanstack/react-router";
import { animate, useReducedMotion } from "motion/react";
import {
  createContext,
  useContext,
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";

export const ReturnCalendar = createContext<RefObject<Element | null> | null>(null);

export function useProjectReturn(onReturn?: () => void) {
  const calendar = useContext(ReturnCalendar);
  const reduced = useReducedMotion();
  const returning = useRef(false);
  const scroll = useRef<{ stop: () => void } | null>(null);
  useLayoutEffect(() => {
    return () => {
      scroll.current?.stop();
    };
  }, []);

  // Only wait for the scroll back to the hero. The camera handles the text exit.
  useBlocker({
    enableBeforeUnload: false,
    disabled: !!reduced,
    shouldBlockFn: async ({ next }) => {
      if (next.pathname !== "/projects") return false;
      if (returning.current) return true;
      returning.current = true;
      onReturn?.();
      const distance = window.scrollY;
      if (distance > 0) {
        const animation = animate(distance, 0, {
          duration: 0.68,
          ease: [0.45, 0, 0.2, 1],
          onUpdate: (y) => {
            window.scrollTo(0, y);
          },
        });
        scroll.current = animation;
        await animation;
      }
      // Keep the edited sessions and density in the outgoing frame.
      if (calendar)
        calendar.current = document
          .querySelector(".shaduler-stage > div")
          ?.cloneNode(true) as Element | null;
      return false;
    },
  });
  return returning;
}

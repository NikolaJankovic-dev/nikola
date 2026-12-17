import { useMotionValue, useTransform } from "motion/react";
import type { MouseEvent } from "react";

export function useCardMotion(distance: number, verticalScale = 1) {
  const x = useMotionValue(10);
  const y = useMotionValue(1);
  const opacity = useMotionValue(0.3);
  function onMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    x.set(window.innerWidth / 2 - event.pageX);
    y.set(
      (rect.top + window.scrollY + rect.height / 2 - event.pageY * verticalScale) /
        distance,
    );
    opacity.set(1);
  }
  function onMouseLeave() {
    x.set(0);
    y.set(0);
    opacity.set(0);
  }
  return {
    events: { onMouseMove, onMouseLeave },
    shadow: { x: useTransform(x, (v) => v / 25), y, opacity },
    card: { rotateY: useTransform(x, (v) => -v / 90) },
    device: { x: useTransform(x, (v) => -v / 50), y: useTransform(y, (v) => -v) },
  };
}

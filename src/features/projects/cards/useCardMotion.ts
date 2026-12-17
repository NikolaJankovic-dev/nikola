import { useState, type MouseEvent } from "react";

export function useCardMotion(distance: number, verticalScale = 1) {
  const [motion, setMotion] = useState({ cardX: 10, cardY: 1, opacity: 0.3 });
  function handleMouseMove(event: MouseEvent<HTMLDivElement>) {
    const rect = event.currentTarget.getBoundingClientRect();
    setMotion({
      cardX: window.innerWidth / 2 - event.pageX,
      cardY:
        (rect.top + window.scrollY + rect.height / 2 - event.pageY * verticalScale) /
        distance,
      opacity: 1,
    });
  }
  function handleMouseLeave() {
    setMotion({ cardX: 0, cardY: 0, opacity: 0 });
  }
  return { ...motion, handleMouseMove, handleMouseLeave };
}

import type { Transition } from "motion/react";

export const ease = [0.25, 0.1, 0.25, 1] as const;
export const sectionTransition = {
  type: "tween",
  duration: 1,
  ease,
} satisfies Transition;
export const menuTransition = {
  duration: 0.7,
  ease,
  times: [0, 0.5, 1],
} satisfies Transition;

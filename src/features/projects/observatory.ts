import { projects } from "./projectsData";
import { createContext } from "react";
import type { MotionValue } from "motion/react";

// Distances in dynamic viewport heights. Both sticky layers share the same timeline.
export const entryEnd = 140;
const step = 36;
export const stageHeight = 100 + entryEnd + (projects.length - 1) * step;
export function projectAt(distance: number, previous = 0) {
  let index = previous;
  const position = (distance - entryEnd) / step;
  while (index < projects.length - 1 && position >= index + 0.6) index++;
  while (index > 0 && position <= index - 0.6) index--;
  return index;
}
export const studyNames = ["autokonekt", "shaduler", "photofun"] as const;
export const studyPosition = (index: number) => entryEnd + step * index;
export const Observatory = createContext<{
  initialProject?: number;
  distance: MotionValue<number>;
} | null>(null);

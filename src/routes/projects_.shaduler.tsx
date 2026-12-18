import { createFileRoute, Link } from "@tanstack/react-router";
import {
  animate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useReducedMotion,
} from "motion/react";
import { useEffect, useRef, useState } from "react";
import { BsArrowUpRight } from "react-icons/bs";
import { ShadulerHero, title, copy, action } from "../features/projects/ShadulerHero";
import { useProjectReturn } from "../features/projects/useProjectReturn";
import { ScheduleStudio } from "../features/projects/ScheduleStudio";
import { Chapter } from "../features/projects/AutoHero";

export const Route = createFileRoute("/projects_/shaduler")({
  head: () => ({ meta: [{ title: "Shaduler — Nikola Jankovic" }] }),
  component: Playground,
});
function Playground() {
  const hero = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress: p } = useScroll({
    target: hero,
    offset: ["start start", "end start"],
  });
  const [ready, setReady] = useState(false);

  // Complete the transition even when a scroll gesture stops halfway.
  const unfold = useMotionValue(0);
  const [expanded, setExpanded] = useState(false);
  const returning = useProjectReturn(() => {
    setReady(false);
    setExpanded(false);
  });
  useMotionValueEvent(p, "change", (v) => {
    if (returning.current) return;
    if (v >= 0.28) setExpanded(true);
    else if (v < 0.12) {
      setReady(false);
      setExpanded(false);
    }
  });
  useEffect(() => {
    const transition = animate(unfold, expanded ? 1 : 0, {
      duration: reduced ? 0 : returning.current ? 0.62 : 0.85,
      ease: [0.35, 0, 0.2, 1],
      onComplete: () => setReady(expanded),
    });
    return () => transition.stop();
  }, [expanded, reduced, unfold, returning]);
  return (
    <main className="overflow-clip bg-[#050509] font-portfolio text-white">
      <ShadulerHero
        live={{
          hero,
          unfold,
          expanded,
          interactive: (expanded && ready) || !!reduced,
          reduced: !!reduced,
        }}
      />
      <div className="relative mx-auto w-[88%] max-w-[1320px]">
        <ScheduleStudio />
        <footer className="mt-20 border-0 border-t border-solid border-white/15 pt-14 pb-20">
          <Chapter number={4} label="In production" />
          <h2 className={title}>
            Built for the workshop<span className="text-solar">.</span>
          </h2>
          <p className={copy + " my-6!"}>
            Shaduler started with AutoKonekt. A workshop needs to know which bay is free,
            for how long and for which service. The app owns those rules. The calendar
            handles the layout and interactions.
          </p>
          <div className="flex flex-wrap gap-x-8 gap-y-4">
            <Link to="/projects/autokonekt" hash="scheduling" className={action}>
              See it in AutoKonekt <BsArrowUpRight />
            </Link>
            <a
              href="https://github.com/NikolaJankovic-dev/shaduler-docs"
              target="_blank"
              rel="noreferrer"
              className={action}
            >
              View on GitHub <BsArrowUpRight />
            </a>
          </div>
        </footer>
      </div>
    </main>
  );
}

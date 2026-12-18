import {
  Observatory,
  projectAt,
  stageHeight,
  entryEnd,
  studyNames,
  studyPosition,
} from "./observatory";
import { useContext, useState, useEffect, useRef } from "react";
import {
  motion,
  useReducedMotion,
  animate,
  useMotionValueEvent,
  useMotionValue,
  useTransform,
} from "motion/react";
import { projects } from "./projectsData";
import ProjectCard from "./cards/ProjectCard";

function useProjectEntrance(onFirstProject: boolean) {
  const first = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (!onFirstProject) return;
    let animation: ReturnType<typeof animate<number>> | undefined;
    let movingDown = false;
    let touchStart: number | undefined;
    function stop() {
      animation?.stop();
      animation = undefined;
    }
    function transition(down: boolean, event?: WheelEvent) {
      if (
        !first.current ||
        document.querySelector("dialog[open], [data-camera], [data-phase][inert]")
      )
        return;
      const start = window.scrollY;
      const entrance = start + first.current.getBoundingClientRect().top;
      const end = down ? entrance : 0;
      const remaining = down ? end - start : start;
      if (animation && movingDown !== down) stop();
      if (remaining <= 1) return;
      // Let large scroll jumps reach later projects directly.
      if (down && event && event.deltaY >= remaining && !animation) return;
      event?.preventDefault();
      if (animation) return;
      movingDown = down;
      if (reduced) {
        window.scrollTo(0, end);
        return;
      }
      animation = animate(start, end, {
        duration: 1.25 * Math.sqrt(Math.min(1, remaining / entrance)),
        ease: [0.36, 0, 0.22, 1],
        onUpdate: (top) => window.scrollTo(0, top),
        onComplete: () => {
          animation = undefined;
        },
      });
    }
    function wheel(event: WheelEvent) {
      if (event.ctrlKey || Math.abs(event.deltaX) >= Math.abs(event.deltaY)) return;
      const down = event.deltaY > 0;
      const distance = down
        ? window.scrollY
        : Math.max(0, first.current?.getBoundingClientRect().top ?? 0);
      if (animation || event.deltaMode !== 0 || distance + Math.abs(event.deltaY) >= 36)
        transition(down, event);
    }
    function touch(event: TouchEvent) {
      stop();
      touchStart = event.touches.length === 1 ? event.touches[0].clientY : undefined;
    }
    function release(event: TouchEvent) {
      if (touchStart !== undefined) {
        const delta = touchStart - event.changedTouches[0].clientY;
        if (Math.abs(delta) >= 36) transition(delta > 0);
      }
      touchStart = undefined;
    }
    window.addEventListener("wheel", wheel, { passive: false });
    window.addEventListener("touchstart", touch, { passive: true });
    window.addEventListener("touchend", release);
    window.addEventListener("pointerdown", stop);
    window.addEventListener("keydown", stop);
    return () => {
      stop();
      window.removeEventListener("wheel", wheel);
      window.removeEventListener("touchstart", touch);
      window.removeEventListener("touchend", release);
      window.removeEventListener("pointerdown", stop);
      window.removeEventListener("keydown", stop);
    };
  }, [reduced, onFirstProject]);
  return first;
}

export default function Projects() {
  const reduced = useReducedMotion();
  const { distance: travel, initialProject } = useContext(Observatory)!;
  const scrollYProgress = useTransform(travel, [0, entryEnd], [0, 1]);
  // A small dead band keeps touchpad inertia from reversing a completed step.
  const [target, setTarget] = useState(() => initialProject ?? projectAt(travel.get()));
  const progress = useMotionValue(target);
  useMotionValueEvent(travel, "change", (value) => {
    setTarget((previous) => projectAt(value, previous));
  });
  useEffect(() => {
    const transition = animate(progress, target, {
      duration: reduced ? 0 : 1.05 * Math.min(1, Math.abs(target - progress.get())),
      ease: [0.55, 0, 0.45, 1],
    });
    return () => transition.stop();
  }, [progress, target, reduced]);
  const [index, setIndex] = useState(() => Math.round(progress.get()));
  const first = useProjectEntrance(target === 0 && index === 0);
  useMotionValueEvent(progress, "change", (v) => setIndex(Math.round(v)));
  // Project the frame and console together around a point inside the window.
  const distance = useTransform(
    scrollYProgress,
    [0, 0.32, 0.55, 0.8, 0.94, 1],
    [0, 0, 0.35, 0.82, 0.98, 1],
  );
  const zoom = useTransform(distance, (t) => 1 / (0.14 + 0.86 * t));
  const display = useTransform(scrollYProgress, [0.85, 0.96, 1], [0, 0.94, 1]);
  const pointerEvents = useTransform(display, (v) => (v > 0.5 ? "auto" : "none"));
  const crossfade = useTransform(scrollYProgress, [0.68, 1], [0, 1]);
  const total = String(projects.length).padStart(2, "0");
  return (
    <main
      className="relative font-portfolio text-white"
      style={{ marginTop: -stageHeight + "dvh" }}
    >
      <h1 className="sr-only">Selected work</h1>
      <div style={{ height: stageHeight + "dvh" }} className="relative">
        {studyNames.map((id, index) => (
          <div
            key={id}
            ref={index === 0 ? first : undefined}
            id={id}
            className="absolute"
            style={{ top: studyPosition(index) + "dvh" }}
          />
        ))}
        <div className="sticky top-0 h-dvh overflow-clip">
          <motion.div
            data-observatory=""
            className="absolute inset-0 origin-[50%_18%] portrait:origin-[50%_10%]"
            style={reduced ? { opacity: crossfade } : { scale: zoom }}
            onFocusCapture={(event) => {
              if (event.target.matches(":focus-visible") && scrollYProgress.get() < 1)
                document.getElementById("autokonekt")?.scrollIntoView();
            }}
          >
            <img
              alt=""
              src="/scenes/observatory.webp"
              className="pointer-events-none absolute inset-x-0 top-0 h-full w-full portrait:top-[-8%] portrait:h-[72%]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-[10%] bg-linear-to-t from-black to-transparent portrait:h-[50%] portrait:via-black portrait:via-80%" />
            <motion.div
              className="relative h-full"
              style={{ opacity: display, pointerEvents }}
            >
              <ProjectCard
                project={projects[index]}
                index={index}
                total={total}
                progress={progress}
              />
            </motion.div>
          </motion.div>
        </div>
      </div>
    </main>
  );
}

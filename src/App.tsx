import { ReturnCalendar } from "./features/projects/useProjectReturn";
import { moveCamera } from "./features/projects/camera";
import {
  Observatory,
  stageHeight,
  entryEnd,
  studyNames,
} from "./features/projects/observatory";
import { Outlet, useMatches } from "@tanstack/react-router";
import { useLayoutEffect, useRef, useState } from "react";
import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useTransform,
} from "motion/react";
import { useSectionNavigation } from "./hooks/useSectionNavigation";
import Navbar from "./components/Layout/Navbar";
import SectionNav from "./components/Layout/SectionNav";
import Space, { useViewpoint } from "./features/home/Space";
import SectionPreview, { scenes } from "./features/home/SectionPreview";

export default function App() {
  const study = useMatches({
    select: (matches) =>
      studyNames.find((name) =>
        matches.some((match) => match.routeId === "/projects_/" + name),
      ),
  });
  const calendar = useRef<Element | null>(null);
  const fromStudy = useRef<Study>(null);
  useLayoutEffect(() => {
    // Keep the return pending across effect cleanup until the camera lands.
    if (study) fromStudy.current = study;
  }, [study]);
  return study ? (
    <ReturnCalendar.Provider value={calendar}>
      <Outlet />
    </ReturnCalendar.Provider>
  ) : (
    <Portfolio fromStudy={fromStudy} calendar={calendar} />
  );
}
type Study = (typeof studyNames)[number] | null;
function Portfolio({
  fromStudy,
  calendar,
}: {
  fromStudy: { current: Study };
  calendar: { current: Element | null };
}) {
  const {
    returnToPortfolio,
    finishZoomOut,
    phase,
    setPhase,
    page,
    menuOpen,
    setMenuOpen,
    swipe,
    wheel,
  } = useSectionNavigation();
  const [initialProject, setInitialProject] = useState(() =>
    fromStudy.current ? studyNames.indexOf(fromStudy.current) : undefined,
  );
  const view = useViewpoint();
  const position = useMotionValue(phase);
  const projects = page && phase === 2;
  const stage = useRef<HTMLDivElement>(null);
  const { scrollY } = useScroll();
  const viewportHeight = useMotionValue(1);
  useLayoutEffect(() => {
    const element = stage.current;
    if (!projects) fromStudy.current = null;
    if (!projects || !element) return;
    const resize = () => viewportHeight.set(element.clientHeight);
    resize();
    let cancel: (() => void) | undefined;
    const anchor = fromStudy.current;
    if (anchor) {
      document.getElementById(anchor)?.scrollIntoView();
      scrollY.set(window.scrollY);
      cancel = moveCamera(
        true,
        () => {
          fromStudy.current = null;
          calendar.current = null;
          setInitialProject(undefined);
        },
        calendar.current,
      );
      // Restore the console after the router resets scroll on history navigation.
      requestAnimationFrame(() => {
        if (!element.isConnected) return;
        document.getElementById(anchor)?.scrollIntoView();
        scrollY.set(window.scrollY);
      });
    }

    const observer = new ResizeObserver(resize);
    observer.observe(element);
    return () => {
      cancel?.();
      observer.disconnect();
    };
  }, [projects, viewportHeight, fromStudy, scrollY, calendar]);
  const travel = useTransform(() => (scrollY.get() * 100) / viewportHeight.get());
  const scrollYProgress = useTransform(travel, [0, entryEnd], [0, 1]);
  const earthX = useTransform(travel, [150, stageHeight - 105], [0, -4]);
  const reduced = useReducedMotion();
  const reveal = useTransform(scrollYProgress, [0, 0.08, 0.76, 1], [0, 0, 1, 1]);
  const stationX = useTransform(
    reveal,
    (t) => 88 * t + 288 * Math.max(0, t - 0.5) ** 2 + "vw",
  );
  const reducedExit = useTransform(scrollYProgress, [0, 1], ["0dvh", "-140dvh"]);
  const stationY = useTransform(reveal, [0, 1], ["0dvh", "-44dvh"]);
  const stationScale = useTransform(reveal, [0, 1], [1, 0.58]);
  const titleOpacity = useTransform(reveal, [0, 0.22, 0.75], [1, 0.85, 0]);
  const y = useTransform(position, (value) => (1 - value) * 100 + "%");
  useLayoutEffect(() => {
    if (reduced || page) {
      position.jump(phase);
      return;
    }
    const travel = animate(position, phase, { duration: 1.45, ease: [0.45, 0, 0.23, 1] });
    return () => travel.stop();
  }, [phase, position, reduced, page]);
  return (
    <MotionConfig reducedMotion="user">
      <div
        style={projects ? { height: stageHeight + "dvh" } : undefined}
        onWheel={wheel}
        className={`relative font-portfolio text-white [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-solar ${projects ? "[&_section[inert]]:invisible" : "h-dvh bg-black"}`}
      >
        <Navbar
          returnToPortfolio={returnToPortfolio}
          page={page}
          phase={phase}
          setPhase={setPhase}
          open={menuOpen}
          setOpen={setMenuOpen}
        />
        <div
          data-cabin=""
          {...swipe}
          className="sticky top-0 h-dvh overflow-clip bg-black"
        >
          <div
            className="absolute inset-x-0 top-0 isolate h-dvh"
            ref={stage}
            data-phase={phase}
            inert={menuOpen}
          >
            <Space
              position={position}
              view={view}
              drift={projects && !reduced ? earthX : undefined}
              reveal={projects ? reveal : undefined}
            />
            <motion.div
              className="h-full"
              style={
                projects
                  ? {
                      y: reduced ? 0 : stationY,
                      scale: reduced ? 1 : stationScale,
                    }
                  : { y: 0, scale: 1 }
              }
            >
              <motion.div className="h-full" style={{ y }}>
                {scenes.map((scene, i) => (
                  <SectionPreview
                    key={scene.id}
                    view={view}
                    scene={scene}
                    position={position}
                    index={i + 1}
                    titleOpacity={
                      projects && scene.id === "projects" ? titleOpacity : undefined
                    }
                    stationExitY={
                      projects && reduced && scene.id === "projects"
                        ? reducedExit
                        : undefined
                    }
                    stationX={
                      projects && !reduced && scene.id === "projects"
                        ? stationX
                        : undefined
                    }
                    active={phase === i + 1}
                    onZoomOut={finishZoomOut}
                    expanded={page && phase === i + 1}
                  />
                ))}
              </motion.div>
            </motion.div>
            <SectionNav phase={phase} page={page} setPhase={setPhase} />
          </div>
        </div>
      </div>
      <Observatory.Provider value={{ distance: travel, initialProject }}>
        <Outlet />
      </Observatory.Provider>
    </MotionConfig>
  );
}

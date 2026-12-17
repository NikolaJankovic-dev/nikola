import { Outlet } from "@tanstack/react-router";
import { useLayoutEffect } from "react";
import {
  animate,
  motion,
  MotionConfig,
  useMotionValue,
  useReducedMotion,
  useTransform,
} from "motion/react";
import { useSectionNavigation } from "./hooks/useSectionNavigation";
import Navbar from "./components/Layout/Navbar";
import SectionNav from "./components/Layout/SectionNav";
import Space, { useViewpoint } from "./features/home/Space";
import SectionPreview, { scenes } from "./features/home/SectionPreview";

export default function App() {
  const { phase, setPhase, page, menuOpen, setMenuOpen, swipe, wheel } =
    useSectionNavigation();
  const view = useViewpoint();
  const position = useMotionValue(phase);
  const reduced = useReducedMotion();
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
        {...swipe}
        onWheel={wheel}
        className="relative h-dvh overflow-clip bg-black text-white"
      >
        <Navbar
          page={page}
          phase={phase}
          setPhase={setPhase}
          open={menuOpen}
          setOpen={setMenuOpen}
        />
        <div className="absolute inset-0 isolate" data-phase={phase} inert={menuOpen}>
          <Space position={position} view={view} />
          <motion.div className="h-full" style={{ y }}>
            {scenes.map((scene, i) => (
              <SectionPreview
                key={scene.id}
                view={view}
                scene={scene}
                position={position}
                index={i + 1}
                active={phase === i + 1}
                expanded={page && phase === i + 1}
              />
            ))}
          </motion.div>

          <SectionNav phase={phase} page={page} setPhase={setPhase} />
        </div>
      </div>
      <Outlet />
    </MotionConfig>
  );
}

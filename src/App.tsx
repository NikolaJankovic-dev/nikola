import { Outlet } from "@tanstack/react-router";
import { motion, MotionConfig } from "motion/react";
import { cn } from "./lib/cn";
import { sectionTransition } from "./lib/motion";
import { useSectionNavigation } from "./hooks/useSectionNavigation";
import Navbar from "./components/Layout/Navbar";
import SectionNav from "./components/Layout/SectionNav";
import Starfield from "./components/Layout/Starfield";
import Introduction from "./features/home/Introduction";
import SectionPreview from "./features/home/SectionPreview";
import Contact from "./features/contact/Contact";

export default function App() {
  const { phase, setPhase, page, menuOpen, setMenuOpen, swipe, move } =
    useSectionNavigation();
  return (
    <MotionConfig reducedMotion="user">
      <div
        {...swipe}
        onWheel={(event) => !event.ctrlKey && move(Math.sign(event.deltaY))}
        className={cn(
          "h-screen transition-colors duration-1000 ease-section",
          page ? "w-full bg-black scroll-smooth" : "w-screen overflow-hidden bg-space",
        )}
      >
        <Navbar page={page} setPhase={setPhase} open={menuOpen} setOpen={setMenuOpen} />
        <SectionNav page={page} phase={phase} setPhase={setPhase} />
        <Starfield page={page} />
        <div
          className="relative h-screen overflow-hidden"
          data-phase={phase}
          inert={menuOpen}
        >
          {/* Only the positioning mode changes on detail routes. Keep the images mounted. */}
          <motion.div
            initial={false}
            className={cn("top-0 w-full", page ? "absolute" : "fixed")}
            animate={{ y: `${(1 - phase) * 100}vh` }}
            transition={page ? { duration: 0 } : sectionTransition}
          >
            <div inert={phase !== 1}>
              <Introduction active={phase === 1} />
            </div>
            <div inert={phase !== 2}>
              <SectionPreview to="/projects" expanded={page && phase === 2} />
            </div>
            <div inert={phase !== 3}>
              <SectionPreview to="/aboutme" expanded={page && phase === 3} />
            </div>
            <div inert={phase !== 4}>
              <Contact />
            </div>
          </motion.div>
        </div>
        <Outlet />
      </div>
    </MotionConfig>
  );
}

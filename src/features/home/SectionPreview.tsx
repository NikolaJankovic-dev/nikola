import { Link } from "@tanstack/react-router";
import { motion } from "motion/react";
import { useSyncExternalStore } from "react";
import { sectionTransition } from "../../lib/motion";
import LightSaber from "./LightSaber/LightSaber";

function subscribe(onChange: () => void) {
  const query = window.matchMedia("(max-width: 950px)");
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}
const isCompact = () => window.matchMedia("(max-width: 950px)").matches;

const sections = {
  "/projects": { title: "Projects", image: "/projects.jpg", label: "Show me more" },
  "/aboutme": { title: "About me", image: "/about.jpg", label: "SHOW ME MORE" },
} as const;

type Props = { to: keyof typeof sections; expanded: boolean };

export default function SectionPreview({ to, expanded }: Props) {
  const { title, image, label } = sections[to];

  const compact = useSyncExternalStore(subscribe, isCompact, () => false);
  const preview = compact
    ? {
        top: "12vh",
        right: "50vw",
        width: "90vw",
        height: "40vh",
        x: "50%",
        opacity: 0.8,
      }
    : { top: "12vh", right: "8vw", width: "53vw", height: "76vh", x: "0%", opacity: 1 };
  const cover = {
    top: "0vh",
    right: "0vw",
    width: compact ? "100vw" : "61vw",
    height: compact ? "60vh" : "100vh",
    x: "0%",
    opacity: 1,
  };
  return (
    <section
      className="relative h-screen w-full overflow-hidden text-foreground"
      data-expanded={expanded}
    >
      <div className="absolute top-0 z-1 pt-[35vh] pl-gutter compact:w-full compact:pt-[60vh] compact:pl-0 compact:text-center">
        <h1 className="relative m-0 mb-[15px] font-display text-hero font-normal compact:text-hero-compact compact:text-shadow-outline">
          {title}
        </h1>
        <LightSaber />
        <Link
          to={to}
          className="mt-[30px] inline-block cursor-pointer no-underline"
          inert={expanded}
          aria-hidden={expanded}
        >
          <motion.span
            initial={false}
            animate={{ scale: expanded ? 0 : 1 }}
            transition={sectionTransition}
            className="inline-block box-border transform-3d rounded-cta bg-[ButtonFace] bg-[linear-gradient(180deg,var(--color-rose),var(--color-teal))] p-control text-center font-display text-cta text-white"
          >
            {label}
          </motion.span>
        </Link>
      </div>
      <motion.div
        data-preview={to}
        initial={false}
        animate={expanded ? cover : preview}
        transition={sectionTransition}
        className="absolute bg-cover bg-center bg-no-repeat compact:bg-right"
        style={{ backgroundImage: `url(${image})` }}
      />
    </section>
  );
}

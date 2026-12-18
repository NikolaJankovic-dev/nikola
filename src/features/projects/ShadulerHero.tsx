import { Link } from "@tanstack/react-router";
import { motion, useMotionValue, useTransform, type MotionValue } from "motion/react";
import { useState, type RefObject } from "react";
import { BsArrowUpRight, BsArrowLeft, BsArrowDown } from "react-icons/bs";
import { projects } from "./projectsData";
import Schedule from "./Schedule";
import { Chapter } from "./AutoHero";
import "./shaduler.css";
export const title =
  "m-0 text-[clamp(2.8rem,6vw,6rem)] font-medium leading-none tracking-[-.075em]";
export const copy =
  "m-0 max-w-[52ch] text-[clamp(1rem,1.35vw,1.35rem)] leading-relaxed text-[#bbb9cf]";
export const action =
  "inline-flex min-h-11 items-center gap-3 border-0 border-b border-solid border-solar bg-transparent p-0 font-portfolio text-base text-white no-underline hover:text-solar cursor-pointer";

type LiveHero = {
  hero: RefObject<HTMLDivElement | null>;
  unfold: MotionValue<number>;
  expanded: boolean;
  interactive: boolean;
  reduced: boolean;
};
export function ShadulerHero({ live }: { live?: LiveHero }) {
  const still = useMotionValue(0);
  const {
    expanded = false,
    interactive = false,
    reduced = false,
    unfold = still,
  } = live ?? {};
  const [compact, setCompact] = useState(false);
  const opacity = useTransform(unfold, [0, 0.54], [1, 0]);
  const heading = useTransform(unfold, [0.68, 1], [0, 1]);
  const transform = useTransform(unfold, (t) => {
    if (t >= 1) return "none";
    const k = 1 - t * t * (3 - 2 * t);
    return (
      "perspective(135vw) translate3d(" +
      k * 32 +
      "vw,calc(" +
      k * 36 +
      "svh - " +
      k * 50 +
      "%),0) rotateX(" +
      k * 48 +
      "deg) rotateZ(" +
      k * -30 +
      "deg) scale(" +
      (1 + 0.18 * k) +
      ")"
    );
  });
  const lift = useTransform(unfold, [0, 0.8, 1], [1, 0.18, 0]);
  const stageStyle = { transform, "--lift": lift };
  return (
    <div
      data-hero-overlay=""
      className={
        live ? "contents" : "absolute inset-0 overflow-hidden font-portfolio text-white"
      }
    >
      {!live && <div className="absolute inset-0 bg-[#050509]" />}
      <nav className="sticky top-0 z-50 h-0">
        <div className="flex items-center justify-between bg-linear-to-b from-black/95 via-black/70 to-transparent px-[6%] pt-3 pb-7 text-sm">
          <Link
            to="/projects"
            hash="shaduler"
            className="inline-flex min-h-11 items-center gap-2 text-white no-underline hover:text-solar"
          >
            <BsArrowLeft />
            Selected work
          </Link>
          <a
            href={projects[1].links[0].href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex min-h-11 items-center gap-2 text-white no-underline hover:text-solar"
          >
            Read the docs <BsArrowUpRight className="text-solar" />
          </a>
        </div>
      </nav>
      <div className="relative">
        <motion.div
          ref={live?.hero}
          style={{ opacity: reduced ? 1 : opacity }}
          className={
            (reduced ? "relative" : "absolute inset-x-0 top-0") +
            " z-20 flex h-svh items-center pointer-events-none"
          }
        >
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_78%_49%_at_8%_50%,#050509_18%,#050509da_45%,transparent_100%)]" />
          <div className="relative mx-auto w-[88%]">
            <Chapter number={2} label="React component" />
            <h1 className="origin-left m-0 -ml-[.06em] text-[min(15vw,22svh)] font-medium leading-none tracking-[-.09em]">
              Shaduler<span className="text-solar">.</span>
            </h1>
            <p className="origin-left my-6 max-w-[22ch] text-[clamp(1.12rem,2.3vw,2.8rem)] leading-tight tracking-[-.04em] text-[#dedcec]">
              A calendar you can take apart and build around your product.
            </p>
            <button
              type="button"
              tabIndex={expanded && !reduced ? -1 : 0}
              className={action + (expanded && !reduced ? "" : " pointer-events-auto")}
              onClick={() =>
                document
                  .getElementById("playground")
                  ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" })
              }
            >
              Try the calendar <BsArrowDown />
            </button>
          </div>
        </motion.div>
        {live && !reduced && <div id="playground" className="absolute top-[100svh]" />}
        <div
          id={live && reduced ? "playground" : undefined}
          className={
            (reduced ? "relative" : "sticky top-0") +
            " mx-auto w-[90%] max-w-[1340px] pt-20"
          }
        >
          <motion.div
            style={{ opacity: reduced ? 1 : heading }}
            className="mb-7 grid items-end gap-4 lg:grid-cols-2"
          >
            <div>
              <Chapter number={1} label="Playground" />
              <h2 className={title}>
                Make room<span className="text-solar">.</span>
              </h2>
            </div>
            <p className={copy}>
              Drag a session to move it. Pull its lower edge to resize it, or pick an
              empty slot to add one.
            </p>
          </motion.div>
          <motion.div
            inert={!interactive}
            style={reduced ? undefined : stageStyle}

            className="shaduler-stage relative"
          >
            <Schedule playground compact={compact} onCompactChange={setCompact} />
          </motion.div>
        </div>
        {!reduced && <div className="pointer-events-none h-svh" />}
      </div>
    </div>
  );
}

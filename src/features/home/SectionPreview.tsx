import { useDepth, type Viewpoint } from "./Space";
import { Link } from "@tanstack/react-router";
import { motion, type MotionValue, useTransform } from "motion/react";
import { BsArrowUpRight, BsArrowDown } from "react-icons/bs";
import { cn } from "../../lib/cn";
import { contactEmail } from "../../lib/contact";
import SocialLinks from "../../components/Layout/SocialLinks";

export const scenes = [
  {
    title: (
      <>
        Nikola
        <br />
        Jankovic
      </>
    ),
    id: "intro",
    image: "relay",
    depth: 86,
    imageClass:
      "saturate-[.28] left-[42%] top-[60%] w-[20%] portrait:left-[9%] portrait:top-[40%] portrait:w-[35%]",
    to: null,
  },
  {
    id: "projects",
    title: "Projects",
    image: "ring",
    depth: 66,
    imageClass:
      "saturate-[.7] right-[4%] top-[12%] h-[77%] w-[55%] object-contain portrait:top-[9%] portrait:h-[45%] portrait:w-[92%]",
    to: "/projects",
    label: "View projects",
  },
  {
    id: "about",
    title: "About me",
    image: "explorer",
    depth: 94,
    imageClass:
      "right-[4%] top-[20%] h-[calc(80%+64px)] w-[40%] object-contain object-bottom portrait:left-[18%] portrait:right-auto portrait:w-auto",
    to: "/aboutme",
    label: "More about me",
  },
  {
    id: "contact",
    title: "Contact",
    image: "antenna",
    depth: 52,
    imageClass:
      "right-0 bottom-[-3%] h-[82%] w-[47%] object-contain object-bottom brightness-125 mask-b-from-78% mask-b-to-99% portrait:bottom-[55%] portrait:right-[-9%] portrait:w-[67%] portrait:h-[32%]",
    to: null,
  },
] as const;

const glide = { duration: 1.05, ease: [0.45, 0, 0.16, 1] as const };
type Props = {
  view: Viewpoint;
  position: MotionValue<number>;
  index: number;
  scene: (typeof scenes)[number];
  active: boolean;
  stationX?: MotionValue<string>;
  stationExitY?: MotionValue<string>;
  titleOpacity?: MotionValue<number>;
  expanded: boolean;
  onZoomOut: (index: number) => void;
};

export default function SectionPreview({
  view,
  scene,
  active,
  stationX,
  stationExitY,
  titleOpacity,
  expanded,
  onZoomOut,
  position,
  index,
}: Props) {
  const about = scene.id === "about" && expanded;
  const contact = scene.id === "contact";
  const parallax = useDepth(view, scene.depth);
  // During the final pan the copy keeps scrolling, but both subjects stay on the ridge.
  const x = useTransform(position, [3, 4], contact ? ["78%", "0%"] : ["0%", "-135%"]);
  const shade = useTransform(position, [3, 4], contact ? [0, 1] : [1, 0]);
  const y = useTransform(position, (v) => {
    if (v >= 3 && (contact || scene.id === "about")) return (v - index) * 100 + "%";

    const delta = v - index;
    return (
      (Math.abs(delta) < 1 ? -scene.depth * 0.095 * Math.sin(Math.PI * delta) : 0) + "%"
    );
  });
  // Keep the clear area for fixed navigation aligned with the viewport.
  const maskPosition = useTransform(
    position,
    (value) => "center " + (value - index) * 100 + "dvh",
  );
  return (
    <section inert={!active} data-expanded={expanded} className="relative h-full">
      <motion.div
        style={{ y: stationExitY ?? y, x: stationX ?? 0 }}
        className={cn(
          "pointer-events-none absolute inset-0",
          scene.id === "about" && "overflow-clip mask-b-from-89% mask-b-to-100%",
        )}
      >
        <motion.picture
          style={{ x: contact || scene.id === "about" ? x : 0 }}
          data-preview={scene.to ?? undefined}
          initial={false}
          animate={{ scale: expanded ? (scene.id === "projects" ? 0.82 : 1.34) : 1 }}
          onAnimationComplete={() => {
            if (!expanded) onZoomOut(index);
          }}
          transition={glide}
          className="absolute inset-0 origin-[78%_48%] portrait:origin-[55%_42%]"
        >
          <motion.img
            style={parallax}
            src={`/scenes/${scene.image}.webp`}
            alt=""
            fetchPriority={active ? "high" : "low"}
            draggable={false}
            className={cn("absolute select-none", scene.imageClass)}
          />
        </motion.picture>
        {contact && (
          <motion.div
            style={{ opacity: shade }}
            className="absolute inset-0 bg-linear-to-r from-black/60 to-transparent to-55% portrait:bg-linear-to-t portrait:from-black portrait:via-black/65 portrait:to-transparent portrait:to-70%"
          />
        )}
        {scene.id === "about" && (
          <motion.div
            style={{ opacity: shade }}
            className="absolute inset-0 bg-linear-to-t from-black/90 to-transparent to-20% portrait:bg-[linear-gradient(0deg,#000c,transparent_25%),radial-gradient(ellipse_at_10%_65%,#000d,transparent_65%)]"
          />
        )}
      </motion.div>
      <motion.div
        style={{ maskPosition, opacity: titleOpacity ?? 1 }}
        className="absolute inset-0 z-10 mask-[linear-gradient(to_bottom,transparent_10%,black_14%,black_86%,transparent_90%)] mask-no-repeat"
      >
        {scene.id === "about" && (
          <motion.div
            initial={false}
            animate={{ opacity: about ? 1 : 0, y: about ? 0 : 16 }}
            transition={{ duration: 0.38, delay: about ? 0.32 : 0 }}
            aria-hidden={!about}
            className="pointer-events-none absolute top-1/2 left-[6%] -translate-y-1/2 portrait:top-[62%]"
          >
            <div className="mb-[2.5svh] flex items-center gap-3 text-xs font-semibold tracking-[.14em] uppercase before:h-px before:w-10 before:bg-solar">
              About me
            </div>
            <h1 className="m-0 text-[min(10.4vw,18svh)] leading-[.94] font-medium tracking-[-.08em] portrait:text-[min(18vw,12svh)]">
              Nikola
              <br />
              Jankovic<span className="text-solar">.</span>
            </h1>
            <p className="mt-[3svh] mb-0 text-[clamp(1rem,1.8vw,2rem)] tracking-tight">
              Frontend developer <span className="mx-2 text-solar">/</span> Belgrade
            </p>
          </motion.div>
        )}
        <motion.div
          initial={false}
          inert={about}
          animate={{
            opacity: about ? 0 : 1,
            y: expanded ? (scene.id === "projects" ? "6dvh" : "17dvh") : "0dvh",
            x: expanded ? "-1vw" : "0vw",
          }}
          transition={{
            duration: 0.6,
            delay: 0.24,
            ease: glide.ease,
            opacity: { duration: 0.24, delay: about ? 0 : 0.25 },
          }}
          className={cn(
            "absolute left-[6.5%] flex flex-col items-start gap-[3vh]",
            contact
              ? "top-1/2 -translate-y-1/2 portrait:top-[62%]"
              : "top-1/2 -translate-y-1/2 portrait:top-[63%]",
          )}
        >
          <motion.h1
            initial={false}
            animate={{ scale: expanded ? (scene.id === "projects" ? 0.88 : 0.72) : 1 }}
            transition={glide}
            className={cn(
              "m-0 origin-left text-[clamp(3rem,7.85vw,11rem)] leading-[.99] font-medium tracking-[-.072em] after:ml-[.07em] after:inline-block after:size-[.115em] after:bg-solar portrait:text-[14.5vw]",
              contact && "text-[min(7vw,10vh)]! portrait:text-[min(14vw,9vh)]!",
            )}
          >
            {scene.title}
          </motion.h1>
          {contact ? (
            <>
              <a
                href={"mailto:" + contactEmail}
                className="flex items-center gap-2 border-b border-solar pb-2 text-[clamp(.875rem,2vw,2.3rem)] tracking-tight text-white no-underline transition-colors hover:text-solar portrait:text-[4.6vw]"
              >
                {contactEmail} <BsArrowUpRight className="text-solar" />
              </a>
              <SocialLinks showEmail={false} />
            </>
          ) : (
            <div className="flex items-center gap-[1.4vw] text-[clamp(1.05rem,1.65vw,2.2rem)] font-medium tracking-[-.025em] before:h-[2px] before:w-[clamp(38px,4.5vw,100px)] before:bg-solar portrait:gap-4">
              {scene.to ? (
                expanded ? (
                  <span className="flex items-center gap-3 text-base">
                    <BsArrowDown />
                    Scroll to explore
                  </span>
                ) : (
                  <Link
                    to={scene.to}
                    className="group flex items-center gap-3 text-white no-underline transition-colors duration-300 hover:text-solar"
                  >
                    {scene.label}
                    <BsArrowUpRight className="size-[.78em] transition-transform duration-300 motion-safe:group-hover:translate-x-1 motion-safe:group-hover:-translate-y-1" />
                  </Link>
                )
              ) : (
                "Frontend Developer"
              )}
            </div>
          )}
        </motion.div>
      </motion.div>
    </section>
  );
}

import { useDepth, type Viewpoint } from "./Space";
import { Link } from "@tanstack/react-router";
import { motion, type MotionValue, useTransform } from "motion/react";
import { BsArrowUpRight, BsArrowDown } from "react-icons/bs";
import { cn } from "../../lib/cn";
import ContactForm from "../contact/ContactForm";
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
  expanded: boolean;
};

export default function SectionPreview({
  view,
  scene,
  active,
  expanded,
  position,
  index,
}: Props) {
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
        style={{ y }}
        className={cn(
          "pointer-events-none absolute inset-0",
          scene.id === "about" && "overflow-clip mask-b-from-89% mask-b-to-100%",
        )}
      >
        <motion.picture
          style={{ x: contact || scene.id === "about" ? x : 0 }}
          data-preview={scene.to ?? undefined}
          initial={false}
          animate={{ scale: expanded ? 1.34 : 1 }}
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
        style={{ maskPosition }}
        className="absolute inset-0 z-10 mask-[linear-gradient(to_bottom,transparent_10%,black_14%,black_86%,transparent_90%)] mask-no-repeat"
      >
        <motion.div
          initial={false}
          animate={{
            y: expanded ? "17dvh" : "0dvh",
            x: expanded ? "-1vw" : "0vw",
          }}
          transition={{ duration: 0.6, delay: 0.24, ease: glide.ease }}
          className={cn(
            "absolute left-[6.5%] flex flex-col items-start gap-[3vh] font-[Arial,sans-serif]",
            contact
              ? "inset-y-[14%] portrait:top-[34%] portrait:bottom-[11%] portrait:justify-start overscroll-contain w-[min(430px,40vw)] portrait:w-[86vw] justify-center overflow-y-auto [@media(max-height:600px)]:justify-start"
              : "top-1/2 -translate-y-1/2 portrait:top-[63%]",
          )}
        >
          <motion.h1
            initial={false}
            animate={{ scale: expanded ? 0.72 : 1 }}
            transition={glide}
            className={cn(
              "m-0 origin-left text-[clamp(3rem,8.4vw,11rem)] leading-[.92] font-normal tracking-[-.075em] after:ml-[.07em] after:inline-block after:size-[.115em] after:bg-solar portrait:text-[15vw]",
              contact && "text-[min(7vw,10vh)]! portrait:text-[min(14vw,9vh)]!",
            )}
          >
            {scene.title}
          </motion.h1>
          {contact ? (
            <>
              <ContactForm />
              <SocialLinks />
            </>
          ) : (
            <div className="flex items-center gap-[1.4vw] text-[clamp(1.05rem,1.85vw,2.2rem)] tracking-tight before:h-[2px] before:w-[clamp(38px,4.5vw,100px)] before:bg-solar portrait:gap-4">
              {scene.to ? (
                expanded ? (
                  <span className="flex items-center gap-3 text-base">
                    <BsArrowDown />
                    Scroll to explore
                  </span>
                ) : (
                  <Link
                    to={scene.to}
                    className="group flex items-center gap-3 text-white no-underline hover:text-solar"
                  >
                    {scene.label}
                    <BsArrowUpRight className="size-[.72em] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1" />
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

import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BsArrowsFullscreen } from "react-icons/bs";
import { shots } from "./AutoGallery";

type Props = { open: (index: number) => void };

export function Storefront({ open }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start 80%", "end 65%"],
  });
  const scale = useTransform(scrollYProgress, [0, 0.95], [1, 0.86]);
  const x = useTransform(scrollYProgress, [0, 0.95], ["0%", "-7%"]);
  const y = useTransform(scrollYProgress, [0.16, 1], ["28%", "0%"]);
  const desktop = reduced ? { scale: 0.86, x: "-7%" } : { x, scale };
  const mobile = reduced ? {} : { y };
  return (
    <div
      ref={ref}
      role="group"
      aria-label="Storefront on desktop and mobile web"
      className="relative mx-auto aspect-[1.22] w-full max-w-[700px]"
    >
      <div
        aria-hidden
        className="absolute -inset-[22%] bg-[radial-gradient(ellipse,#1e593e80,transparent_68%)] pointer-events-none"
      />
      {shots.slice(0, 2).map((shot, i) => (
        <motion.button
          key={shot.src}
          type="button"
          aria-label={"Enlarge " + shot.label}
          onClick={() => open(i)}
          style={i ? mobile : desktop}
          className={
            "group absolute cursor-pointer overflow-hidden rounded-xl border-0 bg-black p-0 shadow-2xl ring-1 ring-white/20 hover:ring-solar " +
            (i ? "right-0 bottom-0 w-[32%]" : "left-0 top-[6%] w-full")
          }
        >
          <img
            loading="lazy"
            src={"/work/" + shot.src}
            alt={shot.alt}
            className="block w-full"
          />
          <span
            className={
              "absolute grid size-9 place-items-center rounded-full bg-black/70 text-white group-hover:text-solar " +
              (i ? "bottom-2 right-2" : "bottom-3 left-3")
            }
          >
            <BsArrowsFullscreen />
          </span>
        </motion.button>
      ))}
      <div className="absolute bottom-0 left-0 text-sm text-white/60 phone:text-xs">
        Desktop & mobile web
      </div>
    </div>
  );
}

import { AutoHero } from "../AutoHero";
import { moveCamera } from "../camera";
import { useLayoutEffect, useRef, type MouseEvent } from "react";
import { Link, useRouter } from "@tanstack/react-router";
import { BsArrowUpRight, BsArrowsFullscreen } from "react-icons/bs";
import { motion, type MotionValue, useTransform } from "motion/react";
import { projects } from "../projectsData";
import ConsoleScreen from "./ConsoleScreen";

type Props = {
  progress: MotionValue<number>;
  index: number;
  total: string;
  onEnlarge: () => void;
};
export default function ConsolePreview({ progress, index, total, onEnlarge }: Props) {
  const router = useRouter();
  const cancel = useRef<(() => void) | undefined>(undefined);
  useLayoutEffect(() => () => cancel.current?.(), []);
  const destination = (
    ["/projects/autokonekt", "/projects/shaduler", "/projects/photofun"] as const
  )[index];
  function enter(e: MouseEvent<HTMLAnchorElement>) {
    if (e.ctrlKey || e.metaKey || e.shiftKey || e.altKey || e.button !== 0) return;
    e.preventDefault();
    if (cancel.current) return;
    cancel.current = moveCamera(false, () => {
      void router.navigate({ to: destination }).finally(() => {
        cancel.current?.();
        cancel.current = undefined;
      });
    });
  }
  const y = useTransform(progress, (t) => -200 * t + "%");
  const maskImage = useTransform(progress, (t) => {
    const edge = Math.min(1, Math.abs(t - Math.round(t)) * 8) * 14;
    return (
      "linear-gradient(transparent,black " +
      edge +
      "%,black " +
      (100 - edge) +
      "%, transparent)"
    );
  });
  const link =
    "mt-[3dvh] inline-flex items-center gap-3 border-0 border-b-2 border-solid border-solar pb-1 text-[clamp(.9rem,1.5vw,1.75rem)] font-semibold text-white no-underline hover:text-solar portrait:mt-4";
  const screenClass =
    "group relative block h-full min-h-0 w-full cursor-zoom-in rounded-xl border-0 bg-transparent p-0 landscape:-top-[4%] landscape:h-[105%] portrait:max-h-[56vw] portrait:self-start portrait:ring-1 portrait:ring-white/15";
  const screen = (
    <>
      <ConsoleScreen progress={progress} activeIndex={index} />
      <span className="absolute right-3 bottom-3 grid size-10 place-items-center rounded-full bg-black/75 text-white group-hover:text-solar">
        <BsArrowsFullscreen />
      </span>
    </>
  );
  return (
    <div className="absolute inset-x-[5%] top-[53%] bottom-[10%] grid grid-cols-[.9fr_1.1fr] items-center gap-[5vw] portrait:top-[30%] portrait:bottom-[3%] portrait:grid-cols-1 portrait:grid-rows-[auto_minmax(0,1fr)] portrait:gap-4">
      {index === 0 && (
        <div hidden inert data-hero-template="">
          <AutoHero />
        </div>
      )}
      <motion.div
        style={{ maskImage }}
        className="grid overflow-clip landscape:[transform:perspective(150vw)_rotateY(4deg)]"
      >
        {projects.map((project, i) => (
          <motion.div
            key={project.title}
            inert={i !== index}
            style={{ y, top: i * 200 + "%" }}
            className="relative col-start-1 row-start-1 flex flex-col items-start justify-center py-1"
          >
            <div>
              <div className="flex items-center gap-4 text-[clamp(.75rem,1.2vw,1.5rem)] font-semibold tracking-widest after:h-[2px] after:w-12 after:bg-solar">
                0{i + 1} / {total}
              </div>
              <h2
                data-long={project.title.length > 16}
                className="my-[2dvh] leading-none font-semibold tracking-[-.07em] text-[min(6.8vw,11dvh)] portrait:text-[12vw] data-[long=true]:text-[min(3.7vw,5.6dvh)] portrait:data-[long=true]:text-[8.5vw]"
              >
                {project.title}
                <span className="text-solar">.</span>
              </h2>
              <p className="m-0 text-[clamp(.85rem,1.35vw,1.8rem)] leading-snug tracking-tight text-white/85 portrait:text-base">
                {project.caption}
              </p>
              {i === 0 || i === 2 ? (
                <Link
                  to={i === 0 ? "/projects/autokonekt" : "/projects/photofun"}
                  preload="intent"
                  onClick={enter}
                  className={link}
                >
                  {i === 2 ? "Explore PhotoFun" : "Explore project"} <BsArrowUpRight />
                </Link>
              ) : i === 1 ? (
                <div className="flex gap-5">
                  <Link
                    to="/projects/shaduler"
                    preload="intent"
                    onClick={enter}
                    className={link}
                  >
                    Playground <BsArrowUpRight />
                  </Link>
                  <a
                    className={link}
                    href={project.links[0].href}
                    target="_blank"
                    rel="noopener noreferrer"
                  >
                    Read the docs <BsArrowUpRight />
                  </a>
                </div>
              ) : (
                <button
                  type="button"
                  className={link + " cursor-pointer bg-transparent px-0 font-portfolio"}
                  onClick={onEnlarge}
                  aria-haspopup="dialog"
                >
                  View project <BsArrowUpRight />
                </button>
              )}
            </div>
          </motion.div>
        ))}
      </motion.div>
      {index === 1 || index === 2 ? (
        <div className={screenClass} data-console-screen={index}>
          {screen}
          <Link
            aria-label={"Open " + projects[index].title}
            to={destination}
            preload="intent"
            onClick={enter}
            className="absolute inset-0 rounded-xl cursor-zoom-in"
          />
        </div>
      ) : index === 0 ? (
        <Link
          aria-label={"Open " + projects[index].title}
          to={destination}
          preload="intent"
          onClick={enter}
          className={screenClass}
          data-console-screen={index}
        >
          {screen}
        </Link>
      ) : (
        <button
          aria-label={"Enlarge " + projects[index].title}
          aria-haspopup="dialog"
          onClick={onEnlarge}
          className={screenClass}
        >
          {screen}
        </button>
      )}
    </div>
  );
}

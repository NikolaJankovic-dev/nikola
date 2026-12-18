import { PhotoFunHero } from "../PhotoFunHero";
import { useLayoutEffect, useRef } from "react";
import { ShadulerHero } from "../ShadulerHero";
import { projects } from "../projectsData";
import { motion, type MotionValue, useTransform } from "motion/react";
import { projection, reflection } from "../projection";
function HeroPreview({ index }: { index: number }) {
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const el = frame.current!;
    const viewport = el.firstElementChild as HTMLElement;
    function fit() {
      const width = document.documentElement.clientWidth,
        height = window.innerHeight;
      const scale = Math.max(el.clientWidth / width, el.clientHeight / height);
      viewport.style.width = width + "px";
      viewport.style.height = height + "px";
      const focus = index === 2 && height > width ? -15 : 0;
      viewport.style.transform = `translate(-50%, -50%) scale(${scale}) translateY(${focus}%)`;
    }
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(el);
    window.addEventListener("resize", fit);
    return () => {
      observer.disconnect();
      window.removeEventListener("resize", fit);
    };
  }, [index]);
  return (
    <div
      ref={frame}
      inert
      aria-hidden
      style={{ top: index * 100 + "%" }}
      className="relative size-full overflow-clip bg-black"
    >
      <div className="absolute top-1/2 left-1/2">
        {index === 1 ? <ShadulerHero /> : <PhotoFunHero />}
      </div>
    </div>
  );
}
export default function ConsoleScreen({
  progress,
  activeIndex,
}: {
  progress: MotionValue<number>;
  activeIndex: number;
}) {
  const y = useTransform(progress, (t) => -200 * t + "%");
  const glow = useTransform(
    progress,
    projects.map((_, i) => i),
    projects.map((project) => project.glow),
  );

  return (
    <>
      <motion.span
        aria-hidden
        style={{ backgroundColor: glow }}
        className="pointer-events-none absolute -inset-x-[8%] -inset-y-[26%] mask-[radial-gradient(ellipse_at_52%_79%,black,transparent_56%)] portrait:hidden"
      />
      <span className="relative block size-full [container-type:inline-size]">
        <span
          style={{ "--screen": projection(1) } as React.CSSProperties}
          className="relative block size-full origin-left overflow-clip rounded-xl bg-[#0a0e12] landscape:[transform:var(--screen)] landscape:ring-2 landscape:ring-[#524c44]"
        >
          <motion.span className="block size-full" style={{ y }}>
            {projects.map((project, i) =>
              i === 1 || i === 2 ? (
                activeIndex === i ? (
                  <HeroPreview index={i} key={project.title} />
                ) : (
                  <div key={project.title} className="size-full" />
                )
              ) : (
                <picture key={project.title} className="contents">
                  {i === 0 && (
                    <source
                      media="(orientation: portrait)"
                      srcSet="/work/auto-mobile.webp"
                    />
                  )}
                  <img
                    style={{ top: i * 100 + "%" }}
                    src={"/work/" + project.frames[project.initialFrame ?? 0].src}
                    alt=""
                    className="relative block size-full object-cover object-top"
                  />
                </picture>
              ),
            )}
          </motion.span>
          <span
            className="pointer-events-none absolute inset-0 portrait:hidden"
            style={{ background: reflection }}
          />
        </span>
      </span>
    </>
  );
}

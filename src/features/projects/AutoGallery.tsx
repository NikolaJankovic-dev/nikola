import { useLayoutEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BsArrowLeft, BsArrowRight, BsX } from "react-icons/bs";
import { projects } from "./projectsData";

export const shots = projects[0].frames;
const control =
  "grid size-11 cursor-pointer place-items-center rounded-full border border-solid border-white/20 bg-black/60 text-xl text-white hover:text-solar disabled:opacity-40";
export function AutoGallery({ start, close }: { start: number; close: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [current, setCurrent] = useState(start);
  const reduced = useReducedMotion();
  const shot = shots[current];
  function move(delta: number) {
    setCurrent((i) => (i + delta + shots.length) % shots.length);
  }
  useLayoutEffect(() => {
    const dialog = ref.current!;
    const root = document.documentElement;
    const previous = root.style.overflow;
    root.style.overflow = "hidden";
    dialog.showModal();
    return () => {
      dialog.close();
      root.style.overflow = previous;
    };
  }, []);
  return (
    <dialog
      ref={ref}
      aria-label="AutoKonekt gallery"
      onCancel={close}
      onClick={({ target, clientX, clientY }) => {
        if (!(target instanceof Element) || target.closest("button")) return;
        if (target instanceof HTMLImageElement && target.naturalWidth) {
          // object-contain leaves empty space inside the image element.
          const rect = target.getBoundingClientRect();
          const scale = Math.min(
            rect.width / target.naturalWidth,
            rect.height / target.naturalHeight,
          );
          if (
            Math.abs(clientX - rect.left - rect.width / 2) <=
              (target.naturalWidth * scale) / 2 &&
            Math.abs(clientY - rect.top - rect.height / 2) <=
              (target.naturalHeight * scale) / 2
          )
            return;
        }
        close();
      }}
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") move(1);
        if (e.key === "ArrowLeft") move(-1);
      }}
      className="fixed inset-0 m-auto h-dvh max-h-none w-full max-w-none overflow-hidden border-0 bg-[#040709] p-0 font-portfolio text-white backdrop:bg-black"
    >
      <div className="grid h-full grid-rows-[auto_minmax(0,1fr)_auto]">
        <div className="flex items-center justify-between px-[4%] py-3">
          <span className="text-lg font-semibold">
            AutoKonekt<span className="text-solar">.</span>
          </span>
          <button className={control} aria-label="Close" onClick={close}>
            <BsX />
          </button>
        </div>
        <div key={current} className="overflow-hidden">
          <motion.img
            initial={reduced ? false : { opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            src={"/work/" + shot.src}
            alt={shot.alt}
            className="block size-full object-contain"
          />
        </div>
        <div className="flex items-center justify-center gap-5 py-4">
          <button
            className={control}
            onClick={() => move(-1)}
            aria-label="Previous image"
          >
            <BsArrowLeft />
          </button>
          <span aria-live="polite" className="min-w-40 text-center text-sm">
            <span className="text-solar">0{current + 1}</span> / 0{shots.length} ·{" "}
            {shot.label}
          </span>
          <button className={control} onClick={() => move(1)} aria-label="Next image">
            <BsArrowRight />
          </button>
        </div>
      </div>
    </dialog>
  );
}

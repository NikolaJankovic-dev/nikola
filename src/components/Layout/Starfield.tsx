import { useEffect } from "react";
import { motion, useMotionValue, useTransform } from "motion/react";
import { sectionTransition } from "../../lib/motion";

export default function Starfield({ page }: { page: boolean }) {
  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const lightX = useTransform(x, (v) => 200 - v / 50);
  const lightY = useTransform(y, (v) => -v / 50);
  const starX = useTransform(x, (v) => `${v / 500}%`);
  const starY = useTransform(y, (v) => `${v / 500}%`);
  useEffect(() => {
    if (page) return;
    function move(event: MouseEvent) {
      x.set(event.clientX);
      y.set(event.clientY);
    }
    document.addEventListener("mousemove", move);
    return () => document.removeEventListener("mousemove", move);
  }, [x, y, page]);
  const fade = {
    initial: false,
    animate: { opacity: page ? 0 : 1 },
    transition: sectionTransition,
  } as const;
  return (
    <div
      aria-hidden
      className="absolute top-0 right-0 z-0 h-screen w-full overflow-hidden"
    >
      <motion.div
        {...fade}
        className="absolute top-0 -right-[10vw] z-1 h-screen w-screen transform-3d bg-[url('/lights.png')] bg-contain bg-center bg-no-repeat"
        style={{ x: lightX, y: lightY }}
      >
        <motion.div
          {...fade}
          className="absolute size-full bg-[url('/stars.png')] bg-cover"
          style={{ x: starX, y: starY }}
        />
      </motion.div>
    </div>
  );
}

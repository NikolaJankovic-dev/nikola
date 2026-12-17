import { useEffect, useRef } from "react";
import { motion, type MotionValue, useTransform } from "motion/react";

export default function Starfield({ position }: { position: MotionValue<number> }) {
  const drift = useTransform(position, (value) => (2.5 - value) * 5 + "%");
  const maskPosition = useTransform(position, [2, 3], ["0% 0%", "0% 48%"]);
  const canvas = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const ctx = canvas.current?.getContext("2d");
    if (!ctx) return;
    ctx.clearRect(0, 0, 1920, 1080);
    for (let i = 0; i < 850; i++) {
      ctx.fillStyle = `rgba(220,235,255,${Math.random() * 0.65})`;
      const size = 0.5 + Math.random() * 1.6;
      ctx.fillRect(Math.random() * 1920, Math.random() * 1080, size, size);
    }
  }, []);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute -inset-[12%] mask-[linear-gradient(black_43%,transparent_50%)] mask-size-[100%_200%] mask-no-repeat"
      style={{ y: drift, maskPosition }}
    >
      <motion.canvas ref={canvas} width={1920} height={1080} className="size-full" />
    </motion.div>
  );
}

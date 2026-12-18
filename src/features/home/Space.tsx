import {
  animate,
  motion,
  type MotionValue,
  useTransform,
  useMotionValue,
  useReducedMotion,
  useSpring,
} from "motion/react";
import { useEffect, useSyncExternalStore } from "react";
import Starfield from "../../components/Layout/Starfield";

const portraitQuery = "(orientation: portrait)";
function subscribeOrientation(update: () => void) {
  const query = window.matchMedia(portraitQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}
export function useViewpoint() {
  const mouseX = useMotionValue(0),
    mouseY = useMotionValue(0);
  const reduced = useReducedMotion();
  useEffect(() => {
    if (reduced) return;
    function move(e: PointerEvent) {
      if (e.pointerType !== "mouse") return;
      mouseX.set(e.clientX / window.innerWidth - 0.5);
      mouseY.set(e.clientY / window.innerHeight - 0.5);
    }
    function reset() {
      mouseX.set(0);
      mouseY.set(0);
    }
    window.addEventListener("pointermove", move);
    document.addEventListener("pointerleave", reset);
    return () => {
      window.removeEventListener("pointermove", move);
      document.removeEventListener("pointerleave", reset);
    };
  }, [mouseX, mouseY, reduced]);
  const spring = { stiffness: 80, damping: 21 };
  return { x: useSpring(mouseX, spring), y: useSpring(mouseY, spring) };
}
export type Viewpoint = ReturnType<typeof useViewpoint>;
export function useDepth(view: Viewpoint, depth: number) {
  return {
    x: useTransform(view.x, (v) => -v * depth),
    y: useTransform(view.y, (v) => -v * depth),
  };
}
export default function Space({
  position,
  view,
  reveal,
  drift,
}: {
  drift?: MotionValue<number>;
  reveal?: MotionValue<number>;
  position: MotionValue<number>;
  view: Viewpoint;
}) {
  const portrait = useSyncExternalStore(
    subscribeOrientation,
    () => window.matchMedia(portraitQuery).matches,
    () => false,
  );
  const horizonX = useTransform(
    () => -13 + (portrait ? 39 : 16) * (reveal?.get() ?? 0) + (drift?.get() ?? 0) + "vw",
  );
  const reduced = useReducedMotion();
  const pullback = useMotionValue(reveal ? 0.93 : 1);
  useEffect(() => {
    const transition = animate(pullback, reveal ? 0.93 : 1, {
      duration: reduced ? 0 : 1.05,
      ease: [0.45, 0, 0.16, 1],
    });
    return () => transition.stop();
  }, [pullback, reduced, reveal]);
  const horizonY = useTransform(() => {
    const t = reveal?.get() ?? 0;
    const radius = portrait ? "92vw" : "min(65vw, 112dvh)";
    return (
      "calc(" +
      (-24 - (portrait ? 13 : 23) * t) +
      "dvh + " +
      radius +
      " * " +
      0.48 * (portrait ? 2.23 : 3.93) * t +
      ")"
    );
  });
  const earthFilter = useTransform(() => {
    const t = reveal?.get() ?? 0;
    return `brightness(${1 + 0.2 * t}) saturate(${1 - 0.42 * t})`;
  });
  const atmosphere = useTransform(() => {
    const t = reveal?.get() ?? 0;
    const inner = 94 + 1.65 * t;
    const outer = 98 - 1.5 * t;
    return `radial-gradient(closest-side, transparent ${inner}%, #42dcffcf 96%, transparent ${outer}%)`;
  });
  const shade = useTransform(() => 0.43 - 0.39 * (reveal?.get() ?? 0));
  const stops = [1, 2, 3, 4];
  const x = useTransform(position, stops, [
    portrait ? "15vw" : "31vw",
    "-13vw",
    "-20vw",
    "-28vw",
  ]);
  const y = useTransform(position, stops, [
    portrait ? "4dvh" : "53dvh",
    "-24dvh",
    "-28dvh",
    portrait ? "-27dvh" : "-32dvh",
  ]);
  const scale = useTransform(position, stops, [portrait ? 1.68 : 2.28, 0.58, 0.33, 0.28]);
  const earthScale = useTransform(() => {
    const t = reveal?.get() ?? 0;
    return scale.get() * pullback.get() * (1 - t) + (portrait ? 2.23 : 3.93) * t;
  });
  const rotate = useTransform(position, [1, 4], [0, 32]);
  // Shade the surface without letting the star field show through it.
  const shadow = useTransform(position, stops, [0, 0.43, 0.1, 0.14]);
  const terrainY = useTransform(position, stops, [
    "144%",
    "72%",
    "0%",
    portrait ? "-20%" : "-3%",
  ]);
  const terrainX = useTransform(position, [3, 4], ["0%", "-9%"]);
  const terrainScale = useTransform(position, [3, 4], [1, 1.11]);
  const planet = useDepth(view, 18),
    ridge = useDepth(view, 36);
  return (
    <motion.div
      aria-hidden
      className="pointer-events-none absolute inset-0 overflow-clip bg-[radial-gradient(ellipse_at_75%_42%,#091624,black_66%)]"
    >
      <Starfield position={position} />
      <motion.div
        className="absolute top-[56%] left-[78%] size-[min(65vw,112dvh)] -translate-1/2 portrait:top-[45%] portrait:left-[61%] portrait:size-[92vw]"
        style={{
          x: reveal ? horizonX : x,
          y: reveal ? horizonY : y,
          scale: earthScale,
        }}
        data-earth=""
      >
        {/* NOAA/NESDIS/STAR GOES-18 GeoColor, 2026-12-17 01:00 UTC.
            Mask the full-disk frame so its caption stays outside the limb. */}
        <motion.div
          style={{ ...planet, rotate, filter: reveal ? earthFilter : "none" }}
          className="relative size-full mask-[radial-gradient(closest-side,black_96%,transparent_96.6%)]"
        >
          <img
            alt=""
            src="/scenes/pacific-1536.webp"
            srcSet="/scenes/pacific-1536.webp 1536w, /scenes/pacific-2880.webp 2880w, /scenes/pacific-4096.webp 4096w"
            sizes="(orientation: portrait) 155vw, min(149vw, 256vh)"
            fetchPriority="high"
            className="block size-full brightness-[.78] contrast-[1.04] grayscale-60"
          />
          <div className="absolute inset-0 bg-[#16446699] mix-blend-color" />
          <div className="absolute inset-0 bg-[linear-gradient(120deg,#00254133,#001126aa_30%,black_60%)]" />
          <motion.div
            style={{ backgroundImage: atmosphere }}
            className="absolute inset-0 mask-[linear-gradient(135deg,black_20%,transparent_62%)]"
          />
          <motion.div
            className="absolute inset-0 bg-black"
            style={{ opacity: reveal ? shade : shadow }}
          />
        </motion.div>
      </motion.div>
      <motion.div
        style={{ y: terrainY, x: terrainX, scale: terrainScale }}
        className="absolute inset-0 origin-left overflow-clip bg-black mask-[linear-gradient(transparent_32%,black_52%,black_88%,transparent)]"
      >
        <motion.img
          alt=""
          src="/scenes/ridge.webp"
          style={ridge}
          className="absolute top-0 right-[-3%] h-full w-[92%] object-cover mask-l-from-55% mask-l-to-95% portrait:w-[112%]"
        />
        <div className="absolute inset-0 bg-linear-to-t from-black to-transparent to-25%" />
      </motion.div>

      <div className="absolute inset-0 bg-linear-to-b from-black/75 via-transparent via-20% to-black/25" />
      <div className="absolute inset-0 bg-linear-to-r from-black/80 to-transparent to-60% portrait:bg-linear-to-t portrait:from-black/95 portrait:to-65%" />
    </motion.div>
  );
}

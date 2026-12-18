import { useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BsDownload, BsLayers } from "react-icons/bs";
import type Konva from "konva";
import { Chapter } from "./AutoHero";

export function PhotoLayers({ layer }: { layer: Konva.Layer | null }) {
  const stage = useRef<HTMLDivElement>(null);
  const photo = useRef<HTMLCanvasElement>(null);
  const caption = useRef<HTMLCanvasElement>(null);
  const trigger = useRef<HTMLDivElement>(null);
  const [visible, setVisible] = useState(false);
  const reduced = useReducedMotion();
  const [choice, setChoice] = useState<boolean | null>(null);
  const [hasText, setHasText] = useState(false);
  const [error, setError] = useState(false);
  const expanded = choice ?? (visible || !!reduced);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.intersectionRatio < 0.99) return;
        setVisible(true);
        observer.disconnect();
      },
      { threshold: 0.99 },
    );
    observer.observe(trigger.current!);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (!layer) return;
    // Snapshot individual nodes only while this illustration is near the viewport.
    function paint(node: Konva.Node | undefined, target: HTMLCanvasElement) {
      const ctx = target.getContext("2d")!;
      const { width, height } = target;
      ctx.clearRect(0, 0, width, height);
      if (node)
        ctx.drawImage(node.toCanvas({ x: 0, y: 0, width, height, pixelRatio: 1 }), 0, 0);
    }
    function draw() {
      const text = layer!.findOne("Text");
      setHasText(Boolean(text));
      paint(layer!.findOne("Image"), photo.current!);
      paint(text, caption.current!);
    }
    const observer = new IntersectionObserver(
      ([entry]) => {
        layer.off("draw.layers", draw);
        if (entry.isIntersecting) {
          draw();
          layer.on("draw.layers", draw);
        }
      },
      { rootMargin: "180px" },
    );
    observer.observe(stage.current!);
    return () => {
      observer.disconnect();
      layer.off("draw.layers", draw);
    };
  }, [layer]);

  async function download() {
    if (!layer) return;
    setError(false);
    try {
      const png = await layer.toBlob({ pixelRatio: 2, mimeType: "image/png" });
      if (!png) throw new Error();
      const link = document.createElement("a");
      link.download = "photofun-design.png";
      link.href = URL.createObjectURL(png);
      link.click();
      window.setTimeout(() => URL.revokeObjectURL(link.href), 30000);
    } catch {
      setError(true);
    }
  }

  const transition = {
    delay: choice === null && visible && !reduced ? 0.25 : 0,
    duration: reduced ? 0 : 0.88,
    ease: [0.22, 1, 0.36, 1] as const,
  };
  const sheet = (offset: number) => ({
    transform: expanded
      ? "translateY(" + offset + "%) rotateX(54deg) rotateZ(-22deg) scale(.92)"
      : "translateY(0%) rotateX(0deg) rotateZ(0deg) scale(1)",
  });
  const plane = "absolute inset-x-[10%] top-[20%] aspect-[8/5]";
  return (
    <section
      aria-label="Print preparation"
      className="mx-auto grid w-[88%] max-w-[1320px] items-center gap-8 pt-[12svh] pb-[16svh] lg:grid-cols-[1.1fr_1fr] lg:gap-[7%]"
    >
      <div className="lg:col-start-2 lg:row-start-1">
        <Chapter number={4} label="Under the hood" />
        <h2 className="m-0 text-[clamp(2.8rem,5.5vw,5.4rem)] leading-none font-medium tracking-[-.075em]">
          From pixels
          <br />
          to print<span className="text-solar">.</span>
        </h2>
        <div className="mt-7 max-w-[44ch] text-base leading-relaxed tracking-[-.015em] text-white/70 lg:text-xl">
          <p>
            I kept the photo and text separate in Konva. You can rotate one without moving
            the other, while Three.js wraps the combined design around the product.
          </p>
          <p>
            The editor calculates the PNG resolution from the physical print dimensions.
            Even on a small phone, you get the full-resolution export.
          </p>
        </div>
      </div>
      <div className="min-w-0 lg:col-start-1 lg:row-start-1">
        <div
          ref={stage}
          aria-hidden="true"
          className="pointer-events-none relative isolate mx-auto aspect-[1.2] max-w-[620px]"
        >
          {/* Keep the trigger fully reachable even when the artwork exceeds the viewport. */}
          <div ref={trigger} className="absolute inset-0 m-auto h-[90%] max-h-[80svh]" />
          <div className="absolute -inset-[32%] -z-10 bg-[radial-gradient(ellipse,#9a232958,transparent_68%)]" />
          <motion.div
            initial={false}
            animate={sheet(hasText ? 48 : 25)}
            transition={transition}
            className={plane + " bg-white shadow-[0_24px_60px_#0008]"}
          >
            <motion.div
              initial={false}
              animate={{ opacity: expanded ? 1 : 0 }}
              transition={transition}
              className="absolute inset-0 bg-[#28191d] bg-[radial-gradient(#ffffff40_1px,transparent_1px)] [background-size:14px_14px] ring-1 ring-white/40"
            >
              <div className="absolute inset-[5%] border border-dashed border-solar/80" />
            </motion.div>
          </motion.div>
          <motion.div
            initial={false}
            animate={sheet(hasText ? 0 : -25)}
            transition={transition}
            className={plane + " bg-white"}
          >
            <canvas ref={photo} width={960} height={600} className="block size-full" />
          </motion.div>
          <motion.div
            initial={false}
            animate={sheet(-48)}
            transition={transition}
            className={plane}
          >
            <motion.div
              initial={false}
              animate={{ opacity: expanded && hasText ? 1 : 0 }}
              transition={transition}
              className="absolute inset-0 bg-linear-to-br from-white/15 via-[#52151d]/35 to-white/10 ring-1 ring-white/45"
            />
            <canvas
              ref={caption}
              width={960}
              height={600}
              className="relative block size-full"
            />
          </motion.div>
        </div>
        <div className="mt-8 flex flex-wrap items-center justify-center gap-x-6 gap-y-1">
          <button
            type="button"
            disabled={!layer}
            onClick={() => setChoice(!expanded)}
            className="flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-portfolio text-sm text-white hover:text-solar"
          >
            <BsLayers className="text-solar" />
            {expanded ? "Combine layers" : "Separate layers"}
          </button>
          <button
            type="button"
            disabled={!layer}
            onClick={download}
            className="flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-portfolio text-sm text-white hover:text-solar"
          >
            <BsDownload className="text-solar" />
            Download PNG
          </button>
        </div>
        <p role="status" className="m-0 text-center text-xs text-white/55">
          {error
            ? "Could not export your design. Please try again."
            : "Sample export · 1920 × 1200 px"}
        </p>
      </div>
    </section>
  );
}

import { createFileRoute } from "@tanstack/react-router";
import { lazy, Suspense, useRef, useState } from "react";
import { useInView } from "motion/react";
import { PhotoFunHero, PhotoNav } from "../features/projects/PhotoFunHero";
import { Chapter } from "../features/projects/AutoHero";
import { useProjectReturn } from "../features/projects/useProjectReturn";

import type Konva from "konva";
import { PhotoLayers } from "../features/projects/PhotoLayers";
import { PhotoEcosystem } from "../features/projects/PhotoEcosystem";

const PhotoStudio = lazy(() => import("../features/projects/PhotoStudio"));
export const Route = createFileRoute("/projects_/photofun")({
  head: () => ({ meta: [{ title: "PhotoFun — Nikola Jankovic" }] }),
  component: PhotoFun,
});
function PhotoFun() {
  useProjectReturn();
  const [layer, setLayer] = useState<Konva.Layer | null>(null);
  const editor = useRef<HTMLElement>(null);
  const ready = useInView(editor, { once: true, margin: "0px 0px 160px 0px" });
  return (
    <main className="relative overflow-clip bg-black font-portfolio text-white">
      <div className="sticky top-0 z-50 h-0">
        <PhotoNav />
      </div>
      <div className="relative h-dvh">
        <PhotoFunHero live />
      </div>
      <section
        ref={editor}
        id="personal"
        aria-label="Photo editor"
        className="relative mx-auto min-h-[75svh] w-[88%] max-w-[1320px] pt-24 pb-32"
      >
        <Chapter number={2} label="Product designer" />
        <h2 className="mt-0 mb-10 text-[clamp(2.8rem,6vw,6rem)] leading-none font-medium tracking-[-.075em]">
          Make it personal<span className="text-solar">.</span>
        </h2>
        {ready && (
          <Suspense fallback={<p role="status">Loading editor…</p>}>
            <PhotoStudio layer={layer} setLayer={setLayer} />
          </Suspense>
        )}
      </section>
      <PhotoEcosystem layer={layer} />
      <PhotoLayers layer={layer} />
    </main>
  );
}

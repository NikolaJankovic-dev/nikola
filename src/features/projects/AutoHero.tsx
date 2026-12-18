import { Link } from "@tanstack/react-router";
import {
  BsArrowDown,
  BsArrowLeft,
  BsArrowUpRight,
  BsArrowsFullscreen,
} from "react-icons/bs";
import { shots } from "./AutoGallery";
import { heroShade } from "./heroShade";
export function AutoNavigation() {
  return (
    <nav
      aria-label="Project navigation"
      data-part="heading"
      className="pointer-events-none absolute inset-x-0 top-0 flex items-center justify-between bg-linear-to-b from-black/95 via-black/75 to-transparent px-[6%] pt-3 pb-8 text-sm sm:pt-5 [&_a]:pointer-events-auto"
    >
      <Link
        to="/projects"
        hash="autokonekt"
        className="inline-flex min-h-11 items-center gap-3 text-white no-underline hover:text-solar"
      >
        <BsArrowLeft />
        Selected work
      </Link>
      <a
        href="https://www.autokonekt.rs/en"
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-white no-underline hover:text-solar"
      >
        Live site <BsArrowUpRight className="text-solar" />
      </a>
    </nav>
  );
}
export function Chapter({ number, label }: { number: number; label: string }) {
  return (
    <div className="mb-5 flex items-center gap-3 text-xs font-semibold tracking-[.14em] uppercase">
      <span className="text-solar">0{number}</span>
      <span className="h-px w-10 bg-solar" />
      {label}
    </div>
  );
}

export function AutoHero({
  setActive,
  reduced,
}: {
  setActive?: (index: number) => void;
  reduced?: boolean;
}) {
  return (
    <div data-hero-overlay="" className="absolute inset-0 font-portfolio text-white">
      <div
        data-part="shade"
        style={{ background: heroShade }}
        className="pointer-events-none absolute inset-0"
      />
      {!setActive && <AutoNavigation />}
      <div className="absolute inset-x-[6%] bottom-[max(14%,5rem)] grid select-text items-end gap-x-[5vw] gap-y-4 min-[951px]:grid-cols-[1.45fr_1fr] [@media(max-height:500px)]:grid-cols-2">
        <div>
          <div data-part="heading">
            <Chapter number={1} label="Overview" />
          </div>
          <h1
            data-part="title"
            className="m-0 origin-bottom-left text-[min(9vw,15dvh,10rem)] leading-none font-medium tracking-[-.075em] compact:text-[min(14vw,13dvh)]"
          >
            AutoKonekt<span className="text-solar">.</span>
          </h1>
        </div>
        <p
          data-part="description"
          className="m-0 mb-1 max-w-[42ch] origin-bottom-left text-[clamp(1rem,1.5vw,1.6rem)] text-white/85 [@media(max-height:500px)]:text-sm leading-snug tracking-tight"
        >
          I built the frontend for three web apps and two mobile apps that connect drivers
          with workshops. A single booking ties them together.
        </p>
      </div>
      <div
        data-part="controls"
        className="absolute inset-x-[6%] bottom-[3%] flex items-center justify-between text-sm"
      >
        <button
          type="button"
          onClick={() =>
            document
              .getElementById("architecture")
              ?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" })
          }
          className="flex min-h-11 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 font-portfolio text-sm text-white hover:text-solar"
        >
          <BsArrowDown className="text-solar" /> Architecture
        </button>
        <button
          type="button"
          aria-label="Open gallery"
          onClick={() =>
            setActive?.(matchMedia("(orientation: portrait)").matches ? 1 : 0)
          }
          className="flex min-h-11 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 font-portfolio text-sm text-white hover:text-solar"
        >
          <BsArrowsFullscreen className="text-solar" />
          Gallery <span className="text-white/55">0{shots.length}</span>
        </button>
      </div>
    </div>
  );
}

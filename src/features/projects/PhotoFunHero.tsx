import { Link } from "@tanstack/react-router";
import { BsArrowDown, BsArrowLeft, BsArrowUpRight } from "react-icons/bs";
import { Chapter } from "./AutoHero";
import { projects } from "./projectsData";

export function PhotoFunHero({ live = false }: { live?: boolean }) {
  return (
    <div
      data-hero-overlay=""
      className="absolute inset-0 isolate overflow-hidden bg-black font-portfolio text-white"
    >
      {!live && <PhotoNav />}
      <div className="pointer-events-none absolute top-1/2 right-[2%] -z-10 aspect-square w-[min(49vw,84svh)] -translate-y-1/2 portrait:top-[65%] portrait:right-1/2 portrait:w-[min(88vw,52svh)] portrait:translate-x-1/2">
        <div className="absolute -inset-[35%] bg-[radial-gradient(ellipse,#ac1c21aa,transparent_68%)]" />
        <img
          src="/work/photofun-hero.webp"
          alt="The same sunset photograph printed on a T-shirt, a canvas and a mug."
          width="1254"
          height="1254"
          fetchPriority="high"
          className="relative block size-full mix-blend-screen"
        />
      </div>
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 bottom-0 -z-10 h-[20%] bg-linear-to-b from-transparent via-black/50 to-black portrait:h-[12%]"
      />
      <div className="absolute top-1/2 left-[6%] -translate-y-1/2 portrait:top-[25%]">
        <Chapter number={3} label="Photo printing" />
        <h1 className="m-0 -ml-[.055em] text-[min(9.8vw,22svh)] leading-none font-medium tracking-[-.085em] portrait:text-[min(21vw,14svh)]">
          PhotoFun<span className="text-solar">.</span>
        </h1>
        <p className="mt-[3svh] mb-0 max-w-[23ch] text-[min(2.2vw,4.5svh)] leading-tight tracking-[-.035em] text-white/80 portrait:mt-3 portrait:text-[min(5vw,3svh)]">
          Your photos on canvas, cotton and ceramic.
        </p>
      </div>
      <button
        className="absolute bottom-[4%] left-[6%] inline-flex min-h-11 cursor-pointer items-center gap-3 border-0 bg-transparent p-0 font-portfolio text-sm text-white hover:text-solar"
        onClick={() =>
          document.getElementById("personal")?.scrollIntoView({
            behavior: matchMedia("(prefers-reduced-motion: reduce)").matches
              ? "instant"
              : "smooth",
          })
        }
      >
        <BsArrowDown className="text-solar" />
        Try the editor
      </button>
    </div>
  );
}

export function PhotoNav() {
  return (
    <nav className="absolute inset-x-0 top-0 z-10 flex items-center justify-between bg-linear-to-b from-black/95 to-transparent px-[6%] pt-3 pb-6 text-sm sm:pt-5">
      <Link
        to="/projects"
        hash="photofun"
        className="inline-flex min-h-11 items-center gap-3 text-white no-underline hover:text-solar"
      >
        <BsArrowLeft />
        Selected work
      </Link>
      <a
        href={projects[2].links[0].href}
        target="_blank"
        rel="noreferrer"
        className="inline-flex min-h-11 items-center gap-2 text-white no-underline hover:text-solar"
      >
        Live site <BsArrowUpRight className="text-solar" />
      </a>
    </nav>
  );
}

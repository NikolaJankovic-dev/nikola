import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { BsArrowLeft, BsArrowUpRight } from "react-icons/bs";
import { motion, useReducedMotion } from "motion/react";
import { cn } from "../../lib/cn";
import SocialLinks from "./SocialLinks";

const items = [
  { name: "Home", to: null },
  { name: "Projects", to: "/projects" },
  { name: "About", to: "/aboutme" },
  { name: "Contact", to: null },
] as const;
const ease = [0.33, 0.12, 0.22, 1] as const;

function MenuIcon({ open }: { open: boolean }) {
  return (
    <span aria-hidden className="relative flex h-7 w-7 items-center">
      {[-1, 0, 1].map((line) => (
        <motion.span
          key={line}
          initial={false}
          animate={{
            y: open ? 0 : line * 8,
            rotate: open ? line * 45 : 0,
            scaleX: open && line === 0 ? 0 : 1,
          }}
          transition={{
            duration: 0.4,
            ease,
            rotate: { duration: 0.38, delay: open ? 0.14 : 0, ease },
            y: { duration: 0.38, delay: open ? 0 : 0.14, ease },
          }}
          className="absolute h-[2px] w-full rounded-full bg-current"
        />
      ))}
    </span>
  );
}

type Props = {
  page: boolean;
  returnToPortfolio: (target: "preview" | "home") => void;
  phase: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  setPhase: (phase: number) => void;
};
export default function Navbar({
  returnToPortfolio,
  page,
  phase,
  open,
  setOpen,
  setPhase,
}: Props) {
  const reduced = useReducedMotion();
  const toggle = useRef<HTMLButtonElement>(null);
  const [scrolled, setScrolled] = useState(false);
  useEffect(() => {
    const update = () => setScrolled(page && window.scrollY > window.innerHeight * 0.9);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [page]);
  useEffect(() => {
    if (!open) return;
    const query = window.matchMedia("(max-width: 950px)");
    const close = () => setOpen(false);
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        close();
        toggle.current?.focus();
      }
    }
    query.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    return () => {
      query.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open, setOpen]);
  function selectSection(index: number) {
    setPhase(index + 1);
    setOpen(false);
    toggle.current?.focus();
  }
  return (
    <>
      <header
        className={cn(
          "fixed inset-x-[5%] top-[4dvh] z-50 flex items-center justify-between",
          page && (scrolled ? "before:opacity-100" : "before:opacity-0"),
          "text-white",
          page &&
            "before:transition-opacity before:duration-500 before:pointer-events-none before:absolute before:-inset-x-[6%] before:-top-[4dvh] before:-bottom-8 before:-z-10 before:bg-linear-to-b before:from-black before:via-black/85 before:to-transparent",
        )}
      >
        <Link
          to="/"
          aria-label="Home"
          onClick={(event) => {
            if (
              event.metaKey ||
              event.ctrlKey ||
              event.shiftKey ||
              event.altKey ||
              event.button !== 0
            )
              return;
            event.preventDefault();
            setOpen(false);
            if (page) returnToPortfolio("home");
            else setPhase(1);
          }}
          className="group flex min-h-11 items-center text-inherit"
        >
          <svg
            aria-hidden
            viewBox="0 0 64 40"
            className="w-[clamp(46px,3.7vw,76px)] fill-current"
          >
            <path d="M2 34V4h7l15 19V4h7v30h-7L9 15v19Z" />
            <path d="M44 4h7v20c0 8-5 13-13 13h-6v-7h6q6 0 6-6Z" />
            <path
              d="M55 27h7v7h-7Z"
              className="origin-[58px_30px] fill-solar transition-transform duration-300 motion-safe:group-hover:rotate-45"
            />
          </svg>
        </Link>
        {page ? (
          <button
            aria-label="Back to portfolio"
            onClick={() => returnToPortfolio("preview")}
            className="flex cursor-pointer items-center gap-3 border-0 bg-transparent font-portfolio text-base font-medium text-inherit transition-colors hover:text-solar"
          >
            <BsArrowLeft />
            Back
          </button>
        ) : (
          <>
            <nav
              aria-label="Sections"
              className="flex gap-[3vw] text-[clamp(.95rem,1.15vw,1.35rem)] font-semibold compact:hidden"
            >
              {items.map(({ name }, i) => (
                <button
                  key={name}
                  type="button"
                  aria-current={phase === i + 1 ? "step" : undefined}
                  onClick={() => setPhase(i + 1)}
                  className={cn(
                    "group relative flex cursor-pointer items-center gap-2 border-0 bg-transparent px-0 py-3 [font:inherit] tracking-tight transition-colors duration-300 hover:text-solar",
                    phase === i + 1 ? "text-solar" : "text-white",
                  )}
                >
                  {name}
                  {i === 3 && (
                    <BsArrowUpRight className="size-[.78em] transition-transform duration-300 motion-safe:group-hover:translate-x-0.5 motion-safe:group-hover:-translate-y-0.5" />
                  )}
                  {phase === i + 1 && (
                    <motion.span
                      aria-hidden
                      layoutId="current-section"
                      className="absolute inset-x-0 bottom-1 h-[2px] bg-solar"
                      transition={{ type: "spring", stiffness: 310, damping: 32 }}
                    />
                  )}
                </button>
              ))}
            </nav>
            <button
              ref={toggle}
              aria-label="Menu"
              aria-controls="mobile-nav"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="hidden size-11 cursor-pointer items-center justify-center border-0 bg-transparent p-0 text-inherit compact:flex"
            >
              <MenuIcon open={open} />
            </button>
          </>
        )}
      </header>
      <motion.nav
        id="mobile-nav"
        aria-label="Main"
        aria-hidden={!open}
        inert={!open}
        initial={false}
        animate={{
          clipPath: reduced
            ? "none"
            : open
              ? "circle(145% at calc(95% - 22px) calc(4dvh + 22px))"
              : "circle(0% at calc(95% - 22px) calc(4dvh + 22px))",
          opacity: open ? 1 : 0,
        }}
        transition={
          reduced
            ? { duration: 0 }
            : {
                duration: open ? 0.9 : 0.7,
                ease: open ? ease : [0.6, 0, 0.32, 1],
                opacity: { delay: open ? 0 : 0.5, duration: 0.2 },
              }
        }
        className="fixed inset-0 z-40 flex flex-col items-start justify-center gap-[1dvh] overflow-y-auto bg-black/90 px-[10%] text-[clamp(1.5rem,6dvh,3.75rem)] font-medium backdrop-blur-lg [@media(max-height:450px)]:flex-row [@media(max-height:450px)]:flex-wrap [@media(max-height:450px)]:content-center [@media(max-height:450px)]:gap-x-8"
      >
        {items.map(({ name, to }, i) => {
          const className = cn(
            "flex cursor-pointer items-center gap-2 border-0 bg-transparent px-0 py-3 [font:inherit] tracking-tight no-underline transition-colors hover:text-solar",
            phase === i + 1 ? "text-solar" : "text-white",
          );
          const label = (
            <>
              <span aria-hidden className="mr-3 font-mono text-xs text-white/55">
                0{i + 1}
              </span>
              {name}
              {to && <BsArrowUpRight className="ml-1 size-[.6em]" />}
            </>
          );
          return (
            <div key={name} className="overflow-clip p-1">
              <motion.div
                initial={false}
                animate={{ y: open ? "0%" : "110%", opacity: open ? 1 : 0 }}
                transition={
                  reduced
                    ? { duration: 0 }
                    : {
                        ease,
                        duration: open ? 0.58 : 0.37,
                        delay: open ? 0.16 + i * 0.08 : (items.length - 1 - i) * 0.05,
                      }
                }
              >
                {to ? (
                  <Link to={to} onClick={() => setOpen(false)} className={className}>
                    {label}
                  </Link>
                ) : (
                  <button
                    type="button"
                    aria-current={phase === i + 1 ? "step" : undefined}
                    className={className}
                    onClick={() => selectSection(i)}
                  >
                    {label}
                  </button>
                )}
              </motion.div>
            </div>
          );
        })}
        <motion.div
          initial={false}
          animate={{ opacity: open ? 1 : 0, y: open ? 0 : 12 }}
          transition={{
            duration: reduced ? 0 : 0.32,
            delay: open && !reduced ? 0.52 : 0,
          }}
          className="mt-6"
        >
          <SocialLinks />
        </motion.div>
      </motion.nav>
    </>
  );
}

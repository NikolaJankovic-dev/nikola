import { useEffect, useState } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { BsArrowLeft, BsArrowUpRight, BsList, BsX } from "react-icons/bs";
import { motion } from "motion/react";
import { cn } from "../../lib/cn";
import SocialLinks from "./SocialLinks";

type Props = {
  page: boolean;
  phase: number;
  open: boolean;
  setOpen: (open: boolean) => void;
  setPhase: (phase: number) => void;
};
export default function Navbar({ page, phase, open, setOpen, setPhase }: Props) {
  const navigate = useNavigate();
  const [dark, setDark] = useState(false);
  useEffect(() => {
    const update = () => setDark(page && window.scrollY > window.innerHeight * 0.9);
    update();
    window.addEventListener("scroll", update);
    return () => window.removeEventListener("scroll", update);
  }, [page]);
  useEffect(() => {
    if (!open) return;
    const query = window.matchMedia("(max-width: 950px)");
    const close = () => setOpen(false);
    function escape(event: KeyboardEvent) {
      if (event.key === "Escape") close();
    }
    query.addEventListener("change", close);
    document.addEventListener("keydown", escape);
    return () => {
      query.removeEventListener("change", close);
      document.removeEventListener("keydown", escape);
    };
  }, [open, setOpen]);
  function back() {
    if (window.scrollY < 1) return navigate({ to: "/" });
    document.addEventListener(
      "scrollend",
      () => {
        if (window.scrollY < 1) void navigate({ to: "/" });
      },
      { once: true },
    );
    window.scrollTo({
      top: 0,
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
        ? "instant"
        : "smooth",
    });
  }
  const links = ["Home", "Projects", "About", "Contact"].map((name, i) => (
    <Link
      key={name}
      to="/"
      onClick={() => {
        setOpen(false);
        setPhase(i + 1);
      }}
      className={cn(
        "flex items-center gap-1 py-2 text-inherit no-underline hover:text-solar",
        phase === i + 1 && "text-solar!",
      )}
    >
      {name}
      {i === 3 && <BsArrowUpRight className="size-[.8em]" />}
    </Link>
  ));
  return (
    <>
      <header
        className={cn(
          "fixed inset-x-[5%] top-[4dvh] z-50 flex items-center justify-between font-[Arial,sans-serif]",
          dark ? "text-black" : "text-white",
        )}
      >
        <Link
          to="/"
          aria-label="Home"
          onClick={() => {
            setPhase(1);
            setOpen(false);
          }}
          className="text-[clamp(1.8rem,2.8vw,4rem)] leading-none font-bold tracking-[-.12em] text-inherit no-underline"
        >
          NJ
        </Link>
        {page ? (
          <button
            aria-label="Back to portfolio"
            onClick={back}
            className="flex cursor-pointer items-center gap-3 border-0 bg-transparent text-lg text-inherit hover:text-solar"
          >
            <BsArrowLeft />
            Back
          </button>
        ) : (
          <>
            <nav
              aria-label="Sections"
              className="flex gap-[3vw] text-[clamp(.95rem,1.25vw,1.5rem)] compact:hidden"
            >
              {links}
            </nav>
            <button
              aria-label="Menu"
              aria-expanded={open}
              onClick={() => setOpen(!open)}
              className="hidden cursor-pointer border-0 bg-transparent p-0 text-4xl text-inherit compact:flex"
            >
              {open ? <BsX /> : <BsList />}
            </button>
          </>
        )}
      </header>
      <motion.nav
        aria-label="Main"
        inert={!open}
        initial={false}
        animate={{ opacity: open ? 1 : 0 }}
        transition={{ duration: 0.3 }}
        className="fixed inset-0 z-40 flex flex-col items-center justify-center gap-4 bg-black/95 text-4xl"
      >
        {links}
        <SocialLinks />
      </motion.nav>
    </>
  );
}

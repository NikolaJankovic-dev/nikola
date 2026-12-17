import { useState, useEffect, useRef } from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import { motion } from "motion/react";
import { BsArrowLeft } from "react-icons/bs";
import { cn } from "../../lib/cn";
import { menuTransition, sectionTransition } from "../../lib/motion";
import SocialLinks from "./SocialLinks";

const links = [
  { title: "HOME", to: "/", phase: 1 },
  { title: "PROJECTS", to: "/projects", phase: 2 },
  { title: "ABOUT ME", to: "/aboutme", phase: 3 },
  { title: "CONTACT", to: "/", phase: 4 },
] as const;
type Props = {
  page: boolean;
  open: boolean;
  setOpen: (open: boolean) => void;
  setPhase: (phase: number) => void;
};

export default function Navbar({ page, open, setOpen, setPhase }: Props) {
  const navigate = useNavigate();
  const [pastHero, setPastHero] = useState(false);
  const timer = useRef<number>(undefined);
  const dark = page && pastHero && !open;
  useEffect(() => {
    const update = () => setPastHero(window.scrollY > window.innerHeight);
    update();
    document.addEventListener("scroll", update);
    return () => {
      document.removeEventListener("scroll", update);
      window.clearTimeout(timer.current);
    };
  }, [page]);
  function back() {
    const delay = window.scrollY + 500;
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.clearTimeout(timer.current);
    timer.current = window.setTimeout(() => navigate({ to: "/" }), delay);
  }
  return (
    <>
      <header
        className={cn(
          "fixed top-[5vh] left-1/2 z-400 flex w-[90%] -translate-x-1/2 items-baseline justify-between",
          dark ? "text-black" : "text-foreground",
        )}
      >
        <h1 className="m-0 font-display text-[56px] font-thin phone:text-[46px]">
          Nikola{" "}
        </h1>
        <div className="flex cursor-pointer gap-[7px] text-[32px]">
          <SocialLinks dark={dark} />
          <button
            type="button"
            aria-label="Menu"
            aria-expanded={open}
            onClick={() => setOpen(!open)}
            className={cn(
              "mt-[10px] w-20 self-start cursor-pointer overflow-hidden border-0 bg-transparent p-0 text-white transition-[width] duration-1000 ease-section",
              dark && "text-black",
              !open && "phone:w-[46px]",
            )}
          >
            {[1, 0, -1].map((direction) => {
              const offset = 22 * direction;
              const angle = direction === 1 ? 45 : 135;
              const bars =
                direction === 0
                  ? { scale: open ? [1, 0, 0] : [0, 0, 1] }
                  : {
                      y: open ? [0, offset, offset] : [offset, offset, 0],
                      rotate: open ? [0, 0, angle] : [angle, 0, 0],
                    };
              return (
                <motion.span
                  key={direction}
                  className="relative block h-[3px] w-full rounded-cta bg-current not-first:mt-[14px]"
                  initial={false}
                  animate={bars}
                  transition={menuTransition}
                />
              );
            })}
          </button>
        </div>
        <button
          type="button"
          aria-label="Back to portfolio"
          inert={!page || open}
          onClick={back}
          className={cn(
            "fixed top-[10vh] left-0 cursor-pointer border-0 bg-transparent p-0 text-[2em] text-inherit transition-opacity duration-1000 ease-section",
            page ? "z-2" : "-z-2 opacity-0",
          )}
        >
          <BsArrowLeft className="block w-[45px]" />
        </button>
      </header>
      <motion.nav
        aria-label="Main"
        inert={!open}
        initial={false}
        animate={{ y: open ? "0%" : "-100%" }}
        transition={sectionTransition}
        className="fixed inset-0 z-199 flex h-screen w-screen flex-col items-center justify-center bg-black bg-[url('https://wallpapersmug.com/large/d229f8/baby-yoda-2021.jpeg')] bg-size-[100vh] bg-bottom-right bg-no-repeat font-display text-[4em] phone:text-[2.5em]"
      >
        {links.map(({ title, to, phase }) => (
          <Link
            className="text-foreground no-underline hover:text-[#e5ff00]"
            key={title}
            to={to}
            onClick={() => {
              setOpen(false);
              setPhase(phase);
            }}
          >
            {title}
          </Link>
        ))}
        <SocialLinks mobile />
      </motion.nav>
    </>
  );
}

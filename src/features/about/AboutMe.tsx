import { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "motion/react";
import { BsArrowUpRight } from "react-icons/bs";
import { contactEmail } from "../../lib/contact";
import { Constellation } from "./Constellation";

const heading =
  "m-0 text-[clamp(2.85rem,6.9vw,7.8rem)] leading-[.98] font-medium tracking-[-.075em]";
const copy =
  "text-[clamp(1.05rem,1.65vw,1.65rem)] leading-relaxed tracking-tight text-white/75";
function Label({ children }: { children: string }) {
  return (
    <div className="mb-7 flex items-center gap-3 text-xs font-semibold tracking-[.14em] uppercase before:h-px before:w-10 before:bg-solar">
      {children}
    </div>
  );
}

export default function AboutMe() {
  const end = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: end,
    offset: ["start end", "end end"],
  });
  const earth = useTransform(scrollYProgress, [0, 1], ["9%", "-7%"]);
  const radio = useTransform(scrollYProgress, [0, 1], ["18%", "0%"]);
  return (
    <main className="relative isolate overflow-clip bg-black font-portfolio text-white [&_:focus-visible]:outline-2 [&_:focus-visible]:outline-offset-4 [&_:focus-visible]:outline-solar">
      <div
        className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-[75%] opacity-45 mask-[linear-gradient(transparent,black_25%,black_80%,transparent)]"
        aria-hidden
      >
        {Array.from({ length: 180 }, (_, i) => (
          <i
            key={i}
            className="absolute size-0.5 rounded-full bg-sky-100"
            style={{
              left: ((i * 61.803) % 100) + "%",
              top: ((i * i * 1.747) % 100) + "%",
              opacity: 0.15 + (i % 7) * 0.115,
            }}
          />
        ))}
      </div>
      <section className="mx-auto grid w-[88%] max-w-[1440px] gap-[5vw] pt-[min(7vw,115px)] pb-[min(9vw,148px)] min-[541px]:grid-cols-2 max-[540px]:pt-[12vw]">
        <div>
          <div className="mb-[min(2.7vw,44px)] flex items-center gap-[1.5vw] font-mono text-[clamp(.625rem,1.34vw,.9375rem)] tracking-[.09em] uppercase before:h-px before:w-[min(4vw,65px)] before:bg-solar">
            <span>01</span> Origins
          </div>
          <h2 className={heading}>
            It started
            <br />
            with a click<span className="text-solar">.</span>
          </h2>
        </div>
        <div className="text-[clamp(.875rem,1.96vw,1.5rem)] leading-[1.48] tracking-[-.022em] text-[#bec1c7] max-[540px]:text-base">
          <p className="m-0">
            During the pandemic, I wrote my first lines of code. A bootcamp gave me
            structure. Building my own projects gave me a reason to keep going.
          </p>
          <p className="mb-0 mt-[max(1rem,2vw)]">
            These days I build for web and mobile. What still fascinates me is how a tiny
            delay after a tap can change the way an app feels.
          </p>
        </div>
        <div className="relative col-span-full flex justify-between text-[clamp(.6875rem,1.65vw,1.3rem)] tracking-tight text-[#a7acb3] max-[540px]:mt-4">
          <motion.div
            initial={reduced ? false : { scaleX: 0 }}
            whileInView={{ scaleX: 1 }}
            viewport={{ once: true }}
            transition={{ duration: 1.2 }}
            className="absolute inset-x-0 top-0 h-px origin-left bg-linear-to-r from-solar via-[#904221] to-[#39495b]"
          />
          {["First lines of code", "Web applications", "Mobile & 3D"].map((item) => (
            <span
              key={item}
              className="relative pt-[clamp(1rem,2.3vw,2rem)] before:absolute before:top-0 before:left-0 before:size-[clamp(.375rem,.75vw,.75rem)] before:-translate-y-1/2 before:rounded-full before:bg-solar before:shadow-[0_0_12px_2px_#ff762499] last:before:right-0 last:before:left-auto"
            >
              {item}
            </span>
          ))}
        </div>
      </section>
      <section className="mx-auto w-[88%] max-w-[1440px] pt-[6svh]">
        <Label>02 Tools & experience</Label>
        <h2 className={heading}>
          My constellation<span className="text-solar">.</span>
        </h2>
        <div className="mt-10">
          <Constellation />
        </div>
      </section>
      <div ref={end} className="mx-auto max-w-[1900px]">
        <section className="relative isolate flex min-h-[min(62vw,86svh)] flex-col justify-center px-[6%] py-28 max-md:pb-[60vw]">
          <motion.img
            alt=""
            loading="lazy"
            src="/scenes/night.webp"
            style={{ y: reduced ? 0 : earth }}
            className="pointer-events-none absolute right-[-6%] bottom-0 -z-10 h-full w-[88%] object-cover mask-[radial-gradient(ellipse_60%_54%_at_71%_51%,black_20%,transparent_88%)] max-md:h-[82vw] max-md:w-[115%]"
          />
          <Label>03 Off screen</Label>
          <h2 className={heading}>
            Why space<span className="text-solar">?</span>
          </h2>
          <p className={copy + " mb-0 max-w-[36ch] md:w-[43%]"}>
            In science fiction, a single shot of Earth can tell you how far a character
            has travelled before anyone says a word. I wanted this portfolio to feel a
            little like that.
          </p>
        </section>
        <footer className="relative isolate flex min-h-[40vw] flex-col items-start justify-center px-[6%] py-20 max-md:pt-[63vw]">
          <div className="absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_72%_65%,#482117,transparent_45%)] mask-b-from-70% max-md:bg-[radial-gradient(ellipse_at_64%_38%,#482117,transparent_47%)]" />
          <motion.img
            loading="lazy"
            alt=""
            src="/scenes/antenna.webp"
            style={{ y: reduced ? 0 : radio }}
            className="pointer-events-none absolute right-[3%] bottom-0 -z-10 h-full w-[46%] object-contain brightness-125 mask-b-from-75% max-md:top-0 max-md:h-[65vw] max-md:w-[78%]"
          />
          <Label>04 Contact</Label>
          <h2 className={heading}>Let’s talk</h2>
          <a
            href={"mailto:" + contactEmail}
            className="mt-8 inline-flex items-center gap-3 border-b border-solar pb-2 text-[clamp(.875rem,2vw,2rem)] tracking-tight text-white no-underline hover:text-solar"
          >
            {contactEmail} <BsArrowUpRight />
          </a>
        </footer>
      </div>
    </main>
  );
}

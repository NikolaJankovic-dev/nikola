import { motion, useReducedMotion } from "motion/react";
import { useState } from "react";
import { areas } from "./areas";

const edges = [
  [0, 1],
  [1, 2],
  [2, 4],
  [4, 5],
  [5, 7],
  [7, 6],
  [6, 0],
  [0, 3],
  [1, 3],
  [3, 8],
  [8, 4],
  [8, 2],
  [8, 5],
  [3, 6],
  [3, 5],
];

export function Constellation() {
  const [active, setActive] = useState(0);
  const [selected, setSelected] = useState(() => Object.keys(areas[0].tools)[0]);
  const reduced = useReducedMotion();
  const { name: category, tools } = areas[active];
  return (
    <div className="relative grid items-center gap-10 md:grid-cols-[54%_1fr] md:gap-[6%]">
      <div
        className="relative isolate aspect-[1.15]"
        role="group"
        aria-label="Technology areas"
      >
        <div
          aria-hidden
          className="pointer-events-none absolute -inset-[42%] -z-10 bg-[radial-gradient(ellipse,#103451a6,transparent_68%)]"
        />
        <svg
          aria-hidden
          className="absolute inset-0 size-full"
          viewBox="0 0 100 100"
          preserveAspectRatio="none"
        >
          {edges.map(([a, b], i) => {
            const lit = a === active || b === active;
            return (
              <motion.line
                key={i}
                x1={areas[a].x}
                y1={areas[a].y}
                x2={areas[b].x}
                y2={areas[b].y}
                strokeWidth={1.2}
                vectorEffect="non-scaling-stroke"
                initial={reduced ? false : { pathLength: 0 }}
                whileInView={{ pathLength: 1 }}
                viewport={{ once: true }}
                animate={{
                  stroke: lit ? "#ff852e" : "#64849c",
                  opacity: lit ? 0.9 : 0.46,
                }}
                transition={{
                  duration: reduced ? 0 : 0.4,
                  pathLength: {
                    duration: reduced ? 0 : 0.85,
                    delay: reduced ? 0 : i * 0.045,
                  },
                }}
              />
            );
          })}
        </svg>
        {areas.map(({ name, x, y, tools: items }, i) => (
          <button
            key={name}
            type="button"
            aria-pressed={active === i}
            style={{ left: x + "%", top: y + "%" }}
            onClick={() => {
              setActive(i);
              setSelected(Object.keys(items)[0]);
            }}
            className="group absolute flex min-h-11 -translate-x-1/2 -translate-y-4 cursor-pointer flex-col items-center gap-2 border-0 bg-transparent px-1 pt-2.5 font-portfolio text-[clamp(.77rem,1.38vw,1.3rem)] whitespace-nowrap text-white transition-colors hover:text-solar aria-pressed:text-solar"
          >
            <span className="size-3 rounded-full bg-[#edfaff] shadow-[0_0_14px_#87cdff] transition-all group-hover:scale-125 group-aria-pressed:bg-solar group-aria-pressed:shadow-[0_0_0_6px_#ff852e26,0_0_22px_#ff732a]" />
            <span className="[text-shadow:0_1px_5px_black]">{name}</span>
          </button>
        ))}
      </div>
      <div className="min-h-76 md:min-h-86">
        <div
          className="flex flex-wrap gap-x-5 gap-y-1"
          role="group"
          aria-label={category + " tools"}
        >
          {Object.keys(tools).map((name) => (
            <button
              key={name}
              type="button"
              aria-pressed={selected === name}
              onClick={() => setSelected(name)}
              className="min-h-11 cursor-pointer border-0 border-b border-solid border-white/20 bg-transparent px-0 font-portfolio text-base tracking-tight text-white/75 transition-colors hover:text-solar aria-pressed:border-solar aria-pressed:text-solar lg:text-xl"
            >
              {name}
            </button>
          ))}
        </div>
        <div aria-live="polite">
          <motion.div
            key={selected}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
          >
            <h3 className="mt-8 mb-4 text-[clamp(2rem,3.7vw,4rem)] leading-none font-medium tracking-[-.065em]">
              {selected}
              <span className="text-solar">.</span>
            </h3>
            <p className="m-0 max-w-[39ch] text-lg leading-relaxed tracking-tight text-white/75 lg:text-xl">
              {tools[selected]}
            </p>
          </motion.div>
        </div>
      </div>
    </div>
  );
}

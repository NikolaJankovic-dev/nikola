import { StudioCode } from "./StudioCode";
import { StudioSelect } from "./StudioSelect";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  BsArrowCounterclockwise,
  BsCodeSlash,
  BsChevronDown,
  BsShuffle,
  BsLink45Deg,
  BsCopy,
} from "react-icons/bs";
import { Chapter } from "./AutoHero";
import { ScheduleExamples } from "./ScheduleExamples";
import { StudioCalendar, snippet } from "./StudioCalendar";
import {
  finishes,
  fonts,
  flags,
  preset,
  presets,
  readMix,
  shareLink,
  type Studio,
} from "./studioConfig";

const button =
  "inline-flex items-center justify-center gap-2 min-h-10 px-3 rounded-full border border-solid border-white/15 bg-transparent font-portfolio text-sm text-white hover:border-white/50 cursor-pointer aria-pressed:text-solar";

const captions = ["Surface", "Text", "Accent A", "Accent B"];
const random = (n: number) => Math.floor(Math.random() * n);

function StudioPanel({ tab, children }: { tab: string; children: ReactNode }) {
  const reduced = useReducedMotion();
  const content = useRef<HTMLDivElement>(null);
  const [height, setHeight] = useState<number>();
  useEffect(() => {
    if (reduced || !content.current) return;
    const observer = new ResizeObserver(([entry]) => setHeight(entry.contentRect.height));
    observer.observe(content.current);
    return () => observer.disconnect();
  }, [reduced]);

  return (
    <div
      style={{ height: reduced ? undefined : height }}
      className="overflow-clip [overflow-clip-margin:5px] motion-safe:transition-[height] motion-safe:duration-[360ms] motion-safe:ease-[cubic-bezier(.22,1,.36,1)]"
    >
      <div ref={content} className="relative">
        <AnimatePresence initial={false} mode="popLayout">
          <motion.div
            key={tab}
            className="grid gap-5"
            initial={reduced ? false : { opacity: 0, filter: "blur(4px)" }}
            animate={{ opacity: 1, filter: "blur(0px)" }}
            transition={{
              duration: reduced ? 0 : 0.24,
              delay: reduced ? 0 : 0.1,
              ease: "easeOut",
            }}
            exit={{
              opacity: 0,
              filter: reduced ? "none" : "blur(4px)",
              pointerEvents: "none",
              transition: { duration: reduced ? 0 : 0.14, ease: "easeIn" },
            }}
          >
            {children}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}

export function ScheduleStudio() {
  const editor = useRef<HTMLElement>(null);
  const reduced = useReducedMotion();
  const [s, set] = useState(() => preset(2));
  const [tab, changeTab] = useState("Appearance");
  const [code, show] = useState(false);
  const [feedback, report] = useState("");
  const [fallback, manual] = useState("");
  const [revision, refresh] = useState(0);
  useEffect(() => {
    const raw = new URLSearchParams(location.search).get("mix");
    const saved = raw && readMix(raw);
    if (!saved) return;
    const frame = requestAnimationFrame(() => {
      set(saved);
      editor.current?.scrollIntoView({ behavior: "instant" });
    });
    return () => cancelAnimationFrame(frame);
  }, []);
  function update(patch: Partial<Studio>) {
    set((prev) => ({ ...prev, ...patch }));
    report("");
    manual("");
  }
  function load(id: number) {
    update(preset(id));
    refresh((r) => r + 1);
  }
  function shuffle() {
    const theme = preset((s.id + 1 + random(presets.length - 1)) % presets.length);
    const finish = (s.finish + 1 + random(finishes.length - 1)) % finishes.length;
    update({
      colors: theme.colors,
      finish,
      font: random(3),
      radius: [0, 5, 12, 20][random(4)],
      opacity: 10 + random(22),
      glow: finish === 1 ? 75 : random(30),
      Avatars: !!random(2),
      Status: !!random(2),
    });
  }
  async function copy(value: string, label: string) {
    try {
      await navigator.clipboard.writeText(value);
      report(label);
      manual("");
    } catch {
      manual(value);
      report("Select and copy below.");
    }
  }
  function range(
    label: string,
    key: "radius" | "glow" | "opacity" | "height",
    max: number,
    min = 0,
  ) {
    return (
      <label className="grid grid-cols-[6rem_1fr_2.4rem] items-center gap-2">
        {label}
        <input
          type="range"
          className="m-0 h-1 w-full cursor-pointer accent-solar"
          min={min}
          max={max}
          value={s[key]}
          onChange={(e) => update({ [key]: +e.target.value })}
        />
        <span className="text-right font-mono text-xs text-white">
          {s[key]}
          {key === "height" || key === "radius" ? "px" : "%"}
        </span>
      </label>
    );
  }
  function select(
    label: string,
    key: "finish" | "font" | "columns" | "interval",
    items: string[] | number[],
  ) {
    return (
      <div className="grid grid-cols-[6rem_minmax(0,1fr)] items-center gap-2">
        {label}
        <StudioSelect
          label={label}
          kind={key}
          value={s[key]}
          onChange={(value) => update({ [key]: value })}
          options={items.map((item, i) => ({
            value: typeof item === "number" ? item : i,
            label: String(item) + (key === "interval" ? " min" : ""),
          }))}
        />
      </div>
    );
  }
  return (
    <>
      <ScheduleExamples
        onRemix={(id) => {
          load(id);
          changeTab("Appearance");
          show(false);
          editor.current?.scrollIntoView({ behavior: reduced ? "instant" : "smooth" });
        }}
      />
      <section
        id="studio"
        ref={editor}
        aria-label="Schedule editor"
        className="relative isolate mt-[10vw] scroll-mt-20"
      >
        <Chapter number={3} label="Playground" />
        <div className="mb-8 flex flex-wrap items-end justify-between gap-5">
          <h2 className="m-0 text-[clamp(2.8rem,6vw,6rem)] leading-none font-medium tracking-[-.075em]">
            Make it yours<span className="text-solar">.</span>
          </h2>
          <div className="flex flex-wrap gap-2">
            <button
              className={button}
              onClick={() => load(s.id)}
              aria-label="Reset editor"
            >
              <BsArrowCounterclockwise />
            </button>
            <button className={button} onClick={() => copy(shareLink(s), "Link copied")}>
              <BsLink45Deg />
              Share
            </button>
            <button
              className={button + " border-none! bg-white! text-black! hover:bg-solar!"}
              onClick={shuffle}
            >
              <BsShuffle />
              Surprise me
            </button>
          </div>
        </div>
        <div className="relative grid items-start gap-6 lg:grid-cols-[minmax(0,1fr)_22rem]">
          <div
            aria-hidden
            className="pointer-events-none absolute -inset-x-[25vw] -top-72 -bottom-44 -z-10"
            style={{
              background:
                "radial-gradient(ellipse at 36% 55%, " +
                s.colors[3] +
                "24,transparent 62%)",
            }}
          />
          <StudioCalendar key={revision} s={s} update={update} />
          <div className="grid min-w-0 gap-5 rounded-2xl bg-[#0e0e16] p-4 text-sm text-white/70 ring-1 ring-white/15 sm:p-5">
            <StudioSelect
              label="Starting point"
              kind="preset"
              value={s.id}
              onChange={load}
              options={presets.map(([name, , , palette], value) => ({
                label: name,
                value,
                palette,
              }))}
            />
            <div className="flex justify-between border-0 border-b border-solid border-white/10">
              {["Appearance", "Layout", "Behavior"].map((label) => (
                <button
                  key={label}
                  aria-pressed={tab === label}
                  onClick={() => changeTab(label)}
                  className="relative cursor-pointer border-0 bg-transparent px-0 pb-3 font-portfolio text-sm text-white/60 aria-pressed:text-white"
                >
                  {label}
                  {tab === label && (
                    <motion.span
                      layoutId="studio-tab"
                      transition={{ duration: reduced ? 0 : 0.25 }}
                      className="absolute inset-x-0 bottom-0 h-px bg-solar"
                    />
                  )}
                </button>
              ))}
            </div>
            <StudioPanel tab={tab}>
              {tab === "Appearance" ? (
                <>
                  <div className="grid grid-cols-4 gap-2">
                    {captions.map((label, i) => (
                      <label key={label} className="grid gap-2 text-center text-xs">
                        <span
                          style={{ backgroundColor: s.colors[i] }}
                          className="h-9 overflow-hidden rounded-lg ring-1 ring-white/20"
                        >
                          <input
                            type="color"
                            className="block size-full cursor-pointer opacity-0"
                            value={s.colors[i]}
                            onChange={(e) =>
                              update({
                                colors: s.colors.map((c, j) =>
                                  i === j ? e.target.value : c,
                                ),
                              })
                            }
                          />
                        </span>
                        {label}
                      </label>
                    ))}
                  </div>
                  {select("Task style", "finish", finishes)}
                  {select("Typeface", "font", fonts)}
                  {range("Corners", "radius", 24)}
                  {range("Glow", "glow", 100)}
                  {(s.finish === 0 || s.finish === 3) && range("Tint", "opacity", 60, 5)}
                </>
              ) : tab === "Layout" ? (
                <>
                  {select("Columns", "columns", [1, 2, 3, 4])}
                  {select("Time step", "interval", [15, 30, 60])}
                  {range("Row height", "height", 144, 72)}
                  <p className="m-0 leading-relaxed">
                    The time step controls how sessions snap when you add, drag or resize
                    them. Hidden columns keep their sessions.
                  </p>
                </>
              ) : (
                flags.map((k) => (
                  <label
                    key={k}
                    className="flex cursor-pointer items-center justify-between"
                  >
                    {
                      {
                        Drag: "Drag sessions",
                        Resize: "Resize sessions",
                        Create: "Create sessions",
                        Overlap: "Allow overlaps",
                        Avatars: "Show initials",
                        Status: "Show checkmarks",
                        Motion: "Animate changes",
                      }[k]
                    }
                    <input
                      type="checkbox"
                      className="size-4 cursor-pointer accent-solar"
                      checked={s[k]}
                      onChange={() => update({ [k]: !s[k] })}
                    />
                  </label>
                ))
              )}
            </StudioPanel>
          </div>
        </div>
        <div role="status" className="mt-3 text-right text-sm text-solar">
          {feedback}
        </div>
        {fallback && (
          <textarea
            readOnly
            aria-label="Copy manually"
            onFocus={(e) => e.target.select()}
            className="w-full bg-black text-white"
            value={fallback}
          />
        )}
        <div className="mt-5 overflow-hidden rounded-2xl bg-[#101019] ring-1 ring-white/15">
          <button
            type="button"
            aria-expanded={code}
            aria-controls="studio-code"
            onClick={() => show(!code)}
            className="flex min-h-14 w-full cursor-pointer items-center gap-3 border-0 bg-transparent px-5 font-portfolio text-sm text-white transition-colors hover:bg-white/5 focus-visible:-outline-offset-2 focus-visible:outline-solar"
          >
            <BsCodeSlash className="text-lg text-solar" />
            {code ? "Hide live code" : "View live code"}
            <motion.span
              className="ml-auto flex"
              animate={{ rotate: code ? 180 : 0 }}
              transition={{ duration: reduced ? 0 : 0.3 }}
            >
              <BsChevronDown />
            </motion.span>
          </button>
          <div id="studio-code" inert={!code}>
            <AnimatePresence initial={false}>
              {code && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: "auto", opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: reduced ? 0 : 0.34, ease: [0.22, 1, 0.36, 1] }}
                  className="overflow-hidden"
                >
                  <div className="flex items-center justify-between border-0 border-b border-solid border-white/10 bg-white/[.025] px-4 py-3">
                    <span className="flex items-center gap-2 font-mono text-xs">
                      <span className="font-bold text-[#4fc1ff]">TS</span>schedule.ts
                    </span>
                    <button
                      className={button}
                      onClick={() => copy(snippet(s), "Code copied")}
                    >
                      <BsCopy />
                      Copy code
                    </button>
                  </div>
                  <StudioCode source={snippet(s)} />
                </motion.div>
              )}
            </AnimatePresence>
          </div>
        </div>
      </section>
    </>
  );
}

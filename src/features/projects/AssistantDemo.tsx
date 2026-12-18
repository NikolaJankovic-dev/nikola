import { useState, useRef, useEffect } from "react";
import { motion, useReducedMotion, useInView } from "motion/react";
import {
  BsStars,
  BsArrowsFullscreen,
  BsArrowRepeat,
  BsGeoAlt,
  BsTools,
  BsPhone,
  BsBraces,
  BsLayers,
  BsSoundwave,
  BsSliders,
  BsPlus,
  BsDash,
} from "react-icons/bs";

const examples = [
  {
    label: "Air conditioning",
    city: "Belgrade",
    service: "AC inspection",
    question: "My AC blows warm air. What should I book in Belgrade?",
    reply:
      "Start with an AC inspection. Here are workshops in Belgrade that offer it. You can compare them and choose a time.",
  },
  {
    label: "Tyres",
    city: "Novi Sad",
    service: "Tyre fitting",
    question: "I have new tyres but only one set of rims. Who can fit them in Novi Sad?",
    reply:
      "Look for tyre fitting rather than a complete wheel swap. I’ve narrowed the search to workshops in Novi Sad that fit tyres.",
  },
  {
    label: "Interior",
    city: "Niš",
    service: "Interior detailing",
    question: "My seats need a deep clean. What service should I look for in Niš?",
    reply:
      "Try interior detailing. I’ve filtered the search to providers in Niš so you can compare what each package includes.",
  },
];

const steps = [
  {
    icon: BsPhone,
    name: "Customer application",
    status: "Sending question",
    detail:
      "The storefront and the Expo app send the driver’s question to the same endpoint. I kept the assistant logic in one place for both clients.",
  },
  {
    icon: BsBraces,
    name: "TanStack Start API",
    status: "Preparing request",
    detail:
      "A server route handles the conversation and connects to the model provider. The browser and mobile app never need the provider’s API key.",
  },
  {
    icon: BsLayers,
    name: "TanStack AI",
    status: "Building context",
    detail:
      "I used TanStack AI to connect the route to Anthropic and enabled prompt caching for instructions that stay the same across requests.",
  },
  {
    icon: BsStars,
    name: "Claude Haiku 4.5",
    status: "Identifying the service",
    detail:
      "The model maps everyday descriptions to a service category. I instructed it to suggest what to book and let the driver choose the business.",
  },
  {
    icon: BsSoundwave,
    name: "SSE streaming",
    status: "Streaming response",
    detail:
      "Server-Sent Events carry the response in chunks. Both clients can display the first words while the model is still generating the rest.",
  },
  {
    icon: BsSliders,
    name: "Filtered service results",
    status: "Filters ready",
    detail:
      "The service and city become search filters. In AutoKonekt the driver can open the matching listings and compare providers.",
  },
];
const stepTime = 1500;
const streamStart = stepTime * 4;
const streamTime = 2950;
const duration = streamStart + streamTime;
const transferTime = 420;
const emptyNode = "circle(0% at 50% 0%)";
const fullNode = "circle(100% at 50% 0%)";
const drainedNode = "circle(0% at 50% 100%)";
const link =
  "inline-flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-portfolio text-sm text-white/75 hover:text-white";

export function AssistantDemo({ open }: { open: (index: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(ref, { once: true, amount: 0.25 });
  const [question, setQuestion] = useState(0);
  const [run, setRun] = useState(0);
  const [elapsed, setElapsed] = useState(0);
  const [inspected, inspect] = useState<number | null>(null);
  const example = examples[question];
  const finished = !!reduced || elapsed >= duration;
  const current = finished ? 5 : Math.min(4, Math.floor(elapsed / stepTime));
  const words = example.reply.slice(
    0,
    Math.floor(
      (example.reply.length * Math.max(0, elapsed - streamStart)) /
        (duration - streamStart),
    ),
  );
  useEffect(() => {
    if (!visible || finished) return;
    const start = performance.now();
    let timer: number;
    function tick() {
      const time = performance.now() - start;
      setElapsed(time);
      if (time < duration) {
        const delay = time < streamStart ? stepTime - (time % stepTime) : 50;
        timer = window.setTimeout(tick, Math.ceil(delay));
      }
    }
    timer = window.setTimeout(tick, stepTime);
    return () => window.clearTimeout(timer);
  }, [visible, run, finished]);
  function start(i: number) {
    setQuestion(i);
    setElapsed(0);
    setRun((v) => v + 1);
    inspect(null);
  }
  return (
    <div
      ref={ref}
      role="group"
      aria-label="AI assistant example"
      className="relative col-span-full grid min-w-0 items-center gap-y-10 min-[951px]:grid-cols-[47%_8%_45%]"
    >
      <div
        aria-hidden
        className="pointer-events-none absolute -inset-x-[10%] -inset-y-[30%] bg-[radial-gradient(ellipse_at_38%_48%,#133c3080,transparent_64%)] [mask-image:linear-gradient(to_right,transparent,#000_22%)]"
      />
      <div className="relative rounded-2xl border border-solid border-white/15 bg-[#090f10] px-[6%] py-5">
        <div className="flex items-center justify-between gap-2 border-0 border-b border-solid border-white/10 pb-4 text-sm">
          <span className="flex items-center gap-2 font-semibold">
            <BsStars className="text-xl text-[#79d86a]" />
            AutoKonekt AI
          </span>
          <span className="text-xs text-white/60">Local simulation</span>
        </div>
        <div
          className="mt-5 flex flex-wrap gap-2"
          role="group"
          aria-label="Choose a question"
        >
          {examples.map(({ label }, i) => (
            <button
              key={label}
              type="button"
              aria-pressed={question === i}
              onClick={() => start(i)}
              className="min-h-10 cursor-pointer rounded-full border border-solid border-white/15 bg-transparent px-3 font-portfolio text-sm text-white/75 hover:border-white/50 aria-pressed:border-[#79d86a]/50 aria-pressed:bg-[#79d86a]/10 aria-pressed:text-[#a4e89d] phone:px-2 phone:text-xs"
            >
              {label}
            </button>
          ))}
        </div>
        <div className="pt-6 pb-4 text-[clamp(.95rem,1.15vw,1.18rem)] leading-relaxed">
          <motion.p
            key={run}
            initial={reduced ? false : { opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-0 mr-0 mb-6 ml-auto max-w-[82%] rounded-2xl rounded-br-sm bg-[#1c2926] px-4 py-3"
          >
            {example.question}
          </motion.p>
          <div className="mb-2 flex items-center gap-2 text-xs font-medium text-[#a4e89d]">
            <BsStars />
            {steps[current].status}
          </div>
          <div className="relative">
            <span aria-hidden className="invisible">
              {example.reply}
            </span>
            <span aria-hidden className="absolute inset-0">
              {finished ? example.reply : words}
              {!finished && (
                <span className="inline-block h-[1em] w-0.5 translate-y-0.5 bg-[#79d86a] motion-safe:animate-pulse" />
              )}
            </span>
            <span className="sr-only" role="status">
              {finished ? example.reply : steps[current].status}
            </span>
          </div>
          <motion.div
            initial={false}
            animate={{ opacity: finished ? 1 : 0, y: finished ? 0 : 5 }}
            aria-hidden={!finished}
            transition={{ duration: reduced ? 0 : 0.3 }}
            className="mt-4 flex flex-wrap gap-2 text-sm text-[#a4e89d]"
          >
            {[example.service, example.city].map((label, i) => (
              <span
                key={label}
                className="flex items-center gap-2 rounded-full bg-[#79d86a]/10 px-3 py-1"
              >
                {i ? <BsGeoAlt /> : <BsTools />}
                {label}
              </span>
            ))}
          </motion.div>
        </div>
        <div className="flex items-center justify-between gap-2">
          <button type="button" onClick={() => open(2)} className={link}>
            <BsArrowsFullscreen className="text-solar" />
            View assistant
          </button>
          {!reduced && (
            <button
              type="button"
              onClick={() => (finished ? start(question) : setElapsed(duration))}
              className={link}
            >
              {finished ? (
                <>
                  <BsArrowRepeat />
                  Replay
                </>
              ) : (
                "Skip"
              )}
            </button>
          )}
        </div>
      </div>
      <div
        aria-hidden
        className="relative h-px overflow-hidden bg-white/20 compact:hidden"
      >
        {visible && !finished && (
          <motion.div
            key={run}
            className="absolute inset-0 bg-linear-to-r from-transparent via-[#90ff88] to-transparent shadow-[0_0_8px_#79d86a]"
            animate={{ x: current >= 4 ? ["100%", "-100%"] : ["-100%", "100%"] }}
            transition={{ duration: stepTime / 1000, repeat: Infinity, ease: "linear" }}
          />
        )}
      </div>
      <div className="relative">
        <div className="mb-5 flex justify-between text-xs font-semibold uppercase tracking-[.14em] text-white/60">
          <span>Request flow</span>
          <span className="text-[#a4e89d]">0{current + 1} / 06</span>
        </div>
        {steps.map(({ icon: Icon, name, detail }, i) => {
          const selected = inspected === i;
          const live = current === i;
          const passed = current > i;
          const transferring = visible && live && !finished;
          const dwell = i === 4 ? streamTime : stepTime;
          return (
            <div key={name} className="relative pl-14">
              {i < steps.length - 1 && (
                <div
                  aria-hidden
                  className="absolute top-13 -bottom-3 left-5 w-1 -translate-x-1/2 overflow-hidden bg-white/10"
                >
                  <motion.div
                    key={run}
                    initial={{ y: passed ? "0%" : "-100%" }}
                    animate={{ y: passed || transferring ? "0%" : "-100%" }}
                    transition={
                      transferring
                        ? {
                            delay: (dwell - transferTime) / 1000,
                            duration: transferTime / 1000,
                            ease: "easeIn",
                          }
                        : { duration: 0 }
                    }
                    className="size-full rounded-b-full bg-[#79d86a] motion-safe:transition-opacity motion-safe:duration-500"
                    style={{ opacity: passed ? 0.4 : 1 }}
                  />
                </div>
              )}
              <button
                type="button"
                aria-current={live ? "step" : undefined}
                aria-expanded={selected}
                onClick={() => inspect(selected ? null : i)}
                className="group flex min-h-16 w-full cursor-pointer items-center justify-between gap-2 border-0 border-b border-solid border-white/10 bg-transparent p-0 text-left font-portfolio text-[clamp(1rem,1.45vw,1.45rem)] font-medium tracking-tight text-white hover:text-[#a4e89d]"
              >
                <span
                  className={
                    "absolute left-0 top-3 grid size-10 place-items-center overflow-hidden rounded-full bg-[#0b1512] ring-1 motion-safe:transition-[color,box-shadow] motion-safe:duration-500 " +
                    (live
                      ? "text-white shadow-[0_0_24px_#79d86a55] ring-[#79d86a]"
                      : passed
                        ? "text-[#a4e89d] ring-[#79d86a]/40"
                        : "text-white/55 ring-white/20")
                  }
                >
                  <Icon />
                  <motion.span
                    key={run}
                    aria-hidden
                    initial={{ clipPath: reduced && live ? fullNode : emptyNode }}
                    animate={{
                      clipPath: live ? fullNode : passed ? drainedNode : emptyNode,
                    }}
                    transition={{
                      duration: reduced ? 0 : 0.55,
                      ease: live ? "easeOut" : "easeInOut",
                    }}
                    className="absolute inset-0 grid place-items-center bg-[#79d86a] text-black"
                  >
                    <Icon />
                  </motion.span>
                </span>
                <span className="motion-safe:transition-colors motion-safe:duration-300 group-aria-[current=step]:text-[#a4e89d]">
                  {name}
                </span>
                {selected ? (
                  <BsDash className="text-solar" />
                ) : (
                  <BsPlus className="text-white/50 group-hover:text-solar" />
                )}
              </button>
              {selected && (
                <motion.p
                  initial={reduced ? false : { opacity: 0, y: 4 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="m-0 max-w-[52ch] py-4 text-[clamp(.9rem,1vw,1.05rem)] leading-relaxed text-white/70"
                >
                  {detail}
                </motion.p>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

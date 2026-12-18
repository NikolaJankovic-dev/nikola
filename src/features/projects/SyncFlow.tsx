import { useEffect, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BsCalendar3, BsPhone } from "react-icons/bs";

const stages = [
  [
    "PostgreSQL",
    "Stores the workshop’s reservations",
    "Booking saved",
    "Cancellation saved",
  ],
  [
    "ElectricSQL",
    "Syncs changes to the partner app",
    "Sending the new booking",
    "Sending the cancellation",
  ],
  [
    "TanStack DB",
    "Updates the local schedule",
    "Adding the appointment",
    "Releasing the slot",
  ],
];
const stepSeconds = 0.85;

function Connection({ active, complete }: { active: boolean; complete: boolean }) {
  return (
    <div aria-hidden className="relative mx-auto h-7 w-px bg-white/20">
      <motion.div
        initial={false}
        animate={{ scaleY: active || complete ? 1 : 0 }}
        transition={{ duration: active ? stepSeconds : 0, ease: "easeInOut" }}
        className="absolute inset-y-0 -left-px w-[3px] origin-top rounded-full bg-[#90e185] shadow-[0_0_10px_#79d86a88]"
      />
    </div>
  );
}

export function SyncFlow() {
  const reduced = useReducedMotion();
  const [booked, setBooked] = useState(false);
  const [step, setStep] = useState(0);
  const busy = step > 0;
  useEffect(() => {
    if (!step) return;
    const timer = window.setTimeout(
      () => {
        if (step > stages.length || reduced) {
          setBooked((value) => !value);
          setStep(0);
        } else setStep(step + 1);
      },
      reduced ? 0 : stepSeconds * 1000,
    );
    return () => window.clearTimeout(timer);
  }, [step, reduced]);
  return (
    <div
      role="group"
      aria-label="Booking sync demo"
      className="min-w-0 bg-[radial-gradient(ellipse_at_center,#11342d,transparent_70%)]"
    >
      <div className="mb-3 flex items-center justify-between text-xs text-white/60">
        <span className="flex items-center gap-2">
          <BsPhone /> Driver app
        </span>
        Local simulation
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-solid border-white/15 bg-[#090f10] p-4">
        <div className="font-medium">
          Oil change
          <div className="mt-1 text-sm text-white/65">10:30 – 11:30 · Bay 2</div>
        </div>
        <button
          type="button"
          disabled={busy}
          onClick={() => setStep(1)}
          className="min-h-11 cursor-pointer rounded-full border-0 bg-[#90e185] px-4 font-portfolio text-sm font-semibold text-black transition-colors hover:bg-[#b6f0ad] disabled:cursor-wait disabled:bg-white/15 disabled:text-white"
        >
          {busy ? "Syncing…" : booked ? "Cancel booking" : "Book slot"}
        </button>
      </div>
      {stages.map(([name, detail, add, remove], i) => {
        const active = step === i + 2;
        return (
          <div key={name}>
            <Connection active={step === i + 1} complete={step > i + 1} />
            <div
              className={
                "mx-auto w-[88%] rounded-xl border border-solid py-3 text-center motion-safe:transition-colors motion-safe:duration-300 " +
                (active
                  ? "border-[#90e185]/65 bg-[#142a22]"
                  : "border-white/15 bg-[#081110]/80")
              }
            >
              <div className="text-[clamp(1.1rem,1.5vw,1.5rem)] font-medium tracking-tight">
                {name}
              </div>
              <div
                className={
                  "mt-1 text-sm " + (active ? "text-[#b6f0ad]" : "text-white/65")
                }
              >
                {active ? (booked ? remove : add) : detail}
              </div>
            </div>
          </div>
        );
      })}
      <Connection active={step === stages.length + 1} complete={false} />
      <div className="rounded-xl border border-solid border-white/15 bg-[#090f10] p-4">
        <div className="mb-3 flex items-center justify-between text-xs text-white/60">
          <span className="flex items-center gap-2">
            <BsCalendar3 /> Partner schedule
          </span>{" "}
          Bay 2
        </div>
        <div role="status" className="flex items-center gap-4 text-sm">
          <span className="tabular-nums text-white/70">10:30</span>
          <motion.span
            key={String(booked)}
            initial={reduced ? false : { opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            className={
              "flex-1 rounded-lg px-3 py-3 " +
              (booked ? "bg-[#16352d] text-[#b6f0d5]" : "bg-white/5 text-white/60")
            }
          >
            {booked ? "Oil change · 60 min" : "Available"}
          </motion.span>
        </div>
      </div>
    </div>
  );
}

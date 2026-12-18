import { useProjectReturn } from "../features/projects/useProjectReturn";
import { AssistantDemo } from "../features/projects/AssistantDemo";
import { SyncFlow } from "../features/projects/SyncFlow";
import { Storefront } from "../features/projects/AutoExperience";
import { AutoHero, Chapter, AutoNavigation } from "../features/projects/AutoHero";
import AutoArchitecture from "../features/projects/AutoArchitecture";
import { AutoGallery } from "../features/projects/AutoGallery";
import { motion, useReducedMotion } from "motion/react";
import { lazy, Suspense } from "react";
import { Link } from "@tanstack/react-router";
import { useInView } from "motion/react";
import { createFileRoute } from "@tanstack/react-router";
import { useLayoutEffect, useRef, useState } from "react";

export const Route = createFileRoute("/projects_/autokonekt")({
  head: () => ({ meta: [{ title: "AutoKonekt — Nikola Jankovic" }] }),
  component: AutoKonekt,
});

const chapters = [
  {
    label: "Architecture",
    title: "Five apps, one codebase",
    text: "A driver books an appointment. The workshop sees it on a calendar. If something goes wrong, the operations team can trace it in the admin dashboard.",
    detail:
      "I set up a monorepo for all five apps. The three web apps share form controls and layouts built with shadcn/ui and Tailwind. Each can ship independently, so a change to the workshop calendar doesn’t hold up a storefront release.",
  },
  {
    label: "Customer experience",
    title: "Finding the right workshop",
    text: "A driver looking for tyres can start with a category. I built questionnaires that adapt to the service, then use the driver’s location to narrow the list of workshops.",
    detail:
      "Google Places handles address suggestions. Drivers can compare providers, add services to their cart and choose a time. I brought the same flow to the customer app using React Native, Expo and Expo Router.",
  },
  {
    label: "AI assistant",
    title: "From a symptom to a service",
    text: "I designed the assistant to turn a driver’s description into a service search. It narrows the list of workshops and leaves the choice to the driver.",
    detail:
      "Pick a question to follow it from the customer app to a filtered search. Select any step to see how I built it.",
  },
  {
    label: "Scheduling",
    title: "What counts as a free slot?",
    text: "A workshop can be open and still have no room for a particular job. A free bay only helps if it supports the service and is available for the entire appointment.",
    detail:
      "I built Shaduler to keep the grid separate from the workshop’s booking rules. Choose a service and duration below, then book a free slot. Select a booking to move it, or switch to a longer view to plan one bay’s week.",
  },
  {
    label: "Real-time sync",
    title: "Keeping the workshop in sync",
    text: "I built the customer and partner apps with React Native, Expo and Expo Router. The customer app follows the same discovery and booking flow as the storefront. For the partner app, the challenge was keeping the schedule current while staff were using it.",
    detail:
      "I used TanStack DB for local, reactive collections of reservations and blocked time. ElectricSQL syncs changes from PostgreSQL, so the schedule can respond to a new reservation without repeatedly polling the API. The backend team owned the Java services. I owned how the apps consumed and displayed those changes.",
  },
];

function AutoKonekt() {
  const [active, setActive] = useState<number | null>(null);
  const reduced = useReducedMotion();
  useLayoutEffect(() => {
    window.scrollTo(0, 0);
  }, []);
  useProjectReturn();
  return (
    <main className="min-h-dvh overflow-clip [container-type:inline-size] bg-black bg-[linear-gradient(black_100dvh,transparent_calc(100dvh_+_clamp(8rem,18vw,22rem))),radial-gradient(ellipse_75%_22%_at_74%_8%,#123530,transparent)] pb-12 font-portfolio text-white">
      <div className="sticky top-0 z-50 h-0">
        <AutoNavigation />
      </div>
      <div className="mx-auto w-[88%] max-w-[1460px]">
        <section className="relative h-dvh w-[100cqw] left-1/2 -translate-x-1/2">
          <picture className="pointer-events-none absolute inset-0 block bg-black">
            <source media="(orientation: portrait)" srcSet="/work/auto-mobile.webp" />
            <img
              className="block size-full object-cover object-top"
              src="/work/auto-web.webp"
              alt="AutoKonekt storefront"
            />
          </picture>
          <AutoHero setActive={setActive} reduced={!!reduced} />
        </section>
        {chapters.map(({ label, title, text, detail }, i) => (
          <motion.section
            key={label}
            id={
              i === 0
                ? "architecture"
                : i === 2
                  ? "assistant"
                  : i === 3
                    ? "scheduling"
                    : i === 4
                      ? "sync"
                      : undefined
            }
            initial={reduced ? false : { opacity: 0, y: 38 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.1 }}
            transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
            className="grid items-center gap-x-[8vw] gap-y-10 py-[clamp(4rem,7vw,8rem)] min-[951px]:grid-cols-2"
          >
            <div
              className={
                i === 3 || i === 2
                  ? "col-span-full grid gap-x-[8vw] min-[951px]:grid-cols-2 min-[951px]:[&>div:last-child]:col-start-2 min-[951px]:[&>div:last-child]:row-span-2 min-[951px]:[&>div:last-child]:row-start-1"
                  : i % 2
                    ? "min-[951px]:order-last"
                    : ""
              }
            >
              <Chapter label={label} number={i + 2} />
              <h2 className="m-0 max-w-[16ch] text-[clamp(2.4rem,4.65vw,5rem)] leading-[1.04] font-medium tracking-[-.065em]">
                {title.endsWith("?") ? title.slice(0, -1) : title}
                <span className="text-solar">{title.endsWith("?") ? "?" : "."}</span>
              </h2>
              <div className="max-w-[56ch] text-[clamp(1rem,1.28vw,1.3rem)] leading-relaxed tracking-tight">
                <p>{text}</p>
                <p className="mb-0 text-white/65">{detail}</p>
              </div>
            </div>
            {i === 0 ? (
              <AutoArchitecture />
            ) : i === 4 ? (
              <SyncFlow />
            ) : i === 3 ? (
              <figure className="col-span-full row-start-2 m-0 min-w-0">
                <Workshop />
                <figcaption className="mt-2 text-sm">
                  <Link
                    to="/projects/shaduler"
                    className="inline-flex min-h-11 items-center gap-2 text-solar no-underline hover:text-white"
                  >
                    Explore Shaduler <span aria-hidden>↗</span>
                  </Link>
                </figcaption>
              </figure>
            ) : i === 1 ? (
              <Storefront open={setActive} />
            ) : (
              <AssistantDemo open={setActive} />
            )}
          </motion.section>
        ))}
      </div>
      {active !== null && <AutoGallery start={active} close={() => setActive(null)} />}
    </main>
  );
}

const Schedule = lazy(() => import("../features/projects/Schedule"));
function Workshop() {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { once: true, margin: "500px 0px" });
  return (
    <div ref={ref} className="min-h-[650px]">
      {visible && (
        <Suspense fallback={<p>Loading schedule?</p>}>
          <Schedule />
        </Suspense>
      )}
    </div>
  );
}

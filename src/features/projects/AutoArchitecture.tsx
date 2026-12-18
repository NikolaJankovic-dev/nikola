import { useRef } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  type MotionValue,
} from "motion/react";
import { BsShop, BsCalendar3, BsBarChart, BsPhone, BsLayers } from "react-icons/bs";

const apps = [
  { name: "Storefront", icon: BsShop, x: 90, y: 96 },
  { name: "Partners", icon: BsCalendar3, x: 300, y: 96 },
  { name: "Admin", icon: BsBarChart, x: 510, y: 96 },
  { name: "Customer", icon: BsPhone, x: 158, y: 410 },
  { name: "Partner", icon: BsPhone, x: 442, y: 410 },
];

function Branch({
  app,
  progress,
  index,
}: {
  app: (typeof apps)[number];
  progress: MotionValue<number>;
  index: number;
}) {
  const { x, y, icon: Icon, name } = app;
  const top = y < 250;
  const start = index * 0.085;
  const length = useTransform(progress, [start, start + 0.42], [0, 1]);
  const opacity = useTransform(progress, [start + 0.29, start + 0.53], [0, 1]);
  const scale = useTransform(opacity, [0, 1], [0.85, 1]);
  const end = top ? y + 56 : y - 56;
  const mid = top ? 181 : 323;
  return (
    <>
      <svg
        className="pointer-events-none absolute inset-0 size-full"
        viewBox="0 0 600 500"
        aria-hidden
      >
        <motion.path
          d={`M300 250 C300 ${mid} ${x} ${mid} ${x} ${end}`}
          fill="none"
          stroke="#ff852e"
          strokeWidth="1.6"
          style={{ pathLength: length }}
        />
        <motion.circle cx={x} cy={end} r="4" fill="#ff852e" style={{ opacity }} />
      </svg>
      <motion.div
        style={{ left: x / 6 + "%", top: y / 5 + "%", opacity, scale }}
        className="absolute flex -translate-1/2 flex-col items-center gap-[1.15cqw] text-[max(12px,3cqw)] font-medium tracking-tight"
      >
        <Icon aria-hidden className="text-[4.8cqw] text-white/85" />
        {name}
      </motion.div>
    </>
  );
}

export default function AutoArchitecture() {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["center 84%", "center 50%"],
  });
  const drawing = useSpring(scrollYProgress, { stiffness: 65, damping: 17 });
  const progress = useTransform(drawing, (t) => (reduced ? 1 : t));
  return (
    <div
      ref={ref}
      role="group"
      aria-label="AutoKonekt monorepo"
      className="relative mx-auto aspect-[6/5] w-full max-w-[680px] [container-type:inline-size]"
    >
      <div
        aria-hidden
        className="absolute -inset-[12%] bg-[radial-gradient(ellipse_at_center,#12504666,transparent_66%)]"
      />
      <div
        aria-hidden
        className="absolute inset-0 bg-[radial-gradient(#ffffff24_1px,transparent_1px)] bg-size-[22px_22px] mask-[radial-gradient(ellipse,black,transparent_76%)]"
      />
      <div className="absolute inset-x-0 top-0 text-center text-[max(10px,2cqw)] font-semibold tracking-[.15em] text-white/65 uppercase">
        Web · TanStack Start
      </div>
      {apps.map((app, index) => (
        <Branch key={app.name} app={app} index={index} progress={progress} />
      ))}
      <div className="absolute top-1/2 left-1/2 flex -translate-1/2 items-center gap-[2cqw] rounded-[2cqw] border border-solid border-solar/50 bg-[#0c1716] px-[3cqw] py-[2cqw] whitespace-nowrap shadow-[0_0_45px_#ff852e14]">
        <BsLayers className="text-[5cqw] text-solar" />
        <div>
          <div className="text-[max(14px,3.6cqw)] font-semibold tracking-tight">
            AutoKonekt
          </div>
          <div className="text-[max(10px,2.3cqw)] text-white/65">
            pnpm workspaces + Turborepo
          </div>
        </div>
      </div>
      <div className="absolute inset-x-0 bottom-0 text-center text-[max(10px,2cqw)] font-semibold tracking-[.15em] text-white/65 uppercase">
        Mobile · React Native + Expo
      </div>
    </div>
  );
}

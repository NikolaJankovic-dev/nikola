import { BsArrowDown, BsArrowUp } from "react-icons/bs";
import { cn } from "../../lib/cn";
type Props = { page: boolean; phase: number; setPhase: (phase: number) => void };
export default function SectionNav({ page, phase, setPhase }: Props) {
  if (page) return null;
  return (
    <aside
      aria-label="Sections"
      className="absolute inset-x-[5%] bottom-[4dvh] z-30 flex items-center justify-between text-[clamp(.85rem,1vw,1.2rem)] font-medium phone:text-xs [&_button]:cursor-pointer [&_button]:border-0 [&_button]:bg-transparent [&_button]:p-0 [&_button]:text-inherit"
    >
      <button
        className="group flex h-11 items-center gap-3 phone:gap-1.5 [font:inherit] transition-colors hover:text-solar!"
        onClick={() => setPhase(phase === 4 ? 1 : phase + 1)}
      >
        {phase === 4 ? (
          <>
            <BsArrowUp className="text-solar transition-transform duration-300 motion-safe:group-hover:-translate-y-1" />
            Back to top
          </>
        ) : (
          <>
            <BsArrowDown className="text-solar transition-transform duration-300 motion-safe:group-hover:translate-y-1" />
            Scroll to explore
          </>
        )}
      </button>
      <div className="flex items-center gap-2 phone:gap-1">
        <span className="mr-[1vw] whitespace-nowrap tracking-[.04em] tabular-nums">
          0{phase} <span className="text-white/65">/ 04</span>
        </span>
        {["Portfolio", "Projects", "About me", "Contact"].map((name, i) => (
          <button
            key={name}
            aria-label={name}
            aria-current={phase === i + 1 ? "step" : undefined}
            onClick={() => setPhase(i + 1)}
            className="group h-11 w-[clamp(24px,3.25vw,70px)]"
          >
            <span
              className={cn(
                "block h-[2px] origin-left transition duration-500 ease-section group-focus-visible:scale-x-100",
                phase === i + 1
                  ? "bg-solar"
                  : "scale-x-75 bg-white/45 group-hover:scale-x-100 group-hover:bg-white",
              )}
            />
          </button>
        ))}
      </div>
    </aside>
  );
}

import { BsArrowDown, BsArrowUp } from "react-icons/bs";
import { cn } from "../../lib/cn";
type Props = { page: boolean; phase: number; setPhase: (phase: number) => void };
export default function SectionNav({ page, phase, setPhase }: Props) {
  if (page) return null;
  return (
    <aside
      aria-label="Sections"
      className="absolute inset-x-[5%] bottom-[4dvh] z-30 flex items-center justify-between text-[clamp(.85rem,1.15vw,1.4rem)] phone:text-xs [&_button]:cursor-pointer [&_button]:border-0 [&_button]:bg-transparent [&_button]:p-0 [&_button]:text-inherit"
    >
      <button
        className="flex items-center gap-2 font-[inherit] hover:text-solar!"
        onClick={() => setPhase(phase === 4 ? 1 : phase + 1)}
      >
        {phase === 4 ? (
          <>
            <BsArrowUp />
            Back to top
          </>
        ) : (
          <>
            <BsArrowDown />
            Scroll to explore
          </>
        )}
      </button>
      <div className="flex items-center gap-2">
        <span className="mr-[1vw] tabular-nums">
          0{phase} <span className="text-white/65">/ 04</span>
        </span>
        {["Portfolio", "Projects", "About me", "Contact"].map((name, i) => (
          <button
            key={name}
            aria-label={name}
            aria-current={phase === i + 1 ? "step" : undefined}
            onClick={() => setPhase(i + 1)}
            className="group h-10 w-[clamp(20px,3.6vw,75px)]"
          >
            <span
              className={cn(
                "block h-[2px] transition-colors duration-500 group-hover:bg-white",
                phase === i + 1 ? "bg-solar" : "bg-white/45",
              )}
            />
          </button>
        ))}
      </div>
    </aside>
  );
}

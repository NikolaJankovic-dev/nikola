import { cn } from "../../lib/cn";
type Props = { page: boolean; phase: number; setPhase: (phase: number) => void };
export default function SectionNav({ page, phase, setPhase }: Props) {
  return (
    <aside
      inert={page}
      aria-label="Sections"
      className={cn(
        "fixed top-0 left-[3vw] z-1 flex h-screen flex-col justify-center transition-all duration-500 ease-section",
        "compact:top-[95vh] compact:left-1/2 compact:w-1/2 compact:-translate-x-1/2 compact:flex-row compact:items-end compact:justify-around",
        page ? "w-0 compact:h-0" : "w-10 compact:h-[5vh]",
      )}
    >
      {["Portfolio", "Projects", "About me", "Contact"].map((name, i) => {
        const active = phase === i + 1;
        return (
          <button
            key={name}
            aria-label={name}
            aria-current={active ? "step" : undefined}
            onClick={() => setPhase(i + 1)}
            className={cn(
              "mb-10 h-[3px] cursor-pointer border-0 bg-foreground p-0 transition-all duration-500 ease-section compact:w-[3px]",
              active ? "w-full compact:h-full" : "w-3/5 compact:h-3/5",
            )}
          />
        );
      })}
    </aside>
  );
}

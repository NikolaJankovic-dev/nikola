import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemIndicator,
  SelectTrigger,
} from "@ui-sdk/react/select";
import { BsCheck2, BsChevronDown } from "react-icons/bs";

type Choice = { value: number; label: string; palette?: string };
const samples = [
  "bg-linear-to-br from-violet-300/50 to-violet-300/5 ring-1 ring-inset ring-violet-300/40",
  "border border-solid border-violet-300 shadow-[0_0_8px_#b69aff88]",
  "bg-violet-300",
  "bg-violet-300/20",
  "border border-dashed border-violet-300",
];

function ChoiceLabel({ choice, kind }: { choice: Choice; kind: string }) {
  const { value, label, palette } = choice;
  return (
    <>
      {palette && (
        <span aria-hidden className="flex shrink-0 items-center -space-x-1">
          {palette
            .split(" ")
            .filter((_, i) => i !== 1)
            .map((hex, i) => (
              <span
                key={i}
                className="size-3 rounded-full ring-1 ring-white/20"
                style={{ backgroundColor: "#" + hex }}
              />
            ))}
        </span>
      )}
      {kind === "finish" && (
        <span
          aria-hidden
          className={"box-border h-3.5 w-5 shrink-0 rounded " + samples[value]}
        />
      )}
      <span
        className={
          "truncate " +
          (kind === "font" ? ["font-portfolio", "font-serif", "font-mono"][value] : "")
        }
      >
        {label}
      </span>
    </>
  );
}

export function StudioSelect({
  label,
  kind,
  value,
  options,
  onChange,
}: {
  label: string;
  kind: string;
  value: number;
  options: Choice[];
  onChange: (value: number) => void;
}) {
  const choice = options.find((option) => option.value === value)!;
  return (
    <Select
      value={String(value)}
      onValueChange={(next) => {
        if (next !== null) onChange(Number(next));
      }}
    >
      <SelectTrigger
        aria-label={label}
        className="group flex h-11 w-full min-w-0 cursor-pointer items-center gap-2.5 rounded-xl border border-solid border-white/10 bg-white/[.045] px-3 font-portfolio text-sm text-white transition-colors outline-none hover:border-white/25 focus-visible:border-solar data-open:border-solar/65"
      >
        <ChoiceLabel choice={choice} kind={kind} />
        <BsChevronDown className="ml-auto shrink-0 text-xs text-white/55 group-data-open:rotate-180 group-data-open:text-solar motion-safe:transition-transform" />
      </SelectTrigger>
      <SelectContent
        align="start"
        alignItemWithTrigger={false}
        sideOffset={6}
        collisionPadding={12}
        className="z-[100] box-border max-h-[min(19rem,var(--available-height))] w-[var(--anchor-width)] overflow-y-auto overscroll-contain rounded-xl border border-solid border-white/15 bg-[#17171f] p-1.5 font-portfolio text-sm text-white/80 shadow-[0_18px_50px_#0009] outline-none [scrollbar-color:#494954_transparent] [scrollbar-width:thin] motion-safe:transition-opacity motion-safe:duration-150 starting:opacity-0"
      >
        {options.map((option) => (
          <SelectItem
            key={option.value}
            value={String(option.value)}
            label={option.label}
            className="flex min-h-10 cursor-pointer items-center gap-2.5 rounded-lg px-2 text-sm transition-colors outline-none select-none data-highlighted:bg-white/[.075] data-highlighted:text-white aria-selected:text-white"
          >
            <ChoiceLabel choice={option} kind={kind} />
            <SelectItemIndicator className="ml-auto flex shrink-0 text-base text-solar">
              <BsCheck2 />
            </SelectItemIndicator>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

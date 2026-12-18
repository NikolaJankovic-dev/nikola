import { useRef, useState, useEffect, useSyncExternalStore, Activity } from "react";
import { BsBookmark, BsBookmarkFill, BsArrowRight } from "react-icons/bs";
import {
  animate,
  motion,
  useInView,
  useReducedMotion,
  useMotionValue,
  useMotionValueEvent,
  useTransform,
} from "motion/react";
import { BsArrowLeft, BsPauseFill, BsPlayFill } from "react-icons/bs";
import { styles, StyledSchedule } from "./ScheduleStyles";
import { Chapter } from "./AutoHero";
import {
  Shaduler,
  ShadulerColumnsHeader,
  ShadulerCorner,
  ShadulerColumnHeader,
  ShadulerGrid,
  ShadulerTimeColumn,
  ShadulerCells,
  ShadulerTasksOverlay,
  ShadulerTask,
  calculateShadulerData,
  minutesToTime,
  timeToMinutes,
  useShadulerRangeSelect,
  type ShadulerRange,
  type ShadulerTaskData,
} from "../../components/ui/shaduler";

const talks: ShadulerTaskData[] = [
  { id: 1, column: 0, name: "Type in motion", startTime: "10:00", endTime: "11:00" },
  { id: 2, column: 0, name: "Design systems", startTime: "11:30", endTime: "12:30" },
  { id: 3, column: 1, name: "Local-first apps", startTime: "10:30", endTime: "11:30" },
  { id: 4, column: 1, name: "Beyond the DOM", startTime: "12:00", endTime: "13:00" },
];
const matches: ShadulerTaskData[] = [
  { id: 1, column: 0, name: "Reserved", startTime: "10:30", endTime: "11:30" },
  { id: 2, column: 1, name: "Reserved", startTime: "12:00", endTime: "13:00" },
];
const startHour = 10,
  endHour = 13,
  hourHeight = 104;
function ScheduleExample({ courts = false }: { courts?: boolean }) {
  const [saved, setSaved] = useState<(number | string)[]>([]);
  const [personal, setPersonal] = useState(false);
  const [reservations, setReservations] = useState(matches);
  const [choice, setChoice] = useState<ShadulerRange | null>(null);
  const gridRef = useRef<HTMLDivElement>(null);
  const { getCellProps, activeRange } = useShadulerRangeSelect({
    gridRef,
    hourHeight,
    startHour,
    endHour,
    timeInterval: 30,
    onSelect: setChoice,
  });
  const columns = (courts ? ["Court 01", "Court 02"] : ["Design", "Engineering"]).map(
    (label, id) => ({ label, id }),
  );
  const range = activeRange ?? choice;
  const conflict =
    range &&
    reservations.some(
      (task) =>
        task.column === range.columnId &&
        timeToMinutes(task.startTime) < range.endMinutes &&
        timeToMinutes(task.endTime) > range.startMinutes,
    );
  const selection = range && {
    id: "selection",
    column: range.columnId,
    name: conflict ? "Unavailable" : "Selected",
    startTime: minutesToTime(range.startMinutes),
    endTime: minutesToTime(range.endMinutes),
  };
  const tasks = courts
    ? reservations
    : talks.filter((t) => !personal || saved.includes(t.id));
  const calc = calculateShadulerData(columns, tasks, startHour, endHour, hourHeight, {
    timeColumnWidth: 52,
    minColumnWidth: 100,
  });
  function reset() {
    setReservations(matches);
    setChoice(null);
  }
  return (
    <div
      role="group"
      aria-label={courts ? "Court reservations" : "Conference agenda"}
      className={
        "min-w-0 overflow-hidden rounded-2xl " +
        (courts
          ? "bg-[#eff0e5] text-[#16352e]"
          : "bg-[#151517] text-white ring-1 ring-white/15")
      }
    >
      <div className="flex min-h-16 flex-wrap items-center justify-between gap-2 px-4 py-2">
        <span
          className={
            courts
              ? "font-serif text-2xl italic tracking-tight"
              : "text-lg font-extrabold tracking-tighter uppercase"
          }
        >
          {courts ? "Clay Club" : "FORM / 26"}
        </span>
        <button
          type="button"
          aria-pressed={courts ? undefined : personal}
          onClick={() => (courts ? reset() : setPersonal(!personal))}
          className={
            "min-h-9 cursor-pointer border-0 px-3 font-portfolio text-xs font-semibold " +
            (courts
              ? "rounded-full bg-[#d8e0d1] text-[#16352e]"
              : "bg-[#ff672d] text-black")
          }
        >
          {courts ? "Reset" : personal ? "All talks" : "My agenda (" + saved.length + ")"}
        </button>
      </div>
      <Shaduler className="h-auto rounded-none border-0 [&_[data-slot]]:border-0 [&_[data-slot=shaduler-time-slot]]:text-current [&_[data-slot=shaduler-time-slot]>span]:px-0 [&_[data-slot=shaduler-time-slot]>span]:text-xs">
        <ShadulerColumnsHeader
          gridTemplateColumns={calc.gridTemplateColumns}
          className={courts ? "bg-[#e0e6d9]" : "bg-white/5"}
        >
          <ShadulerCorner />
          {columns.map((column, i) => (
            <ShadulerColumnHeader
              key={i}
              column={column}
              columnIndex={i}
              className="px-0 text-xs"
            />
          ))}
        </ShadulerColumnsHeader>
        <ShadulerGrid
          ref={gridRef}
          gridTemplateColumns={calc.gridTemplateColumns}
          gridTemplateRows={calc.gridTemplateRows}
          className="select-none"
        >
          <ShadulerTimeColumn
            rows={calc.rows}
            hourHeight={hourHeight}
            className="opacity-60"
          />
          <ShadulerCells
            columns={columns}
            rows={calc.rows}
            hourHeight={hourHeight}
            cellProps={{
              className: courts
                ? "cursor-crosshair ring-1 ring-[#18332b]/10"
                : "ring-1 ring-white/10",
              ...(courts ? { ...getCellProps(), timeInterval: 30 } : {}),
            }}
            getCellPropsFor={({ row, column }) =>
              courts
                ? {
                    tabIndex: 0,
                    onKeyDown: (e) => {
                      if (e.key === "Enter" || e.key === " ") {
                        e.preventDefault();
                        setChoice({
                          columnId: column.id,
                          startMinutes: row.startMinutes,
                          endMinutes: row.startMinutes + 30,
                        });
                      }
                    },
                  }
                : {}
            }
          />
          {selection && courts && (
            <div
              aria-hidden
              className={
                "pointer-events-none absolute z-20 grid place-items-center rounded-lg text-xs font-bold " +
                (conflict ? "bg-red-200/90 text-red-950" : "bg-[#c3ee7b]")
              }
              style={{
                gridColumn: Number(selection.column) + 2,
                gridRow: "1 / -1",
                top: (timeToMinutes(selection.startTime) / 60 - startHour) * hourHeight,
                height:
                  ((timeToMinutes(selection.endTime) -
                    timeToMinutes(selection.startTime)) *
                    hourHeight) /
                  60,
                left: 3,
                right: 3,
              }}
            >
              {selection.name}
            </div>
          )}
          <ShadulerTasksOverlay
            columns={columns}
            taskPositions={calc.taskPositions}
            startHour={startHour}
            endHour={endHour}
            hourHeight={hourHeight}
          >
            {(positions) =>
              columns.flatMap((column, i) =>
                positions[column.id].map((position) => {
                  const t = position.task;
                  const chosen = saved.includes(t.id);
                  return (
                    <ShadulerTask
                      key={t.id}
                      task={t}
                      position={position}
                      columnIndex={i}
                      totalColumns={2}
                      className="p-1"
                      aria-pressed={courts ? undefined : chosen}
                      onClick={
                        courts
                          ? undefined
                          : () => {
                              setSaved(
                                chosen
                                  ? saved.filter((id) => id !== t.id)
                                  : [...saved, t.id],
                              );
                              if (personal && saved.length === 1) setPersonal(false);
                            }
                      }
                    >
                      <span
                        className={
                          "flex h-full flex-col justify-center gap-1 overflow-hidden px-2 text-xs font-semibold transition-colors sm:px-3 sm:text-sm " +
                          (courts
                            ? t.name === "Reserved"
                              ? "rounded-xl bg-[#dbe0d6] text-[#63746b]"
                              : "rounded-xl bg-[#184c39] text-white"
                            : chosen
                              ? "bg-[#ff672d] text-black"
                              : "bg-[#27272a] hover:bg-[#37373b]")
                        }
                      >
                        {!courts &&
                          (chosen ? (
                            <BsBookmarkFill aria-hidden />
                          ) : (
                            <BsBookmark className="text-[#ff7942]" aria-hidden />
                          ))}
                        {t.name}
                        <span className="text-[11px] font-normal tabular-nums opacity-80">
                          {t.startTime} – {t.endTime}
                        </span>
                      </span>
                    </ShadulerTask>
                  );
                }),
              )
            }
          </ShadulerTasksOverlay>
        </ShadulerGrid>
      </Shaduler>
      <div className="flex min-h-16 items-center justify-between gap-2 px-4 text-sm">
        <span role="status">
          {courts
            ? selection
              ? conflict
                ? "Choose a free time"
                : selection.startTime +
                  " – " +
                  selection.endTime +
                  " · €" +
                  ((timeToMinutes(selection.endTime) -
                    timeToMinutes(selection.startTime)) /
                    60) *
                    24
              : reservations.length > 2
                ? "Court booked · Local demo"
                : "€24 / hour · Local demo"
            : personal && !saved.length
              ? "Open All talks to save a session."
              : saved.length + " of 4 talks saved"}
        </span>
        {courts && (
          <button
            type="button"
            disabled={!selection || !!conflict}
            onClick={() => {
              if (selection && !conflict) {
                setReservations([
                  ...reservations,
                  { ...selection, id: crypto.randomUUID(), name: "Your match" },
                ]);
                setChoice(null);
              }
            }}
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-full border-0 bg-[#184c39] px-4 font-portfolio text-white disabled:opacity-40"
          >
            Book <BsArrowRight />
          </button>
        )}
      </div>
    </div>
  );
}
const count = styles.length + 2;
const numbers = Array.from({ length: count }, (_, i) => i);
function subscribe(fn: () => void) {
  const query = matchMedia("(min-width: 960px)");
  query.addEventListener("change", fn);
  return () => query.removeEventListener("change", fn);
}
function wide() {
  return matchMedia("(min-width: 960px)").matches;
}
const control =
  "grid size-10 place-items-center rounded-full border border-solid border-white/20 bg-transparent text-base text-white hover:text-solar hover:border-solar cursor-pointer";
export function ScheduleExamples({ onRemix }: { onRemix: (index: number) => void }) {
  const ref = useRef<HTMLDivElement>(null);
  const visible = useInView(ref, { amount: 0.25 });
  const shown = useSyncExternalStore(subscribe, wide, () => false) ? 2 : 1;
  const reduced = useReducedMotion();
  const [paused, setPaused] = useState(false);
  const [hover, setHover] = useState(false);
  const [focus, setFocus] = useState(false);
  const position = useMotionValue(0);
  const x = useTransform(position, (value) => -value * 100 + "%");
  const [anchor, setAnchor] = useState(0);
  const index = ((anchor % count) + count) % count;
  const target = useRef<number | null>(null);
  const [touching, setTouching] = useState(false);
  useMotionValueEvent(position, "change", (value) => {
    const nearest = Math.round(value);
    if (nearest !== anchor) setAnchor(nearest);
  });
  const touch = useRef<{ x: number; y: number } | null>(null);
  function move(delta: number) {
    const next = (target.current ?? Math.round(position.get())) + delta;
    target.current = next;
    animate(position, next, {
      duration: reduced ? 0 : 0.55,
      ease: [0.22, 0.7, 0.3, 1],
      onComplete: () => {
        target.current = null;
      },
    });
  }
  useEffect(() => {
    if (!visible || paused || hover || focus || touching || reduced) return;
    let frame: number;
    let previous = performance.now();
    function tick(now: number) {
      const elapsed = Math.max(0, Math.min(now - previous, 64));
      previous = now;
      if (target.current === null) {
        position.set(position.get() + elapsed / (shown === 2 ? 16000 : 12000));
      }
      frame = requestAnimationFrame(tick);
    }
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [position, shown, visible, paused, hover, focus, touching, reduced]);
  return (
    <section
      className="mt-[10vw]"
      aria-label="Shaduler use cases"
      aria-roledescription="carousel"
    >
      <Chapter number={2} label="Use cases" />
      <h2 className="m-0 text-[clamp(2.8rem,6vw,6rem)] leading-none font-medium tracking-[-.075em]">
        Same grid, different rules<span className="text-solar">.</span>
      </h2>
      <div className="mt-7 mb-4 flex items-center justify-end gap-3">
        {!reduced && (
          <button
            type="button"
            aria-label={paused ? "Play examples" : "Pause examples"}
            className={control}
            onClick={() => setPaused(!paused)}
          >
            {paused ? <BsPlayFill /> : <BsPauseFill />}
          </button>
        )}
        <button
          type="button"
          className={control}
          aria-label="Previous example"
          onClick={() => move(-1)}
        >
          <BsArrowLeft />
        </button>
        <button
          type="button"
          className={control}
          aria-label="Next example"
          onClick={() => move(1)}
        >
          <BsArrowRight />
        </button>
      </div>
      <div
        ref={ref}
        className="relative left-1/2 w-screen -translate-x-1/2 overflow-clip py-1 [mask-image:linear-gradient(to_right,transparent,black_6%,black_94%,transparent)]"
        onPointerMove={(e) => {
          if (e.pointerType === "mouse") setHover(true);
        }}
        onPointerLeave={() => setHover(false)}
        onFocusCapture={(e) => setFocus(e.target.matches(":focus-visible"))}
        onBlurCapture={(e) => {
          if (!e.currentTarget.contains(e.relatedTarget)) setFocus(false);
        }}
        onTouchCancel={() => setTouching(false)}
        onTouchStart={(e) => {
          setTouching(true);
          const t = e.touches[0];
          touch.current =
            e.touches.length === 1 &&
            !(e.target as Element).closest(
              "button,[role=button],[role=gridcell][tabindex]",
            )
              ? { x: t.clientX, y: t.clientY }
              : null;
        }}
        onTouchEnd={(e) => {
          setTouching(false);
          if (!touch.current) return;
          const dx = e.changedTouches[0].clientX - touch.current.x,
            dy = e.changedTouches[0].clientY - touch.current.y;
          touch.current = null;
          if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.5)
            move(dx < 0 ? 1 : -1);
        }}
      >
        <motion.div
          style={{ x }}
          className="ml-[6%] grid w-[88%] will-change-transform min-[960px]:w-[44%]"
        >
          {numbers.map((i) => {
            // Recycle each card offscreen while the track keeps moving across laps.
            const offset = ((i - index + count + 3) % count) - 3;
            const nearby = offset >= -1 && offset <= shown;
            return (
              <div
                key={i}
                inert={!nearby}
                style={{ transform: "translateX(" + (anchor + offset) * 100 + "%)" }}
                className="col-start-1 row-start-1 box-border flex min-w-0 flex-col px-1 min-[960px]:px-4"
              >
                {i < 2 ? (
                  <Activity mode={nearby ? "visible" : "hidden"}>
                    <p className="mt-0 mb-5 flex-1 text-base leading-relaxed text-[#bbb9cf]">
                      {i === 0
                        ? "Save talks, then open My agenda to see your picks."
                        : "Drag across free slots to price a match, or tap for 30 minutes."}
                    </p>
                    <ScheduleExample courts={i === 1} />
                  </Activity>
                ) : (
                  <StyledSchedule style={styles[i - 2]} index={i - 2} nearby={nearby} />
                )}
                {nearby && (
                  <button
                    type="button"
                    onClick={() => onRemix(i)}
                    className="mt-3 inline-flex min-h-10 cursor-pointer items-center gap-2 self-start border-0 bg-transparent p-0 font-portfolio text-sm text-white/75 hover:text-solar"
                  >
                    Remix this <BsArrowRight className="text-solar" />
                  </button>
                )}
              </div>
            );
          })}
        </motion.div>
      </div>
    </section>
  );
}

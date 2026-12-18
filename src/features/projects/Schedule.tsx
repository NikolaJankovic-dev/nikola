import { useEffect, useRef, useState } from "react";
import {
  animate,
  AnimatePresence,
  motion,
  useInView,
  useReducedMotion,
} from "motion/react";
import { BsArrowCounterclockwise, BsTools } from "react-icons/bs";
import {
  Shaduler,
  ShadulerContent,
  ShadulerColumnsHeader,
  ShadulerColumnHeader,
  ShadulerCorner,
  ShadulerGrid,
  ShadulerTimeColumn,
  ShadulerCell,
  ShadulerTasksOverlay,
  ShadulerTask,
  calculateShadulerData,
  minutesToTime,
  timeToMinutes,
  useShadulerTaskDrag,
  useShadulerTaskResize,
  composeShadulerTaskProps,
  type ShadulerTaskData,
} from "../../components/ui/shaduler";

const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const services = [
  { name: "Oil change", bays: [0, 1], color: "bg-[#16352d] text-[#b6f0d5]" },
  { name: "Tyres", bays: [1, 2], color: "bg-[#192e46] text-[#bfdcff]" },
  { name: "Diagnostics", bays: [0, 2], color: "bg-[#3b2a1e] text-[#ffd4a5]" },
];
const startHour = 8,
  endHour = 13,
  timeColumnWidth = 62;
type Booking = ShadulerTaskData & { bay: number; day: number };
const changes: ({ add: Booking } | { cancel: string })[] = [
  {
    add: {
      id: "oil",
      day: 0,
      bay: 1,
      column: 1,
      name: "Oil change",
      startTime: "11:30",
      endTime: "12:30",
    },
  },
  { cancel: "0-0-1" },
  {
    add: {
      id: "tyres",
      day: 0,
      bay: 2,
      column: 2,
      name: "Tyres",
      startTime: "10:00",
      endTime: "11:00",
    },
  },
  { cancel: "0-1-0" },
  {
    add: {
      id: "diagnostics",
      day: 0,
      bay: 0,
      column: 0,
      name: "Diagnostics",
      startTime: "10:30",
      endTime: "11:30",
    },
  },
  { cancel: "oil" },
];
function seed(playground: boolean): Booking[] {
  return days.flatMap((_, day) =>
    [0, 1, 2].flatMap((bay) =>
      [0, 1].map((slot) => {
        const start = 480 + slot * 150 + ((day + bay * 2 + slot) % 3) * 30;
        const name = playground
          ? ["Design review", "Prototype", "Planning"][(bay + slot) % 3]
          : services.filter((s) => s.bays.includes(bay))[slot].name;
        return {
          id: [day, bay, slot].join("-"),
          name,
          bay,
          day,
          column: bay,
          startTime: minutesToTime(start),
          endTime: minutesToTime(start + 60),
        };
      }),
    ),
  );
}
const pill =
  "cursor-pointer rounded-full border border-solid border-white/15 bg-transparent px-3 py-2 font-portfolio text-sm text-white/75 hover:border-white/30 aria-pressed:border-current aria-pressed:bg-white/5 aria-pressed:text-[var(--accent)]";
export default function Schedule({
  playground = false,
  compact = false,
  onCompactChange,
}: {
  playground?: boolean;
  compact?: boolean;
  onCompactChange?: (compact: boolean) => void;
}) {
  const [bookings, setBookings] = useState(() => seed(playground));
  const [service, setService] = useState(0);
  const [duration, setDuration] = useState(60);
  const [view, setView] = useState(1);
  const [bay, setBay] = useState(0);
  const [selected, setSelected] = useState<Booking | null>(null);
  const [preview, setPreview] = useState<Booking | null>(null);
  const [message, setMessage] = useState("");
  const gridRef = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const visible = useInView(gridRef, { amount: 0.5 });
  const [demo, setDemo] = useState(playground ? changes.length : 0);
  function stopDemo() {
    setDemo(changes.length);
  }
  useEffect(() => {
    const change = changes[demo];
    if (!visible || reduced || !change) return;
    const timer = window.setTimeout(
      () => {
        const adding = "add" in change;
        const booking = adding
          ? change.add
          : bookings.find((b) => b.id === change.cancel);
        if (booking) {
          setBookings(
            adding ? [...bookings, booking] : bookings.filter((b) => b.id !== booking.id),
          );
          setMessage(
            [
              adding ? "New booking" : "Cancelled",
              booking.name,
              booking.startTime + " – " + booking.endTime,
              "Bay " + (booking.bay + 1),
            ].join(" · "),
          );
        }
        setDemo(demo + 1);
      },
      demo === 0 ? 850 : 1550,
    );
    return () => window.clearTimeout(timer);
  }, [visible, reduced, demo, bookings]);
  const [hourHeight, setHourHeight] = useState(compact ? 72 : 96);
  const currentHeight = useRef(hourHeight);
  useEffect(() => {
    const target = compact ? 72 : 96;
    if (currentHeight.current === target) return;
    const animation = animate(currentHeight.current, target, {
      duration: reduced ? 0 : 0.38,
      ease: [0.22, 1, 0.36, 1],
      onUpdate(value) {
        currentHeight.current = value;
        setHourHeight(value);
      },
    });
    return () => animation.stop();
  }, [compact, reduced]);
  const resources = playground ? ["Alex", "Sam", "Jo"] : ["Bay 1", "Bay 2", "Bay 3"];
  const columns = (view === 1 ? resources : days.slice(0, view)).map((label, id) => ({
    id,
    label,
  }));
  const tasks = bookings.flatMap((b) => {
    const task = preview?.id === b.id ? preview : b;
    if (task.day >= view || (view > 1 && task.bay !== bay)) return [];
    return [{ ...task, column: view === 1 ? task.bay : task.day }];
  });
  const calc = calculateShadulerData(columns, tasks, startHour, endHour, hourHeight, {
    timeColumnWidth,
    minColumnWidth: playground ? 88 : 108,
  });
  function allowed(b: Booking) {
    return (
      (playground || services.some((s) => s.name === b.name && s.bays.includes(b.bay))) &&
      timeToMinutes(b.endTime) <= endHour * 60 &&
      timeToMinutes(b.startTime) >= startHour * 60 &&
      !bookings.some(
        (other) =>
          other.id !== b.id &&
          other.bay === b.bay &&
          other.day === b.day &&
          other.startTime < b.endTime &&
          other.endTime > b.startTime,
      )
    );
  }
  function place(b: Booking, action = "Moved") {
    if (!allowed(b)) {
      setMessage("That slot is unavailable. Try another time or column.");
      return;
    }
    const moving = bookings.some((t) => t.id === b.id);
    setBookings((prev) =>
      moving
        ? prev.map((t) => (t.id === b.id ? b : t))
        : [...prev, { ...b, id: crypto.randomUUID() }],
    );
    setSelected(null);
    setMessage(
      (moving ? action : "Booked") +
        " · " +
        b.name +
        " · " +
        days[b.day] +
        " " +
        b.startTime +
        " – " +
        b.endTime +
        " · " +
        resources[b.bay],
    );
  }
  function moved(
    id: string | number,
    update: Pick<Booking, "column" | "startTime" | "endTime">,
  ) {
    return {
      ...bookings.find((t) => t.id === id)!,
      ...update,
      bay: view === 1 ? Number(update.column) : bay,
      day: view === 1 ? 0 : Number(update.column),
    };
  }
  const { getTaskDragProps } = useShadulerTaskDrag({
    gridRef,
    columns,
    hourHeight,
    timeColumnWidth,
    startHour,
    endHour,
    timeInterval: 30,
    onDrag: (id, data) => setPreview(moved(id, data)),
    onDragEnd: (id, data) => {
      setPreview(null);
      place(moved(id, data));
    },
  });
  const { getResizeProps } = useShadulerTaskResize({
    hourHeight,
    endHour,
    timeInterval: 30,
    minDurationMinutes: 30,
    onResize: (id, data) =>
      setPreview({ ...bookings.find((b) => b.id === id)!, ...data }),
    onResizeEnd: (id, data) => {
      setPreview(null);
      place({ ...bookings.find((b) => b.id === id)!, ...data }, "Resized");
    },
  });
  function clear() {
    setSelected(null);
    setMessage("");
  }
  function choices(
    label: string,
    items: string[],
    value: number,
    change: (i: number) => void,
  ) {
    return (
      <div
        role="group"
        aria-label={label}
        className={
          playground
            ? "flex flex-wrap gap-1.5 [&_button]:motion-safe:transition-colors [&_button]:duration-300"
            : "flex rounded-lg bg-black/35 p-1 ring-1 ring-white/10"
        }
      >
        {items.map((item, i) => (
          <button
            key={item}
            type="button"
            className={
              playground
                ? pill
                : "min-h-9 cursor-pointer rounded-md border-0 bg-transparent px-2.5 font-portfolio text-sm whitespace-nowrap text-white/55 transition-colors hover:text-white aria-pressed:bg-white/10 aria-pressed:text-white sm:px-4"
            }
            aria-pressed={value === i}
            onClick={() => {
              clear();
              change(i);
            }}
          >
            {item}
          </button>
        ))}
      </div>
    );
  }
  return (
    <div
      role="group"
      aria-label={playground ? "Shaduler playground" : "Workshop schedule"}
      onPointerDownCapture={stopDemo}
      onFocusCapture={stopDemo}
      onKeyDownCapture={stopDemo}
      className={
        "min-w-0 rounded-2xl border border-solid border-white/15 bg-[#090f10] text-white " +
        (playground
          ? "[--accent:#c5b7ff] bg-[#0d0d18]! [&_[data-shaduler-resize-handle]>div]:mx-auto [&_[data-shaduler-resize-handle]>div]:w-5 [&_[data-shaduler-resize-handle]>div]:bg-white/40"
          : "[--accent:#90e185]")
      }
    >
      <div className="flex flex-wrap items-center justify-between gap-4 p-5">
        {playground ? (
          choices("Density", ["Roomy", "Compact"], Number(compact), (i) =>
            onCompactChange?.(!!i),
          )
        ) : (
          <label className="flex h-11 items-center gap-3 rounded-lg bg-white/5 px-3 ring-1 ring-white/10 focus-within:ring-[var(--accent)]">
            <BsTools aria-hidden className="text-[var(--accent)]" />
            <select
              aria-label="Service"
              value={service}
              onChange={(event) => {
                const i = Number(event.target.value);
                clear();
                setService(i);
                setBay(services[i].bays[0]);
              }}
              className="cursor-pointer border-0 bg-transparent pr-3 font-portfolio text-sm font-semibold text-white outline-none [color-scheme:dark]"
            >
              {services.map((item, i) => (
                <option key={item.name} value={i} className="bg-[#111919]">
                  {item.name}
                </option>
              ))}
            </select>
          </label>
        )}
        {choices(
          "Duration",
          [30, 60, 90].map((m) => m + " min"),
          duration / 30 - 1,
          (i) => setDuration((i + 1) * 30),
        )}
        {!playground &&
          choices("View", ["1 day", "3 days", "7 days"], [1, 3, 7].indexOf(view), (i) =>
            setView([1, 3, 7][i]),
          )}
      </div>
      <div className="flex flex-wrap items-center justify-between gap-3 px-5 pb-4 text-sm">
        {view > 1 && choices("Workstation", resources, bay, setBay)}
        <span
          role="status"
          className={
            playground || selected || message ? "text-[var(--accent)]" : "text-white/60"
          }
        >
          {selected
            ? "Choose a free slot to move " + selected.name
            : message ||
              (playground
                ? "Drag a session or pick a free slot to add one."
                : "Drag a booking to move it, or select a free slot to book.")}
        </span>
        {selected && (
          <button
            type="button"
            className="cursor-pointer border-0 bg-transparent p-0 font-portfolio text-sm text-rose-300 hover:text-rose-100"
            onClick={() => {
              setBookings((previous) => previous.filter((b) => b.id !== selected.id));
              setMessage(
                "Cancelled · " +
                  selected.name +
                  " · " +
                  selected.startTime +
                  " · " +
                  resources[selected.bay],
              );
              setSelected(null);
            }}
          >
            {playground ? "Remove session" : "Cancel booking"}
          </button>
        )}
        <button
          type="button"
          className={
            playground
              ? pill
              : "inline-flex min-h-9 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-portfolio text-sm text-white/60 hover:text-white"
          }
          onClick={() => {
            clear();
            setBookings(seed(playground));
          }}
        >
          {!playground && <BsArrowCounterclockwise aria-hidden />} Reset
        </button>
      </div>
      <Shaduler className="h-auto rounded-b-2xl rounded-t-none border-0 border-t border-solid border-white/10 [&_[data-slot]]:border-0 [&_[data-slot=shaduler-time-column]]:bg-[#090f10] [&_[data-slot=shaduler-corner]]:bg-[#090f10]">
        <ShadulerContent
          className={playground ? "overflow-x-auto overflow-y-hidden" : undefined}
        >
          <ShadulerColumnsHeader
            className="bg-[#111919]"
            gridTemplateColumns={calc.gridTemplateColumns}
          >
            <ShadulerCorner />
            {columns.map((column, i) => (
              <ShadulerColumnHeader
                key={i}
                column={column}
                columnIndex={i}
                className="px-1"
              >
                {column.label}
              </ShadulerColumnHeader>
            ))}
          </ShadulerColumnsHeader>
          <ShadulerGrid
            ref={gridRef}
            gridTemplateColumns={calc.gridTemplateColumns}
            gridTemplateRows={calc.gridTemplateRows}
          >
            <ShadulerTimeColumn
              rows={calc.rows}
              hourHeight={hourHeight}
              className="text-white/60"
            />
            {calc.rows.map((row, r) =>
              columns.map((column, c) => (
                <ShadulerCell
                  key={r + "-" + c}
                  hour={row.hour}
                  hourIndex={r}
                  columnIndex={c}
                  column={column}
                  className="hover:bg-transparent"
                  hourHeight={hourHeight}
                >
                  {[0, 30].map((offset) => {
                    const start = row.hour * 60 + offset;
                    const length = selected
                      ? timeToMinutes(selected.endTime) -
                        timeToMinutes(selected.startTime)
                      : duration;
                    const slot = {
                      id: selected?.id ?? "new",
                      name:
                        selected?.name ??
                        (playground ? "New session" : services[service].name),
                      day: view === 1 ? 0 : c,
                      bay: view === 1 ? c : bay,
                      column: c,
                      startTime: minutesToTime(start),
                      endTime: minutesToTime(start + length),
                    };
                    const covered =
                      selected &&
                      selected.day === slot.day &&
                      selected.bay === slot.bay &&
                      slot.startTime >= selected.startTime &&
                      slot.startTime < selected.endTime;
                    const free = !covered && allowed(slot);
                    return (
                      <button
                        type="button"
                        key={offset}
                        aria-label={
                          column.label +
                          " " +
                          slot.startTime +
                          " " +
                          (free ? "available" : "unavailable")
                        }
                        disabled={!free}
                        onClick={() => place(slot)}
                        className={
                          playground
                            ? "group/slot block h-1/2 w-full border-0 border-t border-r border-solid border-white/10 bg-transparent p-0 font-portfolio text-xs text-[#bbb1dc] motion-safe:transition-colors enabled:cursor-pointer enabled:hover:bg-[#a996ff]/[.04] disabled:bg-white/[.025] disabled:text-transparent"
                            : "group/slot relative block h-1/2 w-full border-0 border-l border-t border-solid border-white/10 bg-transparent p-0 font-portfolio text-xs enabled:cursor-pointer even:border-t-dashed even:border-t-white/5"
                        }
                      >
                        {playground ? (
                          free && (
                            <span className="opacity-0 group-hover/slot:opacity-100 group-focus-visible/slot:opacity-100">
                              + {slot.startTime}
                            </span>
                          )
                        ) : (
                          <span
                            aria-hidden
                            className="pointer-events-none absolute inset-1 grid place-items-center rounded-md bg-white/[.035] font-medium text-white/90 tabular-nums opacity-0 group-disabled/slot:text-white/55 motion-safe:duration-100 motion-safe:transition-opacity group-hover/slot:opacity-100 group-focus-visible/slot:opacity-100"
                          >
                            {free ? slot.startTime + " – " + slot.endTime : "Unavailable"}
                          </span>
                        )}
                      </button>
                    );
                  })}
                </ShadulerCell>
              )),
            )}
            <ShadulerTasksOverlay
              taskPositions={calc.taskPositions}
              columns={columns}
              startHour={startHour}
              endHour={endHour}
              hourHeight={hourHeight}
            >
              {(positions) => (
                <AnimatePresence key={view + "-" + bay} initial={false}>
                  {columns.flatMap((column, c) =>
                    positions[column.id].map((position) => {
                      const task = position.task;
                      return (
                        <ShadulerTask
                          key={task.id}
                          task={task}
                          position={position}
                          columnIndex={c}
                          totalColumns={columns.length}
                          {...composeShadulerTaskProps(
                            getTaskDragProps(task),
                            playground && getResizeProps(task),
                          )}
                          onClick={() => {
                            setMessage("");
                            setSelected(selected?.id === task.id ? null : task);
                          }}
                          onPointerCancel={() => setPreview(null)}
                          className={playground ? "p-0.5" : "p-1"}
                        >
                          <motion.span
                            initial={
                              reduced
                                ? false
                                : { opacity: 0, scale: 0.95, y: playground ? 0 : 10 }
                            }
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={
                              reduced || playground
                                ? undefined
                                : {
                                    opacity: 0,
                                    scale: 0.96,
                                    y: -8,
                                    transition: { duration: 0.25 },
                                  }
                            }
                            transition={
                              playground ? undefined : { duration: 0.32, ease: "easeOut" }
                            }
                            className={
                              "flex h-full flex-col justify-center overflow-hidden rounded-lg border-0 border-solid px-2 text-xs " +
                              (playground
                                ? "gap-0.5 pb-2 sm:px-4 sm:text-sm "
                                : "gap-0.5 transition-colors hover:brightness-125 sm:px-4 sm:text-sm ") +
                              (preview?.id === task.id && !allowed(task)
                                ? "bg-red-950 text-red-200"
                                : selected?.id === task.id
                                  ? "bg-[var(--accent)] text-black"
                                  : playground
                                    ? [
                                        "bg-[#392e73] text-[#e2dbff]",
                                        "bg-[#193956] text-[#b6dfff]",
                                        "bg-[#4b273d] text-[#ffc5db]",
                                      ][c]
                                    : services.find((s) => s.name === task.name)?.color)
                            }
                          >
                            <strong className="truncate">{task.name}</strong>
                            <span
                              className={
                                playground ? "" : "text-xs tabular-nums opacity-70"
                              }
                            >
                              {task.startTime} – {task.endTime}
                            </span>
                          </motion.span>
                        </ShadulerTask>
                      );
                    }),
                  )}
                </AnimatePresence>
              )}
            </ShadulerTasksOverlay>
          </ShadulerGrid>
        </ShadulerContent>
      </Shaduler>
    </div>
  );
}

import { useRef, useState } from "react";
import { motion, useReducedMotion } from "motion/react";
import { BsPlus, BsTrash } from "react-icons/bs";
import {
  Shaduler,
  ShadulerColumnsHeader,
  ShadulerColumnHeader,
  ShadulerCorner,
  ShadulerGrid,
  ShadulerTimeColumn,
  ShadulerCells,
  ShadulerTask,
  ShadulerTasksOverlay,
  calculateShadulerData,
  composeShadulerTaskProps,
  useShadulerTaskDrag,
  useShadulerTaskResize,
  minutesToTime,
  type ShadulerTaskData as Task,
} from "../../components/ui/shaduler";
import { presets, type Studio } from "./studioConfig";

function columnsFor(s: Studio) {
  return [...presets[s.id][1].split("|"), "Studio C", "Studio D"]
    .slice(0, s.columns)
    .map((label, id) => ({ label, id }));
}
function card(s: Studio, i: number) {
  const accent = s.colors[2 + (i % 2)],
    tint =
      accent +
      Math.round(s.opacity * 2.55)
        .toString(16)
        .padStart(2, "0");
  return {
    color: s.finish === 2 ? s.colors[0] : accent,
    borderRadius: s.radius,
    background: [
      `linear-gradient(125deg,${tint},${accent}08)`,
      accent + "10",
      accent,
      tint,
      "transparent",
    ][s.finish],
    border: [
      "1px solid " + accent + "44",
      "1px solid " + accent,
      "none",
      "none",
      "1px dashed " + accent,
    ][s.finish],
    boxShadow: `0 0 ${s.glow / 3}px ${accent}${Math.round(s.glow * 1.3)
      .toString(16)
      .padStart(2, "0")}`,
  };
}
function surface(s: Studio) {
  return {
    backgroundColor: s.colors[0],
    color: s.colors[1],
    fontFamily: ["inherit", "Georgia, serif", "monospace"][s.font],
  };
}
export function snippet(s: Studio) {
  const json = (value: unknown) => JSON.stringify(value, null, 2);
  return [
    'import { calculateShadulerData } from "@/components/ui/shaduler"',
    "const columns = " + json(columnsFor(s)),
    "const tasks = " + json(s.tasks.filter((t) => Number(t.column) < s.columns)),
    "const grid = calculateShadulerData(columns, tasks, " +
      [s.start, s.start + 3, s.height].join(", ") +
      ", { timeColumnWidth: 52, minColumnWidth: 86 })",
    "const surfaceStyle = " + json(surface(s)),
    "const taskStyles = " + json([card(s, 0), card(s, 1)]),
    "const options = " +
      json({
        timeInterval: s.interval,
        drag: s.Drag,
        resize: s.Resize,
        create: s.Create,
        overlap: s.Overlap,
        avatars: s.Avatars,
        status: s.Status,
        motion: s.Motion,
      }),
  ].join("\n\n");
}
export function StudioCalendar({
  s,
  update,
}: {
  s: Studio;
  update: (patch: Partial<Studio>) => void;
}) {
  const gridRef = useRef<HTMLDivElement>(null);
  const [preview, setPreview] = useState<Task | null>(null);
  const [selected, select] = useState<Task["id"] | null>(null);
  const [message, say] = useState("");
  const reduced = useReducedMotion();
  const columns = columnsFor(s);
  const tasks = s.tasks
    .filter((t) => Number(t.column) < s.columns)
    .map((t) => (preview?.id === t.id ? preview : t));
  const current = tasks.find((t) => t.id === selected);
  const grid = calculateShadulerData(columns, tasks, s.start, s.start + 3, s.height, {
    timeColumnWidth: 52,
    minColumnWidth: 86,
  });
  function commit(task: Task) {
    setPreview(null);
    if (
      !s.Overlap &&
      s.tasks.some(
        (t) =>
          t.id !== task.id &&
          task.column === t.column &&
          t.startTime < task.endTime &&
          t.endTime > task.startTime,
      )
    ) {
      say("That slot is taken. Enable overlap or try a different time.");
      return;
    }
    const exists = s.tasks.some((t) => t.id === task.id);
    if (!exists && s.tasks.length >= 24) {
      say("Remove a session to add another.");
      return;
    }
    update({
      tasks: exists
        ? s.tasks.map((t) => (t.id === task.id ? task : t))
        : [...s.tasks, task],
    });
    select(task.id);
    say("");
  }
  function change(id: Task["id"], patch: Partial<Task>) {
    return { ...s.tasks.find((t) => t.id === id)!, ...patch };
  }
  const options = {
    hourHeight: s.height,
    endHour: s.start + 3,
    timeInterval: s.interval,
  };
  const { draggingTaskId, getTaskDragProps } = useShadulerTaskDrag({
    ...options,
    gridRef,
    columns,
    timeColumnWidth: 52,
    startHour: s.start,
    onDrag: (id, d) => setPreview(change(id, d)),
    onDragEnd: (id, d) => commit(change(id, d)),
  });
  const { resizingTaskId, getResizeProps } = useShadulerTaskResize({
    ...options,
    minDurationMinutes: 15,
    onResize: (id, d) => setPreview(change(id, d)),
    onResizeEnd: (id, d) => commit(change(id, d)),
  });
  function add(column: number, at: number) {
    commit({
      id: crypto.randomUUID(),
      column,
      name: "New session",
      startTime: minutesToTime(at),
      endTime: minutesToTime(Math.min(at + s.interval, (s.start + 3) * 60)),
    });
  }
  const editingTask = draggingTaskId !== null || resizingTaskId !== null;
  const animated = s.Motion && !reduced;
  return (
    <div
      role="group"
      aria-label="Custom calendar"
      style={surface(s)}
      className={
        "min-w-0 overflow-hidden rounded-2xl ring-1 ring-white/15 " +
        (animated ? "transition-colors duration-300" : "")
      }
    >
      <div className="flex min-h-16 items-center justify-between gap-2 px-5">
        <strong className="text-xl tracking-tight">{presets[s.id][0]}</strong>
        <span className="text-xs opacity-70">{tasks.length} sessions</span>
      </div>
      <div className="overflow-x-auto">
        <Shaduler
          style={{ minWidth: 52 + 86 * s.columns }}
          className="h-auto rounded-none border-0 [&_[data-slot]]:border-0 [&_[data-slot=shaduler-time-slot]>span]:px-0 [&_[data-slot=shaduler-time-slot]>span]:text-xs"
        >
          <ShadulerColumnsHeader
            gridTemplateColumns={grid.gridTemplateColumns}
            className="bg-current/5"
          >
            <ShadulerCorner />
            {columns.map((c) => (
              <ShadulerColumnHeader
                key={c.id}
                column={c}
                columnIndex={c.id}
                className="px-0 text-xs"
              />
            ))}
          </ShadulerColumnsHeader>
          <ShadulerGrid
            ref={gridRef}
            gridTemplateColumns={grid.gridTemplateColumns}
            gridTemplateRows={grid.gridTemplateRows}
          >
            <ShadulerTimeColumn
              rows={grid.rows}
              hourHeight={s.height}
              className="opacity-65"
            />
            <ShadulerCells
              columns={columns}
              rows={grid.rows}
              hourHeight={s.height}
              cellProps={{ className: "ring-1 ring-current/10 hover:bg-transparent" }}
              getCellPropsFor={({ row, column }) => ({
                children:
                  s.Create &&
                  !editingTask &&
                  Array.from({ length: 60 / s.interval }, (_, i) => {
                    const at = row.startMinutes + i * s.interval;
                    return (
                      <button
                        key={i}
                        type="button"
                        aria-label={"Add " + column.label + " at " + minutesToTime(at)}
                        onClick={() => add(Number(column.id), at)}
                        style={{ height: (100 * s.interval) / 60 + "%" }}
                        className="grid w-full cursor-pointer place-items-center border-0 bg-transparent p-0 text-inherit opacity-0 motion-safe:transition-opacity hover:bg-current/[.07] hover:opacity-50 focus-visible:opacity-100"
                      >
                        <BsPlus />
                      </button>
                    );
                  }),
              })}
            />
            <ShadulerTasksOverlay
              columns={columns}
              taskPositions={grid.taskPositions}
              startHour={s.start}
              endHour={s.start + 3}
              hourHeight={s.height}
            >
              {(positions) =>
                columns.flatMap(({ id }) =>
                  positions[id].map((pos) => {
                    const t = pos.task;
                    const active = t.id === draggingTaskId || t.id === resizingTaskId;
                    const highlighted = editingTask ? active : current === t;
                    return (
                      <ShadulerTask
                        key={t.id}
                        task={t}
                        aria-pressed={highlighted}
                        position={pos}
                        columnIndex={id}
                        totalColumns={s.columns}
                        {...composeShadulerTaskProps(
                          s.Drag && getTaskDragProps(t),
                          s.Resize && getResizeProps(t),
                        )}
                        onPointerCancel={() => setPreview(null)}
                        onClick={() => {
                          select(current === t ? null : t.id);
                          say("");
                        }}
                        className="p-0.5 data-[dragging]:z-30"
                        style={{
                          transition: animated
                            ? `left ${active ? 155 : 260}ms cubic-bezier(.22,1,.36,1), width 260ms cubic-bezier(.22,1,.36,1), top 125ms ease-out, height 125ms ease-out`
                            : undefined,
                        }}
                      >
                        <motion.div
                          initial={animated ? { opacity: 0, scale: 0.95 } : false}
                          animate={{ opacity: 1, scale: animated && active ? 0.975 : 1 }}
                          transition={{ duration: animated ? 0.18 : 0, ease: "easeOut" }}
                          style={card(s, id)}
                          className={
                            "box-border flex h-full items-center gap-2 overflow-hidden px-2 text-xs sm:px-3 sm:text-sm " +
                            (highlighted
                              ? "outline-2 -outline-offset-2 outline-solid outline-current "
                              : "") +
                            (animated
                              ? "transition-[background-color,color,border-radius,box-shadow] duration-300"
                              : "")
                          }
                        >
                          {highlighted && (
                            <motion.span
                              aria-hidden
                              initial={animated ? { scale: 0 } : false}
                              animate={{ scale: 1 }}
                              transition={{ duration: animated ? 0.18 : 0 }}
                              className="size-2 shrink-0 rounded-full bg-current ring-3 ring-current/20"
                            />
                          )}
                          {s.Avatars && (
                            <span className="grid size-6 shrink-0 place-items-center rounded-full bg-current/15 text-xs">
                              {t.name[0]}
                            </span>
                          )}
                          <span className="min-w-0 truncate font-semibold">
                            {t.name}
                            {pos.height >= 50 && (
                              <small className="mt-1 block truncate font-normal opacity-80">
                                {t.startTime} – {t.endTime}
                              </small>
                            )}
                          </span>
                          {s.Status && (
                            <span className="ml-auto shrink-0 text-xs">✓</span>
                          )}
                        </motion.div>
                      </ShadulerTask>
                    );
                  }),
                )
              }
            </ShadulerTasksOverlay>
          </ShadulerGrid>
        </Shaduler>
      </div>
      <div className="flex min-h-14 items-center justify-between gap-2 px-4 text-xs">
        <span role="status">
          {message ||
            (current
              ? current.name + " · " + current.startTime + " – " + current.endTime
              : s.Create
                ? "Pick a free slot to add a session."
                : "Select a session to see its details.")}
        </span>
        {current && (
          <button
            type="button"
            className="inline-flex min-h-10 cursor-pointer items-center gap-2 border-0 bg-transparent text-inherit"
            onClick={() => {
              update({ tasks: s.tasks.filter((t) => t !== current) });
              select(null);
              say("");
            }}
          >
            <BsTrash /> Remove
          </button>
        )}
      </div>
    </div>
  );
}

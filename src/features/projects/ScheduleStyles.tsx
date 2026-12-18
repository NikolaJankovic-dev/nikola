import { useState } from "react";
import { BsBookmark, BsCheck2, BsPlus } from "react-icons/bs";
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
} from "../../components/ui/shaduler";

const designs = {
  radio: [
    "font-bold tracking-tight text-2xl",
    "rounded-xl bg-linear-to-br from-current/20 to-current/5 ring-1 ring-inset ring-current/30",
  ],
  serif: [
    "font-serif italic text-2xl",
    "rounded-t-2xl rounded-b-md bg-current/10 text-center items-center font-serif",
  ],
  sport: [
    "font-black italic uppercase tracking-tighter text-2xl",
    "font-black uppercase italic bg-current/15 border-0 border-l-4 border-solid",
  ],
  mono: [
    "font-mono uppercase tracking-widest text-base",
    "font-mono border border-current/50 border-dashed bg-current/5",
  ],
  minimal: [
    "font-medium tracking-tight text-xl",
    "rounded-md bg-current/10 border-0 border-solid border-t-2",
  ],
};
const modes = {
  save: {
    hint: "Pick sessions to build your own programme.",
    unit: "saved",
    icon: BsBookmark,
  },
  book: {
    hint: "Choose a time. Pick another to switch your booking.",
    unit: "booked",
    icon: BsPlus,
  },
  check: {
    hint: "Mark tasks complete as you work through the day.",
    unit: "complete",
    icon: BsCheck2,
  },
};
type Style = [string, string, string, string, keyof typeof designs, keyof typeof modes];
// Name, column labels, task names, surface/text/accent colours, design and behaviour.
export const styles: Style[] = [
  [
    "Pulse FM",
    "Live|Replay",
    "Morning mix|Headliners|Deep cuts|After hours",
    "171327 f8edff ff5b9e c9a7ff",
    "radio",
    "save",
  ],
  [
    "Atelier",
    "Mia|Luca",
    "Haircut|Balayage|Blowout|Styling",
    "f6e7dc 382429 943f56 794925",
    "serif",
    "book",
  ],
  [
    "BASE CAMP",
    "Room A|Room B",
    "Warm-up|Strength|Mobility|Boxing",
    "19231a e8f3e9 cdff54 70e3af",
    "sport",
    "save",
  ],
  [
    "Orbit Ops",
    "Flight|Ground",
    "Telemetry|Uplink|Orbit check|Handover",
    "091d2c d2f6ff 39e4f4 7bafff",
    "mono",
    "check",
  ],
  [
    "Mornings",
    "Studio 1|Studio 2",
    "Pilates|Stretch|Yoga flow|Breathwork",
    "f4efdd 35422a 446b38 915321",
    "serif",
    "book",
  ],
  [
    "Cut / 04",
    "Edit|Sound",
    "Rough cut|Grading|Voiceover|Final mix",
    "1e1e20 faf8f3 ffb53d ff785d",
    "mono",
    "check",
  ],
  [
    "Blanc",
    "Room 1|Room 2",
    "Portrait|Still life|Editorial|Lookbook",
    "f5f6fb 202135 3c48bf 7f3785",
    "minimal",
    "book",
  ],
  [
    "NIGHT SHIFT",
    "Main|Garden",
    "Eclipse|Violet Air|Solstice|Echo Unit",
    "190e24 f9e8ff d780ff 7aeeec",
    "radio",
    "save",
  ],
  [
    "Field notes",
    "Walks|Talks",
    "Birdwatching|Forest trail|Mushrooms|Plant care",
    "e5ebd8 223d32 28634e 83562a",
    "serif",
    "save",
  ],
  [
    "Jetway",
    "Gate 1|Gate 2",
    "OSL 320|MAD 801|LHR 419|BEG 105",
    "101b39 e6edff 82a3ff ffd461",
    "mono",
    "check",
  ],
  [
    "Laps",
    "Lane 1|Lane 2",
    "Freestyle|Sprints|Swim drills|Endurance",
    "dff5fa 143755 006581 324f99",
    "sport",
    "book",
  ],
  [
    "Forma",
    "Kiln|Wheel",
    "Glazing|Firing|Throwing|Trimming",
    "f2e3d8 432b22 993f21 81512e",
    "minimal",
    "check",
  ],
  [
    "SOUND LAB",
    "Booth A|Booth B",
    "Drums|Piano|Guitar|Vocals",
    "131916 e7fff0 57fba2 e2f682",
    "radio",
    "book",
  ],
  [
    "Palette",
    "Hall A|Hall B",
    "Watercolour|Collage|Sketching|Printmaking",
    "fbeaf4 50243e a62d66 643f9b",
    "serif",
    "save",
  ],
  [
    "Dispatch",
    "North|South",
    "Pick up|Delivery|Inventory|Restock",
    "261d13 fff7ed ffb450 f3da83",
    "sport",
    "check",
  ],
  [
    "Stack Conf",
    "Stage 1|Stage 2",
    "Server UI|Routing|State sync|Testing",
    "141225 f6f4ff a697ff 65c7fa",
    "mono",
    "save",
  ],
  [
    "Court Side",
    "Indoor|Outdoor",
    "Doubles|Coaching|Practice|Singles",
    "e3f4d4 17342b 28621e 93491b",
    "sport",
    "book",
  ],
  [
    "Lumen",
    "Set A|Set B",
    "Lighting|Camera test|Filming|Wrap",
    "f3f1ed 28231c 694923 3f516c",
    "minimal",
    "check",
  ],
  [
    "The Archive",
    "Poetry|Fiction",
    "New voices|Open mic|Short stories|Book club",
    "271e28 ffeae0 fcaea3 dcc990",
    "serif",
    "save",
  ],
  [
    "Frequency",
    "Desk A|Desk B",
    "Podcast|Mastering|Live set|Recording",
    "102329 dcfbff 62e4db ffa0bb",
    "radio",
    "check",
  ],
  [
    "North Hub",
    "Oak|Pine",
    "Team sync|Workshop|Interviews|Kickoff",
    "e1ebff 1a304b 294ba4 594099",
    "minimal",
    "book",
  ],
  [
    "Rally",
    "Trail A|Trail B",
    "Hill climbs|Endurance|Warm-up|Time trial",
    "24171a fff3dc ff8161 ffda83",
    "sport",
    "save",
  ],
];
export function StyledSchedule({
  style,
  index,
  nearby,
}: {
  style: Style;
  index: number;
  nearby: boolean;
}) {
  const [picks, setPicks] = useState<number[]>([]);
  // Keep selections across laps without mounting every calendar grid.
  if (!nearby) return null;
  const [title, labels, names, palette, design, mode] = style;
  const [background, color, ...accents] = palette.split(" ").map((hex) => "#" + hex);
  const columns = labels.split("|").map((label, id) => ({ id, label }));
  const { icon: Icon, hint, unit } = modes[mode];
  const startHour = [10, 9, 8, 12][index % 4],
    endHour = startHour + 3;
  const tasks = names.split("|").map((name, id) => {
    const column = Math.floor(id / 2);
    const start = startHour * 60 + (id % 2) * 90 + ((column + index) % 2) * 30;
    return {
      id,
      column,
      name,
      startTime: minutesToTime(start),
      endTime: minutesToTime(start + 60),
    };
  });
  const grid = calculateShadulerData(columns, tasks, startHour, endHour, 104, {
    timeColumnWidth: 52,
    minColumnWidth: 100,
  });
  const [logo, card] = designs[design];
  return (
    <>
      <p className="mt-0 mb-5 flex-1 text-base leading-relaxed text-[#bbb9cf]">{hint}</p>
      <div
        role="group"
        aria-label={title}
        style={{ background, color }}
        className="overflow-hidden rounded-2xl"
      >
        <div className="flex min-h-16 items-center justify-between gap-2 px-4 py-2">
          <span className={logo}>{title}</span>
          <button
            type="button"
            className="min-h-9 cursor-pointer rounded-full border-0 bg-transparent px-3 font-portfolio text-xs text-inherit ring-1 ring-current/30 hover:bg-current/10"
            onClick={() => setPicks([])}
          >
            Reset
          </button>
        </div>
        <Shaduler className="h-auto rounded-none border-0 [&_[data-slot]]:border-0 [&_[data-slot=shaduler-time-slot]>span]:px-0 [&_[data-slot=shaduler-time-slot]>span]:text-xs">
          <ShadulerColumnsHeader
            gridTemplateColumns={grid.gridTemplateColumns}
            className="bg-current/5"
          >
            <ShadulerCorner />
            {columns.map((col, i) => (
              <ShadulerColumnHeader
                key={i}
                columnIndex={i}
                column={col}
                className="px-0 text-xs"
              />
            ))}
          </ShadulerColumnsHeader>
          <ShadulerGrid
            gridTemplateColumns={grid.gridTemplateColumns}
            gridTemplateRows={grid.gridTemplateRows}
          >
            <ShadulerTimeColumn
              rows={grid.rows}
              hourHeight={104}
              className="opacity-60"
            />
            <ShadulerCells
              columns={columns}
              rows={grid.rows}
              hourHeight={104}
              cellProps={{ className: "ring-1 ring-current/10" }}
            />
            <ShadulerTasksOverlay
              columns={columns}
              taskPositions={grid.taskPositions}
              startHour={startHour}
              endHour={endHour}
              hourHeight={104}
            >
              {(positions) =>
                columns.flatMap(({ id }, i) =>
                  positions[id].map((pos) => {
                    const task = pos.task;
                    const active = picks.includes(task.id);
                    return (
                      <ShadulerTask
                        key={task.id}
                        position={pos}
                        task={task}
                        columnIndex={i}
                        totalColumns={columns.length}
                        aria-pressed={active}
                        className="p-1"
                        onClick={() =>
                          setPicks(
                            active
                              ? picks.filter((p) => p !== task.id)
                              : mode === "book"
                                ? [task.id]
                                : [...picks, task.id],
                          )
                        }
                      >
                        <span
                          style={{
                            color: active ? background : accents[i],
                            backgroundColor: active ? accents[i] : undefined,
                          }}
                          className={
                            "flex h-full flex-col justify-center gap-1 overflow-hidden px-2 text-xs transition-colors hover:bg-current/20 sm:px-3 sm:text-sm " +
                            card
                          }
                        >
                          {active ? <BsCheck2 aria-hidden /> : <Icon aria-hidden />}
                          <span
                            className={active && mode === "check" ? "line-through" : ""}
                          >
                            {task.name}
                          </span>
                          <span className="text-[11px] font-normal tabular-nums opacity-80">
                            {task.startTime} – {task.endTime}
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
        <div
          role="status"
          className="flex min-h-16 items-center justify-between gap-3 px-4 text-sm"
        >
          {mode === "book" && picks.length
            ? tasks[picks[0]].name + " · " + tasks[picks[0]].startTime + " booked"
            : picks.length + " of 4 " + unit}
          <span aria-hidden className="flex gap-1">
            {tasks.map((t) => (
              <span
                key={t.id}
                className="h-1 w-4 rounded-full bg-current"
                style={{ opacity: picks.includes(t.id) ? 1 : 0.18 }}
              />
            ))}
          </span>
        </div>
      </div>
    </>
  );
}

import { styles } from "./ScheduleStyles";
import {
  minutesToTime,
  timeToMinutes,
  type ShadulerTaskData,
} from "../../components/ui/shaduler";

export const presets = [
  [
    "FORM / 26",
    "Design|Engineering",
    "Type in motion|Design systems|Local-first apps|Beyond the DOM",
    "151517 ffffff ff672d ff9966",
    "minimal",
  ],
  [
    "Clay Club",
    "Court 01|Court 02",
    "Reserved|Reserved",
    "eff0e5 16352e 184c39 526c57",
    "serif",
  ],
  ...styles,
];
export const finishes = ["Glass", "Neon", "Block", "Minimal", "Outline"];
export const fonts = ["Sans", "Serif", "Mono"];
export const flags = [
  "Drag",
  "Resize",
  "Create",
  "Overlap",
  "Avatars",
  "Status",
  "Motion",
] as const;
export function preset(id: number) {
  const [, , titles, colors, design] = presets[id];
  const start = id < 2 ? 10 : [10, 9, 8, 12][(id - 2) % 4];
  const tasks = titles.split("|").map((name, i) => {
    const column = id === 1 ? i : Math.floor(i / 2);
    const minutes =
      start * 60 +
      (id === 1 ? 30 + i * 90 : (i % 2) * 90 + ((column + Math.max(0, id - 2)) % 2) * 30);
    return {
      id: i,
      column,
      name,
      startTime: minutesToTime(minutes),
      endTime: minutesToTime(minutes + 60),
    };
  });
  return {
    id,
    start,
    tasks: tasks as ShadulerTaskData[],
    colors: colors.split(" ").map((c) => "#" + c),
    finish: (
      { radio: 0, mono: 4, serif: 3, sport: 2, minimal: 3 } as Record<string, number>
    )[design],
    font: design === "mono" ? 2 : design === "serif" ? 1 : 0,
    radius: design === "mono" || id === 0 ? 0 : 12,
    glow: design === "radio" ? 45 : 0,
    opacity: 20,
    height: 104,
    columns: 2,
    interval: 30,
    Drag: true,
    Resize: true,
    Create: true,
    Overlap: true,
    Avatars: false,
    Status: false,
    Motion: true,
  };
}
export type Studio = ReturnType<typeof preset>;
export function shareLink(s: Studio) {
  const url = new URL(location.href);
  const titles = presets[s.id][2].split("|");
  url.hash = "studio";
  url.searchParams.set(
    "mix",
    [
      s.id,
      s.finish,
      s.font,
      s.radius,
      s.glow,
      s.opacity,
      s.height,
      s.columns,
      s.interval,
      ...s.colors.map((c) => c.slice(1)),
      flags.map((k) => Number(s[k])).join(""),
      ...s.tasks.map((t) =>
        [
          t.column,
          timeToMinutes(t.startTime),
          timeToMinutes(t.endTime),
          titles.indexOf(t.name) + 1,
        ].join("."),
      ),
    ].join("-"),
  );
  return url.href;
}
export function readMix(value: string): Studio | null {
  const parts = value.split("-");
  const [id, finish, font, radius, glow, opacity, height, columns, interval] = parts
    .slice(0, 9)
    .map(Number);
  const colors = parts.slice(9, 13),
    bits = parts[13];
  if (
    parts.length < 14 ||
    parts.length > 38 ||
    ![presets.length - 1, 4, 2, 24, 100, 60, 144, 4, 60].every((max, i) => {
      const n = Number(parts[i]);
      return Number.isInteger(n) && n >= 0 && n <= max;
    }) ||
    height < 72 ||
    columns < 1 ||
    ![15, 30, 60].includes(interval) ||
    !colors.every((c) => /^[a-f0-9]{6}$/i.test(c)) ||
    !/^[01]{7}$/.test(bits)
  )
    return null;
  const s = preset(id);
  flags.forEach((k, i) => (s[k] = bits[i] === "1"));
  const tasks: ShadulerTaskData[] = [];
  for (const encoded of parts.slice(14)) {
    const [column, a, b, n] = encoded.split(".").map(Number);
    if (
      ![column, a, b, n].every(Number.isInteger) ||
      column < 0 ||
      column > 3 ||
      a < s.start * 60 ||
      b > (s.start + 3) * 60 ||
      b - a < 15
    )
      return null;
    tasks.push({
      id: tasks.length,
      column,
      startTime: minutesToTime(a),
      endTime: minutesToTime(b),
      name: presets[id][2].split("|")[n - 1] ?? "New session",
    });
  }
  return {
    ...s,
    finish,
    font,
    radius,
    glow,
    opacity,
    height,
    columns,
    interval,
    colors: colors.map((c) => "#" + c),
    tasks,
  };
}

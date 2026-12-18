// The right edge is closer to the viewer. Compensate for perspective so
// both ends stay aligned with the console as the display flattens.
export function projection(depth: number) {
  const angle = depth * 10;
  const radians = (angle * Math.PI) / 180;
  const x = 1 / (Math.cos(radians) + Math.sin(radians));
  const y = x * Math.cos(radians);
  return "perspective(100cqw) rotateY(-" + angle + "deg) scale(" + x + "," + y + ")";
}
export const reflection =
  "linear-gradient(120deg,#0003,transparent 56%,#ffebce0c 80%,#0002)";

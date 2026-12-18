export const heroShade =
  "linear-gradient(to bottom, black, #000e 7%, transparent 21%, transparent 38%, #000c 58%, #000f 71%, black)";

export const cameraDuration = { enter: 860, exit: 980 };
export function animateHero(root: HTMLElement, phase: keyof typeof cameraDuration) {
  const exit = phase === "exit";
  const animations: Animation[] = [];
  function track(part: string, start: number, end: number, hidden: Keyframe) {
    const duration = cameraDuration[phase];
    for (const el of root.querySelectorAll('[data-part="' + part + '"]')) {
      animations.push(
        el.animate(
          [
            { opacity: 0, ...hidden },
            { opacity: 1, transform: "none", filter: "none" },
          ],
          {
            duration: (end - start) * duration,
            delay: (exit ? 1 - end : start) * duration,
            direction: exit ? "reverse" : "normal",
            easing: "cubic-bezier(.34, 0, .66, 1)",
            fill: "both",
          },
        ),
      );
    }
  }
  track("shade", 0.2, 0.88, {});
  track("heading", 0.36, 0.96, {});
  track("title", 0.29, 0.97, { transform: "scale(.965)", filter: "blur(6px)" });
  track("description", 0.4, 1, { transform: "scale(.98)", filter: "blur(5px)" });
  track("controls", 0.48, 1, {});
  return animations;
}

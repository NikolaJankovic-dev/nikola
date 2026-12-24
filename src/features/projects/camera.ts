import { projection, reflection } from "./projection";
import { animateHero, cameraDuration } from "./heroShade";

// Move both sticky layers around the screen's center. The front glass has its
// own projection so it can flatten without stretching the page underneath it.
export function moveCamera(
  reverse: boolean,
  done: () => void,
  calendar?: Element | null,
) {
  const screen = document.querySelector<HTMLElement>("[data-console-screen]");
  const hasHeroPreview = screen?.dataset.consoleScreen !== "0";
  const overlay = (
    hasHeroPreview ? screen : document.querySelector("[data-hero-template]")
  )
    ?.querySelector<HTMLElement>("[data-hero-overlay]")
    ?.cloneNode(true) as HTMLElement | undefined;
  const image = hasHeroPreview ? null : screen?.querySelector("img");
  const room = document.querySelector<HTMLElement>("[data-observatory]")?.parentElement;
  const sky = document.querySelector<HTMLElement>("[data-cabin]");
  const nav = document.querySelector("header");
  if (
    !overlay ||
    !screen ||
    (!hasHeroPreview && !image) ||
    !room ||
    !sky ||
    matchMedia("(prefers-reduced-motion: reduce)").matches
  ) {
    done();
    return;
  }
  if (calendar) overlay.querySelector(".shaduler-stage > div")?.replaceWith(calendar);
  const layer = document.createElement("div");
  layer.setAttribute("aria-hidden", "true");
  layer.dataset.camera = reverse ? "exit" : "enter";
  layer.style.cssText =
    "position:fixed;inset:0;z-index:1000;pointer-events:auto;touch-action:none;background:transparent;container-type:inline-size;will-change:transform;transform-origin:0 0";
  const width = document.documentElement.clientWidth,
    height = window.innerHeight;
  const portrait = matchMedia("(orientation: portrait)").matches;
  layer.style.width = width + "px";
  layer.style.height = height + "px";
  const surface = image ? new Image() : overlay;
  if (image && surface instanceof HTMLImageElement) {
    surface.src = image.currentSrc || image.src;
    surface.style.cssText =
      "display:block;width:100%;height:100%;transform-origin:center top;will-change:transform";
  }
  overlay.inert = true;
  const panel = document.createElement("div");
  panel.style.cssText =
    "position:absolute;inset:0;transform-origin:left center;overflow:hidden;background:black";
  const glass = document.createElement("div");
  glass.style.cssText = "position:absolute;inset:0;background:" + reflection;
  const content = document.createElement("div");
  content.style.cssText = "position:absolute;inset:0";
  content.append(surface, glass);
  if (image) content.append(overlay);
  panel.append(content);
  layer.append(panel);
  if (portrait) glass.hidden = true;
  const originalOverflow = document.documentElement.style.overflow;
  const gutter = document.documentElement.style.scrollbarGutter;
  if (window.innerWidth > width)
    document.documentElement.style.scrollbarGutter = "stable";
  document.documentElement.style.overflow = "hidden";
  document.body.append(layer);
  const layers = [room, sky];
  const animations: Animation[] = [];
  let stopped = false;
  let filled = false;
  const cleanup = () => {
    if (stopped) return;
    stopped = true;
    for (const animation of animations) animation.cancel();
    if (filled && !image) layer.replaceChildren(overlay);
    if (filled && image) {
      layer.replaceChildren(surface, overlay);
      surface.style.width = "100%";
      surface.style.height = "100%";
      surface.style.left = "0";
      surface.style.objectFit = "cover";
      surface.style.objectPosition = "top";
    }
    // Keep the last projected frame until the route has painted the same image.
    if (filled) requestAnimationFrame(() => requestAnimationFrame(() => layer.remove()));
    else layer.remove();
    screen.style.visibility = "";
    document.documentElement.style.overflow = originalOverflow;
    document.documentElement.style.scrollbarGutter = gutter;
  };
  const begin = () => {
    if (stopped) return;
    const r = screen.getBoundingClientRect();
    const dx = width / 2 - r.x - r.width / 2,
      dy = height / 2 - r.y - r.height / 2;
    const zoom = Math.max(width / r.width, height / r.height);
    const options: KeyframeAnimationOptions = {
      duration: reverse ? cameraDuration.exit : cameraDuration.enter,
      easing: reverse ? "cubic-bezier(.68,0,.62,1)" : "cubic-bezier(.44,0,.38,1)",
      direction: reverse ? "reverse" : "normal",
      fill: "both",
    };
    function play(el: Element, frames: Keyframe[]) {
      const animation = el.animate(frames, options);
      animations.push(animation);
      return animation;
    }
    // All tracks share one compositor timeline. Only the image crop is nonlinear.
    layers.forEach((el, i) => {
      const scale = 1 + (zoom - 1) * (i ? 0.72 : 1);
      play(el, [
        { transform: "translate(0px,0px) scale(1)" },
        { transform: `translate(${dx * scale}px,${dy * scale}px) scale(${scale})` },
      ]);
    });
    if (nav) play(nav, [{ opacity: 1 }, { opacity: 0, offset: 0.2 }, { opacity: 0 }]);
    const camera = play(layer, [
      {
        transform: `translate(${r.x}px,${r.y}px) scale(${r.width / width},${r.height / height})`,
      },
      { transform: "translate(0px,0px) scale(1,1)" },
    ]);
    // Size the texture at its final cover dimensions once. Only its transform
    // changes while the viewport and the panel have different aspect ratios.
    const ratio =
      image && image.naturalHeight
        ? image.naturalWidth / image.naturalHeight
        : width / height;
    const fullWidth = image ? Math.max(width, height * ratio) : width;
    surface.style.position = "relative";
    surface.style.left = "50%";
    if (hasHeroPreview) {
      surface.style.top = "50%";
      surface.style.transform = "translate(-50%, -50%)";
    }
    surface.style.width = fullWidth + "px";
    surface.style.height = fullWidth / ratio + "px";
    // Start on the products in the wide console window on portrait screens.
    const focus = portrait && screen.dataset.consoleScreen === "2" ? -15 : 0;
    const crop = Array.from({ length: 21 }, (_, i) => {
      const t = i / 20;
      const w = r.width + (width - r.width) * t;
      const h = r.height + (height - r.height) * t;
      const cover = Math.max(w, h * ratio) / fullWidth;
      return {
        transform: `translate(-50%, ${hasHeroPreview ? "-50%" : "0%"}) scale(${(cover * width) / w},${(cover * height) / h}) translateY(${focus * (1 - t)}%)`,
      };
    });
    play(surface, crop);
    // Project the bezel with the glass. Let the corners travel past the
    // viewport while keeping the hero at its exact destination dimensions.
    const scaleX = width / r.width;
    const scaleY = height / r.height;
    panel.style.borderRadius = `${12 * scaleX}px / ${12 * scaleY}px`;
    const rim = portrait ? "rgb(255 255 255 / 15%)" : "#524c44";
    panel.style.boxShadow = `0 0 0 ${(portrait ? 1 : 2) * scaleX}px ${rim}`;
    const frames = crop.map((_, i) => {
      const t = i / (crop.length - 1);
      // A third of the corner radius clears the viewport on both axes.
      const margin = 4 * t ** 6;
      const x = 1 + (2 * margin) / r.width;
      const y = 1 + (2 * margin) / r.height;
      const perspective = portrait ? "" : projection(1 - t);
      return {
        panel: {
          transform: `${perspective} translateX(${-margin * scaleX}px) scale(${x},${y})`,
        },
        content: { transform: `scale(${1 / x},${1 / y})` },
      };
    });
    play(
      panel,
      frames.map((frame) => frame.panel),
    );
    play(
      content,
      frames.map((frame) => frame.content),
    );
    if (!portrait) play(glass, [{ opacity: 1 }, { opacity: 0 }]);
    // Soften one small copy once. Both images follow the same crop throughout.
    const soft = document.createElement("canvas");
    const ctx = soft.getContext("2d", { alpha: false });
    if (ctx && image?.naturalWidth) {
      soft.width = Math.round(fullWidth / 4);
      soft.height = Math.round(soft.width / ratio);
      ctx.filter = "blur(0.85px)";
      ctx.drawImage(image, 0, 0, soft.width, soft.height);
      soft.style.cssText = surface.style.cssText;
      soft.style.position = "absolute";
      soft.style.top = "0";
      content.insertBefore(soft, glass);
      play(soft, crop);
      play(soft, [
        { opacity: 0 },
        { opacity: 0, offset: 0.1 },
        { opacity: 1, offset: 0.52 },
        { opacity: 0, offset: 0.92 },
        { opacity: 0 },
      ]);
    }
    if (image) animations.push(...animateHero(layer, reverse ? "exit" : "enter"));
    screen.style.visibility = "hidden";
    camera.onfinish = () => {
      if (stopped) return;
      filled = !reverse;
      if (reverse) cleanup();
      done();
    };
  };
  if (reverse) {
    surface.style.objectFit = "cover";
    surface.style.objectPosition = "top";
    // Let scroll restoration and the console's ResizeObserver settle first.
    requestAnimationFrame(() =>
      requestAnimationFrame(() =>
        requestAnimationFrame(() => {
          if (stopped) return;
          surface.style.objectFit = "fill";
          begin();
        }),
      ),
    );
  } else begin();
  return cleanup;
}

import { useEffect, useRef, useState } from "react";
import { Stage, Layer, Image as Photo, Text, Rect } from "react-konva";
import type Konva from "konva";
import { BsArrowCounterclockwise, BsUpload, BsArrowRepeat } from "react-icons/bs";
import { ProductPreview, products, type Product } from "./ProductPreview";
import { StudioSelect } from "./StudioSelect";

const samples = ["coast", "sail", "bloom"];
const fonts = ["Arial", "Georgia", "Courier New"];
const width = 960,
  height = 600;
const photoStart = { x: 480, y: 300, zoom: 1, rotation: 0 };
const textStart = { ...photoStart, y: 487 };
const pill =
  "min-h-10 cursor-pointer rounded-full border-0 bg-transparent px-4 font-portfolio text-sm text-white/60 transition-colors hover:text-white aria-pressed:bg-white/10 aria-pressed:text-white";
const icon =
  "grid size-10 cursor-pointer place-items-center rounded-full border border-solid border-white/15 bg-transparent text-white hover:text-solar";

export default function PhotoStudio({
  layer,
  setLayer,
}: {
  layer: Konva.Layer | null;
  setLayer: (layer: Konva.Layer | null) => void;
}) {
  const [source, setSource] = useState("coast");
  const [image, setImage] = useState<HTMLImageElement>();
  const [error, report] = useState("");
  const [product, setProduct] = useState<Product>("Mug");
  const [editing, setEditing] = useState("Photo");
  const [photo, setPhoto] = useState(photoStart);
  const [text, setText] = useState(textStart);
  const [caption, setCaption] = useState("ICELAND");
  const [color, setColor] = useState("#ffffff");
  const [font, setFont] = useState(0);
  const frame = useRef<HTMLDivElement>(null);
  const request = useRef(0);
  function load(name: string, file?: File) {
    const id = ++request.current;
    const img = new Image();
    const url = file ? URL.createObjectURL(file) : "/work/pf-" + name + ".webp";
    const finish = () => {
      if (file) URL.revokeObjectURL(url);
    };
    img.onload = () => {
      finish();
      if (id !== request.current) return;
      report("");
      setImage(img);
      setSource(name);
      setPhoto(photoStart);
      setEditing("Photo");
    };
    img.onerror = () => {
      finish();
      if (id === request.current)
        report("Could not open this photo. Try a JPEG, PNG or WebP.");
    };
    img.src = url;
  }
  useEffect(() => {
    load("coast");
    const node = frame.current!;
    const observer = new ResizeObserver(([entry]) => {
      node.style.transform = "scale(" + entry.contentRect.width / width + ")";
    });
    observer.observe(node.parentElement!);
    return () => {
      observer.disconnect();
      request.current = 0;
    };
  }, []);
  const scale = image ? Math.max(width / image.width, height / image.height) : 1;
  const chosen = editing === "Photo" ? photo : text;
  const change = editing === "Photo" ? setPhoto : setText;
  function transform(name: string, data: typeof photo) {
    const update = name === "Photo" ? setPhoto : setText;
    return {
      ...data,
      scaleX: data.zoom,
      scaleY: data.zoom,
      draggable: true,
      onPointerDown: () => setEditing(name),
      dragBoundFunc: ({ x, y }: { x: number; y: number }) => ({
        x: Math.max(0, Math.min(width, x)),
        y: Math.max(0, Math.min(height, y)),
      }),
      onDragEnd: (e: Konva.KonvaEventObject<DragEvent>) =>
        update((prev) => ({ ...prev, ...e.target.position() })),
    };
  }
  function slider(label: string, key: "zoom" | "rotation", min: number, max: number) {
    const factor = key === "zoom" ? 100 : 1;
    const value = Math.round(chosen[key] * factor);
    return (
      <label className="grid min-w-0 grid-cols-[auto_1fr_auto] items-center gap-3 text-xs text-white/75">
        {label}
        <input
          className="m-0 h-1 w-full min-w-0 cursor-pointer accent-solar"
          type="range"
          min={min}
          max={max}
          value={value}
          onChange={(e) => change({ ...chosen, [key]: Number(e.target.value) / factor })}
        />
        <span className="w-10 text-right font-mono">
          {value}
          {key === "zoom" ? "%" : "°"}
        </span>
      </label>
    );
  }
  return (
    <div className="grid items-start gap-8 lg:grid-cols-[1fr_1.08fr]">
      <div className="grid min-w-0 gap-5 rounded-3xl bg-[#101012] p-4 ring-1 ring-white/15 sm:p-6">
        <div className="flex items-center justify-between">
          <div className="rounded-full bg-black/40 p-1">
            {["Photo", "Text"].map((name) => (
              <button
                key={name}
                className={pill}
                aria-pressed={editing === name}
                onClick={() => setEditing(name)}
              >
                {name}
              </button>
            ))}
          </div>
          <button
            className={icon}
            aria-label="Reset placement"
            onClick={() => change(editing === "Photo" ? photoStart : textStart)}
          >
            <BsArrowCounterclockwise />
          </button>
        </div>
        <div className="relative aspect-[8/5] overflow-hidden rounded-xl bg-black">
          <div
            ref={frame}
            className="absolute top-0 left-0 origin-top-left cursor-grab active:cursor-grabbing"
            role="group"
            aria-label="Print artwork"
          >
            <Stage width={width} height={height}>
              <Layer ref={setLayer}>
                <Rect width={width} height={height} fill="#fff" listening={false} />
                {image && (
                  <Photo
                    image={image}
                    width={image.width * scale}
                    height={image.height * scale}
                    offsetX={(image.width * scale) / 2}
                    offsetY={(image.height * scale) / 2}
                    {...transform("Photo", photo)}
                  />
                )}
                {caption && (
                  <Text
                    text={caption}
                    fontFamily={fonts[font]}
                    fontStyle="bold"
                    fontSize={Math.min(67, 1040 / caption.length)}
                    letterSpacing={4}
                    width={960}
                    offsetX={480}
                    offsetY={34}
                    align="center"
                    wrap="none"
                    fill={color}
                    shadowColor="#000"
                    shadowOpacity={0.5}
                    shadowBlur={10}
                    {...transform("Text", text)}
                  />
                )}
              </Layer>
            </Stage>
          </div>
        </div>
        {editing === "Photo" ? (
          <div className="flex min-h-12 flex-wrap items-center gap-3">
            {samples.map((name) => (
              <button
                key={name}
                aria-label={"Choose " + name}
                aria-pressed={source === name}
                onClick={() => load(name)}
                className="size-11 cursor-pointer overflow-hidden rounded-lg border-0 bg-black p-0 aria-pressed:ring-2 aria-pressed:ring-solar aria-pressed:ring-offset-2 aria-pressed:ring-offset-black"
              >
                <img
                  src={"/work/pf-" + name + ".webp"}
                  className="block size-full object-cover"
                  alt=""
                />
              </button>
            ))}
            <label className="relative ml-auto inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-white px-4 text-sm font-semibold text-black focus-within:ring-2 focus-within:ring-solar">
              <BsUpload /> Upload
              <input
                className="absolute inset-0 size-full cursor-pointer opacity-0"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) load("upload", file);
                  e.target.value = "";
                }}
              />
            </label>
          </div>
        ) : (
          <div className="grid min-h-12 grid-cols-[minmax(0,1fr)_minmax(7rem,35%)_2rem] items-center gap-2">
            <input
              type="text"
              maxLength={24}
              aria-label="Print text"
              placeholder="Add text"
              value={caption}
              onChange={(e) => setCaption(e.target.value)}
              className="h-11 min-w-0 rounded-xl border-0 bg-white/5 px-3 font-portfolio text-base text-white"
            />
            <StudioSelect
              label="Font"
              kind="font"
              value={font}
              options={fonts.map((label, value) => ({ value, label }))}
              onChange={setFont}
            />
            <label
              className="size-8 overflow-hidden rounded-full ring-1 ring-white/20"
              style={{ backgroundColor: color }}
            >
              <input
                type="color"
                aria-label="Text colour"
                className="size-full cursor-pointer opacity-0"
                value={color}
                onChange={(e) => setColor(e.target.value)}
              />
            </label>
          </div>
        )}
        {slider("Scale", "zoom", 20, 300)}
        {slider("Rotate", "rotation", -180, 180)}
        <p role="status" className="m-0 text-xs text-white/60">
          {error || "Drag to position. Your photos stay on this device."}
        </p>
      </div>
      <div className="relative isolate flex min-w-0 flex-col items-center self-stretch">
        <div className="pointer-events-none absolute -inset-[22%] -z-10 bg-[radial-gradient(ellipse,#8d22284d,transparent_67%)]" />
        <div className="flex max-w-full flex-wrap justify-center rounded-3xl bg-white/5 p-1 ring-1 ring-white/15 [&>button]:px-2 [&>button]:text-xs sm:[&>button]:px-3 sm:[&>button]:text-sm">
          {products.map((item) => (
            <button
              className={pill}
              key={item}
              aria-pressed={product === item}
              onClick={() => setProduct(item)}
            >
              {item}
            </button>
          ))}
        </div>
        <div className="relative min-h-[min(85vw,26rem)] w-full flex-1">
          {layer && (
            <div className="absolute inset-0">
              <ProductPreview layer={layer} product={product} />
            </div>
          )}
        </div>
        <p className="m-0 flex items-center gap-2 text-sm text-white/65">
          <BsArrowRepeat /> Drag to rotate
        </p>
      </div>
    </div>
  );
}

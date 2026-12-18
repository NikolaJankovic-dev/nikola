import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import type Konva from "konva";
import {
  BsArrowRight,
  BsCheck2,
  BsCrop,
  BsPhone,
  BsQrCode,
  BsUsbDrive,
  BsType,
  BsImage,
  BsBag,
} from "react-icons/bs";
import { Chapter } from "./AutoHero";

const views = [
  {
    name: "Web shop",
    copy: "On the web, customers can position a photo, add text and check the result on a 3D product before placing an order.",
    frame: [1, 15, 98, 70],
    photo: [6, 33, 49],
  },
  {
    name: "Mobile app",
    copy: "I adapted the storefront for React Native and Expo. Customers can pick a photo from their phone, edit it and come back to saved projects.",
    frame: [29, 1, 42, 98],
    photo: [31, 31, 38],
  },
  {
    name: "In-store kiosk",
    copy: "In a shop, the editor runs full screen in Electron. Customers can scan a QR code with their phone or plug in a USB drive to bring in photos.",
    frame: [3, 10, 94, 80],
    photo: [8, 29, 51],
  },
  {
    name: "Partners",
    copy: "Resellers have a separate workspace to place orders, check their status and find invoices for their customers’ purchases.",
    frame: [0, 17, 100, 66],
    photo: [6, 45, 28],
  },
];

function Screen({ index }: { index: number }) {
  const brand = (
    <span className="font-serif text-[3.2cqw] font-bold italic tracking-tight text-[#d90935]">
      PhotoFun
    </span>
  );
  const action =
    "flex items-center justify-center gap-[1cqw] rounded-full bg-[#d90935] px-[2cqw] py-[1.5cqw] font-semibold text-white";
  if (index === 1)
    return (
      <>
        <div className="mx-auto mt-[2cqw] h-[1.2cqw] w-[9cqw] rounded-full bg-black" />
        <div className="flex justify-between p-[3cqw] font-semibold">
          <span>‹</span> Edit photo <BsCheck2 />
        </div>
        <div className="absolute inset-x-0 top-[19%] h-[47%] bg-[#e7e3de]" />
        <div className="absolute inset-x-[3cqw] bottom-[4cqw]">
          <div className="mb-[3cqw] flex justify-around text-center text-[1.7cqw] [&_svg]:mx-auto [&_svg]:mb-[1cqw] [&_svg]:block [&_svg]:size-[3cqw]">
            <span>
              <BsImage />
              Photo
            </span>
            <span>
              <BsCrop />
              Crop
            </span>
            <span>
              <BsType />
              Text
            </span>
          </div>
          <div className={action}>Save project</div>
        </div>
      </>
    );
  if (index === 2)
    return (
      <>
        <div className="flex items-center justify-between px-[5cqw] py-[2cqw]">
          {brand}
          <span>01 / 03</span>
        </div>
        <div className="absolute top-[25%] right-[4%] w-[32%]">
          <strong className="text-[3.4cqw] leading-tight">Add photos</strong>
          {[BsPhone, BsUsbDrive].map((Icon, i) => (
            <div
              key={i}
              className="mt-[1.6cqw] flex items-center gap-[1.4cqw] rounded-[1cqw] bg-[#ebe8e3] p-[2cqw]"
            >
              <Icon />
              {i ? "USB drive" : "Phone"}
              {!i && <BsQrCode className="ml-auto" />}
            </div>
          ))}
          <div className={action + " mt-[2cqw]"}>
            Continue <BsArrowRight />
          </div>
        </div>
      </>
    );
  if (index === 3)
    return (
      <>
        <div className="flex items-center gap-[3cqw] border-b border-black/10 px-[5cqw] py-[2cqw]">
          {brand} Partners <span className="ml-auto font-semibold">Orders</span> Invoices
        </div>
        <div className="flex items-center justify-between px-[6cqw] pt-[3cqw] text-[3.5cqw] font-semibold">
          Order #1048{" "}
          <span className="rounded-full bg-[#d9eddf] px-[2cqw] py-[.8cqw] text-[1.8cqw] text-[#136238]">
            Confirmed
          </span>
        </div>
        <div className="absolute top-[47%] right-[6%] w-[55%]">
          <div className="flex justify-between text-[2.7cqw] font-semibold">
            Canvas print <span>× 1</span>
          </div>
          <div className="mt-[1cqw] text-black/60">40 × 25 cm</div>
          <div className="mt-[3cqw] flex justify-between border-t border-black/10 pt-[2cqw]">
            Delivery <strong>Store pickup</strong>
          </div>
        </div>
      </>
    );
  return (
    <>
      <div className="flex items-center gap-[3cqw] border-b border-black/10 px-[5cqw] py-[2cqw]">
        {brand}
        <span className="ml-auto">Prints</span> Photo gifts <BsBag />
      </div>
      <div className="absolute top-[29%] right-[5%] w-[34%]">
        <strong className="text-[4cqw] tracking-tight">Canvas print</strong>
        <div className="mt-[2cqw] text-black/60">Choose a size</div>
        <div className="my-[1.6cqw] flex items-center justify-between rounded-[1cqw] border border-[#d90935] p-[1.6cqw]">
          40 × 25 cm <BsCheck2 />
        </div>
        <div className={action}>
          Add to cart <BsBag />
        </div>
      </div>
    </>
  );
}

export function PhotoEcosystem({ layer }: { layer: Konva.Layer | null }) {
  const section = useRef<HTMLElement>(null);
  const stage = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const [index, setIndex] = useState(0);
  const reduced = useReducedMotion();
  const view = views[index];
  useEffect(() => {
    if (!layer) return;
    const node = canvas.current!;
    const draw = () =>
      node
        .getContext("2d")
        ?.drawImage(layer.getNativeCanvasElement(), 0, 0, node.width, node.height);
    const observer = new IntersectionObserver(
      ([entry]) => {
        layer.off("draw.story", draw);
        if (entry.isIntersecting) {
          draw();
          layer.on("draw.story", draw);
        }
      },
      { rootMargin: "120px" },
    );
    observer.observe(node);
    return () => {
      observer.disconnect();
      layer.off("draw.story", draw);
    };
  }, [layer]);
  useEffect(() => {
    function sync() {
      const rect = section.current!.getBoundingClientRect();
      const distance = rect.height - stage.current!.offsetHeight;
      if (distance > 1)
        setIndex(
          Math.max(
            0,
            Math.min(views.length - 1, Math.floor((-rect.top / distance) * views.length)),
          ),
        );
    }
    sync();
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    return () => {
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);
  function select(i: number) {
    const rect = section.current!.getBoundingClientRect();
    const distance = rect.height - stage.current!.offsetHeight;
    if (distance <= 1) {
      setIndex(i);
      return;
    }
    window.scrollBy({
      top: rect.top + (distance * (i + 0.5)) / views.length,
      behavior: "instant",
    });
    setIndex(i);
  }
  const [left, top, width, height] = view.frame;
  const [x, y, w] = view.photo;
  const transition = { duration: reduced ? 0 : 0.62, ease: [0.22, 1, 0.36, 1] as const };
  return (
    <section
      aria-label="PhotoFun ecosystem"
      ref={section}
      className="relative h-[300svh] [@media(max-height:740px)]:h-auto motion-reduce:h-auto"
    >
      <div
        ref={stage}
        className="sticky top-0 mx-auto grid min-h-svh w-[88%] max-w-[1320px] content-center items-center gap-5 py-16 lg:grid-cols-[.85fr_1.15fr] lg:gap-[6%]"
      >
        <div>
          <Chapter number={3} label="Beyond the editor" />
          <h2 className="m-0 mb-[4svh] text-[clamp(2.4rem,5vw,5rem)] leading-none font-medium tracking-[-.075em]">
            One photo<span className="text-solar">.</span>
            <br />
            Four ways in
            <span className="text-solar">.</span>
          </h2>
          <div className="grid grid-cols-2 gap-x-3 lg:block">
            {views.map(({ name }, i) => (
              <button
                type="button"
                key={name}
                aria-pressed={index === i}
                onClick={() => select(i)}
                className="flex min-h-11 w-full cursor-pointer items-center gap-2 border-0 border-t border-solid border-white/15 bg-transparent px-0 text-left font-portfolio text-base text-white/50 transition-colors hover:text-white aria-pressed:text-white lg:gap-5 lg:py-[1.6svh] lg:text-2xl"
              >
                <span className="font-mono text-xs">0{i + 1}</span>
                {name}
                {index === i && <BsArrowRight className="ml-auto text-solar" />}
              </button>
            ))}
          </div>
          <div
            className="mt-4 min-h-[6.5em] text-sm leading-relaxed text-white/70 lg:text-lg"
            aria-live="polite"
          >
            <motion.p
              key={index}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: reduced ? 0 : 0.35 }}
              className="m-0"
            >
              {view.copy}
            </motion.p>
          </div>
        </div>
        <div
          className="relative isolate mx-auto aspect-[1.32] w-full max-w-[min(89svh,100%)] [container-type:inline-size] max-lg:max-w-[45svh]"
          aria-hidden="true"
        >
          <div className="absolute -inset-[38%] -z-10 bg-[radial-gradient(ellipse,#a82129aa,transparent_68%)]" />
          <motion.div
            initial={false}
            animate={{
              left: left + "%",
              top: top + "%",
              width: width + "%",
              height: height + "%",
              borderRadius: index === 1 ? "5cqw" : "2cqw",
            }}
            transition={transition}
            className="absolute overflow-hidden bg-[#faf9f6] font-sans text-[2cqw] text-[#1b1919] shadow-[0_0_0_.6cqw_#282426,0_0_0_.75cqw_#857876,0_4cqw_10cqw_#0008]"
          >
            <AnimatePresence initial={false} mode="wait">
              <motion.div
                key={index}
                className="absolute inset-0"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: reduced ? 0 : 0.2 }}
              >
                <Screen index={index} />
              </motion.div>
            </AnimatePresence>
          </motion.div>
          <motion.canvas
            ref={canvas}
            width={960}
            height={600}
            initial={false}
            animate={{ left: x + "%", top: y + "%", width: w + "%" }}
            transition={transition}
            className="absolute h-auto rounded-[.4cqw] shadow-[0_1cqw_3cqw_#0003]"
          />
        </div>
      </div>
    </section>
  );
}

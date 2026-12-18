import { useState } from "react";
import { type MotionValue } from "motion/react";
import { BsArrowUpRight } from "react-icons/bs";
import Dialog from "../../../components/ui/Dialog";
import { cn } from "../../../lib/cn";
import ConsolePreview from "./ConsolePreview";
import type { Project } from "../projectsData";

type Props = {
  project: Project;
  index: number;
  total: string;
  progress: MotionValue<number>;
};

export default function ProjectCard({ project, index, total, progress }: Props) {
  const [open, setOpen] = useState(false);
  const [frames, setFrames] = useState<Record<string, number>>({});
  const selected = frames[project.title] ?? project.initialFrame ?? 0;
  const frame = project.frames[selected];

  const preview = (
    <img
      key={frame.src}
      loading="lazy"
      src={"/work/" + frame.src}
      alt={frame.alt}
      className="block size-full object-contain"
    />
  );
  const controls = (
    <div
      role="group"
      aria-label={project.title + " previews"}
      className="flex flex-wrap gap-x-5"
    >
      {project.frames.map(({ label }, i) => (
        <button
          key={label}
          aria-pressed={selected === i}
          onClick={() => setFrames({ ...frames, [project.title]: i })}
          className="flex min-h-11 cursor-pointer items-center gap-2 border-0 bg-transparent p-0 font-portfolio text-sm text-white/60 transition-colors hover:text-solar aria-pressed:text-white"
        >
          <span className={cn("h-px w-4", selected === i ? "bg-solar" : "bg-white/30")} />
          {label}
        </button>
      ))}
    </div>
  );
  return (
    <article className="relative h-full" aria-label={project.title}>
      <ConsolePreview
        progress={progress}
        index={index}
        total={total}
        onEnlarge={() => setOpen(true)}
      />
      <Dialog title={project.title} open={open} onOpenChange={setOpen} dark>
        <div className="box-border w-[min(80rem,calc(100vw-2.25rem))] p-7 font-portfolio phone:p-4">
          <h3 className="mt-0 mr-10 mb-4 text-2xl font-medium tracking-tight phone:text-xl">
            {project.title}
          </h3>
          <div className="bg-black [&>img]:h-auto [&>img]:max-h-[70dvh]">{preview}</div>
          {controls}
          <p className="mt-3 mb-2 text-sm font-semibold text-solar">{project.role}</p>
          <p className="m-0 max-w-[82ch] text-base leading-relaxed text-white/80">
            {project.contribution}
          </p>
          <p className="mb-0 text-sm text-white/60">{project.stack.join(" · ")}</p>
          <div className="flex flex-wrap gap-x-6">
            {project.links.map(({ label, href }) => (
              <a
                key={href}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-4 inline-flex items-center gap-2 text-base font-medium text-white no-underline hover:text-solar"
              >
                {label}
                <BsArrowUpRight className="text-solar" />
              </a>
            ))}
          </div>
        </div>
      </Dialog>
    </article>
  );
}

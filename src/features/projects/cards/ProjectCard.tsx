import { useState } from "react";
import { motion } from "motion/react";
import { cn } from "../../../lib/cn";
import type { Project } from "../projectsData";
import { useCardMotion } from "./useCardMotion";
import JobBookDialog from "./JobBookDialog";

const backgrounds = {
  phone: "bg-[#0f2036]",
  tv: "bg-[#212529]",
  desktop:
    "bg-[linear-gradient(90deg,rgba(1,155,173,0.768242)_0%,rgba(153,116,5,0.807)_45%)]",
  laptop: "bg-[linear-gradient(90deg,rgba(1,104,173,0.768)_50%,rgba(153,5,121,0.807))]",
};
const devices = {
  phone: "absolute -right-[8%] -bottom-[63%] z-1 w-[105%]",
  tv: "relative -right-[10px] -top-5 h-[105%] max-w-[95%] compact:top-0",
  desktop: "relative -right-[10px] -top-[100px] h-[125%] max-w-[95%]",
  laptop: "relative right-[10px] -top-[60px] max-w-[95%]",
};
const surface =
  "relative z-2 inline-block w-full cursor-pointer transform-3d will-change-transform text-white no-underline transition-transform duration-350 ease-out";

export default function ProjectCard({ project }: { project: Project }) {
  const [open, setOpen] = useState(false);
  const { device, title, description, image, distance } = project;
  const movement = useCardMotion(distance, device === "laptop" ? 0.5 : 1);
  const phone = device === "phone";
  const content = (
    <div
      className={cn(
        "relative z-1 mb-[120px] flex min-h-[480px] justify-between overflow-hidden",
        backgrounds[device],
      )}
    >
      <div className="relative z-4 flex w-1/2 transform-3d will-change-transform [transform:translate3d(0,-0.8381px,0)] flex-col items-start justify-center px-[41px] py-24 compact:w-full compact:bg-[#00000073] compact:backdrop-blur-[4px] compact:p-0">
        {phone ? (
          <img
            className="transform-gpu transform-3d mb-14 w-[150px] text-[40px] leading-[34px] font-light compact:mx-auto compact:my-[10px]"
            src="https://i.imgur.com/2QhJiKO.png"
            alt={title}
          />
        ) : (
          <div className="transform-gpu transform-3d mb-14 font-project text-[40px] leading-[34px] font-light compact:mx-auto compact:my-[10px]">
            {title}
          </div>
        )}
        <div className="transform-gpu transform-3d z-300 mb-16 max-w-[400px] text-[16px] leading-[34px] font-light compact:mx-auto compact:my-0 compact:w-[90%]">
          {description}
        </div>
      </div>
      <div
        className={cn(
          "compact:ml-auto",
          !phone &&
            "relative z-2 flex w-1/2 flex-col items-start justify-end compact:absolute compact:mt-auto compact:size-full",
        )}
      >
        <div className="relative flex justify-end">
          <img
            alt=""
            className="relative -top-[6px] -right-[9px] -z-10 max-w-[95%] opacity-0"
            src="https://assets.website-files.com/5d27763c46ba9e561dc5b972/5f43b0ed916fd9db04a3eaa4_1231235f3fb3205e35062caf540258_5d3203df882ef3018f9f55f1_Level%204%20444.png"
          />
          <motion.img
            alt=""
            src={image}
            className={cn(
              "transform-3d will-change-transform transition-transform duration-300 ease-section",
              devices[device],
            )}
            style={movement.device}
          />
        </div>
      </div>
    </div>
  );
  return (
    <div
      className="relative mx-auto w-[880px] first:mt-[100px] compact:w-4/5"
      {...movement.events}
    >
      <motion.img
        alt=""
        src="https://i.imgur.com/4dVUGm8.png"
        className="absolute -top-[22px] -right-[122px] mx-auto block w-[105%] max-w-[105%] transform-3d will-change-transform compact:hidden"
        style={movement.shadow}
      />
      <div className="relative perspective-[1000px] [transform:perspective(1000px)]">
        {"href" in project ? (
          <motion.a
            className={surface}
            style={movement.card}
            href={project.href}
            target={project.href === "#" ? undefined : "_blank"}
            rel="noopener noreferrer"
          >
            {content}
          </motion.a>
        ) : (
          <>
            <motion.div
              className={surface}
              style={movement.card}
              role="button"
              tabIndex={0}
              aria-haspopup="dialog"
              onClick={() => setOpen(true)}
              onKeyDown={(event) => {
                if (event.key === "Enter" || event.key === " ") {
                  event.preventDefault();
                  setOpen(true);
                }
              }}
            >
              {content}
            </motion.div>
            <JobBookDialog open={open} onOpenChange={setOpen} />
          </>
        )}
      </div>
    </div>
  );
}

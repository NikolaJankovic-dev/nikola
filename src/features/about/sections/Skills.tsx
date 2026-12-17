import { useRef } from "react";
import { motion, useInView } from "motion/react";
import { ease } from "../../../lib/motion";
import { SectionHeading } from "./SectionHeading";

const columns = [
  [
    { icon: "https://i.imgur.com/eTZqX0b.png", name: "HTML", time: "1YEAR", level: 90 },
    { icon: "https://i.imgur.com/YsgpKyx.png", name: "CSS", time: "1YEAR", level: 90 },
    { icon: "https://i.imgur.com/nSUe8pq.png", name: "Sass", time: "1YEAR", level: 80 },
    {
      icon: "https://itelofilho.gallerycdn.vsassets.io/extensions/itelofilho/chakra-ui-cheatsheet/0.1.2/1602346378840/Microsoft.VisualStudio.Services.Icons.Default",
      name: "Chakra UI",
      time: "1YEAR",
      level: 70,
    },
    {
      icon: "https://vscodeshift.gallerycdn.vsassets.io/extensions/vscodeshift/material-ui-snippets/3.3.8/1632893578939/Microsoft.VisualStudio.Services.Icons.Default",
      name: "Material UI",
      time: "1YEAR",
      level: 70,
    },
  ],
  [
    {
      icon: "https://i.imgur.com/2jR5Mwb.png",
      name: "Javascript",
      time: "1YEAR",
      level: 90,
    },
    { icon: "https://i.imgur.com/0dE2uHj.png", name: "React", time: "1YEAR", level: 80 },
    {
      icon: "https://i.imgur.com/1f2FD7y.png",
      name: "Node JS",
      time: "1YEAR",
      level: 70,
    },
    {
      icon: "https://i.imgur.com/q90a3l5.png",
      name: "Typescript",
      time: "5MONTHS",
      level: 60,
    },
    {
      icon: "https://i.imgur.com/5Q7Hjl1.png",
      name: "React Native",
      time: "3MONTHS",
      level: 50,
    },
  ],
] as const;
const gradients = {
  90: "bg-[linear-gradient(to_right,#072142,#8c2b7a_50%,#ff4d5a)]",
  80: "bg-[linear-gradient(to_right,#072142,#8c2b7a_42%,#ff4d5a)]",
  70: "bg-[linear-gradient(to_right,#072142,#8c2b7a_65%,#ff4d5a)]",
  60: "bg-[linear-gradient(to_right,#072142,#8c2b7a_75%,#ff4d5a)]",
  50: "bg-[linear-gradient(to_right,#072142,#8c2b7a_65%)]",
};
export default function Skills() {
  const first = useRef<HTMLUListElement>(null);
  const visible = useInView(first, { margin: "500px" });
  return (
    <section>
      <SectionHeading number="3" title="SKILL SET" />
      <div className="m-auto mt-36 flex w-full max-w-[1200px] flex-wrap justify-between font-about compact:mt-0 compact:flex-col compact:items-center">
        {columns.map((column, i) => (
          <ul
            key={column[0].name}
            ref={i === 0 ? first : undefined}
            className="m-0 w-[47%] list-none p-0 compact:w-[90%]"
          >
            {column.map(({ name, time, level, icon }) => (
              <li key={name} className="mt-16 flex items-center justify-between">
                <div className="w-[10%]">
                  <img src={icon} className="w-full" alt="" />
                </div>
                <div className="w-[85%]">
                  <div className="mb-2 flex justify-between tracking-[2px] text-ink">
                    <div className="flex items-end">
                      <h4 className="m-0 text-[28px] compact:text-[16px]">{name}</h4>
                      <p className="m-0 ml-2 text-[16px] text-muted compact:text-[10px]">
                        {time}
                      </p>
                    </div>
                    <p className="m-0 text-[28px] compact:text-[16px]">{level}%</p>
                  </div>
                  <div className="h-[14px] w-full rounded-panel bg-white shadow-[0_5px_15px_0_#313b4985]">
                    <motion.div
                      className={`h-full rounded-panel ${gradients[level]}`}
                      initial={{ width: "10%" }}
                      animate={{ width: visible ? `${level}%` : "10%" }}
                      transition={{ duration: 3, ease }}
                    />
                  </div>
                </div>
              </li>
            ))}
          </ul>
        ))}
      </div>
    </section>
  );
}

import { useState } from "react";
import style from "./LightSaber.module.css";

const LightSaber = () => {
  const colors = [style.lightblue, style.lightred, style.lightgreen, style.lightyellow];
  const [index, setIndex] = useState(0);
  const lightColor = colors[index];
  const counter = () => setIndex((current) => (current + 1) % colors.length);
  return (
    <div className={`${style.lightsaber} compact:hidden`}>
      <span className={lightColor}></span>
      <span className={style.generator}>
        <span className={style.guard}>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span
            className="cursor-pointer"
            role="button"
            aria-label="Change lightsaber color"
            tabIndex={0}
            onClick={counter}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                counter();
              }
            }}
          ></span>
        </span>
        <span className={style.handlestart}>
          <span></span>
          <span></span>
        </span>
        <span className={style.handle}>
          {Array.from({ length: 18 }, (_, i) => (
            <span key={i} />
          ))}
          <span className={style.long}></span>
          <span className={style.long}></span>
          <span className={style.box}></span>
        </span>
        <span className={style.wings}>
          <span className={style.wing1}></span>
          <span className={style.wing2}></span>
          <span className={style.wing3}></span>
        </span>
      </span>
    </div>
  );
};

export default LightSaber;

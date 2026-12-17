import { useState } from "react";
import style from "./LightSaber.module.css";

const LightSaber = () => {
  const colors = [style.lightblue, style.lightred, style.lightgreen, style.lightyellow];
  const [index, setIndex] = useState(0);
  const lightColor = colors[index];
  const counter = () => setIndex((current) => (current + 1) % colors.length);
  return (
    <div className={style.lightsaber}>
      <span className={lightColor}></span>
      <span className={style.generator}>
        <span className={style.guard}>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span style={{ cursor: "pointer" }} onClick={counter}></span>
        </span>
        <span className={style.handlestart}>
          <span></span>
          <span></span>
        </span>
        <span className={style.handle}>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
          <span></span>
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

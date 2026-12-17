import { useState, useLayoutEffect } from "react";
import style from "./Layout.module.css";

const Layout = ({ page }: { page: boolean }) => {
  const [posX, setPosX] = useState(0);
  const [posY, setPosY] = useState(0);
  useLayoutEffect(() => {
    const move = (e: MouseEvent) => {
      setPosX(e.clientX / 50);
      setPosY(e.clientY / 50);
    };
    document.addEventListener("mousemove", move);
    return () => document.removeEventListener("mousemove", move);
  }, []);
  return (
    <div className={style.layout}>
      <div
        className={!page ? style.lights : style.lightsPage}
        style={{
          height: "100vh",
          width: "100vw",
          position: "absolute",
          right: "-10vw",
          top: "-0vh",
          transform: `translateX(${-posX + 200}px) translateY(${-posY}px)`,
          transformStyle: "preserve-3d",
          backgroundImage: "url(/lights.png)",
          backgroundRepeat: "no-repeat",
          backgroundSize: "contain",
          backgroundPosition: "center",
          zIndex: "1",
        }}
      >
        <div
          className={!page ? style.starscont : style.starscontPage}
          style={{
            transform: `translateX(${posX / 10}%) translateY(${posY / 10}%)`,
          }}
        ></div>
      </div>
    </div>
  );
};

export default Layout;

import { useLayoutEffect, useState } from "react";
import { Outlet, useLocation } from "@tanstack/react-router";
import { useSwipeable } from "react-swipeable";
import style from "./App.module.css";
import home from "./components/Home.module.css";
import Navbar from "./components/Navbar/Navbar";
import Aside from "./components/Aside/Aside";
import Layout from "./components/Layout/Layout";
import Phase1 from "./components/Phase/Phase1";
import Phase2 from "./components/Phase/Phase2";
import Phase3 from "./components/Phase/Phase3";
import Phase4 from "./components/Phase/Phase4";

const positions = [home.one, home.two, home.three, home.four];

export default function App() {
  const path = useLocation({ select: (location) => location.pathname });
  const detail = path === "/projects" ? 2 : path === "/aboutme" ? 3 : null;
  const [selected, setPhase] = useState(detail ?? 1);
  const phase = detail ?? selected;
  const page = detail !== null;

  // Keep the selected section when the user returns via browser history.
  useLayoutEffect(() => {
    if (detail) setPhase(detail);
    window.scrollTo(0, 0);
  }, [detail]);

  function move(delta: number) {
    if (!page && !document.body.classList.contains("ReactModal__Body--open")) {
      setPhase((current) => Math.max(1, Math.min(4, current + delta)));
    }
  }

  const handlers = useSwipeable({
    onSwipedDown: () => move(-1),
    onSwipedUp: () => move(1),
  });

  return (
    <div
      className={page ? style.appPage : style.app}
      {...handlers}
      onWheel={(event) => !event.ctrlKey && move(Math.sign(event.deltaY))}
    >
      <Navbar page={page} setPhase={setPhase} />
      <Aside page={page} phase={phase} setPhase={setPhase} />
      <Layout page={page} />
      {/* The same image nodes expand and shrink across route changes. */}
      <div className={home.home} data-phase={phase}>
        <div
          className={page ? home.detail : positions[phase - 1]}
          style={page ? { top: `-${(phase - 1) * 100}vh` } : undefined}
        >
          <div inert={phase !== 1}>
            <Phase1 active={phase === 1} />
          </div>
          <div inert={phase !== 2}>
            <Phase2 page={detail === 2} />
          </div>
          <div inert={phase !== 3}>
            <Phase3 page={detail === 3} />
          </div>
          <div inert={phase !== 4}>
            <Phase4 page={false} />
          </div>
        </div>
      </div>
      <Outlet />
    </div>
  );
}

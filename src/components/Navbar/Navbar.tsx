import { useEffect, useState } from "react";
import style from "./Navbar.module.css";

import { useNavigate } from "@tanstack/react-router";
import { BsArrowLeft } from "react-icons/bs";

import UseAnimations from "react-useanimations";
import github from "react-useanimations/lib/github";
import linkedin from "react-useanimations/lib/linkedin";
import archive from "react-useanimations/lib/archive";

import Menu from "./Menu";

const Navbar = ({
  page,
  setPhase,
}: {
  page: boolean;
  setPhase: (phase: number) => void;
}) => {
  const navigate = useNavigate();
  const [color, setColor] = useState(style.navbar);
  const [menuUp, setMenuUp] = useState(true);
  useEffect(() => {
    const onScroll = () =>
      setColor(
        menuUp && window.scrollY > window.innerHeight ? style.navbarDown : style.navbar,
      );
    onScroll();
    document.addEventListener("scroll", onScroll);
    return () => document.removeEventListener("scroll", onScroll);
  }, [menuUp, page]);

  const scrollUp = () => {
    const distance = window.scrollY + 500;
    window.scrollTo({ top: 0, behavior: "smooth" });
    setTimeout(() => navigate({ to: "/" }), distance);
  };
  return (
    <div>
      <div className={color}>
        <h1 className={style.titleNav}>Nikola </h1>
        <div className={style.menu}>
          <div className={style.icons}>
            <a href="mailto:dzoni6usb@gmail.com" target="_blank">
              <UseAnimations
                animation={archive}
                strokeColor={color === style.navbar ? "white" : "black"}
                fillColor="white"
                size={48}
              />
            </a>
            <a
              href="https://www.linkedin.com/in/nikola-jankovic-bbb7a9220/"
              target="_blank"
            >
              <UseAnimations
                animation={linkedin}
                strokeColor={color === style.navbar ? "white" : "black"}
                fillColor="white"
                size={56}
              />
            </a>
            <a href="https://github.com/NikolaJankovic-dev" target="_blank">
              <UseAnimations
                animation={github}
                strokeColor={color === style.navbar ? "white" : "black"}
                fillColor="white"
                size={56}
              />
            </a>
          </div>
          <div
            onClick={() => setMenuUp(!menuUp)}
            className={!menuUp ? style.menuActive : style.menuPassive}
          >
            <span
              style={
                color === style.navbar
                  ? { backgroundColor: "white" }
                  : { backgroundColor: "black" }
              }
            ></span>
            <span
              style={
                color === style.navbar
                  ? { backgroundColor: "white" }
                  : { backgroundColor: "black" }
              }
            ></span>
            <span
              style={
                color === style.navbar
                  ? { backgroundColor: "white" }
                  : { backgroundColor: "black" }
              }
            ></span>
          </div>
        </div>

        <BsArrowLeft
          className={page ? style.arrow : style.arrowHome}
          onClick={scrollUp}
        />
      </div>
      <Menu menuUp={menuUp} setMenuUp={setMenuUp} setPhase={setPhase} />
    </div>
  );
};

export default Navbar;

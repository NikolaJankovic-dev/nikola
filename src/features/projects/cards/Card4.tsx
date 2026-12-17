import { useCardMotion } from "./useCardMotion";
import { useState } from "react";
import style from "./Cards.module.css";

import ModalElement from "./ModalElement";

const Card4 = () => {
  const [modalIsOpen, setIsOpen] = useState(false);

  const openModal = () => {
    setIsOpen(true);
  };

  const closeModal = () => {
    setIsOpen(false);
  };
  const { cardX, cardY, opacity, handleMouseMove, handleMouseLeave } = useCardMotion(
    90,
    0.5,
  );
  return (
    <div
      className={style.temboCont}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
    >
      <img
        src="https://i.imgur.com/4dVUGm8.png"
        className={style.shadowMask}
        style={{
          willChange: "transform",
          transform: `translate3d(${cardX / 25}px,${cardY}px,0)`,
          transformStyle: "preserve-3d",
          opacity: `${opacity}`,
        }}
      />
      <div className={style.cardHodler}>
        <div className={style.perspectiveHolder}>
          <div
            onClick={openModal}
            className={style.case}
            style={{
              willChange: "transform",
              transform: `rotateY(${-cardX / 90}deg)`,
              transformStyle: "preserve-3d",
              opacity: "1",
            }}
          >
            <div className={style.holder4}>
              <div className={style.column1}>
                <div className={style.logo2}>Job-Book</div>
                <div className={style.aboutProject}>
                  Certification project at BIT. On this web app, you can track, create and
                  delete candidates and interview reports.
                </div>
              </div>
              <div className={style.column2}>
                <div
                  className={style.imageCase}
                  style={{
                    opacity: "1",
                  }}
                >
                  <img
                    src="https://assets.website-files.com/5d27763c46ba9e561dc5b972/5f43b0ed916fd9db04a3eaa4_1231235f3fb3205e35062caf540258_5d3203df882ef3018f9f55f1_Level%204%20444.png"
                    className={style.noimg}
                  />
                  <img
                    src="https://i.imgur.com/F52kFyp.png"
                    className={style.laptop}
                    style={{
                      willChange: "transform",
                      transform: `translate3d(${-cardX / 50}px,${-cardY / 1}px,0)`,
                      transformStyle: "preserve-3d",
                      opacity: "1",
                    }}
                  />
                </div>
              </div>
            </div>
          </div>
          <ModalElement closeModal={closeModal} modalIsOpen={modalIsOpen} />
        </div>
      </div>
    </div>
  );
};

export default Card4;

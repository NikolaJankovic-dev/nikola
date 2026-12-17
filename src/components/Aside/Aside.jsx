import React from 'react';
import style from './Aside.module.css'

const Aside = ({page, phase, setPhase}) => {
  return <div>
      <aside className={!page ? style.aside : style.asidePage}>
        <span
          className={phase === 1 ? style.spanactive : style.spanpassive}
          onClick={() => {setPhase(1)}}
        ></span>
        <span
          className={phase === 2 ? style.spanactive : style.spanpassive}
          onClick={() => {setPhase(2)}}
        ></span>
        <span
          className={phase === 3 ? style.spanactive : style.spanpassive}
          onClick={() => {setPhase(3)}}
        ></span>
        <span
          className={phase === 4 ? style.spanactive : style.spanpassive}
          onClick={() => {setPhase(4)}}
        ></span>
      </aside>
  </div>;
};

export default Aside;

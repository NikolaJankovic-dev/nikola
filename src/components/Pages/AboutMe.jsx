import style from "./AboutMe.module.css";
import AboutSection3 from "./AboutMeSections/AboutSection3";
import AboutSection1 from "./AboutMeSections/AboutSection1";
import AboutSection2 from "./AboutMeSections/AboutSection2";

const AboutMe = () => {
  return (
    <div>
      <div className={style.aboutWrap}>
        <AboutSection1 />
        <AboutSection2 />
        <AboutSection3 />
        <div className={style.footer}>
          <a href="mailto:dzoni6usb@gmail.com">dzoni6usb@gmail.com</a>
        </div>
      </div>
    </div>
  );
};

export default AboutMe;

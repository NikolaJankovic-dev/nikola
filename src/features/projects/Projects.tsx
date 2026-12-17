import style from "./Projects.module.css";
import Card1 from "./cards/Card1";
import Card2 from "./cards/Card2";
import Card3 from "./cards/Card3";
import Card4 from "./cards/Card4";

const Projects = () => {
  return (
    <div>
      <div className={style.projectsCont}>
        <Card1 />
        <Card2 />
        <Card3 />
        <Card4 />
      </div>
    </div>
  );
};

export default Projects;

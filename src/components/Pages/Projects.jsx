import style from "./Projects.module.css";
import Card1 from "./Cards/Card1";
import Card2 from "./Cards/Card2";
import Card3 from "./Cards/Card3";
import Card4 from "./Cards/Card4";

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

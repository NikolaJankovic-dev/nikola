import style from "./Phase4.module.css";
import ContactForm from "../contact/ContactForm";

const Phase4 = () => {
  return (
    <div>
      <div className={style.phase2}>
        <div className={style.phase2contactive}>
          <h1>CONTACT ME</h1>

          <ContactForm />
        </div>
        <div className={style.imageDiv}></div>
      </div>
    </div>
  );
};

export default Phase4;

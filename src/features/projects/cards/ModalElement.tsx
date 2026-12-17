import { Button } from "@ui-sdk/react/button";
import Modal from "react-modal";
import style from "./ModalElement.module.css";

const ModalElement = (props: { modalIsOpen: boolean; closeModal: () => void }) => {
  return (
    <div>
      <Modal
        appElement={document.getElementById("root") ?? document.body}
        isOpen={props.modalIsOpen}
        onRequestClose={props.closeModal}
        contentLabel="Job-Book setup"
        className={style.modal}
        overlayClassName={style.overlay}
        preventScroll={true}
      >
        <button onClick={props.closeModal} className={style.closebtn}>
          X
        </button>
        <div className={style.modalText}>
          To get access you will need to download and start the database (npm start).
          Login parameters: <br />
          username - dev@dev.com <br /> password - developer.
        </div>

        <div className={style.buttons}>
          <a
            className={`action ${style.downloadbtn}`}
            href="https://www.dropbox.com/s/ikerwc6edzu5aa3/interviews-reports-api-mock.zip?dl=0"
            target="_blank"
          >
            Download
          </a>{" "}
          <a
            className="action"
            href="https://job-book.vercel.app/"
            target="_blank"
            style={{ textDecoration: "none" }}
          >
            Visit
          </a>
          <Button className={`action ${style.cancel}`} onClick={props.closeModal}>
            Cancel
          </Button>
        </div>
      </Modal>
    </div>
  );
};

export default ModalElement;

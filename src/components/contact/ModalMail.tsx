import Modal from "react-modal";
import style from "./ModalMail.module.css";

const ModalMail = ({
  modalIsOpen,
  closeModal,
  message,
}: {
  modalIsOpen: boolean;
  closeModal: () => void;
  message: string;
}) => {
  return (
    <div>
      <Modal
        appElement={document.getElementById("root") ?? document.body}
        isOpen={modalIsOpen}
        onRequestClose={closeModal}
        contentLabel="Message status"
        className={style.modal}
        overlayClassName={style.overlay}
        preventScroll={true}
      >
        <button onClick={closeModal} className={style.closebtn}>
          X
        </button>
        <div className={style.message}>{message}</div>
      </Modal>
    </div>
  );
};

export default ModalMail;

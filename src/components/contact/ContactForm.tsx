import { ActionButton } from "../ui/Action";
import TextField from "../ui/TextField";
import Dialog from "../ui/Dialog";
import { useState, type SubmitEventHandler } from "react";

import style from "./ContactForm.module.css";

import emailjs from "@emailjs/browser";

const ContactForm = () => {
  const [modalIsOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("");
  const sendEmail: SubmitEventHandler<HTMLFormElement> = (e) => {
    e.preventDefault();

    setStatus("Sending...");
    setIsOpen(true);
    emailjs
      .sendForm(
        "service_r30wdqf",
        "template_49s5kmp",
        e.currentTarget,
        "user_nOYVsuehfChhCO58SJ0gB",
      )
      .then(
        () => {
          setStatus("Message sent!");
        },
        (error) => {
          setStatus(error.text || "Message could not be sent.");
        },
      );
  };
  return (
    <form className={style.form} onSubmit={sendEmail}>
      <div className={style.formCont}>
        <h4>LET'S TALK!</h4>
        <p>
          I will get back to you within one to two days through email. Also please don't
          forget to check your spam account just in case!
        </p>
        <TextField name="from_name" label="Name" required />
        <TextField name="from_email" label="E-mail" type="email" required />
        <TextField name="message" label="Message" type="textarea" required />
        <ActionButton type="submit">SEND REQUEST</ActionButton>
        <div>
          <Dialog title="Message status" open={modalIsOpen} onOpenChange={setIsOpen}>
            <div role="status" className="p-[70px]">
              {status}
            </div>
          </Dialog>
        </div>
      </div>
    </form>
  );
};
export default ContactForm;

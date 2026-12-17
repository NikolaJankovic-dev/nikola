import { ActionButton } from "../../components/ui/Action";
import TextField from "../../components/ui/TextField";
import Dialog from "../../components/ui/Dialog";
import { useState, type SubmitEventHandler } from "react";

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
    <form
      className="[-webkit-backdrop-filter:blur(4px)] rounded-panel border border-solid border-[rgba(61,61,61,0.075)] bg-[rgba(5,32,58,0.404)] compact:mx-auto compact:w-[90%]"
      onSubmit={sendEmail}
    >
      <div className="mx-auto my-control w-3/5 compact:m-[10px] compact:w-[90%] [&>div]:mb-[0.7vh] [&>div:has(input)]:mb-[2.1vh] [&>div:has(textarea)]:mb-[1.4vh] compact:[&>div]:mb-0!">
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

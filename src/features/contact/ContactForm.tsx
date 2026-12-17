import { Button } from "@ui-sdk/react/button";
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
    <form className="w-full" onSubmit={sendEmail}>
      <div className="flex flex-col gap-[1dvh]">
        <TextField name="from_name" label="Name" required />
        <TextField name="from_email" label="E-mail" type="email" required />
        <TextField name="message" label="Message" type="textarea" required />
        <Button
          type="submit"
          className="mt-4 cursor-pointer self-start rounded-full border-0 bg-solar px-6 py-3 text-sm font-semibold text-black hover:bg-white"
        >
          SEND REQUEST
        </Button>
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

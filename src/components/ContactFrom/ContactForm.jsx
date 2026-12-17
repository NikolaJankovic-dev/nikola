import { Button } from "@ui-sdk/react/button";
import { Field, FieldLabel } from "@ui-sdk/react/field";
import { Input } from "@ui-sdk/react/input";
import { Textarea } from "@ui-sdk/react/textarea";
import React, { useState, useRef } from "react";
import Modal from "react-modal";
import style from "./ContactForm.module.css";
import ModalMail from "./ModalMail";
import emailjs from "@emailjs/browser";

const ContactForm = () => {
  Modal.setAppElement(document.getElementById("root"));
  const [modalIsOpen, setIsOpen] = useState(false);
  const [status, setStatus] = useState("");
  const form = useRef();
  const sendEmail = (e) => {
    e.preventDefault();

    setStatus("Sending...");
    openModal();
    emailjs
      .sendForm(
        "service_r30wdqf",
        "template_49s5kmp",
        form.current,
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
  const openModal = () => {
    setIsOpen(true);
    window.document.body.style.overflow = "hidden";
  };

  const closeModal = () => {
    setIsOpen(false);
    window.document.body.style.overflowY = "visible";
  };

  return (
    <form className={style.form} ref={form} onSubmit={sendEmail}>
      <div className={style.formCont}>
        <h4>LET'S TALK!</h4>
        <p>
          I will get back to you within one to two days through email. Also
          please don't forget to check your spam account just in case!
        </p>
        {[
          ["from_name", "Name", "text"],
          ["from_email", "E-mail", "email"],
          ["message", "Message", "textarea"],
        ].map(([name, label, type]) => (
          <Field key={name} className="relative block pt-4 text-[#f0f8ff]">
            {type === "textarea" ? (
              <Textarea
                name={name}
                required
                autoResize
                rows={2}
                placeholder=" "
                className={style.control}
              />
            ) : (
              <Input
                name={name}
                type={type}
                required
                placeholder=" "
                className={style.control}
              />
            )}
            <FieldLabel className={style.label}>{label} *</FieldLabel>
          </Field>
        ))}
        <Button type="submit" className="action">
          SEND REQUEST
        </Button>
        <ModalMail
          closeModal={closeModal}
          modalIsOpen={modalIsOpen}
          message={status}
        />
      </div>
    </form>
  );
};

export default ContactForm;

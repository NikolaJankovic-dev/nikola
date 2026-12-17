import ContactForm from "./ContactForm";
export default function Contact() {
  return (
    <section className="relative h-screen w-full overflow-hidden text-foreground compact:text-center">
      <div className="absolute top-(--hero-top) left-(--hero-right) z-1 flex h-(--hero-height) w-[558px] flex-col items-center justify-center compact:inset-x-0 compact:mx-auto compact:w-[90%]">
        <h1 className="m-0 font-display text-hero font-normal compact:text-hero-compact">
          CONTACT ME
        </h1>
        <ContactForm />
      </div>
      <div className="absolute top-(--hero-top) right-(--hero-right) h-(--hero-height) w-(--hero-width) bg-[url('/contact.jpg')] bg-cover bg-center bg-no-repeat compact:hidden" />
    </section>
  );
}

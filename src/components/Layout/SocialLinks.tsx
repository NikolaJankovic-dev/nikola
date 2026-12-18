import { contactEmail } from "../../lib/contact";
import { BsGithub, BsLinkedin, BsEnvelope } from "react-icons/bs";
export default function SocialLinks({ showEmail = true }: { showEmail?: boolean }) {
  return (
    <div className="flex gap-6 text-xl">
      {showEmail && (
        <a
          aria-label="Email"
          href={"mailto:" + contactEmail}
          className="text-white hover:text-solar"
        >
          <BsEnvelope />
        </a>
      )}
      {[
        {
          name: "LinkedIn",
          href: "https://www.linkedin.com/in/nikola-jankovic-bbb7a9220/",
          Icon: BsLinkedin,
        },
        { name: "GitHub", href: "https://github.com/NikolaJankovic-dev", Icon: BsGithub },
      ].map(({ name, href, Icon }) => (
        <a
          key={name}
          href={href}
          aria-label={name}
          target="_blank"
          rel="noopener noreferrer"
          className="text-white transition duration-300 hover:text-solar motion-safe:hover:-translate-y-1"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}

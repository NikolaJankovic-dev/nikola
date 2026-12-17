import { BsGithub, BsLinkedin, BsEnvelope } from "react-icons/bs";
export default function SocialLinks() {
  return (
    <div className="flex gap-6 text-xl">
      {[
        { name: "Email", href: "mailto:dzoni6usb@gmail.com", Icon: BsEnvelope },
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
          className="text-white hover:text-solar"
        >
          <Icon />
        </a>
      ))}
    </div>
  );
}

import UseAnimations from "react-useanimations";
import github from "react-useanimations/lib/github";
import linkedin from "react-useanimations/lib/linkedin";
import archive from "react-useanimations/lib/archive";
import mail from "react-useanimations/lib/mail";

export default function SocialLinks({
  mobile = false,
  dark = false,
}: {
  mobile?: boolean;
  dark?: boolean;
}) {
  const links = [
    {
      name: "Email",
      href: "mailto:dzoni6usb@gmail.com",
      icon: mobile ? mail : archive,
      size: mobile ? 56 : 48,
    },
    {
      name: "LinkedIn",
      href: "https://www.linkedin.com/in/nikola-jankovic-bbb7a9220/",
      icon: linkedin,
      size: 56,
    },
    {
      name: "GitHub",
      href: "https://github.com/NikolaJankovic-dev",
      icon: github,
      size: 56,
    },
  ];
  return (
    <div className={mobile ? "hidden items-baseline phone:flex" : "flex phone:hidden"}>
      {links.map(({ name, href, icon, size }) => (
        <a
          key={name}
          aria-label={name}
          href={href}
          target="_blank"
          rel="noopener noreferrer"
        >
          <UseAnimations
            animation={icon}
            size={size}
            strokeColor={dark ? "black" : "white"}
            fillColor={mobile ? undefined : "white"}
          />
        </a>
      ))}
    </div>
  );
}

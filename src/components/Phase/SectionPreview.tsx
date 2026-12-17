import { Link } from "@tanstack/react-router";
import LightSaber from "./LightSaber/LightSaber";
import styles from "./SectionPreview.module.css";

const sections = {
  "/projects": { title: "Projects", image: "/projects.jpg", label: "Show me more" },
  "/aboutme": { title: "About me", image: "/about.jpg", label: "SHOW ME MORE" },
} as const;

type Props = { to: keyof typeof sections; expanded: boolean };

export default function SectionPreview({ to, expanded }: Props) {
  const { title, image, label } = sections[to];
  return (
    <section
      className="relative h-screen w-full overflow-hidden text-foreground"
      data-expanded={expanded}
    >
      <div className={styles.copy}>
        <h1 className="font-display font-normal">{title}</h1>
        <LightSaber />
        <Link
          to={to}
          className={styles.link}
          tabIndex={expanded ? -1 : 0}
          aria-hidden={expanded}
        >
          <span className="inline-block rounded-cta p-control font-display text-white">
            {label}
          </span>
        </Link>
      </div>
      <div className={styles.image} style={{ backgroundImage: `url(${image})` }} />
    </section>
  );
}

export type Project = {
  title: string;
  caption: string;
  glow: string;
  summary: string;
  role: string;
  contribution: string;
  stack: string[];
  links: { label: string; href: string }[];
  frames: { label: string; src: string; alt: string }[];
  initialFrame?: number;
};

const teamRole = "Frontend · Backend contributions";

export const projects: Project[] = [
  {
    title: "AutoKonekt",
    caption: "Three web apps. Two mobile apps. One booking experience.",
    glow: "#55da7e24",
    summary:
      "I built the frontend for three web apps and two mobile apps. A driver can describe a problem to an AI assistant, find the right service and book a slot that appears on the workshop’s live schedule.",
    role: "Frontend architecture & AI assistant",
    contribution:
      "I set up the monorepo, built the web and mobile apps and designed the AI assistant. A separate team developed the Java backend.",
    stack: ["Shaduler", "TanStack AI", "TanStack DB + ElectricSQL"],
    links: [{ label: "Visit AutoKonekt", href: "https://www.autokonekt.rs/en" }],
    frames: [
      {
        label: "Desktop",
        src: "auto-web.webp",
        alt: "AutoKonekt service search on desktop",
      },
      {
        label: "Mobile",
        src: "auto-mobile.webp",
        alt: "Mobile view of the AutoKonekt website",
      },
      {
        label: "AI assistant",
        src: "assistant.webp",
        alt: "AutoKonekt assistant in the mobile browser",
      },
    ],
  },
  {
    title: "Shaduler",
    caption: "The React calendar behind AutoKonekt’s workshop schedule.",
    glow: "#88aaff2a",
    summary:
      "I built the calendar behind AutoKonekt’s workshop scheduling as a set of React components. Each team can decide how appointments look and which interactions to enable.",
    role: "Component design & development",
    contribution:
      "I built the grid out of 15 composable parts and wrote optional React hooks for dragging, resizing and selecting time ranges. The layout handles overlapping appointments and multi-day events. I also built the documentation and interactive examples.",
    stack: ["React", "TypeScript", "shadcn/ui", "Tailwind CSS"],
    links: [{ label: "Read the docs", href: "https://shaduler.vercel.app/" }],
    frames: [
      {
        label: "Preview",
        src: "docs.webp",
        alt: "Shaduler documentation with a three-column scheduling example",
      },
      {
        label: "Calendar",
        src: "shaduler.webp",
        alt: "Overlapping appointments in Shaduler",
      },
      {
        label: "Play demo",
        src: "demo.gif",
        alt: "Animated demonstration of editing appointments in Shaduler",
      },
    ],
  },
  {
    title: "PhotoFun",
    caption: "A photo editor for custom prints, clothing and gifts.",
    glow: "#ff352a30",
    summary:
      "Customers upload a photo, compose their design and preview the finished product before ordering.",
    role: teamRole,
    contribution:
      "I worked on touch gestures and image positioning in the PhotoFun editor.",
    stack: ["Next.js", "React", "Konva", "Three.js"],
    links: [{ label: "PhotoFun", href: "https://photofun.se/" }],
    frames: [
      {
        label: "PhotoFun",
        src: "photofun-hero.webp",
        alt: "Personalised prints, T-shirt and mug",
      },
    ],
  },
];

// Keep the draft outside the published project list until launch.
export const myPlaceDraft: Project = {
  title: "My Place",
  caption: "Homebuyers can follow their apartment’s progress in 3D.",
  glow: "#72d6ff29",
  summary:
    "I built a way for homebuyers to follow their own apartment through construction. A developer enters the floors and units once, and buyers can see where their home sits in the 3D building.",
  role: "Full-stack development",
  contribution:
    "I built the building editor, the buyer view and the API and database behind both. Developers define floors and apartments once. The same model drives the 3D view buyers see alongside construction updates.",
  stack: ["TanStack Start", "Three.js", "Hono", "Drizzle", "PostgreSQL"],
  links: [],
  initialFrame: 1,
  frames: [
    {
      label: "Structure",
      src: "structure.webp",
      alt: "3D demo building during structural work",
    },
    {
      label: "Façade",
      src: "facade.webp",
      alt: "3D building with scaffolding and a crane",
    },
    {
      label: "Complete",
      src: "complete.webp",
      alt: "Completed apartment building in the 3D demo",
    },
  ],
};

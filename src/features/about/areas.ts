type Area = {
  name: string;
  x: number;
  y: number;
  tools: Record<string, string>;
};
export const areas: Area[] = [
  {
    name: "Frontend",
    x: 18,
    y: 30,
    tools: {
      "TanStack Start":
        "Three web apps share a design system, but each ships on its own schedule. I chose TanStack Start for all three.",
      "Next.js":
        "On PhotoFun’s storefront, customers can go from choosing a blank mug to ordering one with their own design.",
      React:
        "Drivers, workshops and administrators each have their own app. I built the interfaces around a shared set of React components.",
      TypeScript: "Typed props describe how events, columns and time slots fit together.",
      Vite: "Vite powers local development and bundles this portfolio.",
      JavaScript: "The storefront connects the editor, product options and checkout.",
      "Vue.js":
        "Much of my Vue work involved maintaining existing apps, from updating shared components to fixing how forms handle input.",
      Nuxt: "Maintaining several Nuxt sites meant checking how a change to one shared component affected different page layouts.",
      Quasar:
        "My maintenance work on Quasar apps focused on fitting Vue components into existing screens.",
    },
  },
  {
    name: "UI & design",
    x: 48,
    y: 10,
    tools: {
      "shadcn/ui":
        "Shared UI components keep forms and layouts consistent across the three web apps.",
      "Tailwind CSS":
        "Utility classes let the same calendar take on different visual styles.",
      "UI SDK":
        "UI SDK powers the gallery dialogs, the calendar dropdowns and its code viewer.",
      NativeWind:
        "Utility classes carry the visual language of the web apps onto mobile.",
    },
  },
  {
    name: "Mobile",
    x: 78,
    y: 26,
    tools: {
      "React Native":
        "A driver needs to find a free slot. A workshop needs to see the whole day. I built a mobile app for each side of that booking.",
      Expo: "Customers can start with a photo from their phone and return to saved designs.",
      "Expo Router":
        "File-based routes organize screens in the customer and partner apps.",
    },
  },
  {
    name: "Creative",
    x: 39,
    y: 43,
    tools: {
      "Three.js": "A live texture puts the latest artwork on a rotating product.",
      Konva:
        "The photo and caption move independently and come together in the exported print.",
      Motion:
        "Scroll position controls the depth of the landscape and the movement of the astronaut.",
      "React Three Fiber":
        "React components bring the product model, lighting and camera controls together in the 3D preview.",
    },
  },
  {
    name: "Data",
    x: 84,
    y: 56,
    tools: {
      "TanStack DB":
        "Local collections keep the partner schedule responsive as appointments change.",
      "TanStack Query": "The mobile apps cache data between screens.",
      Zustand: "Local UI state follows customers between screens.",
      "TanStack Form":
        "Service-specific questionnaires collect the details a workshop needs.",
      Zod: "Schemas validate form data before submission.",
    },
  },
  {
    name: "AI & sync",
    x: 59,
    y: 73,
    tools: {
      "TanStack AI":
        "The assistant translates a driver’s description into filters for a workshop search.",
      Anthropic:
        "Claude Haiku helps identify the right service while drivers choose the provider.",
      SSE: "The same endpoint streams answers to web and mobile.",
      ElectricSQL: "Changes reach the partner app without constant polling.",
    },
  },
  {
    name: "Tooling",
    x: 22,
    y: 66,
    tools: {
      Turborepo:
        "The monorepo I set up brings three web apps and two mobile apps together with their shared packages.",
      "pnpm Workspaces": "Shared packages hold UI components and helpers.",
      Electron:
        "The in-store kiosk opens the web experience in a dedicated full-screen window.",
      Git: "This portfolio’s move to TanStack Start began on a separate branch, where I could test the new transitions alongside the original site.",
    },
  },
  {
    name: "Backend",
    x: 33,
    y: 89,
    tools: {
      "Node.js":
        "My backend work covers API routes, request handling and database access.",
      Hono: "On full-stack projects, Hono handles the HTTP routes between the interface and the database.",
      "Drizzle ORM": "Typed queries connect application logic to the database.",
      PostgreSQL:
        "A building has floors, and each floor has apartments. PostgreSQL keeps those relationships intact as the building changes.",
      Convex:
        "Each message passes a server-side check before a Convex mutation saves it. A query retrieves it later.",
    },
  },
  {
    name: "Games",
    x: 65,
    y: 44,
    tools: {
      PixiJS:
        "In my 2D browser games, layers of sprites and textures make up the scenes players interact with.",
      Phaser:
        "In one runner game, the character switches between running, jumping and falling animations as the player moves.",
    },
  },
];

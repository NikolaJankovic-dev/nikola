export const projects = [
  {
    title: "Reset",
    image: "https://i.imgur.com/MGrBQ3U.png",
    description:
      "Reset is a voting platform. Users choose the biggest hit of 2021 in several categories. Reset was very popular on social media on December 2021 and January 2022.",
    distance: 90,
    device: "phone",
    href: "https://reset-10ae0.web.app/",
  },
  {
    title: "BITSHOW",
    image: "https://i.imgur.com/BlbqyES.png",
    description: "Track your favorite TV shows with BitShow!",
    distance: 180,
    device: "tv",
    href: "https://nikolatvmaze-850rvk16e-nikolajankovic-dev.vercel.app/index.html",
  },
  {
    title: "TEMBO",
    image: "https://i.imgur.com/hOhjX7P.png",
    description:
      "Tembo is a travel agency. Explore Kenya, Egypt, or Tanzania with Tambo! More details coming soon.",
    distance: 270,
    device: "desktop",
    href: "#",
  },
  {
    title: "Job-Book",
    image: "https://i.imgur.com/F52kFyp.png",
    description:
      "Certification project at BIT. On this web app, you can track, create and delete candidates and interview reports.",
    distance: 90,
    device: "laptop",
  },
] as const;
export type Project = (typeof projects)[number];

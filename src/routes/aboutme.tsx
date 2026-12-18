import { createFileRoute } from "@tanstack/react-router";
import AboutMe from "../features/about/AboutMe";

export const Route = createFileRoute("/aboutme")({
  head: () => ({ meta: [{ title: "About me — Nikola Jankovic" }] }),
  component: AboutMe,
});

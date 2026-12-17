import { createFileRoute } from "@tanstack/react-router";
import AboutMe from "../features/about/AboutMe";

export const Route = createFileRoute("/aboutme")({
  component: AboutMe,
});

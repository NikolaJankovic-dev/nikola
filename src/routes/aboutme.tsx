import { createFileRoute } from "@tanstack/react-router";
import AboutMe from "../components/Pages/AboutMe";

export const Route = createFileRoute("/aboutme")({
  component: AboutMe,
});

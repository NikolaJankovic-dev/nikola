import { createFileRoute } from "@tanstack/react-router";
import Projects from "../components/Pages/Projects";

export const Route = createFileRoute("/projects")({
  component: Projects,
});

import { projects } from "./projectsData";
import ProjectCard from "./cards/ProjectCard";

export default function Projects() {
  return (
    <main className="absolute top-[100vh] flex w-full flex-col bg-foreground leading-[36px]">
      {projects.map((project) => (
        <ProjectCard key={project.title} project={project} />
      ))}
    </main>
  );
}

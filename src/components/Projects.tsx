import { projects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { Section } from "@/components/Section";

export function Projects() {
  return (
    <Section id="projects" title="Projects">
      <ul className="-mt-6 divide-y divide-border">
        {projects.map((project) => (
          <li key={project.slug} className="reveal">
            <ProjectCard project={project} />
          </li>
        ))}
      </ul>
    </Section>
  );
}

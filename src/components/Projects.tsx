import { projects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="Projects" />
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={i * 0.05}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}

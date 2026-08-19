import Link from "next/link";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const cardInner = (
    <div className="flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition hover:-translate-y-0.5 hover:border-accent">
      <h3 className="text-lg font-semibold text-fg">{project.name}</h3>
      <p className="mt-2 text-sm text-muted">{project.tagline}</p>
      <ul className="mt-4 flex-1 space-y-1.5 text-sm text-fg">
        {project.bullets.slice(0, 2).map((bullet) => (
          <li key={bullet} className="flex gap-2">
            <span className="text-accent">–</span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
          >
            {tech}
          </span>
        ))}
      </div>
      <div className="mt-5 text-sm font-medium text-accent">
        {project.caseStudy ? "Read case study →" : `${project.links[0]?.label} →`}
      </div>
    </div>
  );

  if (project.caseStudy) {
    return (
      <Link href={`/projects/${project.slug}`} className="block h-full">
        {cardInner}
      </Link>
    );
  }

  const link = project.links[0];
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className="block h-full">
      {cardInner}
    </a>
  );
}

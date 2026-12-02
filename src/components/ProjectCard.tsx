import { ViewTransition } from "react";
import Link from "next/link";
import type { Project } from "@/lib/types";

const ROW = "group grid gap-x-8 gap-y-3 py-6 sm:grid-cols-[1fr_auto] sm:items-baseline";

export function ProjectCard({ project }: { project: Project }) {
  const link = project.links[0];

  const body = (
    <>
      <div>
        <h3 className="text-[1.5rem] font-medium leading-snug transition duration-300 ease-out group-hover:translate-x-1 group-hover:text-accent">
          <ViewTransition
            name={`project-title-${project.slug}`}
            share="morph"
            default="none"
          >
            <span>{project.name}</span>
          </ViewTransition>
        </h3>
        <p className="mt-1 max-w-2xl text-[1.0625rem] leading-relaxed">{project.tagline}</p>
        <p className="mt-2 text-[0.875rem] text-muted">{project.stack.join(", ")}</p>
      </div>
      <span className="text-[0.9375rem] font-medium text-accent underline-offset-4 group-hover:underline">
        {project.caseStudy ? "Read case study" : link.label}
      </span>
    </>
  );

  if (project.caseStudy) {
    return (
      <Link
        href={`/projects/${project.slug}`}
        transitionTypes={["nav-forward"]}
        className={ROW}
      >
        {body}
      </Link>
    );
  }

  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className={ROW}>
      {body}
    </a>
  );
}

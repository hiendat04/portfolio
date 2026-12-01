import { ViewTransition } from "react";
import type { ReactNode } from "react";
import type { Project } from "@/lib/types";
import { projects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";

export function CaseStudyLayout({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  const readNext = projects.filter((p) => p.caseStudy && p.slug !== project.slug);

  return (
    <main className="mx-auto max-w-5xl px-5 sm:px-8">
      <header className="mx-auto max-w-[42rem] pb-10 pt-14 sm:pb-12 sm:pt-20">
        <h1 className="text-[clamp(2.375rem,5.5vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.02em]">
          <ViewTransition
            name={`project-title-${project.slug}`}
            share="morph"
            default="none"
          >
            <span>{project.name}</span>
          </ViewTransition>
        </h1>
        <p className="mt-3 text-[clamp(1.25rem,2.4vw,1.5rem)] leading-snug text-muted">
          {project.tagline}
        </p>
        <p className="mt-5 text-[0.9375rem] text-muted">{project.stack.join(", ")}</p>
        <div className="mt-7 flex flex-wrap gap-2.5">
          {project.links.map((link, i) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className={`rounded-md px-4 py-2 text-[0.9375rem] font-medium transition-colors ${
                i === 0
                  ? "bg-accent text-accent-fg hover:bg-accent-hover"
                  : "border border-border bg-card hover:border-fg"
              }`}
            >
              {link.label}
            </a>
          ))}
        </div>
      </header>

      <div className="mx-auto max-w-[42rem] space-y-14 border-t border-border pb-16 pt-12">
        {children}
      </div>

      {readNext.length > 0 && (
        <section className="mx-auto max-w-[42rem] pb-16">
          <h2 className="border-t border-border pt-8 text-[1.75rem] font-medium leading-tight tracking-[-0.01em]">
            Read next
          </h2>
          <div className="mt-2 divide-y divide-border">
            {readNext.map((p) => (
              <ProjectCard key={p.slug} project={p} />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

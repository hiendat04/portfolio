import Link from "next/link";
import type { ReactNode } from "react";
import type { Project } from "@/lib/types";
import { Reveal } from "@/components/motion/Reveal";
import { TechChip } from "@/components/TechChip";
import { ScrollProgress } from "@/components/ScrollProgress";

export function CaseStudyLayout({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <ScrollProgress />
      <Reveal>
        <Link
          href="/#projects"
          className="text-sm text-muted transition-colors hover:text-accent"
        >
          ← Back to projects
        </Link>
      </Reveal>
      <Reveal delay={0.05}>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          {project.name}
        </h1>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-3 max-w-2xl text-lg text-muted">{project.tagline}</p>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <TechChip key={tech} name={tech} />
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.2}>
        <div className="mt-10 space-y-8">{children}</div>
      </Reveal>
      <Reveal delay={0.25}>
        <div className="mt-12 flex flex-wrap gap-4 text-sm">
          {project.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
            >
              {link.label} →
            </a>
          ))}
        </div>
      </Reveal>
    </main>
  );
}

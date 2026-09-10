import Image from "next/image";
import Link from "next/link";
import type { Project } from "@/lib/types";
import { TechChip } from "@/components/TechChip";
import { CardSpotlight } from "@/components/CardSpotlight";

export function ProjectCard({ project }: { project: Project }) {
  const cardInner = (
    <CardSpotlight>
      <div className="flex h-full flex-col overflow-hidden rounded-2xl border border-border bg-card transition hover:-translate-y-0.5 hover:border-accent">
        {project.image && (
          <div className="relative aspect-[2000/843] w-full border-b border-border">
            <Image
              src={project.image}
              alt={`${project.name} architecture diagram`}
              fill
              sizes="(min-width: 640px) 50vw, 100vw"
              className="object-cover"
            />
          </div>
        )}
        <div className="flex flex-1 flex-col p-6">
          <h3 className="text-lg font-semibold text-fg">{project.name}</h3>
          <p className="mt-2 text-sm text-muted">{project.tagline}</p>
          <ul className="mt-4 flex-1 space-y-1.5 text-sm text-fg">
            {project.bullets.slice(0, 2).map((bullet) => (
              <li key={bullet} className="flex gap-2">
                <span className="text-accent">•</span>
                <span>{bullet}</span>
              </li>
            ))}
          </ul>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.stack.map((tech) => (
              <TechChip key={tech} name={tech} />
            ))}
          </div>
          <div className="mt-5 text-sm font-medium text-accent">
            {project.caseStudy ? "Read case study →" : `${project.links[0]?.label} →`}
          </div>
        </div>
      </div>
    </CardSpotlight>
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

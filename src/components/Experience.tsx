import Image from "next/image";
import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="Experience" />
        </h2>
      </Reveal>
      <div className="mt-8 space-y-10 border-l border-border pl-6">
        {experience.map((entry, i) => {
          const baseDelay = i * 0.08;
          return (
            <div key={`${entry.org}-${entry.role}`} className="relative">
              <span className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-accent" />
              <Reveal delay={baseDelay}>
                <div className="flex items-start gap-3">
                  {entry.logo && (
                    <Image
                      src={entry.logo}
                      alt={`${entry.org} logo`}
                      width={100}
                      height={100}
                      className="h-10 w-10 shrink-0 rounded-lg border border-border object-cover"
                    />
                  )}
                  <div className="flex-1">
                    <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                      <h3 className="text-base font-semibold text-fg">{entry.role}</h3>
                      <span className="text-sm text-muted">
                        {entry.start} – {entry.end}
                      </span>
                    </div>
                    <p className="text-sm text-muted">
                      {entry.org} · {entry.location}
                    </p>
                  </div>
                </div>
              </Reveal>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fg">
                {entry.bullets.map((bullet, bi) => (
                  <li key={bullet}>
                    <Reveal delay={baseDelay + 0.08 + bi * 0.03} className="flex gap-2">
                      <span className="text-accent">•</span>
                      <span>{bullet}</span>
                    </Reveal>
                  </li>
                ))}
              </ul>
            </div>
          );
        })}
      </div>
    </section>
  );
}

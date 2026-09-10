import { skills } from "@/content/skills";
import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";
import { TechChip } from "@/components/TechChip";

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="Skills" />
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {skills.map((group, i) => (
          <Reveal key={group.category} delay={i * 0.05}>
            <div>
              <h3 className="text-sm font-semibold text-fg">{group.category}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <TechChip key={item} name={item} />
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}

import { skills } from "@/content/skills";
import { Section } from "@/components/Section";

export function Skills() {
  return (
    <Section id="skills" title="Skills">
      <dl className="divide-y divide-border">
        {skills.map((group) => (
          <div
            key={group.category}
            className="reveal grid gap-x-10 gap-y-1 py-3.5 first:pt-0 last:pb-0 sm:grid-cols-[13rem_1fr]"
          >
            <dt className="font-semibold">{group.category}</dt>
            <dd>{group.items.join(", ")}</dd>
          </div>
        ))}
      </dl>
    </Section>
  );
}

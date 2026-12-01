import { experience } from "@/content/experience";
import { Section } from "@/components/Section";

export function Experience() {
  return (
    <Section id="experience" title="Experience">
      <ol className="divide-y divide-border">
        {experience.map((entry) => (
          <li
            key={`${entry.org}-${entry.role}`}
            className="grid gap-x-10 gap-y-2 py-8 first:pt-0 last:pb-0 sm:grid-cols-[13rem_1fr]"
          >
            <p className="text-[0.9375rem] text-muted sm:pt-1">
              {entry.start} – {entry.end}
              <br />
              {entry.location}
            </p>
            <div>
              <h3 className="text-[1.25rem] font-semibold leading-snug">{entry.role}</h3>
              <p className="text-muted">{entry.org}</p>
              <ul className="mt-3 list-disc space-y-2 pl-5 leading-relaxed marker:text-muted">
                {entry.bullets.map((bullet) => (
                  <li key={bullet}>{bullet}</li>
                ))}
              </ul>
            </div>
          </li>
        ))}
      </ol>
    </Section>
  );
}

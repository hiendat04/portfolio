import { site } from "@/content/site";
import { Section } from "@/components/Section";

export function Contact() {
  return (
    <Section id="contact" title="Contact">
      <p className="reveal max-w-3xl font-serif text-[1.5rem] font-medium leading-snug">
        Open to backend, applied AI, MLOps and data engineering roles.
      </p>
      <p className="reveal mt-2 max-w-3xl text-[1.1875rem] leading-[1.7]">
        Email is the fastest way to reach me, at{" "}
        <a href={`mailto:${site.email}`} className="link">
          {site.email}
        </a>
        . You can also find me on{" "}
        <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link">
          LinkedIn
        </a>{" "}
        and{" "}
        <a href={site.github} target="_blank" rel="noopener noreferrer" className="link">
          GitHub
        </a>
        , or{" "}
        <a href={site.resumeUrl} download className="link">
          download my resume
        </a>
        .
      </p>
    </Section>
  );
}

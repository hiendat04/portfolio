import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="About" />
        </h2>
      </Reveal>
      <Reveal delay={0.05}>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fg">
          {site.bio}
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-4 text-sm text-muted">{site.education}</p>
      </Reveal>
    </section>
  );
}

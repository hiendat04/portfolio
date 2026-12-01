import { site } from "@/content/site";
import { CopyEmail } from "@/components/CopyEmail";

export function Hero() {
  return (
    <section className="mx-auto max-w-5xl px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24">
      <h1 className="rise max-w-4xl text-[clamp(2.5rem,6vw,4.25rem)] font-medium leading-[1.08] tracking-[-0.02em]">
        I build data pipelines, then prove they&rsquo;re right.
      </h1>

      <p
        className="rise mt-6 max-w-2xl text-[1.1875rem] leading-[1.65] text-muted"
        style={{ animationDelay: "90ms" }}
      >
        Backend engineer moving into applied AI, MLOps and data engineering.
        Most of my time goes to lineage, deduplication and validation, because
        a model is only as trustworthy as the data feeding it.
      </p>

      <div className="rise mt-9" style={{ animationDelay: "180ms" }}>
        <CopyEmail />
        <p className="mt-4 text-[0.9375rem] text-muted">
          Based in {site.location} and {site.availability.toLowerCase()}. Also on{" "}
          <a href={site.github} target="_blank" rel="noopener noreferrer" className="link">
            GitHub
          </a>{" "}
          and{" "}
          <a href={site.linkedin} target="_blank" rel="noopener noreferrer" className="link">
            LinkedIn
          </a>
          .
        </p>
      </div>
    </section>
  );
}

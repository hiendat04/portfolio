import { site } from "@/content/site";
import { CopyEmail } from "@/components/CopyEmail";

const HEADLINE = "I build data pipelines, and the platforms that serve ML and LLMs in the cloud.";

export function Hero() {
  const words = HEADLINE.split(" ");

  return (
    <section className="mx-auto max-w-5xl px-5 pb-12 pt-16 sm:px-8 sm:pb-16 sm:pt-24">
      {/* Words settle in one after another; the label keeps it one phrase for screen readers. */}
      <h1
        aria-label={HEADLINE}
        className="max-w-4xl text-[clamp(2.375rem,5.4vw,4rem)] font-medium leading-[1.1] tracking-[-0.02em]"
      >
        {words.map((word, i) => (
          <span key={i} aria-hidden="true">
            <span className="word" style={{ animationDelay: `${i * 55}ms` }}>
              {word}
            </span>{" "}
          </span>
        ))}
      </h1>

      <p
        className="rise mt-6 max-w-2xl text-[1.1875rem] leading-[1.65] text-muted"
        style={{ animationDelay: `${words.length * 55 + 80}ms` }}
      >
        From raw events to a model answering in production: streaming and batch
        pipelines, feature stores, model serving and LLM agents, deployed on
        Kubernetes in AWS and Google Cloud. Most of my time goes to lineage,
        deduplication and validation, because a model is only as trustworthy as
        the data feeding it.
      </p>

      <div className="rise mt-9" style={{ animationDelay: `${words.length * 55 + 180}ms` }}>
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

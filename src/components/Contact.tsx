import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";

export function Contact() {
  return (
    <footer id="contact" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="Contact" />
        </h2>
        <p className="mt-4 max-w-xl text-base text-fg">
          Open to backend, applied AI, MLOps, and data engineering roles. The
          fastest way to reach me is email.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <a
            href={`mailto:${site.email}`}
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            {site.email}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            LinkedIn
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            GitHub
          </a>
        </div>
        <p className="mt-10 text-xs text-muted">
          © {new Date().getFullYear()} {site.name}. Built with Next.js &amp; Tailwind CSS.{" "}
          <a
            href={site.portfolioRepo}
            target="_blank"
            rel="noopener noreferrer"
            className="underline decoration-border underline-offset-2 transition-colors hover:text-accent"
          >
            View source
          </a>
        </p>
      </Reveal>
    </footer>
  );
}

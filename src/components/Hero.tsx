import Image from "next/image";
import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";
import { HeroSpotlight } from "@/components/HeroSpotlight";

export function Hero() {
  return (
    <section className="relative mx-auto max-w-4xl overflow-hidden px-6 pb-20 pt-24 sm:pt-32">
      <HeroSpotlight />
      <div className="relative flex flex-col gap-8 sm:flex-row sm:items-center">
        <Reveal>
          <Image
            src="/images/self-image.png"
            alt={site.name}
            width={800}
            height={1066}
            priority
            className="h-40 w-40 shrink-0 rounded-full border border-border object-cover sm:h-48 sm:w-48"
          />
        </Reveal>
        <div className="flex-1">
          <Reveal delay={0.05}>
            <p className="text-sm font-medium text-accent">{site.role}</p>
            <h1 className="mt-1 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
              {site.name}
            </h1>
          </Reveal>
          <Reveal delay={0.1}>
            <p className="mt-5 max-w-2xl text-lg text-muted">{site.tagline}</p>
          </Reveal>
          <Reveal delay={0.15}>
            <div className="mt-8 flex flex-wrap gap-4 text-sm">
              <a
                href={`mailto:${site.email}`}
                className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
              >
                Email
              </a>
              <a
                href={site.github}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
              >
                GitHub
              </a>
              <a
                href={site.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
              >
                LinkedIn
              </a>
            </div>
          </Reveal>
        </div>
      </div>
    </section>
  );
}

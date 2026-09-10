import { Reveal } from "@/components/motion/Reveal";
import { DecodeText } from "@/components/DecodeText";
import { GitHubActivity } from "@/components/GitHubActivity";
import { LeetCodeActivity } from "@/components/LeetCodeActivity";

export function Activity() {
  return (
    <section id="activity" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          <DecodeText text="Activity" />
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        <Reveal>
          <GitHubActivity />
        </Reveal>
        <Reveal delay={0.05}>
          <LeetCodeActivity />
        </Reveal>
      </div>
    </section>
  );
}

import Image from "next/image";
import { site } from "@/content/site";
import { Section } from "@/components/Section";

export function About() {
  return (
    <Section id="about" title="About">
      <div className="grid gap-x-10 gap-y-6 sm:grid-cols-[13rem_1fr]">
        <div className="relative aspect-[4/5] w-44 overflow-hidden rounded-lg sm:w-full">
          {/* The source is a full-length shot; zoom toward the face for a portrait crop. */}
          <Image
            src="/images/self-image.png"
            alt={`Portrait of ${site.name}`}
            fill
            // Rendered width times the 2.3x zoom, so the crop stays sharp.
            sizes="480px"
            className="origin-[51%_58%] scale-[2.3] object-cover"
          />
        </div>
        <div className="max-w-[38rem]">
          <p className="text-[1.1875rem] leading-[1.7]">{site.bio}</p>
          <p className="mt-5 text-[0.9375rem] text-muted">{site.education}</p>
        </div>
      </div>
    </Section>
  );
}

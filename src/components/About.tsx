import Image from "next/image";
import { site } from "@/content/site";
import { Section } from "@/components/Section";

export function About() {
  return (
    <Section id="about" title="About">
      <div className="reveal grid gap-x-10 gap-y-6 sm:grid-cols-[13rem_1fr]">
        <div className="relative aspect-[4/5] w-44 overflow-hidden rounded-lg sm:w-full">
          {/* Cropped from self-image.png at full resolution and sharpened, instead of zooming in CSS. */}
          <Image
            src="/images/portrait.jpg"
            alt={`Portrait of ${site.name}`}
            fill
            sizes="(min-width: 640px) 208px, 176px"
            quality={90}
            className="object-cover"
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

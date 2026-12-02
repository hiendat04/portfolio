import Image from "next/image";
import { certifications } from "@/content/certifications";
import { Section } from "@/components/Section";

export function Certifications() {
  return (
    <Section id="certifications" title="Certifications">
      <ul className="divide-y divide-border">
        {certifications.map((cert) => (
          <li key={cert.code} className="reveal flex items-center gap-6 py-6 first:pt-0 last:pb-0">
            <a href={cert.url} target="_blank" rel="noopener noreferrer" className="shrink-0">
              <Image
                src={cert.image}
                alt={`${cert.name} badge`}
                width={128}
                height={128}
                className="h-24 w-24 sm:h-32 sm:w-32"
              />
            </a>
            <div>
              <h3 className="text-[1.25rem] font-semibold leading-snug">{cert.name}</h3>
              <p className="text-muted">
                {cert.issuer}, {cert.code}
              </p>
              <p className="mt-1 text-[0.9375rem] text-muted">
                Issued {cert.issued}, valid through {cert.expires}
              </p>
              <a
                href={cert.url}
                target="_blank"
                rel="noopener noreferrer"
                className="link mt-2 inline-block text-[0.9375rem]"
              >
                Verify on Credly
              </a>
            </div>
          </li>
        ))}
      </ul>
    </Section>
  );
}

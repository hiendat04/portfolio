import type { MetadataRoute } from "next";
import { site } from "@/content/site";
import { projects } from "@/content/projects";

export default function sitemap(): MetadataRoute.Sitemap {
  const caseStudyRoutes = projects
    .filter((p) => p.caseStudy)
    .map((p) => ({
      url: `${site.url}/projects/${p.slug}`,
      lastModified: new Date(),
    }));

  return [{ url: site.url, lastModified: new Date() }, ...caseStudyRoutes];
}

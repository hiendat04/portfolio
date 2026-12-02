import type { Project } from "@/lib/types";

export const projects: Project[] = [
  {
    slug: "fraudstream",
    name: "FraudStream",
    tagline:
      "A fraud detection platform with an LLM analyst copilot, deployed on Google Cloud",
    stack: [
      "Kafka",
      "Flink",
      "Spark",
      "Iceberg",
      "Airflow",
      "Feast",
      "XGBoost",
      "KServe",
      "kagent",
      "MCP",
      "pgvector",
      "llm-d",
      "Kubernetes",
      "Jenkins",
      "Terraform",
      "GCP",
    ],
    bullets: [
      "Beat a p95 500 ms SLA at 200 ms and held 120 req/s with 0 of 46,714 failures via KServe and async FastAPI.",
      "Served 2,000 of 2,000 requests through a failed release by gating Helm upgrades on Kubernetes with auto-rollback.",
      "Promoted a canary model 20% to 100% in 47 min via Jenkins; it held twice and rolled back on failures.",
      "Cut median LLM TTFT 4.4x (47.0 → 10.7 s) by routing with llm-d’s prefix-cache-aware picker over round-robin.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/hiendat04/fraudstream" }],
    caseStudy: true,
    image: "/images/fraudstream/data-and-ml-platform.png",
  },
  {
    slug: "jenkins-mailer-plugin",
    name: "Jenkins Mailer Plugin",
    tagline: "Open-source bugfix in the Jenkins core Mailer plugin",
    stack: ["Java", "Maven", "JUnit"],
    bullets: [
      "Fixed a production-facing NullPointerException and strengthened optional-email input validation using Util.fixEmptyAndTrim, backed by targeted JUnit tests to prevent regressions.",
    ],
    links: [
      { label: "Pull Request", url: "https://github.com/jenkinsci/mailer-plugin/pull/620" },
    ],
    caseStudy: false,
  },
];

export function getProjectBySlug(slug: string): Project | undefined {
  return projects.find((p) => p.slug === slug);
}

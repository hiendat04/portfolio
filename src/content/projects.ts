import type { Project } from "@/lib/types";

export const projects: Project[] = [
  {
    slug: "fraudstream",
    name: "FraudStream",
    tagline:
      "A real-time fraud-analytics lakehouse unifying batch and streaming pipelines",
    stack: [
      "Apache Spark",
      "Apache Flink",
      "Apache Kafka",
      "Apache Airflow",
      "Apache Iceberg",
      "DataHub",
      "PostgreSQL",
    ],
    bullets: [
      "Architected a unified batch & streaming fraud lakehouse spanning 500K+ offline and 512K+ streaming transactions in one Apache Iceberg catalog, using dual Spark/Flink pipelines on Kafka and PostgreSQL.",
      "Accomplished an 11.7x faster ETL stage (246s to 21s) by enabling AQE and right-sizing shuffle partitions from 200 to 8.",
      "Accomplished an 80% smaller streaming graph (30 to 6 vertices) and a draining Kafka backlog by enabling operator chaining and 4x parallelism.",
      "Accomplished governed, leakage-free fraud data with validated lineage across 3 pipelines in DataHub, by orchestrating Bronze-to-Gold jobs via asset-aware Airflow DAGs.",
    ],
    links: [
      {
        label: "GitHub",
        url: "https://github.com/hiendat04/fraudstream/tree/feature/e2e-fraudstream-platform",
      },
    ],
    caseStudy: true,
    image: "/images/architecture.png",
  },
  {
    slug: "microservices-banking",
    name: "Microservices Banking System",
    tagline: "A 3-service banking backend with full observability and secure auth",
    stack: [
      "Java",
      "Spring Boot",
      "Spring Cloud",
      "MySQL",
      "Docker",
      "Kubernetes",
      "Kafka",
      "OpenTelemetry",
      "Prometheus",
      "Grafana",
      "Keycloak",
    ],
    bullets: [
      "Designed and built a 3-service banking backend (Accounts, Cards, Loans) with 15+ REST endpoints documented through OpenAPI/Swagger, improving service separation and making APIs easier to test and consume.",
      "Added production-focused capabilities including Dockerized local deployment, Kubernetes-ready service packaging, distributed tracing, and metrics dashboards; instrumented 100% of core service requests with OpenTelemetry to improve debugging and visibility across services.",
    ],
    links: [
      { label: "Accounts Service", url: "https://github.com/hiendat04/microservice-accounts" },
      { label: "Cards Service", url: "https://github.com/hiendat04/microservice-cards" },
      { label: "Loans Service", url: "https://github.com/hiendat04/microservice-loans" },
      { label: "Config Server", url: "https://github.com/hiendat04/microservice-config-server" },
      { label: "Eureka Server", url: "https://github.com/hiendat04/microservice-eureka-server" },
      { label: "Gateway Server", url: "https://github.com/hiendat04/microservice-gateway-server" },
    ],
    caseStudy: true,
  },
  {
    slug: "mocknest",
    name: "MockNest",
    tagline:
      "A VS Code extension that turns an OpenAPI spec into a running local mock API server",
    stack: ["TypeScript", "Node.js", "VS Code Extension API", "OpenAPI"],
    bullets: [
      "Built a reusable core package that parses OpenAPI documents and serves fully mocked endpoints, plus a VS Code extension that surfaces the workflow directly in the editor.",
      "Eliminated backend-readiness as a blocker for frontend work by enabling API-first, parallel frontend/backend development against a local mock server generated straight from the spec.",
    ],
    links: [{ label: "GitHub", url: "https://github.com/hiendat04/mocknest" }],
    caseStudy: false,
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

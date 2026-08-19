import type { SkillGroup } from "@/lib/types";

export const skills: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "Java", "SQL (PostgreSQL, MySQL, Trino)", "C++", "TypeScript", "JavaScript"],
  },
  {
    category: "Data Engineering & Streaming",
    items: ["Apache Spark", "Apache Kafka", "Apache Flink", "Apache Airflow", "Apache Iceberg", "Trino", "AWS Glue"],
  },
  {
    category: "MLOps, Cloud & DevOps",
    items: ["AWS", "Docker", "Kubernetes", "DataHub", "OpenTelemetry", "Git"],
  },
  {
    category: "Backend",
    items: ["Spring Boot", "Spring Security (JWT/OAuth2)", "Spring Data JPA", "Hibernate", "JUnit5", "FastAPI", "Flask", "React Query (TanStack)"],
  },
  {
    category: "Database",
    items: ["PostgreSQL", "MySQL"],
  },
  {
    category: "Frontend",
    items: ["Next.js", "React", "Tailwind CSS"],
  },
];

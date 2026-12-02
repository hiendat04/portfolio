import type { SkillGroup } from "@/lib/types";

// Mirrors "Technical Skills" in public/resume/Dat_Mai_Resume.pdf.
export const skills: SkillGroup[] = [
  {
    category: "Languages",
    items: ["Python", "Java", "SQL", "Bash"],
  },
  {
    category: "ML & MLOps",
    items: ["scikit-learn", "XGBoost", "pandas", "MLflow", "Kubeflow", "KServe", "Feast", "Airflow"],
  },
  {
    category: "LLMs & Agents",
    items: ["RAG", "pgvector", "llama.cpp", "llm-d", "LLM agents (kagent, MCP, A2A)", "LLM evaluation", "Claude Code"],
  },
  {
    category: "Backend & Data",
    items: ["FastAPI", "Spring Boot", "REST APIs", "PostgreSQL", "Redis", "Kafka", "Flink", "Spark", "Iceberg"],
  },
  {
    category: "Cloud & DevOps",
    items: ["Docker", "Kubernetes", "Helm", "KEDA", "Jenkins CI/CD", "Terraform", "AWS", "Google Cloud", "Linux", "Git"],
  },
];

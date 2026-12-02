import type { ExperienceEntry } from "@/lib/types";

export const experience: ExperienceEntry[] = [
  {
    role: "Software Engineer",
    org: "FinX Connect",
    location: "Remote (Dallas, TX)",
    start: "Jul 2025",
    end: "Apr 2026",
    logo: "/images/finx_connect_logo.jpeg",
    bullets: [
      "Sped up endpoints 10x (1.8s → 180ms) by fixing N+1 queries via JOIN fetch and batching in Spring Data JPA.",
      "Cut auth-related errors 40% by architecting end-to-end JWT authentication and authorization in Spring Security.",
      "Designed one data model of 20+ normalized PostgreSQL tables with integrity constraints for every core service.",
      "Cut redundant API calls 50% across 10+ integrated APIs with React Query caching in a Next.js frontend.",
      "Reduced deployment integration issues 35% with JUnit5 unit tests across 15+ features and code reviews.",
    ],
  },
  {
    role: "Graduate Teaching Assistant",
    org: "Wichita State University",
    location: "Wichita, KS",
    start: "Jan 2026",
    end: "Present",
    logo: "/images/wichita_state_university_logo.jpeg",
    bullets: [
      "Built C++ skills for 50+ undergraduates by teaching memory management, pointer arithmetic and polymorphism.",
      "Closed conceptual gaps for 50+ students with oral code walkthroughs on runtime behavior and algorithmic complexity.",
      "Guided 50+ students to production-quality code with in-depth code reviews on memory management and OOP.",
    ],
  },
  {
    role: "Data Engineer Intern",
    org: "Sun Life Financial",
    location: "Ho Chi Minh, VN",
    start: "Feb 2025",
    end: "Jun 2025",
    logo: "/images/sun_life_financial_logo.jpeg",
    bullets: [
      "Made AWS migration validation 80% faster on 100,000+ records by automating referential-integrity checks in Python.",
      "Cut ETL errors 30% for 1,000+ internal users by optimizing AWS Glue (PySpark) jobs processing tens of GBs daily.",
    ],
  },
  {
    role: "Data Analyst Intern",
    org: "Sun Life Financial",
    location: "Ho Chi Minh, VN",
    start: "Jun 2024",
    end: "Sep 2024",
    logo: "/images/sun_life_financial_logo.jpeg",
    bullets: [
      "Delivered executive-reporting insights from 10,000+ insurance contracts using Python, SQL and Excel.",
      "Resolved 200+ data errors, signed off by stakeholders, by debugging pipeline discrepancies with cross-functional teams.",
    ],
  },
];

import type { ExperienceEntry } from "@/lib/types";

export const experience: ExperienceEntry[] = [
  {
    role: "Graduate Teaching Assistant — OOP & Programming Paradigms",
    org: "Wichita State University",
    location: "Kansas, U.S.",
    start: "Jan 2026",
    end: "May 2026",
    logo: "/images/wichita_state_university_logo.jpeg",
    bullets: [
      "Selected as GTA to instruct 50+ undergraduates in C++ OOP and Programming Paradigms, covering memory management, pointer arithmetic, inheritance, polymorphism, and procedural/functional/logic paradigms.",
      "Conducted in-depth code reviews on complex memory management and OOP architecture assignments, identifying issues in heap allocation and class design; guided students to production-quality solutions.",
      "Diagnosed conceptual gaps through oral code walkthroughs, probing students' understanding of runtime vs. compile-time behavior, object lifetime, and algorithmic complexity to reinforce first-principles thinking.",
    ],
  },
  {
    role: "Founding Software Engineer",
    org: "FinX Connect",
    location: "Texas, U.S.",
    start: "Jul 2025",
    end: "Mar 2026",
    logo: "/images/finx_connect_logo.jpeg",
    bullets: [
      "Architected secure end-to-end JWT-based authentication flows using Spring Security, reducing auth-related vulnerabilities and production errors by 40%.",
      "Optimized JPA queries by resolving N+1 bottlenecks, achieving a 10x reduction in latency (1.8s to 180ms) for high-traffic endpoints.",
      "Hardened frontend security by implementing JWT access/refresh token rotation via HttpOnly cookies in Next.js, effectively neutralizing XSS and CSRF attack vectors for 10+ integrated APIs.",
      "Reduced redundant API calls by 50% using React Query to implement background sync and caching, ensuring real-time data consistency.",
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
      "Accomplished 80% faster data validation by automating checks for 100,000+ migrated records with a Python-based validation tool, ensuring accuracy across AWS environments.",
      "Increased data pipeline reliability as measured by 30% fewer ETL errors, by developing and optimizing AWS Glue jobs processing tens of GBs of data daily for 1,000+ internal users.",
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
      "Delivered actionable insights from 10,000+ insurance contracts as measured by improved executive reporting, by analyzing business data using Python, SQL, and Excel.",
      "Collaborated with cross-functional teams to debug data pipeline discrepancies, implementing logic fixes that resolved 200+ errors and enhanced operational efficiency.",
    ],
  },
];

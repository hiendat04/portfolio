import type { ExperienceEntry } from "@/lib/types";

export const experience: ExperienceEntry[] = [
  {
    role: "Graduate Teaching Assistant (OOP & Programming Paradigms)",
    org: "Wichita State University",
    location: "Kansas, U.S.",
    start: "Jan 2026",
    end: "Present",
    logo: "/images/wichita_state_university_logo.jpeg",
    bullets: [
      "Teach C++ object-oriented programming and programming paradigms to 50+ undergraduates, covering memory management, pointer arithmetic, inheritance and polymorphism, and the procedural, functional, and logic paradigms.",
      "Review student code on memory management and class design assignments, catching heap allocation bugs and structural problems, then walk them through fixing it themselves instead of handing over the answer.",
      "Run oral walkthroughs to find where understanding actually breaks down, usually around runtime versus compile-time behavior, object lifetime, or algorithmic complexity, which is where most of the confusion really lives.",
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
      "Built the JWT authentication flow end to end with Spring Security, which cut auth-related vulnerabilities and production errors by 40%.",
      "Tracked down N+1 query bottlenecks in JPA and cut latency on the busiest endpoints 10x, from 1.8s to 180ms.",
      "Moved access and refresh tokens into HttpOnly cookies with rotation on the Next.js side, closing off the XSS and CSRF paths across 10+ integrated APIs.",
      "Cut redundant API calls in half with React Query background sync and caching, without letting the UI drift out of date.",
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
      "Wrote a Python validation tool for a 100,000+ record migration that made the checks 80% faster and made it obvious when something didn't line up across AWS environments.",
      "Built and tuned AWS Glue jobs moving tens of GBs a day for 1,000+ internal users, bringing ETL errors down 30%.",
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
      "Analyzed 10,000+ insurance contracts with Python, SQL, and Excel to answer the questions the existing executive reports were leaving open.",
      "Chased discrepancies in the data pipelines down with the teams that owned them and fixed the logic behind 200+ errors.",
    ],
  },
];

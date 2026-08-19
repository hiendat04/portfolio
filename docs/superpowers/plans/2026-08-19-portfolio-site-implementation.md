# Portfolio Site Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build and locally commit a clean, neutral, static Next.js portfolio site for Dat Mai (backend engineer pivoting into Applied AI/MLOps/Data Engineering), ready for the user to push to GitHub and deploy on Vercel himself.

**Architecture:** Next.js 15 (App Router) + TypeScript + Tailwind CSS v4, fully static at build time — a single-page scroll (`/`) plus two dedicated case-study routes (`/projects/fraudstream`, `/projects/microservices-banking`). Content lives in typed data files under `src/content/`, consumed by presentational components under `src/components/`.

**Tech Stack:** Next.js 15, React, TypeScript, Tailwind CSS v4, Framer Motion, `next/font/google` (Inter).

**Spec:** `docs/superpowers/specs/2026-08-19-portfolio-site-design.md`

## Global Constraints

- Fully static site: no CMS, no database, no API routes. Content lives in `src/content/*.ts`, typed via `src/lib/types.ts`.
- Palette (single light theme, no dark mode): background `#FAFAF9`, foreground `#18181B`, muted `#6B7280`, border `#E4E4E7`, card `#FFFFFF`, accent `#4C5FD5`, accent-foreground `#FFFFFF`.
- One font family only: Inter, loaded via `next/font/google`.
- Framer Motion used only for fade/slide-up scroll-reveal and hover states; all motion must respect `prefers-reduced-motion`.
- No automated test suite (per spec). Verification per task is `npm run build` succeeding (TypeScript + lint + compile), plus a curl/grep smoke check against `npm run dev` for any task that produces a renderable route.
- Every external link (GitHub, LinkedIn, resume, project repos) uses `target="_blank" rel="noopener noreferrer"` except the resume download and internal nav anchors.
- Resume asset: SWE-version PDF only, served at `/resume/Dat_Mai_SWE_Resume.pdf`.
- Git: Dat Mai (`hiendat04@gmail.com`) is the sole author. No `Co-Authored-By` trailer on any commit. Local commits only — GitHub remote creation and `git push` are NOT part of this plan; the user handles those himself.
- Project root is `/Users/Admin/portfolio`. Every bash step below starts with `cd /Users/Admin/portfolio` since each task may run in a fresh shell.

---

### Task 1: Scaffold Next.js project

**Files:**
- Delete: `info.md`, `project.txt` (content already fully captured in Task 3's data files — not needed after this point)
- Move: `Dat_Mai_SWE_Resume.pdf`, `Dat Mai Resume.pdf` → `docs/source-material/` (kept for reference; the SWE version ships on the site in Task 5)
- Create: full Next.js scaffold (via `create-next-app`) under `/Users/Admin/portfolio`, using `src/` directory and `@/*` import alias.

**Interfaces:**
- Consumes: nothing (first task).
- Produces: a buildable Next.js + TypeScript + Tailwind v4 project at the repo root, with `src/app/`, `package.json`, `tsconfig.json` (with `@/*` → `src/*` alias), and a local git repo with one commit.

- [ ] **Step 1: Clear the directory for scaffolding**

`create-next-app` refuses to scaffold into a non-empty directory unless every existing entry is on its safelist (`docs` is allowed, loose files are not). `info.md` and `project.txt` were only reference material for writing this plan's content files (Task 3) and are no longer needed, so delete them. Keep the resume PDFs (the SWE version ships on the site in Task 5) by moving them into `docs/source-material/`.

```bash
cd /Users/Admin/portfolio
mkdir -p docs/source-material
mv "Dat_Mai_SWE_Resume.pdf" "Dat Mai Resume.pdf" docs/source-material/
rm info.md project.txt
ls -la
```

Expected: only `docs/` remains at the top level (plus any hidden files).

- [ ] **Step 2: Scaffold the Next.js app**

```bash
cd /Users/Admin/portfolio
npx --yes create-next-app@latest . --typescript --tailwind --eslint --app --src-dir --import-alias "@/*" --use-npm
```

If it prompts interactively for anything not covered by a flag, accept the default.

- [ ] **Step 3: Verify the scaffold builds**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build completes with exit code 0 and prints a route table including `○ /`.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
[ -d .git ] || git init
git add -A
git commit -m "chore: scaffold Next.js app with TypeScript, Tailwind, App Router"
git log --oneline -1
```

Expected: one commit exists, authored as Dat Mai, no co-author trailer.

---

### Task 2: Design tokens & root layout

**Files:**
- Modify (full rewrite): `src/app/globals.css`
- Modify (full rewrite): `src/app/layout.tsx`

**Interfaces:**
- Consumes: scaffold from Task 1.
- Produces: Tailwind color tokens `bg-bg`, `text-fg`, `text-muted`, `border-border`, `bg-card`, `bg-accent`, `text-accent`, `text-accent-fg` (and their `border-`/`text-`/`bg-` variants) available to every later component; `font-sans` mapped to Inter; base `RootLayout` wrapping all pages.

- [ ] **Step 1: Replace `src/app/globals.css`**

```css
@import "tailwindcss";

@theme {
  --color-bg: #fafaf9;
  --color-fg: #18181b;
  --color-muted: #6b7280;
  --color-border: #e4e4e7;
  --color-card: #ffffff;
  --color-accent: #4c5fd5;
  --color-accent-fg: #ffffff;
  --font-sans: var(--font-inter), ui-sans-serif, system-ui, sans-serif;
}

html {
  scroll-behavior: smooth;
}

body {
  background-color: var(--color-bg);
  color: var(--color-fg);
}

@media (prefers-reduced-motion: reduce) {
  html {
    scroll-behavior: auto;
  }

  *,
  *::before,
  *::after {
    animation-duration: 0.01ms !important;
    animation-iteration-count: 1 !important;
    transition-duration: 0.01ms !important;
    scroll-behavior: auto !important;
  }
}
```

- [ ] **Step 2: Replace `src/app/layout.tsx`**

```tsx
import type { Metadata } from "next";
import { Inter } from "next/font/google";
import type { ReactNode } from "react";
import "./globals.css";

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Dat Mai — Software Engineer",
  description:
    "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className={inter.variable}>
      <body className="font-sans antialiased">{children}</body>
    </html>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds. The default `src/app/page.tsx` sample content still renders — that's fine, it gets replaced in Task 10.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "style: add neutral design tokens and base layout"
```

---

### Task 3: Content & types layer

**Files:**
- Create: `src/lib/types.ts`
- Create: `src/content/site.ts`
- Create: `src/content/experience.ts`
- Create: `src/content/projects.ts`
- Create: `src/content/skills.ts`

**Interfaces:**
- Consumes: nothing beyond the scaffold (Task 1).
- Produces:
  - Types `ExperienceEntry`, `ProjectLink`, `Project`, `SkillGroup` from `@/lib/types`.
  - `site` object from `@/content/site` with fields `name, role, tagline, bio, education, email, github, linkedin, resumeUrl`.
  - `experience: ExperienceEntry[]` from `@/content/experience`.
  - `projects: Project[]` and `getProjectBySlug(slug: string): Project | undefined` from `@/content/projects`.
  - `skills: SkillGroup[]` from `@/content/skills`.

- [ ] **Step 1: Create `src/lib/types.ts`**

```ts
export type ExperienceEntry = {
  role: string;
  org: string;
  location: string;
  start: string;
  end: string;
  bullets: string[];
};

export type ProjectLink = {
  label: string;
  url: string;
};

export type Project = {
  slug: string;
  name: string;
  tagline: string;
  stack: string[];
  bullets: string[];
  links: ProjectLink[];
  caseStudy: boolean;
};

export type SkillGroup = {
  category: string;
  items: string[];
};
```

- [ ] **Step 2: Create `src/content/site.ts`**

```ts
export const site = {
  name: "Dat Mai",
  role: "Software Engineer",
  tagline:
    "Backend engineer bridging into Applied AI, MLOps & Data Engineering",
  bio: "I build high-availability backend systems and production-grade data pipelines, and I'm growing that foundation into machine learning engineering. My belief: a model is only as trustworthy as the pipeline feeding it, so I focus on making data as reliable as core banking infrastructure before it ever reaches a model.",
  education: "M.S. in Computer Science (GPA 4.0/4.0), Wichita State University",
  email: "hiendat04@gmail.com",
  github: "https://github.com/hiendat04",
  linkedin: "https://www.linkedin.com/in/dat-mai-037a51273/",
  resumeUrl: "/resume/Dat_Mai_SWE_Resume.pdf",
} as const;
```

- [ ] **Step 3: Create `src/content/experience.ts`**

```ts
import type { ExperienceEntry } from "@/lib/types";

export const experience: ExperienceEntry[] = [
  {
    role: "Graduate Teaching Assistant — OOP & Programming Paradigms",
    org: "Wichita State University",
    location: "Kansas, U.S.",
    start: "Jan 2026",
    end: "May 2026",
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
    bullets: [
      "Delivered actionable insights from 10,000+ insurance contracts as measured by improved executive reporting, by analyzing business data using Python, SQL, and Excel.",
      "Collaborated with cross-functional teams to debug data pipeline discrepancies, implementing logic fixes that resolved 200+ errors and enhanced operational efficiency.",
    ],
  },
];
```

- [ ] **Step 4: Create `src/content/projects.ts`**

```ts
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
      "Prometheus/Grafana",
      "Keycloak",
    ],
    bullets: [
      "Designed and built a 3-service banking backend (Accounts, Cards, Loans) with 15+ REST endpoints documented through OpenAPI/Swagger, improving service separation and making APIs easier to test and consume.",
      "Added production-focused capabilities including Dockerized local deployment, Kubernetes-ready service packaging, distributed tracing, and metrics dashboards; instrumented 100% of core service requests with OpenTelemetry to improve debugging and visibility across services.",
    ],
    links: [
      { label: "Accounts Service", url: "https://github.com/hiendat04/microservice-accounts" },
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
```

- [ ] **Step 5: Create `src/content/skills.ts`**

```ts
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
    items: ["Spring Boot", "FastAPI", "Flask"],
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
```

- [ ] **Step 6: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds (unused-but-exported content modules do not cause errors).

- [ ] **Step 7: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add typed content layer for bio, experience, projects, skills"
```

---

### Task 4: Motion wrapper

**Files:**
- Create: `src/components/motion/Reveal.tsx`
- Modify: `package.json` (adds `framer-motion` dependency)

**Interfaces:**
- Consumes: nothing beyond the scaffold.
- Produces: `Reveal` component from `@/components/motion/Reveal`, props `{ children: ReactNode; delay?: number; className?: string }`.

- [ ] **Step 1: Install framer-motion**

```bash
cd /Users/Admin/portfolio
npm install framer-motion
```

- [ ] **Step 2: Create `src/components/motion/Reveal.tsx`**

```tsx
"use client";

import { motion, useReducedMotion } from "framer-motion";
import type { ReactNode } from "react";

type RevealProps = {
  children: ReactNode;
  delay?: number;
  className?: string;
};

export function Reveal({ children, delay = 0, className }: RevealProps) {
  const shouldReduceMotion = useReducedMotion();

  return (
    <motion.div
      className={className}
      initial={shouldReduceMotion ? undefined : { opacity: 0, y: 24 }}
      whileInView={shouldReduceMotion ? undefined : { opacity: 1, y: 0 }}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.5, delay, ease: [0.22, 1, 0.36, 1] }}
    >
      {children}
    </motion.div>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds with `framer-motion` in `dependencies`.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add scroll-reveal motion wrapper respecting reduced motion"
```

---

### Task 5: Nav component & resume asset

**Files:**
- Create: `src/components/Nav.tsx`
- Create: `public/resume/Dat_Mai_SWE_Resume.pdf` (copied from `docs/source-material/Dat_Mai_SWE_Resume.pdf`)

**Interfaces:**
- Consumes: `site` from `@/content/site` (Task 3).
- Produces: `Nav` component from `@/components/Nav` (no props); static asset at `/resume/Dat_Mai_SWE_Resume.pdf` matching `site.resumeUrl`.

- [ ] **Step 1: Copy the resume into `public/`**

```bash
cd /Users/Admin/portfolio
mkdir -p public/resume
cp "docs/source-material/Dat_Mai_SWE_Resume.pdf" "public/resume/Dat_Mai_SWE_Resume.pdf"
ls -la public/resume/
```

Expected: file present with non-zero size.

- [ ] **Step 2: Create `src/components/Nav.tsx`**

```tsx
import Link from "next/link";
import { site } from "@/content/site";

const navLinks = [
  { href: "#about", label: "About" },
  { href: "#experience", label: "Experience" },
  { href: "#projects", label: "Projects" },
  { href: "#skills", label: "Skills" },
  { href: "#contact", label: "Contact" },
];

export function Nav() {
  return (
    <header className="sticky top-0 z-50 border-b border-border bg-bg/90 backdrop-blur">
      <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
        <Link href="/" className="text-sm font-semibold tracking-tight text-fg">
          {site.name}
        </Link>
        <nav className="hidden gap-6 text-sm text-muted sm:flex">
          {navLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="transition-colors hover:text-fg"
            >
              {link.label}
            </a>
          ))}
        </nav>
        <a
          href={site.resumeUrl}
          download
          className="rounded-full bg-accent px-4 py-1.5 text-sm font-medium text-accent-fg transition-opacity hover:opacity-90"
        >
          Resume
        </a>
      </div>
    </header>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add sticky nav with resume download"
```

---

### Task 6: Hero & About sections

**Files:**
- Create: `src/components/Hero.tsx`
- Create: `src/components/About.tsx`

**Interfaces:**
- Consumes: `site` from `@/content/site` (Task 3); `Reveal` from `@/components/motion/Reveal` (Task 4).
- Produces: `Hero` and `About` components (no props) from `@/components/Hero` and `@/components/About`.

- [ ] **Step 1: Create `src/components/Hero.tsx`**

```tsx
import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

export function Hero() {
  return (
    <section className="mx-auto max-w-4xl px-6 pb-20 pt-24 sm:pt-32">
      <Reveal>
        <p className="text-sm font-medium text-accent">{site.role}</p>
      </Reveal>
      <Reveal delay={0.05}>
        <h1 className="mt-3 text-4xl font-semibold tracking-tight text-fg sm:text-5xl">
          {site.name}
        </h1>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-5 max-w-2xl text-lg text-muted">{site.tagline}</p>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="mt-8 flex flex-wrap gap-4 text-sm">
          <a
            href={`mailto:${site.email}`}
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            Email
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            GitHub
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            LinkedIn
          </a>
        </div>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/About.tsx`**

```tsx
import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

export function About() {
  return (
    <section id="about" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          About
        </h2>
      </Reveal>
      <Reveal delay={0.05}>
        <p className="mt-4 max-w-2xl text-base leading-relaxed text-fg">
          {site.bio}
        </p>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-4 text-sm text-muted">{site.education}</p>
      </Reveal>
    </section>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add hero and about sections"
```

---

### Task 7: Experience section

**Files:**
- Create: `src/components/Experience.tsx`

**Interfaces:**
- Consumes: `experience` from `@/content/experience` (Task 3); `Reveal` from `@/components/motion/Reveal` (Task 4).
- Produces: `Experience` component (no props) from `@/components/Experience`.

- [ ] **Step 1: Create `src/components/Experience.tsx`**

```tsx
import { experience } from "@/content/experience";
import { Reveal } from "@/components/motion/Reveal";

export function Experience() {
  return (
    <section id="experience" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Experience
        </h2>
      </Reveal>
      <div className="mt-8 space-y-10 border-l border-border pl-6">
        {experience.map((entry, i) => (
          <Reveal key={`${entry.org}-${entry.role}`} delay={i * 0.05}>
            <div className="relative">
              <span className="absolute -left-[27px] top-1.5 h-2 w-2 rounded-full bg-accent" />
              <div className="flex flex-wrap items-baseline justify-between gap-x-4 gap-y-1">
                <h3 className="text-base font-semibold text-fg">{entry.role}</h3>
                <span className="text-sm text-muted">
                  {entry.start} – {entry.end}
                </span>
              </div>
              <p className="text-sm text-muted">
                {entry.org} · {entry.location}
              </p>
              <ul className="mt-3 space-y-2 text-sm leading-relaxed text-fg">
                {entry.bullets.map((bullet) => (
                  <li key={bullet} className="flex gap-2">
                    <span className="text-accent">–</span>
                    <span>{bullet}</span>
                  </li>
                ))}
              </ul>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 3: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add experience timeline section"
```

---

### Task 8: ProjectCard & Projects grid

**Files:**
- Create: `src/components/ProjectCard.tsx`
- Create: `src/components/Projects.tsx`

**Interfaces:**
- Consumes: `Project` type from `@/lib/types` (Task 3); `projects` from `@/content/projects` (Task 3); `Reveal` from `@/components/motion/Reveal` (Task 4).
- Produces: `ProjectCard` (props `{ project: Project }`) from `@/components/ProjectCard`; `Projects` component (no props) from `@/components/Projects`.

- [ ] **Step 1: Create `src/components/ProjectCard.tsx`**

```tsx
import Link from "next/link";
import type { Project } from "@/lib/types";

export function ProjectCard({ project }: { project: Project }) {
  const cardInner = (
    <div className="group flex h-full flex-col rounded-2xl border border-border bg-card p-6 transition-colors hover:border-accent">
      <h3 className="text-lg font-semibold text-fg">{project.name}</h3>
      <p className="mt-2 text-sm text-muted">{project.tagline}</p>
      <ul className="mt-4 flex-1 space-y-1.5 text-sm text-fg">
        {project.bullets.slice(0, 2).map((bullet) => (
          <li key={bullet} className="flex gap-2">
            <span className="text-accent">–</span>
            <span>{bullet}</span>
          </li>
        ))}
      </ul>
      <div className="mt-5 flex flex-wrap gap-2">
        {project.stack.map((tech) => (
          <span
            key={tech}
            className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
          >
            {tech}
          </span>
        ))}
      </div>
      <div className="mt-5 text-sm font-medium text-accent">
        {project.caseStudy ? "Read case study →" : `${project.links[0]?.label} →`}
      </div>
    </div>
  );

  if (project.caseStudy) {
    return (
      <Link href={`/projects/${project.slug}`} className="block h-full">
        {cardInner}
      </Link>
    );
  }

  const link = project.links[0];
  return (
    <a href={link.url} target="_blank" rel="noopener noreferrer" className="block h-full">
      {cardInner}
    </a>
  );
}
```

- [ ] **Step 2: Create `src/components/Projects.tsx`**

```tsx
import { projects } from "@/content/projects";
import { ProjectCard } from "@/components/ProjectCard";
import { Reveal } from "@/components/motion/Reveal";

export function Projects() {
  return (
    <section id="projects" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Projects
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-5 sm:grid-cols-2">
        {projects.map((project, i) => (
          <Reveal key={project.slug} delay={i * 0.05}>
            <ProjectCard project={project} />
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add project card and projects grid"
```

---

### Task 9: Skills & Contact sections

**Files:**
- Create: `src/components/Skills.tsx`
- Create: `src/components/Contact.tsx`

**Interfaces:**
- Consumes: `skills` from `@/content/skills` (Task 3); `site` from `@/content/site` (Task 3); `Reveal` from `@/components/motion/Reveal` (Task 4).
- Produces: `Skills` and `Contact` components (no props) from `@/components/Skills` and `@/components/Contact`.

- [ ] **Step 1: Create `src/components/Skills.tsx`**

```tsx
import { skills } from "@/content/skills";
import { Reveal } from "@/components/motion/Reveal";

export function Skills() {
  return (
    <section id="skills" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Skills
        </h2>
      </Reveal>
      <div className="mt-8 grid gap-6 sm:grid-cols-2">
        {skills.map((group, i) => (
          <Reveal key={group.category} delay={i * 0.05}>
            <div>
              <h3 className="text-sm font-semibold text-fg">{group.category}</h3>
              <div className="mt-3 flex flex-wrap gap-2">
                {group.items.map((item) => (
                  <span
                    key={item}
                    className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
                  >
                    {item}
                  </span>
                ))}
              </div>
            </div>
          </Reveal>
        ))}
      </div>
    </section>
  );
}
```

- [ ] **Step 2: Create `src/components/Contact.tsx`**

```tsx
import { site } from "@/content/site";
import { Reveal } from "@/components/motion/Reveal";

export function Contact() {
  return (
    <footer id="contact" className="mx-auto max-w-4xl px-6 py-16">
      <Reveal>
        <h2 className="text-sm font-semibold uppercase tracking-wide text-muted">
          Contact
        </h2>
        <p className="mt-4 max-w-xl text-base text-fg">
          Open to backend, applied AI, MLOps, and data engineering roles. The
          fastest way to reach me is email.
        </p>
        <div className="mt-6 flex flex-wrap gap-4 text-sm">
          <a
            href={`mailto:${site.email}`}
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            {site.email}
          </a>
          <a
            href={site.linkedin}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            LinkedIn
          </a>
          <a
            href={site.github}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
          >
            GitHub
          </a>
        </div>
        <p className="mt-10 text-xs text-muted">
          © {new Date().getFullYear()} {site.name}. Built with Next.js &amp; Tailwind CSS.
        </p>
      </Reveal>
    </footer>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add skills and contact sections"
```

---

### Task 10: Assemble home page

**Files:**
- Modify (full rewrite): `src/app/page.tsx`

**Interfaces:**
- Consumes: `Nav` (Task 5), `Hero`, `About` (Task 6), `Experience` (Task 7), `Projects` (Task 8), `Skills`, `Contact` (Task 9).
- Produces: the `/` route rendering the complete single-page scroll.

- [ ] **Step 1: Replace `src/app/page.tsx`**

```tsx
import { Nav } from "@/components/Nav";
import { Hero } from "@/components/Hero";
import { About } from "@/components/About";
import { Experience } from "@/components/Experience";
import { Projects } from "@/components/Projects";
import { Skills } from "@/components/Skills";
import { Contact } from "@/components/Contact";

export default function Home() {
  return (
    <>
      <Nav />
      <main>
        <Hero />
        <About />
        <Experience />
        <Projects />
        <Skills />
        <Contact />
      </main>
    </>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 3: Smoke-test the rendered page**

```bash
cd /Users/Admin/portfolio
npm run dev -- -p 4001 & DEV_PID=$!
for i in $(seq 1 30); do
  curl -s http://localhost:4001 | grep -q "Dat Mai" && break
  sleep 1
done
curl -s http://localhost:4001 > /tmp/home.html
grep -q "Dat Mai" /tmp/home.html && echo "HERO_OK"
grep -q "FraudStream" /tmp/home.html && echo "PROJECTS_OK"
grep -q "Experience" /tmp/home.html && echo "EXPERIENCE_OK"
grep -q "hiendat04@gmail.com" /tmp/home.html && echo "CONTACT_OK"
kill $DEV_PID
```

Expected: `HERO_OK`, `PROJECTS_OK`, `EXPERIENCE_OK`, `CONTACT_OK` all printed.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: assemble home page from all sections"
```

---

### Task 11: Case study layout & FraudStream page

**Files:**
- Create: `src/components/CaseStudyLayout.tsx`
- Create: `src/app/projects/fraudstream/page.tsx`

**Interfaces:**
- Consumes: `Project` type from `@/lib/types` (Task 3); `getProjectBySlug` from `@/content/projects` (Task 3); `Reveal` from `@/components/motion/Reveal` (Task 4).
- Produces: `CaseStudyLayout` (props `{ project: Project; children: ReactNode }`) from `@/components/CaseStudyLayout`; the `/projects/fraudstream` route.

- [ ] **Step 1: Create `src/components/CaseStudyLayout.tsx`**

```tsx
import Link from "next/link";
import type { ReactNode } from "react";
import type { Project } from "@/lib/types";
import { Reveal } from "@/components/motion/Reveal";

export function CaseStudyLayout({
  project,
  children,
}: {
  project: Project;
  children: ReactNode;
}) {
  return (
    <main className="mx-auto max-w-3xl px-6 py-20">
      <Reveal>
        <Link
          href="/#projects"
          className="text-sm text-muted transition-colors hover:text-accent"
        >
          ← Back to projects
        </Link>
      </Reveal>
      <Reveal delay={0.05}>
        <h1 className="mt-6 text-3xl font-semibold tracking-tight text-fg sm:text-4xl">
          {project.name}
        </h1>
      </Reveal>
      <Reveal delay={0.1}>
        <p className="mt-3 max-w-2xl text-lg text-muted">{project.tagline}</p>
      </Reveal>
      <Reveal delay={0.15}>
        <div className="mt-5 flex flex-wrap gap-2">
          {project.stack.map((tech) => (
            <span
              key={tech}
              className="rounded-full border border-border px-2.5 py-0.5 text-xs text-muted"
            >
              {tech}
            </span>
          ))}
        </div>
      </Reveal>
      <Reveal delay={0.2}>
        <div className="mt-10 space-y-8">{children}</div>
      </Reveal>
      <Reveal delay={0.25}>
        <div className="mt-12 flex flex-wrap gap-4 text-sm">
          {project.links.map((link) => (
            <a
              key={link.url}
              href={link.url}
              target="_blank"
              rel="noopener noreferrer"
              className="rounded-full border border-border px-4 py-2 text-fg transition-colors hover:border-accent hover:text-accent"
            >
              {link.label} →
            </a>
          ))}
        </div>
      </Reveal>
    </main>
  );
}
```

- [ ] **Step 2: Create `src/app/projects/fraudstream/page.tsx`**

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/content/projects";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";

const project = getProjectBySlug("fraudstream");

export const metadata: Metadata = {
  title: "FraudStream — Dat Mai",
  description: project?.tagline,
};

export default function FraudStreamPage() {
  if (!project) notFound();

  return (
    <CaseStudyLayout project={project}>
      <section>
        <h2 className="text-lg font-semibold text-fg">The problem</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Fraud detection needs both a deep historical record and a live view
          of transactions as they happen. Most teams end up maintaining two
          disconnected systems — a batch warehouse for analysis and a
          separate streaming layer for real-time signals — which drifts out
          of sync and makes lineage hard to trust.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Architecture</h2>
        <p className="mt-3 leading-relaxed text-muted">
          FraudStream unifies both paths into a single Apache Iceberg
          lakehouse. A Spark pipeline processes 500K+ offline transactions in
          batch, while a Flink pipeline consumes the same transaction stream
          from Kafka in real time — both writing into the same Iceberg
          catalog on PostgreSQL, so downstream consumers query one governed
          source of truth instead of two. Airflow orchestrates the
          Bronze-to-Gold promotion of data through asset-aware DAGs, and
          DataHub tracks lineage across all three pipelines end to end.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Performance work</h2>
        <p className="mt-3 leading-relaxed text-muted">
          The initial Spark ETL stage ran in 246 seconds. Enabling Adaptive
          Query Execution and right-sizing shuffle partitions from 200 down
          to 8 cut that to 21 seconds — an 11.7x improvement. On the
          streaming side, enabling operator chaining and increasing
          parallelism 4x shrank the Flink execution graph from 30 vertices to
          6, draining a backlog that had been building up in Kafka.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Result</h2>
        <p className="mt-3 leading-relaxed text-muted">
          A single governed lakehouse serving both historical analysis and
          real-time fraud signals, with validated, leakage-free lineage
          across all three pipelines — so downstream models can trust the
          data they&apos;re trained and served on.
        </p>
      </section>
    </CaseStudyLayout>
  );
}
```

- [ ] **Step 3: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds, route table includes `/projects/fraudstream`.

- [ ] **Step 4: Smoke-test the route**

```bash
cd /Users/Admin/portfolio
npm run dev -- -p 4001 & DEV_PID=$!
for i in $(seq 1 30); do
  curl -s http://localhost:4001/projects/fraudstream | grep -q "FraudStream" && break
  sleep 1
done
curl -s http://localhost:4001/projects/fraudstream > /tmp/fraudstream.html
grep -q "11.7x" /tmp/fraudstream.html && echo "CASESTUDY_OK"
kill $DEV_PID
```

Expected: `CASESTUDY_OK` printed.

- [ ] **Step 5: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add case study layout and FraudStream case study page"
```

---

### Task 12: Microservices Banking case study page

**Files:**
- Create: `src/app/projects/microservices-banking/page.tsx`

**Interfaces:**
- Consumes: `CaseStudyLayout` (Task 11); `getProjectBySlug` from `@/content/projects` (Task 3).
- Produces: the `/projects/microservices-banking` route.

- [ ] **Step 1: Create `src/app/projects/microservices-banking/page.tsx`**

```tsx
import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getProjectBySlug } from "@/content/projects";
import { CaseStudyLayout } from "@/components/CaseStudyLayout";

const project = getProjectBySlug("microservices-banking");

export const metadata: Metadata = {
  title: "Microservices Banking System — Dat Mai",
  description: project?.tagline,
};

export default function MicroservicesBankingPage() {
  if (!project) notFound();

  return (
    <CaseStudyLayout project={project}>
      <section>
        <h2 className="text-lg font-semibold text-fg">The problem</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Banking backends need clear service boundaries — accounts, cards,
          and loans each change at a different pace and carry different risk
          profiles — but splitting a monolith into services only pays off if
          you can still see what&apos;s happening across all of them in
          production.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Architecture</h2>
        <p className="mt-3 leading-relaxed text-muted">
          Three Spring Boot services — Accounts, Cards, and Loans — sit
          behind a Spring Cloud Gateway, register with a Eureka discovery
          server, and pull shared configuration from a dedicated Config
          Server. Each service exposes 15+ REST endpoints documented through
          OpenAPI/Swagger, which keeps the contract between services (and
          future consumers) explicit and testable rather than implied by the
          code.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Observability</h2>
        <p className="mt-3 leading-relaxed text-muted">
          100% of core service requests are instrumented with OpenTelemetry
          distributed tracing, feeding Prometheus/Grafana dashboards so a
          request can be followed across service boundaries instead of
          disappearing into a black box. Keycloak handles
          authentication/authorization, and the whole stack is packaged for
          Dockerized local deployment and Kubernetes-ready service
          packaging.
        </p>
      </section>
      <section>
        <h2 className="text-lg font-semibold text-fg">Result</h2>
        <p className="mt-3 leading-relaxed text-muted">
          A backend split along real service boundaries that stayed
          debuggable in production — every request traceable, every endpoint
          documented, and every service independently deployable.
        </p>
      </section>
    </CaseStudyLayout>
  );
}
```

- [ ] **Step 2: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds, route table includes `/projects/microservices-banking`.

- [ ] **Step 3: Smoke-test the route**

```bash
cd /Users/Admin/portfolio
npm run dev -- -p 4001 & DEV_PID=$!
for i in $(seq 1 30); do
  curl -s http://localhost:4001/projects/microservices-banking | grep -q "Microservices Banking" && break
  sleep 1
done
curl -s http://localhost:4001/projects/microservices-banking > /tmp/banking.html
grep -q "OpenTelemetry" /tmp/banking.html && echo "CASESTUDY_OK"
kill $DEV_PID
```

Expected: `CASESTUDY_OK` printed.

- [ ] **Step 4: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "feat: add Microservices Banking System case study page"
```

---

### Task 13: SEO metadata, favicon, README, final polish

**Files:**
- Modify: `src/app/layout.tsx` (extend `metadata` with `openGraph`)
- Create: `src/app/icon.svg`
- Create (full rewrite): `README.md`

**Interfaces:**
- Consumes: everything from Tasks 1–12.
- Produces: final polish; no new interfaces (terminal task).

- [ ] **Step 1: Extend metadata in `src/app/layout.tsx`**

Replace the existing `export const metadata: Metadata = { ... };` block with:

```tsx
export const metadata: Metadata = {
  title: "Dat Mai — Software Engineer",
  description:
    "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
  openGraph: {
    title: "Dat Mai — Software Engineer",
    description:
      "Backend engineer bridging into Applied AI, MLOps & Data Engineering.",
    type: "website",
  },
};
```

- [ ] **Step 2: Create `src/app/icon.svg`**

```svg
<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32" width="32" height="32">
  <rect width="32" height="32" rx="8" fill="#18181b"/>
  <text x="16" y="21" text-anchor="middle" font-family="ui-sans-serif, system-ui, sans-serif" font-size="13" font-weight="600" fill="#fafaf9">DM</text>
</svg>
```

Next.js App Router automatically serves `src/app/icon.svg` as the site favicon — no extra config needed.

- [ ] **Step 3: Write `README.md`**

```markdown
# Dat Mai — Portfolio

Personal portfolio site for Dat Mai, backend engineer bridging into Applied
AI, MLOps & Data Engineering.

## Stack

Next.js 15 (App Router), TypeScript, Tailwind CSS v4, Framer Motion.
Fully static — no CMS, no database.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Content

Bio, experience, projects, and skills live in `src/content/*.ts`, typed via
`src/lib/types.ts`. Update those files to change site content.

## Deploy

Deployed on Vercel. Push to GitHub and import the repo at
https://vercel.com/new — no build configuration needed.
```

- [ ] **Step 4: Verify build**

```bash
cd /Users/Admin/portfolio
npm run build
```

Expected: build succeeds.

- [ ] **Step 5: Full smoke-test pass across all three routes**

```bash
cd /Users/Admin/portfolio
npm run dev -- -p 4001 & DEV_PID=$!
for i in $(seq 1 30); do
  curl -s http://localhost:4001 | grep -q "Dat Mai" && break
  sleep 1
done
curl -sI http://localhost:4001/icon.svg | head -1 | grep -q "200" && echo "ICON_OK"
curl -s http://localhost:4001 | grep -q "Dat Mai" && echo "HOME_OK"
curl -s http://localhost:4001/projects/fraudstream | grep -q "FraudStream" && echo "FRAUDSTREAM_OK"
curl -s http://localhost:4001/projects/microservices-banking | grep -q "Microservices Banking" && echo "BANKING_OK"
curl -sI http://localhost:4001/resume/Dat_Mai_SWE_Resume.pdf | head -1 | grep -q "200" && echo "RESUME_OK"
kill $DEV_PID
```

Expected: `ICON_OK`, `HOME_OK`, `FRAUDSTREAM_OK`, `BANKING_OK`, `RESUME_OK` all printed.

- [ ] **Step 6: Commit**

```bash
cd /Users/Admin/portfolio
git add -A
git commit -m "chore: finalize SEO metadata, favicon, and README"
```

---

## After this plan

This plan stops at a fully built, locally-committed static site. Deployment
requires the user's own accounts and is intentionally left to him:

1. Create a new (empty) GitHub repository under his own account.
2. `git remote add origin <repo-url>` and `git push -u origin main` — run by
   the user, or by Claude only if explicitly asked to run that exact
   command in the moment.
3. Import the repo at https://vercel.com/new, framework preset "Next.js"
   auto-detected, no config needed — deploys to a free `*.vercel.app`
   subdomain immediately.

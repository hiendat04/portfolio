# Personal Portfolio Site — Design Spec

Date: 2026-08-19
Owner: Dat Mai (hiendat04@gmail.com)

## Goal

A clean, neutral, non-"AI-template-looking" personal portfolio for Dat Mai,
targeting U.S. tech hiring (recruiters and senior engineers) for roles
spanning Backend Development, Applied AI Engineering, MLOps, and Data
Engineering. Deployed publicly on the internet (Vercel free subdomain).

Success criteria: a recruiter can understand who Dat is and what he does in
under 10 seconds from the hero section; a senior engineer reviewing the site
can find real technical depth (architecture, quantified impact) on at least
the flagship project without leaving the site.

## Audience & positioning

- Primary: U.S. tech recruiters and hiring managers doing a fast skim.
- Secondary: senior engineers / hiring panel doing a deeper technical review.
- Narrative: backend engineer with production experience (FinX Connect,
  banking microservices) actively pivoting into Applied AI / MLOps / Data
  Engineering, grounded in real data engineering work (Sun Life Financial,
  FraudStream).

## Tech stack

- Next.js 15 (App Router) + TypeScript + Tailwind CSS.
- Framer Motion for sparing, purposeful motion (respects
  `prefers-reduced-motion`).
- No CMS, no database, no server runtime — fully static at build time.
- Deployed on Vercel (free tier, `*.vercel.app` subdomain; custom domain can
  be added later without any code change).

## Information architecture

### `/` — single-page scroll
1. **Hero** — name, title/tagline (backend → Applied AI/MLOps/Data Eng
   pivot), one-line value prop, links to GitHub/LinkedIn/email, resume
   download button.
2. **About** — short bio adapted from GitHub README belief statement
   ("a model is only as trustworthy as the pipeline feeding it"), M.S. CS
   (4.0 GPA, Wichita State), current GTA role.
3. **Experience** — timeline: Founding SWE @ FinX Connect, Data Engineer
   Intern @ Sun Life Financial, Data Analyst Intern @ Sun Life Financial,
   GTA @ Wichita State. Quantified bullets pulled from resume.
4. **Projects** — 4 cards:
   - FraudStream (flagship, links to case-study page)
   - Microservices Banking System (links to case-study page)
   - MockNest (compact card, links to GitHub)
   - Jenkins Mailer Plugin — OSS contribution (compact card, links to GitHub)
5. **Skills** — grouped by category (Languages; Data Engineering &
   Streaming; MLOps & Cloud; Backend; Frontend), from README stack list.
6. **Contact / footer** — email, LinkedIn, GitHub. No phone number.

### `/projects/fraudstream` — case study
Problem framing, architecture (Spark + Flink dual pipeline, Kafka, Iceberg
lakehouse, Airflow orchestration, DataHub lineage), the quantified wins
(11.7x ETL speedup via AQE + shuffle right-sizing, 80% smaller streaming
graph via operator chaining, governed lineage across 3 pipelines), stack
list, link to GitHub repo.

### `/projects/microservices-banking` — case study
3-service architecture (Accounts, Cards, Loans), OpenTelemetry distributed
tracing across 100% of core requests, Docker/Kubernetes packaging, metrics
dashboards, the JWT/Spring Security auth-hardening work and N+1 query fix
(10x latency reduction) pulled from the SWE resume. Stack list, link to
GitHub repos.

## Visual design

- Palette: near-black text on off-white background, neutral grays for
  secondary text/borders/dividers, one muted slate-blue/indigo accent used
  sparingly (hover states, one primary CTA, small accent marks). No
  gradients, no glassmorphism, no decorative color blocks.
- Typography: single sans-serif family (Inter or Geist) for both headings
  and body; hierarchy created through type scale and weight, not color.
- Layout: generous whitespace, constrained text measure (~720-960px),
  responsive grid for project cards, fully responsive down to mobile.

## Motion

- Framer Motion: fade/slide-up on scroll-into-view per section, subtle hover
  lift on project cards, smooth transition into case-study routes.
- No parallax, no auto-playing carousels, no gimmick animations.
- All motion respects `prefers-reduced-motion: reduce`.

## Data flow

- Content (bio, experience entries, project entries, skills) lives in typed
  local data files under `content/`.
- Pages are React Server Components rendered fully at build time — no
  client-side data fetching, no API routes.

## Error handling / robustness

- TypeScript types on all content shapes — a malformed project/experience
  entry fails `next build` rather than rendering broken.
- External links (GitHub, LinkedIn) use `target="_blank"
  rel="noopener noreferrer"`.
- Resume PDF (SWE version) served as a static asset with a direct download
  link.

## Testing / verification

- No automated test suite (static content site with no business logic to
  unit test).
- Verification is: `next build` succeeds cleanly, manual click-through of
  every link, mobile responsiveness check, and a Lighthouse pass for
  performance/accessibility before calling it done.

## Git / GitHub ownership

- Dat is the sole author and sole GitHub contributor on this repository.
- No `Co-Authored-By` trailer is added to any commit.
- Claude does not run `git init`, create the GitHub remote, or push —
  those steps are run by Dat, or by Claude only when explicitly asked to
  run a specific git command in the moment.

## Out of scope (for this iteration)

- Custom domain (using free Vercel subdomain for now; can be added later
  with zero code changes).
- CMS / blog.
- Dual-resume toggle (single SWE-focused resume download only).
- Dedicated case-study pages for MockNest or the Jenkins plugin.

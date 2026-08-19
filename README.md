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

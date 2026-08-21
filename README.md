# Dat Mai | Portfolio

Personal portfolio site for Dat Mai, backend engineer bridging into Applied
AI, MLOps & Data Engineering.

## Stack

Next.js (App Router), TypeScript, Tailwind CSS v4, Framer Motion.
Mostly static (no CMS, no database), with one exception: the GitHub
Activity card, currently unwired from the home page (see below), fetches
live contribution data server-side and revalidates hourly (ISR) rather
than at every request.

## Local development

```bash
npm install
npm run dev
```

Open http://localhost:3000.

### GitHub Activity card (optional, currently unwired)

`src/components/Activity.tsx` (GitHub contribution heatmap + LeetCode
card) is built but not rendered on the home page right now. To bring it
back, re-add the import and `<Activity />` in `src/app/page.tsx` and the
nav link in `src/components/Nav.tsx`.

It needs a `GITHUB_TOKEN` environment variable to fetch live data; without
one, it falls back to a "view profile" link and the rest of the site is
unaffected.

1. Create a classic Personal Access Token at
   https://github.com/settings/tokens (no scopes needed, contribution data
   is public).
2. Copy `.env.local.example` to `.env.local` and paste the token in.
3. In Vercel: Project Settings → Environment Variables → add `GITHUB_TOKEN`,
   then redeploy.

The LeetCode Activity card needs no setup; it embeds a live-generated
image from a third-party service (leetcard.jacoblin.cool).

## Content

Bio, experience, projects, and skills live in `src/content/*.ts`, typed via
`src/lib/types.ts`. Update those files to change site content.

## Deploy

Deployed on Vercel. Push to GitHub and import the repo at
https://vercel.com/new; no build configuration needed.

# Portfolio website

Personal site of Samuelson Dharmawan Tanuraharja (Samson): five projects, three case studies and an about page.

Stack: Next.js (App Router), TypeScript, Tailwind CSS, GSAP, Lenis, MDX files in the repo.

## Run it

Needs Node.js 22 or newer.

```
npm ci
npm run dev
```

`npm run lint` and `npx tsc --noEmit` check the code.

## Environment variables

Copy `.env.example` to `.env.local`. Both are optional.

- `GITHUB_TOKEN`: raises the GitHub API rate limit for repo data.
- `NEXT_PUBLIC_SITE_URL`: public URL for absolute metadata links.

Without network access the build uses `data/github-fallback.json`.

## Where the content lives

- `content/site.ts`: all copy for the home, about and 404 pages.
- `content/work/<slug>.mdx`: case studies.
- `data/projects/<slug>.json`: project cards. The order is in `lib/projects.ts`.
- `public/projects/<slug>/`: images and demos.
- `docs/`: where each animation attaches.

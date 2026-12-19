# CLAUDE.md

Personal portfolio for Moditha Marasingha, live at https://www.moditha.me.
Next.js 15 (App Router) + React 19 + TypeScript (strict) + Tailwind CSS v3 +
Framer Motion. No backend, no database, no env vars, no tests.

## Commands

```bash
npm run dev            # dev server with Turbopack → http://localhost:3000
npm run build          # production build (also the only type-check step)
npm run lint           # ESLint + Prettier (via eslint-plugin-prettier) + jsx-a11y
npx eslint . --fix     # auto-fix lint AND formatting — use this to format
```

**Do not use `npm run format` / `format:check`.** There is no `.prettierrc`;
the real Prettier rules live inline in `eslint.config.mjs` (`usePrettierrc:
false`). Bare `prettier --write` applies Prettier defaults (double quotes,
semicolons), which ESLint then reports as errors. This is why `services/`,
`types/` and `config/` currently fail `npm run lint`. Always format through
ESLint.

Before finishing a change, run `npm run lint` and `npm run build`.

## Claude Code setup (`.claude/`)

- `settings.json`: pre-approves lint, build, eslint and read-only git
  commands, and blocks `npm run format` / `prettier --write`.
- `hooks/eslint-fix.sh`: a PostToolUse hook. After every Edit/Write to a
  `.ts`/`.tsx`/`.js`/`.mjs` file it runs `eslint --fix` on that file, and
  any errors it can't fix come back to Claude.
- Skills: `/add-portfolio-entry` (new job, project, skill, ...),
  `/add-section` (new homepage section), `/pre-push` (lint, build, sitemap,
  assets checklist).
- Personal overrides go in `.claude/settings.local.json`, which is
  gitignored.

## Code style (enforced by ESLint)

- Single quotes, **no semicolons**, trailing commas, 2 spaces, 80 cols,
  `arrowParens: always`. Tailwind classes are auto-sorted by
  `prettier-plugin-tailwindcss`.
- Import with the `@/` alias (`@/components/...`, `@/lib/utils`); it maps to
  the repo root.
- Merge conditional classes with `cn()` from `@/lib/utils`.
- jsx-a11y rules are on (most as warnings). Give images `alt` text and form
  fields accessible labels.

## Layout

```
app/
  layout.tsx        Root layout: metadata/OpenGraph, JSON-LD (Person,
                    Organization, WebSite), ThemeContextProvider, <Dock/>
  page.tsx          Home: stacks the section components in order
  blog/page.tsx     /blog: renders components/blog.tsx
  globals.css
components/
  home.tsx about.tsx experience.tsx education.tsx skills.tsx
  projects.tsx volunteer.tsx contact.tsx      ← one file per page section
  blog.tsx                                    ← Medium feed (client fetch)
  dock.tsx                                    ← bottom nav links
  ui/                                         ← shadcn-style primitives + cards
config/apiConfig.ts   shared axios instance (10s timeout, error logging)
services/             blogposts.ts (Medium via rss2json, server-only, ISR)
                      submitForm.ts (Web3Forms, client, axios)
types/index.ts        Post, BlogApi*, ContactFormResponse
context/theme-context.tsx   theme provider + useTheme()
lib/utils.tsx         cn()
lib/schemas.ts        project JSON-LD helpers (currently unused)
public/               images (referenced as '/name.png') + sitemap.xml
```

## How content works

All portfolio content is **hardcoded as arrays inside the section
components**. There is no CMS and no data folder. To update content, edit the
array in the matching file:

| Content    | File                         | Card used                                          |
| ---------- | ---------------------------- | -------------------------------------------------- |
| Jobs       | `components/experience.tsx`  | `EducationCard`                                    |
| Education  | `components/education.tsx`   | `EducationCard`                                    |
| Volunteer  | `components/volunteer.tsx`   | `EducationCard` (`school` = role, `degree` = org)  |
| Skills     | `components/skills.tsx`      | `Badge` (array of strings)                         |
| Projects   | `components/projects.tsx`    | `ProjectCard`                                      |
| Nav/social | `components/dock.tsx`        | `FloatingDock`                                     |
| Bio        | `components/about.tsx`, `home.tsx` | n/a                                          |

Put logos and screenshots in `public/` and reference them by root path
(`logoUrl: '/pearson.png'`). Order the arrays newest first.

The blog (`/blog`) is **static with ISR**. `app/blog/page.tsx` is an async
server component with `export const revalidate = 604800` (one week). It calls
`getAllPosts()` in `services/blogposts.ts`, which fetches the Medium feed for
`@moditham` through rss2json with `fetch` + `next.revalidate` (not axios,
which bypasses the Next.js data cache). It also turns each item into a slim
`Post`: the cover image comes from the first `<figure><img>`, the excerpt is
30 words of text with figures stripped, and the date is formatted. The
`revalidate` values in those two files must match; route config has to be a
literal. On fetch failure `getAllPosts()` **throws on purpose**. Next.js then
keeps serving the last good page, but a failure at build time fails the
build, so just redeploy. A new Medium post appears within a week, or
immediately on redeploy. `components/blog.tsx` is a server component that
receives `posts` as a prop.

Remote images must be allow-listed in `next.config.ts` →
`images.remotePatterns`. Images are `unoptimized: true`.

The contact form posts to Web3Forms. The `access_key` in
`services/submitForm.ts` is a public client key by design, not a leaked
secret.

## Patterns

- **Sections**: `'use client'`, a `<section>` (or `motion.section`) with a
  unique `id` and `scroll-mt-28`, a `<SectionHeading>`, and a width of
  `w-full max-w-[45rem]`. To add one, create `components/<name>.tsx` and
  insert it in `app/page.tsx`. Add it to the breadcrumb list in `home.tsx`
  too if it should be linkable.
- **Scroll animations** (experience/education/volunteer): a `useScroll` +
  `useTransform` scale/opacity pair on a ref. **Entrance animations**:
  `initial={{ opacity: 0, y: 100 }}` → `animate`. Skills uses staggered
  `variants` with `whileInView`.
- **Server vs. client**: `app/*` files are server components. Nearly
  everything in `components/` is a client component because of Framer
  Motion.
- **SEO**: global JSON-LD lives in `app/layout.tsx`. `home.tsx` injects a
  BreadcrumbList script at runtime. For a new route, add it to the sitemap
  (see below) and give it its own `metadata` export.

## Sitemap (local-only scripts)

`sitemap.js` and `generate-sitemap.js` are **gitignored** and exist only on
the owner's machine. Workflow from `beforepush.txt`: add the route to
`sitemap.js`, run `node generate-sitemap.js`, then commit the regenerated
`public/sitemap.xml`. Without those files, edit `public/sitemap.xml` by hand.

## Git workflow

Work on `development`. `main` is production. Commit messages use the
conventional style seen in history (`feat: ...`, `fix: ...`).

## Known gotchas / tech debt

Keep these in mind. Don't "fix" them silently as part of an unrelated change.

- **Dark mode follows the OS, not the theme context.** `tailwind.config.ts`
  doesn't set `darkMode: 'class'`, so Tailwind v3 uses `media`. The `dark`
  class that `ThemeContextProvider` toggles on `<html>` has no effect, and
  nothing calls `useTheme()` (there is no toggle UI). Adding a toggle needs
  `darkMode: 'class'` first.
- `components/volunteer.tsx` reuses `id="education"`, which gives the page a
  duplicate DOM id.
- `ui/card.tsx` and `ui/badge.tsx` use shadcn tokens (`bg-card`, `ring-ring`,
  `text-secondary-foreground`, ...) that aren't defined in the Tailwind
  config, so those classes do nothing.
- `app/globals.css` has a typo: `tml {` should be `html {`.
- The Tailwind config overrides (not extends) `boxShadow`, so only
  `shadow-lg` exists. `shadow-xl` etc. won't render.
- `lib/schemas.ts` (project JSON-LD) is never imported.
- The `home.tsx` breadcrumb effect appends a `<script>` without cleanup.
- `.github/copilot-instructions.md` overlaps with this file and is partly
  stale. For example, it says projects load from an external source, but
  they are hardcoded.

---
name: pre-push
description: Run the pre-push checklist for this portfolio (lint, build, sitemap). Use before pushing, or when the user asks "is this ready to push?" or "check everything".
disable-model-invocation: true
---

# Pre-push checklist

Run these in order and report each result. Stop at the first failure and
explain it.

1. **Branch**: `git branch --show-current` should be `development`. Warn if it
   is `main`, which is production.
2. **Lint**: `npm run lint`. Fix auto-fixable issues with `npx eslint . --fix`
   (never `npm run format`; see CLAUDE.md).
3. **Build**: `npm run build`. This is the only type-check.
4. **Sitemap**: run `git diff --name-only main...HEAD -- app` and check
   whether any new `app/**/page.tsx` route was added.
   - If so, the route must appear in `public/sitemap.xml`. If the local
     `sitemap.js` and `generate-sitemap.js` exist (they are gitignored), add
     the route to `sitemap.js` and run `node generate-sitemap.js`. Otherwise
     add a `<url>` entry to `public/sitemap.xml` by hand.
5. **Assets**: for any `'/something.ext'` path added in `components/`, check
   that `public/something.ext` exists.
6. Show `git status` and summarize what's ready. Don't commit or push unless
   the user asks.

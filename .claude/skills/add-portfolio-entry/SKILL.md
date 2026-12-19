---
name: add-portfolio-entry
description: Add or update portfolio content, such as a job/internship, education, volunteer role, project, or skill. Use when the user says things like "add my new internship", "add a project", "update my skills", or "I'm now head of X".
---

# Add or update portfolio content

All content is hardcoded as arrays inside the section components. Find the
right file, edit its array, and keep the existing shape exactly.

## Where things live

| Kind      | File                        | Array        | Notes                                                                 |
| --------- | --------------------------- | ------------ | --------------------------------------------------------------------- |
| Job       | `components/experience.tsx` | `experience` | `{ company, href, position, logoUrl, start, end }`                    |
| Education | `components/education.tsx`  | `education`  | `{ school, href, degree, logoUrl, start, end }`                       |
| Volunteer | `components/volunteer.tsx`  | `volunteer`  | Uses education's keys: `school` = role title, `degree` = organization |
| Project   | `components/projects.tsx`   | `Projects`   | See project shape below                                               |
| Skill     | `components/skills.tsx`     | `skills`     | Plain strings                                                         |

## Rules

1. **Newest first.** Insert new jobs, education, volunteer roles, and
   projects at the top of the array.
2. **Dates** look like `'Jun 2026'` or `'2025'`. The current role uses
   `end: 'Present'`. When a new role replaces a current one, set the old
   role's `end` to the new start date (ask if you don't know it).
3. **Images** go in `public/` and are referenced by root path
   (`logoUrl: '/acme.png'`). If the user hasn't supplied the image, ask for it
   or tell them which filename to drop in. Never point at a missing file.
4. **Keys**: list items are keyed by `company`, `school` or `title`, so keep
   those unique within an array.
5. Project shape:
   ```tsx
   {
     title: 'Name',
     href: '',
     dates: 'Mon YYYY - Mon YYYY',
     active: true,
     description: '1–3 sentences: what it is, the stack, your role.',
     technologies: ['Next.js', 'Spring Boot'],
     links: [
       { type: 'Source', href: 'https://github.com/...', icon: <Icons.github className="size-3" /> },
       // { type: 'Website', href: 'https://...', icon: <Icons.globe className="size-3" /> },
     ],
     image: '/screenshot.png',
     video: '',
   }
   ```
6. Major new skills or tech may also belong in the `knowsAbout` list of the
   Person JSON-LD in `app/layout.tsx`. A role change may need the bio in
   `components/about.tsx` updated. Point these out to the user rather than
   changing them silently.

## Finish

Run `npm run lint`. Then summarize what changed and list any images the user
still needs to add to `public/`.

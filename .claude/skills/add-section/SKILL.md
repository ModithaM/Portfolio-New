---
name: add-section
description: Scaffold a new section on the homepage (e.g. Certifications, Awards, Talks). Use when the user wants a new block of content on the main page.
---

# Add a homepage section

1. Create `components/<name>.tsx`, modeled on `components/experience.tsx`
   for card lists or `components/skills.tsx` for badge lists:
   - `'use client'` at the top
   - A `motion.section` with a **unique** `id` (check that no other component
     already uses it), `className="w-full max-w-[45rem] scroll-mt-28 text-center sm:mb-2"`
   - `<SectionHeading>Title</SectionHeading>` from `./ui/sectionHeading`
   - Data as a local array; render with `EducationCard` (logo + title +
     subtitle + period) or `Badge`
   - Reuse the `useScroll`/`useTransform` scale + opacity animation from
     `experience.tsx`
2. Import it into `app/page.tsx` and place it in the order the user wants.
   The current order is Home, About, Experience, Education, Skills, Projects,
   Volunteer, Contact.
3. If it should be linkable, add a `ListItem` to the breadcrumb schema in
   `components/home.tsx` and renumber the `position` values.
4. Run `npm run lint` and `npm run build`.

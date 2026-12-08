# Hemanth Raj — Portfolio

Personal portfolio site showcasing my projects, skills, hackathons, and certifications.

Built with **Next.js 16** (App Router), **React 19**, **TypeScript**, **Tailwind CSS v4**, and **Framer Motion**.

## Getting started

```bash
npm install
npm run dev     # http://localhost:3000
npm run build   # static export to ./out
npm run lint
```

The site is configured for static export (`output: 'export'` in `next.config.ts`), so `npm run build` produces plain HTML/CSS/JS in `out/` that can be served from any static host.

## Updating content

Most content lives in `src/data/`, so updates rarely need component changes.

| What | Where | Notes |
|---|---|---|
| Projects | `src/data/projects.ts` | `id` is used in the URL (`/projects/<id>`). The 4 home-page featured projects (2×2 rows with hover-expanding details) are configured by `id` in `FEATURED_ROWS` in `src/components/Projects.tsx`. Set `liveLabel` to customize the live-link button text and `videoOrientation: "portrait"` for vertical phone demos. |
| Certifications | `src/data/certifications.ts` | The first 3 entries are featured on the home page. `category` drives the filter tabs on `/certifications`. `thumbnail` points to lightweight card previews in `public/certificates/thumbs/` while `image` opens full resolution in the modal. |
| Skills | `src/data/skills.ts` | Each skill's `icon` key maps to an icon in `iconMap` in `src/components/Skills.tsx`; unmapped keys render as text-only chips. |
| Resume | `public/HemanthRaj.pdf` | Replace this file — the in-page `ResumeModal` preview and download links read from it. |
| Images & videos | `public/projects/`, `public/certificates/` | Referenced by path from the data files. |

## Project structure

```
src/
├── app/
│   ├── layout.tsx                   # Root layout: font, metadata, navbar, ResumeModal, SwarmRebuild
│   ├── page.tsx                     # Home: Intro, Skills, Projects, Certifications, About, Contact
│   ├── globals.css                  # Theme tokens (colours, font) and global styles
│   ├── projects/                    # All projects page (metadata + ProjectsClient)
│   ├── projects/[id]/               # Pre-rendered project detail pages with per-project metadata
│   └── certifications/              # All certifications page (metadata + CertificationsClient)
├── components/
│   ├── SwarmRebuild/                # Home-page multi-cursor Figma-style page-building animation
│   └── ...                          # Page sections, cards, HeroJavaCard, ResumeModal, ParticleBackground
└── data/                            # Projects, certifications, skills
```

## Contact form

The contact form in `src/components/Contact.tsx` submits JSON to [Formspree](https://formspree.io).

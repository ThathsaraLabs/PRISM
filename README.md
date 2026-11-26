# PRISM Lab website

A complete seven-page English / Korean website for PRISM Lab, Department of Software, Kyungpook National University, Sangju Campus.

## Open the website

Double-click `index.html` to browse immediately. All CSS, JavaScript, logos, and event photos are included locally. Google Fonts and the embedded Google Map require internet; system fonts and a direct map link remain available if these services cannot load.

For a local preview with a web server (Node.js 22 or newer):

```sh
npm ci
npm run dev
```

Open http://127.0.0.1:4173. No API keys are required.

## Publish to GitHub Pages

1. Create a GitHub repository and upload **the contents of this PRISM folder** to its `main` branch. Include `.github`, `package.json`, and `package-lock.json`. Do not upload `node_modules` or files from the parent folder.
2. Open repository **Settings → Pages → Build and deployment → Source → GitHub Actions**.
3. Push a commit or run **Actions → Deploy PRISM to GitHub Pages → Run workflow**.
4. GitHub installs Tailwind, builds the static site, checks local links and content, and deploys `dist/`. The workflow reports the public website URL.

Every URL is relative, so the site works at `https://USERNAME.github.io/REPOSITORY/` and at a custom domain. To use another static host, run `npm ci && npm run build` and upload the contents of `dist/`.

## Edit content

- `assets/js/content.js`: all page templates, lab information, member details, event descriptions, and English/Korean text. `t('English', '한국어')` provides the language pair.
- `assets/js/publications.js`: curated bibliography, Korean display translations, DOI links, and source notes. Read `CONTENT-SOURCES.md` before editing.
- `assets/css/input.css`: compiled Tailwind foundation.
- `assets/css/redesign.css`: the refreshed PRISM visual system and responsive layouts.
- `assets/js/app.js`: language persistence, mobile navigation, publication search, and gallery.
- `IMAGE-PROMPTS.md`: image generation prompts, output paths, and mode. The five generated visualizations are conceptual artwork, not measured research results.
- `assets/images/`: optimized event photos, supplied member portraits and PRISM/KNU logos, generated prism hero and research visuals.

After changes:

```sh
npm run build
npm run check
```

Commit the generated root HTML files and compiled `assets/css/styles.css` too, so direct file browsing works without a build. `dist/` is generated and ignored by Git.

## Features

- Home, About us, Research, Publications, Members, Gallery, Contact.
- English by default; prominent 한국어 switch translates each page and persists the selection.
- Responsive desktop, laptop, tablet, and phone layouts; collapsible mobile navigation.
- Year, research-area, and text filters with shareable query URLs.
- Two event albums, 13 photographs, keyboard-accessible photo viewer with arrow-key navigation and Escape to close.
- Reduced-motion support, visible keyboard focus, semantic landmarks, and skip link.
- Working email / telephone links and Google Maps campus embed.
- A GitHub Actions deployment workflow and locally compiled Tailwind CSS; no runtime framework or CDN script required.

## Content notes

Lab: Building 5, Room 312. Professor’s office: Building 5, Room 211. These are different rooms; the Contact page explains both. Personal mobile numbers and original business-card PDFs are deliberately not included in the public website.

The three portraits supplied by the lab are used without generative identity edits. The Home spotlight features Professor Cho. Other member cards list email contact only; the Contact page contains only Professor Cho’s contact details. Footer university logos and names link to the official KNU website.

The 2026 paper “Addressing Over-Segmentation and Occlusion in Forest LiDAR Data: A Technical Review” is integrated into the normal year-by-year bibliography. Its title, six authors, IEEE Access volume/pages, DOI 10.1109/ACCESS.2026.3749736, and KNU author affiliations were verified from IEEE-deposited Crossref metadata. The bibliography now contains 40 records. Overall historical affiliation/exhaustiveness limits remain documented in `CONTENT-SOURCES.md`.

Original source cards, working extracts, and audit files remain outside this repository folder. Review publication details and Korean display translations before an official institutional launch.

## Design references

The information architecture was informed by the clear research / people / publications structure of the [Stanford Computer Vision Lab](https://vision.stanford.edu/), the research-to-application presentation of [MIT CSAIL’s Distributed Robotics Laboratory](https://www.csail.mit.edu/research/distributed-robotics-laboratory), and the research overview of [Stanford Robotics](https://src.stanford.edu/robotics-at-stanford). The visual design, illustrations, layouts, and page text were created for PRISM; these references do not imply an institutional relationship.

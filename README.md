# 3D Resume

Alexander Lebedev's resume website, built with React, TypeScript, Vite, React Three Fiber, and Three.js.

## Current scope

Phase 4 adds a downtown street with skyscrapers on both sides and a skyline in the distance. Scroll to glide along one sidewalk in either direction. Open or close **More details** to check that the viewpoint holds, then keep scrolling. The first visit opens in neon night. The top-right toggle switches between night and sunset and remembers the last selection.

See [PROJECT_PLAN.md](./PROJECT_PLAN.md) for decisions and review checkpoints.

## Requirements

- Node.js 24 (the project includes `.node-version` for compatible version managers).
- npm, included with Node.js.

## Local development

Open this project folder in VS Code and use its terminal:

```sh
npm ci
npm run dev
```

Open the Local URL printed by Vite, usually `http://localhost:5173`. Edits in `src/` update the page during development. Stop the server with Ctrl+C.

The committed `package-lock.json` records the installed dependency versions. Use `npm ci` after cloning or when you need a reproducible fresh installation.

## Editing the résumé

Edit [src/resume/content.ts](./src/resume/content.ts) to change the intro, experience, projects, skills, education, and links. An entry's `highlights` appear on the page and `details` expand under **More details**. Keep each entry's `id` unique and stable when editing its text.

Replace [public/alexander-lebedev-resume.pdf](./public/alexander-lebedev-resume.pdf) with an updated PDF using the same filename to update the download.

## Contact form

Copy `.env.example` to `.env.local` and set `VITE_WEB3FORMS_ACCESS_KEY` to the access key for your receiving inbox. Restart Vite after setting it. For Cloudflare Pages, add the same variable under **Workers & Pages → your Pages project → Settings → Variables and Secrets** in the Production environment, then deploy or rebuild. Vite includes the Web3Forms access key in the browser bundle. [Web3Forms setup](https://docs.web3forms.com/getting-started/installation) · [Cloudflare build variables](https://developers.cloudflare.com/pages/configuration/build-configuration/#environment-variables)

While the key is unset, visitors see a direct email link in the contact section. With a configured key, confirm live delivery from the deployed website.

## Checks and production preview

```sh
npm run typecheck
npm run build
npm run preview
```

`build` includes the TypeScript check and writes the static site to `dist/`. `preview` serves that build locally, usually at `http://localhost:4173`. The 3D scene loads separately from the résumé.

## Structure

```text
src/
  main.tsx                   React entry point
  app/                       App composition, layout, and lighting preferences
  resume/
    content.ts               Editable résumé text and links
    components/              Résumé page and contact form components
  scene/
    environments/            Street blockout and reference diagnostic scene
  journey/                   Section measurements and scroll progress
```

The scene and journey READMEs describe how to connect a new camera route to the page.

## Local files and deployment

`work/` contains local research and is ignored alongside `node_modules/` and `dist/`. The downloadable PDF lives in `public/` and is included in the static build.

The planned host is Cloudflare Pages using `npm run build` and output directory `dist`.

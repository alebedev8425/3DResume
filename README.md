# 3D Resume

Alexander Lebedev's resume website, built with React, TypeScript, and Vite. React Three Fiber and Three.js are installed for the later 3D environment phases.

## Current scope

Phase 1 provides a minimal React page with the approved introduction and the agreed project boundaries. Resume design/content, scrolling, scenes, lighting, and deployment remain separate reviewed milestones.

See [PROJECT_PLAN.md](./PROJECT_PLAN.md) for decisions and review checkpoints. The temporary system font and basic spacing are scaffolding, not the final visual design.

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

## Checks and production preview

```sh
npm run typecheck
npm run build
npm run preview
```

`build` includes the TypeScript check and writes the static site to `dist/`. `preview` serves that build locally, usually at `http://localhost:4173`; it does not publish the website. The rendering dependencies are installed but are not imported into the minimal page, so they are not bundled until used.

## Structure

```text
src/
  main.tsx                   React entry point
  app/                       App composition and temporary baseline styles
  resume/
    content.ts               Approved content, separate from presentation
    components/              Resume presentation components
  scene/
    environments/            Reserved for replaceable 3D environments
  journey/                   Reserved for page scroll coordination
```

Scene/journey READMEs document responsibilities without prematurely implementing their APIs. No router, state-management library, animation helper, or CSS framework has been added.

## Local files and deployment

`work/` contains local research and is ignored alongside `node_modules/` and `dist/`. Vite's deployed output includes referenced application assets, not the project plan or research files. No resume PDFs have been copied into the public site yet.

The planned host is Cloudflare Pages using `npm run build` and output directory `dist`. No GitHub repository, Cloudflare project, account connection, or deployment is created in this phase.

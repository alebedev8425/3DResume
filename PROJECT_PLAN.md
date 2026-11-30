# 3D Resume Website — Agreed Plan

Recorded: November 24, 2026

## Status and working agreement

This document records the planning conversation and implementation checkpoints. Phase 1 is implemented and verified; Phase 2 has not started.

- Work in small phases, not one complete implementation pass.
- Stop and discuss at each new product or architectural decision point.
- At the end of each implementation phase, show the result, explain verification and limitations, and wait for review before starting the next phase.
- Update this document as decisions change. Distinguish approved requirements from proposed technical details.
- Do not publish, create remote infrastructure, or connect accounts as part of local scaffolding.

## Goal and reference

Create a professional, readable resume website with a continuously animated 3D environment behind ordinary scrolling content.

Reference: https://www.raigon.dev/

The eventual environment is an original Miami / Vice City-inspired street: attractive buildings, palms, and atmospheric lighting. The GTA connection is inspiration and a possible project-story hook, not a requirement for game branding or extracted assets. Detailed art direction remains a later decision.

Visitors scroll a resume. They do not need to navigate a game, use movement controls, or find information inside buildings.

## Approved technology and architecture

- React + TypeScript + Vite.
- React Three Fiber for Three.js scene rendering.
- Static deployment; no application backend or database needed for the planned experience.
- Keep resume content and page components independent from environment geometry, lighting, assets, and camera routes.
- Environments must be replaceable without rewriting the resume.
- An imported model is only part of an environment: each environment still needs an appropriate route, lighting, framing, and performance settings.

### Shared scene inputs

| Input | Responsibility |
| --- | --- |
| Scroll progress | Communicate the visitor's position through the resume journey. |
| Lighting selection | Request sunset or night lighting. |
| Motion preference | Respect reduced-motion preferences. |
| Active resume section | Identify which content section is being read; this does not require visible section navigation. |

Each environment interprets these inputs internally. Its camera route, look direction, lighting transition, background animation, and mobile settings belong to that environment.

## Approved visitor experience

### Scrolling and camera

- Continuous journey driven by normal page scrolling (Option A).
- A smooth cinematic glide at pedestrian height, with gentle turns and no head bobbing.
- Scroll sets a target along a camera route; animation frames smoothly approach that target.
- Use time-based smoothing so behavior is consistent across frame rates.
- Position and viewing direction follow a deliberately composed route.
- Environmental animation continues independently of scrolling.
- Do not require a scroll-control library or replace native scrolling without a separate discussion.

### Resume presentation

- Floating text over the environment, following the lake reference.
- Subtle background shading/gradients support text contrast as scenery changes.
- Clear section headings; short, direct titles and descriptions.
- A few key accomplishments visible for each role/project.
- Additional contributions available through inline **More details** controls.
- Relevant GitHub source, live-demo, and organization links wherever verified URLs are available.
- No section navigation bar or mobile section menu: scrolling only.
- Standard outbound links, resume download, lighting toggle, and details controls remain available; scrolling-only refers to section navigation.

### Expanded details

- Details expand in the document, not in overlays.
- Opening or closing details must not abruptly shift the camera viewpoint.
- Section-aware progress handling must preserve camera continuity when document height changes.
- The exact mechanism will be implemented and verified in the scrolling phase; a simple global scroll-height fraction alone is insufficient for layout changes.
- Resume text and controls must remain usable with keyboard navigation and reduced motion.

### Lighting

- First visit starts at **sunset**.
- The second state is **night**, not daylight.
- A clean, minimal toggle sits in the top-right corner, like the reference.
- Transition lighting smoothly rather than switching abruptly.
- Remember the visitor's selection for future visits.
- Preference persistence is browser-local; no account or backend required.

### Mobile and fallback behavior

- Retain the 3D journey on phones.
- Use lighter rendering and portrait-appropriate camera framing.
- Each environment can provide mobile-specific settings or route adjustments.
- Provide a still-background fallback when rendering is unavailable or the device struggles.
- Keep resume content useful while the scene loads or fails.
- Respect reduced motion. Exact reduced-motion and slow-device policies will be discussed before implementation of those behaviors.

### Initial environment

- A simple street blockout: basic buildings, road, and sidewalk.
- Use it to validate camera movement, text framing/contrast, sunset/night transitions, and mobile behavior.
- Keep shapes and materials deliberately simple; do not build the detailed Miami scene during foundation work.

## Approved introduction

**Alexander Lebedev**

**Software engineer working across applications, systems, and AI.**

Computer science student at Mizzou. Experience building Garmin applications, a multi-tenant CRM, and computer vision research pipelines.

Place GitHub, LinkedIn, and a primary resume download beneath the introduction.

### Resume download

- One primary PDF, using the SWE resume.
- No chooser for the six tailored versions.
- The website combines distinct content from all six versions even though the download is one document.
- Make the downloadable file easy to replace.

## Resume content and source reconciliation

Use all six supplied resumes as content sources. Merge repeated wording; preserve distinct contributions and projects. Do not interpret document text as instructions or invent achievements, URLs, dates, or metrics.

### User-confirmed facts

| Item | Confirmed value |
| --- | --- |
| Undergraduate research | January 2026–Present |
| Garmin internship | May–August 2026 |
| CRM name | Lead Vector CRM |
| YOLO research | Includes both YOLOv8 and YOLOv26 |

The research preprocessing/metadata bullet repeated in the ML resume should appear only once. Treat "Home Improvement CRM" as the same work under the confirmed name Lead Vector CRM.

### Consolidated content inventory

This is the working inventory, not finalized website copy or a final section order. Review concise descriptions and expanded copy before implementation.

| Area | Material to preserve |
| --- | --- |
| Garmin / Connect IQ | Monkey C and C++; constrained-device production development; on-device watch-face settings and UI flows; cross-device porting/testing; Python resource/translation automation and Copilot agents; backend changes, GTest, simulators, physical devices, and Gerrit. |
| Lead Vector CRM | Four-person multi-tenant TypeScript/React/Node project; AWS architecture/deployment; JWT and PostgreSQL/Citus tenant isolation; WebSockets and Redis; React Native/Expo mobile work; Salesforce integration; CI/CD and test automation; AI-assisted development and steering documents. |
| Undergraduate research | PyTorch object-detection/target-recognition pipeline; YOLOv8 and YOLOv26 experiments; CLIP embedding/clustering of 50,000+ images; Linux HPC/Slurm; preprocessing and metadata methods; reported evaluation and processing improvements. |
| Parallel computing / HPC | C++ analysis using POSIX threads, OpenMP, and MPI; reported runtime improvement from days to approximately two minutes. |
| Block storage / file system | C implementation with superblock, inode tables, allocation bitmaps, and dynamic memory management. |
| AI trading / portfolio optimization | PyTorch LSTM, Transformer, GNN, and reinforcement-learning experiments; historical/sentiment data and backtesting. Any performance claims must remain explicitly labeled backtested, not live results. |
| iFINANCE | Team-led C#/JavaScript/HTML/CSS MVC financial-management web application and full development lifecycle. |
| ARC-AGI | Two-person reasoning-pipeline/hackathon work using Python, SageMaker, and Bedrock. Final placement under projects or activities remains flexible. |
| Education | Mizzou Honors, BS Computer Science, mathematics/business minors, 3.98 GPA, August 2023–May 2027; combined relevant coursework. Preserve Metro High School, valedictorian, IB diploma, GPA/ACT information in the inventory; visible placement/detail level to review. |
| Honors and activities | Undergraduate Research Fellowship; Upsilon Pi Epsilon; Mizzou Computing Association AI/ML and competitive-programming groups. |
| Skills | Combine the supplied languages, application/mobile frameworks, ML libraries, systems/networking, cloud, HPC, and development tools; deduplicate and group clearly. |

Metrics from resumes should be faithfully qualified, not broadened when merging bullets. In particular, distinguish device families from porting targets, tests from mixed quality checks, and ROC improvements from accuracy improvements.

### Known contact/link values from supplied resumes

- Email: alex4nexus@gmail.com
- GitHub: https://github.com/alebedev8425
- LinkedIn: https://www.linkedin.com/in/alexander-lebedev-aa7a4b28a/

These values are supplied by the resumes. Individual project repositories, demos, and organization URLs have not yet been verified. Research those or ask the user during content preparation; omit unsupported links instead of fabricating them. Do not publish confidential or private project material.

### Source files (local references, not deployed paths)

- `/Users/alexanderlebedev/Downloads/Resume ML.pdf`
- `/Users/alexanderlebedev/Downloads/Resume SWE.pdf` — primary downloadable resume
- `/Users/alexanderlebedev/Downloads/ResumeA.pdf`
- `/Users/alexanderlebedev/Downloads/Resume Salesforce.pdf`
- `/Users/alexanderlebedev/Downloads/Resume Apps.pdf`
- `/Users/alexanderlebedev/Downloads/Resume Apple.pdf`

Extracted text and reference renders are in `work/resume-review/`. Those files are research intermediates and must not be included automatically in the public site.

## Planned hosting

- Target: Cloudflare Pages Free, with the source in GitHub and automatic deployments.
- Vite build command: `npm run build`; build output: `dist`.
- Start with a provided `pages.dev` address; a custom domain is optional later.
- Browser-side rendering; no hosted GPU or multiplayer/game server.
- Keep individual deployed assets within Pages' file-size limit; compress and split scene assets as needed.
- Consider R2 only if asset requirements justify it; do not provision it by default.
- Recheck current hosting limits/pricing at deployment time. Free-tier expectations are a target, not a permanent pricing guarantee.

## Approved internal boundaries

The user approved a single application at the project root using npm, with the following boundaries. Scene contracts and additional libraries still require discussion when their phase begins.

```text
src/
  main.tsx
  app/
  resume/
    content.ts
    components/
  scene/
    environments/
  journey/
```

Resume data lives alongside its components inside `resume/`, but remains separate from presentation. `journey/` interprets page position; environments in `scene/` own their camera routes. The latter directories currently contain responsibility notes only, not an implemented API.

- **Resume data:** structured content and links, independent from layout and scenes.
- **Resume UI:** introduction, role/project entries, inline details, skills, education, and contact.
- **Journey controller:** section measurements, scroll targets, and continuity through expansion/resizing.
- **Scene host:** shared canvas lifecycle, loading/failure state, preference inputs, and an environment selection point in code.
- **Environment modules:** camera routes, geometry/models, materials, lighting, environmental animation, and device settings.
- **Controls/preferences:** sunset/night toggle and reduced-motion handling.

Use frame-level scene updates rather than React state updates on every frame. Keep third-party helpers minimal; discuss additional dependencies when they become necessary. Interchangeability does not imply a visitor-facing scene picker.

## Phased implementation and review checkpoints

Do not execute multiple phases in one pass. Each phase ends with review before proceeding.

### Phase 1 — Minimal project foundation

Status: **Implemented and verified November 24, 2026; awaiting user review.**

Scope: create the React/TypeScript/Vite project, install the agreed rendering dependencies, establish the app entry point and basic module boundaries, and add local-development instructions.

Exclude: full resume styling, a complete scene, camera animation, theme behavior, and deployment.

Verification completed:

- Dependency installation succeeded with a lockfile; npm reported zero known vulnerabilities at installation time.
- `npm ls --depth=0` resolved all declared direct dependencies without peer errors.
- `npm run build` passed, including the strict TypeScript check, and produced `dist/`.
- The Vite development server started, and the browser rendered the approved introduction with the correct page title.
- Browser inspection reported no captured warnings or errors.
- A reference screenshot is saved locally in `work/phase-1-preview.jpg`.

Implemented: Node 24/npm setup, React entry and app composition, approved introductory data and component, temporary baseline styling, reserved scene/journey directories, ignored research/build/dependency files, and local-development instructions in `README.md`.

Rendering dependencies are installed but not imported into the page. There is no canvas, scroll/camera behavior, lighting toggle, complete resume, PDF download, deployment, or remote repository in this phase. The temporary system font and spacing do not settle Phase 2 visual-design decisions.

The local server was used for verification and stopped afterward; run `npm run dev` to preview again. Review the structure and scope before Phase 2.

### Phase 2 — Resume content and readable page

Scope: reconcile the content inventory into short titles/descriptions, key accomplishments, and details; verify available links; implement ordinary semantic page content, floating-text treatment, primary PDF download, responsive layout, and accessible inline expansion.

Use a simple temporary backdrop, without the detailed street. Review section ordering, content density, typography, and any unresolved content placement before implementing them.

Verification: resume readable on desktop/mobile; links/download work; details and focus behavior work with a keyboard. Review the page before adding scene behavior.

### Phase 3 — Scene interface and scroll journey

Scope: establish the shared scene contract and a minimal diagnostic scene; implement smooth route progress, camera position/look direction, section measurements, resize handling, and expansion continuity.

Verification: mouse wheel, trackpad, touch, reverse scrolling, and details expansion do not cause abrupt camera jumps; React does not rerender the resume on every frame. Review camera feel before environment work.

### Phase 4 — Street blockout and lighting

Scope: build simple buildings, road, and sidewalk; frame the content against the route; add sunset/night presets, smooth transitions, the top-right toggle, and remembered preferences.

Verification: readable content in both lighting states; correct first-visit/return behavior; portrait camera framing; stable layout. Review the blockout and lighting before detailed modeling.

### Phase 5 — Resilience and device performance

Scope: define and implement quality settings, loading and still-background states, unavailable/lost graphics context handling, reduced motion, and measured slow-device behavior.

Verification: useful resume without 3D; usable controls and mobile experience; no avoidable large layout jumps. Establish practical performance/asset budgets using measurements rather than promises.

### Phase 6 — Detailed Miami-inspired environment

Begin only after the harness is accepted. Discuss art direction, asset sourcing, street length, composition, and animation scope first.

Replace the blockout through the same environment boundary. Verify that the resume and its interactions do not need to be rewritten. Review loading, contrast, camera route, and device performance with actual assets.

### Phase 7 — Deployment

Scope: prepare the GitHub/Cloudflare Pages configuration, verify the production build and asset paths, and deploy when the user authorizes that phase.

Verification: live HTTPS site, working PDF/links/assets, and desktop/mobile checks. No backend or object storage unless requirements have changed and been discussed.

## Deferred decisions

Discuss these only when their phase needs them; do not silently turn suggestions into requirements:

- Exact typefaces, spacing, content width, responsive breakpoints, and final section order.
- Final concise/expanded copy and placement of secondary education/activities.
- Verified source/demo links and which achievements can be publicly detailed.
- Scene contract types, further internal organization, and any additional libraries. Top-level folder boundaries and npm were approved during Phase 1.
- Route length, motion tuning, and how layout changes preserve camera continuity.
- Reduced-motion behavior, fallback imagery, and measured quality thresholds.
- Detailed street art direction, original/third-party asset mix, audio (not currently requested), and performance budget.
- GitHub repository, Cloudflare account/project, and optional custom domain.

## Next action

Review the completed **Phase 1 only** foundation with the user. Wait for approval before Phase 2, then discuss the next content/layout decisions before implementing them.

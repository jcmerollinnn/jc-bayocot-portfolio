# Juan Carlos Bayocot portfolio

The site serves static HTML, CSS, and JavaScript. React mounts quick navigation and the small robot pet as interactive islands. The CV remains static and supports printing and saving as PDF.

## Development

Run `npm ci`, then `npm run build` from this directory after editing `src/`. Tailwind generates `assets/ui.css`; esbuild bundles `assets/ui.js`. The generated assets are committed, so Vercel serves the site without an install or build step. Serve this directory with a static HTTP server for local preview.

Button, Card, Badge, Dialog, and Command are shadcn/ui source components. See THIRD_PARTY_NOTICES.md for provenance and licensing. The shared palette, keyboard focus behavior, reduced-motion support, and responsive layouts are customized for this portfolio.

The homepage leads with the bio, selected engineering contributions, and a concise Signal/Crawl summary. Public product visuals are labeled as context. Quick navigation is available through Explore or Ctrl/Cmd+K, with arrow-key selection, Enter, and Escape support. An original pixel robot walks along the viewport's bottom edge, reacts to click/tap or keyboard activation, and can be paused or hidden. It starts stationary for reduced-motion preferences. This decorative companion uses no chat service and sends no visitor input.

Public logo sources: Actionairy uses https://www.actionairy.com/favicon.svg and Setmaker uses https://setmaker.co/img/icon-logo.png. Local copies preserve their original colors. Signal/Crawl uses a pipeline icon because it is a contribution within Actionairy. Actionairy store links match the links on https://www.lightreach.io/: App Store app ID 6748028096 and Google Play package com.actionairy.app.

The editorial layout uses warm surfaces, a serif surname accent, a static contribution index, and project rows that stack on mobile. Persistent navigation shows the current section and reading progress. Anchor destinations include an offset for the header. Skills are grouped by application, data/API, and delivery work.

## Updating the site

- Update the work section in index.html when adding case studies. Keep the problem, your role, a technical decision, and a supported outcome together. Use public or approved visuals and link to their source.
- Add independent projects and technical notes under Independent experiments and writing in index.html. Link to the public project, source, or article once it exists.
- Update cv.html when a portfolio change affects the CV.
- Review desktop and mobile layouts, links, and both themes. Deploy to the verified Vercel project as a preview and review it before approving a production release.
- Keep `.env*`, `.vercel/`, credentials, and private client material out of Git. Vercel project linkage is local-only. Production promotion requires explicit approval.

# Juan Carlos Bayocot portfolio

The site serves static HTML, CSS, and JavaScript. React mounts the signal sample and quick navigation as small interactive islands. The CV remains static and supports printing and saving as PDF.

## Development

Run `npm ci`, then `npm run build` from this directory after editing `src/`, `workflow-lab.js`, or `signal-ranking.js`. Tailwind generates `assets/ui.css`; esbuild bundles `assets/ui.js`. The generated assets are committed, so Vercel serves the site without an install or build step. Serve this directory with a static HTTP server for local preview.

Button, Card, Badge, Dialog, and Command are shadcn/ui source components. See THIRD_PARTY_NOTICES.md for provenance and licensing. The shared palette, keyboard focus behavior, reduced-motion support, and responsive layouts are customized for this portfolio.

The homepage presents the bio and sample interaction first, followed by selected work. The complete workflow opens on request. Quick navigation is available through Explore or Ctrl/Cmd+K, with arrow-key selection, Enter, and Escape support.

## Updating the site

- Update the work section in index.html when adding case studies. Keep the problem, your role, a technical decision, and a supported outcome together. Use public or approved visuals and link to their source.
- Add independent projects and technical notes under Independent experiments and writing in index.html. Link to the public project, source, or article once it exists.
- Update cv.html when a portfolio change affects the CV.
- Review desktop and mobile layouts, links, and both themes. Deploy to the verified Vercel project as a preview and review it before approving a production release.
- Keep `.env*`, `.vercel/`, credentials, and private client material out of Git. Vercel project linkage is local-only. Production promotion requires explicit approval.

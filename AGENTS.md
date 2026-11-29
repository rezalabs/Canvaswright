# AGENTS.md

Project-specific guidance for Canvaswright.

- Never run `npm run build` while `npm run dev` is running: both share `.next`, and the dev server breaks with ENOENT errors on `app-build-manifest.json`. Stop the dev server first and confirm port 3000 is free, because ending the npm process can leave Next's `start-server.js` child listening.
- The site is a static export (`output: 'export'`), so server features do not exist: `redirect()` and `permanentRedirect()` run client-side, and `next.config` redirects are unsupported. A route that moves keeps a client-side redirect page with a canonical and `noindex`.
- GitHub Pages serves the site from `https://rezalabs.github.io/Canvaswright/`, so a build for that host needs `NEXT_PUBLIC_BASE_PATH=Canvaswright`. `NEXT_PUBLIC_SITE_URL` defaults to `https://rezalabs.github.io`, and the base path is appended to it for canonical URLs. Both are read in `src/utils/site.ts`; `.github/workflows/pages.yml` sets the base path.

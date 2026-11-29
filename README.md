# Canvaswright

Private image tools that run in your browser. Compress, convert, resize, inspect metadata, and build favicon sets: no uploads, no tracking, and no server-side processing.

[![License: MIT](https://img.shields.io/badge/License-MIT-blue.svg)](./LICENSE)

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/screenshot-dark.png">
  <img src="docs/screenshot-light.png" alt="The Canvaswright home page listing six tools: Compress, Convert, Resize &amp; Crop, Favicon, Safety Check, and Batch." width="1280">
</picture>

**Live site:** <https://rezalabs.github.io/Canvaswright/>

## Why it exists

Most free image converters take a copy of the file and process it on a server. A browser already has a decoder, an encoder, and a canvas, so the round trip is not required. Canvaswright does the work on your device: the file is read from disk, decoded, re-encoded, and handed back as a download. Nothing is uploaded, and no request carries the image.

You can check that claim yourself: open the browser's network panel, process an image, and watch the request list.

## What it does

| Tool | What it takes | What it returns |
| --- | --- | --- |
| **Compress** | JPEG, PNG, WebP, SVG | JPEG or WebP at a quality you set, a re-encoded PNG, or a minified SVG |
| **Convert** | Any image the browser can open | JPEG, PNG, WebP, or AVIF |
| **Resize & Crop** | One image | The image at exact pixel dimensions, or the region you dragged |
| **Favicon** | One image, ideally square | `favicon.ico` plus five PNG icons from 16 to 512 pixels |
| **Safety Check** | JPEG, PNG, WebP | A file-signature and EXIF-marker report, plus a sanitized copy with the metadata removed |
| **Batch** | Many images | The same compression or conversion applied to each file in turn |

The single-image tools share one source file picker and run their work in a Web Worker so the interface stays responsive; Batch has its own queue and processes one file at a time. Every tool reports the before-and-after size of each file.

## How it works

Processing uses platform APIs only: `createImageBitmap` to decode, `OffscreenCanvas` and `drawImage` to transform, and `OffscreenCanvas.convertToBlob` to encode. There is no image library, no WebAssembly codec, and no server.

Two consequences are worth knowing:

- An output format depends on the browser's encoder. If a browser cannot encode the format you chose, the tool says so instead of handing you a file that lies about its type. AVIF output is the usual example of a format a browser may not be able to encode.
- Sanitizing an image re-renders it through a canvas, which discards everything outside the pixel grid, including EXIF, XMP, and colour profiles. That is the only reliable way to remove metadata.

The [Learn guide](https://rezalabs.github.io/Canvaswright/learn/) explains the compression mechanics, the format trade-offs, and the favicon set in more detail, and the [API page](https://rezalabs.github.io/Canvaswright/api/) carries copy-ready snippets for the same pipeline.

## Requirements

- Node.js 24 or later. The release is built and tested on Node 26 LTS; 24 is the supported floor.
- A browser with `OffscreenCanvas`, Web Workers, and `createImageBitmap`. `OffscreenCanvas` has been widely available since March 2023, and where a browser lacks an encoder for the format you asked for, the tool says so instead of writing a file in another format.

## Getting started

```bash
git clone https://github.com/rezalabs/Canvaswright.git
cd Canvaswright
npm ci
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

### Build and preview

```bash
npm run build
npm run start
```

`npm run build` writes a static export to `out/`. `npm run start` serves that directory on port 3000 with `serve`.

## Configuration

The build reads two optional environment variables. Both have defaults that suit local development.

| Variable | Default | Purpose |
| --- | --- | --- |
| `NEXT_PUBLIC_BASE_PATH` | empty | Path prefix for the site and its assets. Set it to `Canvaswright` for the GitHub Pages project site. |
| `NEXT_PUBLIC_SITE_URL` | `https://rezalabs.github.io` | Origin used for canonical URLs, the sitemap, and social metadata. The base path is appended to it. |

```bash
# Build the same artifact GitHub Pages serves
NEXT_PUBLIC_BASE_PATH=Canvaswright npm run build
```

The Docker image takes the same two values as build arguments, which is how a self-hosted instance points its canonical URLs at its own origin:

```bash
docker build --build-arg NEXT_PUBLIC_SITE_URL=https://images.example.com .
```

## Deployment

**GitHub Pages.** `.github/workflows/pages.yml` builds the export with the Pages base path and deploys it on every push to `main`. The workflow needs the repository's Pages source set to "GitHub Actions", which is a one-time setting in the repository.

**Docker.** The image builds the export and serves it with nginx, which answers unknown addresses with the site's own 404 page. It runs as an unprivileged user with a read-only root filesystem, no capabilities, and no privilege escalation.

```bash
docker compose up -d
```

The site is then at [http://localhost:27418](http://localhost:27418). The published address is loopback only, so nothing is exposed to the network; change the `ports` entry in `docker-compose.yml` to publish it elsewhere. `docker compose down` stops the container.

**Any static host.** Copy `out/` to the host. The export is files only, so nginx, Apache, S3, Netlify, and similar platforms serve it as-is. Keep `trailingSlash` in mind: every route is a directory with an `index.html`.

## Scripts

| Script | Description |
| --- | --- |
| `npm run dev` | Development server with Turbopack |
| `npm run build` | Static export into `out/` |
| `npm run start` | Serve `out/` locally on port 3000 |
| `npm run test` | Run the test suite in watch mode |
| `npm run test:run` | Run the test suite once, as CI does |
| `npm run lint` | Run ESLint |
| `npm run type-check` | Run the TypeScript compiler without emitting |
| `npm run knip` | Report unused files, exports, and dependencies |

## Privacy

Canvaswright collects nothing. There is no analytics, no cookie, and no account. The only thing stored in the browser is your light or dark theme preference, in `localStorage`. Image bytes never leave the device, which the network panel will confirm. The site itself is served by GitHub Pages, whose infrastructure records requests as any web host does. [The privacy page](https://rezalabs.github.io/Canvaswright/about/) states this in full.

## AI use

Canvaswright is built with AI coding assistants working under the maintainer's direction. The maintainer reviews every change, runs the test suite and the build, and takes responsibility for the code and for its licensing. The repository's `AGENTS.md` holds the operating notes those assistants work from.

## Support and reporting

- **Bugs and questions:** open an issue at <https://github.com/rezalabs/Canvaswright/issues>
- **Security vulnerabilities:** report them privately through the repository's [security advisory form](https://github.com/rezalabs/Canvaswright/security/advisories/new). Do not open a public issue. See [SECURITY.md](./SECURITY.md).

Canvaswright is maintained by one person in their own time. Reports and questions are welcome; code contributions are not accepted, as [CONTRIBUTING.md](./CONTRIBUTING.md) explains.

## License

[MIT](./LICENSE), copyright (c) 2026 RezaLabs.

The built site bundles third-party code and fonts under their own licenses. [THIRD-PARTY-NOTICES.md](./THIRD-PARTY-NOTICES.md) lists them and reproduces the required notices.

Release notes live in [CHANGELOG.md](./CHANGELOG.md).

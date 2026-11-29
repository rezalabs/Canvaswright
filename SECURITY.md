# Security Policy

## Supported versions

Canvaswright is a static site with no server component. The only supported version is the latest release on `main`; the deployed site is rebuilt from `main` on every push.

## Reporting a vulnerability

Report vulnerabilities privately through this repository's advisory form:

<https://github.com/rezalabs/Canvaswright/security/advisories/new>

Do not open a public issue for a vulnerability: an issue discloses the weakness before a fix exists.

Include what you can:

- What the problem is and what an attacker gains
- Steps to reproduce, with the browser and version
- The affected page or file, and the commit if you have it
- Any mitigation you have in mind

Canvaswright is maintained by one person in their own time, so a report is acknowledged on a best-effort basis, usually within a few days. The report is investigated before anything is published, and you are told when a fix is released. Credit is given in the advisory unless you ask for anonymity.

## Scope

The interesting surface of a client-side tool:

- **Image decoding and rendering.** A crafted image, SVG, or metadata block that makes a browser do something it should not, or that survives the sanitizer.
- **Script injection.** Any path where file content, a file name, or metadata reaches the DOM as markup rather than text.
- **The build and deploy pipeline.** A dependency, build step, workflow, or base image that could ship code nobody reviewed.
- **Privacy.** Any request that carries image data, file names, or metadata away from the device. The product claims none exist, so a single one is a vulnerability.

Out of scope: vulnerabilities in the browser's own decoders that this project cannot influence, and issues that require an already-compromised device or browser extension.

## Disclosure

Once a fix is released, an advisory is published on the repository with the affected versions and the mitigation. Credit goes to the reporter unless they ask otherwise.

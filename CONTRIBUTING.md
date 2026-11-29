# Contributing

Canvaswright is a solo-maintained project. The source is public so the privacy claim can be checked, not because the project is looking for code contributions.

**Pull requests are not accepted** and are closed without review. Forking under the MIT license is fine and needs no permission.

## What is welcome

- **Bug reports.** Open an issue with the browser and version, the steps that lead to the problem, what you expected, and what happened. A sample file helps when the bug involves a specific image.
- **Documentation corrections.** A typo, a broken link, or a step that does not work as written is worth an issue.
- **Security vulnerabilities.** Report these privately through the repository's [advisory form](https://github.com/rezalabs/Canvaswright/security/advisories/new), never in a public issue. [SECURITY.md](./SECURITY.md) explains the scope and what to include.

Search the existing issues before opening a new one. The project is maintained in spare time, so a reply can take a few days.

## Building it yourself

The [README](./README.md) covers prerequisites, installation, the development server, the static export, and the test commands. `npm run lint`, `npm run type-check`, `npm run test:run`, and `npm run build` must all pass before a change is considered working.

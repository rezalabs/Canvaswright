# Changelog

All notable changes to Canvaswright are recorded here. The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

The public surface is the set of tools and their behaviour in the browser. Anything that changes an output file, an output format, or a tool's verdict is a breaking change for the purposes of the version number.

## Unreleased

## [0.1.2](https://github.com/rezalabs/Canvaswright/releases/tag/v0.1.2) - 2026-11-29

### Fixed

- The EXIF marker scan includes a marker that ends at the last byte of the 64 KB window.

## [0.1.1](https://github.com/rezalabs/Canvaswright/releases/tag/v0.1.1) - 2026-11-29

### Fixed

- The Safety Check tool inspects an SVG file's own bytes instead of a PNG rasterized from it, so the declared type and the metadata scan describe the file the user chose.
- The message shown when a browser cannot encode the requested format reads correctly for every format, including AVIF.

## [0.1.0](https://github.com/rezalabs/Canvaswright/releases/tag/v0.1.0) - 2026-11-29

First public release.

### Added

- Compress tool: quality-controlled JPEG and WebP re-encoding, lossless PNG re-encoding, and SVG minification.
- Convert tool: JPEG, PNG, WebP, and AVIF output through the browser's own encoders, with a clear error when the browser cannot encode the chosen format.
- Resize and crop tool: exact pixel dimensions with an optional aspect-ratio lock, or a drag-selected crop taken at source resolution.
- Favicon tool: `favicon.ico` plus 16, 32, 180, 192, and 512 pixel PNG icons, built in the browser.
- Safety Check tool: magic-byte file signature comparison, EXIF marker detection, and a sanitized copy produced by re-rendering the pixels.
- Batch tool: one compression or conversion operation applied to a queue of files, one file at a time.
- Reference pages: a guide to image formats and metadata, and a page of copy-ready browser API snippets.
- Light and dark themes that follow the system preference, with a manual override.

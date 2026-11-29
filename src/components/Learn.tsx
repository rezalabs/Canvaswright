import Link from 'next/link';
import { AlertTriangle } from 'lucide-react';
import { PageHeader } from './PageHeader';

const SECTIONS: [string, string][] = [
    ['#fundamentals', 'The fundamentals'],
    ['#compression', 'The science of compression'],
    ['#formats', 'Format deep dive'],
    ['#resolution', 'Resolution, DPI & device pixels'],
    ['#performance', 'Web performance & Core Web Vitals'],
    ['#privacy', 'Privacy & metadata'],
    ['#favicon', 'The favicon ecosystem'],
    ['#strategy', 'Optimization strategy'],
];

const tableLinkClass = 'font-semibold text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2';

/** Format name tag. Neutral on purpose: no format is a warning or an error. */
function FormatTag({ label }: { label: string }) {
    return <span className="chip chip-neutral shrink-0">{label}</span>;
}

export default function Learn() {
    return (
        <div className="pb-8">
            <PageHeader
                title="Mastering digital images"
                lede="Why a file gets smaller, what is lost when it does, and which of the six tools to reach for. Written for people who would rather read the mechanism than trust the slider."
            />

            <div className="grid gap-10 py-8 lg:grid-cols-[15rem_minmax(0,1fr)] lg:items-start print:block">
                <nav aria-label="Contents" className="panel no-print overflow-hidden lg:sticky lg:top-[4.5rem]">
                    <div className="panel-head">
                        <span className="panel-title">Contents</span>
                    </div>
                    <ol className="py-1.5">
                        {SECTIONS.map(([href, label], index) => (
                            <li key={href}>
                                <a
                                    href={href}
                                    className="flex min-h-[36px] items-baseline gap-2.5 px-4 py-1.5 text-sm text-ink-soft transition-colors duration-quick hover:bg-well/60 hover:text-accent-ink focus-visible:outline-offset-[-2px]"
                                >
                                    <span className="w-4 shrink-0 text-right tabular-nums text-ink-faint">
                                        {index + 1}
                                    </span>
                                    <span>{label}</span>
                                </a>
                            </li>
                        ))}
                    </ol>
                </nav>

                <article className="prose prose-base min-w-0 max-w-measure">
                    <h2 id="fundamentals">1. The fundamentals</h2>

                    <h3>Raster vs. vector</h3>
                    <div className="not-prose my-5 grid gap-3 md:grid-cols-2">
                        <div className="panel p-4">
                            <h4 className="mb-1 text-base font-semibold text-ink">Raster (bitmap)</h4>
                            <p className="text-sm text-ink-soft">
                                Raster images (JPEG, PNG, WebP, AVIF) are a rectangular grid of pixels. Each pixel holds color data.
                                Because they are fixed grids, enlarging them requires interpolating new pixels, leading to blurriness or pixelation.
                                They are ideal for complex scenes like photographs where colors change fluidly.
                            </p>
                        </div>
                        <div className="panel p-4">
                            <h4 className="mb-1 text-base font-semibold text-ink">Vector</h4>
                            <p className="text-sm text-ink-soft">
                                Vector images (SVG) are mathematical instructions describing lines, curves, and shapes.
                                They are resolution-independent and look sharp at any size.
                                Ideal for logos, icons, and typography. Our <Link href="/compress" className={tableLinkClass}>compressor</Link> can strip redundant SVG metadata.
                            </p>
                        </div>
                    </div>

                    <h3>Color depth &amp; channels</h3>
                    <p>
                        Most web images use the <strong>RGB model</strong> (Red, Green, Blue). Each pixel combines three channels to produce color.
                        Standard images are <strong>8-bit per channel</strong>, 256 shades per channel, giving 16.7 million possible colors (256<sup>3</sup>).
                    </p>
                    <p>
                        <strong>RGBA</strong> adds a fourth Alpha channel for transparency (0 = fully transparent, 255 = fully opaque).
                        JPEG discards the Alpha channel entirely. Use PNG or WebP when transparency is required.
                        You can <Link href="/convert">convert any image to a transparency-capable format</Link> directly in your browser.
                    </p>

                    <h3>Color spaces: sRGB vs. Display P3</h3>
                    <p>
                        <strong>sRGB</strong> has been the web standard since 1996, covering roughly 35% of visible colors.
                        <strong> Display P3</strong> covers about 50% with noticeably richer reds and greens.
                        Most web images should target sRGB. AVIF and WebP both support wide-gamut color spaces natively.
                    </p>

                    <h2 id="compression">2. The science of compression</h2>
                    <p>
                        Raw image data is massive. A single 4K image (3840×2160) uncompressed would be roughly 24 MB.
                        Compression reduces this through two fundamentally different strategies.
                    </p>

                    <h3>Lossless compression</h3>
                    <p>
                        Think of it as ZIP for images. Algorithms like DEFLATE (used in PNG) look for repeating patterns and use run-length encoding.
                        PNG applies prediction filters before DEFLATE, storing each pixel&apos;s value as the difference from its neighbors for better compressibility.
                        Use the <Link href="/compress">Image Compressor</Link> in PNG mode to re-encode an image as a lossless PNG.
                    </p>

                    <h3>Lossy compression &amp; psychovisuals</h3>
                    <p>
                        Lossy algorithms exploit the limitations of the human visual system. Our eyes are far more sensitive to changes in brightness (Luma) than color (Chroma).
                    </p>
                    <ul>
                        <li><strong>Chroma Subsampling:</strong> Reduces the resolution of the color layers. Most people cannot detect this reduction in photographs.</li>
                        <li><strong>DCT (Discrete Cosine Transform):</strong> JPEG divides the image into 8×8 pixel blocks and applies a frequency transform. Low-frequency components are preserved; high-frequency are aggressively quantized.</li>
                        <li><strong>Quantization:</strong> DCT coefficients are divided by a quality-level divisor table and rounded to integers. The rounding is irreversible.</li>
                    </ul>

                    <h3>Generation loss</h3>
                    <p>
                        Every time a JPEG is opened and re-saved, new rounding errors accumulate on top of previous ones.
                        After five or six save cycles at 80% quality, artifacts become clearly visible.
                        Always keep a lossless master (PNG or TIFF) and export to JPEG only at the final step.
                    </p>

                    <h2 id="formats">3. Format deep dive</h2>
                    <div className="not-prose space-y-3">
                        {[
                            {
                                tag: 'JPEG',
                                title: 'Joint Photographic Experts Group',
                                body: 'The workhorse of the internet for over 30 years. Uses DCT on 8×8 pixel blocks followed by Huffman entropy coding.',
                                bullets: [
                                    ['Best for', 'Photographs, complex gradients, realistic scenes.'],
                                    ['Avoid for', 'Text, screenshots, and line art.'],
                                    ['Practical quality range', '75 to 85% hits the sweet spot.'],
                                ],
                            },
                            {
                                tag: 'PNG',
                                title: 'Portable Network Graphics',
                                body: 'Designed to replace GIF. Lossless, with full alpha transparency. Applies prediction filters per row then DEFLATE.',
                                bullets: [
                                    ['Best for', 'Screenshots, app UIs, logos, diagrams, images containing text.'],
                                    ['Avoid for', 'Photographs. File size will be 5 to 10× larger than JPEG.'],
                                    ['Optimization trick', 'Reducing the palette to 64 or 32 colors can cut PNG size by 60 to 80%.'],
                                ],
                            },
                            {
                                tag: 'WebP',
                                title: 'Google Web Picture',
                                body: 'Derived from the VP8 video codec. Supports both lossy and lossless modes, transparency, and simple animation.',
                                bullets: [
                                    ['Size', '~25 to 35% smaller than JPEG at similar perceptual quality.'],
                                    ['Transparency', 'Unlike JPEG, WebP lossy mode supports alpha.'],
                                    ['Support', 'All modern browsers since 2020. Recommended default.'],
                                ],
                            },
                            {
                                tag: 'AVIF',
                                title: 'AV1 Image File Format',
                                body: 'Derived from the AV1 video codec. Uses larger transform units (up to 64×64) for better structure capture.',
                                bullets: [
                                    ['Size', '~40 to 50% smaller than JPEG at equivalent quality.'],
                                    ['Cost', 'CPU-intensive encoding. Not supported in older browsers.'],
                                    ['HDR & wide-gamut', 'Natively supports 10-bit and 12-bit color depth.'],
                                ],
                            },
                            {
                                tag: 'SVG',
                                title: 'Scalable Vector Graphics',
                                body: 'An XML-based format describing shapes and paths with mathematical precision. Remains crisp at any display density.',
                                bullets: [
                                    ['Best for', 'Logos, icons, illustrations, data visualizations.'],
                                    ['Optimization', 'Stripping editor metadata can reduce size by 30 to 60%.'],
                                    ['Security', 'SVG can embed JavaScript. Never render untrusted SVG without sanitization.'],
                                ],
                            },
                        ].map((format) => (
                            <div key={format.tag} className="panel p-4">
                                <div className="mb-1.5 flex flex-wrap items-center gap-2">
                                    <FormatTag label={format.tag} />
                                    <h3 className="text-base font-semibold text-ink">{format.title}</h3>
                                </div>
                                <p className="text-sm text-ink-soft">{format.body}</p>
                                <dl className="mt-3 space-y-1 border-t border-rule pt-3">
                                    {format.bullets.map(([term, detail]) => (
                                        <div key={term} className="flex flex-col gap-x-3 sm:flex-row sm:items-baseline">
                                            <dt className="field-label shrink-0 sm:w-40">{term}</dt>
                                            <dd className="text-sm text-ink-soft">{detail}</dd>
                                        </div>
                                    ))}
                                </dl>
                            </div>
                        ))}
                    </div>

                    <h2 id="resolution">4. Resolution, DPI &amp; device pixels</h2>

                    <h3>DPI vs. PPI</h3>
                    <p>
                        <strong>DPI</strong> is a printing term. <strong>PPI</strong> describes screen pixel density.
                        For web use, DPI embedded in an image file is metadata only; browsers completely ignore it.
                        A 72 DPI and 300 DPI JPEG at the same pixel dimensions render identically on screen.
                    </p>

                    <h3>CSS pixels vs. device pixels</h3>
                    <p>
                        Modern high-density displays have a <strong>device pixel ratio (DPR)</strong> greater than 1.
                        An image at 400×400 CSS pixels on a DPR-2 screen needs 800×800 physical pixels to appear sharp.
                        Use HTML <code>srcset</code> to serve the right resolution:
                    </p>
                    <pre><code>{`<img
  src="photo-800w.webp"
  srcset="photo-800w.webp 1x, photo-1600w.webp 2x"
  alt="Product photo"
/>`}</code></pre>
                    <p>
                        Use the <Link href="/resize-crop">Resize tool</Link> to produce both 1× and 2× versions.
                    </p>

                    <h3>Choosing the right output dimensions</h3>
                    <p>
                        An image displayed at 800px wide does not benefit from being 3000px wide. Rule of thumb: export at maximum display width × 2 (for DPR-2), then compress aggressively.
                    </p>

                    <h2 id="performance">5. Web performance &amp; Core Web Vitals</h2>

                    <h3>Images &amp; LCP</h3>
                    <p>
                        <strong>Largest Contentful Paint (LCP)</strong> measures when the largest visible content element finishes rendering. Good LCP is under 2.5 seconds. Images are the most common cause of slow LCP.
                    </p>
                    <ul>
                        <li><strong>Serve WebP or AVIF</strong> for smaller payloads.</li>
                        <li><strong>Right-size the image</strong>: never serve a 4000px image for a 1200px slot.</li>
                        <li><strong>Preload the LCP image</strong> with <code>&lt;link rel=&quot;preload&quot;&gt;</code>.</li>
                        <li><strong>Avoid lazy-loading the LCP image.</strong></li>
                    </ul>

                    <h3>Images &amp; CLS</h3>
                    <p>
                        <strong>Cumulative Layout Shift (CLS)</strong> penalizes content that jumps. Always set explicit <code>width</code> and <code>height</code> attributes on images.
                    </p>

                    <h3>Lazy loading &amp; decoding</h3>
                    <pre><code>{`<img
  src="gallery-item.webp"
  loading="lazy"
  decoding="async"
  width="600" height="400"
  alt="Gallery item"
/>`}</code></pre>

                    <h3>Batch optimization</h3>
                    <p>
                        For large image sets, use the <Link href="/batch">Batch Processor</Link> to apply the same compression settings to multiple images at once.
                    </p>

                    <h2 id="privacy">6. Privacy &amp; metadata</h2>
                    <p>
                        Digital images carry hidden <strong>metadata</strong> (EXIF) embedded outside the pixel grid.
                    </p>

                    <h3>EXIF headers</h3>
                    <dl className="not-prose panel my-5 divide-y divide-rule">
                        {[
                            ['GPS coordinates', 'Exact latitude and longitude.'],
                            ['Device info', 'Camera make and model, lens, focal length.'],
                            ['Timestamp', 'Exact capture time.'],
                            ['Software', 'Editing history, including application versions.'],
                            ['Thumbnail', 'Embedded preview of the original, even after cropping.'],
                        ].map(([term, detail]) => (
                            <div key={term} className="flex flex-col gap-x-3 px-4 py-2.5 sm:flex-row sm:items-baseline">
                                <dt className="field-label shrink-0 sm:w-36">{term}</dt>
                                <dd className="text-sm text-ink-soft">{detail}</dd>
                            </div>
                        ))}
                    </dl>

                    <div className="not-prose my-5 flex gap-3 rounded-panel border border-warn/50 bg-warn/[0.07] p-4">
                        <AlertTriangle size={20} className="mt-0.5 shrink-0 text-warn" aria-hidden="true" />
                        <div>
                            <p className="mb-1 text-sm font-bold text-warn">Real-world risk</p>
                            <p className="text-sm text-ink">
                                A photo posted to a public forum without stripping EXIF can expose your exact home address via GPS tags. Journalists and activists have been identified from photo metadata. Use the <Link href="/safety" className={tableLinkClass}>Safety Checker</Link> before sharing.
                            </p>
                        </div>
                    </div>

                    <h3>How sanitization works</h3>
                    <p>
                        The only guaranteed method is <strong>canvas re-rendering</strong>: decode the image to raw pixels, draw onto a fresh canvas, then export to a new file.
                        The output contains only pixel data with no metadata container.
                    </p>

                    <h3>Steganography</h3>
                    <p>
                        Data can be hidden in the <strong>least significant bits (LSB)</strong> of each channel without visibly altering the image.
                        Reliable detection requires statistical analysis of the full pixel data, which is outside the scope of this tool.
                    </p>

                    <h2 id="favicon">7. The favicon ecosystem</h2>
                    <p>A favicon is a collection of images at different sizes, formats, and purposes for different platforms.</p>

                    <h3>The required set</h3>
                    <div className="not-prose panel my-5 overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <caption className="sr-only">Favicon files, their sizes, and purposes</caption>
                            <thead className="bg-well">
                                <tr>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">File</th>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Size</th>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Purpose</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    ['favicon.ico', '32×32', 'Legacy fallback, Windows taskbar'],
                                    ['favicon-16x16.png', '16×16', 'Browser tab icon'],
                                    ['favicon-32x32.png', '32×32', 'Higher-density tab, taskbar shortcut'],
                                    ['apple-touch-icon.png', '180×180', 'iOS/iPadOS home screen'],
                                    ['icon-192x192.png', '192×192', 'Android PWA install'],
                                    ['icon-512x512.png', '512×512', 'PWA splash, high-DPR'],
                                ].map(([file, size, purpose]) => (
                                    <tr key={file} className="border-b border-rule last:border-0">
                                        <td className="px-4 py-2 font-mono text-xs text-ink">{file}</td>
                                        <td className="whitespace-nowrap px-4 py-2 tabular-nums text-ink-soft">{size}</td>
                                        <td className="px-4 py-2 text-ink-soft">{purpose}</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>

                    <h3>HTML link tags</h3>
                    <pre><code>{`<link rel="icon" type="image/x-icon" href="/favicon.ico" />
<link rel="icon" type="image/png" sizes="16x16" href="/favicon-16x16.png" />
<link rel="icon" type="image/png" sizes="32x32" href="/favicon-32x32.png" />
<link rel="apple-touch-icon" sizes="180x180" href="/apple-touch-icon.png" />
<link rel="manifest" href="/site.webmanifest" />`}</code></pre>

                    <h2 id="strategy">8. Optimization strategy</h2>
                    <div className="not-prose panel overflow-x-auto">
                        <table className="min-w-full text-sm">
                            <caption className="sr-only">Which format and tool to use for each kind of content</caption>
                            <thead className="bg-well">
                                <tr>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Content</th>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Format</th>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Setting</th>
                                    <th scope="col" className="field-label border-b border-rule px-4 py-2 text-left">Tool</th>
                                </tr>
                            </thead>
                            <tbody>
                                {[
                                    ['Photographs', 'WebP', '80 to 85%', '/compress', 'Compress'],
                                    ['Photographs (legacy)', 'JPEG', '80 to 85%', '/compress', 'Compress'],
                                    ['Smallest file size', 'AVIF', '75 to 80%', '/convert', 'Convert'],
                                    ['Screenshots, charts', 'PNG', 'Re-encode losslessly', '/compress', 'Compress'],
                                    ['Logos, icons', 'SVG', 'Strip metadata', '/compress', 'Compress'],
                                    ['Transparent backgrounds', 'WebP or PNG', 'Lossy WebP if size matters', '/convert', 'Convert'],
                                    ['Multiple images', 'WebP / JPEG', 'Batch at consistent quality', '/batch', 'Batch'],
                                    ['Favicon set', 'ICO + PNG', 'All sizes from one source', '/favicon', 'Favicon'],
                                    ['Photos before sharing', 'PNG (sanitized)', 'Strip all EXIF', '/safety', 'Safety'],
                                ].map(([content, format, notes, path, label]) => (
                                    <tr key={content} className="border-b border-rule last:border-0">
                                        <td className="px-4 py-2 text-ink">{content}</td>
                                        <td className="px-4 py-2 font-semibold text-ink">{format}</td>
                                        <td className="px-4 py-2 text-ink-soft">{notes}</td>
                                        <td className="px-4 py-2">
                                            <Link href={path} className={tableLinkClass}>
                                                {label}
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </article>
            </div>
        </div>
    );
}

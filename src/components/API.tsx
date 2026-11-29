import { PageHeader, RelatedLinks } from './PageHeader';
import CodeSnippet from './CodeSnippet';

const concepts = [
    {
        title: 'Canvas API',
        body: (
            <>
                The <code className="code-inline">&lt;canvas&gt;</code> element is the cornerstone of client-side image processing. Draw an image to a canvas, manipulate pixel data, and export the result.
            </>
        ),
    },
    {
        title: 'Web Workers',
        body: <>For performance-intensive tasks, use a Web Worker to avoid freezing the main UI thread.</>,
    },
    {
        title: 'File API',
        body: (
            <>
                <code className="code-inline">FileReader</code> and <code className="code-inline">Blob</code> APIs handle user-selected files and create new ones programmatically.
            </>
        ),
    },
];

const pipeline = `// Decode once, transform, encode once.
const bitmap = await createImageBitmap(file);
const canvas = new OffscreenCanvas(bitmap.width, bitmap.height);
const ctx = canvas.getContext('2d');

ctx.drawImage(bitmap, 0, 0);
const blob = await canvas.convertToBlob({
    type: 'image/webp',
    quality: 0.8,
});`;

const snippets = [
    {
        id: 'resize',
        title: 'Resize an image',
        code: `
async function resizeImage(file, width, height) {
    const bmp = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(width, height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0, width, height);
    const blob = await canvas.convertToBlob({ type: 'image/jpeg' });
    return blob;
}`.trim(),
    },
    {
        id: 'convert',
        title: 'Convert to WebP',
        code: `
async function convertToWebP(file) {
    const bmp = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    const blob = await canvas.convertToBlob({ type: 'image/webp', quality: 0.8 });
    return blob;
}`.trim(),
    },
    {
        id: 'pixelData',
        title: 'Read pixel data',
        code: `
async function getPixelData(file) {
    const bmp = await createImageBitmap(file);
    const canvas = new OffscreenCanvas(bmp.width, bmp.height);
    const ctx = canvas.getContext('2d');
    ctx.drawImage(bmp, 0, 0);
    const imageData = ctx.getImageData(0, 0, bmp.width, bmp.height);
    // imageData.data is a Uint8ClampedArray of [R, G, B, A, R, G, B, A, ...]
    return imageData.data;
}`.trim(),
    },
];

export default function API() {
    return (
        <div className="pb-8">
            <PageHeader
                title="API & code snippets"
                lede="Canvaswright processes images entirely in your browser. The programmatic interface is the platform's own: Canvas, OffscreenCanvas, and the File API."
            />

            <div className="grid gap-8 py-8 lg:grid-cols-[minmax(0,1fr)_18rem] lg:items-start">
                <div className="min-w-0 space-y-10">
                    <div className="max-w-measure space-y-4 text-base text-ink-soft">
                        <p>
                            There is no server-side API that processes your data, because your images are never sent to
                            our servers. Any endpoint that accepted an image would be a copy of your image, which is the
                            thing this project exists to avoid.
                        </p>
                        <p>
                            For programmatic manipulation in your own projects, the browser APIs below do the same work,
                            and the <a href="#snippets" className="font-semibold text-accent-ink underline decoration-1 underline-offset-4 hover:decoration-2">code snippets</a> further
                            down are copy-ready versions of each. They need no dependencies.
                        </p>
                    </div>

                    <section aria-labelledby="concepts-heading" className="panel">
                        <div className="panel-head">
                            <h2 id="concepts-heading" className="panel-title">Core concepts</h2>
                        </div>
                        <ul className="divide-y divide-rule">
                            {concepts.map((concept) => (
                                <li key={concept.title} className="p-4">
                                    <h3 className="text-sm font-semibold text-ink">{concept.title}</h3>
                                    <p className="mt-1 text-sm text-ink-soft">{concept.body}</p>
                                </li>
                            ))}
                        </ul>
                    </section>

                    <section aria-labelledby="pipeline-heading" className="panel overflow-hidden">
                        <div className="panel-head">
                            <h2 id="pipeline-heading" className="panel-title">
                                The pipeline
                                <span className="ml-2 font-normal text-ink-soft">JavaScript</span>
                            </h2>
                        </div>
                        <pre className="overflow-x-auto bg-well p-4 font-mono text-xs leading-relaxed text-ink"><code>{pipeline}</code></pre>
                    </section>

                    <section aria-labelledby="snippets" className="space-y-4">
                        <div>
                            <h2 id="snippets" className="font-display text-2xl font-bold text-ink">Code snippets</h2>
                            <p className="mt-1 max-w-measure text-base text-ink-soft">
                                Each snippet decodes once, transforms, and encodes once. Copy them into your own project.
                            </p>
                        </div>
                        {snippets.map((snippet) => (
                            <CodeSnippet
                                key={snippet.id}
                                id={snippet.id}
                                title={snippet.title}
                                language="JavaScript"
                                code={snippet.code}
                            />
                        ))}
                    </section>
                </div>

                <aside className="space-y-4">
                    <RelatedLinks
                        items={[
                            { href: '/learn', label: 'Learn image processing', note: 'Reference guide' },
                            { href: '/about', label: 'Privacy commitment', note: 'How it is enforced' },
                            { href: '/convert', label: 'Convert an image', note: 'The pipeline, in the browser' },
                        ]}
                    />
                </aside>
            </div>
        </div>
    );
}

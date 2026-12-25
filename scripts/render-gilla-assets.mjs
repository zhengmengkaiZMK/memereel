/**
 * Offline Gilla renderer. Bundles the Canvas engine and runs it in headless
 * Chromium, so the same code that draws in the browser produces PNG files.
 *
 *   node scripts/render-gilla-assets.mjs          # page and blog images
 *   node scripts/render-gilla-assets.mjs --sheet  # pose contact sheet for tuning
 *
 * Images are written to public/media/tools/gilla-pfp-maker.
 */

import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

import { chromium } from 'playwright';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const toolDir = join(root, 'src/shared/blocks/tools/gilla-pfp-maker');
const output = join(root, 'public/media/tools/gilla-pfp-maker');

// esbuild ships as a transitive dependency of tsx, so resolve it from there.
const esbuild = createRequire(createRequire(import.meta.url).resolve('tsx'))('esbuild');

const bundle = await esbuild.build({
  stdin: {
    contents: "export * from './renderer'; export * from './presets';",
    resolveDir: toolDir,
    loader: 'ts',
  },
  bundle: true,
  format: 'iife',
  globalName: 'Gilla',
  write: false,
  platform: 'browser',
  target: 'es2022',
});

mkdirSync(output, { recursive: true });
const browser = await chromium.launch();
const page = await browser.newPage({ deviceScaleFactor: 1 });
await page.setContent('<html><body></body></html>');
await page.addScriptTag({ content: bundle.outputFiles[0].text });

/**
 * Renders plain-data jobs to PNG files. A job is `{ name, size, look }` where
 * `look` is a full state, or `{ name, size, patch }` for a change on the default look.
 * Optional `width`/`height`/`bg` letterbox the square render onto that canvas.
 */
async function renderAll(jobs, { write = true } = {}) {
  const images = await page.evaluate((jobs) => {
    const { renderGilla, DEFAULT_GILLA_LOOK } = window.Gilla;
    return jobs.map((job) => {
      const canvas = document.createElement('canvas');
      renderGilla(canvas, { ...DEFAULT_GILLA_LOOK, ...(job.look ?? job.patch) }, { size: job.size });
      if (job.width && job.height && (job.width !== job.size || job.height !== job.size)) {
        const framed = document.createElement('canvas');
        framed.width = job.width;
        framed.height = job.height;
        const ctx = framed.getContext('2d');
        ctx.fillStyle = job.bg ?? '#101018';
        ctx.fillRect(0, 0, job.width, job.height);
        ctx.drawImage(canvas, (job.width - job.size) / 2, (job.height - job.size) / 2);
        return { name: job.name, png: framed.toDataURL('image/png') };
      }
      return { name: job.name, png: canvas.toDataURL('image/png') };
    });
  }, jobs);
  if (write) for (const { name, png } of images) {
    writeFileSync(join(output, `${name}.png`), Buffer.from(png.split(',')[1], 'base64'));
  }
  return images;
}

try {
  if (process.argv.includes('--sheet')) {
    // Every pose, hat, face, eyewear, neck item and light, one tile each.
    const variants = await page.evaluate(() => {
      const { GILLA_POSES, GILLA_HATS, GILLA_FACES, GILLA_EYEWEAR, GILLA_NECKWEAR, GILLA_LIGHTING } = window.Gilla;
      const tiles = (group, list, patch) => list.map((item) => ({ name: `${group}-${item.id}`, size: 200, patch: patch(item) }));
      return [
        ...tiles('pose', GILLA_POSES, ({ id }) => ({ pose: id })),
        ...tiles('hat', GILLA_HATS, ({ id }) => ({ hat: id, pose: 'wave' })),
        ...tiles('face', GILLA_FACES, ({ id }) => ({ face: id, pose: 'wave' })),
        ...tiles('eye', GILLA_EYEWEAR, ({ id }) => ({ eyewear: id, pose: 'peace' })),
        ...tiles('neck', GILLA_NECKWEAR, ({ id }) => ({ neck: id, pose: 'wave' })),
        ...tiles('light', GILLA_LIGHTING, ({ id }) => ({ lighting: id, pose: 'chest-beat', bgHex: '#191820' })),
      ];
    });
    const images = await renderAll(variants, { write: false });
    // The page has no origin, so embed the tiles instead of linking file URLs.
    await page.setContent(
      `<body style="margin:0;display:grid;grid-template-columns:repeat(9,200px);background:#222">${images
        .map(
          ({ name, png }) =>
            `<div style="position:relative"><img width="200" height="200" src="${png}"><span style="position:absolute;left:4px;bottom:4px;background:#000c;color:#fff;font:13px sans-serif;padding:0 4px">${name.slice(6)}</span></div>`
        )
        .join('')}</body>`
    );
    await page.waitForFunction(() => [...document.images].every((img) => img.complete && img.naturalWidth > 0));
    await page.screenshot({ path: join(output, 'sheet.png'), fullPage: true });
    console.log(`sheet: ${join(output, 'sheet.png')}`);
  } else {
    // Asset jobs live in their own file so the page copy and the images stay in step.
    const { GILLA_PAGE_IMAGES } = await import('./gilla-assets.mjs');
    const images = await renderAll(GILLA_PAGE_IMAGES);
    console.log(`wrote ${images.length} images to ${output}`);
  }
} finally {
  await browser.close();
}

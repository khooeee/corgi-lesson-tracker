import { mkdir, writeFile } from 'node:fs/promises';
import { join } from 'node:path';
import { chromium } from 'playwright';
import { build } from 'vite';
import { demoWeek } from './demoWeek.ts';
import { postcard } from './postcard.ts';

const output = 'out/demo-x';
const width = 1296;
const origin = 'https://demo.invalid';

// Serve just the built renderer to Playwright, without starting Electron or a web server.
const bundle = await build({ configFile: 'vite.renderer.config.ts', logLevel: 'warn', build: { write: false } });
if (!('output' in bundle)) throw new Error('Expected a single renderer build.');
const assets = new Map(bundle.output.map(item => [`/${item.fileName}`, item.type === 'chunk' ? item.code : item.source]));
const types: Record<string, string> = {
  html: 'text/html', js: 'text/javascript', css: 'text/css', svg: 'image/svg+xml',
  webp: 'image/webp', png: 'image/png', woff2: 'font/woff2',
};
const browser = await chromium.launch();

async function capture(colorScheme: 'light' | 'dark') {
  const week = demoWeek(colorScheme === 'light' ? 'Thursday' : 'Friday');
  const page = await browser.newPage({ viewport: { width, height: 900 }, deviceScaleFactor: 2, colorScheme, locale: 'en-US' });
  await page.route('**/*', route => {
    const url = new URL(route.request().url());
    const asset = assets.get(url.pathname);
    if (url.origin !== origin || asset === undefined) return route.abort();
    return route.fulfill({ body: Buffer.from(asset), contentType: types[url.pathname.split('.').at(-1)!] });
  });
  await page.addInitScript(data => {
    Object.defineProperty(window, 'tracker', { value: { getWeek: async () => data } });
  }, week);
  await page.goto(`${origin}/index.html`);
  await page.locator('.revision-choice').first().waitFor({ timeout: 5000 });
  await page.evaluate(() => document.fonts.ready);
  const height = await page.locator('.week').evaluate(el => Math.ceil(el.getBoundingClientRect().height));
  await page.setViewportSize({ width, height });
  await page.evaluate(async () => {
    // Freeze the sleeping corgi's z's mid-animation so every run catches the same pose.
    for (const animation of document.getAnimations()) {
      animation.pause();
      animation.currentTime = 500;
    }
    await Promise.all([...document.images].map(image => image.decode()));
    await document.fonts.ready;
  });
  const header = await page.locator('.week-header').boundingBox();
  if (!header) throw new Error('The corgi’s walk is not visible.');
  const png = await page.screenshot();
  await page.close();
  return { png, width, height, header };
}

try {
  const day = await capture('light');
  const night = await capture('dark');
  const card = await postcard(browser, day, night);
  await mkdir(output, { recursive: true });
  for (const [name, png] of Object.entries({ day: day.png, night: night.png, 'corgi-lesson-tracker': card })) {
    const path = join(output, `${name}.png`);
    await writeFile(path, png);
    console.log(path);
  }
} finally {
  await browser.close();
}

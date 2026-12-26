import { readFile } from 'node:fs/promises';
import type { Browser } from 'playwright';

interface Screenshot {
  png: Buffer;
  width: number;
  height: number;
  header: { width: number; height: number };
}

function dataUrl(type: string, bytes: Buffer) {
  return `data:${type};base64,${bytes.toString('base64')}`;
}

/** Pair the daytime timetable (without the side panel) with just the completed walk at night. */
export async function postcard(browser: Browser, day: Screenshot, night: Screenshot): Promise<Buffer> {
  const icon = dataUrl('image/png', await readFile('assets/icon.png'));
  const paper = dataUrl('image/svg+xml', await readFile('src/renderer/storybook/art/paper.svg'));
  const font = new URL(import.meta.resolve('@fontsource-variable/fredoka/files/fredoka-latin-wght-normal.woff2'));
  const fredoka = dataUrl('font/woff2', await readFile(font));
  const width = Math.round(day.header.width) + 64;
  const page = await browser.newPage({ deviceScaleFactor: 2, viewport: { width, height: day.height } });
  await page.setContent(`<!doctype html>
    <style>
      @font-face { font-family: Fredoka; src: url('${fredoka}'); font-weight: 300 700; }
      * { box-sizing: border-box; }
      body {
        margin: 0; font-family: Fredoka; color: #49240f; padding: 0 32px 32px;
        background: url('${paper}'), linear-gradient(174deg, #fff2cf 0%, #ffda9b 65%, #e59c5c 74%, #714b44 83%, #15254c 88%, #07162e 100%);
      }
      header { display: flex; align-items: center; justify-content: center; gap: 14px; height: 110px; padding-bottom: 4px; }
      header img { width: 75px; height: 75px; filter: drop-shadow(0 2px 1.5px #9e48093a); }
      h1 { margin: 0; font-size: 48px; font-weight: 600; letter-spacing: -.02em; line-height: 1.1; }
      .day, .night {
        background: url('${dataUrl('image/png', day.png)}') 0 0/${day.width}px auto no-repeat;
        height: ${day.height}px; border-radius: 22px;
        box-shadow: 0 12px 35px #52290e25, 0 3px 5px #43200726, 0 0 0 1.5px #a25b2433;
      }
      .night {
        background-image: url('${dataUrl('image/png', night.png)}');
        height: ${Math.round(night.header.height)}px; margin-top: 26px;
        box-shadow: 0 8px 30px #020f22a6, 0 0 0 1.5px #fff4d368;
      }
    </style>
    <header><img src="${icon}"><h1>Corgi Lesson Tracker</h1></header>
    <div class="day"></div>
    <div class="night"></div>`);
  await page.evaluate(() => document.fonts.ready);
  return page.screenshot({ fullPage: true });
}

import { chromium } from 'playwright';

const sites = [
  ['hotel.jpg', 'https://hotelroyalfort.in'],
  ['studio.jpg', 'https://www.studioenvelope.com'],
  ['mindpower.png', 'https://mindpowersolutions.in'],
  ['intuition.png', 'https://intuition-pied.vercel.app'],
  ['golchha.png', 'https://golchhashree.vercel.app'],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
for (const [file, url] of sites) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(1500);
    const type = file.endsWith('.jpg') ? 'jpeg' : 'png';
    await page.screenshot({ path: `assets/${file}`, type, ...(type === 'jpeg' ? { quality: 82 } : {}) });
    console.log('ok', file);
  } catch (e) {
    console.error('skipped', file, e.message); // keep the previous image if a site is down
  }
}
await browser.close();

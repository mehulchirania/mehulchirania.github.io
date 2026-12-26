import { chromium } from 'playwright';

const sites = [
  ['grjewellers.jpg', 'https://grjewellers.in', 22000], // the hero necklace drops in and swings before it settles
  ['hotel.jpg', 'https://hotelroyalfort.in'],
  ['studio.jpg', 'https://www.studioenvelope.com'],
  ['mindpower.png', 'https://mindpowersolutions.in'],
  ['shubham.jpg', 'https://shubhamshyam.in'],
  ['golchha.png', 'https://golchhashree.com'],
  ['sve.jpg', 'https://svecastings.com'],
];

const browser = await chromium.launch();
const page = await browser.newPage({ viewport: { width: 1280, height: 800 } });
for (const [file, url, wait = 1500] of sites) {
  try {
    await page.goto(url, { waitUntil: 'networkidle', timeout: 45000 });
    await page.waitForTimeout(wait);
    // close cookie banners (always the refusing button) and hide the scrollbar
    const no = page.getByRole('button', { name: /^(decline|reject)( all)?$/i }).first();
    if (await no.isVisible()) await no.click();
    await page.addStyleTag({ content: '::-webkit-scrollbar{display:none}html{scrollbar-width:none}' });
    await page.waitForTimeout(800);
    const type = file.endsWith('.jpg') ? 'jpeg' : 'png';
    await page.screenshot({ path: `assets/${file}`, type, ...(type === 'jpeg' ? { quality: 82 } : {}) });
    console.log('ok', file);
  } catch (e) {
    console.error('skipped', file, e.message); // keep the previous image if a site is down
  }
}
await browser.close();

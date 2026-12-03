import puppeteer from 'puppeteer-core';

const targets = [
  ['Chrome', 'C:/Program Files/Google/Chrome/Application/chrome.exe'],
  ['Edge', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe']
];

const widths = [320, 375, 390, 412, 768, 1024, 1440, 1920];
const url = 'http://localhost:3000/';

for (const [name, executablePath] of targets) {
  const browser = await puppeteer.launch({
    executablePath,
    headless: true,
    args: ['--no-sandbox', '--disable-gpu']
  });

  const page = await browser.newPage();
  await page.goto(url, { waitUntil: 'networkidle0' });

  for (const width of widths) {
    await page.setViewport({ width, height: 900, deviceScaleFactor: 1 });
    await new Promise((resolve) => setTimeout(resolve, 100));

    const metrics = await page.evaluate(() => ({
      innerWidth: window.innerWidth,
      scrollWidth: document.documentElement.scrollWidth,
      overflow: document.documentElement.scrollWidth > window.innerWidth + 1
    }));

    console.log(name, width, JSON.stringify(metrics));
  }

  await page.setViewport({ width: 390, height: 900, deviceScaleFactor: 1 });
  await page.click('[data-menu-toggle]');
  const menuOpen = await page.evaluate(() => !document.querySelector('[data-mobile-menu]').hidden);
  await page.keyboard.press('Escape');
  const menuClosed = await page.evaluate(() => document.querySelector('[data-mobile-menu]').hidden);
  console.log(name, 'mobile-menu', { menuOpen, menuClosed });

  await page.goto('http://localhost:3000/404.html', { waitUntil: 'networkidle0' });
  await page.setViewport({ width: 320, height: 900, deviceScaleFactor: 1 });
  const notFound = await page.evaluate(() => ({
    scrollWidth: document.documentElement.scrollWidth,
    innerWidth: window.innerWidth
  }));
  console.log(name, '404-320', JSON.stringify(notFound));

  await browser.close();
}

const puppeteer = require('puppeteer-core');

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox']
  });
  const page = await browser.newPage();
  page.on('console', msg => console.log('Console:', msg.type(), msg.text()));
  page.on('pageerror', err => console.log('PageError:', err.message));
  
  await page.goto('http://localhost:3000/search', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  
  const content = await page.evaluate(() => {
    return {
      bodyText: document.body.innerText,
      hasLeaflet: !!document.querySelector('.leaflet-container'),
      mapElements: Array.from(document.querySelectorAll('*')).filter(el => el.className && typeof el.className === 'string' && el.className.includes('map')).map(el => el.className)
    };
  });
  console.log('Search page inspection:', JSON.stringify(content, null, 2));
  await browser.close();
})();


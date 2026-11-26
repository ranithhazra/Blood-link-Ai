const puppeteer = require('./backend/node_modules/puppeteer-core');
const fs = require('fs');
const path = require('path');

const outDir = path.resolve('./BloodLink_AI_Project_Report/screenshots');
fs.mkdirSync(outDir, { recursive: true });

(async () => {
  const browser = await puppeteer.launch({
    executablePath: 'C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe',
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox']
  });

  const page = await browser.newPage();
  await page.setViewport({ width: 1366, height: 768 });

  // 1. Landing Page
  console.log('Capturing Landing Page...');
  await page.goto('http://localhost:3000/', { waitUntil: 'networkidle2' });
  await page.screenshot({ path: path.join(outDir, '01_landing_page.png') });

  // 2. Search Blood & Map
  console.log('Capturing Search Blood & Map...');
  await page.goto('http://localhost:3000/search-blood', { waitUntil: 'networkidle2' });
  try {
    await page.waitForSelector('.leaflet-container', { timeout: 10000 });
  } catch (e) {
    console.warn('Map selector timeout, continuing...');
  }
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outDir, '02_search_blood_map.png') });

  // 3. Login Page
  console.log('Capturing Login Page...');
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.screenshot({ path: path.join(outDir, '03_login_page.png') });

  // 4. Donor Dashboard
  console.log('Logging in as Donor...');
  await page.type('input[type="email"]', 'donor.demo@bloodlink.org');
  await page.type('input[type="password"]', 'Password123!');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));
  await page.screenshot({ path: path.join(outDir, '04_donor_dashboard.png') });

  // 5. Hospital Dashboard
  console.log('Logging in as Hospital...');
  await page.evaluate(() => localStorage.clear());
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('input[type="email"]', 'hospital.demo@bloodlink.org');
  await page.type('input[type="password"]', 'Password123!');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));
  await page.screenshot({ path: path.join(outDir, '05_hospital_dashboard.png') });

  // 6. Blood Bank Inventory
  console.log('Logging in as Blood Bank...');
  await page.evaluate(() => localStorage.clear());
  await page.goto('http://localhost:3000/login', { waitUntil: 'networkidle2' });
  await page.type('input[type="email"]', 'bloodbank.demo@bloodlink.org');
  await page.type('input[type="password"]', 'Password123!');
  await page.click('button[type="submit"]');
  await new Promise(r => setTimeout(r, 3000));
  await page.goto('http://localhost:3000/bloodbank/inventory', { waitUntil: 'networkidle2' });
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(outDir, '06_bloodbank_inventory.png') });

  await browser.close();
  console.log('All real application screenshots successfully captured!');
})();

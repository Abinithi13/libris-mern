const puppeteer = require('puppeteer');

(async () => {
  try {
    const browser = await puppeteer.launch({ headless: 'new', args: ['--no-sandbox'] });
    const page = await browser.newPage();
    
    await page.goto('http://localhost:3000/login');
    
    await page.waitForSelector('input[type="email"]');
    await page.type('input[type="email"]', 'admin@libris.com');
    await page.type('input[type="password"]', 'adminpassword');
    await Promise.all([
      page.waitForNavigation(),
      page.click('button[type="submit"]'),
    ]);
    
    await page.goto('http://localhost:3000/admin/books');
    await page.waitForSelector('.icon-btn.edit');
    
    page.on('console', msg => console.log('PAGE LOG:', msg.text()));
    page.on('requestfailed', request => console.log('REQ FAILED:', request.url(), request.failure().errorText));
    page.on('response', async response => {
      if (!response.ok() && response.url().includes('/api/')) {
        console.log('API ERROR:', response.status(), response.url());
      }
    });

    console.log('Clicking edit...');
    await page.click('.icon-btn.edit');
    
    await page.waitForSelector('.admin-modal');
    console.log('Modal opened. Submitting form...');
    
    await page.click('button[type="submit"].solid-success-btn');
    
    await new Promise(r => setTimeout(r, 2000));
    console.log('Done edit test');
    
    console.log('Now testing ADD...');
    await page.click('.add-btn');
    await page.waitForSelector('.admin-modal h2');
    
    await page.type('input[value=""]', 'Test');
    await page.click('button[type="submit"].solid-success-btn');
    await new Promise(r => setTimeout(r, 2000));
    
    await browser.close();
  } catch (err) {
    console.error('PUPPETEER ERROR:', err);
  }
})();

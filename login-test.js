
const puppeteer = require('puppeteer');

async function testLogin() {
  try {
    console.log('Launching browser...');
    const browser = await puppeteer.launch({ 
      headless: true,
      args: ['--no-sandbox'] // Required for some environments
    });
    
    const page = await browser.newPage();
    
    console.log('Navigating to login page...');
    await page.goto('http://localhost:3000/login');
    
    console.log('Waiting for login form to load...');
    await page.waitForSelector('form');
    
    // Debug: Check if form elements exist
    const emailInput = await page.$('#email');
    const passwordInput = await page.$('#password');
    const submitButton = await page.$('button[type="submit"]');
    
    console.log('Email input found:', !!emailInput);
    console.log('Password input found:', !!passwordInput);
    console.log('Submit button found:', !!submitButton);
    
    console.log('Filling in login form...');
    await page.type('#email', 'admin@paroisse.fr');
    await page.type('#password', 'admin@paroisse.fr');
    
    console.log('Submitting login form...');
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'networkidle0' }),
      page.click('button[type="submit"]')
    ]);
    
    console.log('Navigation completed. Current URL:', page.url());
    
    if (page.url().includes('dashboard')) {
      console.log('✅ Login successful!');
      
      // Take screenshot of dashboard
      await page.screenshot({ path: 'dashboard-success.png' });
      console.log('Dashboard screenshot saved as dashboard-success.png');
      
      // Get page content to verify login
      const content = await page.content();
      if (content.includes('Tableau de bord')) {
        console.log('✅ Dashboard page content verified');
      }
    } else {
      console.log('❌ Login failed! Redirected to:', page.url());
      
      // Take screenshot of current page
      await page.screenshot({ path: 'login-failure.png' });
      console.log('Failure screenshot saved as login-failure.png');
      
      // Check for error messages on page
      const errorText = await page.evaluate(() => {
        const errorElements = document.querySelectorAll('.text-red-500, [role="alert"], [aria-label*="error"]');
        return Array.from(errorElements).map(el => el.textContent.trim());
      });
      
      if (errorText.length > 0) {
        console.log('❌ Error messages found:', errorText);
      }
    }
    
    await browser.close();
  } catch (error) {
    console.error('❌ Error during login test:', error);
  }
}

testLogin();

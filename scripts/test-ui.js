import { chromium } from 'playwright';

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();

  try {
    console.log("Test 1: Admin login with correct credentials");
    await page.goto('http://localhost:5173/login');
    await page.click('text=Administrator');
    await page.fill('[data-testid="input-identifier"]', 'admin@sciencesmart.com');
    await page.fill('[data-testid="input-password"]', 'Admin@1234');
    await page.click('[data-testid="button-login"]');
    await page.waitForURL('http://localhost:5173/admin/dashboard');
    console.log("PASS Test 1");

    await page.click('[data-testid="button-user-menu"]');
    await page.click('[data-testid="dropdown-logout"]');
    await page.waitForURL('http://localhost:5173/login');

    console.log("Test 2: Student login with admin credentials shows role mismatch");
    await page.goto('http://localhost:5173/login');
    await page.click('text=Student');
    await page.fill('[data-testid="input-identifier"]', 'admin@sciencesmart.com');
    await page.fill('[data-testid="input-password"]', 'Admin@1234');
    await page.click('[data-testid="button-login"]');
    await page.waitForSelector('text=These credentials do not match the selected role');
    console.log("PASS Test 2");

    console.log("Test 3: Wrong password shows English error");
    await page.fill('[data-testid="input-password"]', 'wrong');
    await page.click('[data-testid="button-login"]');
    await page.waitForSelector('text=Email or password is incorrect');
    console.log("PASS Test 3");

    console.log("Test 4: Continue as guest");
    await page.click('text=Continue as guest');
    await page.waitForURL('http://localhost:5173/dashboard');
    await page.waitForSelector('text=Science Smart Portal');
    console.log("PASS Test 4");

    console.log("Test 5: /student/dashboard redirects to /login");
    await page.goto('http://localhost:5173/student/dashboard');
    await page.waitForURL('http://localhost:5173/login');
    console.log("PASS Test 5");
  } catch (error) {
    console.error("FAIL:", error);
    process.exitCode = 1;
  } finally {
    await browser.close();
  }
})();

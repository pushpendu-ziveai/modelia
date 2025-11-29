import { test, expect } from '@playwright/test';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

test.describe('AI Studio E2E Flow', () => {
  const testEmail = `test-${Date.now()}@example.com`;
  const testPassword = 'testPassword123';

  test('complete user flow: signup → login → upload → generate → view history → restore', async ({
    page,
  }) => {
    // Step 1: Navigate to signup
    await page.goto('/signup');
    await expect(page).toHaveURL('/signup');

    // Step 2: Sign up
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.fill('input[name="confirm-password"]', testPassword);
    await page.click('button[type="submit"]');

    // Should redirect to studio after signup
    await expect(page).toHaveURL('/studio', { timeout: 10000 });
    await expect(page.locator('h1')).toContainText('AI Studio');

    // Step 3: Logout
    await page.click('button:has-text("Logout")');
    await expect(page).toHaveURL('/login');

    // Step 4: Login
    await page.fill('input[name="email"]', testEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/studio', { timeout: 10000 });

    // Step 5: Upload image
    const testImagePath = path.join(__dirname, 'fixtures', 'test-image.png');
    const fileInput = page.locator('input[type="file"]');
    await fileInput.setInputFiles(testImagePath);

    // Verify preview appears
    await expect(page.locator('img[alt="Preview"]')).toBeVisible({ timeout: 5000 });

    // Step 6: Fill prompt and select style
    await page.fill('textarea[name="prompt"]', 'A modern fashion outfit with elegant design');
    await page.selectOption('select[name="style"]', 'realistic');

    // Step 7: Generate (with retry logic for model overload)
    let generationSuccess = false;
    let attempts = 0;
    const maxAttempts = 5; // Allow more attempts for E2E test

    while (!generationSuccess && attempts < maxAttempts) {
      attempts++;
      await page.click('button[type="submit"]:has-text("Generate")');

      // Wait for either success or error
      await page.waitForTimeout(3000);

      // Check if success message appears
      const successMessage = page.locator('text=/generation completed successfully/i');
      const errorMessage = page.locator('text=/model overloaded/i');

      if (await successMessage.isVisible()) {
        generationSuccess = true;
        await expect(successMessage).toBeVisible();
      } else if (await errorMessage.isVisible()) {
        // Model overloaded, retry
        console.log(`Attempt ${attempts}: Model overloaded, retrying...`);
        await page.waitForTimeout(2000);
      } else {
        // Check for other errors
        const anyError = page.locator('[role="alert"]');
        if (await anyError.isVisible()) {
          const errorText = await anyError.textContent();
          console.log(`Attempt ${attempts}: Error - ${errorText}`);
        }
      }
    }

    // Ensure generation succeeded
    expect(generationSuccess).toBe(true);

    // Step 8: Verify generation appears in history
    await page.waitForTimeout(1000);
    const historySection = page.locator('text=/recent generations/i');
    await expect(historySection).toBeVisible();

    // Check that the generation prompt appears in history
    const historyItem = page.locator('text=/modern fashion outfit/i').first();
    await expect(historyItem).toBeVisible({ timeout: 5000 });

    // Step 9: Restore generation from history
    const restoreButton = page.locator('button:has-text("Restore")').first();
    await restoreButton.click();

    // Verify prompt and style are restored
    const promptField = page.locator('textarea[name="prompt"]');
    await expect(promptField).toHaveValue(/modern fashion outfit/i);
    const styleField = page.locator('select[name="style"]');
    await expect(styleField).toHaveValue('realistic');
  });

  test('handles abort functionality', async ({ page }) => {
    // Login first
    await page.goto('/login');
    const uniqueEmail = `abort-test-${Date.now()}@example.com`;
    
    // Quick signup
    await page.goto('/signup');
    await page.fill('input[name="email"]', uniqueEmail);
    await page.fill('input[name="password"]', testPassword);
    await page.fill('input[name="confirm-password"]', testPassword);
    await page.click('button[type="submit"]');
    await expect(page).toHaveURL('/studio', { timeout: 10000 });

    // Upload and start generation
    const testImagePath = path.join(__dirname, 'fixtures', 'test-image.png');
    await page.locator('input[type="file"]').setInputFiles(testImagePath);
    await page.fill('textarea[name="prompt"]', 'Test abort functionality');
    await page.click('button[type="submit"]:has-text("Generate")');

    // Wait for generating state
    await expect(page.locator('button:has-text("Generating")')).toBeVisible({ timeout: 2000 });

    // Click abort
    const abortButton = page.locator('button:has-text("Abort")');
    if (await abortButton.isVisible()) {
      await abortButton.click();
      
      // Verify generation stopped
      await expect(page.locator('button:has-text("Generate")')).toBeVisible({ timeout: 3000 });
      await expect(page.locator('button:has-text("Generating")')).not.toBeVisible();
    }
  });
});

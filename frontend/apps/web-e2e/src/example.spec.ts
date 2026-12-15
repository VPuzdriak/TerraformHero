import { test, expect } from '@playwright/test';

test('home page loads with the app title', async ({ page }) => {
  await page.goto('/');

  await expect(page.locator('h1')).toHaveText('Terraform Hero');
  await expect(page).toHaveTitle('Terraform Hero');
});

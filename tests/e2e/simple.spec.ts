import { test, expect } from '@playwright/test';

test.describe('基本動作確認', () => {
  test('トップページにアクセスできる', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/退職者アンケート/);
  });
});
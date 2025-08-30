import { test, expect } from '@playwright/test';

test.describe('デバッグテスト', () => {
  test('登録ページの要素を確認', async ({ page }) => {
    await page.goto('/register');
    
    // ページのHTMLをログに出力
    const html = await page.content();
    console.log('=== Register Page HTML ===');
    console.log(html);
    
    // フォーム要素の存在確認
    const emailInput = await page.locator('input[type="email"]').first();
    console.log('Email input exists:', await emailInput.isVisible());
    
    const passwordInput = await page.locator('input[type="password"]').first();
    console.log('Password input exists:', await passwordInput.isVisible());
  });
});
import { test, expect } from '@playwright/test';

test.describe('登録デバッグ', () => {
  test('登録フォームの送信を確認', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    
    // ネットワークリクエストを監視
    page.on('request', request => {
      if (request.method() === 'POST') {
        console.log('POST request:', request.url());
        console.log('POST data:', request.postData());
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('/register') && response.request().method() === 'POST') {
        console.log('Response status:', response.status());
        console.log('Response URL:', response.url());
      }
    });
    
    // フォームに入力
    await page.fill('input[type="email"]', 'debug@example.com');
    await page.fill('input[type="password"]', 'password123');
    await page.locator('input[id="password_confirmation"]').fill('password123');
    await page.fill('input[id="first_name"]', 'デバッグ');
    await page.fill('input[id="last_name"]', 'テスト');
    
    // 送信ボタンをクリック
    console.log('Submitting form...');
    await page.click('button[type="submit"]');
    
    // 少し待つ
    await page.waitForTimeout(3000);
    
    // 現在のURLを確認
    console.log('Current URL after submit:', page.url());
    
    // エラーメッセージの有無を確認
    const errors = await page.locator('.text-red-600').count();
    console.log('Error messages found:', errors);
    
    if (errors > 0) {
      const errorTexts = await page.locator('.text-red-600').allTextContents();
      console.log('Error texts:', errorTexts);
    }
  });
});
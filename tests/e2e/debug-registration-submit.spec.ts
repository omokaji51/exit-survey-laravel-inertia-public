import { test, expect } from '@playwright/test';

test('Debug registration submit', async ({ page }) => {
  // 登録ページに移動
  await page.goto('/register');
  await page.waitForTimeout(2000);
  
  const email = `test${Date.now()}@example.com`;
  
  // フォームに入力
  await page.fill('#email', email);
  await page.fill('#password', 'password123');
  await page.fill('#password_confirmation', 'password123');
  await page.fill('#first_name', 'テスト');
  await page.fill('#last_name', '太郎');
  
  // スクリーンショット（送信前）
  await page.screenshot({ path: 'test-results/before-submit.png' });
  
  // ネットワークリクエストを監視
  const responsePromise = page.waitForResponse(response => 
    response.url().includes('/register') && 
    response.request().method() === 'POST'
  );
  
  // 送信
  await page.click('button[type="submit"]');
  
  // レスポンスを待つ
  try {
    const response = await responsePromise;
    console.log('Response status:', response.status());
    console.log('Response URL:', response.url());
    
    const responseBody = await response.text();
    console.log('Response body preview:', responseBody.substring(0, 200));
  } catch (e) {
    console.log('No response received');
  }
  
  // 少し待つ
  await page.waitForTimeout(3000);
  
  // スクリーンショット（送信後）
  await page.screenshot({ path: 'test-results/after-submit.png' });
  
  // 現在のURL
  console.log('Current URL:', page.url());
  
  // エラーメッセージを探す
  const bodyText = await page.locator('body').textContent();
  console.log('Page contains "error":', bodyText?.toLowerCase().includes('error'));
  console.log('Page contains "必須":', bodyText?.includes('必須'));
  
  // フォームの値を確認
  const emailValue = await page.locator('#email').inputValue();
  console.log('Email field value after submit:', emailValue);
});
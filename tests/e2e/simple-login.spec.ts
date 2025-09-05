import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test('シンプルなログインテスト', async ({ page }) => {
  // ログインページを開く
  await page.goto('/login');
  
  // 十分な待機時間
  console.log('Waiting for page to fully load...');
  await page.waitForTimeout(5000);
  
  // 要素の存在確認
  const emailInput = await page.locator('#email').count();
  const passwordInput = await page.locator('#password').count();
  const submitButton = await page.locator('button[type="submit"]').count();
  
  console.log('Email input found:', emailInput);
  console.log('Password input found:', passwordInput);
  console.log('Submit button found:', submitButton);
  
  // 要素が見つかった場合のみログインを試行
  if (emailInput > 0 && passwordInput > 0) {
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', 'admin123456');
    await page.click('button[type="submit"]');
    
    await page.waitForTimeout(3000);
    
    const url = page.url();
    console.log('After login URL:', url);
    expect(url).toContain('/home');
  } else {
    // スクリーンショットを保存して失敗
    await page.screenshot({ path: 'test-results/simple-login-failed.png' });
    throw new Error('Login form elements not found');
  }
});
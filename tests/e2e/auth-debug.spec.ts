import { test, expect } from '@playwright/test';

test.use({
  extraHTTPHeaders: {
    'X-Testing': 'true',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
  }
});

test('デバッグ: 新規登録フォーム送信', async ({ page }) => {
  // レスポンスをログ
  page.on('response', response => {
    if (response.url().includes('/register')) {
      console.log('Response status:', response.status());
      console.log('Response URL:', response.url());
    }
  });

  await page.goto('/register');
  await page.waitForLoadState('networkidle');
  
  // CSRFトークンの確認
  const csrfToken = await page.evaluate(() => {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : null;
  });
  console.log('CSRF Token:', csrfToken);

  // フォームに入力
  await page.fill('[data-testid="email-input"]', 'debug@example.com');
  await page.fill('[data-testid="password-input"]', 'password123');
  await page.fill('[data-testid="password-confirmation-input"]', 'password123');
  await page.fill('[data-testid="first-name-input"]', 'デバッグ');
  await page.fill('[data-testid="last-name-input"]', 'テスト');

  // 送信前にスクリーンショット
  await page.screenshot({ path: 'before-submit.png' });

  // 送信ボタンをクリック
  await page.click('[data-testid="register-submit"]');
  
  // 少し待つ
  await page.waitForTimeout(2000);
  
  // 送信後のスクリーンショット
  await page.screenshot({ path: 'after-submit.png' });
  
  // 現在のURLを確認
  console.log('Current URL:', page.url());
  
  // エラーメッセージを確認
  const pageContent = await page.content();
  if (pageContent.includes('419')) {
    console.log('419 エラーが発生しています');
    
    // Inertiaのエラーを確認
    const inertiaErrors = await page.evaluate(() => {
      const scripts = Array.from(document.querySelectorAll('script'));
      const inertiaScript = scripts.find(script => script.textContent?.includes('Inertia'));
      return inertiaScript?.textContent;
    });
    console.log('Inertia script:', inertiaErrors);
  }
});
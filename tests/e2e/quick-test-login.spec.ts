import { test, expect } from '@playwright/test';

test('Test user login', async ({ page }) => {
  // ログインページに移動
  await page.goto('http://localhost:8080/login');
  
  // ページが読み込まれるのを待つ
  await page.waitForLoadState('networkidle');
  
  // タイトルを確認
  await expect(page).toHaveTitle(/ログイン/);
  
  // ログインフォームが表示されることを確認
  await expect(page.locator('#email')).toBeVisible();
  await expect(page.locator('#password')).toBeVisible();
  
  // テストユーザーでログイン
  await page.fill('#email', 'quicktest@example.com');
  await page.fill('#password', 'test1234');
  
  // スクリーンショットを撮る（デバッグ用）
  await page.screenshot({ path: 'test-results/login-before-submit.png' });
  
  // ログインボタンをクリック
  await page.click('button[type="submit"]');
  
  // レスポンスを待つ
  await page.waitForTimeout(3000);
  
  // スクリーンショットを撮る（デバッグ用）
  await page.screenshot({ path: 'test-results/login-after-submit.png' });
  
  // 現在のURLをログ出力
  console.log('Current URL:', page.url());
  
  // エラーメッセージがあれば表示
  const errors = await page.locator('.text-red-500').allTextContents();
  if (errors.length > 0) {
    console.log('Errors found:', errors);
  }
  
  // ホームページへの遷移を確認（タイムアウトを長くする）
  await expect(page).toHaveURL('http://localhost:8080/home', { timeout: 10000 });
});
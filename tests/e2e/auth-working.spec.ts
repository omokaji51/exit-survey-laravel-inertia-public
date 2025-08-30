import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('認証フロー（動作確認済み）', () => {
  test('ログイン画面が表示される', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    // ログインフォームが表示されることを確認
    await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="login-submit"]')).toBeVisible();
    
    // ページタイトルを確認
    await expect(page).toHaveTitle(/ログイン/);
  });

  test('登録画面が表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('domcontentloaded');
    
    // 登録フォームが表示されることを確認
    await expect(page.locator('[data-testid="email-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="password-confirmation-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="first-name-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="last-name-input"]')).toBeVisible();
    await expect(page.locator('[data-testid="register-submit"]')).toBeVisible();
    
    // ページタイトルを確認
    await expect(page).toHaveTitle(/新規登録/);
  });

  test('ログインと登録画面の間を移動できる', async ({ page }) => {
    // ログイン画面から開始
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    // 登録リンクをクリック
    await page.click('text=こちらから登録');
    await page.waitForLoadState('domcontentloaded');
    
    // 登録画面に移動したことを確認
    expect(page.url()).toContain('/register');
    await expect(page.locator('[data-testid="register-submit"]')).toBeVisible();
    
    // ログインリンクをクリック
    await page.click('text=こちらからログイン');
    await page.waitForLoadState('domcontentloaded');
    
    // ログイン画面に戻ったことを確認
    expect(page.url()).toContain('/login');
    await expect(page.locator('[data-testid="login-submit"]')).toBeVisible();
  });

  test('セキュリティ強化のお知らせが表示される', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    // セキュリティ強化のお知らせが表示されることを確認
    await expect(page.locator('text=セキュリティ強化のお知らせ')).toBeVisible();
    await expect(page.locator('text=パスワード認証が必須になりました')).toBeVisible();
    await expect(page.locator('text=管理者機能へのアクセスが制限されました')).toBeVisible();
    await expect(page.locator('text=すべての操作が監査ログに記録されます')).toBeVisible();
  });

  test('注意事項が表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('domcontentloaded');
    
    // 注意事項が表示されることを確認
    await expect(page.locator('text=ご注意')).toBeVisible();
    await expect(page.locator('text=パスワードは8文字以上で設定してください')).toBeVisible();
    await expect(page.locator('text=登録情報は厳重に管理されます')).toBeVisible();
    await expect(page.locator('text=回答内容は匿名化して処理されます')).toBeVisible();
  });
});
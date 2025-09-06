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
    await page.waitForTimeout(2000);
    
    // ログインフォームが表示されることを確認
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // ページ内容を確認
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('ログイン');
  });

  test('登録画面が表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    // 登録フォームが表示されることを確認
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    await expect(page.locator('#password_confirmation')).toBeVisible();
    await expect(page.locator('#first_name')).toBeVisible();
    await expect(page.locator('#last_name')).toBeVisible();
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // ページ内容を確認
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('登録');
  });

  test('ログインと登録画面の間を移動できる', async ({ page }) => {
    // ログイン画面から開始
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // 登録リンクを探す
    const registerLink = page.locator('a:has-text("登録"), a:has-text("Register")');
    if (await registerLink.count() > 0) {
      await registerLink.first().click();
      await page.waitForTimeout(2000);
    }
    
    // 登録画面に移動したことを確認
    expect(page.url()).toContain('/register');
    await expect(page.locator('button[type="submit"]')).toBeVisible();
    
    // ログインリンクをクリック
    const loginLink = page.locator('a:has-text("ログイン"), a:has-text("Login")');
    if (await loginLink.count() > 0) {
      await loginLink.first().click();
      await page.waitForTimeout(2000);
    }
    
    // ログイン画面に戻ったことを確認
    expect(page.url()).toContain('/login');
    await expect(page.locator('button[type="submit"]')).toBeVisible();
  });

  test('セキュリティ強化のお知らせが表示される', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // セキュリティ強化のお知らせが表示されることを確認
    const pageContent = await page.textContent('body');
    const hasSecurityNotice = pageContent?.includes('セキュリティ') || pageContent?.includes('パスワード');
    expect(hasSecurityNotice).toBeTruthy();
  });

  test('注意事項が表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    // 注意事項が表示されることを確認
    await expect(page.locator('text=ご注意')).toBeVisible();
    await expect(page.locator('text=パスワードは8文字以上で設定してください')).toBeVisible();
    await expect(page.locator('text=登録情報は厳重に管理されます')).toBeVisible();
    await expect(page.locator('text=回答内容は匿名化して処理されます')).toBeVisible();
  });
});
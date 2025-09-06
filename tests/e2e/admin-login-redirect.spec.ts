import { test, expect } from '@playwright/test';

test.describe('管理者ログインリダイレクト', () => {
  test('管理者は/loginから/adminへリダイレクトされる', async ({ page }) => {
    // ログインページへアクセス
    await page.goto('/login');
    
    // ログインフォームが表示されることを確認
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
    
    // 管理者アカウントでログイン
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // /adminへリダイレクトされることを確認
    await page.waitForURL('**/admin', { timeout: 10000 });
    expect(page.url()).toContain('/admin');
    
    // 管理画面の要素が表示されることを確認
    await expect(page.locator('h1, h2').filter({ hasText: /管理|Admin|ダッシュボード/i })).toBeVisible();
  });

  test('一般ユーザーは/loginから/homeへリダイレクトされる', async ({ page }) => {
    // 一般ユーザーを作成
    const userEmail = `user_${Date.now()}@example.com`;
    const userPassword = 'password123';
    
    // 登録ページでユーザー作成
    await page.goto('/register');
    await page.fill('#first_name', 'Test');
    await page.fill('#last_name', 'User');
    await page.fill('#email', userEmail);
    await page.fill('#password', userPassword);
    await page.fill('#password_confirmation', userPassword);
    await page.click('button[type="submit"]');
    
    // 一度ログアウト
    const logoutButton = page.locator('button:has-text("ログアウト"), a:has-text("ログアウト")');
    if (await logoutButton.count() > 0) {
      await logoutButton.first().click();
      await page.waitForURL('**/login', { timeout: 5000 });
    }
    
    // 再度ログイン
    await page.goto('/login');
    await page.fill('#email', userEmail);
    await page.fill('#password', userPassword);
    await page.click('button[type="submit"]');
    
    // /homeへリダイレクトされることを確認
    await page.waitForURL('**/home', { timeout: 10000 });
    expect(page.url()).toContain('/home');
    
    // ホーム画面の要素が表示されることを確認
    await expect(page.locator('[data-testid="title-header"]')).toBeVisible();
  });

  test('管理者は直接/homeにアクセスできる', async ({ page }) => {
    // 管理者としてログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // /adminへリダイレクトされるのを待つ
    await page.waitForURL('**/admin', { timeout: 10000 });
    
    // 手動で/homeへアクセス
    await page.goto('/home');
    
    // /homeページが表示されることを確認
    expect(page.url()).toContain('/home');
    await expect(page.locator('[data-testid="title-header"]')).toBeVisible();
    
    // 管理画面へのリンクが表示されることを確認
    await expect(page.locator('a:has-text("管理画面")')).toBeVisible();
  });

  test('一般ユーザーは/adminにアクセスできない', async ({ page }) => {
    // 一般ユーザーを作成
    const userEmail = `user_${Date.now()}@example.com`;
    const userPassword = 'password123';
    
    // 登録
    await page.goto('/register');
    await page.fill('#first_name', 'Test');
    await page.fill('#last_name', 'User');
    await page.fill('#email', userEmail);
    await page.fill('#password', userPassword);
    await page.fill('#password_confirmation', userPassword);
    await page.click('button[type="submit"]');
    
    // 登録後、ホームページへリダイレクトされることを確認
    await page.waitForURL('**/home', { timeout: 10000 });
    
    // /adminへアクセスを試みる
    await page.goto('/admin');
    
    // /homeへリダイレクトされることを確認（権限がないため）
    await page.waitForURL('**/home', { timeout: 10000 });
    expect(page.url()).toContain('/home');
    
    // ホーム画面の要素が表示されることを確認
    await expect(page.locator('[data-testid="title-header"]')).toBeVisible();
  });

  test('ログイン後のintended URLが機能する', async ({ page }) => {
    // 未ログイン状態で管理画面にアクセス
    await page.goto('/admin');
    
    // ログインページへリダイレクトされることを確認
    await page.waitForURL('**/login', { timeout: 5000 });
    
    // 管理者としてログイン
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // 元々アクセスしようとしていた/adminへリダイレクトされることを確認
    await page.waitForURL('**/admin', { timeout: 10000 });
    expect(page.url()).toContain('/admin');
  });
});
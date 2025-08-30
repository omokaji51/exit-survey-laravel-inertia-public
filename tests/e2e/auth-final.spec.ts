import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('認証フロー', () => {
  // セットアップヘルパー関数
  const createUniqueEmail = () => `test${Date.now()}@example.com`;
  
  test('新規ユーザー登録ができる', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('domcontentloaded');
    
    const email = createUniqueEmail();
    
    // フォームに入力
    await page.fill('[data-testid="email-input"]', email);
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.fill('[data-testid="password-confirmation-input"]', 'password123');
    await page.fill('[data-testid="first-name-input"]', 'テスト');
    await page.fill('[data-testid="last-name-input"]', '太郎');
    
    // 送信
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('[data-testid="register-submit"]')
    ]);
    
    // 結果を確認
    const url = page.url();
    expect(url).toMatch(/\/(home|login)/); // homeまたはloginにリダイレクト
    
    // homeにリダイレクトされた場合は成功
    if (url.includes('/home')) {
      await expect(page.locator('text=テスト')).toBeVisible({ timeout: 5000 });
    }
  });

  test('パスワード確認が一致しない場合エラーが表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('domcontentloaded');
    
    const email = createUniqueEmail();
    
    // フォームに入力（パスワード確認を異なる値に）
    await page.fill('[data-testid="email-input"]', email);
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.fill('[data-testid="password-confirmation-input"]', 'different_password');
    await page.fill('[data-testid="first-name-input"]', 'テスト');
    await page.fill('[data-testid="last-name-input"]', '花子');
    
    // 送信
    await page.click('[data-testid="register-submit"]');
    
    // エラーメッセージを待つ（少し待機）
    await page.waitForTimeout(1000);
    
    // エラーメッセージが表示されることを確認
    const hasError = await page.locator('.text-red-600').count() > 0;
    expect(hasError).toBeTruthy();
  });

  test('管理者でログインできる', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    // 管理者アカウントでログイン
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'admin123456');
    
    // 送信
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('[data-testid="login-submit"]')
    ]);
    
    // URLを確認
    const url = page.url();
    expect(url).toContain('/home');
    
    // 管理者ボタンが表示されることを確認
    await expect(page.locator('text=管理画面')).toBeVisible({ timeout: 5000 });
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    // 存在しないユーザーでログイン試行
    await page.fill('[data-testid="email-input"]', 'nonexistent@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    
    // 送信
    await page.click('[data-testid="login-submit"]');
    
    // エラーメッセージを待つ
    await page.waitForTimeout(1000);
    
    // エラーメッセージが表示されることを確認
    const errorElement = page.locator('.text-red-600');
    await expect(errorElement).toBeVisible({ timeout: 5000 });
    
    // ページがログイン画面のままであることを確認
    expect(page.url()).toContain('/login');
  });

  test('ログアウトができる', async ({ page }) => {
    // まず管理者でログイン
    await page.goto('/login');
    await page.waitForLoadState('domcontentloaded');
    
    await page.fill('[data-testid="email-input"]', 'admin@example.com');
    await page.fill('[data-testid="password-input"]', 'admin123456');
    
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('[data-testid="login-submit"]')
    ]);
    
    // ホーム画面でログアウトボタンをクリック
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('button:has-text("ログアウト")')
    ]);
    
    // トップページにリダイレクト
    expect(page.url()).toMatch(/\/$/);
    
    // 保護されたページにアクセスしようとするとログイン画面にリダイレクト
    await page.goto('/home');
    expect(page.url()).toContain('/login');
  });
});
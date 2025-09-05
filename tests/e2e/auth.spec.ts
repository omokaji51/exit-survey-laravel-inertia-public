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
  test.beforeEach(async ({ page }) => {
    // 各テスト間に遅延を追加
    await page.waitForTimeout(1000);
  });

  test('新規ユーザー登録ができる', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    // ユニークなメールアドレスを生成
    const timestamp = Date.now();
    const email = `test${timestamp}@example.com`;
    
    // フォームに入力
    await page.fill('#email', email);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', 'テスト');
    await page.fill('#last_name', '太郎');
    
    // 登録ボタンをクリック
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // URLを確認
    const url = page.url();
    expect(url.includes('/home') || url.includes('/login')).toBeTruthy();
  });

  test('パスワード確認が一致しない場合エラーが表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000);

    // フォームに入力（パスワード確認を異なる値に）
    const timestamp = Date.now();
    await page.fill('#email', `test2_${timestamp}@example.com`);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'different_password');
    await page.fill('#first_name', 'テスト');
    await page.fill('#last_name', '花子');

    // 登録ボタンをクリック
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1000);

    // エラーメッセージが表示されることを確認
    const errorText = await page.textContent('body');
    expect(errorText?.includes('一致') || errorText?.includes('確認')).toBeTruthy();
    expect(page.url()).toContain('/register'); // ページが遷移していないこと
  });

  test('登録済みユーザーでログインできる', async ({ page }) => {
    // まず、ユーザーを登録
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    const timestamp = Date.now();
    const email = `logintest${timestamp}@example.com`;
    
    await page.fill('#email', email);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', 'ログイン');
    await page.fill('#last_name', 'テスト');
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForTimeout(3000);
    
    // ログアウト
    const logoutButton = page.locator('button:has-text("ログアウト")');
    if (await logoutButton.count() > 0) {
      await logoutButton.click();
      await page.waitForTimeout(1000);
    }
    
    // ログイン画面に移動
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // ログイン情報を入力
    await page.fill('#email', email);
    await page.fill('#password', 'password123');
    
    // ログインボタンをクリック
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForTimeout(3000);
    
    // ホーム画面に遷移したことを確認
    expect(page.url()).toContain('/home');
    const pageContent = await page.textContent('body');
    expect(pageContent).toContain('ログイン');
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // 存在しないユーザーでログイン試行
    await page.fill('#email', 'nonexistent@example.com');
    await page.fill('#password', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // エラーメッセージが表示されることを確認
    await page.waitForTimeout(1000);
    const errorElement = page.locator('.text-red-600');
    await expect(errorElement).toBeVisible({ timeout: 5000 });
    expect(page.url()).toContain('/login'); // ページが遷移していないこと
  });

  test('ログアウトができる', async ({ page }) => {
    // まず、ユーザーを登録してログイン
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    const timestamp = Date.now();
    await page.fill('#email', `logouttest${timestamp}@example.com`);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', 'ログアウト');
    await page.fill('#last_name', 'テスト');
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForTimeout(3000);
    
    // ログアウトボタンをクリック
    await page.click('button:has-text("ログアウト")');
    await page.waitForTimeout(2000);
    
    // ログイン画面またはトップページにリダイレクト
    const currentUrl = page.url();
    expect(currentUrl.includes('/login') || currentUrl.endsWith('/')).toBeTruthy();
    
    // クッキーをクリアして保護されたページにアクセス
    await page.context().clearCookies();
    await page.goto('/home');
    await page.waitForTimeout(1000);
    expect(page.url()).toContain('/login');
  });
});
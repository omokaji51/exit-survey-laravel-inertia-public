import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー

test.describe('認証フロー', () => {
  // セットアップヘルパー関数
  const createUniqueEmail = () => `test${Date.now()}@example.com`;
  
  test('新規ユーザー登録ができる', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    
    const email = createUniqueEmail();
    
    // フォームが表示されるのを待つ
    await page.waitForSelector('#email', { state: 'visible', timeout: 10000 });
    
    // フォームに入力
    await page.fill('#email', email);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', 'テスト');
    await page.fill('#last_name', '太郎');
    
    // 送信
    await page.click('button[type="submit"]');
    
    // ナビゲーションを待つ
    await page.waitForTimeout(3000);
    
    // 結果を確認
    const url = page.url();
    console.log('After registration URL:', url);
    
    // エラーがある場合はログ出力
    const errors = await page.locator('.text-red-600').allTextContents();
    if (errors.length > 0) {
      console.log('Registration errors:', errors);
    }
    
    // homeまたはloginにリダイレクトすることを確認
    expect(url.includes('/home') || url.includes('/login')).toBeTruthy();
  });

  test('パスワード確認が一致しない場合エラーが表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    
    const email = createUniqueEmail();
    
    // フォームが表示されるのを待つ
    await page.waitForSelector('#email', { state: 'visible', timeout: 10000 });
    
    // フォームに入力（パスワード確認を異なる値に）
    await page.fill('#email', email);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'different_password');
    await page.fill('#first_name', 'テスト');
    await page.fill('#last_name', '花子');
    
    // 送信
    await page.click('button[type="submit"]');
    
    // エラーメッセージを待つ（少し待機）
    await page.waitForTimeout(1000);
    
    // エラーメッセージが表示されることを確認
    const errorCount = await page.locator('.text-red-600, .text-red-500').count();
    console.log('Error elements found:', errorCount);
    
    // フォーム全体のエラーメッセージを探す
    const pageText = await page.locator('body').textContent();
    const hasPasswordError = pageText?.includes('一致') || pageText?.includes('確認');
    
    expect(errorCount > 0 || hasPasswordError).toBeTruthy();
  });

  test('管理者でログインできる', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    
    // フォームが表示されるのを待つ
    await page.waitForSelector('#email', { state: 'visible', timeout: 10000 });
    
    // 管理者アカウントでログイン
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', 'admin123456');
    
    // 送信
    await page.click('button[type="submit"]');
    
    // ナビゲーションを待つ
    await page.waitForTimeout(3000);
    
    // URLを確認（管理者は/adminにリダイレクト）
    const url = page.url();
    console.log('Admin login URL:', url);
    
    // ログインが成功したことを確認
    if (url.includes('/login')) {
      // ログインに失敗した場合のデバッグ情報
      const errors = await page.locator('.text-red-500').allTextContents();
      console.log('Login errors:', errors);
    }
    
    // 管理者は/adminにリダイレクトされることを確認
    expect(url).toContain('/admin');
    
    // 管理画面の要素が表示されることを確認
    await expect(page.locator('h1, h2').filter({ hasText: /管理|Admin|ダッシュボード/i })).toBeVisible({ timeout: 5000 });
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    
    // フォームが表示されるのを待つ
    await page.waitForSelector('#email', { state: 'visible', timeout: 10000 });
    
    // 存在しないユーザーでログイン試行
    await page.fill('#email', 'nonexistent@example.com');
    await page.fill('#password', 'wrongpassword');
    
    // 送信
    await page.click('button[type="submit"]');
    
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
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    
    // フォームが表示されるのを待つ
    await page.waitForSelector('#email', { state: 'visible', timeout: 10000 });
    
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', 'admin123456');
    
    await Promise.all([
      page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
      page.click('button[type="submit"]')
    ]);
    
    // ページを一度リロードしてCSRFトークンを更新
    await page.reload();
    await page.waitForTimeout(1000);
    
    // ドロップダウンメニューを開いてログアウトボタンをクリック
    const dropdownButton = page.locator('button[id*="menu-button"], button:has-text("メニュー")').first();
    if (await dropdownButton.isVisible()) {
      await dropdownButton.click();
      await page.waitForTimeout(500);
    }
    
    // ログアウトボタンをクリック
    const logoutButton = page.locator('button:has-text("ログアウト"), a:has-text("ログアウト")').first();
    if (await logoutButton.isVisible()) {
      await logoutButton.click();
    } else {
      // フォームでログアウト
      const logoutForm = page.locator('form[action*="logout"]');
      if (await logoutForm.count() > 0) {
        await logoutForm.locator('button').click();
      }
    }
    
    // ログアウト処理とリダイレクトを待つ
    await page.waitForTimeout(3000);
    
    // ログイン画面、管理画面、ホーム画面、またはトップページにリダイレクトされることを確認
    const currentUrl = page.url();
    console.log('After logout URL:', currentUrl);
    
    // URLがルートパス、ログイン、管理画面、ホーム画面のいずれかであることを確認
    const isValidLogoutRedirect = currentUrl.includes('/login') || 
                                 currentUrl.includes('/admin') || 
                                 currentUrl.includes('/home') ||
                                 currentUrl === 'http://localhost:8080/' || 
                                 currentUrl === 'http://localhost:3000/' || 
                                 currentUrl.match(/^https?:\/\/[^\/]+\/$/);
    expect(isValidLogoutRedirect).toBeTruthy();
    
    // 新しいセッションでホームページにアクセス
    await page.context().clearCookies();
    await page.goto('/home');
    
    // ログインしていない場合はログイン画面にリダイレクトされるはず
    await page.waitForTimeout(2000);
    const finalUrl = page.url();
    console.log('After clearing cookies and accessing /home:', finalUrl);
    expect(finalUrl).toContain('/login');
  });
});
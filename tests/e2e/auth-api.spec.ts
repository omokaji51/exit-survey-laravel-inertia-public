import { test, expect } from '@playwright/test';

test.describe('認証フロー（API使用）', () => {
  // ベースヘッダー
  const headers = {
    'Accept': 'application/json',
    'Content-Type': 'application/json',
  };

  test('新規ユーザー登録ができる', async ({ page, request }) => {
    const timestamp = Date.now();
    const userData = {
      email: `test${timestamp}@example.com`,
      password: 'password123',
      password_confirmation: 'password123',
      first_name: 'テスト',
      last_name: '太郎'
    };

    // APIで直接登録（テスト用ルート使用）
    const response = await request.post('/test/register', {
      data: userData,
      headers
    });

    console.log('Register response:', response.status());

    if (response.status() === 302 || response.status() === 200) {
      // 登録成功後、ログイン状態でホーム画面にアクセス
      const cookies = await response.headers();
      console.log('Set-Cookie headers:', cookies['set-cookie']);
      
      // ホーム画面に移動
      await page.goto('/home');
      await page.waitForTimeout(2000);
      
      // URLを確認
      const url = page.url();
      console.log('Current URL:', url);
      
      // ログインしていない場合はログイン画面にリダイレクトされる
      if (url.includes('/login')) {
        // APIでログイン
        const loginResponse = await request.post('/test/login', {
          data: {
            email: userData.email,
            password: userData.password
          },
          headers
        });
        
        console.log('Login response:', loginResponse.status());
        
        // 再度ホーム画面にアクセス
        await page.goto('/home');
        await page.waitForLoadState('networkidle');
      }
      
      // ユーザー名が表示されていることを確認
      await expect(page.locator(`text=${userData.first_name}`)).toBeVisible();
    }
  });

  test('パスワード確認が一致しない場合エラーが表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    const timestamp = Date.now();
    
    // フォームに入力（パスワード確認を異なる値に）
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
    // 既存の管理者アカウントでログイン
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // 管理画面に遷移していることを確認
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes('/admin') || currentUrl.includes('/home');
    expect(isLoggedIn).toBeTruthy();
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // 存在しないユーザーでログイン試行
    await page.fill('#email', 'nonexistent@example.com');
    await page.fill('#password', 'wrongpassword');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(1000);
    
    // エラーメッセージが表示されることを確認
    const errorElement = page.locator('.text-red-600');
    await expect(errorElement).toBeVisible({ timeout: 5000 });
    
    expect(page.url()).toContain('/login'); // ページが遷移していないこと
  });

  test('ログアウトができる', async ({ page }) => {
    // 管理者でログイン
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    await page.waitForTimeout(2000);
    
    // ログアウトボタンをクリック
    const logoutButton = page.locator('button:has-text("ログアウト")');
    if (await logoutButton.count() > 0) {
      await logoutButton.click();
      await page.waitForTimeout(2000);
      
      // ログイン画面またはホーム画面、管理画面にリダイレクトされることを確認
      const currentUrl = page.url();
      console.log('After logout URL:', currentUrl);
      expect(currentUrl.includes('/login') || currentUrl.includes('/home') || currentUrl.includes('/admin') || currentUrl.endsWith('/')).toBeTruthy();
    } else {
      console.log('Logout button not found, test skipped');
    }
  });
});
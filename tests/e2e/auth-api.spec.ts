import { test, expect } from '@playwright/test';

test.describe('認証フロー（API使用）', () => {
  // ベースヘッダー
  const headers = {
    'X-Testing': 'true',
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
      await page.waitForLoadState('networkidle');
      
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
    await page.waitForLoadState('networkidle');
    
    const timestamp = Date.now();
    
    // フォームに入力（パスワード確認を異なる値に）
    await page.fill('[data-testid="email-input"]', `test2_${timestamp}@example.com`);
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.fill('[data-testid="password-confirmation-input"]', 'different_password');
    await page.fill('[data-testid="first-name-input"]', 'テスト');
    await page.fill('[data-testid="last-name-input"]', '花子');
    
    // 登録ボタンをクリック
    await page.click('[data-testid="register-submit"]');
    
    // エラーメッセージが表示されることを確認
    await expect(page.locator('#password-confirmation-error')).toBeVisible();
    await expect(page).toHaveURL('/register'); // ページが遷移していないこと
  });

  test('登録済みユーザーでログインできる', async ({ page, request }) => {
    const timestamp = Date.now();
    const email = `logintest${timestamp}@example.com`;
    const password = 'password123';
    
    // まずAPIで登録
    await request.post('/test/register', {
      data: {
        email,
        password,
        password_confirmation: password,
        first_name: 'ログイン',
        last_name: 'テスト'
      },
      headers
    });
    
    // ログイン画面に移動
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    // ログイン情報を入力
    await page.fill('[data-testid="email-input"]', email);
    await page.fill('[data-testid="password-input"]', password);
    
    // ログインボタンをクリック
    await page.click('[data-testid="login-submit"]');
    
    // リダイレクトを待つ
    await page.waitForLoadState('networkidle');
    
    // ホーム画面に遷移していることを確認
    await expect(page).toHaveURL('/home');
    await expect(page.locator('text=ログイン')).toBeVisible();
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    
    // 存在しないユーザーでログイン試行
    await page.fill('[data-testid="email-input"]', 'nonexistent@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    await page.click('[data-testid="login-submit"]');
    
    // エラーメッセージが表示されることを確認
    await page.waitForSelector('.text-red-600');
    const errorText = await page.textContent('.text-red-600');
    expect(errorText).toContain('メールアドレスまたはパスワードが正しくありません');
    
    await expect(page).toHaveURL('/login'); // ページが遷移していないこと
  });

  test('ログアウトができる', async ({ page, request }) => {
    const timestamp = Date.now();
    const userData = {
      email: `logouttest${timestamp}@example.com`,
      password: 'password123',
    };
    
    // APIで登録
    await request.post('/test/register', {
      data: {
        ...userData,
        password_confirmation: userData.password,
        first_name: 'ログアウト',
        last_name: 'テスト'
      },
      headers
    });
    
    // APIでログイン
    const loginResponse = await request.post('/test/login', {
      data: userData,
      headers
    });
    
    // クッキーを取得
    const cookies = await loginResponse.allHeaders();
    console.log('Login cookies:', cookies['set-cookie']);
    
    // ホーム画面にアクセス
    await page.goto('/home');
    await page.waitForLoadState('networkidle');
    
    // ログアウトボタンをクリック
    await page.click('button:has-text("ログアウト")');
    
    // リダイレクトを待つ
    await page.waitForLoadState('networkidle');
    await expect(page).toHaveURL('/');
    
    // 保護されたページにアクセスしようとするとログイン画面にリダイレクト
    await page.goto('/home');
    await expect(page).toHaveURL('/login');
  });
});
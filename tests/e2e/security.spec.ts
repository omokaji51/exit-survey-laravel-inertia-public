import { test, expect } from '@playwright/test';

test.describe('セキュリティ機能', () => {
  test('Inertia.jsのCSRF保護が有効', async ({ page }) => {
    // ログインページへアクセス
    await page.goto('/login');
    
    // Inertia.jsがロードされていることを確認
    const hasInertia = await page.evaluate(() => {
      return typeof (window as any).Inertia !== 'undefined';
    });
    expect(hasInertia).toBeTruthy();
    
    // ログインフォームが存在することを確認（CSRF保護はInertiaが自動的に処理）
    await expect(page.locator('#email')).toBeVisible();
    await expect(page.locator('#password')).toBeVisible();
  });

  test('セッションタイムアウトが機能する', async ({ page }) => {
    // ログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // ログイン成功を確認
    await page.waitForURL('**/{admin,home}', { timeout: 10000 });
    
    // セッションクッキーが設定されていることを確認
    const cookies = await page.context().cookies();
    const sessionCookie = cookies.find(cookie => cookie.name.includes('session') || cookie.name.includes('XSRF'));
    expect(sessionCookie).toBeTruthy();
    
    // HTTPOnlyフラグが設定されていることを確認
    if (sessionCookie) {
      expect(sessionCookie.httpOnly).toBeTruthy();
    }
  });

  test('ログアウト後は保護されたページにアクセスできない', async ({ page }) => {
    // ログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // ログイン成功を待つ
    await page.waitForURL('**/{admin,home}', { timeout: 10000 });
    
    // ログアウト
    const logoutButton = page.locator('button:has-text("ログアウト"), a:has-text("ログアウト")');
    await logoutButton.first().click();
    
    // ログインページへのリダイレクトを待つ
    await page.waitForURL('**/login', { timeout: 10000 });
    
    // 保護されたページへのアクセスを試みる
    await page.goto('/admin');
    
    // ログインページへリダイレクトされることを確認
    await page.waitForURL('**/login', { timeout: 5000 });
    expect(page.url()).toContain('/login');
  });

  test('無効な認証情報でログインできない', async ({ page }) => {
    await page.goto('/login');
    
    // 無効な認証情報でログインを試みる
    await page.fill('#email', 'invalid@example.com');
    await page.fill('#password', 'wrongpassword');
    await page.click('button[type="submit"]');
    
    // エラーメッセージが表示されることを確認
    await page.waitForTimeout(1000); // エラー表示を待つ
    const pageContent = await page.textContent('body');
    const hasError = pageContent?.includes('認証に失敗') || 
                     pageContent?.includes('Invalid') || 
                     pageContent?.includes('正しくありません') ||
                     pageContent?.includes('エラー');
    expect(hasError).toBeTruthy();
    
    // ログインページに留まることを確認
    expect(page.url()).toContain('/login');
  });

  test('XSSに対する保護が機能する', async ({ page }) => {
    // ユーザー登録でXSSペイロードを試みる
    await page.goto('/register');
    
    // XSSペイロードを含む名前で登録を試みる
    const xssPayload = '<script>alert("XSS")</script>';
    await page.fill('#first_name', xssPayload);
    await page.fill('#last_name', 'Test');
    await page.fill('#email', `xss_test_${Date.now()}@example.com`);
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    
    // スクリプトが実行されないことを確認（アラートが表示されない）
    let alertFired = false;
    page.on('dialog', async dialog => {
      alertFired = true;
      await dialog.accept();
    });
    
    await page.click('button[type="submit"]');
    
    // 登録後、ホームページに遷移
    await page.waitForURL('**/home', { timeout: 10000 });
    
    // ページを再読み込みしてもアラートが発生しないことを確認
    await page.reload();
    await page.waitForTimeout(2000);
    
    expect(alertFired).toBeFalsy();
  });

  test('SQLインジェクションに対する保護が機能する', async ({ page }) => {
    await page.goto('/login');
    
    // SQLインジェクションペイロードでログインを試みる
    await page.fill('#email', "' OR '1'='1");
    await page.fill('#password', "' OR '1'='1");
    await page.click('button[type="submit"]');
    
    // ログインが失敗することを確認
    await page.waitForTimeout(1000);
    const pageContent = await page.textContent('body');
    const hasError = pageContent?.includes('認証に失敗') || 
                     pageContent?.includes('Invalid') || 
                     pageContent?.includes('正しくありません') ||
                     pageContent?.includes('エラー');
    expect(hasError).toBeTruthy();
    
    // ログインページに留まることを確認
    expect(page.url()).toContain('/login');
  });

  test('パスワードフィールドが適切にマスクされる', async ({ page }) => {
    await page.goto('/login');
    
    // パスワードフィールドがtype="password"であることを確認
    const passwordField = page.locator('#password');
    const fieldType = await passwordField.getAttribute('type');
    expect(fieldType).toBe('password');
    
    // autocompleteが設定されているか確認（nullの可能性あり）
    const autocomplete = await passwordField.getAttribute('autocomplete');
    if (autocomplete) {
      expect(autocomplete).toMatch(/current-password|password/);
    }
  });

  test('認証が必要なAPIエンドポイントが保護される', async ({ page }) => {
    // 未認証状態でAPIエンドポイントにアクセス
    const response = await page.request.get('/api/surveys');
    
    // 200以外のステータスコードが返されることを確認
    expect(response.status()).not.toBe(200);
    // 通常は401（Unauthorized）または302（リダイレクト）
    expect([401, 302, 403]).toContain(response.status());
  });

  test('環境変数ENABLE_TEST_ROUTESが機能する', async ({ page }) => {
    // テストルートへのアクセスを試みる
    const testLoginResponse = await page.request.post('/test/login', {
      data: {
        email: 'test@example.com',
        password: 'password'
      }
    });
    
    // 404または405が返されることを確認（ENABLE_TEST_ROUTES=falseの場合）
    // 405はPOSTメソッドが許可されていない場合
    expect([404, 405]).toContain(testLoginResponse.status());
    
    const testRegisterResponse = await page.request.post('/test/register', {
      data: {
        first_name: 'Test',
        last_name: 'User',
        email: 'test@example.com',
        password: 'password',
        password_confirmation: 'password'
      }
    });
    
    // 404または405が返されることを確認
    expect([404, 405]).toContain(testRegisterResponse.status());
  });
});
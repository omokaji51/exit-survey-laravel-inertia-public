import { test, expect } from '@playwright/test';

test.describe('New User Survey Test', () => {
  const newUserEmail = `testuser_${Date.now()}@example.com`;
  const newUserPassword = 'password123';
  const newUserFirstName = 'Test';
  const newUserLastName = 'User';
  
  test('新規ユーザーでアンケートを受験', async ({ page }) => {
    console.log('Testing with new user:', newUserEmail);
    
    // 1. 新規ユーザー登録
    await page.goto('http://localhost:8080/register');
    await page.waitForLoadState('networkidle');
    
    // 登録フォームに入力（data-testid属性を使用）
    await page.fill('[data-testid="email-input"]', newUserEmail);
    await page.fill('[data-testid="password-input"]', newUserPassword);
    await page.fill('[data-testid="password-confirmation-input"]', newUserPassword);
    await page.fill('[data-testid="first-name-input"]', newUserFirstName);
    await page.fill('[data-testid="last-name-input"]', newUserLastName);
    
    // 登録実行
    await page.click('[data-testid="register-submit"]');
    
    // ホーム画面に遷移するまで待機
    await page.waitForURL('**/home', { timeout: 10000 });
    console.log('Registration successful, now on home page');
    
    // 2. 動作確認用アンケート（5問）を開始
    const surveyButton = page.locator('button:has-text("アンケートを開始")').first();
    await surveyButton.click();
    
    // アンケート画面に遷移
    await page.waitForURL('**/survey/**', { timeout: 10000 });
    console.log('Survey page loaded');
    
    // デバッグ: ネットワークリクエストを監視
    page.on('request', request => {
      if (request.url().includes('/survey') && request.method() === 'POST') {
        console.log('Survey POST request:', {
          url: request.url(),
          headers: request.headers()
        });
      }
    });
    
    page.on('response', response => {
      if (response.url().includes('/survey') && response.request().method() === 'POST') {
        console.log('Survey POST response:', {
          url: response.url(),
          status: response.status(),
          statusText: response.statusText()
        });
      }
    });
    
    // 3. エラーメッセージを確認
    await page.waitForTimeout(2000); // 2秒待機
    
    // 419エラーのアラートが表示されるか確認
    page.on('dialog', async dialog => {
      console.log(`Dialog message: ${dialog.message()}`);
      expect(dialog.message()).toContain('セッションがタイムアウトしました');
      await dialog.accept();
    });
    
    // アンケートが開始されていないことを確認
    const progressBar = page.locator('[data-testid="progress-bar"]');
    const isProgressVisible = await progressBar.isVisible().catch(() => false);
    console.log('Progress bar visible:', isProgressVisible);
    
    // 再度開始ボタンを押してみる（デバッグ用）
    const restartButton = page.locator('button:has-text("アンケートを開始")').first();
    if (await restartButton.isVisible()) {
      console.log('Retrying survey start...');
      await restartButton.click();
      await page.waitForTimeout(2000);
    }
  });
  
  test('CSRFトークンの検証', async ({ page }) => {
    // ログインページでCSRFトークンを確認
    await page.goto('http://localhost:8080/login');
    await page.waitForLoadState('networkidle');
    
    // metaタグからCSRFトークンを取得
    const csrfToken = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="csrf-token"]');
      return meta ? meta.getAttribute('content') : null;
    });
    
    console.log('CSRF Token from meta tag:', csrfToken);
    expect(csrfToken).toBeTruthy();
    
    // クッキーからXSRFトークンを確認
    const cookies = await page.context().cookies();
    const xsrfCookie = cookies.find(cookie => cookie.name === 'XSRF-TOKEN');
    console.log('XSRF Cookie:', xsrfCookie);
    expect(xsrfCookie).toBeTruthy();
    
    // ログイン
    await page.fill('input#email', 'test@example.com');
    await page.click('button[type="submit"]');
    
    // リクエストをインターセプト
    const [loginRequest] = await Promise.all([
      page.waitForRequest(req => req.url().includes('/login') && req.method() === 'POST'),
      page.waitForURL('**/home', { timeout: 10000 })
    ]);
    
    const headers = loginRequest.headers();
    console.log('Login request headers:', headers);
    
    // X-CSRF-TOKENヘッダーが送信されているか確認
    expect(headers['x-csrf-token'] || headers['x-xsrf-token']).toBeTruthy();
  });
});
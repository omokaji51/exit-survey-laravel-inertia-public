import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('Session and CSRF Token Test', () => {
  const testUserEmail = `session_test_${Date.now()}@example.com`;
  const testUserPassword = 'password123';
  
  test('新規ユーザー登録後のセッション確認', async ({ page }) => {
    console.log('Testing with user:', testUserEmail);
    
    // 1. 新規ユーザー登録
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    // 登録フォームに入力
    await page.fill('#email', testUserEmail);
    await page.fill('#password', testUserPassword);
    await page.fill('#password_confirmation', testUserPassword);
    await page.fill('#first_name', 'Test');
    await page.fill('#last_name', 'User');
    
    // 登録実行
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // ホーム画面に遷移したか確認
    const currentUrl = page.url();
    const isLoggedIn = currentUrl.includes('/home') || currentUrl.includes('/survey');
    expect(isLoggedIn).toBeTruthy();
    console.log('Registration successful, current URL:', currentUrl);
    
    // クッキーを確認
    const cookies = await page.context().cookies();
    
    // セッションクッキーが存在するか確認
    const sessionCookie = cookies.find(cookie => cookie.name === 'exit_survey_system_session' || cookie.name.includes('session'));
    expect(sessionCookie).toBeTruthy();
    console.log('Session cookie found:', sessionCookie?.name);
    
    // XSRFトークンクッキーが存在するか確認
    const xsrfCookie = cookies.find(cookie => cookie.name === 'XSRF-TOKEN');
    expect(xsrfCookie).toBeTruthy();
    console.log('XSRF cookie found:', xsrfCookie?.name);
  });
});
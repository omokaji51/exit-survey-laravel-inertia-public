import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('New User Survey Test', () => {
  const newUserEmail = `testuser_${Date.now()}@example.com`;
  const newUserPassword = 'password123';
  const newUserFirstName = 'Test';
  const newUserLastName = 'User';
  
  test('新規ユーザーでアンケートを受験', async ({ page }) => {
    console.log('Testing with new user:', newUserEmail);
    
    // 1. 新規ユーザー登録
    await page.goto('/register');
    await page.waitForTimeout(2000);
    
    // 登録フォームに入力（id属性を使用）
    await page.fill('#email', newUserEmail);
    await page.fill('#password', newUserPassword);
    await page.fill('#password_confirmation', newUserPassword);
    await page.fill('#first_name', newUserFirstName);
    await page.fill('#last_name', newUserLastName);
    
    // 登録実行
    await page.click('button[type="submit"]');
    await page.waitForTimeout(3000);
    
    // ホーム画面に遷移していることを確認
    const currentUrl = page.url();
    const isOnHome = currentUrl.includes('/home') || currentUrl.includes('/survey');
    expect(isOnHome).toBeTruthy();
    
    // 2. アンケート開始ボタンがあるか確認
    const surveyStartButtons = page.locator('a:has-text("開始"), button:has-text("開始")');
    const buttonCount = await surveyStartButtons.count();
    console.log('Survey start buttons found:', buttonCount);
    
    if (buttonCount > 0) {
      // アンケート開始ボタンをクリック
      await surveyStartButtons.first().click();
      await page.waitForTimeout(3000);
      
      // アンケート画面に遷移したか確認
      const afterClickUrl = page.url();
      const isOnSurvey = afterClickUrl.includes('/survey/');
      console.log('Is on survey page:', isOnSurvey);
      expect(isOnSurvey).toBeTruthy();
    } else {
      console.log('No survey start button found, skipping survey test');
    }
  });
  
  test('CSRFトークンの検証', async ({ page }) => {
    // ログインページでCSRFトークンを確認
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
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
    console.log('XSRF Cookie found:', !!xsrfCookie);
    expect(xsrfCookie).toBeTruthy();
  });
});
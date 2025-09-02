import { test, expect } from '@playwright/test';

test.describe('Session and CSRF Token Test', () => {
  const testUserEmail = `session_test_${Date.now()}@example.com`;
  const testUserPassword = 'password123';
  
  test('新規ユーザー登録後のセッション確認', async ({ page }) => {
    console.log('Testing with user:', testUserEmail);
    
    // 1. 新規ユーザー登録
    await page.goto('http://localhost:8080/register');
    await page.waitForLoadState('networkidle');
    
    // CSRFトークンを確認（登録前）
    const csrfTokenBefore = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="csrf-token"]');
      return meta ? meta.getAttribute('content') : null;
    });
    console.log('CSRF Token before registration:', csrfTokenBefore);
    
    // クッキーを確認（登録前）
    const cookiesBefore = await page.context().cookies();
    console.log('Cookies before registration:', cookiesBefore.map(c => ({ name: c.name, value: c.value.substring(0, 20) + '...' })));
    
    // 登録フォームに入力
    await page.fill('[data-testid="email-input"]', testUserEmail);
    await page.fill('[data-testid="password-input"]', testUserPassword);
    await page.fill('[data-testid="password-confirmation-input"]', testUserPassword);
    await page.fill('[data-testid="first-name-input"]', 'Test');
    await page.fill('[data-testid="last-name-input"]', 'User');
    
    // 登録実行
    await page.click('[data-testid="register-submit"]');
    
    // ホーム画面に遷移するまで待機
    await page.waitForURL('**/home', { timeout: 10000 });
    console.log('Registration successful');
    
    // CSRFトークンを確認（登録後）
    const csrfTokenAfter = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="csrf-token"]');
      return meta ? meta.getAttribute('content') : null;
    });
    console.log('CSRF Token after registration:', csrfTokenAfter);
    
    // クッキーを確認（登録後）
    const cookiesAfter = await page.context().cookies();
    console.log('Cookies after registration:', cookiesAfter.map(c => ({ name: c.name, value: c.value.substring(0, 20) + '...' })));
    
    // セッションクッキーが存在するか確認
    const sessionCookie = cookiesAfter.find(cookie => cookie.name === 'exit_survey_system_session');
    expect(sessionCookie).toBeTruthy();
    console.log('Session cookie found:', sessionCookie?.name);
    
    // XSRFトークンクッキーが存在するか確認
    const xsrfCookie = cookiesAfter.find(cookie => cookie.name === 'XSRF-TOKEN');
    expect(xsrfCookie).toBeTruthy();
    console.log('XSRF cookie found:', xsrfCookie?.name);
    
    // 2. アンケート画面に遷移してセッション状態を確認
    const surveyButton = page.locator('button:has-text("アンケートを開始")').first();
    await surveyButton.click();
    
    await page.waitForURL('**/survey/**', { timeout: 10000 });
    console.log('Navigated to survey page');
    
    // Survey画面でのCSRFトークンを確認
    const csrfTokenSurvey = await page.evaluate(() => {
      const meta = document.querySelector('meta[name="csrf-token"]');
      return meta ? meta.getAttribute('content') : null;
    });
    console.log('CSRF Token on survey page:', csrfTokenSurvey);
    
    // アンケート開始のリクエストを手動で送信してテスト
    const manualStartResponse = await page.evaluate(async (surveyId) => {
      const csrfToken = document.querySelector('meta[name="csrf-token"]')?.getAttribute('content');
      
      try {
        const response = await fetch(`/survey/${surveyId}/start`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Accept': 'application/json',
            'X-Requested-With': 'XMLHttpRequest',
            'X-CSRF-TOKEN': csrfToken || ''
          },
          credentials: 'same-origin'
        });
        
        return {
          status: response.status,
          statusText: response.statusText,
          headers: {
            'content-type': response.headers.get('content-type'),
            'x-csrf-token': response.headers.get('x-csrf-token')
          },
          body: await response.text()
        };
      } catch (error) {
        return { error: error.message };
      }
    }, 1); // survey ID 1を使用
    
    console.log('Manual start response:', manualStartResponse);
    
    // アンケートが正常に開始されたか確認
    if (manualStartResponse.status === 200) {
      console.log('Survey started successfully!');
      const responseData = JSON.parse(manualStartResponse.body);
      console.log('Response ID:', responseData.id);
    } else {
      console.error('Failed to start survey:', manualStartResponse);
    }
  });
});
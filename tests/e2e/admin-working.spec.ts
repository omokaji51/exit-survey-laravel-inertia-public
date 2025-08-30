import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('管理機能（認証なし）', () => {
  test('管理画面に未ログインでアクセスできない', async ({ page }) => {
    // 管理画面にアクセス
    await page.goto('/admin');
    
    // ログイン画面にリダイレクトされることを確認
    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });

  test('回答一覧画面に未ログインでアクセスできない', async ({ page }) => {
    // 回答一覧画面にアクセス
    await page.goto('/admin/responses');
    
    // ログイン画面にリダイレクトされることを確認
    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });

  test('設定画面に未ログインでアクセスできない', async ({ page }) => {
    // 設定画面にアクセス
    await page.goto('/settings');
    
    // ログイン画面にリダイレクトされることを確認
    await page.waitForURL('/login');
    expect(page.url()).toContain('/login');
  });
});

test.describe('管理機能（一般ユーザー）', () => {
  test.beforeEach(async ({ page, request }) => {
    // 一般ユーザーを作成
    const timestamp = Date.now();
    const userData = {
      email: `user${timestamp}@example.com`,
      password: 'password123',
      password_confirmation: 'password123',
      first_name: '一般',
      last_name: 'ユーザー'
    };

    // テスト用ルートで登録（CSRFなし）
    const response = await request.post('/test/register', {
      data: userData,
      headers: testHeaders
    });

    // 登録が成功した場合、ログイン画面に移動してログイン
    if (response.ok() || response.status() === 302) {
      await page.goto('/login');
      await page.waitForLoadState('domcontentloaded');
      
      await page.fill('[data-testid="email-input"]', userData.email);
      await page.fill('[data-testid="password-input"]', userData.password);
      
      // フォーム送信（CSRFの問題を回避）
      await page.evaluate(() => {
        const form = document.querySelector('form');
        if (form) {
          form.method = 'POST';
          form.action = '/test/login';
        }
      });
      
      await page.click('[data-testid="login-submit"]');
      await page.waitForTimeout(2000);
    }
  });

  test('一般ユーザーは管理画面にアクセスできない', async ({ page }) => {
    // 管理画面にアクセス試行
    await page.goto('/admin');
    
    // 403エラーまたはリダイレクトを確認
    await page.waitForLoadState('domcontentloaded');
    
    const pageContent = await page.content();
    const is403 = pageContent.includes('403') || pageContent.includes('Forbidden');
    const isRedirect = page.url().includes('/login') || page.url().includes('/home');
    
    expect(is403 || isRedirect).toBeTruthy();
  });

  test('一般ユーザーは設定画面にアクセスできない', async ({ page }) => {
    // 設定画面にアクセス試行
    await page.goto('/settings');
    
    // 403エラーまたはリダイレクトを確認
    await page.waitForLoadState('domcontentloaded');
    
    const pageContent = await page.content();
    const is403 = pageContent.includes('403') || pageContent.includes('Forbidden');
    const isRedirect = page.url().includes('/login') || page.url().includes('/home');
    
    expect(is403 || isRedirect).toBeTruthy();
  });
});
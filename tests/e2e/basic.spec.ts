import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('基本的な動作確認', () => {
  test('ホームページにアクセスできる', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(2000);
    
    // ページが読み込まれることを確認
    const title = await page.title();
    console.log('Page title:', title);
    
    // コンテンツが表示されることを確認
    const bodyText = await page.textContent('body');
    console.log('Page content length:', bodyText?.length);
    
    expect(title).toBeTruthy();
    expect(bodyText).toBeTruthy();
  });
  
  test('ログインページが表示される', async ({ page }) => {
    await page.goto('/login');
    await page.waitForTimeout(2000);
    
    // ページタイトルを確認
    const title = await page.title();
    console.log('Login page title:', title);
    
    // フォーム要素を確認
    const emailInput = await page.locator('input[type="email"]').count();
    const passwordInput = await page.locator('input[type="password"]').count();
    const submitButton = await page.locator('button[type="submit"]').count();
    
    console.log('Email inputs:', emailInput);
    console.log('Password inputs:', passwordInput);
    console.log('Submit buttons:', submitButton);
    
    expect(emailInput).toBeGreaterThan(0);
    expect(passwordInput).toBeGreaterThan(0);
    expect(submitButton).toBeGreaterThan(0);
  });
  
  test('登録ページが表示される', async ({ page }) => {
    await page.goto('/register');
    
    // Inertiaアプリがマウントされるまで待つ
    await page.waitForFunction(() => {
      return document.querySelector('#app')?.children.length > 0;
    }, { timeout: 10000 });
    
    // スクリーンショットを撮る
    await page.screenshot({ path: 'test-results/register-page.png' });
    
    // ページタイトルを確認
    const title = await page.title();
    console.log('Register page title:', title);
    
    // Inertiaアプリの中身を確認
    const appContent = await page.locator('#app').textContent();
    console.log('App content:', appContent?.substring(0, 100));
    
    // フォーム要素を確認（より具体的なセレクタを使用）
    const emailInput = await page.locator('input#email').count();
    const passwordInput = await page.locator('input#password').count();
    const submitButton = await page.locator('button[type="submit"]').count();
    
    console.log('Email inputs:', emailInput);
    console.log('Password inputs:', passwordInput);
    console.log('Submit buttons:', submitButton);
    
    // もし要素が見つからない場合は、より広範囲で探す
    if (emailInput === 0) {
      const allInputs = await page.locator('input').all();
      console.log('All inputs found:', allInputs.length);
      for (let i = 0; i < allInputs.length; i++) {
        const attrs = await allInputs[i].evaluate(el => ({
          id: el.id,
          type: el.type,
          name: el.name,
          placeholder: el.placeholder
        }));
        console.log(`Input ${i}:`, attrs);
      }
    }
    
    expect(emailInput).toBeGreaterThan(0);
    expect(passwordInput).toBeGreaterThan(0);
    expect(submitButton).toBeGreaterThan(0);
  });
});
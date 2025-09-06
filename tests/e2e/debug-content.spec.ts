import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test('ページコンテンツの詳細確認', async ({ page }) => {
  // ログインページを開く
  const response = await page.goto('/login', {
    waitUntil: 'domcontentloaded',
    timeout: 10000
  });
  
  console.log('Response status:', response?.status());
  console.log('Response URL:', response?.url());
  
  // ページが完全に読み込まれるまで待つ
  await page.waitForTimeout(3000);
  
  // ページのコンテンツを取得
  const content = await page.content();
  console.log('Page content length:', content.length);
  
  // タイトルを取得
  const title = await page.title();
  console.log('Page title:', title);
  
  // Inertiaアプリケーションがマウントされているか確認
  const appElement = await page.locator('#app');
  const appExists = await appElement.count() > 0;
  console.log('App element exists:', appExists);
  
  if (appExists) {
    const appContent = await appElement.textContent();
    console.log('App content length:', appContent?.length);
    console.log('App content preview:', appContent?.substring(0, 200));
  }
  
  // フォーム要素を探す
  const emailInputCount = await page.locator('input[type="email"]').count();
  console.log('Email inputs found:', emailInputCount);
  
  const emailInputById = await page.locator('#email').count();
  console.log('Email input by ID found:', emailInputById);
  
  // 全ての入力フィールドを表示
  const allInputs = await page.locator('input').all();
  console.log('Total inputs found:', allInputs.length);
  
  for (let i = 0; i < allInputs.length; i++) {
    const attrs = await allInputs[i].evaluate(el => ({
      id: el.id,
      type: el.type,
      name: el.name,
      placeholder: el.placeholder,
      'data-testid': el.getAttribute('data-testid')
    }));
    console.log(`Input ${i}:`, attrs);
  }
  
  // JavaScriptエラーをチェック
  const jsErrors = [];
  page.on('pageerror', error => {
    jsErrors.push(error.toString());
  });
  
  // スクリーンショットを保存
  await page.screenshot({ path: 'test-results/debug-login-page.png', fullPage: true });
  
  // Reactコンポーネントがマウントされているか確認
  const reactMounted = await page.evaluate(() => {
    return window.React !== undefined || document.querySelector('[data-reactroot]') !== null;
  });
  console.log('React mounted:', reactMounted);
  
  // Inertiaがロードされているか確認  
  const inertiaLoaded = await page.evaluate(() => {
    return window.Inertia !== undefined;
  });
  console.log('Inertia loaded:', inertiaLoaded);
  
  expect(response?.status()).toBe(200);
});
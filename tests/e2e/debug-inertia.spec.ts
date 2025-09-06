import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test('InertiaページのJavaScriptローディング確認', async ({ page }) => {
  // ネットワークログを有効化
  const requests = [];
  page.on('request', request => {
    if (request.url().includes('app.tsx') || request.url().includes('app.css')) {
      console.log('Request:', request.method(), request.url());
      requests.push(request.url());
    }
  });
  
  page.on('response', response => {
    if (response.url().includes('app.tsx') || response.url().includes('app.css')) {
      console.log('Response:', response.status(), response.url());
    }
  });
  
  // コンソールメッセージを監視
  page.on('console', msg => {
    console.log('Console:', msg.type(), msg.text());
  });
  
  // ページエラーを監視
  page.on('pageerror', error => {
    console.log('Page error:', error.toString());
  });

  // ログインページを開く
  await page.goto('/login');
  
  // JavaScriptのロードを待つために長めに待機
  console.log('Waiting for JavaScript to load...');
  await page.waitForTimeout(5000);
  
  // DOMツリーをチェック
  const bodyHTML = await page.evaluate(() => document.body.innerHTML);
  console.log('Body HTML length:', bodyHTML.length);
  console.log('Has form:', bodyHTML.includes('form'));
  console.log('Has input:', bodyHTML.includes('input'));
  
  // Reactコンポーネントが動的に追加する要素を待つ
  try {
    await page.waitForSelector('input[type="email"]', { timeout: 10000 });
    console.log('Email input found!');
  } catch (e) {
    console.log('Email input not found after 10 seconds');
    
    // JavaScriptが実行されているか確認
    const jsExecuted = await page.evaluate(() => {
      return {
        hasWindow: typeof window !== 'undefined',
        hasDocument: typeof document !== 'undefined',
        hasReact: typeof window.React !== 'undefined',
        hasInertia: typeof window.Inertia !== 'undefined',
        appChildNodes: document.getElementById('app')?.childNodes.length || 0,
      };
    });
    console.log('JS execution check:', jsExecuted);
  }
  
  // スクリーンショット
  await page.screenshot({ path: 'test-results/debug-inertia.png', fullPage: true });
  
  expect(requests.length).toBeGreaterThan(0);
});
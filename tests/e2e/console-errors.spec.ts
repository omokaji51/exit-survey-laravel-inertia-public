import { test, expect } from '@playwright/test';

test('コンソールエラーの詳細確認', async ({ page }) => {
  const errors = [];
  const logs = [];
  
  // コンソールメッセージをキャプチャ
  page.on('console', msg => {
    const text = `${msg.type()}: ${msg.text()}`;
    console.log(text);
    logs.push(text);
    
    if (msg.type() === 'error') {
      errors.push(msg.text());
    }
  });
  
  // ページエラーをキャプチャ  
  page.on('pageerror', error => {
    console.log('Page error:', error.toString());
    errors.push(error.toString());
  });
  
  // リクエストをキャプチャ
  page.on('request', request => {
    if (request.url().includes('.js') || request.url().includes('.css')) {
      console.log('Request:', request.method(), request.url());
    }
  });
  
  // レスポンスをキャプチャ
  page.on('response', response => {
    if (response.status() >= 400 && (response.url().includes('.js') || response.url().includes('.css'))) {
      console.log('Failed response:', response.status(), response.url());
      errors.push(`HTTP ${response.status()} for ${response.url()}`);
    }
  });

  // ページを開く
  await page.goto('http://localhost:8080/login', { waitUntil: 'networkidle' });
  
  // 少し待つ
  await page.waitForTimeout(3000);
  
  // HTMLコンテンツを確認
  const html = await page.content();
  console.log('\nHTML includes app div:', html.includes('<div id="app"'));
  console.log('HTML includes script tags:', html.includes('<script'));
  
  // JavaScriptの実行状態を確認
  const jsState = await page.evaluate(() => {
    return {
      hasWindow: typeof window !== 'undefined',
      hasDocument: typeof document !== 'undefined', 
      documentReady: document.readyState,
      appElement: document.getElementById('app'),
      appInnerHTML: document.getElementById('app')?.innerHTML || 'no app element',
      scripts: Array.from(document.scripts).map(s => ({
        src: s.src,
        type: s.type,
        loaded: s.loaded !== false
      }))
    };
  });
  
  console.log('\nJS State:', JSON.stringify(jsState, null, 2));
  
  // スクリーンショット
  await page.screenshot({ path: 'test-results/console-errors.png', fullPage: true });
  
  // エラーをチェック
  console.log('\nTotal errors found:', errors.length);
  errors.forEach((err, i) => console.log(`Error ${i + 1}:`, err));
  
  expect(errors.length).toBe(0);
});
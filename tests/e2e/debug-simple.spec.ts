import { test, expect } from '@playwright/test';

test('シンプルな接続テスト', async ({ page }) => {
  console.log('Starting simple connection test');
  
  // HTTPステータスをチェック
  const response = await page.goto('http://localhost:8080', {
    timeout: 10000,
    waitUntil: 'domcontentloaded'
  });
  
  console.log('Response status:', response?.status());
  console.log('Response URL:', response?.url());
  
  // ページタイトルを取得
  const title = await page.title();
  console.log('Page title:', title);
  
  // ページコンテンツを取得
  const content = await page.content();
  console.log('Page content length:', content.length);
  console.log('Page content preview:', content.substring(0, 500));
  
  // スクリーンショットを撮る
  await page.screenshot({ path: 'test-results/debug-simple.png' });
  
  expect(response?.status()).toBe(200);
});
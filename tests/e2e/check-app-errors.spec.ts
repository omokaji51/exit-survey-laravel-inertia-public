import { test, expect } from '@playwright/test';

test('Check for application errors', async ({ page }) => {
  // コンソールエラーを監視
  const consoleErrors: string[] = [];
  page.on('console', msg => {
    if (msg.type() === 'error') {
      consoleErrors.push(msg.text());
    }
  });
  
  // ネットワークエラーを監視
  const networkErrors: string[] = [];
  page.on('response', response => {
    if (response.status() >= 400) {
      networkErrors.push(`${response.status()} ${response.url()}`);
    }
  });
  
  // ホームページに移動
  await page.goto('/', { waitUntil: 'domcontentloaded' });
  
  // ページのタイトルとコンテンツを確認
  const title = await page.title();
  console.log('Page title:', title);
  
  const bodyText = await page.locator('body').textContent();
  console.log('Body text length:', bodyText?.length || 0);
  console.log('Body text preview:', bodyText?.substring(0, 200));
  
  // エラーをログ出力
  if (consoleErrors.length > 0) {
    console.log('Console errors:', consoleErrors);
  }
  
  if (networkErrors.length > 0) {
    console.log('Network errors:', networkErrors);
  }
  
  // Viteの開発サーバーが起動しているか確認
  const response = await page.goto('http://localhost:5173', { waitUntil: 'domcontentloaded' });
  console.log('Vite dev server status:', response?.status());
});
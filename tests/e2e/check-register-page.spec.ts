import { test, expect } from '@playwright/test';

test('Check register page content', async ({ page }) => {
  // 登録ページに移動
  const response = await page.goto('/register');
  console.log('Response status:', response?.status());
  
  await page.waitForTimeout(2000); // ページの読み込みを待つ
  
  // HTMLコンテンツを確認
  const htmlContent = await page.content();
  console.log('HTML length:', htmlContent.length);
  
  // bodyのテキストコンテンツを確認
  const bodyText = await page.locator('body').textContent();
  console.log('Body text:', bodyText);
  
  // スクリーンショットを撮る
  await page.screenshot({ path: 'test-results/register-page-full.png', fullPage: true });
  
  // Reactコンポーネントがマウントされているか確認
  const reactRoot = await page.locator('#app').count();
  console.log('React root found:', reactRoot > 0);
  
  // 具体的なフォーム要素を探す
  const registerForm = await page.locator('form').count();
  console.log('Forms found:', registerForm);
  
  // 新規登録へのリンクをクリックしてみる
  const homeResponse = await page.goto('/');
  console.log('Home page status:', homeResponse?.status());
  
  // 新規登録リンクを探す
  const registerLink = await page.locator('a[href="/register"]').count();
  console.log('Register links found:', registerLink);
  
  if (registerLink > 0) {
    await page.click('a[href="/register"]');
    await page.waitForTimeout(2000);
    
    const afterClickText = await page.locator('body').textContent();
    console.log('After clicking register link:', afterClickText?.substring(0, 200));
  }
});
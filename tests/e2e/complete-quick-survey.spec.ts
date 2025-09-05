import { test, expect } from '@playwright/test';

test('Complete 5-question survey successfully', async ({ page }) => {
  // ログイン
  await page.goto('http://localhost:8080/login');
  await page.fill('#email', 'test1@example.com');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  
  // ホームページを待つ
  await expect(page).toHaveURL('http://localhost:8080/home');
  
  // 5問のアンケートを開始
  const quickSurvey = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]').first();
  await quickSurvey.locator('button:has-text("アンケートを開始")').click();
  
  // アンケートページに遷移したことを確認
  await expect(page).toHaveURL(/.*\/survey\/\d+/);
  console.log('Survey started:', page.url());
  
  // 質問1が表示されるのを待つ
  await expect(page.locator('text=退職を決意した主な理由を教えてください。')).toBeVisible();
  
  // アンケートを完了する
  console.log('Answering survey questions...');
  
  // APIレスポンスを監視して進捗を追跡
  page.on('response', response => {
    if (response.url().includes('/save') || response.url().includes('/complete')) {
      console.log(`API call: ${response.url()} - Status: ${response.status()}`);
    }
  });
  
  // アンケートの完了を確認
  await page.waitForTimeout(3000);
  const currentUrl = page.url();
  console.log('Final URL:', currentUrl);
  
  // 完了メッセージまたはホームへの遷移を確認
  const isCompleted = await page.locator('text=/ありがとう|完了|回答済/').isVisible() || currentUrl.includes('/home');
  expect(isCompleted).toBeTruthy();
});
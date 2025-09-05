import { test, expect } from '@playwright/test';

test('Simple survey flow - first question only', async ({ page }) => {
  // ログイン
  await page.goto('http://localhost:8080/login');
  await page.fill('#email', 'test1@example.com');
  await page.fill('#password', 'password123');
  await page.click('button[type="submit"]');
  
  // ホームページを待つ
  await expect(page).toHaveURL('http://localhost:8080/home');
  await page.waitForTimeout(2000);
  
  // 5問のアンケートを開始
  const quickSurvey = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]').first();
  await quickSurvey.locator('button:has-text("アンケートを開始")').click();
  
  // 最初の質問が表示されるのを待つ
  await expect(page.locator('text=退職を決意した主な理由を教えてください。')).toBeVisible({ timeout: 10000 });
  
  // 現在のURLとページの内容を確認
  console.log('Current URL:', page.url());
  
  // アンケートが開始されているか確認（進捗バーなど）
  const progress = await page.locator('text=/\\d+\\s*\\/\\s*5/').textContent();
  console.log('Progress:', progress);
  
  // スクリーンショットを撮る
  await page.screenshot({ path: 'test-results/survey-started.png', fullPage: true });
  
  // アンケートが正常に開始されたことを確認
  expect(page.url()).toContain('/survey/');
});
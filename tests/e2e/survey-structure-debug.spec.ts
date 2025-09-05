import { test, expect } from '@playwright/test';

test('Debug survey list structure', async ({ page }) => {
  // ログイン
  await page.goto('http://localhost:8080/login');
  await page.fill('#email', 'quicktest@example.com');
  await page.fill('#password', 'test1234');
  await page.click('button[type="submit"]');
  
  // ホームページを待つ
  await expect(page).toHaveURL('http://localhost:8080/home');
  await page.waitForTimeout(2000);
  
  // アンケート一覧の構造をログ出力
  const surveyCards = await page.locator('.border.rounded-lg').all();
  console.log(`Found ${surveyCards.length} survey cards`);
  
  // 各カードの内容を確認
  for (let i = 0; i < surveyCards.length; i++) {
    const title = await surveyCards[i].locator('h3').textContent();
    console.log(`Survey ${i}: ${title}`);
    
    // ボタンを探す
    const buttons = await surveyCards[i].locator('button').all();
    for (let j = 0; j < buttons.length; j++) {
      const buttonText = await buttons[j].textContent();
      console.log(`  Button ${j}: ${buttonText}`);
    }
  }
  
  // 5問アンケートを探す
  const quickSurvey = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]');
  const isVisible = await quickSurvey.isVisible();
  console.log('Quick survey visible:', isVisible);
  
  if (isVisible) {
    const button = quickSurvey.locator('button').first();
    const buttonText = await button.textContent();
    console.log('Quick survey button:', buttonText);
    
    // スクリーンショットを撮る
    await page.screenshot({ path: 'test-results/survey-list-debug.png', fullPage: true });
  }
});
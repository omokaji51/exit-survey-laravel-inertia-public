import { test, expect } from '@playwright/test';

test('Debug registration page', async ({ page }) => {
  // 登録ページに移動
  await page.goto('/register');
  await page.waitForLoadState('domcontentloaded');
  
  // スクリーンショットを撮る
  await page.screenshot({ path: 'test-results/register-page.png', fullPage: true });
  
  // ページのタイトルを確認
  const title = await page.title();
  console.log('Page title:', title);
  
  // フォーム要素を探す
  const emailFields = await page.locator('input[type="email"]').count();
  const passwordFields = await page.locator('input[type="password"]').count();
  const textFields = await page.locator('input[type="text"]').count();
  const submitButtons = await page.locator('button[type="submit"]').count();
  
  console.log('Email fields:', emailFields);
  console.log('Password fields:', passwordFields);
  console.log('Text fields:', textFields);
  console.log('Submit buttons:', submitButtons);
  
  // 各フィールドのIDやnameを確認
  if (emailFields > 0) {
    const emailField = page.locator('input[type="email"]').first();
    const id = await emailField.getAttribute('id');
    const name = await emailField.getAttribute('name');
    console.log('Email field - ID:', id, 'Name:', name);
  }
  
  // すべてのinput要素を確認
  const inputs = await page.locator('input').all();
  console.log('Total input fields:', inputs.length);
  
  for (let i = 0; i < inputs.length; i++) {
    const type = await inputs[i].getAttribute('type');
    const id = await inputs[i].getAttribute('id');
    const name = await inputs[i].getAttribute('name');
    console.log(`Input ${i}: type=${type}, id=${id}, name=${name}`);
  }
});
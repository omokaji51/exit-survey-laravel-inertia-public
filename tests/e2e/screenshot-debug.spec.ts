import { test, expect } from '@playwright/test';

test.describe('スクリーンショットデバッグ', () => {
  test('登録ページのスクリーンショットを取る', async ({ page }) => {
    await page.goto('/register');
    
    // 様々な待機方法を試す
    await page.waitForTimeout(5000); // 5秒待つ
    
    // スクリーンショットを保存
    await page.screenshot({ path: 'register-page.png', fullPage: true });
    
    // コンソールログを確認
    page.on('console', msg => console.log('Console:', msg.text()));
    
    // ネットワークエラーを確認
    page.on('pageerror', error => console.log('Page error:', error.message));
    
    // 現在のURLを確認
    console.log('Current URL:', page.url());
    
    // ページのタイトルを確認
    const title = await page.title();
    console.log('Page title:', title);
    
    // body要素の存在確認
    const bodyExists = await page.locator('body').isVisible();
    console.log('Body exists:', bodyExists);
    
    // React appの存在確認
    const appExists = await page.locator('#app').isVisible();
    console.log('App div exists:', appExists);
    
    // 入力要素の確認（違う方法で）
    const inputs = await page.locator('input').count();
    console.log('Number of inputs:', inputs);
  });
});
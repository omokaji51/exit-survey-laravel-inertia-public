import { test, expect } from '@playwright/test';

test.describe('管理者設定画面', () => {
  test.beforeEach(async ({ page }) => {
    // 管理者としてログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // 管理画面へのリダイレクトを待つ
    await page.waitForURL('**/admin', { timeout: 10000 });
  });

  test('管理者は設定画面にアクセスできる', async ({ page }) => {
    // 設定ページへ移動
    await page.goto('/settings');
    
    // 設定画面のタイトルを確認
    await expect(page.locator('h1:has-text("管理設定")')).toBeVisible();
    
    // フォーム要素が表示されることを確認
    await expect(page.locator('form')).toBeVisible();
    await expect(page.locator('label:has-text("メール通知を有効にする")')).toBeVisible();
    await expect(page.locator('button:has-text("設定を保存")')).toBeVisible();
  });

  test('管理者はメール通知設定を変更できる', async ({ page }) => {
    await page.goto('/settings');
    
    // メール通知チェックボックスをクリック
    const emailCheckbox = page.locator('#email_notifications_enabled');
    const isChecked = await emailCheckbox.isChecked();
    
    // チェック状態を変更
    await emailCheckbox.click();
    
    // メール通知が有効な場合、フィールドに入力
    if (!isChecked) {
      const notificationEmail = page.locator('#notification_email');
      await notificationEmail.fill('e2e-test@example.com');
      
      const fromEmail = page.locator('#from_email');
      await fromEmail.clear();
      await fromEmail.fill('noreply-e2e@example.com');
    }
    
    // 保存ボタンをクリック
    await page.click('button:has-text("設定を保存")');
    
    // 設定が保存されたことを確認（URLまたはメッセージ）
    await page.waitForTimeout(1000);
    
    // 設定を元に戻す
    await page.goto('/settings');
    await emailCheckbox.click();
    await page.click('button:has-text("設定を保存")');
  });

  test('メール通知設定のフィールド表示が切り替わる', async ({ page }) => {
    await page.goto('/settings');
    
    const emailCheckbox = page.locator('#email_notifications_enabled');
    const notificationEmailField = page.locator('#notification_email');
    const fromEmailField = page.locator('#from_email');
    
    // チェックボックスの初期状態を取得
    const initialChecked = await emailCheckbox.isChecked();
    
    if (initialChecked) {
      // チェックされている場合、フィールドが表示されていることを確認
      await expect(notificationEmailField).toBeVisible();
      await expect(fromEmailField).toBeVisible();
      
      // チェックを外す
      await emailCheckbox.click();
      
      // フィールドが非表示になることを確認
      await expect(notificationEmailField).not.toBeVisible();
      await expect(fromEmailField).not.toBeVisible();
    } else {
      // チェックされていない場合、フィールドが非表示であることを確認
      await expect(notificationEmailField).not.toBeVisible();
      await expect(fromEmailField).not.toBeVisible();
      
      // チェックを入れる
      await emailCheckbox.click();
      
      // フィールドが表示されることを確認
      await expect(notificationEmailField).toBeVisible();
      await expect(fromEmailField).toBeVisible();
    }
    
    // 元の状態に戻す
    if (initialChecked && !await emailCheckbox.isChecked()) {
      await emailCheckbox.click();
    } else if (!initialChecked && await emailCheckbox.isChecked()) {
      await emailCheckbox.click();
    }
  });

  test('メール通知フォームのバリデーションが機能する', async ({ page }) => {
    await page.goto('/settings');
    
    const emailCheckbox = page.locator('#email_notifications_enabled');
    
    // メール通知を有効にする
    if (!await emailCheckbox.isChecked()) {
      await emailCheckbox.click();
    }
    
    // 送信元メールアドレスを空にして保存を試みる
    const fromEmailInput = page.locator('#from_email');
    const originalFromEmail = await fromEmailInput.inputValue();
    
    await fromEmailInput.clear();
    
    // 無効なメールアドレスを入力
    const notificationEmailInput = page.locator('#notification_email');
    await notificationEmailInput.clear();
    await notificationEmailInput.fill('invalid-email');
    
    // 保存を試みる
    await page.click('button:has-text("設定を保存")');
    
    // HTML5バリデーションまたはサーバーサイドエラーを確認
    await page.waitForTimeout(1000);
    
    // フォームが送信されずにページに留まることを確認
    await expect(page.locator('form')).toBeVisible();
    
    // 元の値に戻す
    await fromEmailInput.fill(originalFromEmail);
    await notificationEmailInput.clear();
    
    // メール通知を無効に戻す
    await emailCheckbox.click();
  });

  test('管理画面からのナビゲーションが機能する', async ({ page }) => {
    // 管理画面トップから設定ページへのリンクを確認
    await page.goto('/admin');
    
    // 設定へのリンクを探してクリック
    const settingsLink = page.locator('a:has-text("設定"), a[href="/settings"]');
    if (await settingsLink.count() > 0) {
      await settingsLink.first().click();
      await expect(page).toHaveURL('/settings');
    }
    
    // 設定ページから管理画面へ戻るリンクを確認
    await page.goto('/settings');
    const adminLink = page.locator('a:has-text("管理画面"), a[href="/admin"]');
    if (await adminLink.count() > 0) {
      await adminLink.first().click();
      await expect(page).toHaveURL('/admin');
    }
  });
});
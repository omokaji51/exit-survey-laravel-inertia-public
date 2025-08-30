import { test, expect } from '@playwright/test';

test.describe('管理者機能', () => {
  test.beforeEach(async ({ page }) => {
    // 管理者としてログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
  });

  test('管理者は管理画面にアクセスできる', async ({ page }) => {
    await page.goto('/admin');
    
    // 管理画面のタイトルが表示されることを確認
    await expect(page.locator('h1:has-text("管理画面")')).toBeVisible();
    
    // 統計情報が表示されることを確認
    await expect(page.locator('text=総回答数')).toBeVisible();
    await expect(page.locator('text=完了回答数')).toBeVisible();
    await expect(page.locator('text=未完了回答数')).toBeVisible();
  });

  test('管理者は回答一覧を閲覧できる', async ({ page }) => {
    // まず、テストユーザーで回答を作成
    await page.click('button:has-text("ログアウト")');
    
    await page.goto('/register');
    await page.fill('#email', 'admintest1@example.com');
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', '管理テスト');
    await page.fill('#last_name', 'ユーザー１');
    await page.click('button[type="submit"]');
    
    // アンケートに回答
    await page.click('text=アンケート開始');
    await page.click('button:has-text("開始する")');
    await page.click('label:has-text("給与・待遇")');
    await page.click('button:has-text("次へ")');
    await page.click('label:has-text("やや満足")');
    await page.click('button:has-text("次へ")');
    await page.fill('textarea', '管理者テスト用の回答です。');
    await page.click('button:has-text("送信")');
    await page.click('button:has-text("ホームに戻る")');
    
    // ログアウトして管理者でログイン
    await page.click('button:has-text("ログアウト")');
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
    
    // 回答一覧ページへ
    await page.goto('/admin/responses');
    
    // テストユーザーの回答が表示されることを確認
    await expect(page.locator('text=管理テストユーザー１')).toBeVisible();
    await expect(page.locator('text=完了')).toBeVisible();
  });

  test('管理者は回答詳細を確認できる', async ({ page }) => {
    await page.goto('/admin/responses');
    
    // 最初の回答の詳細を見る
    await page.click('button:has-text("詳細")').first();
    
    // 回答詳細が表示されることを確認
    await expect(page.locator('h1:has-text("回答詳細")')).toBeVisible();
    await expect(page.locator('text=回答者情報')).toBeVisible();
    await expect(page.locator('text=回答内容')).toBeVisible();
  });

  test('管理者は回答を削除できる', async ({ page }) => {
    await page.goto('/admin/responses');
    
    // 回答数を記録
    const responseCountBefore = await page.locator('tbody tr').count();
    
    if (responseCountBefore > 0) {
      // 削除ボタンをクリック
      await page.click('button:has-text("削除")').first();
      
      // 確認ダイアログで削除を確定
      await page.click('button:has-text("削除する")');
      
      // 成功メッセージが表示されることを確認
      await expect(page.locator('text=回答を削除しました')).toBeVisible();
      
      // 回答数が減っていることを確認
      const responseCountAfter = await page.locator('tbody tr').count();
      expect(responseCountAfter).toBe(responseCountBefore - 1);
    }
  });

  test('管理者は設定を変更できる', async ({ page }) => {
    await page.goto('/settings');
    
    // 設定画面が表示されることを確認
    await expect(page.locator('h1:has-text("設定")')).toBeVisible();
    
    // フォームフィールドが存在することを確認
    await expect(page.locator('label:has-text("サイト名")')).toBeVisible();
    await expect(page.locator('label:has-text("管理者メールアドレス")')).toBeVisible();
    
    // 設定を変更
    const siteNameInput = page.locator('input[name="site_name"]');
    await siteNameInput.clear();
    await siteNameInput.fill('E2Eテストシステム');
    
    // 保存ボタンをクリック
    await page.click('button:has-text("保存")');
    
    // 成功メッセージが表示されることを確認
    await expect(page.locator('text=設定を更新しました')).toBeVisible();
  });

  test('一般ユーザーは管理画面にアクセスできない', async ({ page }) => {
    // ログアウト
    await page.click('button:has-text("ログアウト")');
    
    // 一般ユーザーでログイン
    await page.goto('/register');
    await page.fill('#email', 'normaluser@example.com');
    await page.fill('#password', 'password123');
    await page.fill('#password_confirmation', 'password123');
    await page.fill('#first_name', '一般');
    await page.fill('#last_name', 'ユーザー');
    await page.click('button[type="submit"]');
    
    // 管理画面にアクセスしようとする
    await page.goto('/admin');
    
    // 403エラーページが表示されることを確認
    await expect(page.locator('text=403')).toBeVisible();
    await expect(page.locator('text=管理者権限が必要です')).toBeVisible();
  });
});
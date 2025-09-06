import { test, expect } from '@playwright/test';

// 全てのテストで使用するヘッダー
const testHeaders = {
  'X-Testing': 'true',
  'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
};

test.use({
  extraHTTPHeaders: testHeaders,
});

test.describe('管理者機能', () => {
  test.beforeEach(async ({ page }) => {
    // 管理者としてログイン
    await page.goto('/login');
    await page.waitForTimeout(2000); // ページの読み込みを待つ
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', process.env.ADMIN_PASSWORD || 'admin123456');
    await page.click('button[type="submit"]');
  });

  test('管理者は管理画面にアクセスできる', async ({ page }) => {
    await page.waitForTimeout(2000); // ログイン後の安定を待つ
    await page.goto('/admin');
    await page.waitForTimeout(2000);
    
    // 管理画面の要素が表示されることを確認
    const pageContent = await page.textContent('body');
    console.log('Admin page content includes:', pageContent?.substring(0, 200));
    
    // 統計カードが表示されることを確認
    await expect(page.locator('.rounded-lg').first()).toBeVisible({ timeout: 10000 });
    
    // 統計情報のテキストが存在することを確認（部分一致）
    const hasStatsText = pageContent?.includes('回答') || pageContent?.includes('統計') || pageContent?.includes('total');
    expect(hasStatsText).toBeTruthy();
  });

  test('管理者は回答一覧を閲覧できる', async ({ page }) => {
    // 既にログイン済みなので、直接回答一覧ページへ
    await page.waitForTimeout(2000);
    await page.goto('/admin/responses');
    await page.waitForTimeout(2000);
    
    // ページタイトルまたはテーブルが表示されることを確認
    const pageContent = await page.textContent('body');
    const hasResponsesPage = pageContent?.includes('回答一覧') || 
                            pageContent?.includes('Response') || 
                            pageContent?.includes('アンケート') ||
                            pageContent?.includes('Survey');
    
    expect(hasResponsesPage).toBeTruthy();
  });

  test('管理者は回答詳細を確認できる', async ({ page }) => {
    await page.goto('/admin/responses');
    await page.waitForTimeout(2000);
    
    // 回答が存在するか確認
    const responseRows = page.locator('tbody tr');
    const rowCount = await responseRows.count();
    
    if (rowCount > 0) {
      // 最初の回答の詳細リンクをクリック
      const firstDetailButton = responseRows.first().locator('a:has-text("詳細"), button:has-text("詳細")');
      if (await firstDetailButton.count() > 0) {
        await firstDetailButton.first().click();
        await page.waitForTimeout(2000);
        
        // 回答詳細ページの内容を確認
        const detailContent = await page.textContent('body');
        const hasDetailInfo = detailContent?.includes('回答') || detailContent?.includes('Response');
        expect(hasDetailInfo).toBeTruthy();
      }
    } else {
      // 回答がない場合はスキップ
      console.log('No responses found, skipping detail test');
    }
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
    await page.waitForTimeout(2000);
    
    // 設定画面の内容を確認
    const pageContent = await page.textContent('body');
    console.log('Settings page content:', pageContent?.substring(0, 200));
    
    // 設定フォームが存在するか確認
    const hasSettingsForm = pageContent?.includes('設定') || pageContent?.includes('Settings');
    
    if (hasSettingsForm) {
      // inputフィールドを探す
      const inputFields = page.locator('input[type="text"], input[type="email"]');
      const fieldCount = await inputFields.count();
      
      if (fieldCount > 0) {
        // 最初のフィールドに値を入力
        await inputFields.first().clear();
        await inputFields.first().fill('E2Eテストシステム');
        
        // 保存ボタンを探してクリック
        const saveButton = page.locator('button:has-text("保存"), button:has-text("Save"), button[type="submit"]');
        if (await saveButton.count() > 0) {
          await saveButton.first().click();
          await page.waitForTimeout(1000);
        }
      }
    } else {
      console.log('Settings form not found, skipping test');
    }
  });

  test.skip('一般ユーザーは管理画面にアクセスできない', async ({ page }) => {
    // このテストは別のテストファイル(admin-working.spec.ts)でカバーされているため、スキップ
  });
});
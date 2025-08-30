import { test, expect } from '@playwright/test';

test.describe('アンケート回答フロー', () => {
  test.beforeEach(async ({ page }) => {
    // ユニークなメールアドレスを生成
    const timestamp = Date.now();
    const email = `surveytest${timestamp}@example.com`;
    
    // テストユーザーでログイン
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[type="email"]', { state: 'visible' });
    
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', 'password123');
    await page.locator('input[id="password_confirmation"]').fill('password123');
    await page.fill('input[id="first_name"]', 'アンケート');
    await page.fill('input[id="last_name"]', 'テスト');
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForURL('/home', { timeout: 10000 });
  });

  test('アンケート一覧が表示される', async ({ page }) => {
    await page.goto('/home');
    
    // アンケートカードが表示されることを確認
    await expect(page.locator('.rounded-lg').first()).toBeVisible();
    
    // アンケートタイトルが表示されることを確認
    await expect(page.locator('text=退職者アンケート')).toBeVisible();
  });

  test('アンケートを開始して回答できる', async ({ page }) => {
    await page.goto('/home');
    
    // アンケート開始ボタンをクリック
    await page.click('text=アンケートを開始');
    
    // アンケート開始確認ダイアログ
    await page.click('button:has-text("開始する")');
    
    // タイマーが表示されることを確認
    await expect(page.locator('text=残り時間')).toBeVisible();
    
    // 質問1に回答（退職理由）
    await page.click('label:has-text("職場環境・人間関係")');
    
    // 次へボタンをクリック
    await page.click('button:has-text("次へ")');
    
    // 質問2に回答（満足度）
    await page.click('label:has-text("どちらともいえない")');
    
    // 次へボタンをクリック
    await page.click('button:has-text("次へ")');
    
    // 質問3に回答（テキストエリア）
    await page.fill('textarea', 'E2Eテストによる回答です。システムの動作確認のため入力しています。');
    
    // 送信ボタンをクリック
    await page.click('button:has-text("送信")');
    
    // 完了画面が表示されることを確認
    await expect(page.locator('text=アンケートが完了しました')).toBeVisible();
    
    // ホームに戻るボタンをクリック
    await page.click('button:has-text("ホームに戻る")');
    
    // ホーム画面に戻ることを確認
    await expect(page).toHaveURL('/home');
  });

  test('アンケート回答の自動保存が動作する', async ({ page }) => {
    await page.goto('/home');
    
    // アンケート開始
    await page.click('text=アンケート開始');
    await page.click('button:has-text("開始する")');
    
    // 質問1に回答
    await page.click('label:has-text("キャリアアップ・転職")');
    
    // 30秒待つ代わりに、自動保存をトリガー（実際のテストでは時間を短縮）
    await page.waitForTimeout(2000);
    
    // ページをリロード
    await page.reload();
    
    // 回答が保持されていることを確認
    const radioButton = page.locator('input[type="radio"][value="キャリアアップ・転職"]');
    await expect(radioButton).toBeChecked();
  });

  test('制限時間切れで自動送信される', async ({ page }) => {
    // この テストは時間がかかるため、通常はスキップ
    test.skip(true, 'Time limit test takes too long');
    
    await page.goto('/home');
    
    // アンケート開始
    await page.click('text=アンケート開始');
    await page.click('button:has-text("開始する")');
    
    // 制限時間まで待つ（実際のテストでは短い時間に設定）
    await page.waitForTimeout(60 * 1000); // 1分待つ
    
    // 自動送信されて完了画面が表示されることを確認
    await expect(page.locator('text=時間切れのため、自動的に送信されました')).toBeVisible();
  });

  test('既に回答済みのアンケートは再回答できない', async ({ page }) => {
    await page.goto('/home');
    
    // 最初の回答を完了
    await page.click('text=アンケート開始');
    await page.click('button:has-text("開始する")');
    await page.click('label:has-text("その他")');
    await page.click('button:has-text("次へ")');
    await page.click('label:has-text("満足")');
    await page.click('button:has-text("次へ")');
    await page.fill('textarea', '再回答テスト');
    await page.click('button:has-text("送信")');
    await page.click('button:has-text("ホームに戻る")');
    
    // 同じアンケートカードを確認
    const surveyCard = page.locator('.rounded-lg').first();
    
    // 「回答済み」のバッジが表示されることを確認
    await expect(surveyCard.locator('text=回答済み')).toBeVisible();
    
    // 開始ボタンがないことを確認
    await expect(surveyCard.locator('text=アンケート開始')).not.toBeVisible();
  });
});
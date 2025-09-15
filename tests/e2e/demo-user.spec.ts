import { test, expect } from '@playwright/test';

test.describe('デモユーザー機能', () => {
  const demoEmail = 'demo@example.com';
  const demoPassword = 'demo1234';

  test.beforeEach(async ({ page }) => {
    // ログインページへアクセス
    await page.goto('/login');
  });

  test('デモユーザーでログインできる', async ({ page }) => {
    // ログインフォームに入力
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    
    // ホーム画面へリダイレクトされることを確認
    await page.waitForURL('**/home');
    
    // デモユーザーモードの警告が表示されることを確認
    await expect(page.locator('text=デモユーザーモード')).toBeVisible();
    await expect(page.locator('text=簡易版アンケート（5問）のみ回答可能です')).toBeVisible();
    await expect(page.locator('text=回答データは終了時またはログアウト時に自動削除されます')).toBeVisible();
    await expect(page.locator('text=5分以内に回答を完了してください')).toBeVisible();
  });

  test('デモユーザーは簡易版アンケートのみ表示される', async ({ page }) => {
    // デモユーザーでログイン
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // アンケート一覧を確認
    const surveyCards = page.locator('.space-y-4 > div');
    const surveyCount = await surveyCards.count();
    
    // 簡易版（5問）のアンケートのみが表示されることを確認
    for (let i = 0; i < surveyCount; i++) {
      const surveyTitle = await surveyCards.nth(i).locator('[data-testid^="text-survey-title-"]').textContent();
      expect(surveyTitle).toContain('5問');
    }
    
    // 通常版（15問）のアンケートが表示されないことを確認
    const regularSurvey = page.locator('text=15問');
    await expect(regularSurvey).not.toBeVisible();
  });

  test('デモユーザーはアンケート画面で警告メッセージが表示される', async ({ page }) => {
    // デモユーザーでログイン
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // アンケートを開始
    const startButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await startButton.click();
    
    // アンケート画面で警告メッセージが表示されることを確認
    await expect(page.locator('text=デモユーザーモード')).toBeVisible();
    await expect(page.locator('text=5分以内に回答を完了してください')).toBeVisible();
  });

  test('デモユーザーの回答データはログアウト時に削除される', async ({ page }) => {
    // デモユーザーでログイン
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // アンケートを開始
    const startButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await startButton.click();
    
    // アンケート画面が表示されることを確認
    await expect(page.locator('[data-testid="button-next-question"], [data-testid="button-complete"]')).toBeVisible({ timeout: 5000 });
    
    // ホーム画面に戻る
    await page.goto('/home');
    await page.waitForURL('**/home');
    
    // ホーム画面でログアウト（データがクリアされる）
    await page.click('[data-testid="button-logout"]');
    await page.waitForURL('**/');
    
    // 再度ログイン
    await page.goto('/login');
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // アンケートが未回答状態であることを確認（完了済みではない）
    const completedStatus = page.locator('text=回答済み');
    await expect(completedStatus).not.toBeVisible();
    
    // アンケート開始ボタンが表示されることを確認
    const newStartButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await expect(newStartButton).toBeVisible();
  });

  test.skip('デモユーザーはアンケート完了後にデータが削除される', async ({ page }) => {
    // このテストは実際のアンケート完了フローをテストするため、
    // より詳細な実装が必要です。現在はスキップします。
    
    // TODO: 実際のアンケート回答フローを完全にシミュレートする必要があります
  });

  test('デモユーザーは管理画面にアクセスできない', async ({ page }) => {
    // デモユーザーでログイン
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // 管理画面へのリンクが表示されないことを確認
    const adminLink = page.locator('text=管理画面');
    await expect(adminLink).not.toBeVisible();
    
    // 直接管理画面にアクセスしようとする
    await page.goto('/admin');
    
    // ホーム画面にリダイレクトされることを確認
    await page.waitForURL('**/home');
  });

  test('デモユーザーは繰り返しアンケートに回答できる', async ({ page }) => {
    // デモユーザーでログイン
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // 1回目のアンケートを開始できることを確認
    let startButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
    
    // アンケートを開始
    await startButton.click();
    await expect(page.locator('[data-testid="button-next-question"], [data-testid="button-complete"]')).toBeVisible({ timeout: 5000 });
    
    // ホーム画面に戻る
    await page.goto('/home');
    await page.waitForURL('**/home');
    
    // ログアウト（途中でログアウトすることで回答データがクリアされる）
    await page.click('[data-testid="button-logout"]');
    await page.waitForURL('**/');
    
    // 再度ログイン
    await page.goto('/login');
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // 2回目のアンケートが開始できることを確認（回答済みでないこと）
    startButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await expect(startButton).toBeVisible();
    await expect(startButton).toBeEnabled();
    
    // 回答済みマークが表示されていないことを確認
    const completedStatus = page.locator('text=回答済み');
    await expect(completedStatus).not.toBeVisible();
  });
});

test.describe('デモユーザー5分タイムアウト', () => {
  test.setTimeout(360000); // 6分のタイムアウトを設定
  
  test.skip('デモユーザーは5分後に自動ログアウトされる', async ({ page }) => {
    // このテストは実際に5分待つ必要があるため、通常はスキップ
    // 必要に応じて手動で実行
    
    const demoEmail = 'demo@example.com';
    const demoPassword = 'demo1234';
    
    // デモユーザーでログイン
    await page.goto('/login');
    await page.fill('#email', demoEmail);
    await page.fill('#password', demoPassword);
    await page.click('button[type="submit"]');
    await page.waitForURL('**/home');
    
    // アンケートを開始
    const startButton = page.locator('[data-testid^="button-start-survey-"]').first();
    await startButton.click();
    
    // 5分間待つ
    await page.waitForTimeout(5 * 60 * 1000 + 5000); // 5分5秒
    
    // ログイン画面にリダイレクトされていることを確認
    await expect(page).toHaveURL(/.*\/login/);
  });
});
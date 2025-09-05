import { test, expect } from '@playwright/test';

test.describe('Quick Test Survey Flow', () => {
  test('should allow user to complete 5-question quick test survey', async ({ page }) => {
    // ログインページに移動
    await page.goto('http://localhost:8080/login');
    
    // テストユーザーでログイン
    await page.fill('#email', 'quicktest@example.com');
    await page.fill('#password', 'test1234');
    await page.click('button[type="submit"]');
    
    // ログイン後の遷移を待つ
    await page.waitForNavigation({ waitUntil: 'networkidle' });
    
    // エラーメッセージをチェック
    const errorElement = await page.locator('.text-red-500').first();
    if (await errorElement.isVisible()) {
      const errorText = await errorElement.textContent();
      console.error('Login error:', errorText);
    }
    
    // ダッシュボードに遷移することを確認
    await expect(page).toHaveURL('http://localhost:8080/home');
    
    // アンケート一覧が表示されることを確認
    await expect(page.locator('text=動作確認用退職者アンケート（5問）')).toBeVisible();
    
    // 5問のアンケートの「アンケートを開始」ボタンを直接クリック
    const quickSurvey = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]').first();
    await quickSurvey.locator('button:has-text("アンケートを開始")').click();
    
    
    // 質問1: 退職を決意した主な理由
    await expect(page.locator('text=退職を決意した主な理由を教えてください。')).toBeVisible();
    await page.waitForTimeout(1000); // フォームの読み込みを待つ
    // ラジオボタンの選択肢全体（divコンテナ）をクリック
    await page.locator('div.flex.items-center').filter({ hasText: 'キャリアアップのため' }).click();
    await page.click('button:has-text("次へ")');
    
    // 質問2: 在職中に最も満足していた点
    await expect(page.locator('text=在職中に最も満足していた点は何ですか？')).toBeVisible();
    await page.waitForTimeout(1000); // フォームの読み込みを待つ
    
    // デバッグ用にスクリーンショットを撮る
    await page.screenshot({ path: 'test-results/question-2-page.png', fullPage: true });
    
    // すべてのinputフィールドをログ出力
    const inputs = await page.locator('input').count();
    console.log(`Found ${inputs} input fields`);
    
    // テキスト入力フィールドを探す
    const textInput = page.locator('input[type="text"]').first();
    await textInput.fill('チームメンバーとの協力関係が良好でした。');
    await page.click('button:has-text("次へ")');
    
    // 質問3: 福利厚生の満足度
    await expect(page.locator('text=会社の福利厚生についての満足度を教えてください。')).toBeVisible();
    await page.locator('div.flex.items-center').filter({ hasText: '満足' }).nth(0).click();
    await page.click('button:has-text("次へ")');
    
    // 質問4: 上司との関係性
    await expect(page.locator('text=上司との関係性はいかがでしたか？')).toBeVisible();
    await page.locator('div.flex.items-center').filter({ hasText: '良い' }).nth(0).click();
    await page.click('button:has-text("次へ")');
    
    // 質問5: 改善点についての意見（任意）
    await expect(page.locator('text=今後の会社の改善点について、ご意見があればお聞かせください。')).toBeVisible();
    await page.fill('textarea', 'リモートワークの選択肢を増やすと良いと思います。');
    
    // アンケートを完了
    await page.click('button:has-text("完了")');
    
    // 完了メッセージを確認
    await expect(page.locator('text=アンケートにご回答いただきありがとうございました')).toBeVisible();
    
    // OKボタンをクリックしてダッシュボードに戻る
    await page.click('button:has-text("OK")');
    
    // ダッシュボードに戻ることを確認
    await expect(page).toHaveURL('http://localhost:8080/home');
  });

  test('should prevent re-taking completed survey', async ({ page }) => {
    // ログインページに移動
    await page.goto('http://localhost:8080/login');
    
    // 同じテストユーザーでログイン
    await page.fill('#email', 'quicktest@example.com');
    await page.fill('#password', 'test1234');
    await page.click('button[type="submit"]');
    
    // ダッシュボードに遷移
    await expect(page).toHaveURL('http://localhost:8080/home');
    
    // 完了したアンケートの「アンケートを開始」ボタンをクリック
    const quickSurvey2 = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]').first();
    await quickSurvey2.locator('button:has-text("アンケートを開始")').click();
    
    // 既に回答済みのメッセージが表示されることを確認
    await expect(page.locator('text=このアンケートは既に回答済みです。')).toBeVisible();
  });

  test('should handle CSRF token correctly throughout survey', async ({ page }) => {
    // 新しいユーザーでテスト
    await page.goto('http://localhost:8080/login');
    
    await page.fill('#email', 'test2@example.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    
    await expect(page).toHaveURL('http://localhost:8080/home');
    
    // ネットワークリクエストを監視
    const startRequest = page.waitForResponse(response => 
      response.url().includes('/survey/') && 
      response.url().includes('/start') && 
      response.status() === 200
    );
    
    // 5問のアンケートの「アンケートを開始」ボタンをクリック
    const quickSurvey3 = page.locator('h3:has-text("動作確認用退職者アンケート（5問）")').locator('xpath=ancestor::div[contains(@class, "border")]').first();
    await quickSurvey3.locator('button:has-text("アンケートを開始")').click();
    
    // CSRFトークンが正しく処理されていることを確認（419エラーが発生しない）
    const response = await startRequest;
    expect(response.status()).toBe(200);
    
    // 最初の質問が表示されることを確認
    await expect(page.locator('text=退職を決意した主な理由を教えてください。')).toBeVisible();
  });
});
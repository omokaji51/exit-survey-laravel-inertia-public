import { test, expect } from '@playwright/test';

test.describe('Survey Submission Test', () => {
  test('アンケート回答が正しく保存される', async ({ page }) => {
    // 1. テスト用ユーザーでログイン
    await page.goto('/login');
    await page.fill('#email', 'test1@example.com');
    await page.fill('#password', 'password123');
    await page.click('button[type="submit"]');
    
    // ログイン成功を確認
    await page.waitForURL(/\/home/);
    
    // 2. 動作確認用5問アンケートを見つけて開始
    await page.waitForTimeout(2000);
    
    // ページの内容をデバッグ
    const pageText = await page.textContent('body');
    console.log('Page text includes 5問?', pageText?.includes('5問'));
    console.log('Page text includes 動作確認?', pageText?.includes('動作確認'));
    
    // 開始ボタンを直接クリック（2番目のアンケートとして）
    const startButtons = page.locator('a[href^="/survey/"]:has-text("開始")');
    const buttonCount = await startButtons.count();
    console.log('Start buttons found:', buttonCount);
    
    if (buttonCount >= 2) {
      // 2番目の開始ボタン（5問のアンケート）をクリック
      await startButtons.nth(1).click();
    } else if (buttonCount === 1) {
      // 1つしかない場合は最初のボタンをクリック
      await startButtons.first().click();
    } else {
      throw new Error('No start button found');
    }
    
    // アンケート画面に遷移
    await page.waitForURL(/\/survey\/\d+/);
    
    // アンケートの読み込みを待つ
    await page.waitForTimeout(3000);
    
    // デバッグ: ページの内容を確認
    const pageContent = await page.textContent('body');
    console.log('Page content preview:', pageContent?.substring(0, 500));
    
    // 3. 各質問に回答
    // 質問1: ラジオボタン（退職理由）
    const question1 = page.locator('text=退職を決意した主な理由を教えてください。').first();
    await expect(question1).toBeVisible({ timeout: 10000 });
    await page.locator('input[type="radio"][value="キャリアアップのため"]').click();
    
    // 次へボタンをクリック
    await page.locator('button:has-text("次へ")').click();
    await page.waitForTimeout(500);
    
    // 質問2: テキスト入力（満足していた点）
    const question2 = page.locator('text=在職中に最も満足していた点は何ですか？').first();
    await expect(question2).toBeVisible();
    await page.fill('input[type="text"]', 'チームの雰囲気が良かった');
    
    await page.locator('button:has-text("次へ")').click();
    await page.waitForTimeout(500);
    
    // 質問3: ラジオボタン（福利厚生満足度）
    const question3 = page.locator('text=会社の福利厚生についての満足度を教えてください。').first();
    await expect(question3).toBeVisible();
    await page.locator('input[type="radio"][value="満足"]').click();
    
    await page.locator('button:has-text("次へ")').click();
    await page.waitForTimeout(500);
    
    // 質問4: ラジオボタン（上司との関係）
    const question4 = page.locator('text=上司との関係性はいかがでしたか？').first();
    await expect(question4).toBeVisible();
    await page.locator('input[type="radio"][value="良い"]').click();
    
    await page.locator('button:has-text("次へ")').click();
    await page.waitForTimeout(500);
    
    // 質問5: テキストエリア（改善点）
    const question5 = page.locator('text=今後の会社の改善点について、ご意見があればお聞かせください。').first();
    await expect(question5).toBeVisible();
    await page.fill('textarea', 'リモートワークの選択肢を増やしてほしい');
    
    // 4. アンケートを送信
    await page.locator('button:has-text("送信")').click();
    
    // 5. 完了モーダルが表示されることを確認
    const completionModal = page.locator('text=アンケートが完了しました');
    await expect(completionModal).toBeVisible({ timeout: 10000 });
    
    // 6. ホームに戻るボタンをクリック
    await page.locator('button:has-text("ホームに戻る")').click();
    
    // 7. ホーム画面で完了済みと表示されることを確認
    await page.waitForURL(/\/home/);
    const completedStatus = page.locator('text=回答済み').first();
    await expect(completedStatus).toBeVisible();
    
    console.log('アンケート回答の送信と保存が正常に完了しました');
  });
  
  test('回答データがデータベースに保存されているか確認', async ({ page }) => {
    // 最初のテストが完了してから実行する
    await page.waitForTimeout(2000);
    
    // 管理者でログイン
    await page.goto('/login');
    await page.fill('#email', 'admin@example.com');
    await page.fill('#password', 'admin123456');
    await page.click('button[type="submit"]');
    
    // 管理画面に遷移
    await page.waitForURL(/\/admin/);
    
    // 回答一覧へ移動
    await page.click('a:has-text("回答一覧")');
    await page.waitForURL(/\/admin\/responses/);
    await page.waitForTimeout(2000);
    
    // デバッグ: ページの内容を確認
    const tableContent = await page.textContent('table');
    console.log('Table content:', tableContent);
    
    // test1@example.comの回答が存在することを確認
    const testUserResponse = page.locator('td:has-text("test1@example.com")').first();
    await expect(testUserResponse).toBeVisible({ timeout: 10000 });
    
    // 回答の詳細を確認
    const detailButton = testUserResponse.locator('..').locator('button:has-text("詳細")');
    await detailButton.click();
    
    // 回答詳細画面で保存された回答を確認
    await page.waitForURL(/\/admin\/responses\/\d+/);
    
    // 各回答が正しく表示されていることを確認
    await expect(page.locator('text=キャリアアップのため')).toBeVisible();
    await expect(page.locator('text=チームの雰囲気が良かった')).toBeVisible();
    await expect(page.locator('text=満足')).toBeVisible();
    await expect(page.locator('text=良い')).toBeVisible();
    await expect(page.locator('text=リモートワークの選択肢を増やしてほしい')).toBeVisible();
    
    console.log('データベースに回答が正しく保存されていることを確認しました');
  });
});
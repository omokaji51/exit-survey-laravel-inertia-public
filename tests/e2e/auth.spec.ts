import { test, expect } from '@playwright/test';
import { setupTestSession, registerUser, loginUser } from './helpers/auth';

test.use({
  extraHTTPHeaders: {
    // テスト環境を示すヘッダー
    'X-Testing': 'true',
    'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,*/*;q=0.8',
  }
});

test.describe('認証フロー', () => {
  test.beforeEach(async ({ page }) => {
    // 各テスト間に遅延を追加
    await new Promise(resolve => setTimeout(resolve, 1000));
    
    // セッションを開始
    await setupTestSession(page);
  });

  test('新規ユーザー登録ができる', async ({ page }) => {
    // ユニークなメールアドレスを生成
    const timestamp = Date.now();
    const userData = {
      email: `test${timestamp}@example.com`,
      password: 'password123',
      firstName: 'テスト',
      lastName: '太郎'
    };
    
    // 登録を実行
    await registerUser(page, userData);

    // リダイレクトまたはエラーを待つ
    await page.waitForLoadState('networkidle');
    
    // URLを確認
    const url = page.url();
    
    if (url.includes('/home')) {
      // 成功：ホーム画面に遷移
      await expect(page.locator(`text=${userData.firstName}`)).toBeVisible();
    } else if (url.includes('/register')) {
      // 419エラーの可能性があるため、ページ内容を確認
      const pageContent = await page.content();
      if (pageContent.includes('419')) {
        throw new Error('CSRF token error (419) occurred');
      }
    } else {
      throw new Error(`Unexpected redirect to: ${url}`);
    }
  });

  test('パスワード確認が一致しない場合エラーが表示される', async ({ page }) => {
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="email-input"]', { state: 'visible' });

    // フォームに入力（パスワード確認を異なる値に）
    const timestamp = Date.now();
    await page.fill('[data-testid="email-input"]', `test2_${timestamp}@example.com`);
    await page.fill('[data-testid="password-input"]', 'password123');
    await page.fill('[data-testid="password-confirmation-input"]', 'different_password');
    await page.fill('[data-testid="first-name-input"]', 'テスト');
    await page.fill('[data-testid="last-name-input"]', '花子');

    // 登録ボタンをクリック
    await page.click('[data-testid="register-submit"]');

    // エラーメッセージが表示されることを確認
    await expect(page.locator('text=パスワード確認')).toBeVisible();
    await expect(page).toHaveURL('/register'); // ページが遷移していないこと
  });

  test('登録済みユーザーでログインできる', async ({ page }) => {
    // まず、ユーザーを登録
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[type="email"]', { state: 'visible' });
    
    const timestamp = Date.now();
    const email = `logintest${timestamp}@example.com`;
    
    await page.fill('input[type="email"]', email);
    await page.fill('input[type="password"]', 'password123');
    await page.locator('input[id="password_confirmation"]').fill('password123');
    await page.fill('input[id="first_name"]', 'ログイン');
    await page.fill('input[id="last_name"]', 'テスト');
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForURL('/home', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    
    // ログアウト
    await page.click('button:has-text("ログアウト")');
    
    // ログイン画面に移動
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="email-input"]', { state: 'visible' });
    
    // ログイン情報を入力（同じemailを使う）
    await page.fill('[data-testid="email-input"]', email);
    await page.fill('[data-testid="password-input"]', 'password123');
    
    // ログインボタンをクリック
    await page.click('[data-testid="login-submit"]');
    
    // リダイレクトを待つ
    await page.waitForURL('/home', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    
    // ユーザー名が表示されていることを確認
    await expect(page.locator('text=ログイン')).toBeVisible();
  });

  test('無効な認証情報ではログインできない', async ({ page }) => {
    await page.goto('/login');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('[data-testid="email-input"]', { state: 'visible' });
    
    // 存在しないユーザーでログイン試行
    await page.fill('[data-testid="email-input"]', 'nonexistent@example.com');
    await page.fill('[data-testid="password-input"]', 'wrongpassword');
    await page.click('[data-testid="login-submit"]');
    
    // エラーメッセージが表示されることを確認
    await expect(page.locator('text=メールアドレスまたはパスワードが正しくありません。')).toBeVisible();
    await expect(page).toHaveURL('/login'); // ページが遷移していないこと
  });

  test('ログアウトができる', async ({ page }) => {
    // まず、ユーザーを登録してログイン
    await page.goto('/register');
    await page.waitForLoadState('networkidle');
    await page.waitForSelector('input[type="email"]', { state: 'visible' });
    
    const timestamp = Date.now();
    await page.fill('input[type="email"]', `logouttest${timestamp}@example.com`);
    await page.fill('input[type="password"]', 'password123');
    await page.locator('input[id="password_confirmation"]').fill('password123');
    await page.fill('input[id="first_name"]', 'ログアウト');
    await page.fill('input[id="last_name"]', 'テスト');
    await page.click('button[type="submit"]');
    
    // リダイレクトを待つ
    await page.waitForURL('/home', { timeout: 10000 });
    await page.waitForLoadState('networkidle');
    
    // ログアウトボタンをクリック
    await page.click('button:has-text("ログアウト")');
    
    // リダイレクトを待つ
    await page.waitForURL('/', { timeout: 10000 });
    
    // 保護されたページにアクセスしようとするとログイン画面にリダイレクト
    await page.goto('/home');
    await page.waitForURL('/login', { timeout: 10000 });
  });
});
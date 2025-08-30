import { Page } from '@playwright/test';

export async function setupTestSession(page: Page) {
  // まずトップページにアクセスしてセッションを開始
  await page.goto('/');
  
  // CSRFトークンを取得
  const csrfToken = await page.evaluate(() => {
    const meta = document.querySelector('meta[name="csrf-token"]');
    return meta ? meta.getAttribute('content') : null;
  });
  
  if (!csrfToken) {
    throw new Error('CSRF token not found');
  }
  
  // セッションクッキーが設定されるまで待つ
  await page.waitForLoadState('networkidle');
  
  return csrfToken;
}

export async function loginUser(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  
  // フォームに入力
  await page.fill('[data-testid="email-input"]', email);
  await page.fill('[data-testid="password-input"]', password);
  
  // ログインボタンをクリック
  await page.click('[data-testid="login-submit"]');
}

export async function registerUser(page: Page, userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  await page.goto('/register');
  await page.waitForLoadState('networkidle');
  
  // フォームに入力
  await page.fill('[data-testid="email-input"]', userData.email);
  await page.fill('[data-testid="password-input"]', userData.password);
  await page.fill('[data-testid="password-confirmation-input"]', userData.password);
  await page.fill('[data-testid="first-name-input"]', userData.firstName);
  await page.fill('[data-testid="last-name-input"]', userData.lastName);
  
  // 登録ボタンをクリック
  await page.click('[data-testid="register-submit"]');
}
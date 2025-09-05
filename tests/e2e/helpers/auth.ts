import { Page } from '@playwright/test';

export async function login(page: Page, email: string, password: string) {
  await page.goto('/login');
  await page.waitForLoadState('networkidle');
  
  // CSRFトークンを含むページが読み込まれるのを待つ
  await page.waitForSelector('#email', { state: 'visible' });
  
  await page.fill('#email', email);
  await page.fill('#password', password);
  
  // フォーム送信
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.click('button[type="submit"]')
  ]);
  
  // ログイン後のリダイレクトを待つ
  await page.waitForTimeout(1000);
}

export async function register(page: Page, userData: {
  email: string;
  password: string;
  firstName: string;
  lastName: string;
}) {
  await page.goto('/register');
  await page.waitForLoadState('networkidle');
  
  // フォームが読み込まれるのを待つ
  await page.waitForSelector('#email', { state: 'visible' });
  
  await page.fill('#email', userData.email);
  await page.fill('#password', userData.password);
  await page.fill('#password_confirmation', userData.password);
  await page.fill('#first_name', userData.firstName);
  await page.fill('#last_name', userData.lastName);
  
  // フォーム送信
  await Promise.all([
    page.waitForNavigation({ waitUntil: 'domcontentloaded' }),
    page.click('button[type="submit"]')
  ]);
  
  // 登録後のリダイレクトを待つ
  await page.waitForTimeout(1000);
}

export async function logout(page: Page) {
  // ログアウトボタンをクリック
  await page.click('button:has-text("ログアウト")');
  await page.waitForTimeout(1000);
}
EOF < /dev/null
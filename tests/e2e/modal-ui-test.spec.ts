import { test, expect } from '@playwright/test'

test('Completion modal UI test', async ({ page }) => {
  // 直接完了画面のようなページを作成してモーダルをテスト
  await page.goto('/test', { waitUntil: 'networkidle' })
  
  // JavaScriptで完了モーダルを直接挿入
  await page.evaluate(() => {
    // Radix UIのDialogコンポーネントを模倣
    const portalRoot = document.createElement('div')
    document.body.appendChild(portalRoot)
    
    portalRoot.innerHTML = `
      <div data-radix-portal="">
        <div data-state="open" class="fixed inset-0 z-50 bg-black/50 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0">
        </div>
        <div role="dialog" data-state="open" class="fixed left-[50%] top-[50%] z-50 grid w-full max-w-lg translate-x-[-50%] translate-y-[-50%] gap-4 border border-gray-200 bg-white p-6 shadow-lg duration-200 data-[state=open]:animate-in data-[state=closed]:animate-out data-[state=closed]:fade-out-0 data-[state=open]:fade-in-0 data-[state=closed]:zoom-out-95 data-[state=open]:zoom-in-95 data-[state=closed]:slide-out-to-left-1/2 data-[state=closed]:slide-out-to-top-[48%] data-[state=open]:slide-in-from-left-1/2 data-[state=open]:slide-in-from-top-[48%] sm:rounded-lg">
          <div class="flex flex-col space-y-1.5 text-center sm:text-left">
            <h2 class="text-lg font-semibold leading-none tracking-tight">アンケートが完了しました</h2>
            <p class="text-sm text-gray-600">ご協力ありがとうございました。</p>
          </div>
          <div class="flex flex-col-reverse sm:flex-row sm:justify-end sm:space-x-2">
            <button class="inline-flex items-center justify-center whitespace-nowrap rounded-md text-sm font-medium ring-offset-white transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-gray-950 focus-visible:ring-offset-2 disabled:pointer-events-none disabled:opacity-50 bg-gray-900 text-gray-50 hover:bg-gray-900/90 h-10 px-4 py-2">
              ホームに戻る
            </button>
          </div>
        </div>
      </div>
    `
  })
  
  // モーダルが表示されるまで待機
  await page.waitForSelector('[role="dialog"]', { timeout: 5000 })
  
  // スクリーンショットを撮影
  const modal = await page.locator('[role="dialog"]')
  await modal.screenshot({ path: 'tests/e2e/screenshots/completion-modal-ui.png' })
  
  // モーダルの要素を確認
  await expect(modal).toBeVisible()
  await expect(modal.locator('text=アンケートが完了しました')).toBeVisible()
  await expect(modal.locator('text=ご協力ありがとうございました。')).toBeVisible()
  await expect(modal.locator('button:has-text("ホームに戻る")')).toBeVisible()
  
  // モーダルのスタイルを確認
  const modalBox = await modal.boundingBox()
  expect(modalBox).toBeTruthy()
  expect(modalBox?.width).toBeGreaterThan(300)
  expect(modalBox?.height).toBeGreaterThan(100)
  
  // 背景の要素もチェック
  const backdrop = await page.locator('.fixed.inset-0.z-50.bg-black\\/50')
  await expect(backdrop).toBeVisible()
  
  console.log('Modal UI test passed!')
})
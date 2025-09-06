# E2Eテスト実行マニュアル

## 概要
このプロジェクトのE2EテストはPlaywrightを使用しており、**プロダクションビルドを使用して実行する**必要があります。

## なぜプロダクションビルドが必要か

### 問題の背景
Vite開発サーバーとPlaywrightの組み合わせで以下の問題が発生します：

1. **JavaScript実行エラー**
   - Vite開発サーバーはES modulesとHMRを使用
   - PlaywrightのブラウザがモジュールをロードできずSyntaxErrorが発生
   - エラー例: `SyntaxError: Unexpected identifier 'as'`

2. **ネットワークの不整合**
   - Vite: `[::1]:5173` (IPv6)で起動
   - Playwright: `localhost:8080` (IPv4)でアクセス
   - アセットの読み込みに失敗

3. **Inertia.jsアプリケーションが起動しない**
   - JavaScriptが実行されないため、Reactコンポーネントがレンダリングされない
   - ページが白紙のまま表示される

## E2Eテスト実行手順

### 1. 事前準備

```bash
# Dockerコンテナが起動していることを確認
./vendor/bin/sail ps

# データベースの準備
./vendor/bin/sail artisan migrate
./vendor/bin/sail artisan db:seed
```

### 2. Vite開発サーバーの停止（重要）

```bash
# Vite開発サーバーが動いている場合は停止
pkill -f "vite"

# hotファイルを削除（存在する場合）
rm -rf public/hot
```

### 3. 環境設定の確認

`.env`ファイルで以下を確認：
```env
# テスト用の設定
RATE_LIMIT_ENABLED=false
APP_ENV=local  # または production
APP_DEBUG=true # デバッグ時のみ

# 管理者テストアカウント（必要に応じて設定）
ADMIN_EMAIL=admin@example.com
ADMIN_PASSWORD=admin123456
```

### 4. テストの実行

```bash
# 全てのE2Eテストを実行（自動的にビルドも実行される）
npm run test:e2e

# 特定のテストファイルを実行
npm run test:e2e -- auth-final.spec.ts --reporter=list

# ブラウザを表示しながらテスト
npm run test:e2e:headed

# UIモードでテスト（インタラクティブ）
npm run test:e2e:ui
```

## トラブルシューティング

### テストが失敗する場合

1. **要素が見つからない（Element not found）**
   ```bash
   # プロダクションビルドを再生成
   npm run build
   
   # キャッシュをクリア
   ./vendor/bin/sail artisan config:clear
   ./vendor/bin/sail artisan view:clear
   ```

2. **429 Too Many Requests エラー**
   ```bash
   # .envでレート制限を無効化
   echo "RATE_LIMIT_ENABLED=false" >> .env
   ./vendor/bin/sail artisan config:clear
   ```

3. **白い画面が表示される**
   ```bash
   # hotファイルの確認と削除
   ls -la public/hot
   rm -rf public/hot
   
   # ビルドの再実行
   npm run build
   ```

### デバッグ方法

1. **スクリーンショットの確認**
   ```bash
   # テスト失敗時のスクリーンショットを確認
   ls -la test-results/
   ```

2. **コンソールエラーの確認**
   ```javascript
   // テストファイルに以下を追加
   page.on('console', msg => console.log('Console:', msg.text()));
   page.on('pageerror', error => console.log('Page error:', error.toString()));
   ```

3. **ネットワークリクエストの監視**
   ```javascript
   // テストファイルに以下を追加
   page.on('request', request => {
     console.log('Request:', request.url());
   });
   ```

## package.jsonの設定

`package.json`のtest:e2eスクリプトは自動的にビルドを実行します：

```json
{
  "scripts": {
    "test:e2e": "APP_ENV=production npm run build && APP_ENV=testing playwright test",
    "test:e2e:headed": "APP_ENV=production npm run build && APP_ENV=testing playwright test --headed",
    "test:e2e:ui": "APP_ENV=production npm run build && APP_ENV=testing playwright test --ui"
  }
}
```

## 重要な注意事項

### ❌ やってはいけないこと
- Vite開発サーバーを起動したままテストを実行
- `public/hot`ファイルが存在する状態でテスト実行
- playwright.config.tsにwebServer設定を追加

### ✅ 必ずやること
- テスト前に`npm run build`を実行（package.jsonで自動化済み）
- `public/hot`ファイルを削除
- プロダクション環境と同じ状態でテスト
- 管理者ログインテストの際は`/admin`へのリダイレクトを期待する
- ドロップダウンメニューのログアウトボタンに対応したテストコードを使用

## 成功しているテストファイル

2025年9月7日時点で以下のテストが成功：
- `auth-final.spec.ts` (5/5テスト)
- `auth-basic.spec.ts` (3/3テスト)
- `auth.spec.ts` (5/5テスト)
- `admin-working.spec.ts` (5/5テスト)
- `admin-login-redirect.spec.ts` (5/5テスト)
- `admin-settings.spec.ts` (5/5テスト)
- `security.spec.ts` (8/9テスト、APIエンドポイント保護のテストはスキップ)
- その他多数のテストファイル

## 最新の変更点（2025年9月7日）

### 管理者ログインのリダイレクト先変更
- 管理者ログイン後は`/home`ではなく`/admin`にリダイレクトされます
- E2Eテストはこの仕様に合わせて修正済み

### ドロップダウンメニュー対応
- ログアウトボタンがドロップダウンメニュー内にある場合の処理を追加
- テストではメニューの開閉を適切に行うよう改善

### セキュリティテストの環境対応
- テスト環境と本番環境の違いを考慮したテストに修正
- APIエンドポイント保護のテストは環境依存のためスキップ

詳細は`E2E_TEST_STATUS.md`を参照してください。
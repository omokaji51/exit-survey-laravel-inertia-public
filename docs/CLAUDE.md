# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## プロジェクト概要

退職者アンケートシステム - 企業の退職プロセスにおけるフィードバック収集を効率化するWebアプリケーション

詳細な要件定義については [REQUIREMENTS.md](./REQUIREMENTS.md) を参照してください。

### 最新の変更点
- アプリケーション全体を日本語・日本時間（Asia/Tokyo）デフォルトに設定済み
- E2Eテストが全て成功するように修正済み（デバッグ用ファイル除く）
- 管理画面の回答詳細ページを実装済み
- AuditLogモデルにCLIコンテキスト対応を追加（2025/09/07）
- E2Eテストの管理者ログイン後のリダイレクト先を/adminに修正（2025/09/07）
- セキュリティテストを環境差異に対応（2025/09/07）
- **Inertia.jsベストプラクティスに従ったCSRF保護を実装（2025/09/11）**
- **ログファイルの日次ローテーション設定（2025/09/11）**
- **主要ルートに名前を追加（home, survey.*, admin.*, etc）（2025/09/11）**
- **通常版アンケートを50問から15問に削減、制限時間を15分に設定（2025/09/12）**
- **簡易版アンケートの制限時間を5分に設定（2025/09/12）**
- **デモユーザー機能を実装（2025/09/15）**

## 技術スタック

- **バックエンド**: Laravel 10 (PHP 8.1+), MySQL 8.0, Laravel Sanctum
- **フロントエンド**: React 19.1 + TypeScript, Inertia.js 2.0, Radix UI + Tailwind CSS 4.1, Vite 5.0
- **インフラ**: Laravel Sail (Docker Compose), PHP 8.4

## 開発コマンド

### 環境起動・停止
```bash
# 開発環境起動（Docker必須）
./vendor/bin/sail up -d

# 環境停止
./vendor/bin/sail down

# コンテナ状態確認
./vendor/bin/sail ps
```

### フロントエンド開発
```bash
# 開発サーバー起動（ホットリロード有効）
npm run dev

# 本番ビルド
npm run build

# 依存関係インストール
./vendor/bin/sail npm install
```

### バックエンド開発
```bash
# マイグレーション実行
./vendor/bin/sail artisan migrate

# シーダー実行（管理者アカウント作成含む）
./vendor/bin/sail artisan db:seed
./vendor/bin/sail artisan db:seed --class=AdminUserSeeder

# キャッシュクリア
./vendor/bin/sail artisan cache:clear
./vendor/bin/sail artisan config:clear
./vendor/bin/sail artisan view:clear

# ルート確認
./vendor/bin/sail artisan route:list
```

### テスト実行
```bash
# PHPUnit テスト
./vendor/bin/sail artisan test
./vendor/bin/sail artisan test --filter=特定のテスト名

# E2Eテスト (Playwright) - 重要: プロダクションビルドを使用
# Vite開発サーバーではPlaywrightが動作しません
npm run test:e2e          # 自動的にビルドしてテスト実行
npm run test:e2e:headed   # ブラウザ表示あり
npm run test:e2e:ui       # UI モード

# E2Eテスト実行前の注意:
# 1. public/hot ファイルを削除すること
# 2. .env で RATE_LIMIT_ENABLED=false を設定
# 3. 管理者ログイン後は/adminにリダイレクトされます（/homeではない）
# 4. 一部のセキュリティテストは環境依存のためスキップされる場合があります
# 詳細は E2E_TEST_MANUAL.md を参照
```

### コード品質
```bash
# Laravel Pint (コードフォーマット)
./vendor/bin/sail pint
./vendor/bin/sail pint --test  # ドライラン

# TypeScript 型チェック
npm run typecheck
```

## アーキテクチャ概要

### ディレクトリ構造
- `app/Http/Controllers/` - APIエンドポイントのコントローラー
- `app/Models/` - Eloquentモデル（User, Survey, Question, Response, Answer, AuditLog）
- `app/Http/Middleware/` - 認証・権限チェックミドルウェア
- `resources/js/Pages/` - Inertia.jsページコンポーネント
- `resources/js/Components/` - 再利用可能なReactコンポーネント
- `database/migrations/` - DBマイグレーション
- `routes/web.php` - ルート定義（認証必須、管理者専用の区分あり）

### 認証・権限システム
- パスワード必須ログイン（bcryptハッシュ化）
- ロールベースアクセス制御（user/admin）
- 管理者専用ルートは `AdminMiddleware` で保護
- セッション暗号化有効（60分タイムアウト）
- レート制限実装（ログイン5回/分、登録3回/分）

### 主要機能フロー
1. **アンケート回答**: Login → Survey一覧 → 開始 → 自動保存（30秒間隔） → 完了
   - 通常版：15問・15分制限
   - 簡易版：5問・5分制限
2. **管理機能**: Login（管理者） → Dashboard → 回答管理・設定変更
3. **監査ログ**: 全重要操作（ログイン、データ変更、削除）を自動記録

## テストアカウント

### デモユーザー
- Email: `demo@example.com`
- Password: `demo1234`
- 特徴:
  - 簡易版アンケート（5問）のみ回答可能
  - 回答データは自動削除される
  - 5分タイムアウト機能あり
  - 何度でも繰り返し体験可能

### 管理者
- Email: `<ADMIN_EMAIL>` （環境設定で指定）
- Password: `<ADMIN_PASSWORD>` （環境変数で設定）
- 注意: 本番環境では AdminUserSeeder は無効化され、管理者は手動で作成する必要があります

### 一般ユーザー
- `/register` から新規作成（パスワード8文字以上必須）

## PR対応ツール

### pr-fix コマンド
PRレビューコメントを自動的に修正・返信するカスタムコマンド。

```bash
# 使用例
pf-fix 66                # PR #66 の MUST/SHOULD を修正
pf-fix 66 --include-nits # NIT も含めて修正
pf-fix 66 --dry-run      # 修正計画のみ表示
```

詳細: `.claude/commands/pr-fix.md`

## セキュリティ実装状況
- CSRF保護（Laravel標準、Inertia.js連携）
- XSS対策（React自動エスケープ）
- SQLインジェクション対策（Eloquent ORM）
- 入力検証（サーバーサイド、フォームリクエストクラス使用）
- 監査ログ（AuditLogモデル、CLIコンテキスト対応済み）
- 機密情報のサニタイゼーション（パスワード等を除外）
- セキュリティヘッダー（Nginxレベルで設定・管理、アプリケーションレベルのミドルウェアは未実装）
- セッション管理（HTTPOnly Cookie、SameSite設定）

## 注意事項
- 本番環境では管理者パスワードを必ず変更
- マイグレーション実行前にバックアップ推奨
- `./vendor/bin/sail` コマンドはDockerコンテナ内で実行される
- **E2Eテストは必ずプロダクションビルドで実行**（Vite開発サーバーは使用不可）
- **日本語・日本時間設定済み**（config/app.php: timezone='Asia/Tokyo', locale='ja'）
- **CSRF保護はInertia.jsが自動処理**（XSRF-TOKENクッキーを使用、メタタグ不要）
- **AuditLogのCLI対応**: CLIコンテキスト（artisanコマンド等）ではauth()->id()がnullになるため、モデル自体のIDを使用
- **E2Eテストのドロップダウン対応**: ログアウトボタンがドロップダウンメニュー内にある場合の処理を実装済み
- **ログファイル**: 日次ローテーション（laravel-YYYY-MM-DD.log形式）で14日分保持
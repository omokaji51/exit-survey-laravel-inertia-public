# 退職者アンケートシステム

企業の退職プロセスにおけるフィードバック収集を効率化する、時間制限付きWebアンケートアプリケーションです。

## 主要機能

- 🔐 **セキュアな認証** - メールアドレスとパスワードによるユーザー管理、ロールベースアクセス制御
- ⏱️ **制限時間付きアンケート** - 通常版（15問/15分）・簡易版（5問/5分）、自動保存機能（30秒間隔）で回答を保護
- 📊 **管理者ダッシュボード** - 回答の統計表示と詳細閲覧、CSV/Excel形式でのエクスポート対応
- 🎯 **デモユーザーモード** - 簡易版アンケートを繰り返し体験可能、回答データ自動削除
- 🇯🇵 **日本語対応** - 日本語ロケール、日本時間（JST）デフォルト
- 📝 **監査ログ** - 全重要操作を自動記録（CLIコンテキスト対応）、日次ログファイルローテーション
- 🛡️ **CSRF保護** - Inertia.jsによる自動CSRF保護実装
- ✅ **包括的なテスト** - PHPUnit + Playwright E2Eテストによる品質保証

## 技術スタック

- **バックエンド**: Laravel 10, MySQL 8.0
- **フロントエンド**: React 19 + TypeScript, Inertia.js, Tailwind CSS
- **インフラ**: Laravel Sail (Docker)

## セットアップ

### 前提条件
- Docker Desktop
- Git

### 開発環境構築

```bash
# リポジトリクローン
git clone git@github.com:uni51/exit-survey-laravel-inertia.git
cd exit-survey-laravel-inertia

# 環境設定ファイルのコピー
cp .env.example .env

# Sail起動
./vendor/bin/sail up -d

# 依存関係インストール
./vendor/bin/sail npm install

# アプリケーションキー生成
./vendor/bin/sail artisan key:generate

# フロントエンド開発サーバー起動
npm run dev
```

### データベースセットアップ

```bash
# マイグレーション実行
./vendor/bin/sail artisan migrate

# シードデータ投入（オプション）
./vendor/bin/sail artisan db:seed
```

### 管理者アカウントセットアップ

```bash
# セキュアな管理者アカウントを作成（推奨）
docker compose exec exit-survey-app php artisan admin:setup
```

詳細は[管理者セットアップガイド](./docs/ADMIN_SETUP_GUIDE.md)を参照してください。

## テストアカウント

### デモユーザー（体験用）
- **メールアドレス**: demo@example.com
- **パスワード**: demo1234
- **特徴**:
  - 簡易版アンケート（5問）のみ回答可能
  - 回答データは自動削除（ログアウト時・回答完了時）
  - 5分以内に回答を完了する必要あり
  - 何度でも繰り返し体験可能

### 管理者
- 本番環境では `admin:setup` コマンドで作成してください

## ドキュメント

詳細なドキュメントは[docsディレクトリ](./docs)を参照してください。

- 📚 [開発者向けガイド](./docs/CLAUDE.md) - Claude Code向け開発ガイド
- 🔐 [管理者セットアップガイド](./docs/ADMIN_SETUP_GUIDE.md) - セキュアな管理者設定手順
- 🚀 [デプロイメントガイド](./docs/DEPLOYMENT.md) - 本番環境へのデプロイ手順
- 🧪 [E2Eテストガイド](./docs/E2E_TEST_MANUAL.md) - E2Eテストの実行方法
- 🔒 [セキュリティ監査レポート](./docs/SECURITY_AUDIT_REPORT.md) - セキュリティ実装状況
- 🛡️ [CSRF保護実装ガイド](./docs/CSRF_IMPLEMENTATION_GUIDE.md) - CSRF保護の実装と改善計画

## ライセンス

MIT License

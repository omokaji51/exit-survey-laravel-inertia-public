# 退職者アンケートシステム

時間制限付きWebアンケートアプリケーションです。退職者からのフィードバック収集を効率化し、貴重な意見を体系的に管理できます。

## システム概要

企業の退職プロセスにおけるフィードバック収集を目的とした、リアルタイム自動保存機能付きのアンケートシステムです。

### 主要機能

**一般ユーザー機能**
- メールアドレスとパスワードによるユーザー登録・ログイン
- 制限時間付きアンケート実行
- 自動保存機能（30秒間隔）
- プログレスバー・時間警告表示
- 中断・再開機能

**管理者機能**
- 回答統計ダッシュボード
- 回答データの管理・閲覧・削除
- メール通知設定
- 監査ログ機能

## 技術スタック

### バックエンド
- **フレームワーク**: Laravel 10
- **言語**: PHP 8.1+
- **データベース**: MySQL 8.0
- **認証**: Laravel Sanctum

### フロントエンド
- **フレームワーク**: React 19.1 + TypeScript
- **UI**: Inertia.js 2.0 + Radix UI + Tailwind CSS 4.1
- **ビルド**: Vite 5.0

### インフラ
- **コンテナ**: Laravel Sail (Docker Compose)
- **開発環境**: Docker (PHP 8.4, MySQL 8.0)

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

## 使用方法

### テスト用アカウント

**管理者アカウント**
- **メールアドレス**: 環境変数`ADMIN_EMAIL`で設定（デフォルト: `admin@example.com`）
- **パスワード**: 環境変数`ADMIN_PASSWORD`で設定
- **作成方法**: `./vendor/bin/sail artisan db:seed --class=AdminUserSeeder`

**一般ユーザー**
- 新規登録フォーム（`/register`）から作成
- パスワード要件: 8文字以上

### 主要エンドポイント

#### 一般ユーザー
- `/` - ランディングページ
- `/home` - ホーム画面（アンケート一覧）
- `/survey/{survey}` - アンケート実行
- `/login` - ログイン
- `/register` - 新規登録

#### 管理者
- `/admin` - 管理ダッシュボード
- `/admin/responses` - 回答一覧
- `/admin/responses/{id}` - 回答詳細
- `/settings` - システム設定

## データベース設計

### 主要テーブル

- **users**: ユーザー情報
- **surveys**: アンケート定義
- **questions**: 質問項目
- **responses**: 回答セッション
- **answers**: 個別回答データ
- **admin_settings**: システム設定
- **audit_logs**: 監査ログ

## 開発コマンド

```bash
# 開発サーバー起動
./vendor/bin/sail up -d
npm run dev

# ビルド
npm run build

# テスト実行
./vendor/bin/sail artisan test

# キャッシュクリア
./vendor/bin/sail artisan cache:clear
```

## ディレクトリ構造

```
app/
├── Models/           # Eloquentモデル
├── Http/Controllers/ # コントローラー
└── ...

resources/
├── js/
│   ├── Pages/       # Inertia.js ページ
│   ├── Components/  # 共通コンポーネント
│   └── lib/         # ユーティリティ
└── css/             # スタイル

database/
├── migrations/      # マイグレーション
└── seeders/        # シードデータ
```

## セキュリティ機能

- CSRF保護（Laravel標準）
- XSS対策（React自動エスケープ）
- SQLインジェクション対策（Eloquent ORM）
- パスワードハッシュ化（bcrypt）
- セッション暗号化（60分タイムアウト）
- 監査ログ（全重要操作を記録）
- レート制限（ログイン: 5回/分、登録: 3回/分）

## 技術的特徴

- **リアルタイム自動保存**: データ損失防止（30秒間隔）
- **タイマー機能**: 制限時間の可視化
- **レスポンシブデザイン**: マルチデバイス対応
- **型安全性**: TypeScript完全対応
- **日本語対応**: 日本語ロケール、日本時間（JST）デフォルト
- **CSRFトークン管理**: window.axiosによる自動付与

## ライセンス

MIT License

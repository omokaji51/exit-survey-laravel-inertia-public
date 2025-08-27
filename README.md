# 退職者アンケートシステム

時間制限付きWebアンケートアプリケーションです。退職者からのフィードバック収集を効率化し、貴重な意見を体系的に管理できます。

## システム概要

企業の退職プロセスにおけるフィードバック収集を目的とした、リアルタイム自動保存機能付きのアンケートシステムです。

### 主要機能

**一般ユーザー機能**
- メールアドレスによる簡易ログイン（初回自動登録）
- 制限時間付きアンケート実行
- 自動保存機能（30秒間隔）
- プログレスバー・時間警告表示
- 中断・再開機能

**管理者機能**
- 回答統計ダッシュボード
- 回答データの管理・削除
- システム設定変更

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

# Sail起動
./vendor/bin/sail up -d

# 依存関係インストール
./vendor/bin/sail npm install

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

**ダミーユーザー**
- **メールアドレス**: `dummy@example.com`
- **認証**: パスワード不要（メールアドレスのみ）

このアカウントで以下の機能を確認できます：
- 退職者アンケートの回答
- 管理者画面の確認

### 主要エンドポイント

#### 一般ユーザー
- `/` - ホーム画面（アンケート一覧）
- `/survey/{survey}` - アンケート実行
- `/login` - ログイン

#### 管理者
- `/admin` - 管理ダッシュボード
- `/admin/responses` - 回答一覧
- `/settings` - システム設定

## データベース設計

### 主要テーブル

- **users**: ユーザー情報
- **surveys**: アンケート定義
- **questions**: 質問項目
- **responses**: 回答セッション
- **answers**: 個別回答データ
- **admin_settings**: システム設定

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

- CSRF保護
- XSS対策（React自動エスケープ）
- SQL インジェクション対策（Eloquent ORM）
- Auto Increment IDによるデータ管理

## 技術的特徴

- **リアルタイム自動保存**: データ損失防止
- **タイマー機能**: 制限時間の可視化
- **レスポンシブデザイン**: マルチデバイス対応
- **型安全性**: TypeScript完全対応

## ライセンス

MIT License

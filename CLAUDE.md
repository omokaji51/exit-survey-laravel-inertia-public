# 退職者アンケートシステム

## システム概要

このシステムは、退職者を対象としたWebアンケートアプリケーションです。時間制限付きのアンケートを実施し、管理者が回答データを収集・分析できる機能を提供します。

## アーキテクチャ

### バックエンド
- **フレームワーク**: Laravel 10
- **言語**: PHP 8.1+
- **データベース**: MySQL 8.0
- **認証**: Laravel標準認証機能（Sanctum対応）

### フロントエンド
- **フレームワーク**: React 19.1 + TypeScript
- **UI フレームワーク**: Inertia.js 2.0 (SPA ライクな体験を提供)
- **UI コンポーネント**: Radix UI + Tailwind CSS 4.1
- **ビルドツール**: Vite 5.0

### インフラ
- **コンテナ**: Laravel Sail (Docker Compose)
- **開発環境**: Docker (PHP 8.4, MySQL 8.0)

## データベース設計

### 主要テーブル

#### users テーブル
- `id`: Auto Increment (Primary Key)
- `email`: ユーザーメールアドレス
- `first_name`, `last_name`: 氏名
- `password`: パスワード（ハッシュ化）

#### surveys テーブル
- `id`: Auto Increment (Primary Key)  
- `title`: アンケートタイトル
- `description`: 説明
- `time_limit`: 制限時間（分）
- `is_active`: 有効フラグ

#### questions テーブル
- `id`: Auto Increment (Primary Key)
- `survey_id`: アンケートID (Foreign Key)
- `type`: 質問タイプ (text, textarea, radio, checkbox など)
- `title`: 質問タイトル
- `options`: 選択肢 (JSON配列)
- `required`: 必須フラグ
- `order`: 表示順序

#### responses テーブル  
- `id`: Auto Increment (Primary Key)
- `user_id`: ユーザーID (Foreign Key)
- `survey_id`: アンケートID (Foreign Key)
- `started_at`: 開始日時
- `completed_at`: 完了日時
- `time_spent`: 所要時間（秒）
- `is_completed`: 完了フラグ

#### answers テーブル
- `id`: Auto Increment (Primary Key)
- `response_id`: 回答ID (Foreign Key)
- `question_id`: 質問ID (Foreign Key)
- `value`: 回答内容 (TEXT)

#### admin_settings テーブル
- システム設定を格納

## 主要機能

### 一般ユーザー機能
1. **ログイン**: メールアドレスによる簡易ログイン（初回時は自動登録）
2. **アンケート一覧**: 利用可能なアンケートの表示
3. **アンケート回答**:
   - 制限時間付きアンケート実行
   - 自動保存機能（30秒間隔）
   - プログレスバー表示
   - 時間警告・自動提出
   - 中断・再開機能

### 管理者機能
1. **ダッシュボード**: 完了/未完了回答の統計表示
2. **回答管理**: 回答一覧・詳細確認・削除機能
3. **設定管理**: システム設定の変更

### 技術的特徴
- **リアルタイム自動保存**: 回答データの30秒間隔自動保存
- **タイマー機能**: 制限時間の可視化と時間切れ処理
- **レスポンシブデザイン**: モバイル・タブレット対応
- **型安全性**: TypeScriptによる堅牢なフロントエンド開発

## API エンドポイント

### 認証
- `POST /login` - ログイン
- `POST /logout` - ログアウト

### アンケート
- `GET /home` - ホーム画面（アンケート一覧）
- `GET /survey/{survey}` - アンケート実行画面
- `POST /survey/{survey}/start` - アンケート開始
- `POST /survey/{survey}/save` - 回答自動保存
- `POST /survey/{survey}/complete` - アンケート完了

### 管理者
- `GET /admin` - 管理画面
- `GET /admin/responses` - 回答一覧
- `GET /admin/responses/{response}` - 回答詳細
- `DELETE /admin/responses/{response}` - 回答削除
- `GET /settings` - 設定画面
- `POST /settings` - 設定更新

## 開発・運用

### 開発コマンド
```bash
# 開発環境起動
./vendor/bin/sail up -d

# フロントエンド開発サーバー
npm run dev

# ビルド
npm run build
```

### ディレクトリ構造
```
app/
├── Models/           # Eloquentモデル
├── Http/Controllers/ # コントローラー  
└── ...

resources/
├── js/
│   ├── Pages/       # Inertia.js ページコンポーネント
│   ├── Components/  # 共通コンポーネント
│   └── lib/         # ユーティリティ
└── css/             # スタイル

database/
├── migrations/      # マイグレーションファイル
└── seeders/        # シードデータ
```

## セキュリティ考慮事項

### 実装済みのセキュリティ対策
- **認証システム**: パスワード必須のログイン（bcryptハッシュ化）
- **権限管理**: ロールベースアクセス制御（user/admin）
- **CSRF保護**: Laravelの標準CSRF保護機能
- **XSS対策**: React自動エスケープ + Content Security Policy
- **SQLインジェクション対策**: Eloquent ORM使用
- **入力検証**: サーバーサイドでの厳格な検証
- **セッション管理**: 暗号化有効、60分タイムアウト
- **レート制限**: ログイン試行制限、API呼び出し制限
- **監査ログ**: 全重要操作の記録（IP、ユーザー情報含む）

### セキュリティ設定
- パスワード最小長: 8文字
- セッション暗号化: 有効
- HTTPS推奨: 本番環境では必須

## テスト用アカウント

システムの動作確認には以下のアカウントをご利用ください：

### 管理者アカウント
- **メールアドレス**: `admin@example.com`
- **パスワード**: `admin123456`
- **権限**: 管理者（すべての機能にアクセス可能）
- **利用可能な機能**:
  - 管理画面へのアクセス
  - 全回答データの閲覧・削除
  - システム設定の変更
  - 監査ログの確認

### 一般ユーザーアカウント
- **作成方法**: `/register` から新規登録
- **パスワード要件**: 8文字以上
- **利用可能な機能**:
  - アンケートへの回答
  - 回答履歴の確認
  - プロフィール編集

**注意事項**:
- 本番環境では必ず管理者パスワードを変更してください
- テスト環境でのみ上記アカウントを使用してください

## 現在のブランチ
- メインブランチ: `main`
- 作業ブランチ: `feature/001-modify`

このシステムは企業の退職プロセスにおけるフィードバック収集を効率化し、貴重な退職者の声を体系的に収集することを目的としています。
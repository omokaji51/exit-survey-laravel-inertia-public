# デプロイメント手順

## 本番環境へのデプロイ

### 1. 環境設定

`.env`ファイルを本番環境用に設定：

```env
APP_ENV=production
APP_DEBUG=false
APP_URL=https://your-domain.com  # 実際のドメインに変更

# セッションセキュリティ
SESSION_ENCRYPT=true
SESSION_SECURE_COOKIE=true  # HTTPS環境で必須
SESSION_HTTP_ONLY=true
SESSION_SAME_SITE=lax

# 管理者設定
ADMIN_EMAIL=admin@your-domain.com
# ADMIN_PASSWORDは環境変数で設定（.envファイルには記載しない）
```

### 2. ビルドとデプロイ

```bash
# 依存関係のインストール（本番用）
composer install --optimize-autoloader --no-dev

# フロントエンドのビルド
npm ci
npm run build

# キャッシュの最適化
php artisan config:cache
php artisan route:cache
php artisan view:cache

# データベースマイグレーション
php artisan migrate --force

# 初期データの投入（初回のみ）
php artisan db:seed --force
```

### 3. セキュリティ設定

#### Content Security Policy (CSP)
- CSPはNginxレベルで設定・管理されます
- アプリケーションレベルでのCSP設定は行いません
- 詳細はWebサーバー設定のセクションを参照してください

#### CORS設定
- `config/cors.php`で`APP_URL`のみを許可するよう設定済み
- 許可されるメソッド: `GET`, `POST`, `PUT`, `DELETE`, `OPTIONS`
- 許可されるヘッダー: `Content-Type`, `Authorization`, `X-Requested-With`, `X-CSRF-Token`, `X-Inertia`, `X-Inertia-Version`, `Accept`, `Origin`
- 追加のオリジンが必要な場合は環境変数で管理することを推奨

### 4. 管理者アカウントの設定

本番環境では、管理者パスワードを環境変数で設定：

```bash
export ADMIN_PASSWORD='強力なパスワード'
php artisan db:seed --class=AdminUserSeeder
```

### 5. 権限設定

```bash
# ストレージディレクトリの権限
chmod -R 775 storage
chmod -R 775 bootstrap/cache

# 所有者の設定（Webサーバーのユーザーに合わせて調整）
chown -R www-data:www-data storage
chown -R www-data:www-data bootstrap/cache
```

### 6. Webサーバー設定

#### Nginx設定

本アプリケーションでは、セキュリティヘッダーはNginx側で設定します。
**アプリケーションレベルのセキュリティヘッダーミドルウェアは実装していません。**

**必須のセキュリティヘッダー:**
- `X-Frame-Options: DENY`
- `X-Content-Type-Options: nosniff`
- `Referrer-Policy: strict-origin-when-cross-origin`
- `Content-Security-Policy` (環境に応じて調整)
- `Permissions-Policy` (必要に応じて設定)
- `Strict-Transport-Security` (HTTPS環境で必須)

**基本的な設定項目:**
- Laravel用のリライトルール設定
- PHP-FPMとの連携設定
- SSL/TLS設定（HTTPS環境）
- 静的ファイルのキャッシュ設定
- アクセスログとエラーログの設定

詳細な設定例については、お使いのNginxバージョンとサーバー環境に応じて適切に設定してください。

### 7. 監視とログ

- Laravel標準のログは`storage/logs/`に保存されます
- 監査ログは`audit_logs`テーブルに記録されます
- 定期的にログをローテーションすることを推奨

### 8. バックアップ

定期的なバックアップを設定：
- データベースのバックアップ（特に`users`、`responses`、`answers`テーブル）
- アップロードされたファイル（もしあれば）
- 環境設定ファイル（.env）

### 注意事項

1. **セキュリティ**
   - 本番環境では必ず`APP_DEBUG=false`に設定
   - HTTPSを使用し、HTTPからHTTPSへのリダイレクトを設定
   - ファイアウォールで不要なポートを閉じる

2. **パフォーマンス**
   - OPcacheを有効化
   - Redisを使用する場合はセッションとキャッシュドライバーを変更

3. **メンテナンス**
   - メンテナンスモード: `php artisan down`
   - メンテナンス終了: `php artisan up`
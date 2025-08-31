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
- 開発環境では無効化されていますが、本番環境では自動的に有効化されます
- `APP_URL`に基づいて適切なCSPが設定されます
- 追加のドメインが必要な場合は`SecurityHeaders`ミドルウェアを編集してください

#### CORS設定
- `config/cors.php`で`APP_URL`のみを許可するよう設定済み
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

#### Nginx設定例

```nginx
server {
    listen 443 ssl http2;
    server_name your-domain.com;
    root /path/to/public;

    # SSL設定
    ssl_certificate /path/to/ssl/cert.pem;
    ssl_certificate_key /path/to/ssl/key.pem;

    # セキュリティヘッダー（PHPで設定済みのものと重複しないよう注意）
    add_header Strict-Transport-Security "max-age=31536000; includeSubDomains" always;

    location / {
        try_files $uri $uri/ /index.php?$query_string;
    }

    location ~ \.php$ {
        fastcgi_pass unix:/var/run/php/php8.1-fpm.sock;
        fastcgi_index index.php;
        fastcgi_param SCRIPT_FILENAME $realpath_root$fastcgi_script_name;
        include fastcgi_params;
    }

    location ~ /\.(?!well-known).* {
        deny all;
    }
}
```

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
# 管理者セットアップガイド

## 概要

このドキュメントでは、退職者アンケートシステムの管理者アカウントをセキュアに設定する方法について説明します。

## セキュリティ要件

### パスワード要件
- **最小長**: 12文字以上
- **文字種**: 以下の全てを含む必要があります
  - 大文字 (A-Z)
  - 小文字 (a-z)
  - 数字 (0-9)
  - 特殊文字 (@$!%*?&)

### 推奨セキュリティプラクティス
1. 初回ログイン後、速やかにパスワードを変更する
2. パスワードは定期的に変更する（90日ごとを推奨）
3. 管理者アカウントは必要最小限に制限する
4. 監査ログを定期的に確認する

## セットアップ方法

### 方法1: インタラクティブモード（推奨）

```bash
docker compose exec exit-survey-app php artisan admin:setup
```

このコマンドを実行すると、以下の情報を対話的に入力できます：
- メールアドレス
- パスワード（自動生成も可能）
- 名前（姓・名）

### 方法2: パラメータ指定モード

```bash
docker compose exec exit-survey-app php artisan admin:setup \
  --email=admin@example.com \
  --first-name=管理者 \
  --last-name=太郎
```

**注意**: `--password`オプションは使用可能ですが、コマンド履歴に残るため推奨されません。

### 方法3: 環境変数を使用（本番環境推奨）

```bash
# 環境変数を設定
export ADMIN_EMAIL="admin@example.com"
export ADMIN_FIRST_NAME="管理者"
export ADMIN_LAST_NAME="太郎"

# コマンド実行（パスワードは自動生成）
docker compose exec exit-survey-app php artisan admin:setup \
  --email=$ADMIN_EMAIL \
  --first-name=$ADMIN_FIRST_NAME \
  --last-name=$ADMIN_LAST_NAME
```

## 本番環境での初期セットアップ手順

### 1. SSHで本番サーバーに接続

```bash
ssh user@production-server
cd /path/to/application
```

### 2. 環境の確認

```bash
# 本番環境であることを確認
docker compose exec exit-survey-app php artisan env
# 出力: Current application environment: production

# データベース接続を確認
docker compose exec exit-survey-app php artisan db:show
```

### 3. 管理者アカウントの作成

```bash
# インタラクティブモードで実行
docker compose exec exit-survey-app php artisan admin:setup
```

### 4. 生成されたパスワードの安全な保管

1. 表示されたパスワードを安全な場所にコピー
2. パスワードマネージャーに保存
3. 画面のスクリーンショットは取らない
4. ターミナルの履歴をクリア

```bash
# ターミナル履歴のクリア（bash）
history -c
```

### 5. 初回ログインとパスワード変更

1. ブラウザで管理画面にアクセス
2. 生成された認証情報でログイン
3. 設定画面からパスワードを変更

## セキュリティチェックリスト

### 初期セットアップ時

- [ ] HTTPSが有効になっていることを確認
- [ ] `.env`ファイルの権限が適切に設定されている（644または600）
- [ ] `APP_DEBUG=false`が設定されている
- [ ] `APP_ENV=production`が設定されている
- [ ] データベースのバックアップが取得されている

### 管理者作成後

- [ ] 生成されたパスワードを安全に保管した
- [ ] ターミナル履歴をクリアした
- [ ] 初回ログインが成功した
- [ ] パスワードを変更した
- [ ] 監査ログに記録が残っていることを確認

## トラブルシューティング

### よくある問題

#### 1. パスワードバリデーションエラー

```
エラー: パスワードは大文字、小文字、数字、特殊文字を含む必要があります
```

**解決方法**: 自動生成を使用するか、要件を満たすパスワードを入力してください。

#### 2. 既存の管理者がいる場合

```
警告: 既に1人の管理者が存在します。
```

**解決方法**: `--force`オプションを使用するか、既存の管理者を確認してください。

#### 3. メールアドレスが既に使用されている

```
警告: このメールアドレスは既に管理者として登録されています。
```

**解決方法**: 別のメールアドレスを使用するか、パスワードの更新を選択してください。

## 監査ログの確認

管理者の作成・更新は全て監査ログに記録されます：

```sql
-- 最近の管理者関連の操作を確認
SELECT * FROM audit_logs 
WHERE action IN ('admin.created', 'admin.password_updated', 'user.promoted_to_admin')
ORDER BY created_at DESC
LIMIT 10;
```

## セキュリティのベストプラクティス

### 1. 最小権限の原則
- 必要最小限の管理者のみ作成
- 定期的に不要な管理者アカウントを削除

### 2. アクセス制御
- IPアドレス制限の実装を検討
- VPN経由でのアクセスを推奨

### 3. 監視とアラート
- 管理者ログインの監視
- 異常なアクセスパターンの検出

### 4. 定期的なセキュリティレビュー
- 月次での管理者アカウントの棚卸し
- 四半期ごとのセキュリティ監査

## 緊急時の対応

### 管理者アカウントが侵害された可能性がある場合

1. **即座に該当アカウントを無効化**
   ```sql
   UPDATE users SET password = '' WHERE email = 'compromised@example.com';
   ```

2. **全管理者のパスワードリセット**
   ```bash
   docker compose exec exit-survey-app php artisan admin:reset-all-passwords
   ```

3. **監査ログの確認**
   ```sql
   SELECT * FROM audit_logs 
   WHERE user_id = (SELECT id FROM users WHERE email = 'compromised@example.com')
   ORDER BY created_at DESC;
   ```

4. **インシデント報告書の作成**

## 参考資料

- [Laravelセキュリティドキュメント](https://laravel.com/docs/10.x/security)
- [OWASP認証チートシート](https://cheatsheetseries.owasp.org/cheatsheets/Authentication_Cheat_Sheet.html)
- [セキュリティ監査レポート](./SECURITY_AUDIT_REPORT_JA.md)
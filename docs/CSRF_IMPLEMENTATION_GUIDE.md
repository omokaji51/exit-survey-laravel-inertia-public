# CSRF保護実装ガイド

## 概要

このドキュメントでは、Laravel + Inertia.js (React) 環境におけるCSRF保護の実装について説明します。

## 現在の実装状況

### 一時的な対処（2024年現在）

現在、システムではCSRF保護の一時的な例外設定を使用しています：

```php
// app/Http/Middleware/VerifyCsrfToken.php
protected $except = [
    'survey/*/start',
    'survey/*/save',
    'survey/*/complete',
];
```

この設定により、アンケート機能は正常に動作しますが、セキュリティ面で最適ではありません。

### 使用している実装

- **axios**を使用したAjax通信
- **bootstrap.js**でCSRFトークンの設定
- インターセプターによるトークンの自動更新

```javascript
// resources/js/bootstrap.js
window.axios.interceptors.request.use(function (config) {
    let token = document.head.querySelector('meta[name="csrf-token"]');
    if (token) {
        config.headers['X-CSRF-TOKEN'] = token.content;
    }
    return config;
});
```

## 推奨される恒久的解決策

### Laravel + Inertia.jsのベストプラクティス

#### 1. Inertia標準の実装への移行

現在の実装：
```javascript
// axios使用
const { data } = await axios.post(`/survey/${survey.id}/start`)
```

推奨される実装：
```javascript
// Inertia router使用
import { router } from '@inertiajs/react'

router.post(`/survey/${survey.id}/start`, {}, {
    preserveState: true,
    preserveScroll: true,
    onSuccess: (page) => {
        // 成功時の処理
    }
})
```

#### 2. CSRFトークンメタタグの削除

```blade
<!-- resources/views/app.blade.php から削除 -->
<meta name="csrf-token" content="{{ csrf_token() }}">
```

Inertia.jsはXSRF-TOKENクッキーを自動的に使用するため、メタタグは不要です。

#### 3. コントローラーの修正

現在の実装：
```php
// JSONレスポンス
return response()->json($response);
```

推奨される実装：
```php
// Inertiaレスポンス
return back()->with('response', $response);
// または部分的な更新
return redirect()->back()->with(['flash' => ['response' => $response]]);
```

### 実装計画

詳細な実装計画は[CSRF Solution Plan](../claudedocs/csrf-solution-plan.md)を参照してください。

## エラーハンドリング

### 419エラーの適切な処理

```php
// bootstrap/app.php
->withExceptions(function (Exceptions $exceptions) {
    $exceptions->respond(function (Response $response, Request $request) {
        if ($response->getStatusCode() === 419) {
            if ($request->inertia()) {
                return back()->with('error', 'セッションがタイムアウトしました。');
            }
        }
        return $response;
    });
});
```

## セキュリティ考慮事項

### 現在の課題

1. **CSRF例外設定によるリスク**
   - 特定のルートでCSRF保護が無効化されている
   - クロスサイトリクエストフォージェリ攻撃の可能性

2. **セッション管理**
   - 長時間のセッションでトークンが期限切れになる可能性
   - ユーザーエクスペリエンスへの影響

### 推奨される対策

1. **段階的な移行**
   - 開発環境で十分なテストを実施
   - 本番環境への影響を最小化

2. **モニタリング**
   - 419エラーの発生率を監視
   - ユーザーからのフィードバックを収集

## テスト方法

### ローカルでのテスト

```bash
# アンケート機能のテスト
1. ユーザーとしてログイン
2. アンケートに回答
3. データが正しく保存されることを確認

# CSRF保護のテスト
1. ブラウザの開発者ツールでCSRFトークンを削除
2. リクエストが適切に拒否されることを確認
```

### E2Eテスト

```bash
# Playwrightでの自動テスト
npm run test:e2e
```

## トラブルシューティング

### よくある問題

1. **419エラーが頻発する場合**
   - セッションの設定を確認
   - ドメイン設定が正しいか確認
   - HTTPSの設定を確認

2. **axiosでCSRFトークンが送信されない場合**
   - bootstrap.jsが正しく読み込まれているか確認
   - withCredentials設定を確認

## 今後の改善点

1. **Inertia.js標準実装への完全移行**
2. **CSRF例外設定の削除**
3. **セッション管理の最適化**
4. **エラーハンドリングの改善**

## 参考リンク

- [Inertia.js CSRF Protection](https://inertiajs.com/csrf-protection)
- [Laravel CSRF Protection](https://laravel.com/docs/csrf)
- [詳細な実装計画](../claudedocs/csrf-solution-plan.md)
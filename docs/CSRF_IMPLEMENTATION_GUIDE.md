# CSRF保護実装ガイド

## 概要

このドキュメントでは、Laravel + Inertia.js (React) 環境におけるCSRF保護の実装について説明します。

## 実装完了状況（2025年9月）

### Inertia.jsベストプラクティスへの移行完了

システムは完全にInertia.jsのベストプラクティスに従ったCSRF保護を実装しています：

#### 実装済みの変更

1. **CSRFトークンメタタグの削除**
   - `app.blade.php`から`csrf-token`メタタグを削除
   - Inertia.jsのXSRF-TOKENクッキーによる自動保護に移行

2. **Inertia routerの使用**
   - axiosからInertia routerに移行
   - 自動的なCSRFトークン処理

3. **レスポンス形式の変更**
   - JSONレスポンスからInertiaレスポンスへ
   - フラッシュデータによるデータ共有

4. **エラーハンドリング**
   - 419エラーの適切な処理を実装

### 現在の実装詳細

#### Survey.tsx - Inertia routerによる実装
```typescript
import { router } from '@inertiajs/react'

// アンケート開始
router.post(`/survey/${survey.id}/start`, {}, {
    preserveState: true,
    preserveScroll: true,
    onSuccess: (page) => {
        const response = page.props.flash?.response as Response
        setCurrentResponse(response)
        setStartTime(new Date())
    }
})

// 自動保存
router.post(`/survey/${survey.id}/save`, {
    answers: currentAnswers,
    time_spent: Math.floor((new Date().getTime() - startTime.getTime()) / 1000)
}, {
    preserveState: true,
    preserveScroll: true,
    only: ['flash']
})
```

#### ResponseController.php - Inertiaレスポンス
```php
// アンケート開始
return back()->with('flash', ['response' => $responseData]);

// 自動保存
return back()->with('flash', ['success' => true]);

// 完了時
return redirect()->route('home')->with('success', 'アンケートが完了しました。');
```

## bootstrap.jsの簡素化

現在の`bootstrap.js`は基本的なaxios設定のみを保持：

```javascript
// resources/js/bootstrap.js
import axios from 'axios';
window.axios = axios;
window.axios.defaults.headers.common['X-Requested-With'] = 'XMLHttpRequest';
window.axios.defaults.withCredentials = true;
```

CSRFトークンの手動設定は不要になり、Inertia.jsが自動的に処理します。

## エラーハンドリング

### 419エラーの適切な処理

```php
// app/Exceptions/Handler.php
public function render($request, Throwable $exception)
{
    if ($exception instanceof HttpException && $exception->getStatusCode() === 419) {
        if ($request->inertia()) {
            return back()->with('error', 'セッションがタイムアウトしました。ページをリロードしてください。');
        }
    }
    
    return parent::render($request, $exception);
}
```

## セキュリティ考慮事項

### 実装済みのセキュリティ対策

1. **完全なCSRF保護**
   - Inertia.jsによる自動CSRF保護
   - XSRF-TOKENクッキーの自動処理
   - 全てのPOSTリクエストが保護される

2. **セッション管理**
   - 暗号化されたセッション（SESSION_ENCRYPT=true）
   - HTTPOnly Cookie（SESSION_HTTP_ONLY=true）
   - SameSite設定（SESSION_SAME_SITE=lax）

### 残作業

1. **VerifyCsrfTokenの除外設定削除**
   - 現在コメントアウトされている除外設定を完全に削除
   - 本番環境での動作確認後に実施

## テスト方法

### テスト済みの項目

1. **E2Eテスト**
   - XSRF-TOKENクッキーの存在確認
   - セッション管理の動作確認
   - アンケート機能の完全なフロー

2. **PHPUnitテスト**
   - Inertiaレスポンス（302リダイレクト）の確認
   - フラッシュデータの検証

### テスト実行方法

```bash
# E2Eテスト
APP_ENV=testing npm run test:e2e -- security.spec.ts
APP_ENV=testing npm run test:e2e -- session-check.spec.ts

# PHPUnitテスト
./vendor/bin/sail test tests/Feature/SurveyResponseTest.php
```

## トラブルシューティング

### 解決済みの問題

1. **419エラー（CSRF token mismatch）**
   - 解決方法: Inertia routerの使用により自動解決

2. **Route [home] not defined エラー**
   - 解決方法: ルートに適切な名前を付与

## 今後の改善点

1. **VerifyCsrfTokenの除外設定を完全に削除**
   - 本番環境での動作確認後に実施

## 変更履歴

- **2025年9月**: Inertia.jsベストプラクティスへの完全移行
  - CSRFトークンメタタグの削除
  - Inertia routerの実装
  - テストコードの更新
  - ルート名の追加
  - ログファイルの日次ローテーション設定

## 参考リンク

- [Inertia.js CSRF Protection](https://inertiajs.com/csrf-protection)
- [Laravel CSRF Protection](https://laravel.com/docs/csrf)
- [詳細な実装計画](../claudedocs/csrf-solution-plan.md)
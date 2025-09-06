# 入力検証改善計画

## 概要

このドキュメントは、セキュリティ監査で指摘された「不完全な入力検証」の問題を解決するための実装計画と対応箇所を記載します。

**実装方針**: シンプルで基本的なバリデーションに絞り、Reactの自動HTMLエスケープ機能を活用してXSS対策を行います。

## 現状分析

### 既存の検証実装状況

| エンドポイント | コントローラー | 現在の検証 | 改善点 |
|------------|-----------|---------|-------|
| POST /login | SurveyController::login | ・email: required\|email<br>・password: required\|min:8 | ✅ FormRequestクラスの作成完了 |
| POST /register | SurveyController::register | ・email: required\|email\|unique<br>・password: required\|min:8\|confirmed<br>・first_name: required\|string\|max:255<br>・last_name: required\|string\|max:255 | ✅ FormRequestクラスの作成完了 |
| POST /api/survey/{id}/save | ResponseController::save | ・answers: array<br>・answers.*.question_id: required\|exists<br>・answers.*.value: nullable\|max:65535<br>・time_spent: nullable\|integer\|min:0\|max:86400 | ✅ FormRequestクラスの作成完了<br>✅ 最大値設定済み |
| POST /api/survey/{id}/submit | ResponseController::submit | 同上 | ✅ FormRequestクラスの作成完了 |
| POST /admin/settings | AdminController::updateSettings | ・notification_email: nullable\|email<br>・from_email: required\|email<br>・email_notifications_enabled: boolean | ✅ FormRequestクラスの作成完了 |

## 実装計画

### フェーズ1: 基盤整備（高優先度）

#### 1.1 基底FormRequestクラスの作成
- **ファイル**: `app/Http/Requests/BaseFormRequest.php`
- **目的**: 共通の検証ロジックの提供
- **実装内容**:
  - エラーメッセージの日本語化
  - 検証失敗時のレスポンス形式統一
  - フィールド属性名の日本語化

### フェーズ2: FormRequestクラスの実装（高優先度）

#### 2.1 認証関連
- **LoginRequest**: `app/Http/Requests/Auth/LoginRequest.php`
- **RegisterRequest**: `app/Http/Requests/Auth/RegisterRequest.php`

#### 2.2 アンケート回答関連
- **SaveAnswerRequest**: `app/Http/Requests/Survey/SaveAnswerRequest.php`
- **SubmitAnswerRequest**: `app/Http/Requests/Survey/SubmitAnswerRequest.php`

#### 2.3 管理者設定関連
- **SaveSettingsRequest**: `app/Http/Requests/Admin/SaveSettingsRequest.php`

### フェーズ3: コントローラーの更新（中優先度）

各コントローラーメソッドを更新して、FormRequestクラスを使用するように変更します。

## 検証ルール詳細

### 共通ルール

#### メールアドレス
```php
'email' => [
    'required',
    'email:rfc,dns',
    'max:255',
]
```

#### パスワード（一般ユーザー）
```php
'password' => [
    'required',
    'string',
    'min:8',
    'max:255',
]
```

#### 名前
```php
'first_name' => [
    'required',
    'string',
    'min:1',
    'max:100',
]
```

#### テキストフィールド（一般）
```php
'text_field' => [
    'required',
    'string',
    'max:1000',
]
```

### アンケート回答特有のルール

#### 回答値
```php
'answers.*.value' => [
    'nullable',
    'string',
    'max:65535',
    function ($attribute, $value, $fail) {
        // HTMLタグの検出
        if (strip_tags($value) !== $value) {
            $fail('HTMLタグは使用できません。');
        }
    }
]
```

#### 時間制限
```php
'time_spent' => [
    'nullable',
    'integer',
    'min:0',
    'max:86400' // 最大24時間
]
```

## セキュリティ対策

### XSS対策
1. 出力時: Reactの自動HTMLエスケープを活用
2. Bladeテンプレート使用時: `{{ }}` 構文使用（自動エスケープ）
3. React側: dangerouslySetInnerHTMLの使用禁止

### SQLインジェクション対策
1. Eloquent ORMの使用継続
2. 生のSQLクエリの使用禁止
3. 動的なテーブル名・カラム名の使用時は許可リスト方式

## テスト計画

### ユニットテスト
- 各FormRequestクラスの検証ルールテスト

### 機能テスト
- 正常系: 有効な入力での動作確認
- 異常系: 
  - 境界値テスト
  - 必須項目の欠落
  - メール形式の検証
  - ユニーク制約の検証

### E2Eテスト
- フォーム送信時のエラー表示確認
- 検証エラーメッセージの表示確認

## 実装スケジュール

### ✅ 完了項目（今回実装）

1. **FormRequestクラスの作成（全5種類）**:
   - ✅ `LoginRequest` - ログイン時の入力検証
   - ✅ `RegisterRequest` - ユーザー登録時の入力検証
   - ✅ `SaveAnswerRequest` - アンケート回答保存時の入力検証
   - ✅ `SubmitAnswerRequest` - アンケート回答完了時の入力検証
   - ✅ `SaveSettingsRequest` - 管理者設定保存時の入力検証

2. **コントローラーの更新**:
   - ✅ `SurveyController` - login/registerメソッドをFormRequest対応
   - ✅ `ResponseController` - save/completeメソッドをFormRequest対応
   - ✅ `AdminController` - updateSettingsメソッドをFormRequest対応

3. **テストの作成**:
   - ✅ `InputValidationTest` - 全FormRequestクラスの検証テスト

### 次回対応項目

1. **ファイルアップロード機能の実装時**
   - ファイルタイプ検証（MIME type、拡張子）
   - ファイルサイズ制限
   - ウイルススキャン連携（必要に応じて）

2. **カスタムバリデーションルール（必要に応じて）**
   - 特定のビジネスロジックに基づく検証
   - 複数フィールドにまたがる複雑な検証

3. **パフォーマンス最適化**
   - 大量データ処理時のバリデーション効率化
   - バリデーションキャッシュの検討

## 監視とメンテナンス

1. **ログ記録**:
   - 検証エラーの記録
   - 疑わしい入力パターンの記録

2. **定期レビュー**:
   - 新しい攻撃パターンへの対応
   - 検証ルールの見直し

## 参考資料

- [Laravel Validation Documentation](https://laravel.com/docs/10.x/validation)
- [OWASP Input Validation Cheat Sheet](https://cheatsheetseries.owasp.org/cheatsheets/Input_Validation_Cheat_Sheet.html)
- [PHP Security Best Practices](https://www.php.net/manual/en/security.php)
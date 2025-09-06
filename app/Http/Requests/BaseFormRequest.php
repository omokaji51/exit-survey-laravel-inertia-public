<?php

namespace App\Http\Requests;

use Illuminate\Foundation\Http\FormRequest;
use Illuminate\Contracts\Validation\Validator;
use Illuminate\Http\Exceptions\HttpResponseException;

abstract class BaseFormRequest extends FormRequest
{
    /**
     * Determine if the user is authorized to make this request.
     */
    public function authorize(): bool
    {
        return true; // 各FormRequestで必要に応じてオーバーライド
    }

    /**
     * バリデーション失敗時の処理
     *
     * @param Validator $validator
     * @throws HttpResponseException
     */
    protected function failedValidation(Validator $validator)
    {
        $errors = $validator->errors();

        // APIリクエストの場合はJSONレスポンス
        if ($this->expectsJson()) {
            throw new HttpResponseException(
                response()->json([
                    'message' => '入力値にエラーがあります。',
                    'errors' => $errors
                ], 422)
            );
        }

        // 通常のWebリクエストはデフォルトの動作
        parent::failedValidation($validator);
    }

    /**
     * 共通のバリデーションメッセージ
     *
     * @return array
     */
    public function messages(): array
    {
        return [
            'required' => ':attributeは必須項目です。',
            'email' => ':attributeの形式が正しくありません。',
            'email.regex' => ':attributeの形式が正しくありません。',
            'unique' => 'この:attributeは既に使用されています。',
            'confirmed' => ':attributeが一致しません。',
            'min' => [
                'string' => ':attributeは:min文字以上で入力してください。',
                'numeric' => ':attributeは:min以上で入力してください。',
            ],
            'max' => [
                'string' => ':attributeは:max文字以内で入力してください。',
                'numeric' => ':attributeは:max以下で入力してください。',
            ],
            'exists' => '選択された:attributeが見つかりません。',
            'integer' => ':attributeは整数で入力してください。',
            'boolean' => ':attributeはtrueまたはfalseで入力してください。',
            'array' => ':attributeは配列形式で入力してください。',
        ];
    }

    /**
     * 属性名の日本語化
     *
     * @return array
     */
    public function attributes(): array
    {
        return [
            'email' => 'メールアドレス',
            'password' => 'パスワード',
            'password_confirmation' => 'パスワード確認',
            'first_name' => '名前（姓）',
            'last_name' => '名前（名）',
            'answers' => '回答',
            'time_spent' => '回答時間',
            'notification_email' => '通知先メールアドレス',
            'from_email' => '送信元メールアドレス',
            'from_name' => '送信者名',
            'enable_email_notifications' => 'メール通知',
        ];
    }
}
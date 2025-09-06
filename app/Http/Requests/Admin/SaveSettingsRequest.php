<?php

namespace App\Http\Requests\Admin;

use App\Http\Requests\BaseFormRequest;

class SaveSettingsRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        return [
            'notification_email' => [
                'nullable',
                'email:rfc,dns',
                'max:255',
            ],
            'from_email' => [
                'required',
                'email:rfc,dns',
                'max:255',
            ],
            'email_notifications_enabled' => 'boolean',
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array
     */
    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'from_email.required' => '送信元メールアドレスは必須です。',
        ]);
    }
}
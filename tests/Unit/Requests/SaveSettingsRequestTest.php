<?php

namespace Tests\Unit\Requests;

use App\Http\Requests\Admin\SaveSettingsRequest;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

class SaveSettingsRequestTest extends TestCase
{
    protected function getValidator($data)
    {
        $request = new SaveSettingsRequest();
        return Validator::make($data, $request->rules(), $request->messages(), $request->attributes());
    }

    public function test_valid_settings_data_passes_validation()
    {
        $data = [
            'notification_email' => 'admin@example.com',
            'from_email' => 'noreply@example.com',
            'email_notifications_enabled' => true,
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_from_email_is_required()
    {
        $data = [
            'notification_email' => 'admin@example.com',
            'from_email' => '',
            'email_notifications_enabled' => true,
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('from_email', $validator->errors()->toArray());
        $this->assertEquals('送信元メールアドレスは必須です。', $validator->errors()->first('from_email'));
    }

    public function test_notification_email_is_optional()
    {
        $data = [
            'from_email' => 'noreply@example.com',
            'email_notifications_enabled' => false,
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_invalid_email_formats_are_rejected()
    {
        $data = [
            'notification_email' => 'invalid-email',
            'from_email' => 'also-invalid',
            'email_notifications_enabled' => true,
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('notification_email', $validator->errors()->toArray());
        $this->assertArrayHasKey('from_email', $validator->errors()->toArray());
        $this->assertEquals('通知先メールアドレスの形式が正しくありません。', $validator->errors()->first('notification_email'));
        $this->assertEquals('送信元メールアドレスの形式が正しくありません。', $validator->errors()->first('from_email'));
    }

    public function test_email_notifications_enabled_must_be_boolean()
    {
        $data = [
            'from_email' => 'noreply@example.com',
            'email_notifications_enabled' => 'not-a-boolean',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email_notifications_enabled', $validator->errors()->toArray());
    }

    public function test_email_maximum_length()
    {
        $data = [
            'notification_email' => str_repeat('a', 250) . '@test.com', // 255文字を超える
            'from_email' => str_repeat('b', 250) . '@test.com', // 255文字を超える
            'email_notifications_enabled' => true,
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('notification_email', $validator->errors()->toArray());
        $this->assertArrayHasKey('from_email', $validator->errors()->toArray());
    }
}
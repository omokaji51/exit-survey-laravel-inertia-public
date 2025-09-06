<?php

namespace Tests\Unit\Requests;

use App\Http\Requests\Auth\LoginRequest;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;

class LoginRequestTest extends TestCase
{
    protected function getValidator($data)
    {
        $request = new LoginRequest();
        return Validator::make($data, $request->rules(), $request->messages(), $request->attributes());
    }

    public function test_valid_login_data_passes_validation()
    {
        $data = [
            'email' => 'test@example.com',
            'password' => 'password123',
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_email_is_required()
    {
        $data = [
            'password' => 'password123',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
        $this->assertEquals('メールアドレスは必須項目です。', $validator->errors()->first('email'));
    }

    public function test_password_is_required()
    {
        $data = [
            'email' => 'test@example.com',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
        $this->assertEquals('パスワードは必須項目です。', $validator->errors()->first('password'));
    }

    public function test_email_must_be_valid_format()
    {
        $data = [
            'email' => 'invalid-email',
            'password' => 'password123',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
        $this->assertEquals('メールアドレスの形式が正しくありません。', $validator->errors()->first('email'));
    }

    public function test_password_minimum_length()
    {
        $data = [
            'email' => 'test@example.com',
            'password' => 'short',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
        $this->assertEquals('パスワードは8文字以上で入力してください。', $validator->errors()->first('password'));
    }

    public function test_email_maximum_length()
    {
        $data = [
            'email' => str_repeat('a', 250) . '@test.com', // 255文字を超える
            'password' => 'password123',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
    }

    public function test_password_maximum_length()
    {
        $data = [
            'email' => 'test@example.com',
            'password' => str_repeat('a', 256), // 255文字を超える
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
    }
}
<?php

namespace Tests\Unit\Requests;

use App\Http\Requests\Auth\RegisterRequest;
use Illuminate\Support\Facades\Validator;
use Tests\TestCase;
use App\Models\User;
use Illuminate\Foundation\Testing\RefreshDatabase;

class RegisterRequestTest extends TestCase
{
    use RefreshDatabase;
    protected function getValidator($data)
    {
        $request = new RegisterRequest();
        return Validator::make($data, $request->rules(), $request->messages(), $request->attributes());
    }

    public function test_valid_registration_data_passes_validation()
    {
        $data = [
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => '山田',
            'last_name' => '太郎',
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_all_fields_are_required()
    {
        $data = [];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
        $this->assertArrayHasKey('first_name', $validator->errors()->toArray());
        $this->assertArrayHasKey('last_name', $validator->errors()->toArray());
    }

    public function test_email_must_be_unique()
    {
        User::factory()->create(['email' => 'existing@example.com']);

        $data = [
            'email' => 'existing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => '山田',
            'last_name' => '太郎',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('email', $validator->errors()->toArray());
        $this->assertEquals('このメールアドレスは既に使用されています。', $validator->errors()->first('email'));
    }

    public function test_password_confirmation_must_match()
    {
        $data = [
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'different',
            'first_name' => '山田',
            'last_name' => '太郎',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('password', $validator->errors()->toArray());
        $this->assertEquals('パスワードが一致しません。', $validator->errors()->first('password'));
    }

    public function test_name_fields_have_minimum_length()
    {
        $data = [
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => '',
            'last_name' => '',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('first_name', $validator->errors()->toArray());
        $this->assertArrayHasKey('last_name', $validator->errors()->toArray());
    }

    public function test_name_fields_have_maximum_length()
    {
        $data = [
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => str_repeat('あ', 101), // 100文字を超える
            'last_name' => str_repeat('あ', 101), // 100文字を超える
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('first_name', $validator->errors()->toArray());
        $this->assertArrayHasKey('last_name', $validator->errors()->toArray());
    }
}
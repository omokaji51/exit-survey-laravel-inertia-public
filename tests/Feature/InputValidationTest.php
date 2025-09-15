<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Survey;
use App\Models\Question;
use App\Models\Response;
use Illuminate\Foundation\Testing\RefreshDatabase;

class InputValidationTest extends TestCase
{
    use RefreshDatabase;

    protected $admin;
    protected $user;
    protected $survey;
    protected $questions;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->admin = User::factory()->admin()->create();
        $this->user = User::factory()->create();
        
        $this->survey = Survey::factory()->create([
            'title' => '退職者アンケート',
            'is_active' => true,
        ]);
        
        $this->questions = [
            Question::factory()->create([
                'survey_id' => $this->survey->id,
                'type' => 'text',
                'order' => 1,
            ]),
            Question::factory()->create([
                'survey_id' => $this->survey->id,
                'type' => 'textarea',
                'order' => 2,
            ]),
        ];
    }

    /**
     * ログイン検証テスト
     */
    public function test_login_validation_errors()
    {
        $response = $this->post('/login', []);
        
        $response->assertSessionHasErrors([
            'email' => 'メールアドレスは必須項目です。',
            'password' => 'パスワードは必須項目です。',
        ]);
    }

    public function test_login_with_invalid_email_format()
    {
        $response = $this->post('/login', [
            'email' => 'invalid-email',
            'password' => 'password123',
        ]);
        
        $response->assertSessionHasErrors([
            'email' => 'メールアドレスの形式が正しくありません。',
        ]);
    }


    /**
     * 登録検証テスト
     */
    public function test_registration_validation_errors()
    {
        $response = $this->post('/register', []);
        
        $response->assertSessionHasErrors([
            'email' => 'メールアドレスは必須項目です。',
            'password' => 'パスワードは必須項目です。',
            'first_name' => '名前（姓）は必須項目です。',
            'last_name' => '名前（名）は必須項目です。',
        ]);
    }

    public function test_registration_password_validation()
    {
        $response = $this->post('/register', [
            'email' => 'test@example.com',
            'password' => 'short',
            'password_confirmation' => 'short',
            'first_name' => '山田',
            'last_name' => '太郎',
        ]);
        
        $response->assertSessionHasErrors([
            'password' => 'パスワードは8文字以上で入力してください。',
        ]);
    }

    public function test_registration_password_confirmation_mismatch()
    {
        $response = $this->post('/register', [
            'email' => 'test@example.com',
            'password' => 'password123',
            'password_confirmation' => 'different',
            'first_name' => '山田',
            'last_name' => '太郎',
        ]);
        
        $response->assertSessionHasErrors([
            'password' => 'パスワードが一致しません。',
        ]);
    }

    public function test_registration_duplicate_email()
    {
        User::factory()->create(['email' => 'existing@example.com']);
        
        $response = $this->post('/register', [
            'email' => 'existing@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => '山田',
            'last_name' => '太郎',
        ]);
        
        $response->assertSessionHasErrors(['email']);
    }


    /**
     * アンケート回答保存検証テスト
     */
    public function test_save_answer_validation()
    {
        $this->actingAs($this->user);
        
        $response = Response::create([
            'user_id' => $this->user->id,
            'survey_id' => $this->survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);
        
        // 存在しない質問IDでの保存
        $response = $this->post("/survey/{$this->survey->id}/save", [
            'answers' => [
                [
                    'question_id' => 99999,
                    'value' => 'テスト回答',
                ],
            ],
        ]);
        
        $response->assertSessionHasErrors(['answers.0.question_id']);
    }


    public function test_save_answer_time_spent_validation()
    {
        $this->actingAs($this->user);
        
        $response = Response::create([
            'user_id' => $this->user->id,
            'survey_id' => $this->survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);
        
        // 最大値を超える時間
        $response = $this->post("/survey/{$this->survey->id}/save", [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => 'テスト回答',
                ],
            ],
            'time_spent' => 100000, // 24時間を超える
        ]);
        
        $response->assertSessionHasErrors(['time_spent']);
    }

    /**
     * 管理者設定検証テスト
     */
    public function test_admin_settings_validation()
    {
        $this->actingAs($this->admin);
        
        // 必須の送信元メールアドレスが空
        $response = $this->post('/settings', [
            'notification_email' => 'admin@example.com',
            'from_email' => '',
            'email_notifications_enabled' => true,
        ]);
        
        $response->assertSessionHasErrors([
            'from_email' => '送信元メールアドレスは必須です。',
        ]);
    }

    public function test_admin_settings_invalid_email_format()
    {
        $this->actingAs($this->admin);
        
        $response = $this->post('/settings', [
            'notification_email' => 'invalid-email',
            'from_email' => 'also-invalid',
            'email_notifications_enabled' => true,
        ]);
        
        $response->assertSessionHasErrors([
            'notification_email' => '通知先メールアドレスの形式が正しくありません。',
            'from_email' => '送信元メールアドレスの形式が正しくありません。',
        ]);
    }

    /**
     * 正常系テスト
     */
    public function test_valid_registration()
    {
        $response = $this->post('/register', [
            'email' => 'newuser@example.com',
            'password' => 'password123',
            'password_confirmation' => 'password123',
            'first_name' => '山田',
            'last_name' => '太郎',
        ]);
        
        $response->assertRedirect();
        $this->assertDatabaseHas('users', [
            'email' => 'newuser@example.com',
            'first_name' => '山田',
            'last_name' => '太郎',
        ]);
    }

    public function test_valid_answer_submission()
    {
        $this->actingAs($this->user);
        
        Response::create([
            'user_id' => $this->user->id,
            'survey_id' => $this->survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);
        
        $response = $this->post("/survey/{$this->survey->id}/complete", [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => '安全なテキスト回答です。',
                ],
                [
                    'question_id' => $this->questions[1]->id,
                    'value' => '長い回答も可能です。'.str_repeat('あ', 1000),
                ],
            ],
            'time_spent' => 300, // 5分
        ]);
        
        $response->assertRedirect('/home')
            ->assertSessionHas('success', 'アンケートが完了しました。ご協力ありがとうございました。');
    }
}
<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Survey;
use App\Models\Question;
use App\Models\Response;
use App\Models\Answer;
use Illuminate\Foundation\Testing\RefreshDatabase;
use Inertia\Testing\AssertableInertia;

class AdminResponseDetailTest extends TestCase
{
    use RefreshDatabase;

    private User $admin;
    private User $user;
    private Survey $survey;
    private Response $response;

    protected function setUp(): void
    {
        parent::setUp();
        
        // 管理者とユーザーを作成
        $this->admin = User::factory()->create(['role' => 'admin']);
        $this->user = User::factory()->create(['role' => 'user']);
        
        // アンケートと質問を作成
        $this->survey = Survey::factory()->create();
        
        // 質問を作成
        Question::factory()->create([
            'survey_id' => $this->survey->id,
            'title' => 'テキスト質問',
            'type' => 'text',
            'required' => true,
            'order' => 1,
        ]);
        
        Question::factory()->create([
            'survey_id' => $this->survey->id,
            'title' => 'ラジオボタン質問',
            'type' => 'radio',
            'options' => json_encode(['選択肢1', '選択肢2', '選択肢3']),
            'required' => true,
            'order' => 2,
        ]);
        
        Question::factory()->create([
            'survey_id' => $this->survey->id,
            'title' => 'チェックボックス質問',
            'type' => 'checkbox',
            'options' => json_encode(['オプションA', 'オプションB', 'オプションC']),
            'required' => false,
            'order' => 3,
        ]);
        
        // 回答を作成
        $this->response = Response::factory()->create([
            'user_id' => $this->user->id,
            'survey_id' => $this->survey->id,
            'is_completed' => true,
            'completed_at' => now(),
            'time_spent' => 300, // 5分
        ]);
    }

    public function test_管理者は回答詳細ページを閲覧できる(): void
    {
        $this->actingAs($this->admin)
            ->get("/admin/responses/{$this->response->id}")
            ->assertStatus(200)
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Admin/ResponseDetail')
                ->has('response', fn (AssertableInertia $response) => $response
                    ->where('id', $this->response->id)
                    ->has('user_id')
                    ->has('survey_id')
                    ->has('started_at')
                    ->has('created_at')
                    ->has('updated_at')
                    ->has('user', fn (AssertableInertia $user) => $user
                        ->where('id', $this->user->id)
                        ->where('first_name', $this->user->first_name)
                        ->where('last_name', $this->user->last_name)
                        ->where('email', $this->user->email)
                        ->where('role', $this->user->role)
                        ->has('is_demo')
                        ->has('email_verified_at')
                        ->has('created_at')
                        ->has('updated_at')
                    )
                    ->has('survey', fn (AssertableInertia $survey) => $survey
                        ->has('id')
                        ->has('title')
                        ->has('description')
                        ->has('is_active')
                        ->has('time_limit')
                        ->has('created_at')
                        ->has('updated_at')
                    )
                    ->where('is_completed', true)
                    ->has('completed_at')
                    ->where('time_spent', 300)
                    ->has('answers')
                )
            );
    }

    public function test_一般ユーザーは回答詳細ページを閲覧できない(): void
    {
        $this->actingAs($this->user)
            ->get("/admin/responses/{$this->response->id}")
            ->assertRedirect('/home');
    }

    public function test_ゲストは回答詳細ページを閲覧できない(): void
    {
        $this->get("/admin/responses/{$this->response->id}")
            ->assertRedirect('/login');
    }

    public function test_回答詳細ページで各種回答が正しく表示される(): void
    {
        // 各質問タイプの回答を作成
        $questions = $this->survey->questions()->orderBy('order')->get();
        
        // テキスト回答
        Answer::factory()->create([
            'response_id' => $this->response->id,
            'question_id' => $questions[0]->id,
            'value' => 'これはテキスト回答です',
        ]);
        
        // ラジオボタン回答
        Answer::factory()->create([
            'response_id' => $this->response->id,
            'question_id' => $questions[1]->id,
            'value' => '選択肢2',
        ]);
        
        // チェックボックス回答（複数選択）
        Answer::factory()->create([
            'response_id' => $this->response->id,
            'question_id' => $questions[2]->id,
            'value' => json_encode(['オプションA', 'オプションC']),
        ]);
        
        $this->actingAs($this->admin)
            ->get("/admin/responses/{$this->response->id}")
            ->assertStatus(200)
            ->assertInertia(fn (AssertableInertia $page) => $page
                ->component('Admin/ResponseDetail')
                ->has('response.answers', 3, fn (AssertableInertia $answer) => $answer
                    ->has('id')
                    ->has('response_id')
                    ->has('question_id')
                    ->has('value')
                    ->has('created_at')
                    ->has('updated_at')
                    ->has('question', fn (AssertableInertia $question) => $question
                        ->has('id')
                        ->has('survey_id')
                        ->has('title')
                        ->has('type')
                        ->has('description')
                        ->has('options')
                        ->has('required')
                        ->has('order')
                        ->has('created_at')
                    )
                )
            );
    }

    public function test_管理者は回答を削除できる(): void
    {
        $this->actingAs($this->admin)
            ->delete("/admin/responses/{$this->response->id}")
            ->assertRedirect()
            ->assertSessionHas('success');
            
        $this->assertDatabaseMissing('responses', ['id' => $this->response->id]);
    }

    public function test_存在しない回答の詳細ページは404エラーになる(): void
    {
        $this->actingAs($this->admin)
            ->get("/admin/responses/999999")
            ->assertStatus(404);
    }
}
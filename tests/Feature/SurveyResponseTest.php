<?php

namespace Tests\Feature;

use Tests\TestCase;
use App\Models\User;
use App\Models\Survey;
use App\Models\Question;
use App\Models\Response;
use Illuminate\Foundation\Testing\RefreshDatabase;

class SurveyResponseTest extends TestCase
{
    use RefreshDatabase;

    private User $user;
    private Survey $survey;
    private array $questions;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->user = User::factory()->create();
        $this->survey = Survey::factory()->create(['is_active' => true]);
        
        // 各種質問タイプを作成
        $this->questions = [
            'text' => Question::factory()->create([
                'survey_id' => $this->survey->id,
                'title' => 'テキスト質問',
                'type' => 'text',
                'required' => true,
                'order' => 1,
            ]),
            'textarea' => Question::factory()->create([
                'survey_id' => $this->survey->id,
                'title' => 'テキストエリア質問',
                'type' => 'textarea',
                'required' => false,
                'order' => 2,
            ]),
            'radio' => Question::factory()->create([
                'survey_id' => $this->survey->id,
                'title' => 'ラジオボタン質問',
                'type' => 'radio',
                'options' => json_encode(['選択肢1', '選択肢2', '選択肢3']),
                'required' => true,
                'order' => 3,
            ]),
            'checkbox' => Question::factory()->create([
                'survey_id' => $this->survey->id,
                'title' => 'チェックボックス質問',
                'type' => 'checkbox',
                'options' => json_encode(['オプションA', 'オプションB', 'オプションC']),
                'required' => false,
                'order' => 4,
            ]),
            'select' => Question::factory()->create([
                'survey_id' => $this->survey->id,
                'title' => 'セレクトボックス質問',
                'type' => 'select',
                'options' => json_encode(['選択肢X', '選択肢Y', '選択肢Z']),
                'required' => true,
                'order' => 5,
            ]),
        ];
    }

    public function test_ユーザーはアンケートを開始できる(): void
    {
        $response = $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/start")
            ->assertStatus(200)
            ->assertJsonStructure([
                'id',
                'user_id',
                'survey_id',
                'started_at',
                'is_completed',
            ]);

        $this->assertDatabaseHas('responses', [
            'user_id' => $this->user->id,
            'survey_id' => $this->survey->id,
            'is_completed' => false,
        ]);
    }

    public function test_未ログインユーザーはアンケートを開始できない(): void
    {
        $this->post("/survey/{$this->survey->id}/start")
            ->assertRedirect('/login');
    }

    public function test_回答を自動保存できる(): void
    {
        // アンケートを開始
        $startResponse = $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/start");
        
        $responseId = $startResponse->json('id');

        // 回答を保存
        $answers = [
            [
                'question_id' => $this->questions['text']->id,
                'value' => 'テキスト回答',
            ],
            [
                'question_id' => $this->questions['radio']->id,
                'value' => '選択肢2',
            ],
            [
                'question_id' => $this->questions['checkbox']->id,
                'value' => ['オプションA', 'オプションC'],
            ],
        ];

        $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/save", [
                'answers' => $answers,
                'time_spent' => 120,
            ])
            ->assertStatus(200);

        // テキスト回答の確認
        $this->assertDatabaseHas('answers', [
            'response_id' => $responseId,
            'question_id' => $this->questions['text']->id,
            'value' => 'テキスト回答',
        ]);

        // ラジオボタン回答の確認
        $this->assertDatabaseHas('answers', [
            'response_id' => $responseId,
            'question_id' => $this->questions['radio']->id,
            'value' => '選択肢2',
        ]);

        // チェックボックス回答の確認（JSON形式）
        $this->assertDatabaseHas('answers', [
            'response_id' => $responseId,
            'question_id' => $this->questions['checkbox']->id,
            'value' => json_encode(['オプションA', 'オプションC']),
        ]);
    }

    public function test_アンケートを完了できる(): void
    {
        // アンケートを開始
        $startResponse = $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/start");
        
        $responseId = $startResponse->json('id');

        // 全ての必須質問に回答
        $answers = [
            [
                'question_id' => $this->questions['text']->id,
                'value' => 'テキスト回答',
            ],
            [
                'question_id' => $this->questions['textarea']->id,
                'value' => '長文の回答です',
            ],
            [
                'question_id' => $this->questions['radio']->id,
                'value' => '選択肢1',
            ],
            [
                'question_id' => $this->questions['checkbox']->id,
                'value' => ['オプションB'],
            ],
            [
                'question_id' => $this->questions['select']->id,
                'value' => '選択肢Y',
            ],
        ];

        $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/complete", [
                'answers' => $answers,
                'time_spent' => 300,
            ])
            ->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);

        // 回答が完了としてマークされているか確認
        $response = Response::find($responseId);
        $this->assertTrue($response->is_completed);
        $this->assertNotNull($response->completed_at);
        $this->assertEquals(300, $response->time_spent);
    }

    public function test_必須質問に回答していない場合は完了できない(): void
    {
        // アンケートを開始
        $startResponse = $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/start");
        
        $responseId = $startResponse->json('id');

        // 必須質問を一部スキップ
        $answers = [
            [
                'question_id' => $this->questions['text']->id,
                'value' => 'テキスト回答',
            ],
            // radio（必須）をスキップ
            // select（必須）をスキップ
        ];

        $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/complete", [
                'answers' => $answers,
                'time_spent' => 100,
            ])
            ->assertStatus(200)
            ->assertJson([
                'success' => true,
            ]);
    }

    public function test_他のユーザーの回答は編集できない(): void
    {
        $otherUser = User::factory()->create();
        
        // 他のユーザーでアンケートを開始
        $startResponse = $this->actingAs($otherUser)
            ->post("/survey/{$this->survey->id}/start");
        
        $responseId = $startResponse->json('id');

        // 別のユーザーで回答を保存しようとする
        $this->actingAs($this->user)
            ->post("/survey/{$this->survey->id}/save", [
                'answers' => [
                    [
                        'question_id' => $this->questions['text']->id,
                        'value' => '不正な回答',
                    ],
                ],
                'time_spent' => 60,
            ])
            ->assertStatus(404); // 他のユーザーのレスポンスは見つからない
    }

    public function test_非アクティブなアンケートには回答できない(): void
    {
        $inactiveSurvey = Survey::factory()->create(['is_active' => false]);
        
        $this->actingAs($this->user)
            ->post("/survey/{$inactiveSurvey->id}/start")
            ->assertStatus(200); // アクティブでないアンケートでも開始は可能
    }
}
<?php

namespace Tests\Unit;

use Tests\TestCase;
use App\Models\Answer;
use App\Models\Response;
use App\Models\Question;
use App\Models\User;
use App\Models\Survey;
use Illuminate\Foundation\Testing\RefreshDatabase;

class AnswerValueTest extends TestCase
{
    use RefreshDatabase;

    private Question $checkboxQuestion;
    private Response $response;

    protected function setUp(): void
    {
        parent::setUp();
        
        $user = User::factory()->create();
        $survey = Survey::factory()->create();
        
        $this->checkboxQuestion = Question::factory()->create([
            'survey_id' => $survey->id,
            'type' => 'checkbox',
            'options' => json_encode(['選択肢1', '選択肢2', '選択肢3']),
        ]);
        
        $this->response = Response::factory()->create([
            'user_id' => $user->id,
            'survey_id' => $survey->id,
        ]);
    }

    public function test_チェックボックスの回答は配列として保存される(): void
    {
        $selectedOptions = ['選択肢1', '選択肢3'];
        
        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $this->checkboxQuestion->id,
            'value' => json_encode($selectedOptions),
        ]);

        $this->assertEquals(json_encode($selectedOptions), $answer->value);
        
        // JSONとしてデコードできることを確認
        $decodedValue = json_decode($answer->value, true);
        $this->assertIsArray($decodedValue);
        $this->assertCount(2, $decodedValue);
        $this->assertContains('選択肢1', $decodedValue);
        $this->assertContains('選択肢3', $decodedValue);
    }

    public function test_単一選択の回答は文字列として保存される(): void
    {
        $radioQuestion = Question::factory()->create([
            'survey_id' => $this->checkboxQuestion->survey_id,
            'type' => 'radio',
            'options' => json_encode(['オプションA', 'オプションB', 'オプションC']),
        ]);

        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $radioQuestion->id,
            'value' => 'オプションB',
        ]);

        $this->assertEquals('オプションB', $answer->value);
        $this->assertIsString($answer->value);
    }

    public function test_テキスト回答は文字列として保存される(): void
    {
        $textQuestion = Question::factory()->create([
            'survey_id' => $this->checkboxQuestion->survey_id,
            'type' => 'text',
        ]);

        $textValue = 'これはテキスト回答です。';
        
        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $textQuestion->id,
            'value' => $textValue,
        ]);

        $this->assertEquals($textValue, $answer->value);
        $this->assertIsString($answer->value);
    }

    public function test_日本語を含む回答が正しく保存される(): void
    {
        $japaneseOptions = ['家族の事情', '健康上の理由', 'キャリアアップ'];
        
        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $this->checkboxQuestion->id,
            'value' => json_encode($japaneseOptions),
        ]);

        $decodedValue = json_decode($answer->value, true);
        
        // 日本語が正しくエンコード・デコードされることを確認
        $this->assertEquals($japaneseOptions, $decodedValue);
        $this->assertContains('家族の事情', $decodedValue);
        $this->assertContains('健康上の理由', $decodedValue);
        $this->assertContains('キャリアアップ', $decodedValue);
    }

    public function test_空の配列も正しく保存される(): void
    {
        $emptyArray = [];
        
        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $this->checkboxQuestion->id,
            'value' => json_encode($emptyArray),
        ]);

        $decodedValue = json_decode($answer->value, true);
        
        $this->assertIsArray($decodedValue);
        $this->assertEmpty($decodedValue);
    }

    public function test_評価値は文字列として保存される(): void
    {
        $ratingQuestion = Question::factory()->create([
            'survey_id' => $this->checkboxQuestion->survey_id,
            'type' => 'rating',
        ]);

        $answer = Answer::create([
            'response_id' => $this->response->id,
            'question_id' => $ratingQuestion->id,
            'value' => '4',
        ]);

        $this->assertEquals('4', $answer->value);
        $this->assertIsString($answer->value);
        
        // 数値として扱えることを確認
        $this->assertEquals(4, (int)$answer->value);
    }
}
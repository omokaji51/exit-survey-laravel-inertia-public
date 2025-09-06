<?php

namespace Tests\Unit\Requests;

use App\Http\Requests\Survey\SaveAnswerRequest;
use Illuminate\Support\Facades\Validator;
use Illuminate\Routing\Route;
use Tests\TestCase;
use App\Models\Survey;
use App\Models\Question;

class SaveAnswerRequestTest extends TestCase
{
    protected $survey;
    protected $questions;

    protected function setUp(): void
    {
        parent::setUp();
        
        $this->survey = Survey::factory()->create();
        $this->questions = Question::factory()->count(2)->create(['survey_id' => $this->survey->id]);
    }

    protected function getValidator($data)
    {
        $request = new SaveAnswerRequest();
        
        // ルートパラメーターをセット
        $request->setRouteResolver(function () {
            $route = new Route('POST', 'survey/{survey}/save', []);
            $route->bind($request = app('request'));
            $route->setParameter('survey', $this->survey);
            return $route;
        });
        
        return Validator::make($data, $request->rules(), $request->messages(), $request->attributes());
    }

    public function test_valid_answer_data_passes_validation()
    {
        $data = [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => 'テスト回答',
                ],
            ],
            'time_spent' => 300,
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_answers_can_be_empty_array()
    {
        $data = [
            'answers' => [],
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_time_spent_is_optional()
    {
        $data = [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => 'テスト回答',
                ],
            ],
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_time_spent_must_be_integer()
    {
        $data = [
            'answers' => [],
            'time_spent' => 'not-a-number',
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('time_spent', $validator->errors()->toArray());
    }

    public function test_time_spent_cannot_exceed_24_hours()
    {
        $data = [
            'answers' => [],
            'time_spent' => 86401, // 24時間を超える
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('time_spent', $validator->errors()->toArray());
        $this->assertEquals('回答時間が最大値（24時間）を超えています。', $validator->errors()->first('time_spent'));
    }

    public function test_question_id_must_exist()
    {
        $data = [
            'answers' => [
                [
                    'question_id' => 99999,
                    'value' => 'テスト回答',
                ],
            ],
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('answers.0.question_id', $validator->errors()->toArray());
    }

    public function test_answer_value_can_be_null()
    {
        $data = [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => null,
                ],
            ],
        ];

        $validator = $this->getValidator($data);

        $this->assertTrue($validator->passes());
    }

    public function test_answer_value_maximum_length()
    {
        $data = [
            'answers' => [
                [
                    'question_id' => $this->questions[0]->id,
                    'value' => str_repeat('あ', 65536), // 65535文字を超える
                ],
            ],
        ];

        $validator = $this->getValidator($data);

        $this->assertFalse($validator->passes());
        $this->assertArrayHasKey('answers.0.value', $validator->errors()->toArray());
    }
}
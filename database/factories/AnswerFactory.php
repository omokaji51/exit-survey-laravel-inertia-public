<?php

namespace Database\Factories;

use App\Models\Answer;
use App\Models\Response;
use App\Models\Question;
use Illuminate\Database\Eloquent\Factories\Factory;

class AnswerFactory extends Factory
{
    protected $model = Answer::class;

    public function definition(): array
    {
        return [
            'response_id' => Response::factory(),
            'question_id' => Question::factory(),
            'value' => $this->faker->sentence(),
        ];
    }
}
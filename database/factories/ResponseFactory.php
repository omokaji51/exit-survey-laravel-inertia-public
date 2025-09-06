<?php

namespace Database\Factories;

use App\Models\Response;
use App\Models\User;
use App\Models\Survey;
use Illuminate\Database\Eloquent\Factories\Factory;

class ResponseFactory extends Factory
{
    protected $model = Response::class;

    public function definition(): array
    {
        return [
            'user_id' => User::factory(),
            'survey_id' => Survey::factory(),
            'is_completed' => $this->faker->boolean(70), // 70%の確率で完了
            'completed_at' => function (array $attributes) {
                return $attributes['is_completed'] ? $this->faker->dateTimeThisMonth() : null;
            },
            'time_spent' => function (array $attributes) {
                return $attributes['is_completed'] ? $this->faker->numberBetween(60, 1800) : null; // 1分〜30分
            },
        ];
    }

    /**
     * 完了した回答として定義
     */
    public function completed(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'is_completed' => true,
                'completed_at' => now(),
                'time_spent' => $this->faker->numberBetween(300, 1200), // 5分〜20分
            ];
        });
    }

    /**
     * 未完了の回答として定義
     */
    public function incomplete(): static
    {
        return $this->state(function (array $attributes) {
            return [
                'is_completed' => false,
                'completed_at' => null,
                'time_spent' => null,
            ];
        });
    }
}
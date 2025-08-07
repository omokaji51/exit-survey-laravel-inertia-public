<?php

namespace Database\Factories;

use Illuminate\Database\Eloquent\Factories\Factory;

/**
 * @extends \Illuminate\Database\Eloquent\Factories\Factory<\App\Models\Question>
 */
class QuestionFactory extends Factory
{
    /**
     * Define the model's default state.
     *
     * @return array<string, mixed>
     */
    public function definition(): array
    {
        $type = $this->faker->randomElement(['text', 'textarea', 'radio', 'checkbox']);
        $options = null;
        
        if (in_array($type, ['radio', 'checkbox'])) {
            $options = $this->faker->randomElements([
                '非常に満足', '満足', '普通', '不満', '非常に不満',
                '強く同意する', '同意する', 'どちらでもない', '同意しない', '強く同意しない',
                'はい', 'いいえ', 'わからない'
            ], $this->faker->numberBetween(3, 5));
        }
        
        return [
            'type' => $type,
            'title' => $this->faker->sentence() . '？',
            'description' => $this->faker->optional(0.3)->paragraph(),
            'options' => $options,
            'required' => $this->faker->boolean(70),
            'order' => $this->faker->numberBetween(1, 20),
        ];
    }
}

<?php

namespace Database\Seeders;

use Illuminate\Database\Console\Seeds\WithoutModelEvents;
use Illuminate\Database\Seeder;
use App\Models\Survey;
use App\Models\Question;
use App\Models\Response;
use App\Models\Answer;
use App\Models\User;

class DemoDataSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 退職者アンケートのサンプルデータを作成
        $survey = Survey::create([
            'title' => '退職者アンケート',
            'description' => 'ご退職にあたり、今後の改善のためにアンケートにご協力ください。',
            'time_limit' => 30,
            'is_active' => true,
        ]);

        // 退職理由に関する質問
        $questions = [
            [
                'type' => 'radio',
                'title' => '退職の主な理由をお聞かせください',
                'options' => ['キャリアアップ', '給与・待遇', '職場環境', '人間関係', '健康上の理由', 'その他'],
                'required' => true,
                'order' => 1,
            ],
            [
                'type' => 'radio',
                'title' => '職場の雰囲気について満足していましたか？',
                'options' => ['非常に満足', '満足', '普通', '不満', '非常に不満'],
                'required' => true,
                'order' => 2,
            ],
            [
                'type' => 'radio',
                'title' => '上司とのコミュニケーションはいかがでしたか？',
                'options' => ['非常に良い', '良い', '普通', '悪い', '非常に悪い'],
                'required' => true,
                'order' => 3,
            ],
            [
                'type' => 'checkbox',
                'title' => '会社に改善してほしい点があればお選びください（複数選択可）',
                'options' => ['給与制度', '評価制度', '研修制度', '福利厚生', '労働時間', 'コミュニケーション', 'その他'],
                'required' => false,
                'order' => 4,
            ],
            [
                'type' => 'textarea',
                'title' => 'その他、ご意見・ご感想があればお聞かせください',
                'options' => null,
                'required' => false,
                'order' => 5,
            ],
        ];

        foreach ($questions as $questionData) {
            Question::create(array_merge($questionData, ['survey_id' => $survey->id]));
        }

        // サンプル回答データも作成
        $user = User::first();
        if ($user) {
            $response = Response::create([
                'user_id' => $user->id,
                'survey_id' => $survey->id,
                'started_at' => now()->subMinutes(25),
                'completed_at' => now()->subMinutes(20),
                'time_spent' => 300, // 5分
                'is_completed' => true,
            ]);

            // サンプル回答
            $sampleAnswers = [
                1 => 'キャリアアップ',
                2 => '満足',
                3 => '良い',
                4 => ['給与制度', '研修制度'],
                5 => 'とても良い会社でした。ありがとうございました。',
            ];

            $questions = $survey->questions;
            foreach ($questions as $question) {
                if (isset($sampleAnswers[$question->order])) {
                    Answer::create([
                        'response_id' => $response->id,
                        'question_id' => $question->id,
                        'value' => is_array($sampleAnswers[$question->order]) 
                            ? json_encode($sampleAnswers[$question->order])
                            : $sampleAnswers[$question->order],
                    ]);
                }
            }
        }
        
        echo "\n退職者アンケートのサンプルデータを作成しました！\n";
        echo "Survey ID: {$survey->id}\n";
        echo "Questions: " . $survey->questions()->count() . "\n";
        if ($user) {
            echo "Sample Response ID: {$response->id}\n";
        }
    }
}

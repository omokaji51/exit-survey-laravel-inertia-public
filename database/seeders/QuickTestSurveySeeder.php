<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Survey;
use App\Models\Question;

class QuickTestSurveySeeder extends Seeder
{
    public function run()
    {
        $survey = Survey::create([
            'title' => '動作確認用退職者アンケート（5問）',
            'description' => '開発・テスト用の短いアンケートです。実際の退職者アンケートの前に動作確認にご利用ください。',
            'time_limit' => 5, // 5問に合わせて5分に設定
            'is_active' => true,
        ]);

        $questions = [
            [
                'title' => '退職を決意した主な理由を教えてください。',
                'type' => 'radio',
                'options' => json_encode(['キャリアアップのため', '労働環境への不満', '給与・待遇への不満', '人間関係の問題', 'ワークライフバランスの改善', 'その他']),
                'required' => true,
                'order' => 1
            ],
            [
                'title' => '在職中に最も満足していた点は何ですか？',
                'type' => 'text',
                'options' => null,
                'required' => true,
                'order' => 2
            ],
            [
                'title' => '会社の福利厚生についての満足度を教えてください。',
                'type' => 'radio',
                'options' => json_encode(['非常に満足', '満足', '普通', '不満', '非常に不満']),
                'required' => true,
                'order' => 3
            ],
            [
                'title' => '上司との関係性はいかがでしたか？',
                'type' => 'radio',
                'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']),
                'required' => true,
                'order' => 4
            ],
            [
                'title' => '今後の会社の改善点について、ご意見があればお聞かせください。',
                'type' => 'textarea',
                'options' => null,
                'required' => false,
                'order' => 5
            ],
        ];

        foreach ($questions as $q) {
            Question::create([
                'survey_id' => $survey->id,
                'title' => $q['title'],
                'type' => $q['type'],
                'options' => $q['options'],
                'required' => $q['required'],
                'order' => $q['order'],
            ]);
        }
    }
}
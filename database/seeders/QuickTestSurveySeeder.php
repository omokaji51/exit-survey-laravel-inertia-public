<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Survey;
use App\Models\Question;

class QuickTestSurveySeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        // 動作確認用の短いアンケートを作成
        $survey = Survey::create([
            'title' => '動作確認用アンケート（5問）',
            'description' => 'システムの動作確認用の短いアンケートです。5問で完了します。',
            'time_limit' => 5, // 5分
            'is_active' => true,
        ]);

        // 質問を追加
        $questions = [
            [
                'title' => '現在の部署はどちらですか？',
                'type' => 'radio',
                'options' => ['営業部', '技術部', '総務部', '人事部', 'その他'],
                'required' => true,
                'order' => 1,
            ],
            [
                'title' => '在籍年数を教えてください',
                'type' => 'radio',
                'options' => ['1年未満', '1-3年', '3-5年', '5-10年', '10年以上'],
                'required' => true,
                'order' => 2,
            ],
            [
                'title' => '退職理由を選択してください（複数選択可）',
                'type' => 'checkbox',
                'options' => ['キャリアアップ', '給与・待遇', '職場環境', '家族の事情', 'その他'],
                'required' => true,
                'order' => 3,
            ],
            [
                'title' => '会社の良かった点を教えてください',
                'type' => 'textarea',
                'options' => null,
                'required' => false,
                'order' => 4,
            ],
            [
                'title' => '今後の改善点があれば教えてください',
                'type' => 'textarea',
                'options' => null,
                'required' => false,
                'order' => 5,
            ],
        ];

        foreach ($questions as $questionData) {
            Question::create([
                'survey_id' => $survey->id,
                'title' => $questionData['title'],
                'type' => $questionData['type'],
                'options' => $questionData['options'],
                'required' => $questionData['required'],
                'order' => $questionData['order'],
            ]);
        }

        $this->command->info('動作確認用アンケート（5問）を作成しました。');
    }
}
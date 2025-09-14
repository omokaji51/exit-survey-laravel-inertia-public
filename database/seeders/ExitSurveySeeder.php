<?php

namespace Database\Seeders;

use Illuminate\Database\Seeder;
use App\Models\Survey;
use App\Models\Question;
use Illuminate\Support\Str;

class ExitSurveySeeder extends Seeder
{
    public function run()
    {
        $survey = Survey::create([
            'title' => '退職者アンケート',
            'description' => '退職に関する貴重なご意見をお聞かせください。',
            'time_limit' => 15, // 15問に合わせて15分に設定
            'is_active' => true,
        ]);

        $questions = [
            // 基本情報（2問）
            ['text' => '現在の職位を教えてください。', 'type' => 'select', 'options' => json_encode(['一般社員', '主任・係長', '課長', '部長', 'その他']), 'required' => true, 'order' => 1],
            ['text' => '勤続年数を教えてください。', 'type' => 'select', 'options' => json_encode(['1年未満', '1-3年', '3-5年', '5-10年', '10年以上']), 'required' => true, 'order' => 2],
            
            // 退職理由（1問）
            ['text' => '退職理由を教えてください。（複数選択可）', 'type' => 'checkbox', 'options' => json_encode(['転職', '結婚・出産', '家族の事情', '健康上の理由', '給与・待遇への不満', '人間関係', 'キャリアアップ', 'その他']), 'required' => true, 'order' => 3],
            
            // 労働環境・職場関係（4問）
            ['text' => '会社の労働環境についてどう思いますか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 4],
            ['text' => '上司との関係はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 5],
            ['text' => 'ワークライフバランスはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 6],
            ['text' => '仕事にやりがいを感じていましたか？', 'type' => 'radio', 'options' => json_encode(['非常に感じる', '感じる', '普通', 'あまり感じない', '全く感じない']), 'required' => true, 'order' => 7],
            
            // 待遇・評価（3問）
            ['text' => '給与・賞与に満足していましたか？', 'type' => 'radio', 'options' => json_encode(['非常に満足', '満足', '普通', '不満', '非常に不満']), 'required' => true, 'order' => 8],
            ['text' => '評価制度は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に適切', '適切', '普通', '不適切', '非常に不適切']), 'required' => true, 'order' => 9],
            ['text' => 'キャリア開発の機会は十分でしたか？', 'type' => 'radio', 'options' => json_encode(['十分', 'やや十分', '普通', 'やや不十分', '不十分']), 'required' => true, 'order' => 10],
            
            // 会社全体（2問）
            ['text' => '会社の将来性についてどう思いますか？', 'type' => 'radio', 'options' => json_encode(['非常に明るい', '明るい', '普通', '暗い', '非常に暗い']), 'required' => true, 'order' => 11],
            ['text' => '会社の経営方針に共感できましたか？', 'type' => 'radio', 'options' => json_encode(['非常に共感', '共感', '普通', '共感できない', '全く共感できない']), 'required' => true, 'order' => 12],
            
            // 総合評価（2問）
            ['text' => '会社を友人・知人に勧めますか？', 'type' => 'radio', 'options' => json_encode(['強く勧める', '勧める', 'どちらでもない', '勧めない', '絶対に勧めない']), 'required' => true, 'order' => 13],
            ['text' => '機会があれば再入社したいと思いますか？', 'type' => 'radio', 'options' => json_encode(['強く思う', '思う', 'どちらでもない', '思わない', '絶対に思わない']), 'required' => true, 'order' => 14],
            
            // 自由記述（1問）
            ['text' => '会社への改善提案やご意見があればお聞かせください。', 'type' => 'textarea', 'options' => null, 'required' => false, 'order' => 15],
        ];

        foreach ($questions as $questionData) {
            Question::create([
                'survey_id' => $survey->id,
                'title' => $questionData['text'],
                'type' => $questionData['type'],
                'options' => $questionData['options'],
                'required' => $questionData['required'],
                'order' => $questionData['order'],
            ]);
        }
    }
}

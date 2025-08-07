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
            'id' => Str::uuid(),
            'title' => '退職者アンケート',
            'description' => '退職に関する貴重なご意見をお聞かせください。',
            'time_limit' => 30,
            'is_active' => true,
        ]);

        $questions = [
            ['text' => '現在の職位を教えてください。', 'type' => 'select', 'options' => json_encode(['一般社員', '主任・係長', '課長', '部長', 'その他']), 'required' => true, 'order' => 1],
            ['text' => '勤続年数を教えてください。', 'type' => 'select', 'options' => json_encode(['1年未満', '1-3年', '3-5年', '5-10年', '10年以上']), 'required' => true, 'order' => 2],
            ['text' => '退職理由を教えてください。（複数選択可）', 'type' => 'checkbox', 'options' => json_encode(['転職', '結婚・出産', '家族の事情', '健康上の理由', '給与・待遇への不満', '人間関係', 'キャリアアップ', 'その他']), 'required' => true, 'order' => 3],
            ['text' => '会社の労働環境についてどう思いますか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 4],
            ['text' => '上司との関係はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 5],
            ['text' => '同僚との関係はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 6],
            ['text' => '給与・賞与に満足していましたか？', 'type' => 'radio', 'options' => json_encode(['非常に満足', '満足', '普通', '不満', '非常に不満']), 'required' => true, 'order' => 7],
            ['text' => '福利厚生に満足していましたか？', 'type' => 'radio', 'options' => json_encode(['非常に満足', '満足', '普通', '不満', '非常に不満']), 'required' => true, 'order' => 8],
            ['text' => '研修・教育制度はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 9],
            ['text' => 'キャリア開発の機会は十分でしたか？', 'type' => 'radio', 'options' => json_encode(['十分', 'やや十分', '普通', 'やや不十分', '不十分']), 'required' => true, 'order' => 10],
            ['text' => 'ワークライフバランスはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 11],
            ['text' => '残業時間は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['適切', 'やや多い', '多い', '非常に多い', 'ほとんどない']), 'required' => true, 'order' => 12],
            ['text' => '有給休暇は取りやすかったですか？', 'type' => 'radio', 'options' => json_encode(['非常に取りやすい', '取りやすい', '普通', '取りにくい', '非常に取りにくい']), 'required' => true, 'order' => 13],
            ['text' => '職場の設備・環境はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 14],
            ['text' => '会社の将来性についてどう思いますか？', 'type' => 'radio', 'options' => json_encode(['非常に明るい', '明るい', '普通', '暗い', '非常に暗い']), 'required' => true, 'order' => 15],
            ['text' => '会社の経営方針に共感できましたか？', 'type' => 'radio', 'options' => json_encode(['非常に共感', '共感', '普通', '共感できない', '全く共感できない']), 'required' => true, 'order' => 16],
            ['text' => '仕事にやりがいを感じていましたか？', 'type' => 'radio', 'options' => json_encode(['非常に感じる', '感じる', '普通', 'あまり感じない', '全く感じない']), 'required' => true, 'order' => 17],
            ['text' => '自分の能力を活かせていましたか？', 'type' => 'radio', 'options' => json_encode(['十分活かせた', '活かせた', '普通', 'あまり活かせない', '全く活かせない']), 'required' => true, 'order' => 18],
            ['text' => '昇進・昇格の機会は公平でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に公平', '公平', '普通', '不公平', '非常に不公平']), 'required' => true, 'order' => 19],
            ['text' => '評価制度は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に適切', '適切', '普通', '不適切', '非常に不適切']), 'required' => true, 'order' => 20],
            ['text' => 'コミュニケーションは円滑でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に円滑', '円滑', '普通', '不十分', '非常に不十分']), 'required' => true, 'order' => 21],
            ['text' => '会社の情報共有は十分でしたか？', 'type' => 'radio', 'options' => json_encode(['十分', 'やや十分', '普通', 'やや不十分', '不十分']), 'required' => true, 'order' => 22],
            ['text' => 'チームワークはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 23],
            ['text' => '業務の負荷は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['適切', 'やや重い', '重い', '非常に重い', '軽い']), 'required' => true, 'order' => 24],
            ['text' => '業務の内容に満足していましたか？', 'type' => 'radio', 'options' => json_encode(['非常に満足', '満足', '普通', '不満', '非常に不満']), 'required' => true, 'order' => 25],
            ['text' => '新しいことを学ぶ機会はありましたか？', 'type' => 'radio', 'options' => json_encode(['十分あった', 'あった', '普通', '少なかった', 'なかった']), 'required' => true, 'order' => 26],
            ['text' => '責任の範囲は明確でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に明確', '明確', '普通', '不明確', '非常に不明確']), 'required' => true, 'order' => 27],
            ['text' => '目標設定は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に適切', '適切', '普通', '不適切', '非常に不適切']), 'required' => true, 'order' => 28],
            ['text' => 'フィードバックは十分でしたか？', 'type' => 'radio', 'options' => json_encode(['十分', 'やや十分', '普通', 'やや不十分', '不十分']), 'required' => true, 'order' => 29],
            ['text' => '会社の制度・ルールは適切でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に適切', '適切', '普通', '不適切', '非常に不適切']), 'required' => true, 'order' => 30],
            ['text' => 'ハラスメント対策は十分でしたか？', 'type' => 'radio', 'options' => json_encode(['十分', 'やや十分', '普通', 'やや不十分', '不十分']), 'required' => true, 'order' => 31],
            ['text' => '安全管理は適切でしたか？', 'type' => 'radio', 'options' => json_encode(['非常に適切', '適切', '普通', '不適切', '非常に不適切']), 'required' => true, 'order' => 32],
            ['text' => '健康管理のサポートはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 33],
            ['text' => 'メンタルヘルスのサポートはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 34],
            ['text' => '多様性への配慮はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 35],
            ['text' => '女性の働きやすさはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 36],
            ['text' => '育児・介護との両立支援はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 37],
            ['text' => 'リモートワークの制度はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '制度がない']), 'required' => true, 'order' => 38],
            ['text' => 'IT環境・ツールは充実していましたか？', 'type' => 'radio', 'options' => json_encode(['非常に充実', '充実', '普通', '不十分', '非常に不十分']), 'required' => true, 'order' => 39],
            ['text' => '社内イベント・行事はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '参加したことがない']), 'required' => true, 'order' => 40],
            ['text' => '社員食堂・休憩施設はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '利用したことがない']), 'required' => true, 'order' => 41],
            ['text' => '通勤環境はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 42],
            ['text' => '会社の社会的責任への取り組みはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', 'わからない']), 'required' => true, 'order' => 43],
            ['text' => '環境への配慮はいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', 'わからない']), 'required' => true, 'order' => 44],
            ['text' => '会社のブランド・イメージはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', '非常に悪い']), 'required' => true, 'order' => 45],
            ['text' => '顧客満足度への取り組みはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', 'わからない']), 'required' => true, 'order' => 46],
            ['text' => '品質管理への取り組みはいかがでしたか？', 'type' => 'radio', 'options' => json_encode(['非常に良い', '良い', '普通', '悪い', 'わからない']), 'required' => true, 'order' => 47],
            ['text' => '会社を友人・知人に勧めますか？', 'type' => 'radio', 'options' => json_encode(['強く勧める', '勧める', 'どちらでもない', '勧めない', '絶対に勧めない']), 'required' => true, 'order' => 48],
            ['text' => '機会があれば再入社したいと思いますか？', 'type' => 'radio', 'options' => json_encode(['強く思う', '思う', 'どちらでもない', '思わない', '絶対に思わない']), 'required' => true, 'order' => 49],
            ['text' => '会社への改善提案やご意見があればお聞かせください。', 'type' => 'textarea', 'options' => null, 'required' => false, 'order' => 50],
        ];

        foreach ($questions as $questionData) {
            Question::create([
                'id' => Str::uuid(),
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

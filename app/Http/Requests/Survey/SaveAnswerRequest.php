<?php

namespace App\Http\Requests\Survey;

use App\Http\Requests\BaseFormRequest;
use App\Models\Survey;

class SaveAnswerRequest extends BaseFormRequest
{
    /**
     * Get the validation rules that apply to the request.
     *
     * @return array<string, \Illuminate\Contracts\Validation\ValidationRule|array<mixed>|string>
     */
    public function rules(): array
    {
        $survey = $this->route('survey');
        
        return [
            'answers' => 'array',
            'answers.*.question_id' => [
                'required',
                'exists:questions,id',
                function ($attribute, $value, $fail) use ($survey) {
                    if ($survey instanceof Survey) {
                        $questionBelongsToSurvey = $survey->questions()->where('id', $value)->exists();
                        if (!$questionBelongsToSurvey) {
                            $fail('選択された質問はこのアンケートに存在しません。');
                        }
                    }
                },
            ],
            'answers.*.value' => [
                'nullable',
                'max:65535',
                function ($attribute, $value, $fail) {
                    // 配列の場合はJSON文字列に変換してから長さチェック
                    if (is_array($value)) {
                        $jsonValue = json_encode($value);
                        if (strlen($jsonValue) > 65535) {
                            $fail('回答内容が長すぎます。');
                            return;
                        }
                    }
                    
                    // HTMLタグの検出
                    if (is_string($value) && strip_tags($value) !== $value) {
                        $fail('HTMLタグは使用できません。');
                    }
                },
            ],
            'time_spent' => [
                'nullable',
                'integer',
                'min:0',
                'max:86400', // 最大24時間
            ],
        ];
    }

    /**
     * Get custom messages for validator errors.
     *
     * @return array
     */
    public function messages(): array
    {
        return array_merge(parent::messages(), [
            'answers.*.question_id.exists' => '選択された質問が見つかりません。',
            'answers.*.value.max' => '回答内容が長すぎます。',
            'time_spent.max' => '回答時間が最大値（24時間）を超えています。',
        ]);
    }
}
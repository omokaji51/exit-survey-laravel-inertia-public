<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\Answer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;
use App\Http\Requests\Survey\SaveAnswerRequest;
use App\Http\Requests\Survey\SubmitAnswerRequest;

class ResponseController extends Controller
{
    public function start(Survey $survey)
    {
        $user = Auth::user();
        
        if (!$user) {
            \Log::error('Survey start failed: User not authenticated');
            return redirect()->route('login')->with('error', 'ログインが必要です');
        }
        
        \Log::info('Survey start requested', ['user_id' => $user->id, 'survey_id' => $survey->id]);
        
        $existingResponse = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->first();

        if ($existingResponse) {
            \Log::info('Existing response found', ['response_id' => $existingResponse->id]);
            $responseData = [
                'id' => $existingResponse->id,
                'userId' => $existingResponse->user_id,
                'surveyId' => $existingResponse->survey_id,
                'startedAt' => $existingResponse->started_at->toIso8601String(),
                'isCompleted' => $existingResponse->is_completed,
            ];
            return back()->with('flash', ['response' => $responseData]);
        }

        $response = Response::create([
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);
        
        \Log::info('New response created', ['response_id' => $response->id]);

        $responseData = [
            'id' => $response->id,
            'userId' => $response->user_id,
            'surveyId' => $response->survey_id,
            'startedAt' => $response->started_at->toIso8601String(),
            'isCompleted' => $response->is_completed,
        ];
        
        return back()->with('flash', ['response' => $responseData]);
    }

    public function save(SaveAnswerRequest $request, Survey $survey)
    {
        $user = Auth::user();
        
        \Log::info('Save request received', [
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'request_data' => $request->all()
        ]);
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        if ($response->is_completed) {
            return back()->with('error', 'アンケートは既に完了しています');
        }

        $validated = $request->validated();
        
        \Log::info('Validation passed', ['validated' => $validated]);

        foreach ($validated['answers'] ?? [] as $answerData) {
            // Convert array values to JSON string for checkbox questions
            $raw = $answerData['value'] ?? null;
            $value = is_array($raw) ? json_encode($raw) : $raw;
            
            if (is_string($value) && strlen($value) > 65535) {
                return back()->withErrors(['answers' => '回答が長すぎます']);
            }
            
            \Log::info('Saving answer', [
                'response_id' => $response->id,
                'question_id' => $answerData['question_id'],
                'value' => $value
            ]);
                
            $answer = Answer::updateOrCreate(
                [
                    'response_id' => $response->id,
                    'question_id' => $answerData['question_id'],
                ],
                [
                    'value' => $value,
                ]
            );
            
            \Log::info('Answer saved', ['answer_id' => $answer->id]);
        }

        if (isset($validated['time_spent'])) {
            $response->update(['time_spent' => $validated['time_spent']]);
        }

        return back()->with('flash', ['success' => true]);
    }

    public function complete(SubmitAnswerRequest $request, Survey $survey)
    {
        $user = Auth::user();
        
        $validated = $request->validated();
        
        \Log::info('Survey complete requested', [
            'user_id' => $user->id, 
            'survey_id' => $survey->id,
            'answers_count' => count($validated['answers']),
        ]);
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        if ($response->is_completed) {
            return redirect()->route('home')->with('error', 'アンケートは既に完了しています');
        }

        DB::transaction(function () use ($validated, $response) {
            foreach ($validated['answers'] as $answerData) {
                \Log::info('Creating answer', ['question_id' => $answerData['question_id']]);
                
                // Convert array values to JSON string for checkbox questions
                $raw = $answerData['value'] ?? null;
                $value = is_array($raw) ? json_encode($raw) : $raw;
                
                if (is_string($value) && strlen($value) > 65535) {
                    abort(422, '回答が長すぎます');
                }
                    
                $answer = Answer::updateOrCreate(
                    [
                        'response_id' => $response->id,
                        'question_id' => $answerData['question_id'],
                    ],
                    [
                        'value' => $value,
                    ]
                );
                \Log::info('Answer created/updated', ['answer_id' => $answer->id]);
            }

            $response->update([
                'completed_at' => now(),
                'is_completed' => true,
                'time_spent' => $validated['time_spent'],
            ]);
        });
        
        \Log::info('Response completed', ['response_id' => $response->id]);
        
        // デモユーザーの場合、完了後に回答データをクリア
        if (Auth::user()->isDemo()) {
            // 少し待ってから削除（完了メッセージを表示するため）
            $responseId = $response->id;
            $userId = Auth::user()->id;
            
            // セッションに削除フラグを設定
            session(['demo_response_to_clear' => $responseId]);
        }

        return redirect()->route('home')->with('success', 'アンケートが完了しました。ご協力ありがとうございました。');
    }

    public function show(Response $response)
    {
        $response->load(['answers.question', 'survey', 'user']);
        return response()->json($response);
    }
}

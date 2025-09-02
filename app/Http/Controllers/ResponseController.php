<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\Answer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Str;

class ResponseController extends Controller
{
    public function start(Survey $survey)
    {
        $user = Auth::user();
        
        // デバッグ用ログ
        \Log::info('Survey start request headers', [
            'X-CSRF-TOKEN' => request()->header('X-CSRF-TOKEN'),
            'X-XSRF-TOKEN' => request()->header('X-XSRF-TOKEN'),
            'X-Requested-With' => request()->header('X-Requested-With'),
            'Cookie' => request()->header('Cookie'),
            'Session ID' => session()->getId(),
            'Session Token' => session()->token(),
        ]);
        
        if (!$user) {
            \Log::error('Survey start failed: User not authenticated');
            return response()->json(['error' => 'User not authenticated'], 401);
        }
        
        \Log::info('Survey start requested', ['user_id' => $user->id, 'survey_id' => $survey->id]);
        
        $existingResponse = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->first();

        if ($existingResponse) {
            \Log::info('Existing response found', ['response_id' => $existingResponse->id]);
            return response()->json($existingResponse);
        }

        $response = Response::create([
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);
        
        \Log::info('New response created', ['response_id' => $response->id]);

        return response()->json($response);
    }

    public function save(Request $request, Survey $survey)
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
            return response()->json(['error' => 'Response already completed'], 409);
        }

        $validated = $request->validate([
            'answers' => 'array',
            'answers.*.question_id' => [
                'required',
                'exists:questions,id',
                function ($attribute, $value, $fail) use ($survey) {
                    $questionBelongsToSurvey = $survey->questions()->where('id', $value)->exists();
                    if (!$questionBelongsToSurvey) {
                        $fail('The selected question does not belong to this survey.');
                    }
                },
            ],
            'answers.*.value' => 'nullable|max:65535',
            'time_spent' => 'nullable|integer|min:0',
        ]);
        
        \Log::info('Validation passed', ['validated' => $validated]);

        foreach ($validated['answers'] ?? [] as $answerData) {
            // Convert array values to JSON string for checkbox questions
            $raw = $answerData['value'] ?? null;
            $value = is_array($raw) ? json_encode($raw) : $raw;
            
            if (is_string($value) && strlen($value) > 65535) {
                return response()->json(['error' => 'Answer value too large'], 422);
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

        return response()->json(['success' => true]);
    }

    public function complete(Request $request, Survey $survey)
    {
        $user = Auth::user();
        
        $validated = $request->validate([
            'answers' => 'required|array',
            'answers.*.question_id' => [
                'required',
                'exists:questions,id',
                function ($attribute, $value, $fail) use ($survey) {
                    $questionBelongsToSurvey = $survey->questions()->where('id', $value)->exists();
                    if (!$questionBelongsToSurvey) {
                        $fail('The selected question does not belong to this survey.');
                    }
                },
            ],
            'answers.*.value' => 'nullable|max:65535',
            'time_spent' => 'required|integer|min:0',
        ]);
        
        \Log::info('Survey complete requested', [
            'user_id' => $user->id, 
            'survey_id' => $survey->id,
            'answers_count' => count($validated['answers']),
        ]);
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        if ($response->is_completed) {
            return response()->json(['error' => 'Response already completed'], 409);
        }

        DB::transaction(function () use ($validated, $response) {
            foreach ($validated['answers'] as $answerData) {
                \Log::info('Creating answer', ['question_id' => $answerData['question_id']]);
                
                // Convert array values to JSON string for checkbox questions
                $raw = $answerData['value'] ?? null;
                $value = is_array($raw) ? json_encode($raw) : $raw;
                
                if (is_string($value) && strlen($value) > 65535) {
                    abort(422, 'Answer value too large');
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

        return response()->json(['success' => true]);
    }

    public function show(Response $response)
    {
        $response->load(['answers.question', 'survey', 'user']);
        return response()->json($response);
    }
}

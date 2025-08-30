<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\Answer;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Str;

class ResponseController extends Controller
{
    public function start(Survey $survey)
    {
        $user = Auth::user();
        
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
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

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

        foreach ($validated['answers'] ?? [] as $answerData) {
            // Convert array values to JSON string for checkbox questions
            $value = is_array($answerData['value']) 
                ? json_encode($answerData['value']) 
                : $answerData['value'];
                
            Answer::updateOrCreate(
                [
                    'response_id' => $response->id,
                    'question_id' => $answerData['question_id'],
                ],
                [
                    'value' => $value,
                ]
            );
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

        foreach ($validated['answers'] as $answerData) {
            \Log::info('Creating answer', ['question_id' => $answerData['question_id']]);
            
            // Convert array values to JSON string for checkbox questions
            $value = is_array($answerData['value']) 
                ? json_encode($answerData['value']) 
                : $answerData['value'];
                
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
        
        \Log::info('Response completed', ['response_id' => $response->id]);

        return response()->json(['success' => true]);
    }

    public function show(Response $response)
    {
        $response->load(['answers.question', 'survey', 'user']);
        return response()->json($response);
    }
}

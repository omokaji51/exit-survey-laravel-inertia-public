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

        foreach ($request->input('answers', []) as $answerData) {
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

        if ($request->has('time_spent')) {
            $response->update(['time_spent' => $request->input('time_spent')]);
        }

        return response()->json(['success' => true]);
    }

    public function complete(Request $request, Survey $survey)
    {
        $user = Auth::user();
        
        \Log::info('Survey complete requested', [
            'user_id' => $user->id, 
            'survey_id' => $survey->id,
            'answers_count' => count($request->input('answers', [])),
            'answers' => $request->input('answers', []),
        ]);
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        foreach ($request->input('answers', []) as $answerData) {
            \Log::info('Creating answer', $answerData);
            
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
            \Log::info('Answer created/updated', ['answer_id' => $answer->id, 'value_type' => gettype($value)]);
        }

        $response->update([
            'completed_at' => now(),
            'is_completed' => true,
            'time_spent' => $request->input('time_spent', 0),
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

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
        
        $existingResponse = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->first();

        if ($existingResponse) {
            return response()->json($existingResponse);
        }

        $response = Response::create([
            'id' => Str::uuid(),
            'user_id' => $user->id,
            'survey_id' => $survey->id,
            'started_at' => now(),
            'is_completed' => false,
        ]);

        return response()->json($response);
    }

    public function save(Request $request, Survey $survey)
    {
        $user = Auth::user();
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        foreach ($request->input('answers', []) as $answerData) {
            Answer::updateOrCreate(
                [
                    'response_id' => $response->id,
                    'question_id' => $answerData['question_id'],
                ],
                [
                    'id' => Str::uuid(),
                    'value' => $answerData['value'],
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
        
        $response = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->firstOrFail();

        foreach ($request->input('answers', []) as $answerData) {
            Answer::updateOrCreate(
                [
                    'response_id' => $response->id,
                    'question_id' => $answerData['question_id'],
                ],
                [
                    'id' => Str::uuid(),
                    'value' => $answerData['value'],
                ]
            );
        }

        $response->update([
            'completed_at' => now(),
            'is_completed' => true,
            'time_spent' => $request->input('time_spent', 0),
        ]);


        return response()->json(['success' => true]);
    }

    public function show(Response $response)
    {
        $response->load(['answers.question', 'survey', 'user']);
        return response()->json($response);
    }
}

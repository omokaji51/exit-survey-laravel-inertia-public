<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Inertia\Inertia;

class SurveyController extends Controller
{
    public function index()
    {
        $surveys = Survey::where('is_active', true)
            ->with('questions')
            ->get();

        return response()->json($surveys);
    }

    public function home()
    {
        $user = Auth::user();
        $surveys = Survey::where('is_active', true)
            ->with('questions')
            ->get();

        return Inertia::render('Home', [
            'user' => $user,
            'surveys' => $surveys
        ]);
    }

    public function show(Survey $survey)
    {
        $user = Auth::user();
        
        $existingResponse = Response::where('user_id', $user->id)
            ->where('survey_id', $survey->id)
            ->first();

        $survey->load(['questions' => function ($query) {
            $query->orderBy('order');
        }]);

        return Inertia::render('Survey', [
            'survey' => $survey,
            'existingResponse' => $existingResponse,
            'user' => $user
        ]);
    }

    public function login(Request $request)
    {
        $credentials = $request->validate([
            'email' => 'required|email',
        ]);

        $user = \App\Models\User::firstOrCreate(
            ['email' => $credentials['email']],
            [
                'first_name' => $request->input('first_name', ''),
                'last_name' => $request->input('last_name', ''),
            ]
        );

        Auth::login($user);

        return redirect('/home');
    }

    public function logout()
    {
        Auth::logout();
        return redirect('/');
    }
}

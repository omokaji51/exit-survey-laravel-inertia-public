<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;
use Illuminate\Support\Facades\Hash;
use App\Models\AuditLog;
use Inertia\Inertia;
use Illuminate\Support\Facades\DB;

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

        // 各アンケートの完了状態を確認
        $surveysWithStatus = $surveys->map(function ($survey) use ($user) {
            $response = Response::where('user_id', $user->id)
                ->where('survey_id', $survey->id)
                ->first();
            
            return [
                'id' => $survey->id,
                'title' => $survey->title,
                'description' => $survey->description,
                'time_limit' => $survey->time_limit,
                'is_active' => $survey->is_active,
                'questions' => $survey->questions,
                'is_completed' => $response ? $response->is_completed : false,
                'completed_at' => $response && $response->is_completed ? $response->completed_at : null,
            ];
        });

        return Inertia::render('Home', [
            'user' => $user,
            'surveys' => $surveysWithStatus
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
            'password' => 'required|min:8',
        ]);

        if (Auth::attempt($credentials)) {
            $request->session()->regenerate();
            AuditLog::log('user.login', Auth::user());
            
            // 管理者は管理画面へリダイレクト
            $user = Auth::user();
            if ($user->role === 'admin') {
                return redirect()->intended('/admin');
            }
            
            return redirect()->intended('/home');
        }

        return back()->withErrors([
            'email' => 'メールアドレスまたはパスワードが正しくありません。',
        ])->onlyInput('email');
    }

    public function register(Request $request)
    {
        $validated = $request->validate([
            'email' => 'required|email|unique:users',
            'password' => 'required|min:8|confirmed',
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
        ]);

        try {
            $user = DB::transaction(function () use ($validated) {
                $user = \App\Models\User::create([
                    'email' => $validated['email'],
                    'password' => Hash::make($validated['password']),
                    'first_name' => $validated['first_name'],
                    'last_name' => $validated['last_name'],
                    'role' => 'user',
                ]);

                // Sanitize user data before logging - exclude sensitive fields
                $sanitizedUserData = [
                    'id' => $user->id,
                    'email' => $user->email,
                    'first_name' => $user->first_name,
                    'last_name' => $user->last_name,
                    'role' => $user->role,
                    'created_at' => $user->created_at,
                ];
                
                AuditLog::log('user.registered', $user, null, $sanitizedUserData);
                
                return $user;
            });

            // Login after transaction commits successfully
            Auth::login($user);
            $request->session()->regenerate();
            
            return redirect('/home');
            
        } catch (\Exception $e) {
            return back()->withErrors([
                'email' => 'アカウントの作成中にエラーが発生しました。もう一度お試しください。',
            ])->onlyInput('email', 'first_name', 'last_name');
        }
    }

    public function logout(Request $request)
    {
        $user = Auth::user();
        
        if ($user) {
            AuditLog::log('user.logout', $user);
        }
        
        Auth::logout();
        
        $request->session()->invalidate();
        $request->session()->regenerateToken();
        
        return redirect('/');
    }
}

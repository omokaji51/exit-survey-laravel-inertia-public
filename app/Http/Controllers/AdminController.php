<?php

namespace App\Http\Controllers;

use App\Models\Survey;
use App\Models\Response;
use App\Models\AdminSetting;
use App\Models\AuditLog;
use Illuminate\Http\Request;
use Inertia\Inertia;

class AdminController extends Controller
{
    public function index()
    {
        $totalResponses = Response::count();
        $completedResponses = Response::where('is_completed', true)->count();
        $averageTime = Response::where('is_completed', true)
            ->whereNotNull('time_spent')
            ->avg('time_spent');

        $recentResponses = Response::with(['user', 'survey'])
            ->orderBy('created_at', 'desc')
            ->limit(10)
            ->get();

        return Inertia::render('Admin/Dashboard', [
            'stats' => [
                'total_responses' => $totalResponses,
                'completed_responses' => $completedResponses,
                'completion_rate' => $totalResponses > 0 ? round(($completedResponses / $totalResponses) * 100, 1) : 0,
                'average_time' => $averageTime ? round($averageTime / 60, 1) : 0, // Convert to minutes
            ],
            'recent_responses' => $recentResponses,
        ]);
    }

    public function responses()
    {
        $responses = Response::with(['user', 'survey'])
            ->orderBy('created_at', 'desc')
            ->paginate(20);

        return Inertia::render('Admin/Responses', [
            'responses' => $responses,
        ]);
    }

    public function showResponse(Response $response)
    {
        $response->load(['answers.question', 'survey', 'user']);

        return Inertia::render('Admin/ResponseDetail', [
            'response' => $response,
        ]);
    }

    public function deleteResponse(Response $response)
    {
        $oldValues = $response->toArray();
        
        \DB::transaction(function () use ($response, $oldValues) {
            $response->answers()->delete();
            $response->delete();
            
            AuditLog::log('response.deleted', $response, $oldValues, null);
        });
        
        return redirect()->back()->with('success', 'レスポンスが削除されました。');
    }

    public function settings()
    {
        $settings = AdminSetting::first() ?? new AdminSetting();

        return Inertia::render('Admin/Settings', [
            'settings' => $settings,
        ]);
    }

    public function updateSettings(Request $request)
    {
        $validated = $request->validate([
            'notification_email' => 'nullable|email',
            'from_email' => 'required|email',
            'email_notifications_enabled' => 'boolean',
        ]);

        $settings = AdminSetting::first();
        
        if ($settings) {
            $oldValues = $settings->toArray();
            $settings->update($validated);
            AuditLog::log('settings.updated', $settings, $oldValues, $validated);
        } else {
            $settings = AdminSetting::create($validated);
            AuditLog::log('settings.created', $settings, null, $validated);
        }

        return redirect()->back()->with('success', '設定が保存されました。');
    }
}

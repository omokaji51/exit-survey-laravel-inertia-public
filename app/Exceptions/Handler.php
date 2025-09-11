<?php

namespace App\Exceptions;

use Illuminate\Foundation\Exceptions\Handler as ExceptionHandler;
use Throwable;
use Symfony\Component\HttpKernel\Exception\HttpException;

class Handler extends ExceptionHandler
{
    /**
     * The list of the inputs that are never flashed to the session on validation exceptions.
     *
     * @var array<int, string>
     */
    protected $dontFlash = [
        'current_password',
        'password',
        'password_confirmation',
    ];

    /**
     * Register the exception handling callbacks for the application.
     */
    public function register(): void
    {
        $this->reportable(function (Throwable $e) {
            //
        });
    }
    
    /**
     * Prepare exception for rendering.
     */
    public function render($request, Throwable $exception)
    {
        // CSRF token mismatch (419) handling for Inertia requests
        if ($exception instanceof HttpException && $exception->getStatusCode() === 419) {
            if ($request->inertia()) {
                return back()->with('error', 'セッションがタイムアウトしました。ページを更新して再度お試しください。');
            }
        }
        
        return parent::render($request, $exception);
    }
}

<?php

namespace App\Http\Middleware;

use Illuminate\Foundation\Http\Middleware\VerifyCsrfToken as Middleware;

class VerifyCsrfToken extends Middleware
{
    /**
     * The URIs that should be excluded from CSRF verification.
     *
     * @var array<int, string>
     */
    protected $except = [
        //
    ];
    
    /**
     * Determine if the request has a URI that should pass through CSRF verification.
     *
     * @param  \Illuminate\Http\Request  $request
     * @return bool
     */
    protected function inExceptArray($request)
    {
        // テスト環境でのみ、より安全なトークンベースの検証
        if (app()->environment('testing') && 
            config('app.testing_token') !== null &&
            $request->header('X-Testing-Token') === config('app.testing_token') &&
            in_array($request->ip(), ['127.0.0.1', '::1'])) {
            return true;
        }
        
        return parent::inExceptArray($request);
    }
}

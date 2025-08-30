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
        // テスト環境でX-Testingヘッダーがある場合はCSRFチェックをスキップ
        if (app()->environment('testing') && $request->header('X-Testing') === 'true') {
            return true;
        }
        
        return parent::inExceptArray($request);
    }
}

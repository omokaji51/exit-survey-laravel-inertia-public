<?php

namespace App\Console\Commands;

use Illuminate\Console\Command;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Hash;
use Illuminate\Support\Facades\Validator;
use Illuminate\Support\Str;

class SetupAdmin extends Command
{
    /**
     * The name and signature of the console command.
     *
     * @var string
     */
    protected $signature = 'admin:setup 
                            {--email= : 管理者のメールアドレス}
                            {--password= : 管理者のパスワード（指定しない場合は自動生成）}
                            {--first-name= : 管理者の名前（姓）}
                            {--last-name= : 管理者の名前（名）}
                            {--force : 確認なしで既存の管理者を更新}';

    /**
     * The console command description.
     *
     * @var string
     */
    protected $description = 'セキュアな方法で管理者アカウントを設定します';

    /**
     * Execute the console command.
     */
    public function handle()
    {
        $this->info('=== 管理者アカウントセットアップ ===');
        $this->newLine();

        // 本番環境での警告
        if (app()->environment('production')) {
            $this->warn('⚠️  本番環境で実行しています！');
            if (!$this->confirm('本番環境で管理者を設定してもよろしいですか？')) {
                $this->info('セットアップをキャンセルしました。');
                return 1;
            }
        }

        // 既存の管理者をチェック
        $existingAdminCount = User::where('role', 'admin')->count();
        if ($existingAdminCount > 0 && !$this->option('force')) {
            $this->warn("既に{$existingAdminCount}人の管理者が存在します。");
            if (!$this->confirm('続行しますか？')) {
                $this->info('セットアップをキャンセルしました。');
                return 1;
            }
        }

        // 入力値の収集
        $email = $this->option('email') ?: $this->askForEmail();
        $password = $this->option('password') ?: $this->generateSecurePassword();
        $firstName = $this->option('first-name') ?: $this->ask('名前（姓）を入力してください', '管理者');
        $lastName = $this->option('last-name') ?: $this->ask('名前（名）を入力してください', '太郎');

        // バリデーション
        $validator = Validator::make([
            'email' => $email,
            'password' => $password,
            'first_name' => $firstName,
            'last_name' => $lastName,
        ], [
            'email' => 'required|email',
            'password' => ['required', 'min:12', 'regex:/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&#]).+$/'],
            'first_name' => 'required|string|max:255',
            'last_name' => 'required|string|max:255',
        ], [
            'password.regex' => 'パスワードは大文字、小文字、数字、特殊文字を含む必要があります',
            'password.min' => 'パスワードは12文字以上である必要があります',
        ]);

        if ($validator->fails()) {
            $this->error('入力値にエラーがあります：');
            foreach ($validator->errors()->all() as $error) {
                $this->error("  - {$error}");
            }
            return 1;
        }

        // 既存ユーザーの確認
        $existingUser = User::where('email', $email)->first();
        
        try {
            if ($existingUser) {
                if ($existingUser->role === 'admin') {
                    $this->warn('このメールアドレスは既に管理者として登録されています。');
                    if (!$this->confirm('パスワードを更新しますか？')) {
                        $this->info('セットアップをキャンセルしました。');
                        return 1;
                    }
                    
                    // パスワードのみ更新
                    $existingUser->password = Hash::make($password);
                    $existingUser->save();
                    
                    AuditLog::log('admin.password_updated', $existingUser, null, [
                        'updated_by' => 'CLI',
                        'command' => 'admin:setup',
                    ]);
                    
                    $this->info('✅ 管理者のパスワードを更新しました。');
                } else {
                    // 一般ユーザーを管理者に昇格
                    $this->warn('このメールアドレスは一般ユーザーとして登録されています。');
                    if (!$this->confirm('管理者に昇格しますか？')) {
                        $this->info('セットアップをキャンセルしました。');
                        return 1;
                    }
                    
                    $existingUser->role = 'admin';
                    $existingUser->password = Hash::make($password);
                    $existingUser->save();
                    
                    AuditLog::log('user.promoted_to_admin', $existingUser, null, [
                        'promoted_by' => 'CLI',
                        'command' => 'admin:setup',
                    ]);
                    
                    $this->info('✅ ユーザーを管理者に昇格しました。');
                }
            } else {
                // 新規管理者作成
                $admin = User::create([
                    'email' => $email,
                    'password' => Hash::make($password),
                    'first_name' => $firstName,
                    'last_name' => $lastName,
                    'role' => 'admin',
                ]);
                
                AuditLog::log('admin.created', $admin, null, [
                    'created_by' => 'CLI',
                    'command' => 'admin:setup',
                ]);
                
                $this->info('✅ 新しい管理者アカウントを作成しました。');
            }
            
            // 成功時の情報表示
            $this->newLine();
            $this->info('=== 管理者アカウント情報 ===');
            $this->table(
                ['項目', '値'],
                [
                    ['メールアドレス', $email],
                    ['パスワード', $this->option('password') ? '（指定済み）' : $password],
                    ['名前', "{$firstName} {$lastName}"],
                    ['ロール', 'admin'],
                ]
            );
            
            if (!$this->option('password')) {
                $this->newLine();
                $this->warn('⚠️  自動生成されたパスワードを安全に保管してください。');
                $this->warn('⚠️  初回ログイン後、速やかにパスワードを変更することを推奨します。');
            }
            
            // セキュリティ推奨事項
            $this->newLine();
            $this->info('=== セキュリティ推奨事項 ===');
            $this->info('1. このパスワードは安全な場所に保管してください');
            $this->info('2. 初回ログイン後、パスワードを変更してください');
            $this->info('3. 可能であれば二要素認証を有効にしてください');
            $this->info('4. 定期的にパスワードを変更してください');
            
            return 0;
            
        } catch (\Exception $e) {
            $this->error('エラーが発生しました: ' . $e->getMessage());
            return 1;
        }
    }

    /**
     * メールアドレスを対話的に取得
     */
    private function askForEmail(): string
    {
        do {
            $email = $this->ask('管理者のメールアドレスを入力してください');
            
            if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
                $this->error('有効なメールアドレスを入力してください。');
                $email = null;
            }
        } while (!$email);
        
        return $email;
    }

    /**
     * セキュアなパスワードを生成
     */
    private function generateSecurePassword(): string
    {
        $length = 16;
        $uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ';
        $lowercase = 'abcdefghijklmnopqrstuvwxyz';
        $numbers = '0123456789';
        $symbols = '@$!%*?&';
        
        $password = '';
        
        // 各カテゴリから最低1文字を確保
        $password .= $uppercase[random_int(0, strlen($uppercase) - 1)];
        $password .= $lowercase[random_int(0, strlen($lowercase) - 1)];
        $password .= $numbers[random_int(0, strlen($numbers) - 1)];
        $password .= $symbols[random_int(0, strlen($symbols) - 1)];
        
        // 残りの文字をランダムに生成
        $allChars = $uppercase . $lowercase . $numbers . $symbols;
        for ($i = 4; $i < $length; $i++) {
            $password .= $allChars[random_int(0, strlen($allChars) - 1)];
        }
        
        // パスワードをシャッフル
        return str_shuffle($password);
    }
}
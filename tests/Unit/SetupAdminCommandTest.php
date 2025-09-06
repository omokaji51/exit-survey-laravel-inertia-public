<?php

namespace Tests\Unit;

use Tests\TestCase;
use Illuminate\Foundation\Testing\RefreshDatabase;
use App\Models\User;
use App\Models\AuditLog;
use Illuminate\Support\Facades\Artisan;

class SetupAdminCommandTest extends TestCase
{
    use RefreshDatabase;

    /**
     * インタラクティブモードで新規管理者を作成できることをテスト
     */
    public function test_creates_new_admin_interactively(): void
    {
        $this->artisan('admin:setup')
            ->expectsQuestion('管理者のメールアドレスを入力してください', 'test@example.com')
            ->expectsQuestion('名前（姓）を入力してください', '管理者')
            ->expectsQuestion('名前（名）を入力してください', 'テスト')
            ->expectsOutput('✅ 新しい管理者アカウントを作成しました。')
            ->expectsOutputToContain('管理者アカウント情報')
            ->expectsOutputToContain('test@example.com')
            ->expectsOutputToContain('管理者 テスト')
            ->assertExitCode(0);

        // 管理者が作成されたことを確認
        $admin = User::where('email', 'test@example.com')->first();
        $this->assertNotNull($admin);
        $this->assertEquals('admin', $admin->role);
        $this->assertEquals('管理者', $admin->first_name);
        $this->assertEquals('テスト', $admin->last_name);

        // 監査ログが記録されたことを確認
        $log = AuditLog::where('action', 'admin.created')
            ->where('user_id', $admin->id)
            ->first();
        $this->assertNotNull($log);
        $metadata = json_decode($log->metadata, true);
        $this->assertEquals('CLI', $metadata['created_by']);
    }

    /**
     * オプション指定で管理者を作成できることをテスト
     */
    public function test_creates_admin_with_options(): void
    {
        $this->artisan('admin:setup', [
            '--email' => 'option@example.com',
            '--password' => 'Test1234!@#$',
            '--first-name' => 'オプション',
            '--last-name' => '管理者',
        ])
            ->expectsOutput('✅ 新しい管理者アカウントを作成しました。')
            ->assertExitCode(0);

        $admin = User::where('email', 'option@example.com')->first();
        $this->assertNotNull($admin);
        $this->assertEquals('admin', $admin->role);
        $this->assertEquals('オプション', $admin->first_name);
        $this->assertEquals('管理者', $admin->last_name);
    }

    /**
     * 既存の管理者のパスワードを更新できることをテスト
     */
    public function test_updates_existing_admin_password(): void
    {
        // 既存の管理者を作成
        $existingAdmin = User::factory()->create([
            'email' => 'existing@example.com',
            'role' => 'admin',
        ]);

        $this->artisan('admin:setup', [
            '--email' => 'existing@example.com',
            '--first-name' => '管理者',
            '--last-name' => 'テスト',
            '--force' => true,
        ])
            ->expectsConfirmation('パスワードを更新しますか？', 'yes')
            ->expectsOutput('✅ 管理者のパスワードを更新しました。')
            ->assertExitCode(0);

        // 監査ログが記録されたことを確認
        $log = AuditLog::where('action', 'admin.password_updated')
            ->where('user_id', $existingAdmin->id)
            ->first();
        $this->assertNotNull($log);
    }

    /**
     * 一般ユーザーを管理者に昇格できることをテスト
     */
    public function test_promotes_regular_user_to_admin(): void
    {
        // 一般ユーザーを作成
        $user = User::factory()->create([
            'email' => 'user@example.com',
            'role' => 'user',
        ]);

        $this->artisan('admin:setup', [
            '--email' => 'user@example.com',
            '--first-name' => 'ユーザー',
            '--last-name' => 'テスト',
        ])
            ->expectsConfirmation('管理者に昇格しますか？', 'yes')
            ->expectsOutput('✅ ユーザーを管理者に昇格しました。')
            ->assertExitCode(0);

        // ユーザーが管理者に昇格されたことを確認
        $user->refresh();
        $this->assertEquals('admin', $user->role);

        // 監査ログが記録されたことを確認
        $log = AuditLog::where('action', 'user.promoted_to_admin')
            ->where('user_id', $user->id)
            ->first();
        $this->assertNotNull($log);
    }

    /**
     * 無効なメールアドレスが拒否されることをテスト
     */
    public function test_rejects_invalid_email(): void
    {
        $this->artisan('admin:setup', [
            '--email' => 'invalid-email',
            '--first-name' => 'テスト',
            '--last-name' => 'ユーザー',
        ])
            ->expectsOutput('入力値にエラーがあります：')
            ->assertExitCode(1);
    }

    /**
     * 弱いパスワードが拒否されることをテスト
     */
    public function test_rejects_weak_password(): void
    {
        $this->artisan('admin:setup', [
            '--email' => 'weak@example.com',
            '--password' => 'weak',
            '--first-name' => 'テスト',
            '--last-name' => 'ユーザー',
        ])
            ->expectsOutput('入力値にエラーがあります：')
            ->assertExitCode(1);
    }

    /**
     * パスワードが自動生成されることをテスト
     */
    public function test_generates_secure_password_automatically(): void
    {
        $this->artisan('admin:setup', [
            '--email' => 'auto@example.com',
            '--first-name' => 'Auto',
            '--last-name' => 'Admin',
        ])
            ->expectsOutputToContain('⚠️  自動生成されたパスワードを安全に保管してください。')
            ->assertExitCode(0);

        $admin = User::where('email', 'auto@example.com')->first();
        $this->assertNotNull($admin);
        
        // パスワードがハッシュ化されて保存されていることを確認
        $this->assertNotEmpty($admin->password);
        $this->assertStringStartsWith('$2y$', $admin->password);
    }

    /**
     * 本番環境での確認プロンプトをテスト
     */
    public function test_prompts_confirmation_in_production(): void
    {
        // 環境を一時的に本番に変更
        app()->detectEnvironment(function () {
            return 'production';
        });

        $this->artisan('admin:setup', [
            '--email' => 'prod@example.com',
            '--first-name' => 'テスト',
            '--last-name' => 'ユーザー',
        ])
            ->expectsConfirmation('本番環境で管理者を設定してもよろしいですか？', 'no')
            ->expectsOutput('セットアップをキャンセルしました。')
            ->assertExitCode(1);
    }

    /**
     * forceオプションで確認をスキップできることをテスト
     */
    public function test_force_option_skips_confirmations(): void
    {
        // 既存の管理者を作成
        User::factory()->create(['role' => 'admin']);

        $this->artisan('admin:setup', [
            '--email' => 'force@example.com',
            '--first-name' => 'テスト',
            '--last-name' => 'ユーザー',
            '--force' => true,
        ])
            ->doesntExpectOutput('既に1人の管理者が存在します。')
            ->expectsOutput('✅ 新しい管理者アカウントを作成しました。')
            ->assertExitCode(0);
    }

    /**
     * 生成されたパスワードが要件を満たすことをテスト
     */
    public function test_generated_password_meets_requirements(): void
    {
        // SetupAdminコマンドのインスタンスを作成
        $command = new \App\Console\Commands\SetupAdmin();
        
        // リフレクションを使ってprivateメソッドにアクセス
        $reflection = new \ReflectionClass($command);
        $method = $reflection->getMethod('generateSecurePassword');
        $method->setAccessible(true);
        
        // パスワードを生成してテスト
        $password = $method->invoke($command);
        
        $this->assertGreaterThanOrEqual(16, strlen($password));
        $this->assertMatchesRegularExpression('/[A-Z]/', $password); // 大文字
        $this->assertMatchesRegularExpression('/[a-z]/', $password); // 小文字
        $this->assertMatchesRegularExpression('/[0-9]/', $password); // 数字
        $this->assertMatchesRegularExpression('/[@$!%*?&]/', $password); // 特殊文字
    }
}
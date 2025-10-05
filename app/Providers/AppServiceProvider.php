<?php

namespace App\Providers;

use Illuminate\Support\ServiceProvider;
use Illuminate\Support\Facades\Auth;

class AppServiceProvider extends ServiceProvider
{
    /**
     * Register any application services.
     */
    public function register(): void
    {
        //
    }

    /**
     * Bootstrap any application services.
     */
    public function boot(): void
    {
        // Redirect after login
        // Only auto-login if not running in console and table exists
        if (!$this->app->runningInConsole()) {
            try {
                if (\Illuminate\Support\Facades\Schema::hasTable('users')) {
                    Auth::loginUsingId(1);
                }
            } catch (\Exception $e) {
                // Ignore if user doesn't exist yet
            }
        }
        
        $this->app['router']->get('/home', function () {
            return redirect('/dashboard');
        });
    }
}

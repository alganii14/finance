<?php

use Illuminate\Support\Facades\Route;
use App\Http\Controllers\RegionController;
use App\Http\Controllers\MainBranchController;
use App\Http\Controllers\BranchController;
use App\Http\Controllers\OfficerController;
use App\Http\Controllers\CustomerController;
use App\Http\Controllers\SavingController;
use App\Http\Controllers\TransactionController;
use App\Http\Controllers\PipelineController;
use App\Http\Controllers\DashboardController;

// Direct access to dashboard without authentication
Route::get('/', function () {
    return redirect('/dashboard');
});

Route::get('/home', function () {
    return redirect('/dashboard');
})->name('home');

// Main Dashboard (React) - No Authentication Required
Route::get('/dashboard', function () {
    return view('dashboard');
})->name('dashboard');

Route::get('/settings', function () {
    return view('dashboard');
})->name('settings');

// Dashboard API routes - No Authentication Required
Route::get('/api/dashboard/statistics', [DashboardController::class, 'statistics'])->name('dashboard.statistics');
Route::get('/api/dashboard/top-branches', [DashboardController::class, 'topBranches'])->name('dashboard.topBranches');
Route::get('/api/dashboard/customer-pipeline', [DashboardController::class, 'customerPipeline'])->name('dashboard.customerPipeline');
Route::get('/api/dashboard/monthly-revenue-trend', [DashboardController::class, 'monthlyRevenueTrend'])->name('dashboard.monthlyRevenueTrend');
Route::get('/api/dashboard/revenue-prediction', [DashboardController::class, 'revenuePrediction'])->name('dashboard.revenuePrediction');
Route::get('/api/dashboard/notifications', [DashboardController::class, 'notifications'])->name('dashboard.notifications');
Route::get('/api/dashboard/regions', [DashboardController::class, 'getRegions'])->name('dashboard.regions');
Route::get('/api/dashboard/main-branches', [DashboardController::class, 'getMainBranches'])->name('dashboard.mainBranches');
Route::get('/api/dashboard/branches', [DashboardController::class, 'getBranches'])->name('dashboard.branches');
Route::get('/api/dashboard/officers', [DashboardController::class, 'getOfficers'])->name('dashboard.officers');

// Additional routes - No Authentication Required
Route::get('/main-branches/regions', [MainBranchController::class, 'getRegions'])->name('main-branches.regions');
Route::get('/branches/main-branches', [BranchController::class, 'getMainBranches'])->name('branches.main-branches');
Route::get('/officers/branches', [OfficerController::class, 'getBranches'])->name('officers.branches');
Route::get('/customers/officers', [CustomerController::class, 'getOfficers'])->name('customers.officers');
Route::get('/savings/customers', [SavingController::class, 'getCustomers'])->name('savings.customers');
Route::get('/transactions/savings', [TransactionController::class, 'getSavings'])->name('transactions.savings');
Route::get('/pipelines/customers', [PipelineController::class, 'getCustomers'])->name('pipelines.customers');
Route::get('/pipelines/officers', [PipelineController::class, 'getOfficers'])->name('pipelines.officers');

// Resource Routes for CRUD - No Authentication Required
Route::resource('regions', RegionController::class);
Route::resource('main-branches', MainBranchController::class);
Route::resource('branches', BranchController::class);
Route::resource('officers', OfficerController::class);
Route::resource('customers', CustomerController::class);
Route::resource('savings', SavingController::class);
Route::resource('transactions', TransactionController::class);
Route::resource('pipelines', PipelineController::class);

<?php

use Illuminate\Http\Request;
use Illuminate\Support\Facades\Route;
use App\Http\Controllers\Api\DashboardApiController;

Route::get('/user', function (Request $request) {
    return $request->user();
})->middleware('auth:sanctum');

// Dashboard API Endpoints
Route::prefix('dashboard')->group(function () {
    Route::get('/highlight', [DashboardApiController::class, 'highlight']);
    Route::get('/top-branches', [DashboardApiController::class, 'topBranches']);
    Route::get('/charts', [DashboardApiController::class, 'charts']);
    Route::get('/notifications', [DashboardApiController::class, 'notifications']);
    Route::get('/trends', [DashboardApiController::class, 'trends']);
    Route::get('/pipeline', [DashboardApiController::class, 'pipeline']);
    Route::get('/revenue-prediction', [DashboardApiController::class, 'revenuePrediction']);
    
    // Filter endpoints
    Route::get('/regions', [DashboardApiController::class, 'getRegions']);
    Route::get('/main-branches/{regionId}', [DashboardApiController::class, 'getMainBranches']);
    Route::get('/branches/{mainBranchId}', [DashboardApiController::class, 'getBranches']);
    Route::get('/officers/{branchId}', [DashboardApiController::class, 'getOfficers']);
});

<?php

namespace App\Http\Controllers;

use App\Models\Region;
use App\Models\MainBranch;
use App\Models\Branch;
use App\Models\Officer;
use App\Models\Customer;
use App\Models\Saving;
use App\Models\Transaction;
use App\Models\Pipeline;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\DB;

class DashboardController extends Controller
{
    public function statistics(Request $request)
    {
        $regionId = $request->input('region_id');
        $mainBranchId = $request->input('main_branch_id');
        $branchId = $request->input('branch_id');
        $officerId = $request->input('officer_id');
        $month = $request->input('month'); // Format: YYYY-MM
        $year = $request->input('year'); // Format: YYYY

        // Base queries with filters
        $savingsQuery = Saving::query();
        $transactionsQuery = Transaction::query();
        $pipelinesQuery = Pipeline::query();
        $customersQuery = Customer::query();
        
        // Query untuk omset (semua transaksi) dengan filter bulan
        $revenueQuery = Transaction::query();

        // Apply filters
        if ($officerId) {
            $savingsQuery->whereHas('customer', function($q) use ($officerId) {
                $q->where('officer_id', $officerId);
            });
            $transactionsQuery->whereHas('savingAccount.customer', function($q) use ($officerId) {
                $q->where('officer_id', $officerId);
            });
            $pipelinesQuery->where('officer_id', $officerId);
            $customersQuery->where('officer_id', $officerId);
        } elseif ($branchId) {
            $savingsQuery->whereHas('customer.officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
            $transactionsQuery->whereHas('savingAccount.customer.officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
            $pipelinesQuery->whereHas('officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
            $customersQuery->whereHas('officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        } elseif ($mainBranchId) {
            $savingsQuery->whereHas('customer.officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
            $transactionsQuery->whereHas('savingAccount.customer.officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
            $pipelinesQuery->whereHas('officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
            $customersQuery->whereHas('officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
        } elseif ($regionId) {
            $savingsQuery->whereHas('customer.officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
            $transactionsQuery->whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
            $pipelinesQuery->whereHas('officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
            $customersQuery->whereHas('officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }

        // Apply month/year filter for revenue
        if ($month) {
            $revenueQuery->whereYear('transaction_date', substr($month, 0, 4))
                        ->whereMonth('transaction_date', substr($month, 5, 2));
        } elseif ($year) {
            $revenueQuery->whereYear('transaction_date', $year);
        }
        
        // Apply regional filters to revenue query
        if ($officerId) {
            $revenueQuery->whereHas('savingAccount.customer', function($q) use ($officerId) {
                $q->where('officer_id', $officerId);
            });
        } elseif ($branchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        } elseif ($mainBranchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
        } elseif ($regionId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }

        // Calculate statistics
        $statistics = [
            'total_customers' => $customersQuery->count(),
            'total_savings' => $savingsQuery->count(),
            'total_balance' => $savingsQuery->sum('balance'),
            'total_transactions' => $transactionsQuery->count(),
            'total_transaction_amount' => $transactionsQuery->sum('amount'),
            'active_pipelines' => (clone $pipelinesQuery)->whereIn('stage', ['lead', 'prospect', 'negotiation', 'proposal'])->count(),
            'won_pipelines' => (clone $pipelinesQuery)->where('stage', 'won')->count(),
            // Pipeline value hanya untuk yang belum won (belum jadi transaksi nyata)
            'pipeline_value' => (clone $pipelinesQuery)->where('stage', '!=', 'won')->sum('estimated_value'),
            'monthly_revenue' => $revenueQuery->sum('amount'),
            'monthly_transactions_count' => (clone $revenueQuery)->count(),
            'selected_month' => $month,
            'selected_year' => $year,
        ];

        return response()->json($statistics);
    }

    public function topBranches(Request $request)
    {
        $regionId = $request->input('region_id');
        $mainBranchId = $request->input('main_branch_id');

        $query = Branch::with(['mainBranch.region'])
            ->withCount('officers');

        if ($mainBranchId) {
            $query->where('main_branch_id', $mainBranchId);
        } elseif ($regionId) {
            $query->whereHas('mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }

        $branches = $query->get()->map(function($branch) {
            // Calculate total balance for this branch
            $totalBalance = Saving::whereHas('customer.officer', function($q) use ($branch) {
                $q->where('branch_id', $branch->id);
            })->sum('balance');

            return [
                'id' => $branch->id,
                'name' => $branch->name,
                'code' => $branch->code,
                'region' => $branch->mainBranch->region->name ?? '-',
                'main_branch' => $branch->mainBranch->name ?? '-',
                'officers_count' => $branch->officers_count,
                'total_balance' => $totalBalance
            ];
        })->sortByDesc('total_balance')->take(3)->values();

        return response()->json($branches);
    }

    public function customerPipeline(Request $request)
    {
        $regionId = $request->input('region_id');
        $mainBranchId = $request->input('main_branch_id');
        $branchId = $request->input('branch_id');
        $officerId = $request->input('officer_id');

        // Hanya tampilkan pipeline aktif (tidak termasuk won dan lost)
        $query = Pipeline::with(['customer', 'officer.branch.mainBranch.region'])
            ->whereNotIn('stage', ['won', 'lost'])
            ->orderBy('probability', 'desc')
            ->orderBy('expected_close_date', 'asc');

        // Apply filters
        if ($officerId) {
            $query->where('officer_id', $officerId);
        } elseif ($branchId) {
            $query->whereHas('officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        } elseif ($mainBranchId) {
            $query->whereHas('officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
        } elseif ($regionId) {
            $query->whereHas('officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }

        $pipelines = $query->get()->map(function($pipeline) {
            return [
                'id' => $pipeline->id,
                'customer' => $pipeline->customer,
                'officer' => $pipeline->officer,
                'product' => $pipeline->potential_product,
                'value' => $pipeline->estimated_value,
                'stage' => $pipeline->stage,
                'probability' => $pipeline->probability,
                'expected_close_date' => $pipeline->expected_close_date ? $pipeline->expected_close_date->format('Y-m-d') : null,
                'notes' => $pipeline->notes,
            ];
        });

        return response()->json($pipelines);
    }

    public function getRegions()
    {
        $regions = Region::select('id', 'name', 'code')->get();
        return response()->json($regions);
    }

    public function getMainBranches(Request $request)
    {
        $query = MainBranch::with('region')->select('id', 'name', 'code', 'region_id');
        
        if ($request->has('region_id') && $request->input('region_id')) {
            $query->where('region_id', $request->input('region_id'));
        }
        
        $mainBranches = $query->get();
        return response()->json($mainBranches);
    }

    public function getBranches(Request $request)
    {
        $query = Branch::with('mainBranch.region')->select('id', 'name', 'code', 'main_branch_id');
        
        if ($request->has('main_branch_id') && $request->input('main_branch_id')) {
            $query->where('main_branch_id', $request->input('main_branch_id'));
        }
        
        $branches = $query->get();
        return response()->json($branches);
    }

    public function getOfficers(Request $request)
    {
        $query = Officer::with('branch.mainBranch.region')->select('id', 'name', 'employee_id', 'branch_id');
        
        if ($request->has('branch_id') && $request->input('branch_id')) {
            $query->where('branch_id', $request->input('branch_id'));
        }
        
        $officers = $query->get();
        return response()->json($officers);
    }

    public function monthlyRevenueTrend(Request $request)
    {
        $regionId = $request->input('region_id');
        $mainBranchId = $request->input('main_branch_id');
        $branchId = $request->input('branch_id');
        $officerId = $request->input('officer_id');
        $months = $request->input('months', 12); // Default 12 months

        // Get monthly revenue data for the last N months
        $revenueQuery = Transaction::select(
            DB::raw('YEAR(transaction_date) as year'),
            DB::raw('MONTH(transaction_date) as month'),
            DB::raw('SUM(amount) as total_amount')
        );

        // Apply regional filters
        if ($officerId) {
            $revenueQuery->whereHas('savingAccount.customer', function($q) use ($officerId) {
                $q->where('officer_id', $officerId);
            });
        } elseif ($branchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        } elseif ($mainBranchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
        } elseif ($regionId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }

        // Get data for the last N months
        $revenueData = $revenueQuery
            ->where('transaction_date', '>=', DB::raw('DATE_SUB(CURDATE(), INTERVAL ' . $months . ' MONTH)'))
            ->groupBy(DB::raw('YEAR(transaction_date)'), DB::raw('MONTH(transaction_date)'))
            ->orderBy('year', 'asc')
            ->orderBy('month', 'asc')
            ->get();

        // Process data and calculate growth rates
        $trendData = [];
        $previousAmount = null;

        foreach ($revenueData as $index => $data) {
            $currentAmount = floatval($data->total_amount);
            $growthAmount = null;
            $growthPercentage = null;

            // Calculate growth rate based on formula: Growth(%) = (Current - Previous) / Previous × 100%
            if ($previousAmount !== null && $previousAmount > 0) {
                $growthAmount = $currentAmount - $previousAmount;
                $growthPercentage = ($growthAmount / $previousAmount) * 100;
            }

            $monthName = date('M Y', mktime(0, 0, 0, $data->month, 1, $data->year));
            $monthNameId = [
                'Jan' => 'Jan', 'Feb' => 'Feb', 'Mar' => 'Mar', 'Apr' => 'Apr',
                'May' => 'Mei', 'Jun' => 'Jun', 'Jul' => 'Jul', 'Aug' => 'Agu',
                'Sep' => 'Sep', 'Oct' => 'Okt', 'Nov' => 'Nov', 'Dec' => 'Des'
            ];
            $monthShort = date('M', mktime(0, 0, 0, $data->month, 1, $data->year));
            $monthNameFormatted = $monthNameId[$monthShort] . ' ' . $data->year;

            $trendData[] = [
                'year' => $data->year,
                'month' => $data->month,
                'month_name' => $monthNameFormatted,
                'month_short' => $monthNameId[$monthShort],
                'revenue' => $currentAmount,
                'growth_amount' => $growthAmount,
                'growth_percentage' => $growthPercentage !== null ? round($growthPercentage, 2) : null,
            ];

            $previousAmount = $currentAmount;
        }

        return response()->json([
            'trend_data' => $trendData,
            'total_months' => count($trendData),
        ]);
    }

    public function revenuePrediction(Request $request)
    {
        $regionId = $request->input('region_id');
        $mainBranchId = $request->input('main_branch_id');
        $branchId = $request->input('branch_id');
        $officerId = $request->input('officer_id');
        
        // Get historical data for last 12 months
        $historicalData = [];
        $revenueQuery = Transaction::query();
        
        // Apply regional filters
        if ($officerId) {
            $revenueQuery->whereHas('savingAccount.customer', function($q) use ($officerId) {
                $q->where('officer_id', $officerId);
            });
        } elseif ($branchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer', function($q) use ($branchId) {
                $q->where('branch_id', $branchId);
            });
        } elseif ($mainBranchId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch', function($q) use ($mainBranchId) {
                $q->where('main_branch_id', $mainBranchId);
            });
        } elseif ($regionId) {
            $revenueQuery->whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($regionId) {
                $q->where('region_id', $regionId);
            });
        }
        
        // Collect historical data for 12 months (TIDAK termasuk bulan ini)
        // Bulan ini akan dijadikan prediksi
        for ($i = 12; $i >= 1; $i--) {
            $date = now()->subMonths($i);
            $amount = (clone $revenueQuery)
                ->whereYear('transaction_date', $date->year)
                ->whereMonth('transaction_date', $date->month)
                ->sum('amount');
            
            $monthNameId = [
                'Jan' => 'Jan', 'Feb' => 'Feb', 'Mar' => 'Mar', 'Apr' => 'Apr',
                'May' => 'Mei', 'Jun' => 'Jun', 'Jul' => 'Jul', 'Aug' => 'Agu',
                'Sep' => 'Sep', 'Oct' => 'Okt', 'Nov' => 'Nov', 'Dec' => 'Des'
            ];
            $monthShort = $date->format('M');
            
            $historicalData[] = [
                'month' => $date->format('Y-m'),
                'label' => $monthNameId[$monthShort] . ' ' . $date->year,
                'amount' => (float) $amount,
                'type' => 'actual'
            ];
        }
        
        // Calculate growth trend (average growth rate from last 6 months yang ada datanya)
        // Ambil bulan-bulan yang punya revenue > 0
        $recentMonthsWithData = array_filter(array_slice($historicalData, -6), function($month) {
            return $month['amount'] > 0;
        });
        
        $growthRates = [];
        $recentMonthsArray = array_values($recentMonthsWithData);
        
        for ($i = 1; $i < count($recentMonthsArray); $i++) {
            if ($recentMonthsArray[$i-1]['amount'] > 0) {
                $growthRate = (($recentMonthsArray[$i]['amount'] - $recentMonthsArray[$i-1]['amount']) / $recentMonthsArray[$i-1]['amount']) * 100;
                $growthRates[] = $growthRate;
            }
        }
        
        // Jika tidak ada growth rate, gunakan default 5%
        $avgGrowthRate = count($growthRates) > 0 ? array_sum($growthRates) / count($growthRates) : 5;
        
        // Generate predictions for next 1 month (Oktober saja)
        $predictions = [];
        
        // Gunakan bulan terakhir yang punya data sebagai baseline
        $lastMonthWithData = end($recentMonthsArray);
        $lastActualAmount = $lastMonthWithData ? $lastMonthWithData['amount'] : 0;
        
        // Jika tidak ada data sama sekali, gunakan 0
        if ($lastActualAmount == 0) {
            $lastActualAmount = 100000; // Baseline minimal untuk prediksi
        }
        
        // Prediksi hanya untuk bulan ini (Oktober saja)
        for ($i = 0; $i <= 0; $i++) {
            $date = now()->addMonths($i);
            
            // Calculate trend-based prediction
            // Untuk bulan ini (i=0), gunakan $i+1 agar ada pertumbuhan
            $multiplier = $i == 0 ? 1 : $i;
            $trendPrediction = $lastActualAmount * pow(1 + ($avgGrowthRate / 100), $multiplier);
            
            // Get pipeline data for this month (semua tahap kecuali won dan lost)
            $pipelineQuery = Pipeline::whereYear('expected_close_date', $date->year)
                ->whereMonth('expected_close_date', $date->month)
                ->whereNotIn('stage', ['won', 'lost']);
            
            // Apply same filters to pipeline
            if ($officerId) {
                $pipelineQuery->where('officer_id', $officerId);
            } elseif ($branchId) {
                $pipelineQuery->whereHas('officer', function($q) use ($branchId) {
                    $q->where('branch_id', $branchId);
                });
            } elseif ($mainBranchId) {
                $pipelineQuery->whereHas('officer.branch', function($q) use ($mainBranchId) {
                    $q->where('main_branch_id', $mainBranchId);
                });
            } elseif ($regionId) {
                $pipelineQuery->whereHas('officer.branch.mainBranch', function($q) use ($regionId) {
                    $q->where('region_id', $regionId);
                });
            }
            
            $pipelineValue = $pipelineQuery->sum(DB::raw('estimated_value * (probability / 100)'));
            
            $monthNameId = [
                'Jan' => 'Jan', 'Feb' => 'Feb', 'Mar' => 'Mar', 'Apr' => 'Apr',
                'May' => 'Mei', 'Jun' => 'Jun', 'Jul' => 'Jul', 'Aug' => 'Agu',
                'Sep' => 'Sep', 'Oct' => 'Okt', 'Nov' => 'Nov', 'Dec' => 'Des'
            ];
            $monthShort = $date->format('M');
            
            $predictions[] = [
                'month' => $date->format('Y-m'),
                'label' => $monthNameId[$monthShort] . ' ' . $date->year,
                'amount' => max(0, $trendPrediction + $pipelineValue),
                'trend_component' => $trendPrediction,
                'pipeline_component' => (float) $pipelineValue,
                'type' => 'prediction'
            ];
        }
        
        // Combine historical and predictions for chart
        $chartData = array_merge($historicalData, $predictions);
        
        // Calculate statistics
        $lastHistoricalMonthActual = $historicalData[count($historicalData) - 1]['amount'];
        $currentMonthPrediction = count($predictions) > 0 ? $predictions[0]['amount'] : 0; // Oktober
        $nextMonthPrediction = count($predictions) > 1 ? $predictions[1]['amount'] : 0; // November
        
        // Hitung pertumbuhan dari bulan terakhir yang ada data ke prediksi bulan ini
        $predictionGrowth = $lastActualAmount > 0 
            ? (($currentMonthPrediction - $lastActualAmount) / $lastActualAmount) * 100 
            : 0;
        
        // Pipeline value hanya untuk bulan ini (Oktober)
        $currentMonthPipelineValue = count($predictions) > 0 ? $predictions[0]['pipeline_component'] : 0;
        
        return response()->json([
            'chart_data' => $chartData,
            'statistics' => [
                'avg_growth_rate' => round($avgGrowthRate, 2),
                'last_month_actual' => $lastHistoricalMonthActual, // September (bulan terakhir dengan data)
                'next_month_prediction' => $currentMonthPrediction, // Oktober (bulan ini - prediksi)
                'prediction_growth' => round($predictionGrowth, 2),
                'total_pipeline_value' => $currentMonthPipelineValue // Pipeline Oktober saja
            ],
            'historical' => $historicalData,
            'predictions' => $predictions
        ]);
    }

    public function notifications()
    {
        $notifications = [];
        $regions = Region::all();
        
        // Loop untuk 3 bulan terakhir (bulan ini + 2 bulan sebelumnya)
        for ($i = 0; $i < 3; $i++) {
            $currentDate = now()->subMonths($i);
            $previousDate = now()->subMonths($i + 1);
            
            $regionGrowthData = [];
            
            foreach ($regions as $region) {
                // Revenue bulan yang sedang dihitung
                $currentMonthRevenue = Transaction::whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($region) {
                    $q->where('region_id', $region->id);
                })
                ->whereYear('transaction_date', $currentDate->year)
                ->whereMonth('transaction_date', $currentDate->month)
                ->sum('amount');
                
                // Revenue bulan sebelumnya (untuk perbandingan)
                $previousMonthRevenue = Transaction::whereHas('savingAccount.customer.officer.branch.mainBranch', function($q) use ($region) {
                    $q->where('region_id', $region->id);
                })
                ->whereYear('transaction_date', $previousDate->year)
                ->whereMonth('transaction_date', $previousDate->month)
                ->sum('amount');
                
                // Hitung pertumbuhan
                if ($previousMonthRevenue > 0 && $currentMonthRevenue > 0) {
                    $growthPercentage = (($currentMonthRevenue - $previousMonthRevenue) / $previousMonthRevenue) * 100;
                    
                    // Hanya simpan region dengan pertumbuhan positif
                    if ($growthPercentage > 0) {
                        $regionGrowthData[] = [
                            'region' => $region,
                            'growth' => $growthPercentage,
                            'current_revenue' => $currentMonthRevenue,
                            'previous_revenue' => $previousMonthRevenue,
                            'month' => $currentDate->format('F Y')
                        ];
                    }
                } elseif ($currentMonthRevenue > 0 && $previousMonthRevenue == 0) {
                    // Jika bulan sebelumnya tidak ada revenue tapi bulan ini ada (pertumbuhan baru)
                    $regionGrowthData[] = [
                        'region' => $region,
                        'growth' => 100,
                        'current_revenue' => $currentMonthRevenue,
                        'previous_revenue' => $previousMonthRevenue,
                        'month' => $currentDate->format('F Y')
                    ];
                }
            }
            
            // Sort by growth percentage descending
            usort($regionGrowthData, function($a, $b) {
                return $b['growth'] <=> $a['growth'];
            });
            
            // Ambil top performing region untuk bulan ini
            if (count($regionGrowthData) > 0) {
                $topRegion = $regionGrowthData[0];
                
                $monthLabel = $i == 0 ? 'bulan ini' : ($i == 1 ? 'bulan lalu' : $currentDate->format('F Y'));
                
                $notifications[] = [
                    'type' => 'success',
                    'title' => '🎉 Top Performing Region - ' . $topRegion['month'],
                    'message' => "Selamat! Region " . $topRegion['region']->name . " mencatat pertumbuhan tertinggi sebesar " . number_format($topRegion['growth'], 2) . "% di " . $monthLabel . " dengan revenue Rp " . number_format($topRegion['current_revenue'], 0, ',', '.'),
                    'date' => $currentDate->endOfMonth()->toDateTimeString(),
                    'month' => $topRegion['month']
                ];
            }
        }
        
        return response()->json($notifications);
    }
}

<?php

namespace Database\Seeders;

use App\Models\Region;
use App\Models\MainBranch;
use App\Models\Branch;
use App\Models\Officer;
use App\Models\Customer;
use App\Models\Saving;
use App\Models\Transaction;
use App\Models\Pipeline;
use Illuminate\Database\Seeder;
use Illuminate\Support\Facades\DB;
use Faker\Factory as Faker;

class DatabaseSeeder extends Seeder
{
    /**
     * Seed the application's database.
     */
    public function run(): void
    {
        $faker = Faker::create();

        $this->call(UserSeeder::class);

        $this->command->info('Membuat Region...');
        // Create regions based on Indonesian islands
        $regionNames = ['Jawa', 'Sumatera', 'Kalimantan', 'Sulawesi', 'Papua'];
        $regions = [];
        foreach ($regionNames as $index => $regionName) {
            $regions[] = Region::create([
                'name' => 'Wilayah ' . $regionName,
                'code' => 'WIL-' . str_pad($index + 1, 3, '0', STR_PAD_LEFT),
                'description' => 'Wilayah operasional untuk pulau ' . $regionName,
                'is_active' => true,
            ]);
        }

        $this->command->info('Membuat Kantor Pusat...');
        // Create main branches per region with Indonesian city names
        $mainBranchCities = [
            'Wilayah Jawa' => ['Jakarta', 'Bandung', 'Surabaya'],
            'Wilayah Sumatera' => ['Medan', 'Palembang', 'Pekanbaru'],
            'Wilayah Kalimantan' => ['Pontianak', 'Banjarmasin', 'Samarinda'],
            'Wilayah Sulawesi' => ['Makassar', 'Manado', 'Palu'],
            'Wilayah Papua' => ['Jayapura', 'Sorong', 'Timika']
        ];
        
        $mainBranches = [];
        foreach ($regions as $region) {
            $cities = $mainBranchCities[$region->name];
            foreach ($cities as $index => $city) {
                $mainBranches[] = MainBranch::create([
                    'region_id' => $region->id,
                    'name' => 'Kantor Pusat ' . $city,
                    'code' => 'KP-' . $region->id . '-' . ($index + 1),
                    'address' => 'Jl. Utama No. ' . $faker->buildingNumber . ', ' . $city,
                    'phone' => $faker->phoneNumber,
                    'is_active' => true,
                ]);
            }
        }

        $this->command->info('Membuat Kantor Cabang...');
        // Create 4 branches per main branch (60 total)
        $branchAreas = ['Utara', 'Selatan', 'Timur', 'Barat'];
        $branches = [];
        foreach ($mainBranches as $mainBranch) {
            foreach ($branchAreas as $i => $area) {
                $cityName = str_replace('Kantor Pusat ', '', $mainBranch->name);
                $branches[] = Branch::create([
                    'main_branch_id' => $mainBranch->id,
                    'name' => 'Cabang ' . $cityName . ' ' . $area,
                    'code' => 'CAB-' . $mainBranch->id . '-' . ($i + 1),
                    'address' => 'Jl. ' . $area . ' No. ' . $faker->buildingNumber . ', ' . $cityName,
                    'phone' => $faker->phoneNumber,
                    'manager_name' => $faker->name,
                    'is_active' => true,
                ]);
            }
        }

        $this->command->info('Membuat Data Officer...');
        // Create 5 officers per branch (300 total)
        $officers = [];
        foreach ($branches as $branch) {
            for ($i = 1; $i <= 5; $i++) {
                $officers[] = Officer::create([
                    'branch_id' => $branch->id,
                    'employee_id' => 'PGW-' . $branch->id . '-' . str_pad($i, 3, '0', STR_PAD_LEFT),
                    'name' => $faker->name,
                    'email' => 'pegawai' . $branch->id . '_' . $i . '@financial.com',
                    'phone' => $faker->phoneNumber,
                    'position' => $faker->randomElement(['Account Officer', 'Senior Officer', 'Relationship Manager']),
                    'is_active' => true,
                ]);
            }
        }

        $this->command->info('Membuat Data Nasabah...');
        // Create 10 customers per officer (3,000 total)
        $customers = [];
        $customerCount = 0;
        foreach ($officers as $officer) {
            for ($i = 1; $i <= 10; $i++) {
                $customerCount++;
                $customers[] = Customer::create([
                    'officer_id' => $officer->id,
                    'customer_id' => 'NSB-' . str_pad($customerCount, 6, '0', STR_PAD_LEFT),
                    'name' => $faker->name,
                    'email' => $faker->unique()->safeEmail,
                    'phone' => $faker->phoneNumber,
                    'address' => $faker->address,
                    'date_of_birth' => $faker->dateTimeBetween('-60 years', '-18 years'),
                    'customer_type' => $faker->randomElement(['individual', 'corporate']),
                    'is_active' => true,
                ]);
            }
        }

        $this->command->info('Membuat Rekening Tabungan...');
        // Create 2 savings accounts per customer (6,000 total)
        $savings = [];
        $accountCount = 0;
        foreach ($customers as $customer) {
            for ($i = 1; $i <= 2; $i++) {
                $accountCount++;
                $category = $faker->randomElement(['Tabungan Reguler', 'Tabungan Berjangka', 'Tabungan Premium']);
                $interestRate = match($category) {
                    'Tabungan Reguler' => $faker->randomFloat(2, 1, 3),
                    'Tabungan Berjangka' => $faker->randomFloat(2, 3, 5),
                    'Tabungan Premium' => $faker->randomFloat(2, 5, 7),
                };
                
                $savings[] = Saving::create([
                    'customer_id' => $customer->id,
                    'account_number' => 'REK-' . str_pad($accountCount, 8, '0', STR_PAD_LEFT),
                    'category' => $category,
                    'balance' => $faker->randomFloat(2, 10000, 1000000),
                    'interest_rate' => $interestRate,
                    'opening_date' => $faker->dateTimeBetween('-2 years', 'now'),
                    'status' => 'active',
                ]);
            }
        }

        $this->command->info('Membuat Data Transaksi (mohon tunggu)...');
        // Create transactions in batches to reach 500,000+ total
        $transactionCount = 0;
        $batchSize = 1000;
        $targetTransactions = 500000;
        
        // Define months with 10% growth each month (March to September)
        $monthlyDistribution = [
            3 => 1.0,    // March - base (100%)
            4 => 1.1,    // April - +10%
            5 => 1.21,   // May - +10% dari April
            6 => 1.331,  // June - +10% dari May
            7 => 1.4641, // July - +10% dari June
            8 => 1.61051, // August - +10% dari July
            9 => 1.771561, // September - +10% dari August
        ];
        
        // Calculate total weight
        $totalWeight = array_sum($monthlyDistribution);
        
        // Calculate transactions per month
        $transactionsPerMonth = [];
        foreach ($monthlyDistribution as $month => $weight) {
            $transactionsPerMonth[$month] = (int) round(($weight / $totalWeight) * $targetTransactions);
        }
        
        // Adjust to match exact target
        $totalAllocated = array_sum($transactionsPerMonth);
        $difference = $targetTransactions - $totalAllocated;
        $transactionsPerMonth[9] += $difference; // Add difference to September
        
        foreach ($savings as $index => $saving) {
            $transactionData = [];
            $currentBalance = $saving->balance;
            
            // Create transactions per month
            foreach ($transactionsPerMonth as $month => $monthTransactionCount) {
                $transactionsForThisAccount = (int) round($monthTransactionCount / count($savings));
                
                if ($transactionsForThisAccount < 1) $transactionsForThisAccount = 1;
                
                $startDate = \Carbon\Carbon::create(2025, $month, 1, 0, 0, 0);
                $endDate = \Carbon\Carbon::create(2025, $month, 1, 0, 0, 0)->endOfMonth();
                
                for ($t = 1; $t <= $transactionsForThisAccount; $t++) {
                    $transactionCount++;
                    $type = $faker->randomElement(['deposit', 'withdrawal']);
                    
                    $amount = match($type) {
                        'deposit' => $faker->randomFloat(2, 100, 50000),
                        'withdrawal' => $faker->randomFloat(2, 100, min(30000, $currentBalance * 0.5)),
                    };
                    
                    $balanceBefore = $currentBalance;
                    
                    if ($type === 'deposit') {
                        $currentBalance += $amount;
                    } else {
                        $currentBalance -= $amount;
                    }
                    
                    $transactionData[] = [
                        'saving_id' => $saving->id,
                        'transaction_code' => 'TRX-' . str_pad($transactionCount, 10, '0', STR_PAD_LEFT),
                        'type' => $type,
                        'amount' => $amount,
                        'balance_before' => $balanceBefore,
                        'balance_after' => $currentBalance,
                        'description' => $faker->sentence,
                        'transaction_date' => $faker->dateTimeBetween($startDate, $endDate),
                        'created_at' => now(),
                        'updated_at' => now(),
                    ];
                    
                    // Insert in batches
                    if (count($transactionData) >= $batchSize) {
                        DB::table('transactions')->insert($transactionData);
                        $transactionData = [];
                        $this->command->info("Berhasil insert {$transactionCount} transaksi...");
                    }
                    
                    if ($transactionCount >= $targetTransactions) {
                        break 3; // Break all loops
                    }
                }
            }
            
            // Insert remaining transactions
            if (!empty($transactionData)) {
                DB::table('transactions')->insert($transactionData);
                $this->command->info("Berhasil insert {$transactionCount} transaksi...");
            }
            
            // Update final balance to match the last transaction's balance_after
            $saving->update(['balance' => $currentBalance]);
            
            if ($transactionCount >= $targetTransactions) {
                break; // Break savings loop
            }
        }

        $this->command->info('Membuat Data Pipeline...');
        // Create 2-3 pipelines per officer (600-900 total)
        // All pipelines have expected_close_date on October 31, 2025
        foreach ($officers as $officer) {
            $customerList = array_filter($customers, fn($c) => $c->officer_id === $officer->id);
            foreach ($customerList as $customer) {
                if ($faker->boolean(30)) { // 30% chance of having a pipeline
                    Pipeline::create([
                        'customer_id' => $customer->id,
                        'officer_id' => $officer->id,
                        'potential_product' => $faker->randomElement(['Tabungan Reguler', 'Tabungan Berjangka', 'Tabungan Premium', 'Produk Investasi', 'Produk Pinjaman']),
                        'estimated_value' => $faker->randomFloat(2, 50000, 5000000),
                        'stage' => $faker->randomElement(['lead', 'prospect', 'negotiation', 'proposal']),
                        'probability' => $faker->numberBetween(10, 90),
                        'expected_close_date' => '2025-10-31',
                        'notes' => $faker->paragraph,
                    ]);
                }
            }
        }

        $this->command->info("Database seeding selesai!");
        $this->command->info("Total Transaksi dibuat: {$transactionCount}");
    }
}
